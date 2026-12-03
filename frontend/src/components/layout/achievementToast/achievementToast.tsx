import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";

import type { AchievementProgress } from "../../../services/achievementService";
import { getAchievementIcon } from "../../../utils/achievementIcons";

import "./achievementToast.css";

const DISPLAY_TIME = 7000;

export default function AchievementToast({ achievement, onDismiss }: {
  achievement?: AchievementProgress;
  onDismiss: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const dismiss = useEffectEvent(onDismiss);
  const visible = Boolean(achievement);

  useLayoutEffect(() => {
    const overlay = overlayRef.current;
    if (!visible || !overlay) return;
    const footer = overlay.nextElementSibling;

    function positionAboveFooter() {
      if (!overlay || !footer) return;
      const viewportBottom = document.documentElement.clientHeight;
      const offset = Math.max(0, viewportBottom - footer.getBoundingClientRect().top);
      overlay.style.setProperty("--achievement-footer-offset", `${offset}px`);
    }

    positionAboveFooter();
    overlay.showPopover?.();
    const resizeObserver = new ResizeObserver(positionAboveFooter);
    if (overlay.parentElement) resizeObserver.observe(overlay.parentElement);
    window.addEventListener("scroll", positionAboveFooter, { passive: true });
    window.addEventListener("resize", positionAboveFooter);
    return () => {
      if (overlay.isConnected) overlay.hidePopover?.();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", positionAboveFooter);
      window.removeEventListener("resize", positionAboveFooter);
    };
  }, [visible]);

  useEffect(() => {
    if (!achievement || hovered) return;
    const timeout = window.setTimeout(() => dismiss(), DISPLAY_TIME);
    return () => window.clearTimeout(timeout);
  }, [achievement, hovered]);

  return (
    <>
      <span className="visually-hidden" role="status">
        {achievement && `Achievement unlocked: ${achievement.name}. ${achievement.description}`}
      </span>
      {achievement && (
        <div
          ref={overlayRef}
          className="achievement-toast"
          popover="manual"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <div className="achievement-toast__card" key={achievement.id}>
            <div className="achievement-toast__text">
              <strong>{achievement.name}</strong>
              <p className="achievement-toast__description">{achievement.description}</p>
            </div>
            <img src={getAchievementIcon(achievement.name)} alt="" width={64} height={64} />
          </div>
        </div>
      )}
    </>
  );
}
