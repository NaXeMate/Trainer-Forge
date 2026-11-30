import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties, type PointerEvent } from "react";

import ArrowButton from "../../components/common/arrowButton";
import { getAchievementProgress, type AchievementProgress } from "../../services/achievementService";
import { getAchievementIcon, hiddenAchievementIcon } from "../../utils/achievementIcons";

const ACHIEVEMENT_COLUMNS = 5;
const MOBILE_ACHIEVEMENT_COLUMNS = 3;
const ACHIEVEMENT_ROWS = 3;
const MOBILE_QUERY = "(max-width: 40rem)";
const SWIPE_DIRECTION_THRESHOLD = 10;

function subscribeToMobile(onChange: () => void) {
  const breakpoint = window.matchMedia(MOBILE_QUERY);
  breakpoint.addEventListener("change", onChange);
  return () => breakpoint.removeEventListener("change", onChange);
}

function isMobile() {
  return window.matchMedia(MOBILE_QUERY).matches;
}

export default function TrainerAchievements({ token }: { token: string }) {
  const mobile = useSyncExternalStore(subscribeToMobile, isMobile);
  const visibleColumns = mobile ? MOBILE_ACHIEVEMENT_COLUMNS : ACHIEVEMENT_COLUMNS;
  const [state, setState] = useState<{ status: "loading" | "error" } |
    { status: "success"; achievements: AchievementProgress[] }>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [columnOffset, setColumnOffset] = useState(0);
  const [dismissedTooltip, setDismissedTooltip] = useState<number | null>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const gridRef = useRef<HTMLUListElement>(null);
  const focusBadgeColumn = useRef<number | null>(null);
  const swipe = useRef<{ pointerId: number; x: number; y: number; columnStep: number; dragging: boolean } | null>(null);

  useEffect(() => {
    function dismissOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("dialog[open]")) return;
      const tooltips = gridRef.current?.querySelectorAll<HTMLElement>(".trainer-achievements__tooltip");
      const visible = tooltips && Array.from(tooltips).find(tooltip => getComputedStyle(tooltip).visibility === "visible");
      if (!visible) return;
      const id = Number(visible.dataset.achievement);
      if (Number.isSafeInteger(id)) setDismissedTooltip(id);
    }

    document.addEventListener("keydown", dismissOnEscape);
    return () => document.removeEventListener("keydown", dismissOnEscape);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    getAchievementProgress(token, controller.signal).then(achievements => {
      if (!controller.signal.aborted) setState({ status: "success", achievements });
    }).catch(() => {
      if (!controller.signal.aborted) setState({ status: "error" });
    });
    return () => controller.abort();
  }, [token, attempt]);

  const achievements = state.status === "success" ? state.achievements : [];
  const columns = Math.ceil(achievements.length / ACHIEVEMENT_ROWS);
  const lastOffset = Math.max(0, columns - visibleColumns);
  const offset = Math.min(columnOffset, lastOffset);
  const initialSlots = visibleColumns * ACHIEVEMENT_ROWS;

  useLayoutEffect(() => {
    const column = focusBadgeColumn.current;
    if (column === null) return;
    focusBadgeColumn.current = null;
    gridRef.current?.querySelector<HTMLButtonElement>(`li[data-column="${column}"]:not([inert]) button`)?.focus();
  }, [offset]);

  function changeColumn(direction: -1 | 1, trigger: HTMLButtonElement) {
    const nextOffset = offset + direction;
    if (nextOffset < 0 || nextOffset > lastOffset) return;
    if (document.activeElement === trigger && (nextOffset === 0 || nextOffset === lastOffset)) {
      // Use a column that stays visible while the grid animates.
      focusBadgeColumn.current = direction < 0 ? offset : offset + visibleColumns - 1;
    }
    setDismissedTooltip(null);
    setColumnOffset(nextOffset);
  }

  function startSwipe(event: PointerEvent<HTMLDivElement>) {
    const grid = gridRef.current;
    if (!mobile || lastOffset === 0 || event.pointerType !== "touch" || !event.isPrimary || !grid) return;
    const gap = parseFloat(getComputedStyle(grid).columnGap);
    const columnStep = (grid.getBoundingClientRect().width + gap) / visibleColumns;
    swipe.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, columnStep, dragging: false };
  }

  function moveSwipe(event: PointerEvent<HTMLDivElement>) {
    const gesture = swipe.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const distance = event.clientX - gesture.x;
    if (!gesture.dragging) {
      const verticalDistance = Math.abs(event.clientY - gesture.y);
      if (verticalDistance >= SWIPE_DIRECTION_THRESHOLD && verticalDistance > Math.abs(distance)) {
        swipe.current = null;
        return;
      }
      if (Math.abs(distance) < SWIPE_DIRECTION_THRESHOLD) return;
      gesture.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.dataset.dragging = "";
    }

    const minimum = (offset - lastOffset) * gesture.columnStep;
    const maximum = offset * gesture.columnStep;
    const dragDistance = Math.min(maximum, Math.max(minimum, distance));
    event.currentTarget.style.setProperty("--achievement-drag", `${dragDistance}px`);
  }

  function finishSwipe(event: PointerEvent<HTMLDivElement>) {
    if (event.type === "lostpointercapture" && event.target !== event.currentTarget) return;
    const gesture = swipe.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    swipe.current = null;
    if (!gesture.dragging) return;
    delete event.currentTarget.dataset.dragging;
    event.currentTarget.style.removeProperty("--achievement-drag");

    if (event.type === "pointerup") {
      const columnsDragged = (gesture.x - event.clientX) / gesture.columnStep;
      const nextOffset = Math.min(lastOffset, Math.max(0, Math.round(offset + columnsDragged)));
      setDismissedTooltip(null);
      setColumnOffset(nextOffset);
    }
  }

  return (
    <section className="trainer-achievements" aria-labelledby="trainer-achievements-title">
      <h2 ref={titleRef} id="trainer-achievements-title" tabIndex={-1}>Achievements</h2>
      <span className="visually-hidden" role="status">
        {state.status === "loading" && "Loading achievements…"}
        {state.status === "success" && (achievements.length
          ? `Showing achievement columns ${offset + 1} to ${Math.min(offset + visibleColumns, columns)}.`
          : "No achievements available.")}
      </span>
      {state.status === "loading" && <p>Loading achievements…</p>}
      {state.status === "error" && <p><span role="alert">Could not load achievements.</span>{" "}
        <button
          type="button"
          onClick={event => {
            if (event.currentTarget === document.activeElement) titleRef.current?.focus();
            setState({ status: "loading" });
            setAttempt(previous => previous + 1);
          }}
        >
          Retry
        </button>
      </p>}
      {state.status === "success" && achievements.length === 0 && <p>No achievements available.</p>}
      {achievements.length > 0 &&
        <div className="trainer-achievements__body">
          <ArrowButton
            aria-label="Previous achievement column"
            aria-controls="trainer-achievements-grid"
            disabled={offset === 0}
            onClick={event => changeColumn(-1, event.currentTarget)}
          />
          <div
            className="trainer-achievements__viewport"
            onPointerDown={startSwipe}
            onPointerMove={moveSwipe}
            onPointerUp={finishSwipe}
            onPointerCancel={finishSwipe}
            onLostPointerCapture={finishSwipe}
          >
            <ul
              ref={gridRef}
              className="trainer-achievements__grid"
              id="trainer-achievements-grid"
              style={{ "--achievement-columns": visibleColumns, "--achievement-offset": offset } as CSSProperties}
            >
              {achievements.map((achievement, index) => {
                // Fill the first screen by row, then append badges in columns.
                const column = index < initialSlots ? index % visibleColumns
                  : visibleColumns + Math.floor((index - initialSlots) / ACHIEVEMENT_ROWS);
                const row = index < initialSlots ? Math.floor(index / visibleColumns)
                  : (index - initialSlots) % ACHIEVEMENT_ROWS;
                const visibleColumn = column - offset;
                const midpoint = (visibleColumns - 1) / 2;
                const tooltipAlign = visibleColumn < midpoint ? "start" : visibleColumn > midpoint ? "end" : "center";
                // The progress API masks hidden achievements until they are unlocked.
                const hidden = !achievement.unlocked && achievement.name === "???";
                const icon = hidden ? hiddenAchievementIcon : getAchievementIcon(achievement.name);

                return <li
                  key={achievement.id}
                  className="trainer-achievements__slot"
                  style={{ gridColumn: column + 1, gridRow: row + 1 }}
                  inert={visibleColumn < 0 || visibleColumn >= visibleColumns}
                  data-tooltip-align={tooltipAlign}
                  data-column={column}
                  data-tooltip-dismissed={dismissedTooltip === achievement.id || undefined}
                  onPointerEnter={() => {
                    if (dismissedTooltip === achievement.id) setDismissedTooltip(null);
                  }}
                >
                  <button
                    type="button"
                    className="trainer-achievements__badge"
                    data-unlocked={achievement.unlocked}
                    data-hidden={hidden}
                    aria-label={achievement.name + (achievement.unlocked ? ", unlocked" : ", locked")}
                    aria-describedby={"achievement-requirement-" + achievement.id}
                    onFocus={() => {
                      if (dismissedTooltip === achievement.id) setDismissedTooltip(null);
                    }}
                    onClick={event => {
                      if (dismissedTooltip === achievement.id) setDismissedTooltip(null);
                      event.currentTarget.focus();
                    }}
                  >
                    <img src={icon} alt="" loading="lazy" decoding="async" />
                  </button>
                  <div className="trainer-achievements__tooltip" role="tooltip" data-achievement={achievement.id}>
                    <strong>{achievement.name}</strong>
                    <span id={"achievement-requirement-" + achievement.id}>{achievement.description}</span>
                  </div>
                </li>;
              })}
            </ul>
          </div>
          <ArrowButton
            direction="right"
            aria-label="Next achievement column"
            aria-controls="trainer-achievements-grid"
            disabled={offset === lastOffset}
            onClick={event => changeColumn(1, event.currentTarget)}
          />
        </div>}
    </section>
  );
}
