import { type Dispatch, type SetStateAction } from "react";

import physicalMoveIcon from "../../../assets/icons/movesClasses/physical.svg";
import specialMoveIcon from "../../../assets/icons/movesClasses/special.svg";
import statusMoveIcon from "../../../assets/icons/movesClasses/status.svg";
import sortIcon from "../../../assets/icons/pokedex/sort.svg";
import Combobox from "../combobox";
import type { PickerPanel } from "../pokemonPicker";
import PokemonTypeBadge from "../pokemonTypeBadge";
import PokemonTypeCombobox from "../pokemonTypeCombobox";
import SearchResultStatus from "../searchResultStatus";
import SortOptions from "../sortOptions";
import StatisticSlider from "../statisticSlider";
import type { MoveOption } from "../../../types/moveTypes";
import {
  EMPTY_MOVE_FILTERS,
  getTeamPickerMoves,
  MOVE_RANGES,
  TEAM_MOVE_SORT_GROUPS,
  type MoveSortCriterion,
  type MoveFilters,
} from "../../../utils/teamPicker";

import "./movePicker.css";

const MOVE_CLASS_ICONS = new Map([
  ["PHYSICAL", physicalMoveIcon],
  ["SPECIAL", specialMoveIcon],
  ["STATUS", statusMoveIcon],
]);

const MOVE_CLASS_OPTIONS = [
  { value: "PHYSICAL", label: "Physical" },
  { value: "SPECIAL", label: "Special" },
  { value: "STATUS", label: "Status" },
];

const [power, accuracy, moveClass, pp, name] = TEAM_MOVE_SORT_GROUPS[0].options;
const MOBILE_MOVE_SORT_GROUPS = [
  { label: "Moves", options: [name, moveClass] },
  { label: "Move stats", options: [power, accuracy, pp] },
];

export type MoveLoadState = { status: "loading" | "error" } | { status: "success"; moves: MoveOption[] };

export type MovePickerProps = {
  compact: boolean;
  selectedMoves: readonly string[];
  moveIndex: number;
  moveSort: MoveSortCriterion[];
  setMoveSort: (criteria: MoveSortCriterion[]) => void;
  moveFilters: MoveFilters;
  setMoveFilters: Dispatch<SetStateAction<MoveFilters>>;
  moveState: MoveLoadState;
  query: string;
  onQueryChange: (query: string) => void;
  panel: PickerPanel | null;
  setPanel: Dispatch<SetStateAction<PickerPanel | null>>;
  onRetry: () => void;
  onSelect: (move: MoveOption | null) => void;
};

export default function MovePicker({
  compact,
  selectedMoves,
  moveIndex,
  moveSort,
  setMoveSort,
  moveFilters,
  setMoveFilters,
  moveState,
  query,
  onQueryChange,
  panel,
  setPanel,
  onRetry,
  onSelect,
}: MovePickerProps) {
  const availableMoves = moveState.status === "success" ? moveState.moves : [];
  const matchingMoves = getTeamPickerMoves(availableMoves, query, moveFilters, moveSort);

  const countMessage = `${matchingMoves.length} moves found`;
  return (
    <>
      <SearchResultStatus message={moveState.status === "success" ? countMessage : ""} />
      <div className="team-dialog__search">
        <div className="team-dialog__search-row--tools">
          <input
            id="team-picker-search"
            aria-label="Search moves by name"
            value={query}
            onChange={event => onQueryChange(event.target.value)}
            placeholder="Search moves…"
          />
          <button
            className="team-dialog__tool"
            type="button"
            aria-label="Filter moves"
            aria-expanded={panel === "filter"}
            aria-controls={panel === "filter" ? "team-picker-filter" : undefined}
            onClick={() => setPanel(previous => previous === "filter" ? null : "filter")}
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
              <path d="M3 4h18l-7 8v5l-4 3v-8L3 4Z" />
            </svg>
          </button>
          <button
            className="team-dialog__tool"
            type="button"
            aria-label="Sort moves"
            aria-expanded={panel === "sort"}
            aria-controls={panel === "sort" ? "team-picker-sort" : undefined}
            onClick={() => setPanel(previous => previous === "sort" ? null : "sort")}
          >
            <img src={sortIcon} alt="" />
          </button>
        </div>
      </div>
      {panel === "sort" && (
        <div
          className="team-dialog__picker-panel team-dialog__sort"
          data-picker="move"
          id="team-picker-sort"
          role="region"
          aria-label="Sort options"
        >
          <SortOptions groups={compact ? MOBILE_MOVE_SORT_GROUPS : TEAM_MOVE_SORT_GROUPS} criteria={moveSort} onChange={setMoveSort} />
        </div>
      )}
      {panel === "filter" && (
        <div
          className="team-dialog__picker-panel"
          id="team-picker-filter"
          role="region"
          aria-label="Filter options"
        >
          <div className="team-dialog__filters">
            <div className="team-dialog__filter-select">
              <label htmlFor="team-picker-type">Type</label>
              <PokemonTypeCombobox
                inputId="team-picker-type"
                name="team-picker-type"
                label="Type"
                value={moveFilters.type}
                clearLabel="Clear type filter"
                liveSearch={false}
                onChange={type => setMoveFilters(previous => ({ ...previous, type }))}
              />
            </div>
            <div className="team-dialog__filter-select">
              <label htmlFor="team-picker-class">Class</label>
              <Combobox
                inputId="team-picker-class"
                label="Class"
                placeholder="Any class"
                value={moveFilters.moveClass}
                options={MOVE_CLASS_OPTIONS}
                clearLabel="Clear class filter"
                onChange={moveClass => setMoveFilters(previous => ({ ...previous, moveClass }))}
              />
            </div>
            <div className="team-dialog__filter-sliders">
              {MOVE_RANGES.map(({ key, label, min, max }) => (
                <StatisticSlider
                  key={key}
                  label={label}
                  min={min}
                  max={max}
                  filter={moveFilters.ranges[key]}
                  onChange={filter => setMoveFilters(previous => ({
                    ...previous,
                    ranges: { ...previous.ranges, [key]: filter },
                  }))}
                />
              ))}
            </div>
          </div>
          <button
            className="team-dialog__reset-filters"
            type="button"
            onClick={() => setMoveFilters(EMPTY_MOVE_FILTERS)}
          >
            Reset filters
          </button>
        </div>
      )}

      {moveState.status === "loading" && <p role="status">Loading moves…</p>}
      {moveState.status === "error" && (
        <div role="alert">
          <p>Could not load moves.</p>
          <button type="button" className="team-dialog__primary" onClick={onRetry}>Retry</button>
        </div>
      )}

      {moveState.status === "success" && (
        <>
          <p className="team-dialog__count" aria-hidden="true">{countMessage}</p>
          <div className="team-dialog__results team-dialog__moves">
            {matchingMoves.map(move => {
              const alreadySelected = selectedMoves.some((name, index) => index !== moveIndex && name === move.name);
              const classIcon = MOVE_CLASS_ICONS.get(move.moveClass.toUpperCase());
              return (
                <button
                  type="button"
                  key={move.name}
                  disabled={alreadySelected}
                  onClick={() => onSelect(move)}
                >
                  <strong className="team-dialog__move-name">{move.name.replace(/ (?=\d+$)/, "\u00a0")}</strong>
                  <PokemonTypeBadge type={move.type} as="span" />
                  {classIcon && (
                    <span
                      className="team-dialog__move-class"
                      role="img"
                      aria-label={move.moveClass.toLowerCase()}
                      style={{ maskImage: `url("${classIcon}")` }}
                    />
                  )}
                  {alreadySelected && <small className="team-dialog__move-note">Already selected</small>}
                  <span className="team-dialog__move-stats">
                    <span>Power</span>
                    <span>{move.power || "—"}</span>
                    <span>Accuracy</span>
                    <span>{move.accuracy || "—"}</span>
                    <span>PP</span>
                    <span>{move.pp}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {availableMoves.length === 0 && <p>No moves have been recorded in the catalogue.</p>}
          {availableMoves.length > 0 && matchingMoves.length === 0 && <p>No moves match your search.</p>}
        </>
      )}

      <button
        className="team-dialog__primary team-dialog__clear-move"
        type="button"
        onClick={() => onSelect(null)}
      >
        CLEAR MOVE
      </button>
      <button
        className="team-dialog__move-top"
        type="button"
        aria-label="Back to top"
        onClick={event => event.currentTarget.closest("dialog")?.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
        })}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 19V5m-6 6 6-6 6 6" />
        </svg>
      </button>
    </>
  );
}
