export const EDUCATION_TOPICS=[
{id:"dos",name:"MS-DOS",group:"Операционные системы",from:1981,description:"Командная строка, файлы и пакетные файлы.",hours:{read:2,practice:3,project:6}},
{id:"windows",name:"Windows",group:"Операционные системы",from:1985,description:"Настройка системы и устранение неполадок.",hours:{read:2,practice:3,project:6}},
{id:"linux",name:"Linux — основы",group:"Операционные системы",from:1991,description:"Файловая система, процессы, пользователи и права.",hours:{read:2,practice:3,project:8}},
{id:"debian",name:"Debian",group:"Дистрибутивы Linux",from:1993,description:"Установка, пакеты и службы Debian.",hours:{read:2,practice:4,project:8}},
{id:"redhat",name:"Red Hat Linux",group:"Дистрибутивы Linux",from:1994,description:"Установка и сопровождение Red Hat.",hours:{read:2,practice:4,project:8}},
{id:"arch",name:"Arch Linux",group:"Дистрибутивы Linux",from:2002,description:"Ручная установка и настройка системы.",hours:{read:2,practice:4,project:8}},
{id:"ubuntu",name:"Ubuntu",group:"Дистрибутивы Linux",from:2004,description:"Рабочая станция, сервер, пакеты и службы.",hours:{read:2,practice:4,project:8}},
{id:"basic",name:"BASIC",group:"Программирование",from:1964,description:"Переменные, условия, циклы и программы.",hours:{read:2,practice:3,project:6}},
{id:"pascal",name:"Pascal",group:"Программирование",from:1970,description:"Алгоритмы, процедуры и типы данных.",hours:{read:2,practice:3,project:8}},
{id:"c",name:"C",group:"Программирование",from:1972,description:"Указатели, память и системное программирование.",hours:{read:2,practice:4,project:10}},
{id:"cpp",name:"C++",group:"Программирование",from:1985,description:"Классы, объекты и шаблоны.",hours:{read:2,practice:4,project:10}},
{id:"python",name:"Python",group:"Программирование",from:1991,description:"Синтаксис, структуры данных и автоматизация.",hours:{read:2,practice:3,project:8}},
{id:"java",name:"Java",group:"Программирование",from:1995,description:"ООП, виртуальная машина и приложения.",hours:{read:2,practice:4,project:10}},
{id:"javascript",name:"JavaScript",group:"Программирование",from:1995,description:"Язык браузера и интерактивные интерфейсы.",hours:{read:2,practice:3,project:8}},
{id:"php",name:"PHP",group:"Программирование",from:1995,description:"Серверная веб-разработка.",hours:{read:2,practice:3,project:8}},
{id:"sql",name:"SQL",group:"Базы данных",from:1974,description:"Запросы, таблицы и связи.",hours:{read:2,practice:3,project:8}},
{id:"tcpip",name:"TCP/IP",group:"Сети",from:1983,description:"Адресация, маршрутизация и диагностика.",hours:{read:2,practice:4,project:8}},
{id:"bash",name:"Bash",group:"Автоматизация",from:1989,description:"Команды, конвейеры и shell-скрипты.",hours:{read:2,practice:3,project:8}},
{id:"powershell",name:"PowerShell",group:"Автоматизация",from:2006,description:"Командная оболочка и автоматизация Windows.",hours:{read:2,practice:3,project:8}}
];
export const educationTopicById=id=>EDUCATION_TOPICS.find(x=>x.id===id);
export const educationLevel=xp=>Math.min(5,Math.floor(Math.max(0,xp)/100));
export const educationLevelName=level=>["Нет знаний","Начальный","Базовый","Средний","Продвинутый","Эксперт"][Math.max(0,Math.min(5,level))];
