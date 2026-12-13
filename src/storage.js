import { createInitialState, GAME_VERSION, getAge } from "./engine.js";
const KEY="it-life-save-v1";
function migrate(raw) {
  if(!raw||typeof raw!=="object"||!raw.player||!raw.time)return null;
  if(![1,2,3,4,5,GAME_VERSION].includes(raw.version))return null;
  const fresh=createInitialState();
  const state={...fresh,...raw,time:{...fresh.time,...raw.time},player:{...fresh.player,...raw.player}};
  state.player.birthDate=state.player.birthDate&&typeof state.player.birthDate==="object"?state.player.birthDate:{year:1972,month:1,day:1};
  state.player.age=getAge(state.time,state.player.birthDate);
  state.player.money=Math.max(0,Math.floor(Number(state.player.money)||0));
  for(const key of ["health","energy","hunger","mood","stress"]){const value=Number(state.player[key]);state.player[key]=Number.isFinite(value)?Math.max(0,Math.min(100,value)):fresh.player[key];}
  state.player.skill=Math.max(0,Math.floor(Number(state.player.skill)||0));
  state.player.experienceDays=Math.max(0,Math.floor(Number(state.player.experienceDays)||0));
  state.player.publicComputerVisits=Math.max(0,Math.floor(Number(state.player.publicComputerVisits)||0));
  state.player.hasSearched=Boolean(state.player.hasSearched);
  state.player.inventory=Array.isArray(state.player.inventory)?state.player.inventory.filter(id=>typeof id==="string"):[];
  state.player.pcBuild={...fresh.player.pcBuild,...(state.player.pcBuild||{})};
  state.player.educationSkills=state.player.educationSkills&&typeof state.player.educationSkills==="object"?state.player.educationSkills:{};
  state.player.studyHours=Math.max(0,Math.floor(Number(state.player.studyHours)||0));
  state.player.portfolio=Array.isArray(state.player.portfolio)?state.player.portfolio.filter(item=>item&&typeof item.title==="string"):[];
  state.player.freelanceReputation=Math.max(0,Math.min(100,Number(state.player.freelanceReputation)||0));
  state.player.freelanceCompleted=Math.max(0,Math.floor(Number(state.player.freelanceCompleted)||0));
  state.player.activeOrder=typeof state.player.activeOrder==="string"?state.player.activeOrder:null;
  state.player.pcCondition=Math.max(0,Math.min(100,Number(state.player.pcCondition)||100));
  state.version=GAME_VERSION;
  state.log=Array.isArray(state.log)?state.log.filter(item=>typeof item==="string").slice(0,12):fresh.log;
  return state;
}
export function loadGame(){try{const raw=localStorage.getItem(KEY);if(!raw)return null;return migrate(JSON.parse(raw));}catch(error){console.error("Не удалось загрузить сохранение IT LIFE:",error);return null;}}
export function saveGame(state){try{localStorage.setItem(KEY,JSON.stringify(state));return true;}catch(error){console.error("Не удалось сохранить игру IT LIFE:",error);return false;}}
export function exportSaveCode(state){try{const bytes=new TextEncoder().encode(JSON.stringify({format:"ITLIFE_SAVE",version:1,state}));let binary="";for(const byte of bytes)binary+=String.fromCharCode(byte);return btoa(binary);}catch(error){console.error("Не удалось экспортировать сохранение:",error);return "";}}
export function importSaveCode(code){try{const binary=atob(String(code).trim());const bytes=Uint8Array.from(binary,char=>char.charCodeAt(0));const payload=JSON.parse(new TextDecoder().decode(bytes));const raw=payload&&payload.format==="ITLIFE_SAVE"?payload.state:payload;const state=migrate(raw);if(!state||!validateState(state))return null;return saveGame(state)?state:null;}catch(error){console.error("Не удалось импортировать сохранение:",error);return null;}}
export function resetGame(){try{localStorage.removeItem(KEY);}catch(error){console.warn(error);}return createInitialState();}
export function validateState(state){return Boolean(state&&state.version===GAME_VERSION&&state.player&&state.time&&Number.isFinite(state.player.money)&&Number.isFinite(state.time.year));}
