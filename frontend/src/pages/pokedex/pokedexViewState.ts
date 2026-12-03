import { BASE_STAT_MAX, BASE_STAT_MIN, POKEDEX_STATS } from "../../constants/pokedex";
import type { PokedexStatFilter, PokedexTextFilters } from "../../types/pokedexTypes";
import { POKEDEX_SORT_GROUPS, type PokedexSortCriterion } from "../../utils/pokedexSort";

const LEGACY_POKEMON_PER_PAGE = 16;
const POKEDEX_VIEW_STATE_KEY = "trainerforge:pokedex-view:";
const POKEDEX_SORT_KEYS = new Set<string>(
  POKEDEX_SORT_GROUPS.flatMap(group => group.options.map(option => option.key)),
);

interface PokedexViewState {
  pageEntryIndex: number;
  returnCardId: number | null;
  draftFilters: PokedexStatFilter[];
  appliedFilters: PokedexStatFilter[];
  draftTextFilters: PokedexTextFilters;
  appliedTextFilters: PokedexTextFilters;
  typeFilters: { type1: string; type2: string };
  appliedTypeFilters: string[];
  sortCriteria: PokedexSortCriterion[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPokedexStatFilter(value: unknown): value is PokedexStatFilter {
  if (!isRecord(value)) return false;

  const { stat, value: points, mode, enabled } = value;
  return POKEDEX_STATS.some(entry => entry.stat === stat)
    && typeof points === "number"
    && Number.isFinite(points)
    && points >= BASE_STAT_MIN
    && points <= BASE_STAT_MAX
    && (mode === "equal" || mode === "minimum" || mode === "maximum")
    && typeof enabled === "boolean";
}

function readStatFilters(value: unknown): PokedexStatFilter[] | undefined {
  if (!Array.isArray(value) || !value.every(isPokedexStatFilter)) return undefined;

  const filtersByStat = new Map(value.map(filter => [filter.stat, filter]));
  if (POKEDEX_STATS.some(({ stat }) => !filtersByStat.has(stat))) return undefined;

  return POKEDEX_STATS.flatMap(({ stat }) => {
    const filter = filtersByStat.get(stat);
    return filter ? [filter] : [];
  });
}

function isPokedexTextFilters(value: unknown): value is PokedexTextFilters {
  return isRecord(value) &&
    typeof value.name === "string" &&
    typeof value.generation === "string" &&
    typeof value.region === "string" &&
    typeof value.ability === "string";
}

function isSortCriterion(value: unknown): value is PokedexSortCriterion {
  return isRecord(value) && typeof value.key === "string" && POKEDEX_SORT_KEYS.has(value.key) &&
    (value.direction === "ascending" || value.direction === "descending");
}

export function readSavedViewState(entryKey: string): Partial<PokedexViewState> {
  try {
    const serialized = window.sessionStorage.getItem(`${POKEDEX_VIEW_STATE_KEY}${entryKey}`);
    if (!serialized) return {};

    const saved: unknown = JSON.parse(serialized);
    if (!isRecord(saved)) return {};

    const state: Partial<PokedexViewState> = {};
    if (typeof saved.pageEntryIndex === "number" && Number.isSafeInteger(saved.pageEntryIndex) && saved.pageEntryIndex >= 0) {
      state.pageEntryIndex = saved.pageEntryIndex;
    } else if (typeof saved.currentPage === "number" && Number.isSafeInteger(saved.currentPage) && saved.currentPage > 0) {
      state.pageEntryIndex = (saved.currentPage - 1) * LEGACY_POKEMON_PER_PAGE;
    }

    if (typeof saved.returnCardId === "number" && Number.isSafeInteger(saved.returnCardId) && saved.returnCardId > 0) {
      state.returnCardId = saved.returnCardId;
    }

    const draftFilters = readStatFilters(saved.draftFilters);
    const appliedFilters = readStatFilters(saved.appliedFilters);
    if (draftFilters) state.draftFilters = draftFilters;
    if (appliedFilters) state.appliedFilters = appliedFilters;
    if (isPokedexTextFilters(saved.draftTextFilters)) state.draftTextFilters = saved.draftTextFilters;
    if (isPokedexTextFilters(saved.appliedTextFilters)) state.appliedTextFilters = saved.appliedTextFilters;
    if (isRecord(saved.typeFilters) && typeof saved.typeFilters.type1 === "string" && typeof saved.typeFilters.type2 === "string") {
      state.typeFilters = { type1: saved.typeFilters.type1, type2: saved.typeFilters.type2 };
    }
    if (Array.isArray(saved.appliedTypeFilters) && saved.appliedTypeFilters.every(type => typeof type === "string")) {
      state.appliedTypeFilters = saved.appliedTypeFilters;
    }
    if (Array.isArray(saved.sortCriteria) && saved.sortCriteria.every(isSortCriterion)) {
      state.sortCriteria = saved.sortCriteria;
    }

    return state;
  } catch {
    return {};
  }
}

export function writeSavedViewState(entryKey: string, state: PokedexViewState) {
  try {
    window.sessionStorage.setItem(POKEDEX_VIEW_STATE_KEY + entryKey, JSON.stringify(state));
  } catch {
    // The page can still work when browser storage is unavailable.
  }
}
