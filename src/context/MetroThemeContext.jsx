import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const STORAGE_KEY_CANVAS = 'metro_canvas_light';
const STORAGE_KEY_PAUSED = 'metro_tiles_paused';

function readBoolPref(key, fallback = false) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return fallback;
    const raw = window.localStorage.getItem(key);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return fallback;
  } catch {
    return fallback;
  }
}

function writeBoolPref(key, value) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, value ? 'true' : 'false');
    }
  } catch {
    // Ignore storage quota or private-mode restrictions
  }
}

const MetroThemeContext = createContext({
  lightCanvas: false,
  isPaused: false,
  prefersReducedMotion: false,
  setLightCanvas: () => {},
  toggleLightCanvas: () => {},
  setIsPaused: () => {},
  togglePaused: () => {},
});

export const MetroThemeProvider = ({ children }) => {
  const [lightCanvas, setLightCanvasState] = useState(() =>
    readBoolPref(STORAGE_KEY_CANVAS, false)
  );
  const [isPaused, setIsPausedState] = useState(() => readBoolPref(STORAGE_KEY_PAUSED, false));
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const handler = (event) => setPrefersReducedMotion(event.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
    return undefined;
  }, []);

  const setLightCanvas = useCallback((next) => {
    setLightCanvasState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : Boolean(next);
      writeBoolPref(STORAGE_KEY_CANVAS, resolved);
      return resolved;
    });
  }, []);

  const toggleLightCanvas = useCallback(() => {
    setLightCanvas((prev) => !prev);
  }, [setLightCanvas]);

  const setIsPaused = useCallback((next) => {
    setIsPausedState((prev) => {
      const resolved = typeof next === 'function' ? next(prev) : Boolean(next);
      writeBoolPref(STORAGE_KEY_PAUSED, resolved);
      return resolved;
    });
  }, []);

  const togglePaused = useCallback(() => {
    setIsPaused((prev) => !prev);
  }, [setIsPaused]);

  return (
    <MetroThemeContext.Provider
      value={{
        lightCanvas,
        isPaused,
        prefersReducedMotion,
        setLightCanvas,
        toggleLightCanvas,
        setIsPaused,
        togglePaused,
      }}
    >
      {children}
    </MetroThemeContext.Provider>
  );
};

export const useMetroPreferences = () => useContext(MetroThemeContext);

/**
 * Shared staggered Live Tile flip hook respecting manual Pause and prefers-reduced-motion.
 */
export function useLiveTileCycle(tileConfigs, enabled = true) {
  const { isPaused, prefersReducedMotion } = useMetroPreferences();
  const [flippedTiles, setFlippedTiles] = useState({});

  const configKey = tileConfigs.map((c) => `${c.id}:${c.ms}`).join('|');

  useEffect(() => {
    if (!enabled || isPaused || prefersReducedMotion || tileConfigs.length === 0) {
      return undefined;
    }
    const timers = tileConfigs.map((cfg, idx) =>
      setInterval(
        () => {
          setFlippedTiles((prev) => ({ ...prev, [cfg.id]: !prev[cfg.id] }));
        },
        cfg.ms + idx * 700
      )
    );
    return () => {
      timers.forEach((t) => clearInterval(t));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, isPaused, prefersReducedMotion, configKey]);

  const anyTileFlipped = Object.values(flippedTiles).some(Boolean);

  const toggleAllTiles = useCallback(() => {
    setFlippedTiles((prev) => {
      const nextState = !Object.values(prev).some(Boolean);
      const nextMap = {};
      tileConfigs.forEach((c) => {
        nextMap[c.id] = nextState;
      });
      return nextMap;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [configKey]);

  return { flippedTiles, setFlippedTiles, anyTileFlipped, toggleAllTiles };
}
