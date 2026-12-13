import { loadGame, saveGame } from "./storage.js";
import { createInitialState, formatMoney, performAction } from "./engine.js";
import { JOBS, COMPUTERS } from "./catalog.js";

let state = loadGame() ?? createInitialState();
let toastTimer;
const $ = (id) => document.getElementById(id);
const dialog = $("game-dialog");

function notify(message) {
  const el = $("toast"); el.textContent = message; el.classList.add("show");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
}
function log(message) {
  state.log.unshift(message); state.log = state.log.slice(0, 7);
}
function persist() { saveGame(state); render(); }
function dateText() {
  const months = ["ЯНВ","ФЕВ","МАР","АПР","МАЙ","ИЮН","ИЮЛ","АВГ","СЕН","ОКТ","НОЯ","ДЕК"];
  return `${state.time.day} ${months[state.time.month-1]} ${state.time.year}`;
}
function renderNeeds() {
  const needs = [["Энергия",state.player.energy],["Сытость",state.player.hunger],["Настроение",state.player.mood],["Здоровье",state.player.health]];
  $("needs-grid").innerHTML = needs.map(([name,value]) => {
    const tone = value < 25 ? "danger" : value < 50 ? "warning" : "";
    return `<div><div class="need-head"><span>${name}</span><b>${value}%</b></div><div class="bar ${tone}"><span style="width:${value}%"></span></div></div>`;
  }).join("");
}
function renderJob() {
  if (!state.player.jobId) {
    $("job-content").innerHTML = '<p class="muted small">Ты пока без работы. Найди первую вакансию и начни карьеру.</p>';
    $("job-button").textContent = "Найти работу";
  } else {
    const job = JOBS.find(x => x.id === state.player.jobId);
    $("job-content").innerHTML = `<div class="job-offer"><strong>${job.title}</strong><p>${job.company}<br>Оплата: ${formatMoney(job.salary)} за смену<br>Требуемый навык: ${job.skill} ур.</p></div>`;
    $("job-button").textContent = "Посмотреть вакансии";
  }
}
function renderShop() {
  const owned = state.player.computerId ? COMPUTERS.find(x => x.id === state.player.computerId) : null;
  $("shop-content").innerHTML = owned
    ? `<div class="shop-item"><strong>✓ ${owned.name}</strong><p>${owned.cpu} (${owned.cpuMHz})<br>${owned.ram} ${owned.ramType}<br>${owned.gpu} · ${owned.storage}<br>${owned.bus} · ${owned.os}</p></div>`
    : '<div class="shop-item"><strong>Компьютера пока нет</strong><p>Первый компьютер откроет новые возможности обучения и работы.</p></div>';
}
function render() {
  $("date-label").textContent = dateText();
  $("clock-label").textContent = String(state.time.hour).padStart(2,"0")+":"+String(state.time.minute).padStart(2,"0");
  $("money-value").textContent = formatMoney(state.player.money);
  $("age-value").textContent = state.player.age + " лет";
  $("job-value").textContent = state.player.jobId ? (JOBS.find(x=>x.id===state.player.jobId)?.title ?? "Безработный") : "Безработный";
  $("pc-value").textContent = state.player.computerId ? "Есть" : "Нет";
  $("skill-value").textContent = state.player.skill + " ур.";
  $("stress-value").textContent = state.player.stress + "%";
  $("experience-value").textContent = state.player.experienceDays + " дней";
  $("room-caption").textContent = state.player.computerId ? "Твой первый компьютер. Начало большого пути." : "Пока здесь только стол и мечта стать айтишником.";
  $("computer-art").style.opacity = state.player.computerId ? "1" : ".12";
  $("screen-text").textContent = state.player.computerId ? "C:\\>" : "NO SIGNAL";
  renderNeeds(); renderJob(); renderShop();
  $("event-log").innerHTML = state.log.map(x=>`<li>${escapeHtml(x)}</li>`).join("");
}
function escapeHtml(text) { return String(text).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

function applyAction(action) {
  const result = performAction(state, action);
  if (!result.ok) { notify(result.message); return false; }
  state = result.state;
  log(result.message);
  persist(); notify(result.shortMessage ?? result.message);
  return true;
}
function openDialog(title, body) {
  $("dialog-content").innerHTML = `<span class="eyebrow">IT LIFE · ${state.time.year}</span><h2>${title}</h2>${body}`;
  if (!dialog.open) dialog.showModal();
}
function showJobs() {
  if (!state.player.hasSearched) {
    openDialog("Поиск первой работы", '<p class="muted">Сначала потрать один игровой час на просмотр объявлений. После этого откроются доступные вакансии.</p><div class="dialog-option"><span>Поиск вакансий · 1 час</span><button data-search-vacancies>Начать</button></div>');
    return;
  }
  const offers = JOBS.filter(j => state.player.skill >= j.skill && state.time.year >= j.from);
  const html = offers.map(j => `<div class="dialog-option"><div><b>${j.title}</b><br><span class="muted">${j.company} · ${formatMoney(j.salary)}/смена · навык ${j.skill}</span></div><button data-hire="${j.id}">${state.player.jobId===j.id?"Выбрано":"Устроиться"}</button></div>`).join("");
  openDialog("Доступные вакансии", html || '<p class="muted">Пока нет подходящих вакансий. Изучи основы IT.</p>');
}
function showShop() {
  const html = COMPUTERS.map(pc => {
    const available = state.time.year >= pc.year;
    const owned = state.player.computerId === pc.id;
    return `<div class="dialog-option"><div><b>${pc.name}</b><br><span class="muted">${pc.cpu} (${pc.cpuMHz}) · ${pc.socket}<br>${pc.ram} ${pc.ramType}<br>${pc.gpu} · ${pc.storage}<br>Шина: ${pc.bus} · ОС: ${pc.os}<br>Год модели: ${pc.year}<br>${pc.note}<br>${formatMoney(pc.price)}</span></div><button data-buy="${pc.id}" ${(!available || state.player.money<pc.price || state.player.computerId || owned)?"disabled":""}>${owned?"Куплен":!available?"Рано":"Купить"}</button></div>`;
  }).join("");
  openDialog("Компьютерный магазин", html);
}
function hire(id) {
  const job = JOBS.find(j=>j.id===id);
  if (!job || state.player.skill < job.skill || !state.player.hasSearched) return;
  state.player.jobId = id; log("Ты устроился: "+job.title+"."); persist(); dialog.close(); notify("Поздравляем с первой работой!");
}
function buy(id) {
  const pc = COMPUTERS.find(x=>x.id===id);
  if (!pc || state.player.computerId || state.time.year<pc.year || state.player.money<pc.price) return;
  state.player.money -= pc.price; state.player.computerId = id;
  log("Куплен компьютер: "+pc.name+"."); persist(); showShop(); notify("Покупка совершена!");
}

document.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => applyAction(button.dataset.action)));
$("job-button").addEventListener("click", showJobs);
$("shop-button").addEventListener("click", showShop);
$("dialog-content").addEventListener("click", event => {
  const searchButton = event.target.closest("[data-search-vacancies]");
  const hireButton = event.target.closest("[data-hire]");
  const buyButton = event.target.closest("[data-buy]");
  if (searchButton && applyAction("search")) showJobs();
  if (hireButton) hire(hireButton.dataset.hire);
  if (buyButton && !buyButton.disabled) buy(buyButton.dataset.buy);
});
document.querySelectorAll(".nav-item").forEach(button => button.addEventListener("click", () => {
  document.querySelectorAll(".nav-item").forEach(x=>x.classList.toggle("active",x===button));
  const tab = button.dataset.tab;
  if (tab==="shop" || tab==="computer") showShop();
  else if (tab==="work") showJobs();
  else if (tab==="skills") openDialog("Навыки персонажа", `<p>Общий уровень IT: <b>${state.player.skill}</b></p><p class="muted">Учись, чтобы открывать более высокооплачиваемые профессии.</p>`);
  else window.scrollTo({top:0,behavior:"smooth"});
}));

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(()=>{}));
}
render();