import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
  type ReactNode,
  type SubmitEvent,
} from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";

import teamsIcon from "../../assets/brand/sections/teams_icon.png";
import AchievementToast from "../../components/layout/achievementToast/achievementToast";
import Header from "../../components/layout/header";
import Footer from "../../components/layout/footer";
import TeamCard, { type ItemCatalogue } from "../../components/cards/teamCard";
import AccentCheckbox from "../../components/common/accentCheckbox";
import Combobox from "../../components/common/combobox";
import PokemonPicker, { type PickerPanel } from "../../components/common/pokemonPicker";
import { POKEDEX_STATS } from "../../constants/pokedex";
import { gameCatalogue, teamNatures } from "../../constants/teamCatalogue";
import { useAuth } from "../../context/useAuth";
import { useSessionTeamDraft, useSessionTeamDraftRevision } from "../../hooks/useSessionTeamDraft";
import { checkAchievements, type AchievementProgress } from "../../services/achievementService";
import { ApiError } from "../../services/api";
import { getEquippableItems } from "../../services/itemService";
import { getPokedexEntries } from "../../services/pokedexService";
import { getMoves } from "../../services/moveService";
import {
  deleteSavedTeam,
  getCompleteTeam,
  getMyTeams,
  saveCompleteTeam,
  type SavedTeam,
} from "../../services/teamService";
import type { MoveOption } from "../../types/moveTypes";
import type { PokedexEntry, PokedexStat } from "../../types/pokedexTypes";
import {
  EMPTY_STAT_POINTS,
  getStatPointLimit,
  getStatPointTotal,
  isValidStatPoints,
  STAT_POINT_BUDGET,
  type StatPoints,
} from "../../utils/championsStatPoints";
import {
  commonMonotypeTypes,
  emptyDraft,
  incompleteSlot,
  MODALITIES,
  newMember,
  readTeamFile,
  TEAM_SCHEMA_VERSION,
  TEAM_SIZE,
  type Draft,
  type Member,
  type Modality,
} from "../../utils/teamDraft";
import { getPokemonTypes } from "../../utils/typeEffectiveness";
import { getTypeColor } from "../../utils/pokemonPresentation";

import type { MoveLoadState } from "../../components/common/movePicker";
import { EMPTY_MOVE_FILTERS, type MoveSortCriterion } from "../../utils/teamPicker";
import TypeAnalyzer from "./typeAnalyzer";

import "../../styles/pokemonTypeColors.css";
import "../../styles/teamControl.css";
import "./teams.css";

const MODALITY_OPTIONS = MODALITIES.map(value => ({
  value,
  label: value[0] + value.slice(1).toLowerCase(),
}));
const GAME_OPTIONS = gameCatalogue.map(game => ({ value: String(game.id), label: game.name }));
const LOAD_OPTIONS = [
  { value: "profile", label: "From Profile..." },
  { value: "json", label: "From JSON..." },
];

const blankTeam = emptyDraft();
const ACTION_ERROR_ID = "team-action-error";
const IMPORT_HELP_ID = "team-import-help";
const COMPACT_TEAMS_QUERY = "(max-width: 49rem)";

function subscribeToCompactTeams(onChange: () => void) {
  const breakpoint = window.matchMedia(COMPACT_TEAMS_QUERY);
  breakpoint.addEventListener("change", onChange);
  return () => breakpoint.removeEventListener("change", onChange);
}

function isCompactTeams() {
  return window.matchMedia(COMPACT_TEAMS_QUERY).matches;
}

type TeamActionError = {
  message: string;
  targets?: string[];
  moveFocus?: boolean;
  suggestion?: string;
};

type DialogState =
  | { kind: "pokemon"; slot: number }
  | { kind: "stat-points"; slot: number }
  | { kind: "move"; slot: number; index: number; pokedexId: number }
  | { kind: "load"; source?: "profile" }
  | { kind: "clear" | "delete" }
  | null;

/** Team builder backed by the current trainer's working draft. */
export default function Teams() {
  const { session, accessToken, logout, retry } = useAuth();
  const draftRevision = useSessionTeamDraftRevision();
  const { pathname, search } = useLocation();
  const [params] = useSearchParams();
  const requestedId = params.get("savedTeam");

  if (session.status === "authenticated" && accessToken) {
    const editorKey = `${session.profile.id}:${draftRevision}`;
    if (requestedId !== null) {
      const id = Number(requestedId);
      if (!/^[1-9]\d*$/.test(requestedId) || !Number.isSafeInteger(id)) {
        return <TeamStatus><p role="alert">Team not found.</p><Link to="/teams" replace>Open team editor</Link></TeamStatus>;
      }
      return (
        <RequestedTeam
          key={`${editorKey}:${id}`}
          id={id}
          token={accessToken}
          username={session.profile.username}
        />
      );
    }
    return <TeamEditor key={editorKey} token={accessToken} username={session.profile.username} />;
  }

  return (
    <TeamStatus>
      {session.status === "checking" && <p role="status">Checking your session…</p>}
      {session.status === "guest" && <Link to="/login" state={{ from: pathname + search }}>Log in to create or edit teams</Link>}
      {session.status === "error" && <>
        <p role="alert">Could not verify your session.</p>
        <button type="button" onClick={retry}>Retry</button>{" · "}
        <button type="button" onClick={logout}>Use another account</button>
      </>}
    </TeamStatus>
  );
}

function TeamStatus({ children }: { children: ReactNode }) {
  return (
    <div className="teams-page">
      <Header />
      <main id="main-content" tabIndex={-1} className="teams-page__main teams-page__saved-status" aria-labelledby="teams-title">
        <h1 id="teams-title">Team Editor</h1>
        {children}
      </main>
      <Footer />
    </div>
  );
}

function RequestedTeam({ id, token, username }: { id: number; token: string; username: string }) {
  const { working, replace } = useSessionTeamDraft();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [allowed, setAllowed] = useState(() => !working?.dirty);
  const [error, setError] = useState("");
  const alreadyOpen = working?.origin.kind === "saved" && working.origin.id === id;

  useEffect(() => {
    if (alreadyOpen) {
      void navigate("/teams", { replace: true, state });
      return;
    }
    if (!allowed) return;
    const controller = new AbortController();
    const { signal } = controller;
    getCompleteTeam(id, token, signal, username).then(team => {
      if (signal.aborted) return;
      if (!replace({ draft: team.draft, origin: { kind: "saved", id }, dirty: false })) return;
      void navigate("/teams", { replace: true, state });
    }).catch(failure => {
      if (signal.aborted) return;
      if (failure instanceof ApiError && failure.status === 401) logout();
      setError(failure instanceof Error ? failure.message : "Could not load the requested team.");
    });
    return () => controller.abort();
  }, [alreadyOpen, allowed, id, token, username, replace, navigate, state, logout]);

  return (
    <TeamStatus>
      {!allowed && !alreadyOpen && <>
        <p role="alert">Loading this team will replace your unsaved changes.</p>
        <button type="button" onClick={() => setAllowed(true)}>Replace draft and open team</button>
      </>}
      {(allowed || alreadyOpen) && !error && <p role="status">Loading team…</p>}
      {error && <p role="alert">{error}</p>}
      <p><Link to="/teams" replace state={state}>Back to the editor</Link></p>
    </TeamStatus>
  );
}

function TeamEditor({ token, username }: { token: string; username: string }) {
  const { working, replace, update } = useSessionTeamDraft();
  const { logout } = useAuth();
  const draft = working?.draft ?? blankTeam;

  const [actionError, setActionError] = useState<TeamActionError>();
  const [achievementStatus, setAchievementStatus] = useState("");
  const [achievementQueue, setAchievementQueue] = useState<AchievementProgress[]>([]);
  const [actionStatus, setActionStatus] = useState("");
  const [busy, setBusy] = useState(false);
  const operation = useRef<AbortController | null>(null);
  const operationTrigger = useRef<HTMLElement | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  const [profileAttempt, setProfileAttempt] = useState(0);
  const [profile, setProfile] = useState<{ status: "loading" | "error" } |
    { status: "ready"; teams: SavedTeam[] }>({ status: "loading" });
  const [entries, setEntries] = useState<PokedexEntry[]>([]);
  const [loadStatus, setLoadStatus] = useState<"loading" | "success" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  const [dialog, setDialog] = useState<DialogState>(null);
  const compact = useSyncExternalStore(subscribeToCompactTeams, isCompactTeams);
  const showLoadSourceButtons = compact && dialog?.kind === "load" && !dialog.source;
  const [query, setQuery] = useState("");
  const [pickerPanel, setPickerPanel] = useState<PickerPanel | null>(null);
  const [statPoints, setStatPoints] = useState<StatPoints>(EMPTY_STAT_POINTS);

  const [moveState, setMoveState] = useState<MoveLoadState>({ status: "loading" });
  // Share the picker preferences across all team cards and dialog openings.
  const [moveSort, setMoveSort] = useState<MoveSortCriterion[]>([]);
  const [moveFilters, setMoveFilters] = useState(EMPTY_MOVE_FILTERS);
  const [moveAttempt, setMoveAttempt] = useState(0);
  const [itemCatalogue, setItemCatalogue] = useState<ItemCatalogue>({ status: "loading" });
  const [itemAttempt, setItemAttempt] = useState(0);

  const [dialogElement, setDialogElement] = useState<HTMLDialogElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const returnSlot = useRef<number | null>(null);

  function errorFor(controlId: string) {
    return actionError?.targets?.includes(controlId) ? ACTION_ERROR_ID : undefined;
  }

  useLayoutEffect(() => {
    if (busy || !actionError?.moveFocus) return;
    const target = actionError.targets?.[0];
    if (target) document.getElementById(target)?.focus();
  }, [actionError, busy]);

  const pokemonById = useMemo(() => new Map(entries.map(pokemon => [pokemon.id, pokemon])), [entries]);
  const selected = draft.members.map(member => member ? pokemonById.get(member.pokedexId) : undefined);
  const memberCount = draft.members.filter(Boolean).length;
  const monotypeTypes = draft.modality === "MONOTYPE" && dialog?.kind === "pokemon"
    ? commonMonotypeTypes(draft.members, pokemonById, dialog.slot) : null;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    getMyTeams(username, token, signal).then(teams => {
      if (!signal.aborted) setProfile({ status: "ready", teams });
    }).catch(error => {
      if (signal.aborted) return;
      if (error instanceof ApiError && error.status === 401) logout();
      setProfile({ status: "error" });
      controller.abort();
    });
    return () => controller.abort();
  }, [token, username, logout, profileAttempt]);

  useEffect(() => () => operation.current?.abort(), []);

  useEffect(() => {
    const controller = new AbortController();
    getMoves(controller.signal).then(moves => {
      if (!controller.signal.aborted) setMoveState({ status: "success", moves });
    }).catch(() => {
      if (!controller.signal.aborted) setMoveState({ status: "error" });
    });
    return () => controller.abort();
  }, [moveAttempt]);

  useEffect(() => {
    const controller = new AbortController();
    getEquippableItems(controller.signal).then(items => {
      if (!controller.signal.aborted) {
        setItemCatalogue({
          status: "success",
          options: items.map(({ name, type }) => ({ value: name, label: name, type })),
        });
      }
    }).catch(() => {
      if (!controller.signal.aborted) setItemCatalogue({ status: "error" });
    });
    return () => controller.abort();
  }, [itemAttempt]);

  useEffect(() => {
    const controller = new AbortController();
    getPokedexEntries(controller.signal).then(pokemon => {
      if (!controller.signal.aborted) {
        setEntries(pokemon);
        setLoadStatus("success");
      }
    }).catch(() => { if (!controller.signal.aborted) setLoadStatus("error"); });
    return () => controller.abort();
  }, [attempt]);

  function setDraft(change: Draft | ((previous: Draft) => Draft)) {
    if (operation.current) return;
    update(typeof change === "function" ? change(draft) : change);
    setActionError(undefined);
  }

  function confirmReplacement(message = "Replace the team and discard your unsaved changes?") {
    return !working?.dirty || window.confirm(message);
  }

  function nameNewTeam(name: string) {
    if (operation.current) return;
    replace({ draft: { ...draft, name }, origin: { kind: "new" }, dirty: true });
    setActionError(undefined);
  }

  async function runOperation(action: (signal: AbortSignal) => Promise<void>, triggerId?: string) {
    if (operation.current) return;
    const controller = new AbortController();
    operation.current = controller;
    const active = document.activeElement;
    operationTrigger.current = triggerId ? document.getElementById(triggerId)
      : triggerRef.current ?? (active instanceof HTMLElement ? active : null);
    setBusy(true);
    setActionError(undefined);
    setActionStatus("");
    try {
      await action(controller.signal);
    } catch (error) {
      if (controller.signal.aborted) return;
      if (error instanceof ApiError && error.status === 401) logout();
      setActionError({
        message: error instanceof Error ? error.message : "The operation failed.",
        targets: triggerId ? [triggerId] : undefined,
        suggestion: triggerId === "team-load" ? "Select a valid TrainerForge team file, such as one created with Export JSON." : undefined,
      });
    } finally {
      operation.current = null;
      if (!controller.signal.aborted) setBusy(false);
    }
  }

  function loadFromProfile(value: string) {
    if (profile.status !== "ready") return;
    const chosen = profile.teams.find(team => String(team.id) === value);
    if (!chosen || !confirmReplacement()) return;
    if (dialog?.kind === "load") closeDialog();
    void runOperation(async signal => {
      const { id } = chosen;
      const team = await getCompleteTeam(id, token, signal, username);
      if (signal.aborted) return;
      if (replace({ draft: team.draft, origin: { kind: "saved", id }, dirty: false })) setActionStatus("Team loaded.");
    });
  }

  function importFile(file: File) {
    if (loadStatus !== "success" || moveState.status !== "success" || itemCatalogue.status !== "success") {
      setActionError({
        message: "The Pokémon, move and item catalogues must be loaded before importing a team.",
        targets: ["team-load"],
        suggestion: "Wait for the catalogues to load or retry a failed catalogue before selecting the file again.",
      });
      return;
    }
    const moves = new Set(moveState.moves.map(move => move.name));
    const items = new Set(itemCatalogue.options.map(item => item.value));
    void runOperation(async signal => {
      if (file.size > 256 * 1024) throw new Error("The team file is too large.");
      const raw = await file.text();
      if (signal.aborted) return;
      let data: unknown;
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error("The file does not contain valid JSON.");
      }
      const imported = readTeamFile(data, { pokedex: pokemonById, moves, items, games: gameCatalogue, natures: teamNatures });
      if (imported.modalityChanged) {
        const warning = "The file uses a legacy modality. It will open as Normal.";
        const question = working?.dirty ? " Replace the draft and discard your unsaved changes?" : " Open this team?";
        if (!window.confirm(warning + question)) return;
      } else if (!confirmReplacement()) return;
      if (replace({ draft: imported.draft, origin: { kind: "import" }, dirty: true })) setActionStatus("Team imported.");
    }, "team-load");
  }

  function saveTeam() {
    if (!working) return;
    setActionStatus("");
    const slot = incompleteSlot(draft);
    let error: TeamActionError | undefined;
    if (!draft.name.trim()) {
      error = { message: "Enter a team name.", targets: ["team-name"] };
    } else if (draft.gameId === null) {
      error = { message: "Choose a game before saving.", targets: ["team-game"] };
    } else if (slot !== -1) {
      const member = draft.members[slot];
      const targets = [];
      if (!member?.ability.trim()) targets.push(`team-slot-${slot + 1}-ability`);
      if (!member?.moves[0].trim()) targets.push(`team-slot-${slot + 1}-move-1`);
      error = { message: `Slot ${slot + 1} needs an ability and a move in its first move slot.`, targets };
    } else if (draft.modality === "MONOTYPE" && commonMonotypeTypes(draft.members, pokemonById)?.length === 0) {
      error = {
        message: "All Pokémon in a Monotype team must share a type.",
        targets: ["team-modality"],
        suggestion: "Choose another modality or change the roster so all members share a type.",
      };
    }
    if (error) {
      setActionError({ ...error, moveFocus: true });
      return;
    }
    const id = working.origin.kind === "saved" ? working.origin.id : null;
    void runOperation(async signal => {
      setAchievementStatus("");
      const team = await saveCompleteTeam(draft, id, token, signal);
      if (signal.aborted) return;
      if (!replace({ draft: team.draft, origin: { kind: "saved", id: team.id }, dirty: false })) return;
      setProfileAttempt(previous => previous + 1);
      try {
        const unlocked = await checkAchievements({
          type: "teamSaved",
          draft: team.draft,
          pokedex: pokemonById,
          moves: moveState.status === "success" ? moveState.moves : undefined,
        }, token, signal);
        if (signal.aborted) return;
        if (unlocked.length) setAchievementQueue(previous => [...previous, ...unlocked]);
        setActionStatus("Team saved.");
      } catch {
        if (signal.aborted) return;
        const notice = "Team saved. Could not check achievements. Save again to retry.";
        setAchievementStatus(notice);
        setActionStatus(notice);
      }
    });
  }

  function deleteTeam() {
    if (savedId === null) return;
    closeDialog();
    void runOperation(async signal => {
      await deleteSavedTeam(savedId, token, signal);
      if (signal.aborted || !replace({ draft: emptyDraft(), origin: { kind: "new" }, dirty: false })) return;
      setProfile(current => current.status === "ready"
        ? { ...current, teams: current.teams.filter(team => team.id !== savedId) } : current);
      setProfileAttempt(previous => previous + 1);
      setActionStatus("Saved team deleted.");
    });
  }

  function changeModality(modality: Modality) {
    if (modality === "MONOTYPE" && commonMonotypeTypes(draft.members, pokemonById)?.length === 0) {
      setActionError({
        message: "All Pokémon in a Monotype team must share a type.",
        targets: ["team-modality"],
        suggestion: "Choose another modality or change the roster so all members share a type.",
      });
      return;
    }
    setDraft({ ...draft, modality });
  }

  useLayoutEffect(() => {
    const element = dialogElement;
    if (!element) return;
    if (dialog) {
      if (!element.open) element.showModal();
      const input = element.querySelector<HTMLInputElement>("input");
      const cancel = element.querySelector<HTMLButtonElement>(".team-dialog__erase-actions button");
      const source = element.querySelector<HTMLButtonElement>(
        ".team-dialog__load-sources button, .team-dialog__profile-teams button",
      );
      const close = element.querySelector<HTMLButtonElement>(".team-dialog__header button");
      (input ?? cancel ?? source ?? close)?.focus();
      return;
    }

    if (element.open) element.close();
    const trigger = triggerRef.current;
    if (!trigger && returnSlot.current === null) return;
    const slot = returnSlot.current;
    const slotControl = slot === null ? null : document.getElementById(`team-slot-${slot + 1}`)
      ?.querySelector<HTMLButtonElement>(".team-pokemon__species, .team-slot__add, .team-slot__unavailable button");
    const destination = trigger?.isConnected && !trigger.disabled ? trigger : slotControl;
    (destination ?? document.getElementById("team-name"))?.focus();
    triggerRef.current = null;
    returnSlot.current = null;
  }, [dialog, dialogElement, showLoadSourceButtons]);

  useLayoutEffect(() => {
    if (!busy && document.activeElement === document.body) {
      const trigger = operationTrigger.current;
      if (trigger && trigger !== document.body) {
        const destination = trigger.isConnected && !trigger.matches(":disabled") ? trigger : document.getElementById("team-name");
        destination?.focus();
      }
    }
    if (!busy) operationTrigger.current = null;
  }, [busy]);

  function openDialog(state: NonNullable<DialogState>, trigger: HTMLButtonElement) {
    triggerRef.current = trigger;
    returnSlot.current = "slot" in state ? state.slot : null;
    setQuery("");
    setPickerPanel(null);
    if (state.kind === "stat-points") {
      setStatPoints(draft.members[state.slot]?.statPoints ?? EMPTY_STAT_POINTS);
    }
    setDialog(state);
  }

  function closeDialog() {
    setDialog(null);
  }

  function chooseLoadSource(source: string) {
    if (source === "profile") setDialog({ kind: "load", source });
    if (source === "json") {
      dialogElement?.close();
      closeDialog();
      fileInput.current?.click();
    }
  }

  function retryProfile() {
    setProfile({ status: "loading" });
    setProfileAttempt(previous => previous + 1);
  }

  function updateMember(slot: number, update: Partial<Member>) {
    setDraft(previous => ({ ...previous, members: previous.members.map((member, index) => index === slot && member ? { ...member, ...update } : member) }));
  }

  function removeMember(slot: number) {
    if (operation.current) return;
    setDraft(previous => ({ ...previous, members: previous.members.map((value, index) => index === slot ? null : value) }));
    requestAnimationFrame(() => {
      document.getElementById(`team-slot-${slot + 1}`)?.querySelector<HTMLButtonElement>(".team-slot__add")?.focus();
    });
  }

  function retryItemCatalogue() {
    setItemCatalogue({ status: "loading" });
    setItemAttempt(previous => previous + 1);
  }

  function retryMoves() {
    setMoveState({ status: "loading" });
    setMoveAttempt(previous => previous + 1);
  }

  function choosePokemon(pokemon: PokedexEntry) {
    if (dialog?.kind !== "pokemon") return;
    if (monotypeTypes && !getPokemonTypes(pokemon).some(type => monotypeTypes.includes(type))) return;
    setDraft(previous => ({ ...previous, members: previous.members.map((member, index) => index === dialog.slot
      ? newMember(pokemon)
      : member) }));
    closeDialog();
  }

  function updateMove(slot: number, index: number, name: string) {
    const member = draft.members[slot];
    if (!member) return;
    const moves: Member["moves"] = [...member.moves];
    moves[index] = name;
    updateMember(slot, { moves });
  }

  function chooseMove(move: MoveOption | null) {
    if (dialog?.kind !== "move") return;
    const member = draft.members[dialog.slot];
    if (!member || member.pokedexId !== dialog.pokedexId) return;
    updateMove(dialog.slot, dialog.index, move?.name ?? "");
    closeDialog();
  }

  const isPokemonPicker = dialog?.kind === "pokemon";
  const moveDialog = dialog?.kind === "move" ? dialog : null;
  const movePokemon = moveDialog ? selected[moveDialog.slot] : undefined;
  const [moveType, moveSecondType] = movePokemon ? getPokemonTypes(movePokemon) : [];
  const isPicker = isPokemonPicker || moveDialog !== null;
  const spentPoints = getStatPointTotal(statPoints);
  const remainingPoints = STAT_POINT_BUDGET - spentPoints;

  function changeStatPoints(stat: PokedexStat, requestedPoints: number) {
    setStatPoints(previous => {
      const points = Math.min(getStatPointLimit(previous, stat), Math.max(0, Math.trunc(requestedPoints) || 0));
      return { ...previous, [stat]: points };
    });
  }

  function saveStatPoints(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (dialog?.kind !== "stat-points" || !isValidStatPoints(statPoints)) return;
    updateMember(dialog.slot, { statPoints });
    closeDialog();
  }

  function downloadTeam() {
    const data = {
      schemaVersion: TEAM_SCHEMA_VERSION, ...draft,
      members: draft.members.map((member, slot) => member ? { ...member, name: selected[slot]?.name } : null),
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${draft.name.trim().replace(/[^a-z0-9_-]+/gi, "-") || "pokemon-team"}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const savedId = working?.origin.kind === "saved" ? working.origin.id : null;
  const profileOptions = profile.status === "ready"
    ? profile.teams.map(team => ({ value: String(team.id), label: team.name })) : [];
  const isConfirmation = dialog?.kind === "clear" || dialog?.kind === "delete";

  const dialogTitle = dialog?.kind === "move"
    ? `MOVE ${dialog.index + 1}`
    : {
        pokemon: "Choose a Pokémon",
        "stat-points": "Stat Points",
        load: "Load team",
        clear: "Clear draft?",
        delete: "Delete saved team?",
      }[dialog?.kind ?? "pokemon"];

  return (
    <div className="teams-page">
      <Header />
      <main id="main-content" tabIndex={-1} className="teams-page__main" aria-labelledby="teams-title">
        <div className="teams-page__heading">
          <img src={teamsIcon} alt="" />
          <h1 id="teams-title">Team <span>Editor</span></h1>
        </div>

        <span className="visually-hidden" role="status">{busy ? "" : actionStatus}</span>
        <div className="teams-page__workspace" inert={busy}>
          <section
            className="team-roster"
            aria-label={`Team Pokémon, ${memberCount} of ${TEAM_SIZE}`}
          >
            {draft.members.map((member, slot) => {
              const pokemon = selected[slot];

              function chooseSlotPokemon(trigger: HTMLButtonElement) {
                openDialog({ kind: "pokemon", slot }, trigger);
              }

              function onChooseSlotPokemon(event: MouseEvent<HTMLButtonElement>) {
                chooseSlotPokemon(event.currentTarget);
              }

              let content: ReactNode;

              if (member && pokemon) {
                content = (
                  <TeamCard
                    pokemon={pokemon}
                    slotNumber={slot + 1}
                    moves={member.moves}
                    ability={member.ability}
                    item={member.item}
                    abilityErrorId={errorFor(`team-slot-${slot + 1}-ability`)}
                    firstMoveErrorId={errorFor(`team-slot-${slot + 1}-move-1`)}
                    itemCatalogue={itemCatalogue}
                    onRetryItems={retryItemCatalogue}
                    statPoints={member.statPoints}
                    onRemove={() => removeMember(slot)}
                    onReplace={chooseSlotPokemon}
                    onChooseMove={(index, trigger) => openDialog({ kind: "move", slot, index, pokedexId: pokemon.id }, trigger)}
                    movePicker={moveDialog?.slot === slot && dialogElement ? {
                      dialog: dialogElement,
                      compact,
                      moveIndex: moveDialog.index,
                      moveState,
                      moveSort,
                      setMoveSort,
                      moveFilters,
                      setMoveFilters,
                      query,
                      onQueryChange: setQuery,
                      panel: pickerPanel,
                      setPanel: setPickerPanel,
                      onRetry: retryMoves,
                      onSelect: chooseMove,
                    } : undefined}
                    onClearMove={index => updateMove(slot, index, "")}
                    onAbilityChange={ability => updateMember(slot, { ability })}
                    onItemChange={item => updateMember(slot, { item })}
                    onEditStatPoints={trigger => openDialog({ kind: "stat-points", slot }, trigger)}
                  />
                );
              } else if (member) {
                content = (
                  <div className="team-slot__unavailable">
                    <p>{loadStatus === "loading" ? "Loading Pokémon…" : "Pokémon unavailable"}</p>
                    <button type="button" onClick={onChooseSlotPokemon}>Replace Pokémon</button>
                    <button type="button" onClick={() => removeMember(slot)}>Remove</button>
                  </div>
                );
              } else {
                content = (
                  <button
                    className="team-slot__add"
                    type="button"
                    aria-label={`Add Pokémon to slot ${slot + 1}`}
                    onClick={onChooseSlotPokemon}
                  >
                    <span aria-hidden="true">
                      <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="4">
                        <path d="M16 32h32M32 16v32" />
                      </svg>
                    </span>
                    <span className="team-slot__label">Add Pokémon</span>
                  </button>
                );
              }

              return (
                <div id={`team-slot-${slot + 1}`} className={`team-slot${member ? " team-slot--filled" : ""}`} key={slot}>
                  {content}
                </div>
              );
            })}
          </section>

          <aside className="team-details">
            <section className="team-data" aria-labelledby="team-data-title">
              <h2 id="team-data-title">DATA</h2>

              <Combobox
                inputId="team-name"
                descriptionId="team-name-help"
                errorId={errorFor("team-name")}
                label="Team name"
                placeholder="NAME"
                maxLength={100}
                inputClassName="team-control"
                value={savedId === null ? "" : String(savedId)}
                displayValue={draft.name}
                options={profileOptions}
                createOption={{ label: "New Team", onSelect: nameNewTeam }}
                invalidMessage="Choose a saved team or select New Team to use this name."
                onChange={loadFromProfile}
              />
              <span id="team-name-help" className="visually-hidden">
                Choose a saved team, or enter up to 100 characters and select New Team.
              </span>
              <Combobox
                inputId="team-game"
                descriptionId="team-game-help"
                errorId={errorFor("team-game")}
                label="Game"
                placeholder="GAME"
                inputClassName="team-control"
                value={draft.gameId === null ? "" : String(draft.gameId)}
                displayValue={GAME_OPTIONS.find(option => option.value === String(draft.gameId))?.label ?? ""}
                options={GAME_OPTIONS}
                clearLabel="Clear game"
                onChange={value => setDraft({ ...draft, gameId: value ? Number(value) : null })}
              />
              <span id="team-game-help" className="visually-hidden">Choose a game before saving the team.</span>
              <div className="team-data__last-row">
                <Combobox
                  inputId="team-modality"
                  descriptionId={errorFor("team-modality")}
                  label="Modality"
                  inputClassName="team-control"
                  value={draft.modality}
                  options={MODALITY_OPTIONS}
                  onChange={value => { if (value) changeModality(value as Modality); }}
                />
                <label className="team-data__public">
                  <AccentCheckbox
                    checked={draft.publicTeam}
                    onCheckedChange={publicTeam => setDraft({ ...draft, publicTeam })}
                  />
                  PUBLIC TEAM
                </label>
              </div>
            </section>

            <TypeAnalyzer
              compact={compact}
              members={draft.members}
              pokedex={pokemonById}
              moveState={moveState}
              onRetry={retryMoves}
            />

            <div className="teams-page__actions" role="group" aria-label="Team actions">
              <button
                className="teams-page__action"
                type="button"
                aria-label="Save team"
                title="Save team"
                disabled={busy || !working}
                onClick={saveTeam}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2ZM7 3v5h10V3M7 21v-8h10v8" />
                </svg>
              </button>
              <button
                className="teams-page__action"
                type="button"
                id="team-load"
                aria-label="Load team"
                aria-describedby={[IMPORT_HELP_ID, errorFor("team-load")].filter(Boolean).join(" ")}
                title="Load team"
                disabled={busy}
                aria-haspopup="dialog"
                onClick={event => openDialog({ kind: "load" }, event.currentTarget)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3 18V6a2 2 0 0 1 2-2h4l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
                </svg>
              </button>
              <button
                className="teams-page__action"
                type="button"
                aria-label="Export JSON"
                title="Export JSON"
                disabled={busy || !working}
                onClick={downloadTeam}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 4v12m-4-4 4 4 4-4M4 15v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4" />
                </svg>
              </button>
              <button
                className="teams-page__action"
                type="button"
                aria-label="Clear draft"
                title="Clear draft"
                disabled={busy || !working}
                aria-haspopup="dialog"
                onClick={event => openDialog({ kind: "clear" }, event.currentTarget)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 6 12 12M18 6 6 18" />
                </svg>
              </button>
              <button
                className="teams-page__action teams-page__action--erase"
                type="button"
                aria-label="Delete team"
                title="Delete team"
                disabled={busy || savedId === null}
                aria-haspopup="dialog"
                onClick={event => openDialog({ kind: "delete" }, event.currentTarget)}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5m4-5v5" />
                </svg>
              </button>
            </div>
            <span className="visually-hidden" id={IMPORT_HELP_ID}>
              To import, choose From JSON and select a TrainerForge team file up to 256 KB.
            </span>
            {actionError && (
              <p id={ACTION_ERROR_ID} className="teams-page__action-error" role={actionError.moveFocus ? undefined : "alert"}>
                {actionError.message}
                {actionError.suggestion && <span className="visually-hidden"> {actionError.suggestion}</span>}
              </p>
            )}
            {achievementStatus && <p aria-hidden={actionStatus.includes(achievementStatus) || undefined}>{achievementStatus}</p>}
          </aside>
        </div>
      </main>
      <AchievementToast
        achievement={achievementQueue[0]}
        onDismiss={() => setAchievementQueue(previous => previous.slice(1))}
      />
      <Footer />
      <input
        ref={fileInput}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={event => {
          const file = event.currentTarget.files?.[0];
          event.currentTarget.value = "";
          if (file) importFile(file);
        }}
      />
      <dialog
        className={isPicker ? "team-dialog team-dialog--picker" : isConfirmation ? "team-dialog team-dialog--erase" :
          dialog?.kind === "load" ? "team-dialog team-dialog--load" : "team-dialog"}
        ref={setDialogElement}
        aria-labelledby="team-dialog-title"
        aria-describedby={isConfirmation ? "team-erase-description" : undefined}
        onCancel={event => {
          event.preventDefault();
          if (!isPicker || !pickerPanel) {
            closeDialog();
            return;
          }
          event.currentTarget.querySelector<HTMLButtonElement>(".team-dialog__tool[aria-expanded=true]")?.focus();
          setPickerPanel(null);
        }}
        onClick={event => { if (event.target === event.currentTarget) closeDialog(); }}
      >
        <div className="team-dialog__header">
          <h2 id="team-dialog-title">
            {dialogTitle}{movePokemon && " "}
            {movePokemon && (
              <span className="team-dialog__move-subtitle">
                for{" "}
                <strong
                  className={moveSecondType ? "team-dialog__move-pokemon--gradient" : undefined}
                  style={{
                    color: moveType ? getTypeColor(moveType) : undefined,
                    backgroundImage: moveSecondType
                      ? `linear-gradient(to right, ${getTypeColor(moveType)}, ${getTypeColor(moveSecondType)})`
                      : undefined,
                  }}
                >
                  {movePokemon.name}
                </strong>
              </span>
            )}
          </h2>
          {!isConfirmation && (
            <button
              type="button"
              className={isPicker ? "team-dialog__picker-close" : undefined}
              aria-label="Close dialog"
              onClick={closeDialog}
            >
              {isPicker ? (
                <svg
                  aria-hidden="true"
                  width="16"
                  height="16"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                >
                  <path d="m4 4 8 8M12 4l-8 8" />
                </svg>
              ) : "×"}
            </button>
          )}
        </div>
        {isConfirmation && <>
          <p id="team-erase-description">{dialog?.kind === "delete"
            ? `Delete “${draft.name}” from your profile and clear this draft? This cannot be undone.`
            : "This will clear all Pokémon and team settings from your draft."}</p>
          <div className="team-dialog__erase-actions">
            <button className="team-dialog__secondary" type="button" onClick={closeDialog}>CANCEL</button>
            <button
              className="team-dialog__primary"
              type="button"
              onClick={() => {
                if (dialog?.kind === "delete") {
                  deleteTeam();
                  return;
                }
                if (replace({ draft: emptyDraft(), origin: { kind: "new" }, dirty: false })) setActionStatus("Draft cleared.");
                setActionError(undefined);
                closeDialog();
              }}
            >
              {dialog?.kind === "delete" ? "DELETE TEAM" : "CLEAR DRAFT"}
            </button>
          </div>
        </>}
        {dialog?.kind === "load" && (dialog.source === "profile" ? <>
          {profile.status === "loading" && <p role="status">Loading saved teams…</p>}
          {profile.status === "error" && <p role="alert">Could not load your saved teams.{" "}
            <button type="button" className="team-dialog__primary" onClick={retryProfile}>Retry</button></p>}
          {profile.status === "ready" && (
            profileOptions.length === 0 ? <p>No saved teams.</p> : compact ? (
              <div className="team-dialog__profile-teams" role="group" aria-label="Teams from my profile">
                {profileOptions.map(({ value, label }) => (
                  <button key={value} type="button" onClick={() => loadFromProfile(value)}>{label}</button>
                ))}
              </div>
            ) : (
              <Combobox
                label="Teams from my profile"
                placeholder="Choose a team"
                value=""
                inputClassName="team-control"
                options={profileOptions}
                onChange={loadFromProfile}
              />
            )
          )}
          <button
            className="team-dialog__secondary team-dialog__load-back"
            type="button"
            onClick={() => setDialog({ kind: "load" })}
          >
            Back
          </button>
        </> : showLoadSourceButtons ? (
          <div className="team-dialog__load-sources" role="group" aria-label="Load source">
            {LOAD_OPTIONS.map(({ value, label }) => (
              <button key={value} type="button" onClick={() => chooseLoadSource(value)}>{label}</button>
            ))}
          </div>
        ) :
          <Combobox
            label="Load source"
            placeholder="Choose a source"
            value=""
            inputClassName="team-control"
            options={LOAD_OPTIONS}
            readOnly
            instantSelection
            onChange={chooseLoadSource}
          />)}
        <PokemonPicker
          active={isPokemonPicker}
          entries={entries}
          requiredTypes={monotypeTypes}
          status={loadStatus}
          query={query}
          onQueryChange={setQuery}
          panel={pickerPanel}
          onPanelChange={setPickerPanel}
          onRetry={() => {
            setLoadStatus("loading");
            setAttempt(previous => previous + 1);
          }}
          onSelect={choosePokemon}
        />
        {dialog?.kind === "stat-points" && (
          <form onSubmit={saveStatPoints} className="team-dialog__stat-points">
            <div className="team-dialog__stat-budget">
              <p id="team-stat-budget" role="status">
                <strong>{remainingPoints < 0 ? `${-remainingPoints} SP over budget` : `${remainingPoints} SP remaining`}</strong>
                {" "}<span>{spentPoints} / {STAT_POINT_BUDGET} used</span>
              </p>
              <progress
                aria-label="Stat Points used"
                value={Math.min(spentPoints, STAT_POINT_BUDGET)}
                max={STAT_POINT_BUDGET}
              />
            </div>
            {POKEDEX_STATS.map(({ stat, label }) => {
              const value = statPoints[stat];
              const limit = getStatPointLimit(statPoints, stat);
              return (
                <div key={stat} className="team-dialog__stat-row">
                  <label htmlFor={`team-stat-${stat}`}>{label}</label>
                  <div className="team-dialog__stat-stepper">
                    <button
                      type="button"
                      aria-label={`Decrease ${label}`}
                      disabled={value === 0}
                      onClick={() => changeStatPoints(stat, value - 1)}
                    >
                      -
                    </button>
                    <input
                      id={`team-stat-${stat}`}
                      type="number"
                      aria-describedby="team-stat-budget"
                      min={0}
                      max={limit}
                      step={1}
                      required
                      value={value}
                      onChange={event => changeStatPoints(stat, event.currentTarget.valueAsNumber)}
                    />
                    <button
                      type="button"
                      aria-label={`Increase ${label}`}
                      disabled={value >= limit}
                      onClick={() => changeStatPoints(stat, value + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
            <div className="team-dialog__stat-actions">
              <button
                type="button"
                disabled={spentPoints === 0}
                onClick={() => setStatPoints(EMPTY_STAT_POINTS)}
              >
                Reset
              </button>
              <button
                className="team-dialog__primary"
                type="submit"
                disabled={!isValidStatPoints(statPoints)}
              >
                SAVE
              </button>
            </div>
          </form>
        )}
      </dialog>
    </div>
  );
}
