import { JOBS } from "./catalog.js";

export function createInitialState() {
  return {
    version: 1,
    time: { year: 1990, month: 1, day: 1, hour: 8, minute: 0 },
    player: {
      name: "Молодой специалист", age: 18, money: 500000,
      health: 100, energy: 100, hunger: 100, mood: 100, stress: 0,
      skill: 0, jobId: null, computerId: null, experienceDays: 0
    },
    log: ["1 января 1990 — новая жизнь начинается."]
  };
}
const clamp = (n,min=0,max=100) => Math.max(min,Math.min(max,n));
export function advanceTime(time, minutes) {
  const date = new Date(Date.UTC(time.year,time.month-1,time.day,time.hour,time.minute+minutes));
  return {year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate(),hour:date.getUTCHours(),minute:date.getUTCMinutes()};
}
export function formatDate(time) {
  return [time.day,time.month,time.year].join(".");
}
export function formatMoney(kopecks) {
  return new Intl.NumberFormat("ru-RU",{maximumFractionDigits:0}).format(Math.floor(kopecks/100))+" ₽";
}
const ACTIONS = {
  rest: {minutes:60,cost:0,label:"Ты немного отдохнул.",short:"Энергия восстановлена."},
  sleep: {minutes:480,cost:0,label:"Ты хорошо выспался.",short:"После сна стало легче."},
  eat: {minutes:30,cost:12000,label:"Ты перекусил и восстановил силы.",short:"Ты поел."},
  study: {minutes:120,cost:0,label:"Ты два часа изучал основы компьютерной техники.",short:"Навык IT повышен."},
  search: {minutes:60,cost:0,label:"Ты изучил объявления и нашёл подходящие вакансии.",short:"Вакансии обновлены."},
  work: {minutes:480,cost:0,label:"Рабочая смена завершена.",short:"Зарплата начислена."}
};
export function performAction(state, action) {
  const rule = ACTIONS[action];
  if (!rule) return {ok:false,message:"Неизвестное действие."};
  const p = state.player;
  if (p.health <= 0) return {ok:false,message:"Персонажу нужна медицинская помощь."};
  if (action==="eat" && p.money<rule.cost) return {ok:false,message:"Недостаточно денег на еду."};
  if (action==="study" && p.energy<15) return {ok:false,message:"Слишком мало энергии. Сначала отдохни."};
  if (action==="work" && !p.jobId) return {ok:false,message:"Сначала найди работу."};
  if (action==="work" && p.energy<25) return {ok:false,message:"Ты слишком устал для рабочей смены."};
  if (action==="study" && !p.computerId && p.skill>=2) return {ok:false,message:"Для дальнейшего обучения нужен компьютер."};

  const next = structuredClone(state);
  const player = next.player;
  next.time = advanceTime(next.time,rule.minutes);
  const elapsedDays = Math.floor((Date.UTC(next.time.year,next.time.month-1,next.time.day)-Date.UTC(state.time.year,state.time.month-1,state.time.day))/86400000);
  player.experienceDays += elapsedDays;
  player.hunger = clamp(player.hunger - Math.ceil(rule.minutes/60)*2);
  player.mood = clamp(player.mood - Math.ceil(rule.minutes/60)*0.4);
  player.energy = clamp(player.energy - Math.ceil(rule.minutes/60)*1.5);
  player.stress = clamp(player.stress + Math.ceil(rule.minutes/60)*0.5);

  if (action==="rest") { player.energy=clamp(player.energy+30); player.stress=clamp(player.stress-12); }
  if (action==="sleep") { player.energy=100; player.stress=clamp(player.stress-25); player.health=clamp(player.health+(player.hunger>10?3:0)); }
  if (action==="eat") { player.money-=rule.cost; player.hunger=100; player.mood=clamp(player.mood+5); }
  if (action==="study") { player.skill+=1; player.mood=clamp(player.mood+2); }
  if (action==="search") { player.mood=clamp(player.mood+1); }
  if (action==="work") {
    const job=JOBS.find(x=>x.id===player.jobId);
    const performance = player.energy<40 || player.hunger<25 ? 0.7 : 1;
    const pay = Math.round(job.salary*performance);
    player.money += pay;
    player.stress=clamp(player.stress+8);
    player.experienceDays += 1;
    next.log.unshift("За смену получено "+formatMoney(pay)+".");
  }
  if (player.hunger===0) { player.health=clamp(player.health-8); player.mood=clamp(player.mood-10); }
  if (player.energy===0) { player.health=clamp(player.health-5); player.stress=clamp(player.stress+10); }
  if (player.stress>=90) player.mood=clamp(player.mood-8);
  if (next.time.month===1 && next.time.day===1 && next.time.year>state.time.year) {
    player.age += next.time.year-state.time.year;
    next.log.unshift("Наступил "+next.time.year+" год. Тебе "+player.age+" лет.");
  }
  return {ok:true,state:next,message:rule.label,shortMessage:rule.short};
}