import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type Ref } from "react";
import { Link, useLocation, useSearchParams } from "react-router";

import simulatorIcon from "../../assets/brand/sections/simulator_icon.png";
import TeamPanel, { type PanelOutcome } from "../../components/common/teamPanel";
import TeamPicker from "../../components/common/teamPicker";
import AchievementToast from "../../components/layout/achievementToast/achievementToast";
import Header from "../../components/layout/header";
import Footer from "../../components/layout/footer";
import { gameCatalogue, teamNatures } from "../../constants/teamCatalogue";
import { useAuth } from "../../context/useAuth";
import { useSessionTeamDraft, useSessionTeamDraftRevision } from "../../hooks/useSessionTeamDraft";
import { checkAchievements, type AchievementProgress } from "../../services/achievementService";
import { ApiError } from "../../services/api";
import { getPokedexEntries } from "../../services/pokedexService";
import {
  getCompleteTeam,
  getEligibleTeams,
  simulateBattle,
  type BattleResult,
  type BattleSelection,
  type CompleteTeam,
  type SavedTeam,
} from "../../services/teamService";
import type { PokedexEntry } from "../../types/pokedexTypes";
import { commonMonotypeTypes, incompleteSlot, readTeamFile, type Draft } from "../../utils/teamDraft";

import "./simulator.css";

type Side = "one" | "two";
type PresetTeam = { key: `preset:${string}`; name: string; draft: Draft };
type Choice = { key: "draft"; name: string } | { key: string; team: SavedTeam; name: string } | PresetTeam;
type Detail = { team: CompleteTeam } | { error: string };
type Catalogue = {
  own: SavedTeam[];
  demo: SavedTeam[];
  presets: PresetTeam[];
  pokedex: Map<number, PokedexEntry>;
};
type BattleState = { key: string; result: BattleResult; achievementStatus?: string } | { key: string; error: string };

const otherSide: Record<Side, Side> = { one: "two", two: "one" };
const sides: Side[] = ["one", "two"];
const sideLabels: Record<Side, string> = {
  one: "P1 (Player)",
  two: "P2 (AI)",
};
const scoreDifferenceFormat = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 2 });

const legacyPresetKeys = new Map<string, PresetTeam["key"]>([
  ["3", "preset:LIKO"],
  ["5", "preset:ROD"],
]);

const formerDemoKeys = new Set(legacyPresetKeys.values());
const presetTeamFiles = import.meta.glob<unknown>("./preset-teams/*.json", { eager: true, import: "default" });

function loadPresetTeams(pokedex: Map<number, PokedexEntry>): PresetTeam[] {
  const presets = Object.entries(presetTeamFiles).flatMap(([path, data]): PresetTeam[] => {
    const filename = path.slice("./preset-teams/".length);
    try {
      const { draft } = readTeamFile(data, { pokedex, games: gameCatalogue, natures: teamNatures });
      if (!draft.name.trim() || !draft.members.some(Boolean) || incompleteSlot(draft) !== -1) {
        throw new Error("Preset teams need a name and at least one Pokémon, with an ability and a first move in each occupied slot.");
      }
      return [{ key: `preset:${filename.slice(0, -".json".length)}`, name: draft.name, draft }];
    } catch (error) {
      console.error(`Could not load preset team ${filename}.`, error);
      return [];
    }
  });

  // Preserve the former demo teams' precedence in the P2 picker and default selection.
  return presets.sort((left, right) => Number(formerDemoKeys.has(right.key)) - Number(formerDemoKeys.has(left.key)));
}

function BattleButton({ onBattle, buttonRef }: { onBattle?: () => void; buttonRef?: Ref<HTMLButtonElement> }) {
  return (
    <button
      ref={buttonRef}
      className="simulator-arena__start"
      type="button"
      aria-label="Start battle"
      disabled={!onBattle}
      onClick={onBattle}
    >
      <img src={simulatorIcon} alt="" width={260} height={260} />
    </button>
  );
}

function EmptyArena({ children }: { children: ReactNode }) {
  return (
    <>
      {sides.map(side => (
        <TeamPanel key={side} sideLabel={sideLabels[side]} className={`simulator-arena__team--${side}`} />
      ))}
      <div className="simulator-arena__battle"><BattleButton />{children}</div>
    </>
  );
}

function SavedArena({ token, username, onAchievements }: {
  token: string;
  username: string;
  onAchievements: (unlocked: AchievementProgress[]) => void;
}) {
  const { logout } = useAuth();
  const [attempt, setAttempt] = useState(0);
  const [loaded, setLoaded] = useState<{ catalogue: Catalogue; started: number }>();
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const started = performance.now();
    Promise.all([getEligibleTeams(username, token, signal), getPokedexEntries(signal)])
      .then(([teams, entries]) => {
        if (signal.aborted) return;
        const pokedex = new Map(entries.map(entry => [entry.id, entry]));
        setLoaded({ started, catalogue: { ...teams, pokedex, presets: loadPresetTeams(pokedex) } });
      })
      .catch(failure => {
        if (signal.aborted) return;
        if (failure instanceof ApiError && failure.status === 401) logout();
        setError("Could not load teams or the Pokédex.");
        controller.abort();
      });
    return () => controller.abort();
  }, [token, username, logout, attempt]);

  if (loaded) return <Matchup
    token={token}
    catalogue={loaded.catalogue}
    initialStart={loaded.started}
    onAchievements={onAchievements}
  />;

  return (
    <EmptyArena>
      {error ? <p role="alert">{error}{" "}
        <button
          type="button"
          onClick={() => {
            setError("");
            setAttempt(previous => previous + 1);
          }}
        >
          Retry
        </button>
      </p> : <p role="status">Loading teams…</p>}
    </EmptyArena>
  );
}

function choices(teams: SavedTeam[]): Choice[] {
  return teams.map(team => ({ key: String(team.id), name: team.name, team }));
}

function requestedChoice(params: URLSearchParams, side: Side) {
  const value = params.get(side);
  return value === "draft" || value === "none" || value?.startsWith("preset:") || (value && /^[1-9]\d*$/.test(value))
    ? value : null;
}

function panelOutcome(result: BattleResult | undefined, side: Side): PanelOutcome | undefined {
  if (!result?.outcome) return;
  if (result.outcome === "DRAW") return "draw";
  return (result.outcome === "TEAM_ONE" ? "one" : "two") === side ? "win" : "loss";
}

type MatchupMeasurement = { start: number; key: string; requests: number };

function beginMeasurement(key: string, start = performance.now()): MatchupMeasurement {
  return { start, key, requests: 0 };
}

function Matchup({ token, catalogue, initialStart, onAchievements }: {
  token: string;
  catalogue: Catalogue;
  initialStart: number;
  onAchievements: (unlocked: AchievementProgress[]) => void;
}) {
  const { logout } = useAuth();
  const { working, storageAvailable } = useSessionTeamDraft();
  const [params, setParams] = useSearchParams();

  const [activePicker, setActivePicker] = useState<Side | null>(null);
  const pickerSide = activePicker ?? "one";
  const pickerTrigger = useRef<HTMLButtonElement | null>(null);
  const picker = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    const dialog = picker.current;
    if (!activePicker || !dialog || dialog.open) return;
    dialog.showModal();
    dialog.querySelector<HTMLElement>("h2")?.focus();
  }, [activePicker]);

  const [battle, setBattle] = useState<BattleState>();
  const [pending, setPending] = useState(false);
  const battleRequest = useRef<AbortController | null>(null);
  const battleButton = useRef<HTMLButtonElement>(null);
  const returnBattleFocus = useRef(false);

  useLayoutEffect(() => {
    if (pending || !returnBattleFocus.current) return;
    returnBattleFocus.current = false;
    if (document.activeElement === document.body) {
      battleButton.current?.focus({ preventScroll: window.matchMedia("(max-width: 48rem)").matches });
    }
  }, [pending]);

  const [details, setDetails] = useState(new Map<number, Detail>());
  const completed = useRef(new Map<number, Detail>());
  const requests = useRef(new Map<number, AbortController>());
  const [retry, setRetry] = useState(0);
  const uptime = useRef<MatchupMeasurement | null>(null);

  const own = choices(catalogue.own);
  const ownedPresetKeys = new Set(own.map(team => legacyPresetKeys.get(team.key)));
  const presets = catalogue.presets.filter(team => !ownedPresetKeys.has(team.key));
  const opponents = [...choices(catalogue.demo), ...presets];
  const local: Choice[] = working ? [{ key: "draft", name: working.draft.name.trim() || "Unnamed team" }] : [];
  const options = { one: [...own, ...local], two: [...own, ...local, ...opponents] };
  const requestedOne = requestedChoice(params, "one");
  const requestedP2 = requestedChoice(params, "two");
  const requestedTwo = requestedP2 && !own.some(team => team.key === requestedP2)
    ? legacyPresetKeys.get(requestedP2) ?? requestedP2
    : requestedP2;
  const one = requestedOne ? options.one.find(team => team.key === requestedOne)
    : options.one.find(team => team.key !== requestedTwo);
  const two = requestedTwo ? options.two.find(team => team.key === requestedTwo && team.key !== one?.key)
    : options.two.find(team => team.key !== one?.key);
  const selected = { one, two };
  const missing = (requestedOne && requestedOne !== "none" && !one) || (requestedTwo && requestedTwo !== "none" && !two);
  const firstId = one && "team" in one ? one.team.id : undefined;
  const secondId = two && "team" in two ? two.team.id : undefined;
  const battleKey = `${one?.key ?? ""}:${two?.key ?? ""}`;

  useEffect(() => {
    const activeRequests = requests.current;
    return () => {
      activeRequests.forEach(controller => controller.abort());
      activeRequests.clear();
      battleRequest.current?.abort();
    };
  }, []);

  useEffect(() => {
    const measure = beginMeasurement(battleKey, uptime.current ? undefined : initialStart);
    uptime.current = measure;
    for (const id of [firstId, secondId]) {
      if (id === undefined || completed.current.has(id)) continue;
      if (requests.current.has(id)) continue;
      const controller = new AbortController();
      const { signal } = controller;
      requests.current.set(id, controller);
      const store = (value: Detail) => {
        if (signal.aborted) return;
        completed.current.set(id, value);
        setDetails(new Map(completed.current));
      };
      measure.requests++;
      getCompleteTeam(id, token, signal).then(team => store({ team })).catch(error => {
        if (signal.aborted) return;
        if (error instanceof ApiError && error.status === 401) logout();
        const description = error instanceof ApiError && error.status === 404
          ? "A selected team is no longer available. Choose another team."
          : "Could not load a selected team.";
        store({ error: description });
      }).finally(() => {
        if (requests.current.get(id) === controller) requests.current.delete(id);
      });
    }
  }, [firstId, secondId, battleKey, token, logout, retry, initialStart]);

  const match = sides.map(side => {
    const choice = selected[side];
    const detail = choice && "team" in choice ? details.get(choice.team.id) : undefined;
    const preset = choice && "draft" in choice ? choice.draft : undefined;
    return {
      side, choice, detail,
      draft: choice?.key === "draft" ? working?.draft : preset ?? (detail && "team" in detail ? detail.team.draft : undefined),
    };
  });
  const [left, right] = match;
  const loadError = match.find(({ detail }) => detail && "error" in detail)?.detail;
  let hint = "";
  if (missing) hint = "A previous selection is no longer available. Choose another team.";
  else if (!one || !two) hint = "Choose a team for each side.";
  else if (left.draft && right.draft) {
    for (const { side, draft } of match) {
      if (!draft) continue;
      const count = draft.members.filter(Boolean).length;
      const missingMove = incompleteSlot(draft);
      if (!count) hint = `${sideLabels[side]} needs at least one Pokémon.`;
      else if (missingMove !== -1) hint = `${sideLabels[side]}, slot ${missingMove + 1} needs an ability and a first move.`;
      else if (draft.modality === "MONOTYPE" && commonMonotypeTypes(draft.members, catalogue.pokedex)?.length === 0) {
        hint = `${sideLabels[side]} must share one Pokémon type.`;
      }
      if (hint) break;
    }
    if (!hint && left.draft.members.filter(Boolean).length !== right.draft.members.filter(Boolean).length) {
      hint = "Both teams need the same number of Pokémon.";
    }
  }
  const ready = Boolean(left.draft && right.draft && !hint);

  useEffect(() => {
    const measure = uptime.current;
    if (ready && measure?.key === battleKey) {
      performance.measure("trainerforge:simulator:ready", {
        start: measure.start, end: performance.now(), detail: { teamDetailRequests: measure.requests },
      });
      uptime.current = { ...measure, key: "" };
    }
  }, [ready, battleKey]);

  const matchup = new URLSearchParams();
  for (const side of sides) if (selected[side]) matchup.set(side, selected[side].key);

  function canSwap(choice: Choice, side: Side) {
    if (choice.key !== selected[otherSide[side]]?.key) return true;
    const current = selected[side];
    return !current || options[otherSide[side]].some(option => option.key === current.key);
  }

  function closeTeamPicker() {
    picker.current?.close();
    setActivePicker(null);
    pickerTrigger.current?.focus();
    pickerTrigger.current = null;
  }

  function choose(choice: Choice) {
    if (!canSwap(choice, pickerSide)) return;
    const opposite = otherSide[pickerSide];
    const next = new URLSearchParams(matchup);
    if (choice.key === selected[opposite]?.key) next.set(opposite, selected[pickerSide]?.key ?? "none");
    next.set(pickerSide, choice.key);
    closeTeamPicker();
    setBattle(undefined);
    setParams(next, { replace: true, preventScrollReset: true });
  }

  async function startBattle() {
    if (!ready || battleRequest.current || !one || !two || !left.draft || !right.draft) return;
    function toSelection(choice: Choice, draft: Draft): BattleSelection {
      return "team" in choice ? { team: choice.team } : { draft };
    }
    const controller = new AbortController();
    const { signal } = controller;
    battleRequest.current = controller;
    returnBattleFocus.current = document.activeElement === battleButton.current;
    setPending(true);
    setBattle(undefined);
    try {
      const result = await simulateBattle(toSelection(one, left.draft), toSelection(two, right.draft), token, signal);
      if (signal.aborted) return;
      setBattle({ key: battleKey, result });
      try {
        const unlocked = await checkAchievements({
          type: "battleFinished",
          result,
          player: left.draft,
          opponent: right.draft,
          opponentKey: legacyPresetKeys.get(two.key) ?? two.key,
          pokedex: catalogue.pokedex,
        }, token, signal);
        if (!signal.aborted && unlocked.length) onAchievements(unlocked);
      } catch {
        if (!signal.aborted) setBattle({
          key: battleKey,
          result,
          achievementStatus: "Could not check achievements. Simulate the battle again to retry.",
        });
      }
    } catch (error) {
      if (signal.aborted) return;
      if (error instanceof ApiError && error.status === 401) logout();
      setBattle({ key: battleKey, error: error instanceof ApiError && error.status < 500 ? error.message : "Could not simulate the battle." });
    } finally {
      battleRequest.current = null;
      if (!signal.aborted) setPending(false);
    }
  }

  const activeBattle = battle?.key === battleKey ? battle : undefined;
  const result = activeBattle && "result" in activeBattle ? activeBattle.result : undefined;
  const simulating = pending && !result;
  const achievementMessage = activeBattle && "result" in activeBattle ? activeBattle.achievementStatus : undefined;
  const loadingMatch = one && two && !ready && !hint && !loadError;
  const battleMessage = result?.summary ?? (pending ? "Simulating battle…" : loadingMatch ? "Loading Pokémon…" : hint);
  const groups = [
    { title: "My saved teams", choices: own },
    { title: "Session draft", choices: local },
    ...(pickerSide === "two" ? [{ title: "Preloaded opponents", choices: opponents }] : []),
  ];

  return (
    <>
      {match.map(({ side, choice, draft }) => {
        const roster = draft?.members.map(member => member ? catalogue.pokedex.get(member.pokedexId) : undefined);
        let edit: string | undefined;
        if (choice?.key === "draft") edit = "/teams";
        else if (choice && "team" in choice && catalogue.own.some(team => team.id === choice.team.id)) {
          edit = `/teams?savedTeam=${choice.team.id}`;
        }
        return <TeamPanel
          key={side}
          sideLabel={sideLabels[side]}
          className={`simulator-arena__team--${side}`}
          name={draft?.name || choice?.name}
          roster={roster}
          edit={edit}
          outcome={panelOutcome(result, side)}
          score={side === "one" ? result?.teamOneScore : result?.teamTwoScore}
          onChoose={!pending && options[side].length ? trigger => {
            pickerTrigger.current = trigger;
            setActivePicker(side);
          } : undefined}
        />;
      })}
      <div className="simulator-arena__battle" data-battle-pending={pending || undefined}>
        <span className="visually-hidden" role="status">{battleMessage}</span>
        <span className="visually-hidden" role="status">{achievementMessage}</span>
        <BattleButton buttonRef={battleButton} onBattle={ready && !pending ? startBattle : undefined} />
        {(ready || result) && (
          <p
            className={result ? "simulator-arena__difference" : "simulator-arena__difference simulator-arena__difference--placeholder"}
            aria-hidden={result ? undefined : true}
          >
            {result && <>Score difference: <strong>{scoreDifferenceFormat.format(result.confidencePercentage / 100)}</strong></>}
          </p>
        )}
        {!options.one.length && <Link to="/teams">Create or load a team</Link>}
        {hint && <p className="simulator-arena__status" aria-hidden={battleMessage === hint || undefined}>{hint}</p>}
        {!storageAvailable && (one?.key === "draft" || two?.key === "draft") && <p className="simulator-arena__status">
          The temporary draft is in memory because browser storage is unavailable.
        </p>}
        {loadError && "error" in loadError && <p className="simulator-arena__error" role="alert">{loadError.error}{" "}
          <button
            type="button"
            onClick={() => {
              for (const id of [firstId, secondId]) {
                if (id === undefined) continue;
                const detail = completed.current.get(id);
                if (detail && "error" in detail) completed.current.delete(id);
              }
              setDetails(new Map(completed.current));
              setRetry(value => value + 1);
            }}
          >
            Retry
          </button>
        </p>}
        {loadingMatch && <p aria-hidden="true">Loading Pokémon…</p>}
        {simulating && <p className="simulator-arena__pending" aria-hidden="true">{battleMessage}</p>}
        {achievementMessage && <p className="simulator-arena__status" aria-hidden="true">{achievementMessage}</p>}
        {activeBattle && "error" in activeBattle && <p className="simulator-arena__error" role="alert">{activeBattle.error}</p>}
      </div>
      <TeamPicker
        dialogRef={picker}
        title={<>Choose team for {sideLabels[pickerSide]}</>}
        groups={groups}
        currentKey={selected[pickerSide]?.key}
        oppositeKey={selected[otherSide[pickerSide]]?.key}
        canSwap={choice => canSwap(choice, pickerSide)}
        onChoose={choose}
        onCancel={closeTeamPicker}
      />
    </>
  );
}

export default function Simulator() {
  const { session, accessToken, logout, retry } = useAuth();
  const [achievementQueue, setAchievementQueue] = useState<AchievementProgress[]>([]);
  const draftRevision = useSessionTeamDraftRevision();
  const { pathname, search } = useLocation();
  return (
    <div className="simulator-page">
      <Header />
      <main id="main-content" tabIndex={-1} className="simulator-page__main" aria-labelledby="simulator-title">
        <div className="simulator-arena">
          <h1 id="simulator-title">Battle <span>Simulator</span></h1>
          {session.status === "authenticated" && accessToken
            ? <SavedArena
              key={`${session.profile.id}:${draftRevision}`}
              token={accessToken}
              username={session.profile.username}
              onAchievements={unlocked => setAchievementQueue(previous => [...previous, ...unlocked])}
            />
            : <EmptyArena>
              {session.status === "guest" && <Link to="/login" state={{ from: pathname + search }}>Log in to battle</Link>}
              {session.status === "checking" && <p role="status">Checking your session…</p>}
              {session.status === "error" && <div className="simulator-arena__error">
                <p role="alert">Could not verify your session.</p>
                <button type="button" onClick={retry}>Retry</button>{" · "}
                <button type="button" onClick={logout}>Use another account</button>
              </div>}
            </EmptyArena>}
        </div>
      </main>
      {session.status === "authenticated" && (
        <AchievementToast
          achievement={achievementQueue[0]}
          onDismiss={() => setAchievementQueue(previous => previous.slice(1))}
        />
      )}
      <Footer />
    </div>
  );
}
