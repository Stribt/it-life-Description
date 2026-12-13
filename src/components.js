// Исторические платформы для сборки ПК. Цены указаны в игровых копейках.
// Совместимость задаётся явно: сокет, тип памяти, шина, интерфейс накопителя и форм-фактор.
const platforms = [
  {id:"286",year:1990,label:"AT 286",socket:"PGA68",ramType:"30-pin SIMM",gpuBus:"ISA",storageBus:"IDE",form:"AT",power:"AT",watts:150,
   board:["Плата AT 286",90000],cpu:["Intel 80286-12",80000,"12 МГц",12],ram:["30-pin SIMM 1 MB",40000,"1 MB"],gpu:["VGA ISA 256 KB",70000,"ISA",256],disk:["IDE HDD 40 MB",60000,"IDE",40],psu:["Блок питания AT 150 W",40000,150,"AT"],case:["Корпус AT Desktop",40000,"AT"]},
  {id:"386",year:1990,label:"386DX",socket:"PGA132",ramType:"30-pin SIMM",gpuBus:"ISA",storageBus:"IDE",form:"AT",power:"AT",watts:180,
   board:["Плата 386DX",105000],cpu:["Intel 80386DX-25",95000,"25 МГц",25],ram:["30-pin SIMM 2 MB",55000,"2 MB"],gpu:["VGA ISA 512 KB",80000,"ISA",512],disk:["IDE HDD 80 MB",75000,"IDE",80],psu:["Блок питания AT 180 W",45000,180,"AT"],case:["Корпус AT Tower",50000,"AT"]},
  {id:"486",year:1992,label:"486DX2",socket:"Socket 3",ramType:"30-pin SIMM",gpuBus:"VLB",storageBus:"IDE",form:"AT",power:"AT",watts:200,
   board:["Плата Socket 3 VLB",140000],cpu:["Intel 80486DX2-66",130000,"66 МГц",66],ram:["30-pin SIMM 8 MB",90000,"8 MB"],gpu:["VLB VGA 1 MB",110000,"VLB",1],disk:["IDE HDD 250 MB",100000,"IDE",250],psu:["Блок питания AT 200 W",55000,200,"AT"],case:["Корпус AT Mini Tower",55000,"AT"]},
  {id:"p5",year:1994,label:"Pentium",socket:"Socket 5",ramType:"72-pin SIMM",gpuBus:"PCI",storageBus:"IDE",form:"ATX-legacy",power:"AT",watts:230,
   board:["Плата Socket 5 PCI",190000],cpu:["Intel Pentium 75",170000,"75 МГц",75],ram:["72-pin SIMM 8 MB",110000,"8 MB"],gpu:["PCI SVGA 1 MB",130000,"PCI",1],disk:["IDE HDD 540 MB",120000,"IDE",540],psu:["Блок питания AT 230 W",65000,230,"AT"],case:["Корпус AT Mid Tower",65000,"ATX-legacy"]},
  {id:"s7",year:1997,label:"Socket 7 MMX",socket:"Socket 7",ramType:"72-pin EDO SIMM",gpuBus:"PCI",storageBus:"IDE",form:"ATX",power:"ATX",watts:250,
   board:["Плата Super Socket 7",240000],cpu:["Intel Pentium MMX 200",220000,"200 МГц",200],ram:["EDO SIMM 32 MB",150000,"32 MB"],gpu:["S3 Virge PCI 4 MB",180000,"PCI",4],disk:["IDE HDD 2.1 GB",160000,"2.1 GB",2100],psu:["Блок питания ATX 250 W",80000,250,"ATX"],case:["Корпус ATX Mini Tower",80000,"ATX"]},
  {id:"slot1",year:1998,label:"Pentium II",socket:"Slot 1",ramType:"SDRAM PC100",gpuBus:"AGP",storageBus:"IDE",form:"ATX",power:"ATX",watts:300,
   board:["Плата Slot 1 / AGP",320000],cpu:["Intel Pentium II 350",330000,"350 МГц",350],ram:["SDRAM PC100 64 MB",220000,"64 MB"],gpu:["RIVA TNT AGP 16 MB",260000,"AGP",16],disk:["IDE HDD 6.4 GB",230000,"6.4 GB",6400],psu:["Блок питания ATX 300 W",100000,300,"ATX"],case:["Корпус ATX Mid Tower",100000,"ATX"]},
  {id:"370",year:2000,label:"Pentium III",socket:"Socket 370",ramType:"SDRAM PC133",gpuBus:"AGP",storageBus:"IDE",form:"ATX",power:"ATX",watts:300,
   board:["Плата Socket 370",360000],cpu:["Intel Pentium III 800",390000,"800 МГц",800],ram:["SDRAM PC133 128 MB",260000,"128 MB"],gpu:["GeForce2 MX AGP 32 MB",320000,"AGP",32],disk:["IDE HDD 20 GB",280000,"20 GB",20000],psu:["Блок питания ATX 300 W",110000,300,"ATX"],case:["Корпус ATX Mid Tower",110000,"ATX"]},
  {id:"478",year:2002,label:"Pentium 4",socket:"Socket 478",ramType:"DDR-333",gpuBus:"AGP",storageBus:"IDE",form:"ATX",power:"ATX12V",watts:350,
   board:["Плата Socket 478 DDR",420000],cpu:["Intel Pentium 4 2.4 GHz",470000,"2.4 ГГц",2400],ram:["DDR-333 512 MB",320000,"512 MB"],gpu:["GeForce4 Ti 4200 AGP",410000,"AGP",64],disk:["IDE HDD 80 GB",350000,"80 GB",80000],psu:["Блок питания ATX12V 350 W",140000,350,"ATX12V"],case:["Корпус ATX Mid Tower",120000,"ATX"]},
  {id:"775",year:2006,label:"Core 2 Duo",socket:"LGA775",ramType:"DDR2",gpuBus:"PCIe",storageBus:"SATA",form:"ATX",power:"ATX12V",watts:400,
   board:["Плата LGA775 DDR2 PCIe",550000],cpu:["Intel Core 2 Duo E6600",620000,"2.4 ГГц",2400],ram:["DDR2-667 2 GB",420000,"2 GB"],gpu:["GeForce 7600 GT PCIe",520000,"PCIe",256],disk:["SATA HDD 250 GB",440000,"250 GB",250000],psu:["Блок питания ATX12V 400 W",170000,400,"ATX12V"],case:["Корпус ATX Mid Tower",150000,"ATX"]},
  {id:"1155",year:2011,label:"Sandy Bridge",socket:"LGA1155",ramType:"DDR3",gpuBus:"PCIe",storageBus:"SATA",form:"ATX",power:"ATX12V",watts:450,
   board:["Плата LGA1155 DDR3",700000],cpu:["Intel Core i5-2500",850000,"3.3–3.7 ГГц",3700],ram:["DDR3-1333 8 GB",550000,"8 GB"],gpu:["GeForce GTX 560 PCIe",780000,"PCIe",1024],disk:["SATA HDD 1 TB",600000,"1 TB",1000000],psu:["Блок питания ATX12V 450 W",220000,450,"ATX12V"],case:["Корпус ATX Mid Tower",180000,"ATX"]},
  {id:"am4",year:2017,label:"Ryzen AM4",socket:"AM4",ramType:"DDR4",gpuBus:"PCIe",storageBus:"SATA",form:"ATX",power:"ATX12V",watts:550,
   board:["Плата AM4 B350",950000],cpu:["AMD Ryzen 5 1600",1250000,"3.2–3.6 ГГц",3600],ram:["DDR4-2666 16 GB",850000,"16 GB"],gpu:["Radeon RX 580 8 GB",1450000,"PCIe",8192],disk:["SATA SSD 480 GB",800000,"480 GB",480000],psu:["Блок питания 550 W 80+",420000,550,"ATX12V"],case:["Корпус ATX airflow",300000,"ATX"]},
  {id:"am4-zen3",year:2022,label:"Ryzen 5000",socket:"AM4",ramType:"DDR4",gpuBus:"PCIe",storageBus:"NVMe",form:"ATX",power:"ATX12V",watts:650,
   board:["Плата AM4 B550",1250000],cpu:["AMD Ryzen 5 5600",1650000,"3.5–4.4 ГГц",4400],ram:["DDR4-3200 32 GB",1250000,"32 GB"],gpu:["GeForce RTX 3060 12 GB",2450000,"PCIe",12288],disk:["NVMe SSD 1 TB",1100000,"1 TB",1000000],psu:["Блок питания 650 W 80+",600000,650,"ATX12V"],case:["Корпус ATX airflow",380000,"ATX"]},
  {id:"1851",year:2025,label:"Core Ultra",socket:"LGA1851",ramType:"DDR5",gpuBus:"PCIe",storageBus:"NVMe",form:"ATX",power:"ATX12V",watts:750,
   board:["Плата LGA1851 Z890 DDR5",2600000],cpu:["Intel Core Ultra 7 265K",3200000,"до 5.5 ГГц",5500],ram:["DDR5-6400 32 GB",1800000,"32 GB"],gpu:["GeForce RTX 5070 12 GB",5200000,"PCIe",12288],disk:["NVMe SSD 2 TB",1700000,"2 TB",2000000],psu:["Блок питания 750 W 80+",950000,750,"ATX12V"],case:["Корпус ATX airflow",500000,"ATX"]}
];

const defs = [
  ["motherboard","Материнская плата","board",p=>({socket:p.socket,ramType:p.ramType,expansionBus:p.gpuBus,storageBus:p.storageBus,formFactor:p.form,powerStandard:p.power})],
  ["cpu","Процессор","cpu",p=>({socket:p.socket,clock:p.cpu[2],performance:p.cpu[3]})],
  ["ram","Оперативная память","ram",p=>({ramType:p.ramType,capacity:p.ram[2]})],
  ["gpu","Видеокарта","gpu",p=>({bus:p.gpuBus,vram:p.gpu[3],powerRequired:p.watts>=500?170:p.watts>=400?120:p.watts>=350?75:p.watts>=300?45:p.watts>=250?30:p.watts>=200?20:10})],
  ["storage","Накопитель","disk",p=>({interface:p.storageBus,capacity:p.disk[3]})],
  ["psu","Блок питания","psu",p=>({wattage:p.watts,powerStandard:p.power})],
  ["case","Корпус","case",p=>({formFactor:p.form})]
];

export const COMPONENT_TYPES = defs.map(([id,label])=>({id,label}));
export const COMPONENTS = defs.flatMap(([type,label,key,extra]) => platforms.map(p => {
  const values = p[key];
  return {id:type+"-"+p.id,type,label,name:values[0],price:values[1],year:p.year,platform:p.id,...extra(p)};
}));
export const PC_PLATFORMS = platforms.map(p=>({id:p.id,year:p.year,label:p.label}));
export const componentById = id => COMPONENTS.find(item=>item.id===id) || null;
