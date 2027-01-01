// Saurabh War Tanks 3D upgrade. Load it just above </body>.
(()=>{
const rnd=(a,b)=>a+Math.random()*(b-a),pickOne=l=>l[Math.random()*l.length|0];
const add=(x,z,type,w)=>{const g=new THREE.Group();g.position.set(x,0,z);world.add(g);solids.push({x,z,g,type,w});return g};

// Textured, bumpy ground
for(let i=0;i<5000;i++){const x=rnd(0,256),y=rnd(0,256);if((x>110&&x<146)||(y>110&&y<146))continue;
g2.fillStyle=pickOne(['#4c6b2e','#93ab5f','#8a7448']);g2.fillRect(x,y,1,rnd(2,5))}
tex.anisotropy=8;tex.needsUpdate=true;ground.material.bumpMap=tex;ground.material.bumpScale=.25;ground.material.needsUpdate=true;

// Bigger map
const oldResize=resize;resize=h=>oldResize(Math.min(170,Math.max(h,100)));

// Three tree types
const oldProp=prop;
prop=function(type,x,z){if(type!=='tree')return oldProp(type,x,z);
const g=add(x,z,'tree',.6),k=Math.random()*3|0;
cyl(.25,.45,k===2?5:2.4,bark,0,k===2?2.5:1.2,0,g,8);
if(k===0)for(const[px,py,pz,r]of[[0,3.6,0,1.7],[1,3,.3,1.1],[-.9,3.1,-.4,1.2]])mesh(new THREE.IcosahedronGeometry(r,1),'#3f7a32',px,py,pz,g);
if(k===1)for(let i=0;i<3;i++)cyl(0,1.9-i*.45,1.9,'#24542f',0,2.6+i*1.1,0,g,9);
if(k===2)for(let i=0;i<6;i++){const a=i*1.047,l=box(.5,.1,2.6,'#3e8a3a',Math.sin(a)*1.2,4.9,Math.cos(a)*1.2,g);l.rotation.order='YXZ';l.rotation.set(.35,a,0)}};

// Regions: mountains, village, modern city, forest
const win=T('#3b5570',x=>{x.fillStyle='#bfe3ff';for(let a=8;a<128;a+=24)for(let b=8;b<128;b+=24)x.fillRect(a,b,14,14)});
const free=(x,z,r)=>!blocked(x,z,r)&&Math.abs(x)>6&&Math.abs(z)>6;
function place(n,x0,x1,z0,z1,r,fn){for(let i=0,m=0;i<n*8&&m<n;i++){const x=rnd(x0,x1),z=rnd(z0,z1);if(free(x,z,r)){fn(x,z);m++}}}
function regions(){
place(9,30,90,30,90,6,(x,z)=>{const r=rnd(6,11),h=rnd(7,14),g=add(x,z,'hill',r*.7);
cyl(r*.15,r,h,'#6f6a55',0,h/2,0,g,9);cyl(0,r*.16,h*.14,'#eef2f5',0,h*1.06,0,g,9)});
place(14,-75,-20,20,75,5,(x,z)=>prop('house',x,z));
for(let x=22;x<=70;x+=16)for(let z=-70;z<=-22;z+=16){const h=rnd(8,20),g=add(x,z,'tower',3.5);
box(7,h,7,win,0,h/2,0,g);box(7.4,.5,7.4,'#555b63',0,h,0,g)}
place(16,14,75,-75,-14,2.5,(x,z)=>{prop('car',x,z);const s=solids[solids.length-1];
s.g.rotation.y=pickOne([0,1.57]);s.g.children[0].material.color.set(pickOne(['#c0392b','#2e6fb0','#e0b12c','#e8e8e8','#222222']))});
place(70,-90,-12,-90,-12,1.5,(x,z)=>prop('tree',x,z))}
const oldGrow=grow;grow=function(a,b,n){oldGrow(a,b,n);if(a<10)regions()};

// Trees break when hit
let falling=[];
function fell(k,a){if(k.dead)return;k.dead=true;falling.push({g:k.g,a,t:0});
for(let i=0;i<14;i++)puff(k.x,rnd(1,3),k.z,pickOne(['#6b4a2b','#3f7a32']),.22,1,new THREE.Vector3(rnd(-6,6),rnd(3,9),rnd(-6,6)),0)}
const oldExplode=explode;explode=function(x,z){solids.forEach(k=>{if(k.type==='tree'&&Math.hypot(k.x-x,k.z-z)<7)fell(k,Math.atan2(k.x-x,k.z-z))});oldExplode(x,z)};

// Realistic blast: flash, shockwave, smoke, burn mark, shake
let shake=0,marks=[];
const flash=new THREE.PointLight('#ffb050',0,40);S.add(flash);
const oldBoom=boom;boom=function(p){oldBoom(p);flash.position.set(p.x,4,p.z);flash.intensity=6;
shake=Math.max(shake,near(p)*.9);
for(let i=0;i<10;i++)puff(p.x+rnd(-1,1),rnd(1,3),p.z+rnd(-1,1),pickOne(['#2b2b2b','#555555']),.9,rnd(1.5,2.5),null,1.4);
for(let i=0;i<20;i++){const a=i*.314;puff(p.x,.3,p.z,'#d8b98a',.4,.5,new THREE.Vector3(Math.cos(a)*18,0,Math.sin(a)*18),1)}
const m=new THREE.Mesh(new THREE.CircleGeometry(2.6,20),new THREE.MeshBasicMaterial({color:'#111111',transparent:true,opacity:.55,depthWrite:false}));
m.rotation.x=-Math.PI/2;m.position.set(p.x,.03+Math.random()*.02,p.z);S.add(m);marks.push(m);if(marks.length>25)S.remove(marks.shift())};
const draw=R.render.bind(R);
R.render=(s,c)=>{if(shake>.02){c.position.x+=rnd(-shake,shake);c.position.y+=rnd(-shake,shake)}draw(s,c)};

// Ammo types
let mode=0;const names=['Normal','Auto Magic','Big Shell'];
const btn=document.createElement('button');btn.textContent='Ammo: Normal';
btn.style.cssText='position:fixed;left:50%;transform:translateX(-50%);bottom:12px;z-index:1';
document.body.insertBefore(btn,$('msg'));
btn.onpointerdown=e=>{e.preventDefault();mode=(mode+1)%3;btn.textContent='Ammo: '+names[mode]};
addEventListener('keydown',e=>{if(e.key.toLowerCase()==='q'&&!e.repeat)btn.onpointerdown(e)});
const oldShoot=shoot;shoot=function(t,mine){oldShoot(t,mine);if(mine&&mode===2){shots[shots.length-1].m.scale.set(2.6,2.6,2);sound(.8,.7,900);shake=.35}};
const oldHurt=hurt;hurt=(f,d)=>oldHurt(f,mode===2?d*3:d);

// Smooth start when driving
let ramp=0;const oldMove=move;
move=function(t,d){if(me&&t===me.g){ramp=Math.min(1,ramp+.04);d*=.25+.75*ramp}return oldMove(t,d)};

// Engine sound
let eng,vol;
function engine(moving){if(!ac)return;if(!eng){eng=ac.createOscillator();vol=ac.createGain();const f=ac.createBiquadFilter();
eng.type='sawtooth';f.type='lowpass';f.frequency.value=220;vol.gain.value=0;eng.connect(f).connect(vol).connect(ac.destination);eng.start()}
eng.frequency.setTargetAtTime(moving?75:40,ac.currentTime,.2);vol.gain.setTargetAtTime(on?(moving?.22:.1):0,ac.currentTime,.15)}
setInterval(()=>engine(on&&(keys.w||keys.s||keys.a||keys.d)),100);

const oldStep=step;
step=function(dt){if(!keys.w&&!keys.s)ramp=0;
for(const s of shots){const p=s.m.position,x=p.x+Math.sin(s.a)*32*dt,z=p.z+Math.cos(s.a)*32*dt;
const k=solids.find(k=>k.type==='tree'&&!k.dead&&Math.hypot(k.x-x,k.z-z)<1.6);if(k){fell(k,s.a);s.life=-1}}
if(mode===1&&cool<=0){const p=me.g.position;let best,bd=35;
for(const f of foes){const d=p.distanceTo(f.t.position);if(d<bd){bd=d;best=f}}
if(best){shoot(me.g,true);const s=shots[shots.length-1],q=best.t.position;
s.a=Math.atan2(q.x-s.m.position.x,q.z-s.m.position.z);s.m.rotation.y=s.a;s.m.material.color.set('#66e0ff');cool=.45}}
oldStep(dt);
flash.intensity*=Math.pow(.02,dt);shake*=Math.pow(.05,dt);
falling=falling.filter(f=>{f.t=Math.min(1.5,f.t+dt*(.5+f.t*3));f.g.rotation.set(Math.cos(f.a)*f.t,0,-Math.sin(f.a)*f.t);return f.t<1.5})};
const oldStart=$('start').onclick;$('start').onclick=e=>{falling=[];marks.forEach(m=>S.remove(m));marks=[];oldStart(e)};

// Smooth round turret
const oldTank=tank;tank=function(color,scale,sticker){const g=oldTank(color,scale,sticker);
mesh(new THREE.SphereGeometry(.75,24,12,0,6.3,0,1.57),camo(color),0,1.55,0,g).scale.y=.6;return g};
dress();

// New scope
const css=document.createElement('style');
css.textContent='#scope{background:radial-gradient(circle,#f33 0 3px,transparent 4px),repeating-linear-gradient(90deg,#000 0 2px,transparent 2px 5vmin) center/40vmin 3vmin no-repeat,linear-gradient(#000,#000) center/1px 76vmin no-repeat,linear-gradient(#000,#000) center/76vmin 1px no-repeat,radial-gradient(circle,transparent 0 26vmin,#3aff7a18 36vmin,#000a 39vmin,#000 40vmin)}';
document.head.append(css);
})();
