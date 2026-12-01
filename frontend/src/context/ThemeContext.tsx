import { useCallback, useEffect, useRef, useState, type PropsWithChildren } from "react";
import { flushSync } from "react-dom";

import { ThemeContext, type Theme, type ThemePreference } from "./useTheme";

const storageKey = "trainerforge.theme";
const systemThemeQuery = "(prefers-color-scheme: dark)";
const reducedMotionQuery = "(prefers-reduced-motion: reduce)";

function parsePreference(value: string | null | undefined): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

function resolveTheme(preference: ThemePreference): Theme {
  if (preference !== "system") return preference;
  return window.matchMedia(systemThemeQuery).matches ? "dark" : "light";
}

function getColorSchemeMeta() {
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
}

function persistPreference(preference: ThemePreference) {
  try {
    if (preference === "system") {
      localStorage.removeItem(storageKey);
    } else {
      localStorage.setItem(storageKey, preference);
    }
  } catch {
    // The preference remains usable for the current page when storage is blocked.
  }
}

function getThemeRevealCenter() {
  const viewportHeight = document.documentElement.clientHeight;
  const headerBottom = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
  const footerTop = document.querySelector(".site-footer")?.getBoundingClientRect().top ?? viewportHeight;
  const visibleTop = Math.max(0, headerBottom);
  const visibleBottom = Math.min(viewportHeight, footerTop);

  return visibleTop < visibleBottom ? (visibleTop + visibleBottom) / 2 : viewportHeight / 2;
}

export function ThemeProvider({ children }: PropsWithChildren) {
  const [{ preference, theme }, setThemeState] = useState(() => {
    const preference = parsePreference(getColorSchemeMeta()?.content);
    return { preference, theme: resolveTheme(preference) };
  });

  const requestedPreference = useRef(preference);
  const activeTransition = useRef<ViewTransition | null>(null);

  const applyTheme = useCallback((nextPreference: ThemePreference) => {
    const nextTheme = resolveTheme(nextPreference);
    document.documentElement.dataset.theme = nextTheme;

    const meta = getColorSchemeMeta();
    if (meta) meta.content = nextPreference === "system" ? "light dark" : nextPreference;

    setThemeState({ preference: nextPreference, theme: nextTheme });
  }, []);

  useEffect(() => {
    const system = window.matchMedia(systemThemeQuery);
    const reducedMotion = window.matchMedia(reducedMotionQuery);
    const listenerController = new AbortController();
    const { signal } = listenerController;

    function skipAnimation() {
      activeTransition.current?.skipTransition();
    }

    function followSystem() {
      if (requestedPreference.current !== "system") return;
      skipAnimation();
      applyTheme("system");
    }

    function syncPreference(event: StorageEvent) {
      if (event.storageArea !== localStorage) return;
      if (event.key !== storageKey && event.key !== null) return;

      const savedPreference = parsePreference(localStorage.getItem(storageKey));
      requestedPreference.current = savedPreference;
      skipAnimation();
      applyTheme(savedPreference);
    }

    system.addEventListener("change", followSystem, { signal });
    reducedMotion.addEventListener("change", skipAnimation, { signal });
    window.addEventListener("storage", syncPreference, { signal });
    window.addEventListener("pointerdown", skipAnimation, { capture: true, signal });
    window.addEventListener("keydown", skipAnimation, { capture: true, signal });
    window.addEventListener("wheel", skipAnimation, { passive: true, signal });
    window.addEventListener("popstate", skipAnimation, { signal });

    return () => {
      listenerController.abort();
      skipAnimation();
    };
  }, [applyTheme]);

  function changePreference(nextPreference: ThemePreference) {
    if (nextPreference === requestedPreference.current) return;

    requestedPreference.current = nextPreference;
    persistPreference(nextPreference);

    const root = document.documentElement;
    const previousTransition = activeTransition.current;
    previousTransition?.skipTransition();

    const shouldSkipAnimation =
      previousTransition !== null ||
      root.dataset.theme === resolveTheme(nextPreference) ||
      !document.startViewTransition ||
      !CSS.supports("mask-image", "url('')") ||
      window.matchMedia(reducedMotionQuery).matches ||
      document.visibilityState !== "visible";

    if (shouldSkipAnimation) {
      applyTheme(nextPreference);
      return;
    }

    root.style.setProperty("--theme-reveal-center-y", `${getThemeRevealCenter()}px`);
    root.dataset.themeTransition = "";
    const transition = document.startViewTransition(() => {
      if (requestedPreference.current === nextPreference) {
        flushSync(() => applyTheme(nextPreference));
      }
    });
    activeTransition.current = transition;

    function finish() {
      activeTransition.current = null;
      delete root.dataset.themeTransition;
      root.style.removeProperty("--theme-reveal-center-y");
    }

    void transition.ready.catch(() => {
      // The DOM update still runs if the browser skips the animation.
    });
    void transition.finished.then(finish, finish);
  }

  function toggleTheme() {
    const currentTheme = resolveTheme(requestedPreference.current);
    changePreference(currentTheme === "dark" ? "light" : "dark");
  }

  return (
    <ThemeContext.Provider value={{ preference, theme, changePreference, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
