import { JOBS } from "./catalog.js";

export function createInitialState() {
  return {
    version: 2,
    time: { year: 1990, month: 1, day: 1, hour: 8, minute: 0 },
    player: {
      name: "Молодой специалист", age: 18, money: 500000,
      health: 100, energy: 100, hunger: 100, mood: 100, stress: 0,
      skill: 0, jobId: null, computerId: null, experienceDays: 0,
      hasSearched: false, publicComputerVisits: 0
    },
    log: ["1 января 1990 — новая жизнь начинается."]
  };
}
const clamp = (n,min=0,max=100) => Math.max(min,Math.min(max,n));
export function advanceTime(time, minutes) {
  const date = new Date(Date.UTC(time.year,time.month-1,time.day,time.hour,time.minute+minutes));
  return {year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate(),hour:date.getUTCHours(),minute:date.getUTCMinutes()};
}
export function formatMoney(kopecks) {
  return new Intl.NumberFormat("ru-RU",{maximumFractionDigits:0}).format(Math.floor(kopecks/100))+" ₽";
}
const ACTIONS = {
  rest: {minutes:60,label:"Ты немного отдохнул.",short:"Энергия восстановлена."},
  sleep: {minutes:480,label:"Ты хорошо выспался.",short:"После сна стало легче."},
  eat: {minutes:30,cost:12000,label:"Ты перекусил и восстановил силы.",short:"Ты поел."},
  study: {minutes:120,label:"Ты занимался и повысил знания в IT.",short:"Навык IT повышен."},
  search: {minutes:60,label:"Ты изучил объявления и нашёл подходящие вакансии.",short:"Вакансии обновлены."},
  work: {minutes:480,label:"Рабочая смена завершена.",short:"Зарплата начислена."}
};
function addLog(state,message) { state.log.unshift(message); state.log=state.log.slice(0,12); }
export function performAction(state, action) {
  const rule=ACTIONS[action];
  if(!rule) return {ok:false,message:"Неизвестное действие."};
  const p=state.player;
  if(p.health<=0) return {ok:false,message:"Состояние здоровья критическое. Отдохни и восстановись."};
  if(action==="eat"&&p.money<rule.cost) return {ok:false,message:"Недостаточно денег на еду."};
  if(action==="study"&&p.energy<15) return {ok:false,message:"Слишком мало энергии. Сначала отдохни."};
  if(action==="work"&&!p.jobId) return {ok:false,message:"Сначала найди работу."};
  if(action==="work"&&p.energy<25) return {ok:false,message:"Ты слишком устал для рабочей смены."};
  const job=JOBS.find(x=>x.id===p.jobId);
  if(action==="work"&&(!job||state.time.year<job.from)) return {ok:false,message:"Эта работа пока недоступна в твою эпоху."};
  const publicStudy=action==="study"&&p.skill>=2&&!p.computerId;
  const studyCost=publicStudy?5000:0;
  if(action==="study"&&publicStudy&&p.money<studyCost) return {ok:false,message:"Для занятий в общественном компьютерном классе нужно 50 ₽."};

  const next=structuredClone(state);
  const player=next.player;
  next.time=advanceTime(next.time,rule.minutes);
  const elapsedDays=Math.floor((Date.UTC(next.time.year,next.time.month-1,next.time.day)-Date.UTC(state.time.year,state.time.month-1,state.time.day))/86400000);
  player.experienceDays+=elapsedDays;
  player.hunger=clamp(player.hunger-Math.ceil(rule.minutes/60)*2);
  player.mood=clamp(player.mood-Math.ceil(rule.minutes/60)*0.4);
  player.energy=clamp(player.energy-Math.ceil(rule.minutes/60)*1.5);
  player.stress=clamp(player.stress+Math.ceil(rule.minutes/60)*0.5);

  if(action==="rest"){player.energy=clamp(player.energy+30);player.stress=clamp(player.stress-12);}
  if(action==="sleep"){player.energy=100;player.stress=clamp(player.stress-25);player.health=clamp(player.health+(player.hunger>10?3:0));}
  if(action==="eat"){player.money-=rule.cost;player.hunger=100;player.mood=clamp(player.mood+5);}
  if(action==="study"){
    player.money-=studyCost;
    player.skill+=1;
    player.mood=clamp(player.mood+2);
    if(publicStudy){player.publicComputerVisits++;addLog(next,"Ты позанимался в общественном компьютерном классе (50 ₽).");}
    if(player.skill===2&&!player.computerId)addLog(next,"Для следующего уровня можно пользоваться общественным компьютерным классом или купить свой ПК.");
  }
  if(action==="search"){player.mood=clamp(player.mood+1);player.hasSearched=true;}
  if(action==="work"){
    const performance=player.energy<40||player.hunger<25?0.7:1;
    const pay=Math.round(job.salary*performance);
    player.money+=pay;
    player.stress=clamp(player.stress+8);
    addLog(next,"За смену получено "+formatMoney(pay)+".");
  }
  if(player.hunger===0){player.health=clamp(player.health-8);player.mood=clamp(player.mood-10);}
  if(player.energy===0){player.health=clamp(player.health-5);player.stress=clamp(player.stress+10);}
  if(player.stress>=90)player.mood=clamp(player.mood-8);
  if(next.time.year>state.time.year){
    player.age+=next.time.year-state.time.year;
    addLog(next,"Наступил "+next.time.year+" год. Тебе "+player.age+" лет.");
    const milestones={1991:"В мире выходит Linux — начинается новая глава истории операционных систем.",1993:"Появляется процессор Intel Pentium.",1995:"Выходит Windows 95 — компьютеры становятся ближе массовому пользователю.",1998:"Стартует эпоха Google и нового интернета.",2001:"Выходит Windows XP.",2007:"Начинается эпоха современных смартфонов.",2010:"Облачные сервисы становятся важной частью IT.",2015:"Активно развивается контейнеризация и DevOps.",2020:"Удалённая работа становится привычной для миллионов специалистов.",2022:"Генеративный ИИ выходит в массовое использование.",2025:"Новые поколения ускорителей и локального ИИ меняют рабочие процессы."};
    if(milestones[next.time.year])addLog(next,milestones[next.time.year]);
  }
  return {ok:true,state:next,message:rule.label,shortMessage:rule.short};
}
