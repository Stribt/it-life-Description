import { createInitialState, GAME_VERSION, getAge } from "./engine.js";

const KEY = "it-life-save-v1";

function migrate(raw) {
  if (!raw || typeof raw !== "object" || !raw.player || !raw.time) return null;
  if (![1, 2, GAME_VERSION].includes(raw.version)) return null;

  const fresh = createInitialState();
  const state = {
    ...fresh,
    ...raw,
    time: { ...fresh.time, ...raw.time },
    player: { ...fresh.player, ...raw.player }
  };

  if (!state.player.birthDate || typeof state.player.birthDate !== "object") {
    state.player.birthDate = { year: 1972, month: 1, day: 1 };
  }
  state.player.age = getAge(state.time, state.player.birthDate);
  state.player.money = Math.max(0, Math.floor(Number(state.player.money) || 0));
  for (const key of ["health", "energy", "hunger", "mood", "stress"]) {
    const value = Number(state.player[key]);
    state.player[key] = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : fresh.player[key];
  }
  state.player.skill = Math.max(0, Math.floor(Number(state.player.skill) || 0));
  state.player.experienceDays = Math.max(0, Math.floor(Number(state.player.experienceDays) || 0));
  state.player.publicComputerVisits = Math.max(0, Math.floor(Number(state.player.publicComputerVisits) || 0));
  state.player.hasSearched = Boolean(state.player.hasSearched);
  state.version = GAME_VERSION;
  state.log = Array.isArray(state.log) ? state.log.filter(item => typeof item === "string").slice(0, 12) : fresh.log;
  return state;
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const migrated = migrate(parsed);
    if (!migrated) {
      console.warn("Сохранение IT LIFE имеет неизвестный формат.");
      return null;
    }
    return migrated;
  } catch (error) {
    console.error("Не удалось загрузить сохранение IT LIFE:", error);
    return null;
  }
}

export function saveGame(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error("Не удалось сохранить игру IT LIFE:", error);
    return false;
  }
}

export function resetGame() {
  try { localStorage.removeItem(KEY); } catch (error) { console.warn(error); }
  return createInitialState();
}

export function validateState(state) {
  return Boolean(state && state.version === GAME_VERSION && state.player && state.time &&
    Number.isFinite(state.player.money) && Number.isFinite(state.time.year));
}
