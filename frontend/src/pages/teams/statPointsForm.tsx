import type { SubmitEvent } from "react";

import { POKEDEX_STATS } from "../../constants/pokedex";
import type { PokedexStat } from "../../types/pokedexTypes";
import {
  getStatPointLimit,
  getStatPointTotal,
  isValidStatPoints,
  STAT_POINT_BUDGET,
  type StatPoints,
} from "../../utils/championsStatPoints";

type StatPointsFormProps = {
  statPoints: StatPoints;
  onChange: (stat: PokedexStat, points: number) => void;
  onReset: () => void;
  onSave: (event: SubmitEvent<HTMLFormElement>) => void;
};

export default function StatPointsForm({ statPoints, onChange, onReset, onSave }: StatPointsFormProps) {
  const spentPoints = getStatPointTotal(statPoints);
  const remainingPoints = STAT_POINT_BUDGET - spentPoints;

  return (
    <form onSubmit={onSave} className="team-dialog__stat-points">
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
                onClick={() => onChange(stat, value - 1)}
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
                onChange={event => onChange(stat, event.currentTarget.valueAsNumber)}
              />
              <button
                type="button"
                aria-label={`Increase ${label}`}
                disabled={value >= limit}
                onClick={() => onChange(stat, value + 1)}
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
          onClick={onReset}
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
  );
}
