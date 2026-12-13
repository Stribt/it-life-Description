import { JOBS, COMPUTERS } from "./catalog.js";

export const GAME_VERSION = 3;
export const SAVE_KEY = "it-life-save-v1";

export function createInitialState() {
  return {
    version: GAME_VERSION,
    time: { year: 1990, month: 1, day: 1, hour: 8, minute: 0 },
    player: {
      name: "Молодой специалист",
      birthDate: { year: 1972, month: 1, day: 1 },
      age: 18,
      money: 500000,
      health: 100,
      energy: 100,
      hunger: 100,
      mood: 100,
      stress: 0,
      skill: 0,
      jobId: null,
      computerId: null,
      experienceDays: 0,
      hasSearched: false,
      publicComputerVisits: 0
    },
    log: ["1 января 1990 — новая жизнь начинается."]
  };
}

const clamp = (value, min = 0, max = 100) => Math.max(min, Math.min(max, value));
const clone = value => JSON.parse(JSON.stringify(value));

export function getAge(time, birthDate) {
  let age = time.year - birthDate.year;
  if (time.month < birthDate.month || (time.month === birthDate.month && time.day < birthDate.day)) age--;
  return Math.max(0, age);
}

export function advanceTime(time, minutes) {
  if (!Number.isFinite(minutes) || minutes < 0) throw new RangeError("Время можно увеличивать только на положительное число минут.");
  const date = new Date(Date.UTC(time.year, time.month - 1, time.day, time.hour, time.minute + minutes));
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
    hour: date.getUTCHours(),
    minute: date.getUTCMinutes()
  };
}

export function formatMoney(kopecks) {
  const rubles = Math.floor(Math.max(0, Number(kopecks) || 0) / 100);
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 0 }).format(rubles) + " ₽";
}

function appendLog(state, message) {
  state.log.unshift(message);
  state.log = state.log.slice(0, 12);
}

const ACTIONS = {
  rest: { minutes: 60, message: "Ты немного отдохнул.", shortMessage: "Энергия восстановлена." },
  sleep: { minutes: 480, message: "Ты хорошо выспался.", shortMessage: "После сна стало легче." },
  eat: { minutes: 30, cost: 12000, message: "Ты перекусил и восстановил силы.", shortMessage: "Ты поел." },
  study: { minutes: 120, message: "Ты занимался и повысил знания в IT.", shortMessage: "Навык IT повышен." },
  search: { minutes: 60, message: "Ты изучил объявления и нашёл подходящие вакансии.", shortMessage: "Вакансии обновлены." },
  work: { minutes: 480, message: "Рабочая смена завершена.", shortMessage: "Зарплата начислена." }
};

function fail(message) {
  return { ok: false, message, state: null };
}

export function performAction(currentState, action) {
  const rule = ACTIONS[action];
  if (!rule) return fail("Неизвестное действие.");
  if (!currentState?.player || !currentState?.time) return fail("Сохранение повреждено. Начни новую игру.");

  const p = currentState.player;
  if (p.health <= 0) return fail("Состояние здоровья критическое. Восстановись.");
  if (action === "eat" && p.money < rule.cost) return fail("Недостаточно денег на еду.");
  if (action === "study" && p.energy < 15) return fail("Слишком мало энергии. Сначала отдохни.");
  if (action === "work" && !p.jobId) return fail("Сначала найди работу.");
  if (action === "work" && p.energy < 25) return fail("Ты слишком устал для рабочей смены.");

  const job = JOBS.find(item => item.id === p.jobId);
  if (action === "work" && (!job || currentState.time.year < job.from)) return fail("Эта работа пока недоступна в твою эпоху.");

  const usesPublicComputer = action === "study" && p.skill >= 2 && !p.computerId;
  const studyCost = usesPublicComputer ? 5000 : 0;
  if (action === "study" && usesPublicComputer && p.money < studyCost) {
    return fail("Для занятий в общественном компьютерном классе нужно 50 ₽.");
  }

  const next = clone(currentState);
  const player = next.player;
  const previousDate = Date.UTC(next.time.year, next.time.month - 1, next.time.day);
  next.time = advanceTime(next.time, rule.minutes);
  const currentDate = Date.UTC(next.time.year, next.time.month - 1, next.time.day);
  const elapsedDays = Math.floor((currentDate - previousDate) / 86400000);
  player.experienceDays += elapsedDays;
  player.age = getAge(next.time, player.birthDate);

  const hours = rule.minutes / 60;
  player.hunger = clamp(player.hunger - Math.ceil(hours) * 2);
  player.mood = clamp(player.mood - Math.ceil(hours) * 0.4);
  player.energy = clamp(player.energy - Math.ceil(hours) * 1.5);
  player.stress = clamp(player.stress + Math.ceil(hours) * 0.5);

  if (action === "rest") {
    player.energy = clamp(player.energy + 30);
    player.stress = clamp(player.stress - 12);
  }
  if (action === "sleep") {
    player.energy = 100;
    player.stress = clamp(player.stress - 25);
    if (player.hunger > 10) player.health = clamp(player.health + 3);
  }
  if (action === "eat") {
    player.money -= rule.cost;
    player.hunger = 100;
    player.mood = clamp(player.mood + 5);
  }
  if (action === "study") {
    player.money -= studyCost;
    player.skill += 1;
    player.mood = clamp(player.mood + 2);
    if (usesPublicComputer) {
      player.publicComputerVisits += 1;
      appendLog(next, "Ты позанимался в общественном компьютерном классе (50 ₽).");
    }
  }
  if (action === "search") {
    player.mood = clamp(player.mood + 1);
    player.hasSearched = true;
  }
  if (action === "work") {
    const performance = player.energy < 40 || player.hunger < 25 ? 0.7 : 1;
    const pay = Math.round(job.salary * performance);
    player.money += pay;
    player.stress = clamp(player.stress + 8);
    appendLog(next, "За смену получено " + formatMoney(pay) + ".");
  }

  if (player.hunger === 0) {
    player.health = clamp(player.health - 8);
    player.mood = clamp(player.mood - 10);
  }
  if (player.energy === 0) {
    player.health = clamp(player.health - 5);
    player.stress = clamp(player.stress + 10);
  }
  if (player.stress >= 90) player.mood = clamp(player.mood - 8);

  if (next.time.year > currentState.time.year) {
    appendLog(next, "Наступил " + next.time.year + " год. Тебе " + player.age + " лет.");
    const milestones = {
      1991: "В мире выходит Linux — начинается новая глава истории операционных систем.",
      1993: "Появляется процессор Intel Pentium.",
      1995: "Выходит Windows 95 — компьютеры становятся ближе массовому пользователю.",
      1998: "Стартует эпоха Google и нового интернета.",
      2001: "Выходит Windows XP.",
      2007: "Начинается эпоха современных смартфонов.",
      2010: "Облачные сервисы становятся важной частью IT.",
      2015: "Активно развивается контейнеризация и DevOps.",
      2020: "Удалённая работа становится привычной для миллионов специалистов.",
      2022: "Генеративный ИИ выходит в массовое использование.",
      2025: "Новые поколения ускорителей и локального ИИ меняют рабочие процессы."
    };
    if (milestones[next.time.year]) appendLog(next, milestones[next.time.year]);
  }

  return { ok: true, state: next, message: rule.message, shortMessage: rule.shortMessage };
}

export function hireJob(currentState, jobId) {
  const job = JOBS.find(item => item.id === jobId);
  if (!job) return fail("Вакансия не найдена.");
  if (!currentState.player.hasSearched) return fail("Сначала нужно поискать вакансии.");
  if (currentState.time.year < job.from) return fail("Эта профессия ещё не появилась в выбранной эпохе.");
  if (currentState.player.skill < job.skill) return fail("Пока недостаточно навыков для этой должности.");
  const next = clone(currentState);
  next.player.jobId = job.id;
  appendLog(next, "Ты устроился: " + job.title + ".");
  return { ok: true, state: next, message: "Ты устроился: " + job.title + "." };
}

export function purchaseComputer(currentState, computerId) {
  const computer = COMPUTERS.find(item => item.id === computerId);
  if (!computer) return fail("Компьютер не найден.");
  if (currentState.player.computerId) return fail("У тебя уже есть компьютер. Система апгрейдов появится в следующем этапе.");
  if (currentState.time.year < computer.year) return fail("Эта модель ещё не появилась в выбранном году.");
  if (currentState.player.money < computer.price) return fail("Недостаточно денег для покупки.");
  const next = clone(currentState);
  next.player.money -= computer.price;
  next.player.computerId = computer.id;
  appendLog(next, "Куплен компьютер: " + computer.name + ".");
  return { ok: true, state: next, message: "Покупка совершена: " + computer.name + "." };
}
