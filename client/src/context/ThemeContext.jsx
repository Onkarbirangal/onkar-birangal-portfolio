import { createContext, useContext, useEffect, useState } from "react";
import {
  getNextThemeMode,
  normalizeThemeMode,
  resolveTheme
} from "../utils/theme";
const STORAGE_KEY = "ob_theme_preference";
const ThemeContext = createContext(null);
function getSystemPrefersDark() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return true;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}
function ThemeProvider({ children }) {
  const [themeMode, setThemeModeState] = useState(() => {
    if (typeof window === "undefined") return "dark";
    return normalizeThemeMode(window.localStorage.getItem(STORAGE_KEY));
  });
  const [systemPrefersDark, setSystemPrefersDark] = useState(getSystemPrefersDark);
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e) => setSystemPrefersDark(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const theme = resolveTheme(themeMode, systemPrefersDark);
  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    root.dataset.themeMode = themeMode;
    window.localStorage.setItem(STORAGE_KEY, themeMode);
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');
    if (themeColorMeta) {
      themeColorMeta.setAttribute("content", theme === "dark" ? "#080B14" : "#F8FAFC");
    }
  }, [theme, themeMode]);
  const applyThemeWithTransition = (updater) => {
    setThemeModeState(updater);
  };
  const setThemeMode = (next) => applyThemeWithTransition(() => next);
  const setTheme = (next) => applyThemeWithTransition(() => next);
  const toggleTheme = () => applyThemeWithTransition(
    (prev) => resolveTheme(prev, systemPrefersDark) === "dark" ? "light" : "dark"
  );
  const cycleThemeMode = () => applyThemeWithTransition((prev) => getNextThemeMode(prev));
  return <ThemeContext.Provider
    value={{ theme, themeMode, toggleTheme, cycleThemeMode, setTheme, setThemeMode }}
  >
      {children}
    </ThemeContext.Provider>;
}
function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
export {
  ThemeProvider,
  useTheme
};
