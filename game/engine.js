// THERMAL engine — an engineless glider. Energy is only altitude + speed;
// thermals (invisible rising air over sun-warmed rock) are the only engine.
"use strict";
const THERMALS=[{x:-260,z:900,r:170,lift:4.6},{x:320,z:2100,r:190,lift:5.4},{x:-80,z:3400,r:210,lift:6.2},{x:420,z:4700,r:180,lift:5.0}];
const RINGS=[{x:0,z:700,y:300},{x:-260,z:1500,y:380},{x:320,z:2700,y:460},{x:-80,z:4000,y:520},{x:180,z:5300,y:360}];
const RUNWAY={x:0,z:6200,w:90,len:700};
function newGame(){return{screen:"title",t:0,x:0,y:420,z:0,heading:0,speed:26,pitch:0,bank:0,vario:0,
 score:0,ringsHit:[],msg:"Find the rising air. The lake runway is 6.2 km north.",msgT:6,landed:false,crashed:false,stall:false};}
function step(g,dt,input){
 if(g.screen!=="play")return;
 g.t+=dt;g.msgT=Math.max(0,g.msgT-dt);
 const turn=(input.left?-1:0)+(input.right?1:0)+(input.mouseX||0);
 g.bank+= ((turn*0.85)-g.bank)*Math.min(1,dt*4);
 g.heading+=g.bank*dt*0.55;
 const pitchIn=(input.up?1:0)-(input.down?1:0)-(input.mouseY||0);
 g.pitch+=((pitchIn*0.42)-g.pitch)*Math.min(1,dt*3);
 // energy exchange: dive gains speed, climb bleeds it; drag always nibbles
 g.speed+=(-g.pitch*22-(g.speed-24)*0.16-(input.brake?14:0))*dt;
 g.speed=Math.max(9,Math.min(58,g.speed));
 g.stall=g.speed<15;
 let lift=-1.15-Math.abs(g.bank)*0.9-(g.stall?4.5:0); // sink + turn cost + stall drop
 let inThermal=null;
 for(const th of THERMALS){const dx=g.x-th.x,dz=g.z-th.z;const d=Math.hypot(dx,dz);
  if(d<th.r){const core=1-d/th.r;lift+=th.lift*(0.35+core);inThermal=th;}}
 g.vario=lift+g.pitch*g.speed*0.55;
 g.y+=g.vario*dt;
 g.x+=Math.sin(g.heading)*g.speed*dt;
 g.z+=Math.cos(g.heading)*g.speed*dt;
 if(inThermal&&g.msgT<=0){g.msg="THERMAL! Birds circle here for a reason — bank to stay in the golden core.";g.msgT=3;}
 if(!inThermal&&g.y<150&&g.msgT<=0&&g.z<RUNWAY.z-900){g.msg="Low! Dive for speed or find gold — altitude is your only fuel.";g.msgT=3;}
 g.score=Math.max(g.score,Math.floor(g.z/10)+g.ringsHit.length*250);
 RINGS.forEach((r,i)=>{if(g.ringsHit.includes(i))return;
  if(Math.abs(g.z-r.z)<28&&Math.abs(g.x-r.x)<85&&Math.abs(g.y-r.y)<85){
   g.ringsHit.push(i);g.score+=250;g.msg="Ring "+(i+1)+" threaded! +250 — the next gate glows ahead.";g.msgT=3.5;}});
 const onRunway=Math.abs(g.x-RUNWAY.x)<RUNWAY.w&&g.z>RUNWAY.z-RUNWAY.len/2&&g.z<RUNWAY.z+RUNWAY.len/2;
 if(g.y<=6){
   if(onRunway&&g.speed<34&&Math.abs(g.bank)<0.35){g.screen="win";g.landed=true;
     g.score+=Math.max(0,600-Math.floor(g.t)*2)+(g.ringsHit.length===RINGS.length?500:0);}
   else{g.screen="loss";g.crashed=true;g.msg=onRunway?"Too fast / too banked — a glider lands slow and level.":"That was not the runway. The lake shore is unforgiving.";}
   g.y=6;
 }
 if(g.z>RUNWAY.z+900){g.screen="loss";g.msg="You overshot the lake with no engine to come back.";}
}
if(typeof module!=="undefined")module.exports={newGame,step,THERMALS,RINGS,RUNWAY};
