import test from "node:test";
import assert from "node:assert/strict";
import {createInitialState,advanceTime,formatMoney,performAction,hireJob,purchaseComputer,getAge,purchaseComponent,installComponent,getBuildStatus,assembleComputer,hasComputer} from "../src/engine.js";
import {COMPONENTS} from "../src/components.js";
import {studyTopic,getFreelanceOffers,acceptFreelanceOrder,completeFreelanceOrder} from "../src/engine.js";

test("new game starts in 1990 with 5000 rubles and empty PC build",()=>{const s=createInitialState();assert.equal(s.player.money,500000);assert.equal(s.player.age,18);assert.equal(s.player.inventory.length,0);});
test("time advances only after action and source state stays immutable",()=>{const s=createInitialState();const r=performAction(s,"rest");assert.equal(r.state.time.hour,9);assert.equal(s.time.hour,8);});
test("calendar handles leap day and year boundary",()=>{assert.deepEqual(advanceTime({year:2000,month:2,day:28,hour:23,minute:30},60),{year:2000,month:2,day:29,hour:0,minute:30});});
test("money is formatted from kopecks",()=>{assert.equal(formatMoney(12000),"120 ₽");});
test("failed action does not mutate state",()=>{const s=createInitialState();const before=JSON.stringify(s);assert.equal(performAction(s,"work").ok,false);assert.equal(JSON.stringify(s),before);});
test("hiring requires search, skill and correct era",()=>{let s=createInitialState();assert.equal(hireJob(s,"shop-helper").ok,false);s=performAction(s,"search").state;assert.equal(hireJob(s,"shop-helper").ok,true);assert.equal(hireJob(s,"sysadmin").ok,false);});
test("prebuilt computer purchase validates year and money",()=>{const s=createInitialState();assert.equal(purchaseComputer(s,"486dx2").ok,false);assert.equal(purchaseComputer(s,"xt-286").state.player.money,80000);});
test("component catalog has complete slots and unique ids",()=>{assert.equal(new Set(COMPONENTS.map(p=>p.id)).size,COMPONENTS.length);for(const type of ["motherboard","cpu","ram","gpu","storage","psu","case"])assert.ok(COMPONENTS.some(p=>p.type===type));});
test("starting 286 parts can be purchased and assembled",()=>{let s=createInitialState();const ids=["motherboard-286","cpu-286","ram-286","gpu-286","storage-286","psu-286","case-286"];for(const id of ids){const bought=purchaseComponent(s,id);assert.equal(bought.ok,true,id);s=bought.state;s=installComponent(s,id).state;}const status=getBuildStatus(s.player);assert.equal(status.complete,true);assert.equal(status.compatible,true);const built=assembleComputer(s);assert.equal(built.ok,true);assert.equal(hasComputer(built.state.player),true);});
test("incompatible CPU socket prevents assembly",()=>{let s=createInitialState();for(const id of ["motherboard-286","cpu-386","ram-286","gpu-286","storage-286","psu-286","case-286"]){s=purchaseComponent(s,id).state;s=installComponent(s,id).state;}assert.equal(getBuildStatus(s.player).compatible,false);assert.equal(assembleComputer(s).ok,false);});
test("a component from the future cannot be purchased",()=>{assert.equal(purchaseComponent(createInitialState(),"cpu-1851").ok,false);});
test("age changes on birthday",()=>{assert.equal(getAge({year:1991,month:1,day:1},{year:1972,month:12,day:31}),18);assert.equal(getAge({year:1991,month:12,day:31},{year:1972,month:12,day:31}),19);});

test("self-study advances time, consumes energy and adds topic knowledge",()=>{const s=createInitialState();const r=studyTopic(s,"dos","read");assert.equal(r.ok,true);assert.equal(r.state.time.hour,10);assert.equal(r.state.player.educationSkills.dos,12);assert.ok(r.state.player.energy<s.player.energy);});
test("future technologies are unavailable for study",()=>{assert.equal(studyTopic(createInitialState(),"ubuntu","read").ok,false);});
test("freelance board filters orders by historical year and knowledge",()=>{const s=createInitialState();const offers=getFreelanceOffers(s);assert.ok(offers.some(x=>x.id==="dos-help"));assert.ok(!offers.some(x=>x.id==="linux-admin"));});
test("freelance orders require acceptance and pay after completion",()=>{let s=createInitialState();assert.equal(completeFreelanceOrder(s).ok,false);const accepted=acceptFreelanceOrder(s,"dos-help");assert.equal(accepted.ok,true);s=accepted.state;const result=completeFreelanceOrder(s);assert.equal(result.ok,true);assert.equal(result.state.player.money>500000,true);assert.equal(result.state.player.freelanceCompleted,1);assert.equal(result.state.player.activeOrder,null);});
test("freelance order payout changes with player skill and reputation",()=>{const s=createInitialState();const base=getFreelanceOffers(s).find(x=>x.id==="dos-help").pay;s.player.skill=10;s.player.freelanceReputation=20;const improved=getFreelanceOffers(s).find(x=>x.id==="dos-help").pay;assert.ok(improved>base);});
