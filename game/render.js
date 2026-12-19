// THERMAL renderer — chase view over an alpine lake valley, canvas 2D.
"use strict";
const cv=document.getElementById("cv"),ctx=cv.getContext("2d");
const W=1280,H=720,HORIZON=330;
let g=newGame(),keys={},mouse={x:0,y:0,down:false},soundOn=false,audio=null;
const qs=new URLSearchParams(location.search);
function proj(x,y,z){ // world -> screen, camera behind glider looking along heading
 const dx=x-g.x,dz=z-g.z;const c=Math.cos(-g.heading),s=Math.sin(-g.heading);
 const rx=dx*c-dz*s,rz=dx*s+dz*c; if(rz<8)return null;
 const f=620/rz;return{x:W/2+rx*f,y:HORIZON-(y-g.y)*f-g.pitch*160,f,rz};}
function ridge(base,amp,col,seed,par){ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(0,HORIZON+4);
 for(let x=0;x<=W;x+=32){const n=Math.sin((x+seed+g.x*par)*0.008+seed)*0.6+Math.sin((x+seed)*0.021)*0.4;
  ctx.lineTo(x,base-amp*Math.abs(n));}ctx.lineTo(W,HORIZON+4);ctx.closePath();ctx.fill();}
function drawScene(){
 const sky=ctx.createLinearGradient(0,0,0,HORIZON+80);
 sky.addColorStop(0,"#2e7fc2");sky.addColorStop(.55,"#8fd0ee");sky.addColorStop(1,"#ffe3b3");
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 // sun + clouds
 const sg=ctx.createRadialGradient(1050,110,10,1050,110,190);
 sg.addColorStop(0,"rgba(255,244,190,.95)");sg.addColorStop(1,"rgba(255,244,190,0)");
 ctx.fillStyle=sg;ctx.fillRect(830,0,450,330);
 ctx.fillStyle="#fff7d6";ctx.beginPath();ctx.arc(1050,110,42,0,7);ctx.fill();
 ctx.fillStyle="rgba(255,255,255,.88)";
 for(let i=0;i<9;i++){const cx=((i*271-g.x*0.4-g.t*4)%1500+1500)%1500-110,cy=52+(i*47)%170;
  ctx.beginPath();ctx.ellipse(cx,cy,74,20,0,0,7);ctx.ellipse(cx+46,cy+8,52,16,0,0,7);ctx.fill();}
 ridge(HORIZON,190,"#6d93b8",130,0.12); // far snow ridge
 ctx.fillStyle="rgba(255,255,255,.85)";
 for(let x=40;x<W;x+=170){ctx.beginPath();ctx.moveTo(x,HORIZON-150-((x*7)%60));ctx.lineTo(x+34,HORIZON-96-((x*7)%60));ctx.lineTo(x-34,HORIZON-96-((x*7)%60));ctx.fill();}
 ridge(HORIZON,120,"#3f7d5c",420,0.3);   // pine foothills
 // valley floor: perspective meadow + lake + river
 const floor=ctx.createLinearGradient(0,HORIZON,0,H);
 floor.addColorStop(0,"#7fb069");floor.addColorStop(.5,"#4e9a51");floor.addColorStop(1,"#2d6a4f");
 ctx.fillStyle=floor;ctx.fillRect(0,HORIZON,W,H-HORIZON);
 ctx.strokeStyle="rgba(255,255,255,.20)";ctx.lineWidth=2;
 for(let i=-8;i<=8;i++){ctx.beginPath();ctx.moveTo(W/2+i*36,HORIZON);ctx.lineTo(W/2+i*260,H);ctx.stroke();}
 for(let i=0;i<9;i++){const y=HORIZON+Math.pow(i/8,1.8)*(H-HORIZON);
  ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
 // lake strip + runway ahead
 const lakeL=proj(-420,0,6500),lakeR=proj(420,0,6500);
 if(lakeL&&lakeR){ctx.fillStyle="#2a9d8f";ctx.beginPath();
  ctx.moveTo(lakeL.x,lakeL.y);ctx.lineTo(lakeR.x,lakeR.y);ctx.lineTo(W,H);ctx.lineTo(0,H);ctx.closePath();
  ctx.globalAlpha=.55;ctx.fill();ctx.globalAlpha=1;}
 const rw1=proj(RUNWAY.x-RUNWAY.w,0,RUNWAY.z-RUNWAY.len/2),rw2=proj(RUNWAY.x+RUNWAY.w,0,RUNWAY.z-RUNWAY.len/2),
       rw3=proj(RUNWAY.x+RUNWAY.w,0,RUNWAY.z+RUNWAY.len/2),rw4=proj(RUNWAY.x-RUNWAY.w,0,RUNWAY.z+RUNWAY.len/2);
 if(rw1&&rw2&&rw3&&rw4){ctx.fillStyle="#334155";ctx.beginPath();
  ctx.moveTo(rw1.x,rw1.y);ctx.lineTo(rw2.x,rw2.y);ctx.lineTo(rw3.x,rw3.y);ctx.lineTo(rw4.x,rw4.y);ctx.closePath();ctx.fill();
  ctx.strokeStyle="#fff";ctx.lineWidth=Math.max(2,rw1.f*3);ctx.setLineDash([18,14]);
  ctx.beginPath();ctx.moveTo((rw1.x+rw2.x)/2,(rw1.y+rw2.y)/2);ctx.lineTo((rw3.x+rw4.x)/2,(rw3.y+rw4.y)/2);ctx.stroke();ctx.setLineDash([]);
  ctx.fillStyle="#ffd166";ctx.font="bold 15px system-ui";ctx.textAlign="center";
  ctx.fillText("▼ LAKE RUNWAY",(rw1.x+rw2.x)/2,rw1.y-12);}
 // pine trees (deterministic scatter)
 for(let i=0;i<70;i++){const tx=((i*397)%1600)-800,tz=((i*613)%6500)+120;
  const p=proj(tx,0,tz);if(!p||p.rz>2600)continue;const s=Math.min(46,p.f*26);
  ctx.fillStyle="#14532d";ctx.beginPath();ctx.moveTo(p.x,p.y-s);ctx.lineTo(p.x+s*.42,p.y);ctx.lineTo(p.x-s*.42,p.y);ctx.fill();}
 // thermals: shimmering spiral columns + circling birds
 for(const th of THERMALS){const p=proj(th.x,0,th.z);if(!p)continue;
  const wdt=Math.max(16,th.r*p.f);
  const grd=ctx.createLinearGradient(p.x-wdt,0,p.x+wdt,0);
  grd.addColorStop(0,"rgba(255,209,102,0)");grd.addColorStop(.5,"rgba(255,209,102,.34)");grd.addColorStop(1,"rgba(255,209,102,0)");
  ctx.fillStyle=grd;ctx.fillRect(p.x-wdt,p.y-330*p.f*3,wdt*2,330*p.f*3);
  ctx.strokeStyle="rgba(255,180,60,.85)";ctx.lineWidth=3;
  for(let k=0;k<3;k++){ctx.beginPath();
   for(let a=0;a<=20;a++){const ang=a/20*Math.PI*4+g.t*2+k*2.1;
    const xx=p.x+Math.cos(ang)*wdt*.55,yy=p.y-a*13*p.f*3;
    a?ctx.lineTo(xx,yy):ctx.moveTo(xx,yy);}ctx.stroke();}
  ctx.fillStyle="#7c4a12";ctx.font="bold 14px system-ui";ctx.textAlign="center";
  ctx.fillText("♨ THERMAL +"+th.lift.toFixed(1),p.x,p.y-345*p.f*3);
  ctx.strokeStyle="#1f2937";ctx.lineWidth=2;
  for(let b=0;b<3;b++){const ang=g.t*1.4+b*2.1,bx=p.x+Math.cos(ang)*wdt*.6,by=p.y-190*p.f*3+Math.sin(ang)*14;
   ctx.beginPath();ctx.moveTo(bx-9,by);ctx.quadraticCurveTo(bx,by-7,bx+9,by);ctx.stroke();}}
 // rings
 RINGS.forEach((r,i)=>{const p=proj(r.x,r.y,r.z);if(!p||p.rz>3200)return;const rad=Math.min(150,Math.max(10,85*p.f));
  const hit=g.ringsHit.includes(i),next=i===g.ringsHit.length;
  ctx.strokeStyle=hit?"rgba(120,255,170,.5)":next?"#ffcf3f":"rgba(255,255,255,.75)";
  ctx.lineWidth=next?9:6;ctx.beginPath();ctx.arc(p.x,p.y,rad,0,7);ctx.stroke();
  ctx.fillStyle=next?"#ffcf3f":"#fff";ctx.font="bold 16px system-ui";ctx.textAlign="center";
  ctx.fillText(hit?"✓":"RING "+(i+1),p.x,p.y-rad-10);});
}
function drawGlider(){
 const cx=W/2,cy=500+g.pitch*-60;ctx.save();ctx.translate(cx,cy);ctx.rotate(g.bank*0.75);
 ctx.shadowColor="rgba(0,0,0,.35)";ctx.shadowBlur=18;ctx.shadowOffsetY=16;
 // long elegant wings (the glider signature)
 const wg=ctx.createLinearGradient(-430,0,430,0);
 wg.addColorStop(0,"#f8fafc");wg.addColorStop(.5,"#e2e8f0");wg.addColorStop(1,"#f8fafc");
 ctx.fillStyle=wg;ctx.beginPath();
 ctx.moveTo(-435,-46);ctx.quadraticCurveTo(-200,-8,-34,16);ctx.lineTo(34,16);
 ctx.quadraticCurveTo(200,-8,435,-46);ctx.quadraticCurveTo(200,22,0,30);
 ctx.quadraticCurveTo(-200,22,-435,-46);ctx.fill();
 ctx.fillStyle="#e63946"; // wingtips
 ctx.beginPath();ctx.moveTo(-435,-46);ctx.lineTo(-372,-34);ctx.lineTo(-368,-12);ctx.lineTo(-420,-24);ctx.fill();
 ctx.beginPath();ctx.moveTo(435,-46);ctx.lineTo(372,-34);ctx.lineTo(368,-12);ctx.lineTo(420,-24);ctx.fill();
 // fuselage + canopy + pilot
 const fg=ctx.createLinearGradient(0,-70,0,120);fg.addColorStop(0,"#ffffff");fg.addColorStop(1,"#cbd5e1");
 ctx.fillStyle=fg;ctx.beginPath();ctx.ellipse(0,34,44,104,0,0,7);ctx.fill();
 ctx.fillStyle="#0ea5e9";ctx.beginPath();ctx.ellipse(0,-6,30,52,0,0,7);ctx.fill();
 ctx.fillStyle="rgba(255,255,255,.75)";ctx.beginPath();ctx.ellipse(-10,-24,11,26,-.3,0,7);ctx.fill();
 ctx.fillStyle="#f59e0b";ctx.beginPath();ctx.arc(0,2,13,0,7);ctx.fill(); // helmet
 ctx.fillStyle="#e63946";ctx.fillRect(-13,-4,26,7); // visor stripe
 // tail
 ctx.fillStyle="#f1f5f9";ctx.beginPath();ctx.moveTo(-96,118);ctx.lineTo(96,118);ctx.lineTo(58,92);ctx.lineTo(-58,92);ctx.fill();
 ctx.fillStyle="#e63946";ctx.beginPath();ctx.moveTo(0,66);ctx.lineTo(14,120);ctx.lineTo(-14,120);ctx.fill();
 ctx.restore();
 // lit instrument panel (cockpit strip)
 ctx.fillStyle="rgba(10,25,40,.92)";roundRect(390,624,500,82,16);ctx.fill();
 ctx.strokeStyle="#38bdf8";ctx.lineWidth=2;roundRect(390,624,500,82,16);ctx.stroke();
 const gauges=[["ALT",Math.round(g.y)+" m"],["SPD",Math.round(g.speed*3.6)+" km/h"],
  ["VARIO",(g.vario>=0?"+":"")+g.vario.toFixed(1)+" m/s"],["HDG",String(Math.round((g.heading*180/Math.PI+360)%360)).padStart(3,"0")+"°"]];
 gauges.forEach((s,i)=>{const x=452+i*124;
  ctx.fillStyle="#0f2f47";ctx.beginPath();ctx.arc(x,658,30,0,7);ctx.fill();
  ctx.strokeStyle=s[0]==="VARIO"&&g.vario>0?"#4ade80":"#fbbf24";ctx.lineWidth=3;ctx.stroke();
  ctx.fillStyle="#bae6fd";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText(s[0],x,650);
  ctx.fillStyle="#fff";ctx.font="bold 15px system-ui";ctx.fillText(s[1],x,670);});
}
function roundRect(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);
 ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function hud(){
 ctx.fillStyle="rgba(7,25,40,.78)";roundRect(22,20,330,118,14);ctx.fill();
 ctx.fillStyle="#ffd166";ctx.font="bold 15px system-ui";ctx.textAlign="left";
 ctx.fillText("THERMAL — no engine, only air",40,48);
 ctx.fillStyle="#fff";ctx.font="16px system-ui";
 ctx.fillText("ALT "+Math.round(g.y)+" m   SPD "+Math.round(g.speed*3.6)+" km/h",40,76);
 ctx.fillText("HDG "+String(Math.round((g.heading*180/Math.PI+360)%360)).padStart(3,"0")+"°   VARIO "+(g.vario>=0?"+":"")+g.vario.toFixed(1)+" m/s",40,100);
 ctx.fillText("Rings "+g.ringsHit.length+"/5 · Score "+g.score+" · "+Math.max(0,Math.round((RUNWAY.z-g.z)/100)/10)+" km to runway",40,124);
 // minimap
 ctx.fillStyle="rgba(7,25,40,.78)";roundRect(1086,20,172,190,14);ctx.fill();
 ctx.fillStyle="#7fb069";roundRect(1098,32,148,166,10);ctx.fill();
 ctx.fillStyle="#2a9d8f";ctx.fillRect(1098,32,148,26);
 ctx.fillStyle="#334155";ctx.fillRect(1162,34,20,22);
 THERMALS.forEach(th=>{ctx.fillStyle="#ffb703";ctx.beginPath();
  ctx.arc(1172+th.x/9,198-th.z/42,7,0,7);ctx.fill();});
 RINGS.forEach((r,i)=>{ctx.strokeStyle=g.ringsHit.includes(i)?"#4ade80":"#ffcf3f";ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(1172+r.x/9,198-r.z/42,6,0,7);ctx.stroke();});
 ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(1172+g.x/9,198-g.z/42,6,0,7);ctx.fill();
 ctx.fillStyle="#0b2239";ctx.font="bold 11px system-ui";ctx.textAlign="center";ctx.fillText("N ↑ RUNWAY",1172,50);
 if(g.msgT>0){ctx.fillStyle="rgba(7,25,40,.85)";roundRect(290,150,700,44,22);ctx.fill();
  ctx.fillStyle="#ffe9b0";ctx.font="bold 18px system-ui";ctx.textAlign="center";ctx.fillText(g.msg,640,178);}
 if(g.stall&&g.screen==="play"){ctx.fillStyle="#e63946";ctx.font="bold 30px system-ui";
  ctx.textAlign="center";ctx.fillText("⚠ STALL — nose down (↓) to regain speed",640,240);}
}
function overlay(title,lines,cta){
 ctx.fillStyle="rgba(5,20,35,.62)";ctx.fillRect(0,0,W,H);
 ctx.fillStyle="rgba(8,32,52,.94)";roundRect(290,120,700,470,24);ctx.fill();
 ctx.strokeStyle="#ffd166";ctx.lineWidth=3;roundRect(290,120,700,470,24);ctx.stroke();
 ctx.fillStyle="#ffd166";ctx.font="bold 64px Georgia";ctx.textAlign="center";ctx.fillText(title,640,215);
 ctx.fillStyle="#eaf6ff";ctx.font="21px Georgia";
 lines.forEach((l,i)=>ctx.fillText(l,640,272+i*34));
 ctx.fillStyle="#ffcf3f";roundRect(490,500,300,52,26);ctx.fill();
 ctx.fillStyle="#17324a";ctx.font="bold 21px system-ui";ctx.fillText(cta,640,534);}
function frame(){
 drawScene();drawGlider();hud();
 if(g.screen==="title")overlay("THERMAL",["An engineless glider over a lake valley.","Altitude is money, speed is change —","and golden thermals are the only income.","","Thread 5 rings, ride the rising air,","then land slow and level on the lake runway."],"▶  CLICK / ENTER TO FLY");
 if(g.screen==="win")overlay("LANDED! 🛬",["You surfed invisible rivers home.","Rings: "+g.ringsHit.length+"/5 · Time: "+Math.round(g.t)+" s","Final score: "+g.score,"","The valley applauds. The birds nod."],"↻  FLY AGAIN (R)");
 if(g.screen==="loss")overlay("DOWN IN THE VALLEY",[g.msg,"Rings: "+g.ringsHit.length+"/5 · Score: "+g.score,"","Tip: dive for speed, circle in gold to climb."],"↻  TRY AGAIN (R)");
}
function beep(f,d){if(!soundOn)return;try{audio=audio||new(window.AudioContext||window.webkitAudioContext)();
 const o=audio.createOscillator(),gn=audio.createGain();o.frequency.value=f;o.type="sine";
 gn.gain.setValueAtTime(.12,audio.currentTime);gn.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);
 o.connect(gn).connect(audio.destination);o.start();o.stop(audio.currentTime+d);}catch(e){}}
let last=performance.now();
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;
 const before=g.ringsHit.length;
 step(g,dt,{left:keys.ArrowLeft||keys.a,right:keys.ArrowRight||keys.d,up:keys.ArrowUp||keys.w,
  down:keys.ArrowDown||keys.s,brake:keys[" "],mouseX:mouse.down?mouse.x:0,mouseY:mouse.down?mouse.y:0});
 if(g.ringsHit.length>before)beep(880,.25);
 frame();requestAnimationFrame(loop);}
function start(){if(g.screen!=="play"){const s=g.screen;g=newGame();g.screen="play";beep(520,.2);}}
addEventListener("keydown",e=>{keys[e.key]=true;
 if(e.key==="Enter")start(); if(e.key==="r"||e.key==="R"){g=newGame();g.screen="play";}
 if(e.key==="m"||e.key==="M")toggleSound(); if(e.key.startsWith("Arrow"))e.preventDefault();});
addEventListener("keyup",e=>keys[e.key]=false);
cv.addEventListener("pointerdown",e=>{mouse.down=true;start();});
addEventListener("pointerup",()=>{mouse.down=false;mouse.x=mouse.y=0;});
cv.addEventListener("pointermove",e=>{const r=cv.getBoundingClientRect();
 mouse.x=((e.clientX-r.left)/r.width-.5)*2;mouse.y=((e.clientY-r.top)/r.height-.5)*2;});
function toggleSound(){soundOn=!soundOn;document.getElementById("snd").textContent=soundOn?"♪ sound on":"♪ sound";beep(660,.15);}
document.getElementById("snd").onclick=toggleSound;
// deterministic screenshot states: ?screen=title|play|win|loss
const scr=qs.get("screen");
if(scr==="play"){g.screen="play";g.x=-140;g.y=430;g.z=1150;g.speed=31;g.bank=.38;g.vario=3.8;g.ringsHit=[0];
 g.score=1240;g.msg="THERMAL! Circling here climbs for free — bank to stay in the core.";g.msgT=9;g.t=64;}
if(scr==="win"){g.screen="win";g.ringsHit=[0,1,2,3,4];g.score=2980;g.t=212;g.y=6;g.z=6150;g.speed=22;}
if(scr==="loss"){g.screen="loss";g.ringsHit=[0,1];g.score=1310;g.y=40;g.z=3600;
 g.msg="That was not the runway. The lake shore is unforgiving.";}
frame();if(!scr)requestAnimationFrame(loop); // screenshot states stay frozen & truthful
