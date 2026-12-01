import {
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import darkIcon from "../../../assets/icons/theme/dark-white.svg";
import lightIcon from "../../../assets/icons/theme/light-white.svg";
import systemIcon from "../../../assets/icons/theme/system-white.svg";
import { useTheme } from "../../../context/useTheme";

import "./themeButton.css";

const modes = {
  light: { label: "LIGHT", icon: lightIcon },
  dark: { label: "DARK", icon: darkIcon },
  system: { label: "SYSTEM", icon: systemIcon },
};

const holdDuration = 650;
const holdStyle = { "--theme-hold-duration": `${holdDuration}ms` } as CSSProperties;

type ActivationKey = " " | "Enter";
type PressSource = number | ActivationKey;
type ActivePress = { source: PressSource; startedAt: number };

function isActivationKey(key: string): key is ActivationKey {
  return key === " " || key === "Enter";
}

function ThemeButton() {
  const { preference, theme, changePreference, toggleTheme } = useTheme();
  const helpId = useId();
  const press = useRef<ActivePress | null>(null);
  const [holding, setHolding] = useState(false);

  const { label, icon } = modes[preference];
  const description = preference === "system" ? `${label} (${modes[theme].label})` : label;

  function beginPress(source: PressSource) {
    if (press.current) return;
    press.current = { source, startedAt: performance.now() };
    setHolding(preference !== "system");
  }

  function cancelPress(source?: PressSource) {
    if (source !== undefined && press.current?.source !== source) return;
    press.current = null;
    setHolding(false);
  }

  function releasePress(source: PressSource) {
    const activePress = press.current;
    if (!activePress || activePress.source !== source) return;

    cancelPress(source);

    const elapsed = performance.now() - activePress.startedAt;
    if (elapsed < holdDuration) {
      toggleTheme();
      return;
    }

    if (preference !== "system") changePreference("system");
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
    const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
    const outsideHorizontally = event.clientX < left || event.clientX > right;
    const outsideVertically = event.clientY < top || event.clientY > bottom;

    if (outsideHorizontally || outsideVertically) {
      cancelPress(event.pointerId);
      return;
    }

    releasePress(event.pointerId);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!isActivationKey(event.key)) return;

    event.preventDefault();
    if (!event.repeat) beginPress(event.key);
  }

  function handleKeyUp(event: KeyboardEvent<HTMLButtonElement>) {
    if (!isActivationKey(event.key)) return;

    event.preventDefault();
    releasePress(event.key);
  }

  return (
    <>
      <button
        type="button"
        className="theme-button"
        data-mode={preference}
        data-holding={holding && preference !== "system" ? "" : undefined}
        style={holdStyle}
        aria-label={`Theme: ${description}`}
        aria-describedby={helpId}
        title={`Theme: ${description}`}
        onPointerDown={event => {
          if (event.isPrimary && event.button === 0) beginPress(event.pointerId);
        }}
        onPointerUp={handlePointerUp}
        onPointerLeave={event => cancelPress(event.pointerId)}
        onPointerCancel={event => cancelPress(event.pointerId)}
        onContextMenu={event => {
          if (typeof press.current?.source === "number") event.preventDefault();
        }}
        onKeyDown={handleKeyDown}
        onKeyUp={handleKeyUp}
        onBlur={() => cancelPress()}
        onClick={event => {
          // Virtual clicks have no preceding pointer press or key release.
          if (event.detail === 0) toggleTheme();
        }}
      >
        <span className="theme-button__content">
          <img className="theme-button__icon" src={icon} alt="" draggable={false} />
          {label}
        </span>
      </button>
      <span id={helpId} className="visually-hidden">
        {preference === "system"
          ? "Click, tap or press Enter or Space to switch to the opposite theme."
          : "Click, tap or press Enter or Space to switch themes. Hold to follow the system."}
      </span>
    </>
  );
}

export default ThemeButton;
