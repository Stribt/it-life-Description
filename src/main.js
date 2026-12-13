import { loadGame, saveGame, exportSaveCode, importSaveCode } from "./storage.js";
import { createInitialState, formatMoney, performAction, hireJob, purchaseComputer, purchaseComponent, installComponent, getBuildStatus, assembleComputer, repairComputer, studyTopic, getFreelanceOffers, acceptFreelanceOrder, completeFreelanceOrder } from "./engine.js";
import { JOBS, COMPUTERS } from "./catalog.js";
import { COMPONENTS, COMPONENT_TYPES, componentById } from "./components.js";
import { EDUCATION_TOPICS, educationLevel, educationLevelName } from "./education.js";

const $ = id => document.getElementById(id);
let state;
let toastTimer;
let selectedPartType = "motherboard";
const dialog = $("game-dialog");

function showFatalError(error) {
  const message = error instanceof Error ? error.message : String(error || "Неизвестная ошибка");
  const status = $("app-status");
  if (status) {
    status.textContent = "Ошибка запуска игры: " + message;
    status.classList.add("visible", "error");
  }
  console.error("IT LIFE runtime error:", error);
}
window.addEventListener("error", event => showFatalError(event.error || event.message));
window.addEventListener("unhandledrejection", event => showFatalError(event.reason));

function notify(message) {
  const element = $("toast");
  if (!element) return;
  element.textContent = message;
  element.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove("show"), 2300);
}
function log(message) {
  state.log.unshift(message);
  state.log = state.log.slice(0, 12);
}
function persist() {
  const saved = saveGame(state);
  render();
  if (!saved) notify("Не удалось сохранить прогресс. Проверь память браузера.");
}
function dateText() {
  const months = ["ЯНВ","ФЕВ","МАР","АПР","МАЙ","ИЮН","ИЮЛ","АВГ","СЕН","ОКТ","НОЯ","ДЕК"];
  return state.time.day + " " + months[state.time.month - 1] + " " + state.time.year;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;", "'":"&#39;"
  })[character]);
}
function renderNeeds() {
  const needs = [
    ["Энергия", state.player.energy], ["Сытость", state.player.hunger],
    ["Настроение", state.player.mood], ["Здоровье", state.player.health]
  ];
  $("needs-grid").innerHTML = needs.map(([name, value]) => {
    const tone = value < 25 ? "danger" : value < 50 ? "warning" : "";
    return '<div><div class="need-head"><span>' + name + '</span><b>' + value +
      '%</b></div><div class="bar ' + tone + '"><span style="width:' + value +
      '%"></span></div></div>';
  }).join("");
}
function renderJob() {
  const job = JOBS.find(item => item.id === state.player.jobId);
  if (!job) {
    $("job-content").innerHTML = '<p class="muted small">Ты пока без работы. Найди первую вакансию и начни карьеру.</p>';
    $("job-button").textContent = "Найти работу";
    return;
  }
  $("job-content").innerHTML = '<div class="job-offer"><strong>' + escapeHtml(job.title) +
    '</strong><p>' + escapeHtml(job.company) + '<br>Оплата: ' + formatMoney(job.salary) +
    ' за смену<br>Требуемый навык: ' + job.skill + ' ур.</p></div>';
  $("job-button").textContent = "Посмотреть вакансии";
}
function renderShop() {
  const computer = COMPUTERS.find(item => item.id === state.player.computerId);
  const buildStatus = getBuildStatus(state.player);
  const installedCount = Object.values(state.player.pcBuild || {}).filter(Boolean).length;
  $("shop-content").innerHTML = computer
    ? '<div class="shop-item"><strong>✓ ' + escapeHtml(computer.name) + '</strong><p>' +
      escapeHtml(computer.cpu) + ' (' + escapeHtml(computer.cpuMHz) + ')<br>' +
      escapeHtml(computer.ram) + ' ' + escapeHtml(computer.ramType) + '<br>' +
      escapeHtml(computer.gpu) + ' · ' + escapeHtml(computer.storage) + '<br>' +
      escapeHtml(computer.bus) + ' · ' + escapeHtml(computer.os) + '</p></div>'
    : buildStatus.complete && buildStatus.compatible
      ? '<div class="shop-item"><strong>✓ Собранный ПК</strong><p>Комплектующих: 7/7 · Состояние: ' + (state.player.pcCondition ?? 100) + '%</p></div>'
      : '<div class="shop-item"><strong>Сборка ПК: ' + installedCount + '/7</strong><p>Установи совместимые комплектующие.</p></div>';
}
function render() {
  $("date-label").textContent = dateText();
  $("clock-label").textContent = String(state.time.hour).padStart(2, "0") + ":" + String(state.time.minute).padStart(2, "0");
  $("money-value").textContent = formatMoney(state.player.money);
  $("age-value").textContent = state.player.age + " лет";
  $("job-value").textContent = JOBS.find(item => item.id === state.player.jobId)?.title ?? "Безработный";
  $("pc-value").textContent = state.player.computerId ? "Есть" : "Нет";
  $("skill-value").textContent = state.player.skill + " ур.";
  $("stress-value").textContent = state.player.stress + "%";
  $("experience-value").textContent = state.player.experienceDays + " дней";
  $("room-caption").textContent = state.player.computerId
    ? "Твой первый компьютер. Начало большого пути."
    : "Пока здесь только стол и мечта стать айтишником.";
  $("computer-art").style.opacity = state.player.computerId ? "1" : ".12";
  $("screen-text").textContent = state.player.computerId ? "C:\\>" : "NO SIGNAL";
  renderNeeds();
  renderJob();
  renderShop();
  $("event-log").innerHTML = state.log.map(item => "<li>" + escapeHtml(item) + "</li>").join("");
}
function applyAction(action) {
  const result = performAction(state, action);
  if (!result.ok) {
    notify(result.message);
    return false;
  }
  state = result.state;
  log(result.message);
  persist();
  notify(result.shortMessage || result.message);
  return true;
}
function openDialog(title, body) {
  $("dialog-content").innerHTML = '<span class="eyebrow">IT LIFE · ' + state.time.year +
    '</span><h2>' + title + '</h2>' + body;
  if (!dialog.open) dialog.showModal();
}
function showSaveTransfer() {
  const code=exportSaveCode(state);
  openDialog("Перенос сохранения",'<p class="muted">Скопируй этот код в Chrome, а затем вставь его в установленную APK-версию игры. Код содержит весь игровой прогресс.</p><textarea id="save-export-code" rows="5" readonly style="width:100%;box-sizing:border-box"></textarea><button class="wide-button" data-copy-save>Скопировать код сохранения</button><hr><h3>Импорт сохранения</h3><p class="muted">Вставь код из браузерной версии. Текущее сохранение в приложении будет заменено импортированным.</p><textarea id="save-import-code" rows="5" placeholder="Вставь код сохранения сюда" style="width:100%;box-sizing:border-box"></textarea><button class="wide-button" data-import-save>Импортировать сохранение</button>');
  $("save-export-code").value=code;
}
async function copySaveCode() {
  const field=$("save-export-code");
  if(!field)return;
  try { await navigator.clipboard.writeText(field.value); notify("Код сохранения скопирован."); }
  catch { field.focus();field.select();notify("Выдели код и скопируй его вручную."); }
}
function handleImportSave() {
  const field=$("save-import-code");
  const imported=importSaveCode(field?.value||"");
  if(!imported){notify("Не удалось прочитать код. Проверь, что скопирован весь текст.");return;}
  state=imported;render();dialog.close();notify("Сохранение успешно перенесено.");
}
function showJobs() {
  if (!state.player.hasSearched) {
    openDialog("Поиск первой работы",
      '<p class="muted">Потрать один игровой час на просмотр объявлений. После этого откроются доступные вакансии.</p>' +
      '<div class="dialog-option"><span>Поиск вакансий · 1 час</span><button data-search-vacancies>Начать</button></div>');
    return;
  }
  const offers = JOBS.filter(job => state.player.skill >= job.skill && state.time.year >= job.from);
  const html = offers.map(job =>
    '<div class="dialog-option"><div><b>' + escapeHtml(job.title) + '</b><br><span class="muted">' +
    escapeHtml(job.company) + ' · ' + formatMoney(job.salary) + '/смена · навык ' + job.skill +
    '</span></div><button data-hire="' + escapeHtml(job.id) + '">' +
    (state.player.jobId === job.id ? "Выбрано" : "Устроиться") + '</button></div>'
  ).join("");
  openDialog("Доступные вакансии", html || '<p class="muted">Пока нет подходящих вакансий. Изучи основы IT.</p>');
}
function showShop() {
  const html = COMPUTERS.map(computer => {
    const available = state.time.year >= computer.year;
    const owned = state.player.computerId === computer.id;
    const disabled = !available || state.player.money < computer.price || Boolean(state.player.computerId);
    return '<div class="dialog-option"><div><b>' + escapeHtml(computer.name) + '</b><br><span class="muted">' +
      escapeHtml(computer.cpu) + ' (' + escapeHtml(computer.cpuMHz) + ') · ' + escapeHtml(computer.socket) +
      '<br>' + escapeHtml(computer.ram) + ' ' + escapeHtml(computer.ramType) +
      '<br>' + escapeHtml(computer.gpu) + ' · ' + escapeHtml(computer.storage) +
      '<br>Шина: ' + escapeHtml(computer.bus) + ' · ОС: ' + escapeHtml(computer.os) +
      '<br>Год модели: ' + computer.year + '<br>' + escapeHtml(computer.note) +
      '<br>' + formatMoney(computer.price) + '</span></div><button data-buy="' + escapeHtml(computer.id) +
      '" ' + (disabled ? "disabled" : "") + '>' + (owned ? "Куплен" : !available ? "Рано" : "Купить") +
      '</button></div>';
  }).join("");
  openDialog("Компьютерный магазин", html);
}
function showComputer() {
  const build = state.player.pcBuild || {};
  const status = getBuildStatus(state.player);
  const categories = COMPONENT_TYPES.map(type =>
    '<button class="part-filter-button ' + (selectedPartType === type.id ? 'active' : '') +
    '" data-part-filter="' + type.id + '">' + type.label + '</button>'
  ).join("");
  const installed = Object.entries(build).map(([slot,id]) => {
    const part = componentById(id);
    return '<div class="dialog-option"><div><b>' + (part ? escapeHtml(part.name) : slot) +
      '</b><br><span class="muted">' + (part ? part.label + ' · ' + part.year : 'Не установлено') +
      '</span></div><span>' + (part ? 'Установлено' : '—') + '</span></div>';
  }).join("");
  const parts = COMPONENTS.filter(part => part.type === selectedPartType && part.year <= state.time.year)
    .sort((a,b)=>b.year-a.year).map(part => {
      const owned = state.player.inventory.includes(part.id);
      const isInstalled = build[part.type] === part.id;
      const meta = [
        part.socket ? 'Сокет: '+part.socket : '',
        part.ramType ? 'Память: '+part.ramType : '',
        part.bus ? 'Шина: '+part.bus : '',
        part.interface ? 'Интерфейс: '+part.interface : '',
        part.formFactor ? 'Форм-фактор: '+part.formFactor : '',
        part.capacity ? 'Объём: '+part.capacity : '',
        part.clock ? 'Частота: '+part.clock : '',
        part.wattage ? 'Мощность: '+part.wattage+' W' : ''
      ].filter(Boolean).join(' · ');
      const action = isInstalled ? 'Установлено' : owned ? 'Установить' : 'Купить';
      const disabled = isInstalled || (!owned && state.player.money < part.price);
      return '<div class="dialog-option"><div><b>'+escapeHtml(part.name)+'</b><br><span class="muted">'+
        escapeHtml(meta)+'<br>Появилось: '+part.year+' · '+formatMoney(part.price)+'</span></div>'+
        '<button data-component="'+part.id+'" '+(disabled?'disabled':'')+'>'+action+'</button></div>';
    }).join("");
  const issues = status.issues.map(issue=>'<li>'+escapeHtml(issue)+'</li>').join("");
  const buildButton = status.complete && status.compatible
    ? '<button class="wide-button" data-assemble>Собрать компьютер</button>'
    : '<button class="wide-button" disabled>Сборка пока невозможна</button>';
  const body = '<p class="muted">Собирай ПК из семи отдельных компонентов. Проверяются сокет, память, шины, питание и корпус.</p>'+
    '<h3>Текущая конфигурация</h3>'+installed+
    '<div class="shop-item"><b>Проверка совместимости</b><ul class="event-log">'+issues+'</ul>'+buildButton+'</div>'+
    '<h3>Магазин комплектующих</h3><div class="component-filters">'+categories+'</div>'+parts;
  openDialog("Магазин комплектующих",body);
}
function handleComponent(id) {
  const owned = state.player.inventory.includes(id);
  const result = owned ? installComponent(state,id) : purchaseComponent(state,id);
  if (!result.ok) { notify(result.message); return; }
  state = result.state;
  persist();
  showComputer();
  notify(result.message);
}
function handleAssemble() {
  const result = assembleComputer(state);
  if (!result.ok) { notify(result.message); return; }
  state = result.state;
  persist();
  showComputer();
  notify(result.message);
}
function handleRepair() {
  const result = repairComputer(state);
  if (!result.ok) { notify(result.message); return; }
  state = result.state;
  persist();
  showComputer();
  notify(result.message);
}

function handleHire(id) {
  const result = hireJob(state, id);
  if (!result.ok) { notify(result.message); return; }
  state = result.state;
  persist();
  dialog.close();
  notify(result.message);
}
function handleBuy(id) {
  const result = purchaseComputer(state, id);
  if (!result.ok) { notify(result.message); return; }
  state = result.state;
  persist();
  showShop();
  notify(result.message);
}

function showSkills() {
  const groups=[...new Set(EDUCATION_TOPICS.filter(t=>state.time.year>=t.from).map(t=>t.group))];
  const topics=groups.map(group=>{
    const rows=EDUCATION_TOPICS.filter(t=>t.group===group&&state.time.year>=t.from).map(topic=>{
      const xp=state.player.educationSkills?.[topic.id]||0;
      const level=educationLevel(xp);
      return '<div class="dialog-option education-row"><div><b>'+escapeHtml(topic.name)+'</b><br><span class="muted">'+escapeHtml(topic.description)+'</span><br><span class="education-level">'+educationLevelName(level)+' · '+xp+' XP</span></div><div class="education-actions"><button data-study="'+topic.id+'" data-mode="read">Читать · '+topic.hours.read+' ч</button><button data-study="'+topic.id+'" data-mode="practice">Практика · '+topic.hours.practice+' ч</button><button data-study="'+topic.id+'" data-mode="project">Проект · '+topic.hours.project+' ч</button></div></div>';
    }).join("");
    return '<h3>'+escapeHtml(group)+'</h3>'+rows;
  }).join("");
  const offers=getFreelanceOffers(state);
  const active=state.player.activeOrder;
  const activeTask=offers.find(x=>x.id===active);
  const freelance='<h3>Подработка и заказы</h3><p class="muted">Репутация: '+(state.player.freelanceReputation||0)+'/100 · выполнено заказов: '+(state.player.freelanceCompleted||0)+'</p>'+
    (activeTask?'<div class="shop-item"><b>Активный заказ: '+escapeHtml(activeTask.title)+'</b><p>'+escapeHtml(activeTask.description)+' · '+activeTask.hours+' ч · оплата '+formatMoney(activeTask.pay)+'</p><button class="wide-button" data-complete-order>Выполнить заказ</button></div>':
    offers.map(task=>'<div class="dialog-option"><div><b>'+escapeHtml(task.title)+'</b><br><span class="muted">'+escapeHtml(task.description)+'<br>'+task.hours+' ч · требуемый уровень '+task.level+' · '+formatMoney(task.pay)+'</span></div><button data-accept-order="'+task.id+'">Принять</button></div>').join("")||'<p class="muted">Пока нет доступных заказов. Изучай навыки и следи за появлением новых технологий.</p>');
  openDialog("Обучение и развитие",'<p class="muted">Изучай документацию, практикуйся и создавай проекты. Каждое занятие продвигает календарь и расходует силы.</p>'+topics+freelance);
}
function handleStudy(topicId,mode) {
  const result=studyTopic(state,topicId,mode);
  if(!result.ok){notify(result.message);return;}
  state=result.state;persist();showSkills();notify(result.shortMessage||result.message);
}
function handleAcceptOrder(id) {
  const result=acceptFreelanceOrder(state,id);
  if(!result.ok){notify(result.message);return;}
  state=result.state;persist();showSkills();notify(result.message);
}
function handleCompleteOrder() {
  const result=completeFreelanceOrder(state);
  if(!result.ok){notify(result.message);return;}
  state=result.state;persist();showSkills();notify(result.message);
}

function handleNavigation(tab, button) {
  document.querySelectorAll(".nav-item").forEach(item => item.classList.toggle("active", item === button));
  if (tab === "computer") showComputer();
  else if (tab === "shop") showComputer();
  else if (tab === "work") showJobs();
  else if (tab === "skills") showSkills();
  else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}
function boot() {
  const requiredIds = ["game-dialog","dialog-content","toast","date-label","clock-label","money-value",
    "age-value","job-value","pc-value","needs-grid","job-content","shop-content","event-log"];
  const missing = requiredIds.filter(id => !$(id));
  if (missing.length) throw new Error("Не найдены элементы интерфейса: " + missing.join(", "));

  state = loadGame() || createInitialState();
  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : event.target?.parentElement;
    if (!target) return;
    const actionButton = target.closest("[data-action]");
    const navButton = target.closest(".nav-item");
    const searchButton = target.closest("[data-search-vacancies]");
    const hireButton = target.closest("[data-hire]");
    const buyButton = target.closest("[data-buy]");
    const componentButton = target.closest("[data-component]");
    const filterButton = target.closest("[data-part-filter]");
    const assembleButton = target.closest("[data-assemble]");
    const studyButton = target.closest("[data-study]");
    const acceptOrderButton = target.closest("[data-accept-order]");
    const completeOrderButton = target.closest("[data-complete-order]");
    const copySaveButton = target.closest("[data-copy-save]");
    const importSaveButton = target.closest("[data-import-save]");
    if (actionButton) applyAction(actionButton.dataset.action);
    else if (navButton) handleNavigation(navButton.dataset.tab, navButton);
    else if (searchButton && applyAction("search")) showJobs();
    else if (hireButton) handleHire(hireButton.dataset.hire);
    else if (buyButton && !buyButton.disabled) handleBuy(buyButton.dataset.buy);
    else if (componentButton && !componentButton.disabled) handleComponent(componentButton.dataset.component);
    else if (filterButton) { selectedPartType = filterButton.dataset.partFilter; showComputer(); }
    else if (assembleButton) handleAssemble();
    else if (studyButton) handleStudy(studyButton.dataset.study,studyButton.dataset.mode);
    else if (acceptOrderButton) handleAcceptOrder(acceptOrderButton.dataset.acceptOrder);
    else if (completeOrderButton) handleCompleteOrder();
    else if (copySaveButton) copySaveCode();
    else if (importSaveButton) handleImportSave();
    else if (target.closest("#save-transfer-button")) showSaveTransfer();
    else if (target.closest("#job-button")) showJobs();
    else if (target.closest("#shop-button")) showComputer();
  });

  render();
  const status = $("app-status");
  if (status) {
    status.textContent = "Игра запущена";
    status.classList.remove("visible", "error");
  }
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js", { updateViaCache: "none" }).then(registration => registration.update()).catch(error => {
        console.warn("Service Worker не зарегистрирован:", error);
      });
    });
  }
}
try {
  boot();
} catch (error) {
  showFatalError(error);
}
