import { useId, type CSSProperties } from "react";
import { Link } from "react-router";

import type { PokedexEntry } from "../../../types/pokedexTypes";
import { TEAM_SIZE } from "../../../utils/teamDraft";

import "./teamPanel.css";

export type PanelOutcome = "win" | "loss" | "draw";

type TeamPanelProps = {
  sideLabel: string;
  className?: string;
  name?: string;
  roster?: readonly (Pick<PokedexEntry, "name" | "imageUrl"> | undefined)[];
  edit?: string;
  outcome?: PanelOutcome;
  score?: number;
  onChoose?: (trigger: HTMLButtonElement) => void;
};

const emptySlots = Array.from({ length: TEAM_SIZE }, () => undefined);

const confettiCount = 24;
const confettiPieces = Array.from({ length: confettiCount }, (_, index) => {
  const direction = (2 * index) / (confettiCount - 1) - 1;
  const spinDirection = index % 2 === 0 ? 1 : -1;

  return {
    "--confetti-direction": direction,
    "--confetti-peak": `${-4 - ((index * 11) % 9) * 0.625}rem`,
    "--confetti-drop": `${5 + ((index * 5) % 9) * 0.75}rem`,
    "--confetti-spin": `${spinDirection * (270 + (index % 5) * 85)}deg`,
    "--confetti-duration": `${1250 + ((index * 13) % 11) * 70}ms`,
    "--confetti-delay": `${(index % 6) * 15}ms`,
  } as CSSProperties;
});

export default function TeamPanel({
  sideLabel, className, name = "No team selected", roster = emptySlots, edit, outcome, score, onChoose,
}: TeamPanelProps) {
  const rosterId = useId();
  const members = roster.flatMap((pokemon, index) => pokemon ? [`slot ${index + 1}: ${pokemon.name}`] : []);
  const resultLabel = outcome === "win" ? "Victory!" : outcome === "loss" ? "Defeat" : "Draw";
  const rosterClass = outcome === "win"
    ? "team-panel__roster team-panel__roster--winner"
    : "team-panel__roster";
  return (
    <section className={className ? `team-panel ${className}` : "team-panel"} aria-label={sideLabel}>
      {outcome && <p className={`team-panel__outcome team-panel__outcome--${outcome}`}>{resultLabel}</p>}
      <button
        className={rosterClass}
        type="button"
        aria-label={`Choose team for ${sideLabel}: ${name}`}
        aria-haspopup={onChoose ? "dialog" : undefined}
        aria-describedby={members.length ? rosterId : undefined}
        disabled={!onChoose}
        onClick={event => onChoose?.(event.currentTarget)}
      >
        {roster.map((pokemon, index) => (
          <span className="team-panel__slot" key={index} aria-hidden="true">
            {pokemon ? <img src={pokemon.imageUrl} alt="" />
              : <span className="team-panel__empty-slot">—</span>}
          </span>
        ))}
      </button>
      {outcome === "win" && (
        <div className="team-panel__confetti" aria-hidden="true">
          {confettiPieces.map((style, index) => <span key={index} style={style} />)}
        </div>
      )}
      {members.length > 0 && (
        <span id={rosterId} className="visually-hidden">Pokémon in this team: {members.join("; ")}.</span>
      )}
      <div className="team-panel__identity">
        <p className="team-panel__role">{sideLabel}</p>
        <div className="team-panel__name-and-score">
          <h2 className="team-panel__name">{name}</h2>
          {score !== undefined && (
            <p className="team-panel__score">
              <span className="visually-hidden">Battle score: </span>{score.toFixed(2)}
            </p>
          )}
        </div>
      </div>
      {edit && <Link
        className="team-panel__edit"
        to={edit}
        aria-label={`Edit this team: ${name}`}
      >Edit this team...</Link>}
    </section>
  );
}
