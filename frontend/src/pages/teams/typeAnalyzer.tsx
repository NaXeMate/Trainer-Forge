import { useMemo, useRef, useState, type CSSProperties } from "react";

import clipboardPencilIcon from "../../assets/icons/clipboard-pencil.svg";
import type { PokedexEntry } from "../../types/pokedexTypes";
import { getTypeColor } from "../../utils/pokemonPresentation";
import { TEAM_SIZE, type Draft } from "../../utils/teamDraft";
import {
  analyzeTeamTypes,
  getAttackingTypesByMove,
  getTeamTypeProfiles,
  type PokemonType,
} from "../../utils/typeEffectiveness";

import type { MoveLoadState } from "../../components/common/movePicker";

const ANALYZER_TYPES: readonly PokemonType[] = [
  "GRASS", "FIRE", "WATER", "NORMAL", "ELECTRIC", "GHOST",
  "FAIRY", "FLYING", "ICE", "ROCK", "GROUND", "PSYCHIC",
  "FIGHTING", "DARK", "BUG", "DRAGON", "POISON", "STEEL",
];

const TYPE_ICONS = import.meta.glob<string>("../../assets/icons/pokemonTypes/*.svg", {
  eager: true,
  query: "?url",
  import: "default",
});

const TITLE_ID = "type-analyzer-title";
const PANEL_ID = "type-analyzer-panel";
const SUMMARY_ID = "type-analyzer-summary";

const SUMMARY_INDICATORS = [
  { tone: "strong", label: "Super-effective attackers" },
  { tone: "covered", label: "Covered weaknesses" },
  { tone: "weak", label: "Uncovered weaknesses" },
] as const;

type TypeAnalyzerProps = {
  compact: boolean;
  members: Draft["members"];
  pokedex: ReadonlyMap<number, PokedexEntry>;
  moveState: MoveLoadState;
  onRetry: () => void;
};

export default function TypeAnalyzer({ compact, members, pokedex, moveState, onRetry }: TypeAnalyzerProps) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const attackTypesByName = useMemo(
    () => getAttackingTypesByMove(moveState.status === "success" ? moveState.moves : []),
    [moveState],
  );
  const team = getTeamTypeProfiles(members, pokedex, attackTypesByName);
  const hasMoves = members.some(member => member?.moves.some(Boolean));
  const coveragePending = hasMoves && moveState.status !== "success";
  const coverageUnavailable = coveragePending && moveState.status === "error";

  const rows = ANALYZER_TYPES.map(type => {
    const { weak, covered, superEffective } = analyzeTeamTypes(team, type);
    return { type, weak, covered, superEffective, uncovered: weak - covered };
  });
  const totals = rows.reduce((counts, row) => ({
    strong: counts.strong + row.superEffective,
    covered: counts.covered + row.covered,
    weak: counts.weak + row.uncovered,
  }), { strong: 0, covered: 0, weak: 0 });

  function close() {
    setOpen(false);
    toggleRef.current?.focus();
  }

  const content = (
    <>
      <div className="type-analyzer__grid">
        {rows.map(({ type, weak, covered, superEffective, uncovered }) => {
          const markCount = Math.max(TEAM_SIZE, weak + superEffective);
          const marks = Array.from({ length: markCount }, (_, index) => {
            if (index < uncovered) return "weak";
            if (index < weak) return "covered";
            if (index < weak + superEffective) return "strong";
            return "neutral";
          });
          const denseClass = markCount > TEAM_SIZE ? " type-analyzer__marks--dense" : "";

          return (
            <div className="type-analyzer__row" key={type}>
              <span
                className="type-analyzer__icon"
                style={{ "--type-color": getTypeColor(type) } as CSSProperties}
                title={type}
              >
                <img src={TYPE_ICONS[`../../assets/icons/pokemonTypes/${type.toLowerCase()}.svg`]} alt="" />
              </span>
              <div
                className={`type-analyzer__marks${denseClass}`}
                role="img"
                aria-label={coveragePending
                  ? `${type}: ${weak} weaknesses. Move coverage is unavailable.`
                  : `${type}: ${weak} weaknesses, ${uncovered} uncovered, ${covered} covered, ${superEffective} super-effective attackers`}
                title={`${uncovered} weak · ${covered} covered · ${superEffective} super effective`}
              >
                {marks.map((mark, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    className={`type-analyzer__mark type-analyzer__mark--${mark}`}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {coverageUnavailable && (
        <p className="type-analyzer__note" role="status">
          Could not load move coverage.{" "}
          <button type="button" onClick={onRetry}>Retry</button>
        </p>
      )}
    </>
  );

  if (!compact) {
    return (
      <section className="type-analyzer" aria-labelledby={TITLE_ID}>
        <h2 id={TITLE_ID}>TYPE VIABILITY</h2>
        {content}
      </section>
    );
  }

  return (
    <section
      className="type-analyzer type-analyzer--disclosure"
      aria-labelledby={TITLE_ID}
      onKeyDown={event => {
        if (event.key !== "Escape" || event.defaultPrevented || !open) return;
        event.preventDefault();
        close();
      }}
    >
      <h2>
        <button
          ref={toggleRef}
          className="type-analyzer__toggle"
          type="button"
          aria-labelledby={TITLE_ID}
          aria-describedby={SUMMARY_ID}
          aria-expanded={open}
          aria-controls={PANEL_ID}
          onClick={() => {
            if (open) close();
            else setOpen(true);
          }}
        >
          <span className="type-analyzer__toggle-content">
            <span id={TITLE_ID} className="type-analyzer__label">
              <img src={clipboardPencilIcon} alt="" />
              TYPE VIABILITY
            </span>
            <span id={SUMMARY_ID} className="type-analyzer__summary">
              {SUMMARY_INDICATORS.map(({ tone, label }) => (
                <span className="type-analyzer__count" key={tone}>
                  <span className={`type-analyzer__indicator type-analyzer__mark--${tone}`} aria-hidden="true" />
                  <span className="visually-hidden">{label}: </span>
                  {totals[tone]}
                </span>
              ))}
            </span>
          </span>
          <span className="type-analyzer__chevron" aria-hidden="true" />
        </button>
      </h2>
      <div id={PANEL_ID} className="type-analyzer__panel" inert={!open}>
        <div className="type-analyzer__body">{content}</div>
      </div>
    </section>
  );
}
