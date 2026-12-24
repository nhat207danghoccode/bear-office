(() => {
const $=id=>document.getElementById(id);
const mk=(t,a={},h='')=>{const e=document.createElement(t);Object.assign(e,a);e.innerHTML=h;return e;};
const bar=document.querySelector('.topbar-actions');
const bChill=mk('button',{id:'btnChill',type:'button'},'🎧 Góc chill');
const bMore=mk('button',{id:'btnMore',type:'button'},'☰ Thêm');
const menu=mk('div',{id:'moreMenu',className:'hidden'});
bar.append($('btnModeOffice'),bChill,bMore);
[['btnModeChars',''],['btnResetRoom','Gấu về bàn'],['btnQuickSettings','Hiển thị'],['btnTopFullscreen','Toàn màn hình']].forEach(([id,label])=>{const b=$(id);if(label)b.append(mk('span',{},label));menu.append(b);});
document.body.append(menu);
bMore.onclick=e=>{e.stopPropagation();menu.classList.toggle('hidden');};
document.addEventListener('click',()=>menu.classList.add('hidden'));

const player=mk('div',{id:'chillPlayer',className:'hidden'},'<label>🎵 Chọn nhạc<input id="chillFile" type="file" accept="audio/*" multiple></label><button id="chillPlay" type="button" disabled>▶</button><button id="chillNext" type="button" disabled>⏭</button><span id="chillName">Chọn bài trong máy</span>');
document.body.append(player);
const audio=new Audio();let list=[],at=0,url,ctx,an,data,avg=0,beat=0,chill=false,wasAuto=true;
function graph(){ // phải gọi trong lúc chạm (iOS)
 const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
 if(!ctx){ctx=new C();an=ctx.createAnalyser();an.fftSize=256;data=new Uint8Array(an.frequencyBinCount);ctx.createMediaElementSource(audio).connect(an);an.connect(ctx.destination);}
 if(ctx.state!=='running')ctx.resume();
}
const play=()=>{graph();const p=audio.play();if(p)p.catch(()=>{$('chillName').textContent='Bấm ▶ để phát';});};
function load(i){at=(i+list.length)%list.length;if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(list[at]);audio.src=url;$('chillName').textContent=list[at].name;play();}
$('chillFile').onclick=graph;
$('chillFile').onchange=e=>{if(!e.target.files.length)return;list=[...e.target.files];$('chillPlay').disabled=$('chillNext').disabled=false;load(0);};
$('chillPlay').onclick=()=>audio.paused?play():audio.pause();
$('chillNext').onclick=()=>load(at+1);
audio.onended=()=>load(at+1);
audio.onplay=()=>$('chillPlay').textContent='⏸';
audio.onpause=()=>$('chillPlay').textContent='▶';
audio.onerror=()=>{$('chillName').textContent='Không phát được file này';};

function setChill(on){
 const api=window.boApi;if(!api||on===chill)return;chill=on;
 bChill.classList.toggle('active',on);$('btnModeOffice').classList.toggle('active',!on);
 player.classList.toggle('hidden',!on);
 const all=Object.values(api.bears);
 if(on){wasAuto=api.state.autoLife;api.state.autoLife=false;
  all.forEach((b,i)=>{const x=(i-(all.length-1)/2)*1.25;b.targetPos={x,z:3.6+Math.abs(x)*.2};b.targetRotY=-x*.12;b.bubbleTimer=0;});
  api.cam(innerWidth<innerHeight?'chillTall':'chill');
 }else{api.state.autoLife=wasAuto;
  all.forEach(b=>{b.targetPos={x:b.deskPos.x,z:b.deskPos.z};b.targetRotY=b.deskPos.rotY;b.action='typing';b.expression='calm';});
  api.cam('overview');}
}
bChill.onclick=()=>setChill(true);
$('btnModeOffice').addEventListener('click',()=>setChill(false));
['btnModeChars','btnResetRoom'].forEach(id=>$(id).addEventListener('click',()=>setChill(false),true));

const GAP=.95; // khoảng cách tối thiểu giữa 2 bé
function spread(all){
 const used=[];
 const dest=b=>b.targetPos||b.rig.root.position;
 const home=b=>Math.hypot(dest(b).x-b.deskPos.x,dest(b).z-b.deskPos.z)<.1;
 const rank=b=>home(b)?0:b.targetPos?2:1; // chủ bàn > đang đứng > đang đi tới
 const free=(x,z)=>used.every(u=>Math.hypot(u.x-x,u.z-z)>=GAP);
 [...all].sort((a,b)=>rank(a)-rank(b)).forEach(b=>{
  let {x,z}=dest(b);
  if(!free(x,z)){
   const r=b.targetRotY||0,sx=Math.cos(r),sz=-Math.sin(r),fx=Math.sin(r),fz=Math.cos(r);
   const tries=[[1,0],[-1,0],[2,0],[-2,0],[0,1],[1,1],[-1,1],[0,2],[0,-1],[3,0],[-3,0]];
   for(const [s,f] of tries){const nx=x+(sx*s+fx*f),nz=z+(sz*s+fz*f);
    if(Math.abs(nx)<=5.8&&Math.abs(nz)<=4.6&&free(nx,nz)){x=nx;z=nz;b.targetPos={x,z};break;}}
  }
  used.push({x,z});
 });
}
window.boChill=(dt,t)=>{ // chạy mỗi khung hình, sau hoạt ảnh gốc
 spread(Object.values(window.boApi.bears));
 if(!chill)return;
 const on=!audio.paused;let level=0;
 if(on&&an){an.getByteFrequencyData(data);for(let i=1;i<9;i++)level+=data[i]/2040;
  if(level>avg*1.15&&level>.25)beat=1;avg+=(level-avg)*.08;}
 beat=Math.max(0,beat-dt*4);
 Object.values(window.boApi.bears).forEach((b,i)=>{
  if(b.targetPos)return;const r=b.rig,p=i*.7;
  b.expression=on?'happy':'calm';
  r.bodyGroup.position.y=-.22+(on?beat*.1:Math.sin(t*1.5+p)*.01);
  r.leftLeg.rotation.x=r.rightLeg.rotation.x=-1.35;
  if(!on)return;
  const s=Math.sin(t*2.6+p);
  r.bodyGroup.rotation.z=s*(.08+level*.14);
  r.headGroup.rotation.z=-s*.1;r.headGroup.rotation.x=beat*.22;
  r.leftArm.rotation.z=-.3-beat*.5;r.rightArm.rotation.z=.3+beat*.5;
  if(Math.random()<dt*.05){b.bubbleText=['🎵','🎶','Chill quá~'][i%3];b.bubbleTimer=2;}
 });
};
})();
