import { createInitialState } from "./engine.js";
const KEY = "it-life-save-v1";
export function loadGame() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const state = JSON.parse(raw);
    if (state.version !== 1 || !state.player || !state.time) return null;
    return state;
  } catch (error) {
    console.warn("Не удалось загрузить сохранение IT LIFE", error);
    return null;
  }
}
export function saveGame(state) {
  try { localStorage.setItem(KEY, JSON.stringify(state)); }
  catch (error) { console.error("Не удалось сохранить игру", error); }
}
export function resetGame() {
  localStorage.removeItem(KEY);
  return createInitialState();
}