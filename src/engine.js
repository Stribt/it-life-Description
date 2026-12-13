import { JOBS, COMPUTERS } from "./catalog.js";
import { COMPONENTS, COMPONENT_TYPES, componentById } from "./components.js";
import { educationTopicById, educationLevel } from "./education.js";

export const GAME_VERSION = 6;
export const SAVE_KEY = "it-life-save-v1";

export function createInitialState() {
  return {
    version: GAME_VERSION,
    time: { year: 1990, month: 1, day: 1, hour: 8, minute: 0 },
    player: {
      name: "Молодой специалист",
      birthDate: { year: 1972, month: 1, day: 1 },
      age: 18, money: 500000, health: 100, energy: 100, hunger: 100,
      mood: 100, stress: 0, skill: 0, jobId: null, computerId: null,
      experienceDays: 0, hasSearched: false, publicComputerVisits: 0,
      educationSkills: {}, studyHours: 0, portfolio: [], freelanceReputation: 0, freelanceCompleted: 0, activeOrder: null,
      inventory: [], pcBuild: { motherboard:null,cpu:null,ram:null,gpu:null,storage:null,psu:null,case:null },
      pcCondition: 100
    },
    log: ["1 января 1990 — новая жизнь начинается."]
  };
}

const clamp = (value,min=0,max=100)=>Math.max(min,Math.min(max,value));
const clone = value=>JSON.parse(JSON.stringify(value));
const fail = message=>({ok:false,message,state:null});

export function getAge(time,birthDate) {
  let age=time.year-birthDate.year;
  if(time.month<birthDate.month||(time.month===birthDate.month&&time.day<birthDate.day)) age--;
  return Math.max(0,age);
}
export function advanceTime(time,minutes) {
  if(!Number.isFinite(minutes)||minutes<0) throw new RangeError("Время можно увеличивать только на положительное число минут.");
  const date=new Date(Date.UTC(time.year,time.month-1,time.day,time.hour,time.minute+minutes));
  return {year:date.getUTCFullYear(),month:date.getUTCMonth()+1,day:date.getUTCDate(),hour:date.getUTCHours(),minute:date.getUTCMinutes()};
}
export function formatMoney(kopecks) {
  return new Intl.NumberFormat("ru-RU",{maximumFractionDigits:0}).format(Math.floor(Math.max(0,Number(kopecks)||0)/100))+" ₽";
}
function appendLog(state,message) { state.log.unshift(message);state.log=state.log.slice(0,12); }

const ACTIONS={
  rest:{minutes:60,message:"Ты немного отдохнул.",shortMessage:"Энергия восстановлена."},
  sleep:{minutes:480,message:"Ты хорошо выспался.",shortMessage:"После сна стало легче."},
  eat:{minutes:30,cost:12000,message:"Ты перекусил и восстановил силы.",shortMessage:"Ты поел."},
  study:{minutes:120,message:"Ты занимался и повысил знания в IT.",shortMessage:"Навык IT повышен."},
  search:{minutes:60,message:"Ты изучил объявления и нашёл подходящие вакансии.",shortMessage:"Вакансии обновлены."},
  work:{minutes:480,message:"Рабочая смена завершена.",shortMessage:"Зарплата начислена."}
};

export function performAction(currentState,action) {
  const rule=ACTIONS[action];
  if(!rule)return fail("Неизвестное действие.");
  if(!currentState?.player||!currentState?.time)return fail("Сохранение повреждено. Начни новую игру.");
  const p=currentState.player;
  if(p.health<=0)return fail("Состояние здоровья критическое. Восстановись.");
  if(action==="eat"&&p.money<rule.cost)return fail("Недостаточно денег на еду.");
  if(action==="study"&&p.energy<15)return fail("Слишком мало энергии. Сначала отдохни.");
  if(action==="work"&&!p.jobId)return fail("Сначала найди работу.");
  if(action==="work"&&p.energy<25)return fail("Ты слишком устал для рабочей смены.");
  const job=JOBS.find(item=>item.id===p.jobId);
  if(action==="work"&&(!job||currentState.time.year<job.from))return fail("Эта работа пока недоступна в твою эпоху.");
  const usesPublicComputer=action==="study"&&p.skill>=2&&!hasComputer(p);
  const studyCost=usesPublicComputer?5000:0;
  if(action==="study"&&usesPublicComputer&&p.money<studyCost)return fail("Для занятий в общественном компьютерном классе нужно 50 ₽.");

  const next=clone(currentState),player=next.player;
  const previousDate=Date.UTC(next.time.year,next.time.month-1,next.time.day);
  next.time=advanceTime(next.time,rule.minutes);
  const currentDate=Date.UTC(next.time.year,next.time.month-1,next.time.day);
  player.experienceDays+=Math.floor((currentDate-previousDate)/86400000);
  player.age=getAge(next.time,player.birthDate);
  const hours=rule.minutes/60;
  player.hunger=clamp(player.hunger-Math.ceil(hours)*2);
  player.mood=clamp(player.mood-Math.ceil(hours)*.4);
  player.energy=clamp(player.energy-Math.ceil(hours)*1.5);
  player.stress=clamp(player.stress+Math.ceil(hours)*.5);
  if(action==="rest"){player.energy=clamp(player.energy+30);player.stress=clamp(player.stress-12);}
  if(action==="sleep"){player.energy=100;player.stress=clamp(player.stress-25);if(player.hunger>10)player.health=clamp(player.health+3);}
  if(action==="eat"){player.money-=rule.cost;player.hunger=100;player.mood=clamp(player.mood+5);}
  if(action==="study"){player.money-=studyCost;player.skill++;player.mood=clamp(player.mood+2);if(usesPublicComputer){player.publicComputerVisits++;appendLog(next,"Ты позанимался в общественном компьютерном классе (50 ₽).");}}
  if(action==="search"){player.mood=clamp(player.mood+1);player.hasSearched=true;}
  if(action==="work"){
    const performance=player.energy<40||player.hunger<25?.7:1;
    const pay=Math.round(job.salary*performance);
    player.money+=pay;player.stress=clamp(player.stress+8);
    appendLog(next,"За смену получено "+formatMoney(pay)+".");
  }
  if(player.hunger===0){player.health=clamp(player.health-8);player.mood=clamp(player.mood-10);}
  if(player.energy===0){player.health=clamp(player.health-5);player.stress=clamp(player.stress+10);}
  if(player.stress>=90)player.mood=clamp(player.mood-8);
  if(next.time.year>currentState.time.year){
    appendLog(next,"Наступил "+next.time.year+" год. Тебе "+player.age+" лет.");
    const milestones={1991:"В мире выходит Linux.",1993:"Появляется процессор Intel Pentium.",1995:"Выходит Windows 95.",1998:"Стартует эпоха Google и нового интернета.",2001:"Выходит Windows XP.",2007:"Начинается эпоха современных смартфонов.",2010:"Облачные сервисы становятся важной частью IT.",2015:"Активно развивается контейнеризация и DevOps.",2020:"Удалённая работа становится привычной.",2022:"Генеративный ИИ выходит в массовое использование.",2025:"Новое поколение ускорителей меняет рабочие процессы."};
    if(milestones[next.time.year])appendLog(next,milestones[next.time.year]);
  }
  return {ok:true,state:next,message:rule.message,shortMessage:rule.shortMessage};
}


export function studyTopic(currentState,topicId,mode="read") {
  const topic=educationTopicById(topicId);
  if(!topic)return fail("Направление обучения не найдено.");
  if(currentState.time.year<topic.from)return fail("Эта технология ещё не появилась в выбранной эпохе.");
  if(!["read","practice","project"].includes(mode))return fail("Неизвестный формат обучения.");
  const p=currentState.player,level=educationLevel(p.educationSkills?.[topicId]||0);
  if(mode==="project"&&level<1)return fail("Сначала изучи основы и выполни практические упражнения.");
  if(!hasComputer(p)&&mode!=="read"&&p.money<5000)return fail("Для практики нужен компьютерный класс за 50 ₽.");
  if(p.energy<12)return fail("Слишком мало энергии. Отдохни перед занятиями.");
  const hours=topic.hours[mode],next=clone(currentState),player=next.player;
  const previousDate=Date.UTC(next.time.year,next.time.month-1,next.time.day);
  next.time=advanceTime(next.time,hours*60);
  const currentDate=Date.UTC(next.time.year,next.time.month-1,next.time.day);
  player.experienceDays+=Math.floor((currentDate-previousDate)/86400000);
  player.age=getAge(next.time,player.birthDate);
  player.hunger=clamp(player.hunger-hours*2);player.energy=clamp(player.energy-hours*1.5);
  player.mood=clamp(player.mood+(mode==="project"?3:1));player.stress=clamp(player.stress+hours*.35);
  if(player.hunger===0)player.health=clamp(player.health-4);
  if(!hasComputer(player)&&mode!=="read"){player.money-=5000;player.publicComputerVisits=(player.publicComputerVisits||0)+1;}
  const points=mode==="read"?12:mode==="practice"?22:35;
  player.educationSkills=player.educationSkills||{};player.educationSkills[topicId]=(player.educationSkills[topicId]||0)+points;
  player.studyHours=(player.studyHours||0)+hours;
  if(mode==="project"){player.portfolio=player.portfolio||[];player.portfolio.push({topicId,title:topic.name+" — учебный проект",year:next.time.year});}
  const label=mode==="read"?"Прочитана документация: ":mode==="practice"?"Выполнена практика: ":"Завершён учебный проект: ";
  appendLog(next,label+topic.name+" (+"+points+" XP).");
  return {ok:true,state:next,message:label+topic.name+".",shortMessage:hours+" ч · "+topic.name+" · уровень "+educationLevel(player.educationSkills[topicId])};
}

export function hireJob(currentState,jobId) {
  const job=JOBS.find(item=>item.id===jobId);
  if(!job)return fail("Вакансия не найдена.");
  if(!currentState.player.hasSearched)return fail("Сначала нужно поискать вакансии.");
  if(currentState.time.year<job.from)return fail("Эта профессия ещё не появилась в выбранной эпохе.");
  if(currentState.player.skill<job.skill)return fail("Пока недостаточно навыков для этой должности.");
  const next=clone(currentState);next.player.jobId=job.id;appendLog(next,"Ты устроился: "+job.title+".");
  return {ok:true,state:next,message:"Ты устроился: "+job.title+"."};
}
export function purchaseComputer(currentState,computerId) {
  const computer=COMPUTERS.find(item=>item.id===computerId);
  if(!computer)return fail("Компьютер не найден.");
  if(hasComputer(currentState.player))return fail("У тебя уже есть компьютер. Собери новый из комплектующих.");
  if(currentState.time.year<computer.year)return fail("Эта модель ещё не появилась в выбранном году.");
  if(currentState.player.money<computer.price)return fail("Недостаточно денег для покупки.");
  const next=clone(currentState);next.player.money-=computer.price;next.player.computerId=computer.id;
  appendLog(next,"Куплен компьютер: "+computer.name+".");
  return {ok:true,state:next,message:"Покупка совершена: "+computer.name+"."};
}
export function hasComputer(player) {
  const status=getBuildStatus(player);
  return Boolean(player.computerId||(status.complete&&status.compatible));
}

export function getBuildStatus(player) {
  const build=player.pcBuild||{};
  const missing=COMPONENT_TYPES.filter(type=>!build[type.id]).map(type=>type.label);
  if(missing.length)return {complete:false,compatible:false,missing,issues:["Не установлены: "+missing.join(", ")]};
  const parts=Object.fromEntries(Object.entries(build).map(([slot,id])=>[slot,componentById(id)]));
  const issues=[];
  if(!parts.motherboard||!parts.cpu||parts.motherboard.socket!==parts.cpu.socket)issues.push("Сокет процессора не совпадает с материнской платой.");
  if(!parts.motherboard||!parts.ram||parts.motherboard.ramType!==parts.ram.ramType)issues.push("Тип оперативной памяти не поддерживается платой.");
  if(!parts.motherboard||!parts.gpu||parts.motherboard.expansionBus!==parts.gpu.bus)issues.push("Интерфейс видеокарты не подходит к плате.");
  if(!parts.motherboard||!parts.storage||parts.motherboard.storageBus!==parts.storage.interface)issues.push("Интерфейс накопителя не поддерживается платой.");
  if(!parts.motherboard||!parts.psu||parts.motherboard.powerStandard!==parts.psu.powerStandard)issues.push("Стандарт питания не подходит к плате.");
  if(!parts.motherboard||!parts.case||parts.motherboard.formFactor!==parts.case.formFactor)issues.push("Форм-фактор корпуса не подходит к плате.");
  if(parts.psu&&parts.psu.wattage<(parts.gpu?.powerRequired||0)+100)issues.push("Мощности блока питания недостаточно для этой видеокарты.");
  const era=Math.max(...Object.values(parts).filter(Boolean).map(part=>part.year));
  if(era>0&&era>9999)issues.push("Некорректная дата комплектующего.");
  return {complete:true,compatible:issues.length===0,missing:[],issues,parts};
}
export function purchaseComponent(currentState,componentId) {
  const part=componentById(componentId);
  if(!part)return fail("Комплектующее не найдено.");
  if(currentState.time.year<part.year)return fail("Это комплектующее ещё не появилось в выбранном году.");
  if(currentState.player.inventory.includes(part.id))return fail("Это комплектующее уже есть в инвентаре.");
  if(currentState.player.money<part.price)return fail("Недостаточно денег для покупки.");
  const next=clone(currentState);next.player.money-=part.price;next.player.inventory.push(part.id);
  appendLog(next,"Куплено: "+part.name+".");
  return {ok:true,state:next,message:"Куплено: "+part.name+"."};
}
export function installComponent(currentState,componentId) {
  const part=componentById(componentId);
  if(!part)return fail("Комплектующее не найдено.");
  if(!currentState.player.inventory.includes(part.id))return fail("Сначала купи это комплектующее.");
  if(currentState.time.year<part.year)return fail("Комплектующее пока не соответствует эпохе.");
  const next=clone(currentState),build=next.player.pcBuild;
  const previous=build[part.type];
  if(previous)next.player.inventory.push(previous);
  build[part.type]=part.id;
  next.player.inventory=next.player.inventory.filter((id,index,array)=>id!==part.id||array.indexOf(id)===index);
  const status=getBuildStatus(next.player);
  appendLog(next,"Установлено: "+part.name+".");
  return {ok:true,state:next,message:status.complete&&!status.compatible?"Установлено, но сборка несовместима.": "Установлено: "+part.name+"."};
}
export function assembleComputer(currentState) {
  const status=getBuildStatus(currentState.player);
  if(!status.complete)return fail("Для сборки нужны все 7 типов комплектующих.");
  if(!status.compatible)return fail(status.issues.join(" "));
  const next=clone(currentState);
  const parts=status.parts;
  const performance=parts.cpu.performance+(parts.ram.capacity.match(/[0-9.]+/)?.[0]*2||0)+(parts.gpu.vram||0)*.05;
  next.player.computerId=null;
  next.player.pcCondition=100;
  next.player.pcBuildScore=Math.round(performance);
  appendLog(next,"Компьютер собран и успешно прошёл проверку совместимости.");
  return {ok:true,state:next,message:"Компьютер собран! Все комплектующие совместимы."};
}
export function repairComputer(currentState) {
  if(!hasComputer(currentState.player))return fail("Сначала собери или купи компьютер.");
  if((currentState.player.pcCondition??100)>=100)return fail("Компьютер не нуждается в ремонте.");
  const cost=10000;
  if(currentState.player.money<cost)return fail("Для ремонта нужно 100 ₽.");
  const next=clone(currentState);next.player.money-=cost;next.player.pcCondition=100;
  appendLog(next,"Компьютер отремонтирован за 100 ₽.");
  return {ok:true,state:next,message:"Компьютер снова исправен."};
}


const FREELANCE_TASKS = [
  {id:"dos-help",title:"Помочь настроить DOS-компьютер",topic:"dos",from:1990,level:0,hours:3,basePay:12000,description:"Настройка файлов, CONFIG.SYS и AUTOEXEC.BAT."},
  {id:"pc-setup",title:"Установить и настроить Windows",topic:"windows",from:1990,level:0,hours:4,basePay:18000,description:"Установка системы и базовых программ."},
  {id:"pc-repair",title:"Диагностика неисправности ПК",topic:"dos",from:1990,level:1,hours:5,basePay:26000,description:"Найти причину сбоя и восстановить работу."},
  {id:"network-setup",title:"Настроить локальную сеть",topic:"tcpip",from:1993,level:1,hours:8,basePay:65000,description:"Адресация, общий доступ и проверка соединения."},
  {id:"linux-admin",title:"Настроить Linux-сервер",topic:"linux",from:1994,level:2,hours:12,basePay:110000,description:"Пользователи, службы, SSH и журналы."},
  {id:"web-page",title:"Сделать простую веб-страницу",topic:"javascript",from:1995,level:1,hours:8,basePay:85000,description:"HTML и JavaScript для небольшой страницы."},
  {id:"automation",title:"Написать скрипт автоматизации",topic:"bash",from:1995,level:2,hours:10,basePay:140000,description:"Автоматизировать повторяющуюся задачу."},
  {id:"database",title:"Создать базу данных и запросы",topic:"sql",from:1996,level:2,hours:12,basePay:180000,description:"Таблицы, связи и SQL-запросы."},
  {id:"python-script",title:"Написать программу на Python",topic:"python",from:1991,level:2,hours:12,basePay:220000,description:"Небольшая прикладная программа или утилита."}
];
const eraPayFactor = year => year<1995?1:year<2000?1.7:year<2005?2.5:year<2010?3.5:year<2015?4.8:year<2020?6.5:year<2025?8:9.5;

export function getFreelanceOffers(state) {
  const p=state.player;
  return FREELANCE_TASKS.filter(task=>state.time.year>=task.from &&
    (p.educationSkills?.[task.topic]||0)>=(task.level===0?12:task.level*100))
    .map(task=>{
      const level=Math.floor((p.educationSkills?.[task.topic]||0)/100);
      const skillBonus=Math.min(1.5,Math.max(0,p.skill)*0.025);
      const reputationBonus=Math.min(0.5,Math.max(0,p.freelanceReputation||0)*0.01);
      const pay=Math.round(task.basePay*eraPayFactor(state.time.year)*(1+Math.max(0,level-task.level)*0.12+skillBonus+reputationBonus));
      return {...task,pay};
    });
}
export function acceptFreelanceOrder(currentState,orderId) {
  if(currentState.player.activeOrder)return fail("Сначала заверши или отмени текущий заказ.");
  const offer=getFreelanceOffers(currentState).find(item=>item.id===orderId);
  if(!offer)return fail("Заказ недоступен: проверь год и необходимые знания.");
  const next=clone(currentState);
  next.player.activeOrder=offer.id;
  appendLog(next,"Принят заказ: "+offer.title+".");
  return {ok:true,state:next,message:"Заказ принят: "+offer.title+"."};
}
export function completeFreelanceOrder(currentState) {
  const p=currentState.player;
  if(!p.activeOrder)return fail("У тебя нет активного заказа.");
  const offer=getFreelanceOffers(currentState).find(item=>item.id===p.activeOrder);
  if(!offer)return fail("Требования заказа больше не выполнены.");
  if(p.energy<Math.min(25,offer.hours*1.5))return fail("Ты слишком устал. Отдохни перед выполнением заказа.");
  const next=clone(currentState),player=next.player;
  const previousDate=Date.UTC(next.time.year,next.time.month-1,next.time.day);
  next.time=advanceTime(next.time,offer.hours*60);
  const currentDate=Date.UTC(next.time.year,next.time.month-1,next.time.day);
  player.experienceDays+=Math.floor((currentDate-previousDate)/86400000);
  player.age=getAge(next.time,player.birthDate);
  player.hunger=clamp(player.hunger-offer.hours*2);
  player.energy=clamp(player.energy-offer.hours*1.5);
  player.stress=clamp(player.stress+offer.hours*.8);
  const quality=player.energy>=35&&player.hunger>=25?1:0.75;
  const pay=Math.round(offer.pay*quality);
  player.money+=pay;
  player.freelanceCompleted=(player.freelanceCompleted||0)+1;
  player.freelanceReputation=clamp((player.freelanceReputation||0)+ (quality===1?3:1),0,100);
  player.educationSkills[offer.topic]=(player.educationSkills[offer.topic]||0)+15;
  player.portfolio=player.portfolio||[];
  player.portfolio.push({topicId:offer.topic,title:offer.title,year:next.time.year,paid:true});
  player.activeOrder=null;
  appendLog(next,"Заказ выполнен: "+offer.title+". Получено "+formatMoney(pay)+".");
  return {ok:true,state:next,message:"Заказ выполнен. Получено "+formatMoney(pay)+".",shortMessage:offer.hours+" ч · репутация +"+(quality===1?3:1)};
}
