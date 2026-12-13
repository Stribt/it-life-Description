// Исторический каталог. Дата появления и характеристики относятся к конкретным моделям/платформам.
export const JOBS = [
  {id:"shop-helper",title:"Помощник в компьютерном магазине",company:"Магазин «Электроника»",salary:2600000,skill:0,from:1990},
  {id:"pc-technician",title:"Младший мастер по ремонту ПК",company:"Сервисная мастерская",salary:4200000,skill:2,from:1990},
  {id:"operator",title:"Оператор вычислительного центра",company:"Городской вычислительный центр",salary:5600000,skill:4,from:1990},
  {id:"sysadmin",title:"Системный администратор",company:"Небольшая организация",salary:8500000,skill:7,from:1993},
  {id:"web-developer",title:"Веб-разработчик",company:"Интернет-студия",salary:12500000,skill:9,from:1998},
  {id:"it-engineer",title:"IT-инженер",company:"Технологическая компания",salary:18500000,skill:12,from:2005},
  {id:"devops",title:"DevOps-инженер",company:"Облачная инфраструктура",salary:28000000,skill:16,from:2015}
];

// Цена — игровая модель экономики в копейках, не историческая котировка.
export const COMPUTERS = [
  {id:"xt-286",name:"IBM PC/AT-совместимый 286",year:1990,price:420000,cpu:"Intel 80286-12",cpuMHz:"12 МГц",socket:"Socket 2",ram:"1 MB",ramType:"30-pin SIMM",gpu:"VGA 256 KB",storage:"HDD 40 MB",bus:"ISA",os:"MS-DOS 4.01",note:"Типичная AT-система начала 1990-х."},
  {id:"386sx",name:"Компьютер на 386SX",year:1990,price:495000,cpu:"Intel 80386SX-16",cpuMHz:"16 МГц",socket:"386 PGA",ram:"2 MB",ramType:"30-pin SIMM",gpu:"VGA 512 KB",storage:"HDD 80 MB",bus:"ISA",os:"MS-DOS 5.0",note:"Упрощённая 16-битная внешняя шина."},
  {id:"386dx",name:"Компьютер на 386DX",year:1990,price:610000,cpu:"Intel 80386DX-25",cpuMHz:"25 МГц",socket:"386 PGA",ram:"4 MB",ramType:"30-pin SIMM",gpu:"VGA 512 KB",storage:"HDD 120 MB",bus:"ISA",os:"MS-DOS 5.0",note:"Полноценная 32-битная система."},
  {id:"486dx2",name:"Компьютер на 486DX2",year:1992,price:950000,cpu:"Intel 80486DX2-66",cpuMHz:"66 МГц",socket:"Socket 3",ram:"8 MB",ramType:"30-pin SIMM",gpu:"VLB VGA 1 MB",storage:"HDD 250 MB",bus:"VLB / ISA",os:"MS-DOS 6.0",note:"486DX2 с удвоением внутренней частоты."},
  {id:"pentium",name:"Pentium 75",year:1994,price:1450000,cpu:"Intel Pentium 75",cpuMHz:"75 МГц",socket:"Socket 5",ram:"8 MB",ramType:"72-pin SIMM",gpu:"PCI SVGA 1 MB",storage:"HDD 540 MB",bus:"PCI / ISA",os:"Windows 95",note:"Первое поколение Pentium."},
  {id:"pentium-mm",name:"Pentium MMX 200",year:1997,price:2350000,cpu:"Intel Pentium MMX 200",cpuMHz:"200 МГц",socket:"Socket 7",ram:"32 MB",ramType:"72-pin EDO SIMM",gpu:"S3 Virge PCI 4 MB",storage:"HDD 2.1 GB",bus:"PCI / ISA",os:"Windows 95 OSR2",note:"MMX-инструкции и EDO-память."},
  {id:"pentium2",name:"Pentium II 350",year:1998,price:3900000,cpu:"Intel Pentium II 350",cpuMHz:"350 МГц",socket:"Slot 1",ram:"64 MB",ramType:"SDRAM PC100",gpu:"RIVA TNT AGP 16 MB",storage:"HDD 6.4 GB",bus:"AGP / PCI",os:"Windows 98",note:"Процессор в корпусе SECC."},
  {id:"pentium3",name:"Pentium III 800",year:2000,price:5200000,cpu:"Intel Pentium III Coppermine",cpuMHz:"800 МГц",socket:"Socket 370",ram:"128 MB",ramType:"SDRAM PC133",gpu:"GeForce2 MX AGP 32 MB",storage:"HDD 20 GB",bus:"AGP 4x / PCI",os:"Windows 2000",note:"Coppermine с интегрированным кэшем L2."},
  {id:"pentium4",name:"Pentium 4 2.4 GHz",year:2002,price:6900000,cpu:"Intel Pentium 4 Northwood",cpuMHz:"2.4 ГГц",socket:"Socket 478",ram:"512 MB",ramType:"DDR-333",gpu:"GeForce4 Ti 4200 AGP",storage:"HDD 80 GB",bus:"AGP 4x / PCI",os:"Windows XP",note:"Платформа NetBurst и DDR."},
  {id:"core2",name:"Core 2 Duo E6600",year:2006,price:9500000,cpu:"Intel Core 2 Duo E6600",cpuMHz:"2.4 ГГц",socket:"LGA775",ram:"2 GB",ramType:"DDR2-667",gpu:"GeForce 7600 GT PCIe",storage:"HDD 250 GB SATA",bus:"PCIe x16",os:"Windows XP / Vista",note:"Двухъядерный процессор Core."},
  {id:"i5-2500",name:"Core i5-2500",year:2011,price:14500000,cpu:"Intel Core i5-2500",cpuMHz:"3.3–3.7 ГГц",socket:"LGA1155",ram:"8 GB",ramType:"DDR3-1333",gpu:"GeForce GTX 560",storage:"HDD 1 TB SATA",bus:"PCIe 2.0",os:"Windows 7",note:"Sandy Bridge, графика встроена в CPU."},
  {id:"ryzen-1600",name:"Ryzen 5 1600",year:2017,price:22500000,cpu:"AMD Ryzen 5 1600",cpuMHz:"3.2–3.6 ГГц",socket:"AM4",ram:"16 GB",ramType:"DDR4-2666",gpu:"Radeon RX 580 8 GB",storage:"SSD  SATA 480 GB",bus:"PCIe 3.0",os:"Windows 10",note:"6 ядер / 12 потоков, первое поколение Ryzen."},
  {id:"ryzen-5600",name:"Ryzen 5 5600",year:2022,price:36500000,cpu:"AMD Ryzen 5 5600",cpuMHz:"3.5–4.4 ГГц",socket:"AM4",ram:"32 GB",ramType:"DDR4-3200",gpu:"GeForce RTX 3060 12 GB",storage:"NVMe SSD 1 TB",bus:"PCIe 4.0",os:"Windows 11",note:"Zen 3, 6 ядер / 12 потоков."},
  {id:"core-ultra",name:"Core Ultra 7 / RTX 5070",year:2025,price:89500000,cpu:"Intel Core Ultra 7 265K",cpuMHz:"до 5.5 ГГц",socket:"LGA1851",ram:"32 GB",ramType:"DDR5-6400",gpu:"GeForce RTX 5070 12 GB",storage:"NVMe SSD 2 TB",bus:"PCIe 5.0",os:"Windows 11",note:"Современная высокопроизводительная система."}
];
