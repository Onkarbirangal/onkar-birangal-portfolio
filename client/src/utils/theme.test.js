import test from "node:test";
import assert from "node:assert/strict";
import { getNextThemeMode, normalizeThemeMode, resolveTheme } from "./theme.js";
test("normalizeThemeMode accepts dark, light, system and falls back safely to dark", () => {
  assert.equal(normalizeThemeMode("dark"), "dark");
  assert.equal(normalizeThemeMode("light"), "light");
  assert.equal(normalizeThemeMode("system"), "system");
  assert.equal(normalizeThemeMode("invalid"), "dark");
  assert.equal(normalizeThemeMode(null), "dark");
});
test("resolveTheme maps explicit and system modes accurately", () => {
  assert.equal(resolveTheme("dark", false), "dark");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");
});
test("getNextThemeMode cycles cleanly dark -> light -> system -> dark", () => {
  assert.equal(getNextThemeMode("dark"), "light");
  assert.equal(getNextThemeMode("light"), "system");
  assert.equal(getNextThemeMode("system"), "dark");
});
