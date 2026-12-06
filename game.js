import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js";

const canvas=document.querySelector("#scene");
const renderer=new THREE.WebGLRenderer({canvas,antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bd0f2);
scene.fog=new THREE.Fog(0x9bd0f2,900,4200);
const camera=new THREE.PerspectiveCamera(66,innerWidth/innerHeight,.1,6000);
camera.position.set(0,130,260);
const hemi=new THREE.HemisphereLight(0xe8f7ff,0x647b88,2.0);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffffff,2.0);sun.position.set(-350,700,250);sun.castShadow=true;scene.add(sun);

const ground=new THREE.Mesh(new THREE.PlaneGeometry(6000,6000),new THREE.MeshStandardMaterial({color:0x718d78,roughness:1}));
ground.rotation.x=-Math.PI/2;ground.position.y=-4;ground.receiveShadow=true;scene.add(ground);
const city=new THREE.Group();scene.add(city);
const buildingMats=[0x8a9cae,0xa8b7c4,0x647d91,0xb5bfc5,0x647f8c].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.86}));
for(let x=-1100;x<=1100;x+=100){for(let z=-1600;z<=1400;z+=110){
 if(Math.abs(x)<120&&Math.abs(z)<260)continue;
 const h=25+Math.random()*170,w=24+Math.random()*38,d=24+Math.random()*38;
 const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),buildingMats[Math.floor(Math.random()*buildingMats.length)]);
 b.position.set(x+w/2,h/2-3,z+d/2);b.castShadow=true;b.receiveShadow=true;city.add(b);
}}
const roadMat=new THREE.MeshStandardMaterial({color:0x394957,roughness:1});
for(let x=-1200;x<=1200;x+=400){const road=new THREE.Mesh(new THREE.BoxGeometry(34,.4,3100),roadMat);road.position.set(x,.1,-100);city.add(road);}
for(let z=-1500;z<=1300;z+=440){const road=new THREE.Mesh(new THREE.BoxGeometry(2600,.4,34),roadMat);road.position.set(0,.12,z);city.add(road);}

const plane=new THREE.Group();scene.add(plane);
const bodyMat=new THREE.MeshStandardMaterial({color:0xe8f0f7,metalness:.35,roughness:.4});
const accentMat=new THREE.MeshStandardMaterial({color:0x168dbb,metalness:.25,roughness:.38});
const glassMat=new THREE.MeshStandardMaterial({color:0x173c59,metalness:.5,roughness:.2});
const body=new THREE.Mesh(new THREE.CapsuleGeometry(2.3,16,6,12),bodyMat);body.rotation.x=Math.PI/2;plane.add(body);
const nose=new THREE.Mesh(new THREE.ConeGeometry(2.25,8,12),accentMat);nose.rotation.x=-Math.PI/2;nose.position.z=-14;plane.add(nose);
const wing=new THREE.Mesh(new THREE.BoxGeometry(27,.65,5),accentMat);wing.position.z=-1;plane.add(wing);
const tail=new THREE.Mesh(new THREE.BoxGeometry(10,.5,3),bodyMat);tail.position.set(0,1,8);plane.add(tail);
const fin=new THREE.Mesh(new THREE.BoxGeometry(.65,5,4),accentMat);fin.position.set(0,3,8);plane.add(fin);
const canopy=new THREE.Mesh(new THREE.SphereGeometry(2.5,16,12),glassMat);canopy.scale.set(1, .65,1.7);canopy.position.set(0,2,-5);plane.add(canopy);
plane.traverse(o=>{if(o.isMesh)o.castShadow=true;});

const ringGroup=new THREE.Group();scene.add(ringGroup);
const ringGeo=new THREE.TorusGeometry(18,.9,12,64);
const ringMat=new THREE.MeshStandardMaterial({color:0x32e4ff,emissive:0x087c9c,emissiveIntensity:1.4,metalness:.25,roughness:.25});
const passedMat=new THREE.MeshStandardMaterial({color:0x6bff9b,emissive:0x159b45,emissiveIntensity:1.1});
let rings=[],mode="rings",running=false,paused=false,completed=false;
let speed=95,heading=0,pitch=0,roll=0,ringIndex=0,toastTimer=0;
const keys={};
const $=id=>document.getElementById(id);
const menu=$("menu"),pausePanel=$("pausePanel"),finishPanel=$("finishPanel"),toast=$("toast");
function notify(message){toast.textContent=message;toast.classList.add("show");toastTimer=2;}
function makeRings(){
 ringGroup.clear();rings=[];
 for(let i=0;i<12;i++){
  const z=-360-i*205;
  const x=Math.sin(i*.72)*95;
  const y=115+Math.sin(i*.91)*52;
  const mesh=new THREE.Mesh(ringGeo,ringMat);
  mesh.position.set(x,y,z);mesh.rotation.y=Math.sin(i*.72)*.24;mesh.rotation.x=Math.cos(i*.6)*.12;
  ringGroup.add(mesh);rings.push({mesh,passed:false});
 }
 ringIndex=0;$("ringCount").textContent="0 / 12";
}
function resetFlight(){
 plane.position.set(0,125,230);heading=0;pitch=0;roll=0;speed=95;
 plane.rotation.set(0,0,0);camera.position.set(0,140,420);camera.lookAt(0,125,0);
 makeRings();completed=false;
}
function startFlight(){
 mode=document.querySelector(".mode-card.selected").dataset.mode;
 $("modeLabel").textContent=mode==="rings"?"링 비행":"자유 비행";
 $("ringHud").classList.toggle("hidden",mode!=="rings");
 resetFlight();running=true;paused=false;
 menu.classList.add("hidden");pausePanel.classList.add("hidden");finishPanel.classList.add("hidden");
 notify(mode==="rings"?"링을 차례대로 통과해 보세요!":"자유 비행을 시작합니다.");
}
function setPaused(value){if(!running)return;paused=value;pausePanel.classList.toggle("hidden",!paused);}
function backToMenu(){running=false;paused=false;menu.classList.remove("hidden");pausePanel.classList.add("hidden");finishPanel.classList.add("hidden");}
document.querySelectorAll(".mode-card").forEach(btn=>btn.addEventListener("click",()=>{
 document.querySelectorAll(".mode-card").forEach(b=>b.classList.remove("selected"));btn.classList.add("selected");
}));
$("startBtn").addEventListener("click",startFlight);
$("restartBtn").addEventListener("click",()=>{if(running)startFlight();});
$("pauseBtn").addEventListener("click",()=>setPaused(!paused));
$("resumeBtn").addEventListener("click",()=>setPaused(false));
$("menuBtn").addEventListener("click",backToMenu);
$("againBtn").addEventListener("click",startFlight);
$("finishMenuBtn").addEventListener("click",backToMenu);

addEventListener("keydown",e=>{
 if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","Space"].includes(e.code))e.preventDefault();
 keys[e.code]=true;
 if(e.code==="KeyP")setPaused(!paused);
 if(e.code==="KeyR"&&running)startFlight();
 if(e.code==="Escape"&&running)setPaused(!paused);
});
addEventListener("keyup",e=>keys[e.code]=false);
addEventListener("blur",()=>{for(const k in keys)keys[k]=false;});

const clock=new THREE.Clock();
function update(dt){
 if(!running||paused||completed)return;
 const pitchInput=(keys.KeyW?1:0)-(keys.KeyS?1:0);
 const rollInput=(keys.KeyA?1:0)-(keys.KeyD?1:0);
 const yawInput=(keys.KeyQ?1:0)-(keys.KeyE?1:0);
 pitch=THREE.MathUtils.clamp(pitch+pitchInput*dt*.72,-.62,.62);
 roll=THREE.MathUtils.damp(roll,rollInput*.62,3.2,dt);
 heading+=yawInput*dt*.58+Math.sin(roll)*dt*.48;
 speed=THREE.MathUtils.clamp(speed+((keys.ArrowUp?1:0)-(keys.ArrowDown?1:0))*dt*45,55,190);
 const forward=new THREE.Vector3(Math.sin(heading)*Math.cos(pitch),Math.sin(pitch),-Math.cos(heading)*Math.cos(pitch));
 plane.position.addScaledVector(forward,speed*dt);
 plane.position.y=THREE.MathUtils.clamp(plane.position.y,-10,650);
 plane.rotation.set(-pitch,heading,roll,"YXZ");
 if(plane.position.y<12){plane.position.y=12;pitch=Math.max(0,pitch);}
 if(plane.position.y>620)pitch=Math.min(0,pitch);
 if(mode==="rings"&&ringIndex<rings.length){
  const target=rings[ringIndex];
  const dist=plane.position.distanceTo(target.mesh.position);
  if(dist<20){
   target.passed=true;target.mesh.material=passedMat;ringIndex++;
   $("ringCount").textContent=ringIndex+" / 12";notify("링 통과! "+ringIndex+" / 12");
   if(ringIndex===rings.length){
    completed=true;$("finishText").textContent="12개의 링을 모두 통과했어요. 훌륭한 비행입니다!";
    finishPanel.classList.remove("hidden");
   }
  }
 }
 const desiredCam=plane.position.clone().add(new THREE.Vector3(Math.sin(heading)*42,18+pitch*12,Math.cos(heading)*68));
 camera.position.lerp(desiredCam,1-Math.exp(-2.2*dt));
 const look=plane.position.clone().add(forward.clone().multiplyScalar(55));camera.lookAt(look);
 $("speed").textContent=Math.round(speed*3.6);
 $("altitude").textContent=Math.max(0,Math.round(plane.position.y));
}
function animate(){
 requestAnimationFrame(animate);
 const dt=Math.min(clock.getDelta(),.04);
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)toast.classList.remove("show");}
 for(const r of rings)if(!r.passed)r.mesh.rotation.z+=dt*.35;
 update(dt);renderer.render(scene,camera);
}
animate();
addEventListener("resize",()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
});
notify("모드를 선택하고 비행을 시작하세요.");
