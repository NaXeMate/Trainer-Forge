import { useId, useRef, type CSSProperties, type PointerEvent } from "react";

import selectorCircle from "../../../assets/icons/pokedex/selector-circle.svg";
import selectorRight from "../../../assets/icons/pokedex/selector-right.svg";
import selectorLeft from "../../../assets/icons/pokedex/selector-left.svg";
import statHelp from "../../../assets/icons/pokedex/stat-help.svg";
import type { SliderFilter, SliderMode } from "../../../types/sliderTypes";
import AccentCheckbox from "../accentCheckbox";

import "./statisticSlider.css";

export interface StatisticSliderProps<Filter extends SliderFilter> {
  label: string;
  min: number;
  max: number;
  filter: Filter;
  showHelp?: boolean;
  cycleModeOnTouch?: boolean;
  applyHint?: string;
  onChange: (filter: Filter) => void;
}

const modes = {
  equal: { next: "minimum", icon: selectorCircle, rotation: "0deg", text: "exactly" },
  minimum: { next: "maximum", icon: selectorRight, rotation: "90deg", text: "at least" },
  maximum: { next: "equal", icon: selectorLeft, rotation: "-90deg", text: "at most" },
} as const satisfies Record<SliderMode, {
  next: SliderMode;
  icon: string;
  rotation: string;
  text: string
}>;

type SliderStyle = CSSProperties & {
  "--stat-thumb": string;
  "--stat-rotation": string;
  "--stat-track": string
};

type SliderPointerStart = {
  x: number;
  y: number;
  onThumb: boolean;
  value: number;
  touchPointerId?: number;
};

function isTouchTap(start: SliderPointerStart, event: PointerEvent<HTMLInputElement>) {
  return Math.hypot(event.clientX - start.x, event.clientY - start.y) < 8;
}

export default function StatisticSlider<Filter extends SliderFilter>({
  label, min, max, filter, showHelp = false, cycleModeOnTouch = false, applyHint = "Check to apply this filter.", onChange,
}: StatisticSliderProps<Filter>) {
  const instructionsId = useId();
  const applyHintId = useId();
  const pointerStart = useRef<SliderPointerStart | null>(null);
  const modeAction = cycleModeOnTouch ? "Tap or click" : "Click";
  const mode = modes[filter.mode];
  const position = (filter.value - min) / (max - min) * 100;
  const accent = "var(--color-accent)";
  const muted = "var(--color-glass-tint)";
  const track = filter.mode === "equal" ? `linear-gradient(${accent}, ${accent})` : filter.mode === "minimum"
    ? `linear-gradient(to right, ${muted} ${position}%, ${accent} ${position}%)`
    : `linear-gradient(to right, ${accent} ${position}%, ${muted} ${position}%)`;
  const style: SliderStyle = {
    "--stat-thumb": `url("${mode.icon}")`,
    "--stat-rotation": mode.rotation,
    "--stat-track": track,
  };

  function cycleMode(value = filter.value) {
    onChange({ ...filter, mode: mode.next, value });
  }

  function rememberPointer(event: PointerEvent<HTMLInputElement>) {
    const isTouch = cycleModeOnTouch && event.pointerType === "touch";
    if (isTouch && !event.isPrimary) {
      pointerStart.current = null;
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const centre = rect.left + rect.height / 2 + position / 100 * (rect.width - rect.height);
    pointerStart.current = {
      x: event.clientX,
      y: event.clientY,
      onThumb: Math.abs(event.clientX - centre) <= rect.height / 2,
      value: filter.value,
      touchPointerId: isTouch ? event.pointerId : undefined,
    };
  }

  function cancelTouchTapOnMove(event: PointerEvent<HTMLInputElement>) {
    const start = pointerStart.current;
    if (start?.touchPointerId === event.pointerId && !isTouchTap(start, event)) {
      pointerStart.current = null;
    }
  }

  function finishTouch(event: PointerEvent<HTMLInputElement>) {
    const start = pointerStart.current;
    if (start?.touchPointerId !== event.pointerId) return;

    // Native range controls can finish a touch without dispatching a click.
    pointerStart.current = null;
    if (start.onThumb && isTouchTap(start, event)) cycleMode(start.value);
  }

  return (
    <div
      className={`statistic-slider${filter.enabled ? "" : " statistic-slider--inactive"}`}
      style={style}
    >
      <label className="statistic-slider__label">
        <AccentCheckbox
          className="statistic-slider__enabled"
          aria-label={`Apply ${label} filter`}
          aria-describedby={applyHintId}
          checked={filter.enabled}
          onCheckedChange={enabled => onChange({ ...filter, enabled })}
        />
        <span>{label}</span>
      </label>
      {showHelp && (
        <img
          className="statistic-slider__help"
          src={statHelp}
          alt=""
          title={`Check a statistic to include it in SEARCH. ${modeAction} its slider icon to switch between exactly, at least and at most.`}
        />
      )}
      <span id={applyHintId} className="visually-hidden">{applyHint}</span>
      <span id={instructionsId} className="visually-hidden">
        {`Use the arrow keys to change the value. ${modeAction} the slider icon, or press Enter or Space, to cycle exactly, at least and at most.`}
      </span>
      <div className="statistic-slider__scale">
        <span aria-hidden="true">{min}</span>
        <div className="statistic-slider__control">
          <input
            className="statistic-slider__range"
            type="range"
            min={min}
            max={max}
            step={1}
            value={filter.value}
            aria-label={`${label} value`}
            aria-valuetext={`${mode.text} ${filter.value}`}
            aria-describedby={instructionsId}
            onChange={event => onChange({ ...filter, value: Number(event.target.value) })}
            onPointerDown={rememberPointer}
            onPointerMove={cycleModeOnTouch ? cancelTouchTapOnMove : undefined}
            onPointerUp={cycleModeOnTouch ? finishTouch : undefined}
            onPointerCancel={() => { pointerStart.current = null; }}
            onBlur={() => { pointerStart.current = null; }}
            onClick={event => {
              const start = pointerStart.current;
              pointerStart.current = null;

              if (!start?.onThumb || start.touchPointerId !== undefined) return;

              const horizontalDistance = Math.abs(event.clientX - start.x);
              const verticalDistance = Math.abs(event.clientY - start.y);
              if (horizontalDistance < 4 && verticalDistance < 4) cycleMode();
            }}
            onKeyDown={event => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                if (!event.repeat) cycleMode();
              }
            }}
          />
          <output
            className="statistic-slider__value"
            style={{ left: `${position}%` }}
            aria-hidden="true"
          >
            {filter.value}
          </output>
        </div>
        <span aria-hidden="true">{max}</span>
      </div>
    </div>
  );
}
