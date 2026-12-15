function normalizeThemeMode(value) {
  if (value === "light" || value === "dark" || value === "system") {
    return value;
  }
  return "dark";
}
function resolveTheme(mode, systemPrefersDark) {
  if (mode === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return mode;
}
function getNextThemeMode(current) {
  if (current === "dark") return "light";
  if (current === "light") return "system";
  return "dark";
}
export {
  getNextThemeMode,
  normalizeThemeMode,
  resolveTheme
};
