import{$ as e,A as t,B as n,C as r,Ct as i,D as a,E as o,Et as s,F as c,G as l,H as u,I as d,J as f,L as p,M as m,N as h,O as g,Ot as _,St as v,T as y,Tt as b,U as x,V as S,Y as C,Z as w,_ as T,a as E,at as D,b as O,c as k,d as A,dt as j,et as M,f as N,ft as P,g as F,gt as I,h as L,ht as R,it as z,j as B,k as V,l as H,lt as U,m as W,o as G,p as ee,r as te,s as ne,st as re,tt as ie,u as ae,ut as oe,v as se,wt as ce,x as le,xt as K,z as ue}from"./vendor-three-kEd18kCc.js";var de=Object.freeze({shipRadius:1.45,accel:38,damping:2.35,pitchRate:1.72,yawRate:1.82,rollRate:2.25,maxShield:100,maxFlux:100,fluxRegen:5.8,laserCooldown:.13,laserSpeed:74,laserDamage:18,orbCooldown:.55,orbSpeed:48,orbDamage:58,startingOrbs:10}),q={add:(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],sub:(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],scale:(e,t)=>[e[0]*t,e[1]*t,e[2]*t],dot:(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],cross:(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],len:e=>Math.hypot(e[0],e[1],e[2]),norm:e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},rotAxis:(e,t,n)=>{let r=Math.cos(n),i=Math.sin(n),a=q.norm(t),o=q.dot(a,e),s=q.cross(a,e);return[e[0]*r+s[0]*i+a[0]*o*(1-r),e[1]*r+s[1]*i+a[1]*o*(1-r),e[2]*r+s[2]*i+a[2]*o*(1-r)]}};function fe(e=[0,0,-1],t=[0,1,0]){let n=q.norm(e),r=q.norm(q.cross(n,t));return{fwd:n,right:r,up:q.norm(q.cross(r,n))}}function pe(e,t,n,r){let{fwd:i,right:a,up:o}=e;return Math.abs(t)>1e-6&&(i=q.rotAxis(i,a,t),o=q.rotAxis(o,a,t)),Math.abs(n)>1e-6&&(i=q.rotAxis(i,o,n),a=q.rotAxis(a,o,n)),Math.abs(r)>1e-6&&(o=q.rotAxis(o,i,-r),a=q.rotAxis(a,i,-r)),i=q.norm(i),a=q.norm(q.cross(i,o)),o=q.norm(q.cross(a,i)),{fwd:i,right:a,up:o}}var me=Object.freeze([{floor:1,id:`cold_storage`,name:`STRATUM I // CHEYENNE COMPLEX (GROOM LAKE)`,subtitle:`Granite-carved subterranean aircraft hangars, steel shoring, and blast tunnels. Shatter the Security Seal to ignite the Floor 1 Warp Portal.`,hellBlend:0,morph:0,shaderFx:Object.freeze({peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:.22}),surfaceKind:`industrial`,roomCount:7,targetDrops:1,enemyCount:5,hasLava:!1,hasBraziers:!1,isBossFloor:!1},{floor:2,id:`breached_excavation`,name:`STRATUM II // THE FRACTURED EXCAVATION`,subtitle:`Titanium bulkheads split open into volcanic basalt and glowing mineral veins. Break the Breach Seal.`,hellBlend:.3,morph:.28,shaderFx:Object.freeze({peristalsis:.22,warp:.28,eyes:.08,nerves:.35,topo:.24,chroma:.18,trip:.12,bloom:.5}),surfaceKind:`basalt`,roomCount:8,targetDrops:2,enemyCount:6,hasLava:!0,hasBraziers:!1,isBossFloor:!1},{floor:3,id:`calcified_ossuary`,name:`STRATUM III // CALCIFIED OSSUARY`,subtitle:`Steel ribs bend into vaulted bone arches as crimson tendons and watching eyes breach the catacombs.`,hellBlend:.62,morph:.55,shaderFx:Object.freeze({peristalsis:.58,warp:.68,eyes:.38,nerves:.85,topo:.65,chroma:.45,trip:.38,bloom:.9}),surfaceKind:`ossuary`,roomCount:8,targetDrops:2,enemyCount:6,hasLava:!0,hasBraziers:!0,isBossFloor:!1},{floor:4,id:`vascular_labyrinth`,name:`STRATUM IV // THE VASCULAR LABYRINTH`,subtitle:`Zero straight edges remain. Peristaltic living walls breathe around you; shatter the Neural Seal to reach the Core.`,hellBlend:.86,morph:.8,shaderFx:Object.freeze({peristalsis:1.05,warp:1.18,eyes:.85,nerves:1.35,topo:1.15,chroma:.95,trip:.85,bloom:1.45}),surfaceKind:`vascular`,roomCount:9,targetDrops:2,enemyCount:7,hasLava:!0,hasBraziers:!1,isBossFloor:!1},{floor:5,id:`living_core`,name:`STRATUM V // GROUND ZERO: THE LIVING CORE`,subtitle:`Inside a colossal beating alien organism! Destroy ARCHON MALAKOR guarding the Abyssal Portal to reach Containment.`,hellBlend:1,morph:1,shaderFx:Object.freeze({peristalsis:1.45,warp:1.55,eyes:1.25,nerves:1.75,topo:1.65,chroma:1.55,trip:1.45,bloom:1.95}),surfaceKind:`living_core`,roomCount:2,targetDrops:0,enemyCount:3,hasLava:!0,hasBraziers:!0,isBossFloor:!0}]);function he(e){let t=Math.floor(Number(e))>>>0||19860516;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var ge=[{key:`px`,opp:`nx`,dx:1,dy:0,dz:0,axis:`x`},{key:`nx`,opp:`px`,dx:-1,dy:0,dz:0,axis:`x`},{key:`py`,opp:`ny`,dx:0,dy:1,dz:0,axis:`y`},{key:`ny`,opp:`py`,dx:0,dy:-1,dz:0,axis:`y`},{key:`pz`,opp:`nz`,dx:0,dy:0,dz:1,axis:`z`},{key:`nz`,opp:`pz`,dx:0,dy:0,dz:-1,axis:`z`}];function _e(e,t,n){return`${e},${t},${n}`}function ve(e=1,t=1986){let n=me[Math.max(0,Math.min(me.length-1,e-1))],r=(Math.floor(t)>>>0^Math.imul(e,0x9e3779b1))>>>0,i=he(r);if(n.isBossFloor)return ye(n,r,i);let a=new Map,o=[],s=[],c=n.floor===1,l=c?64:32,u=c?34:32,d=(e,t,r,s=`normal`,d=0,f=-1)=>{let p=o.length,m=s===`portal`,h=s===`seal`,g=s===`start`,_,v,y,b=null,x=0,S=6.5,C=10.5;c?g?(b=`cheyenne_hangar`,_=17.5,v=6.5,y=21,S=6.5,C=12.2,x=0):p===1?(b=`cheyenne_jct`,_=10.5,v=6.5,y=10.5,S=6.5,C=8.6,x=0):m||h?(b=`cheyenne_cmd`,_=14.5,v=6.5,y=14.5,S=6.5,C=11.2,x=0):(b=(Math.abs(e)+Math.abs(r))%2==1?`cheyenne_jct`:i()<.56?`cheyenne_hangar`:`cheyenne_cmd`,b===`cheyenne_hangar`?(_=15.5,v=6.5,y=18.5,S=6.5,C=12.2,x=Math.abs(e+r)%2==0?0:Math.PI*.5):b===`cheyenne_cmd`?(_=14.5,v=6.5,y=14.5,S=6.5,C=11.2,x=0):(_=10.5,v=6.5,y=10.5,S=6.5,C=8.6,x=0)):(_=m?12:h?11.2:g?9.5:9.2+i()*2.2,v=m?10.5:h?9.6:g?7.8:8+i()*2,y=m?12:h?11.2:g?9.5:9.2+i()*2.2);let w={id:p,gx:e,gy:t,gz:r,pos:[e*l,t*u,r*l],half:[_,v,y],role:s,depth:d,parentId:f,cheyenneShape:b,rotY:x,floorH:S,archTop:C,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!1},hasPillars:!c&&!g&&(n.floor>=2||i()<.55),hasLavaFloor:n.hasLava&&!g&&(m||h||i()<.65),hasBraziers:n.hasBraziers||n.floor===2&&(m||h)};return o.push(w),a.set(_e(e,t,r),p),w},f=(e,t,r)=>{e.portals[r.key]=!0,t.portals[r.opp]=!0;let a=c?r.axis===`y`?6:5.7:r.axis===`y`?5.6:5.1,o=[(e.pos[0]+t.pos[0])*.5,(e.pos[1]+t.pos[1])*.5,(e.pos[2]+t.pos[2])*.5],d=r.axis===`y`?u:l;s.push({id:s.length,fromId:e.id,toId:t.id,axis:r.axis,dirKey:r.key,pos:o,radius:a,halfLen:d*.5,hasTurbine:r.axis===`y`&&n.floor<=2&&i()<.65})},p=d(0,0,0,`start`,0,-1),m=d(0,0,-1,`normal`,1,p.id);f(p,m,ge.find(e=>e.key===`nz`));let h=Math.max(4,n.roomCount-2),g=m,_=0;for(let e=2;e<h;e++){let t=ge.filter(t=>{if(t.key===`pz`&&e<3||t.key===`py`&&_<n.targetDrops)return!1;let r=g.gx+t.dx,i=g.gy+t.dy,o=g.gz+t.dz;return!a.has(_e(r,i,o))});if(t.length===0)break;let r=[];for(let e of t){let t=2;e.key===`ny`?t=_<n.targetDrops?9:2:e.key===`nz`?t=4:e.key===`px`||e.key===`nx`?t=3:e.key===`py`&&(t=1);for(let n=0;n<t;n++)r.push(e)}let o=r[Math.floor(i()*r.length)];o.key===`ny`&&_++;let s=e===h-1?`portal`:`normal`,c=d(g.gx+o.dx,g.gy+o.dy,g.gz+o.dz,s,g.depth+1,g.id);f(g,c,o),g=c}g.role=`portal`,c?(g.cheyenneShape=`cheyenne_cmd`,g.half=[14.5,6.5,14.5],g.floorH=6.5,g.archTop=11.2,g.rotY=0):g.half=[12,10.5,12];let v=g,y=Math.max(2,n.roomCount-o.length),b=[];for(let e=0;e<y+2&&b.length<y;e++){let e=o.filter(e=>e.id>0&&e.role!==`portal`),t=e[Math.floor(i()*e.length)];if(!t)break;let n=ge.filter(e=>!a.has(_e(t.gx+e.dx,t.gy+e.dy,t.gz+e.dz)));if(n.length===0)continue;let r=n[Math.floor(i()*n.length)],s=b.length===0?`seal`:`cache`,c=d(t.gx+r.dx,t.gy+r.dy,t.gz+r.dz,s,t.depth+1,t.id);f(t,c,r),b.push(c)}let x=o.find(e=>e.role===`seal`);x||(x=o[Math.max(1,Math.floor(o.length/2))],x.role=`seal`,c?(x.cheyenneShape=`cheyenne_cmd`,x.half=[14.5,6.5,14.5],x.floorH=6.5,x.archTop=11.2,x.rotY=0):x.half=[11.2,9.6,11.2]);let S=o.filter(e=>e.role===`cache`),C={type:`none`},w=[x.pos[0],x.pos[1],x.pos[2]];if(n.floor===2){let e=(e,t)=>ge.find(n=>n.dx===e&&n.dy===0&&n.dz===t),t=[x,...o.filter(e=>e.id!==p.id&&e.role!==`portal`&&e.id!==x.id)],n=null,r=[[1,1],[1,-1],[-1,1],[-1,-1]];for(let i of t){for(let[t,o]of r){let r=[i.gx+t,i.gy,i.gz],s=[i.gx+t,i.gy,i.gz+o],c=[i.gx,i.gy,i.gz+o];if(!a.has(_e(...r))&&!a.has(_e(...s))&&!a.has(_e(...c))){let l=a.has(_e(s[0]+t,s[1],s[2]))?a.has(_e(s[0],s[1],s[2]+o))?null:e(0,o):e(t,0);if(!l)continue;let u=i,p=d(r[0],r[1],r[2],`normal`,u.depth+1,u.id),m=d(s[0],s[1],s[2],`normal`,p.depth+1,p.id),h=d(c[0],c[1],c[2],`normal`,m.depth+1,m.id);for(let e of[p,m,h])e.half=[9.8,8.6,9.8],e.hasPillars=!1;f(u,p,e(t,0)),f(p,m,e(0,o)),f(m,h,e(-t,0));let g=e(0,-o);h.portals[g.key]=!0,u.portals[g.opp]=!0;let _={id:-1,fromId:h.id,toId:u.id,axis:g.axis,dirKey:g.key,pos:[(h.pos[0]+u.pos[0])*.5,u.pos[1],(h.pos[2]+u.pos[2])*.5],radius:5.1,halfLen:16},v=[m.pos[0]+l.dx*32,m.pos[1],m.pos[2]+l.dz*32],y={gx:m.gx+l.dx,gy:m.gy,gz:m.gz+l.dz,pos:v,half:[10.6,9.2,10.6],dirKey:l.key,oppKey:l.opp},b={axis:l.axis,dirKey:l.key,pos:[(m.pos[0]+v[0])*.5,m.pos[1],(m.pos[2]+v[2])*.5],radius:5.1,halfLen:16};m.portals[l.key]=!0;let x=[(u.pos[0]+m.pos[0])*.5,u.pos[1],(u.pos[2]+m.pos[2])*.5],S=[u,p,m,h].map(e=>({roomId:e.id,pos:[...e.pos],ang:Math.atan2(e.pos[2]-x[2],e.pos[0]-x[0])})).sort((e,t)=>e.ang-t.ang).map((e,t)=>({idx:t,roomId:e.roomId,pos:e.pos,bayLabel:`BAY 0${t+1}`}));w=[...v],n={type:`five_corner`,ringCenter:x,corners:S,closingTunnel:_,bay5HostRoomId:m.id,bay5DirKey:l.key,bay5Room:y,bay5Tunnel:b,drillCornerPos:[...S[0].pos],outerHintPos:[...m.pos],turnCount:0,sectorPhase:0,unlockedBay5:!1};break}}if(n)break}n&&(C=n)}else if(n.floor===3){x.half=[16,12.5,16],x.hasPillars=!1;let e=[x.pos[0],x.pos[1],x.pos[2]],t=[5e3,0,0],n=[e[0]+t[0],e[1],e[2]],r=[24,18,28],i=[n[0],n[1],n[2]+18];w=[n[0],n[1],n[2]-10],C={type:`monolith_portal`,roomId:x.id,doorPos:e,doorNormal:[0,0,1],doorHalf:[4.2,5.4],doorHalfThick:1.05,portalOffset:t,vaultPos:n,vaultHalf:r,returnDoorPos:i,outerHintPos:[e[0],e[1],e[2]+5.5]}}else if(n.floor===4){v.role=`normal`;let e=o[1];for(let t of o)t.id>0&&t.gz<e.gz&&(e=t);let t=ge.find(e=>e.key===`nz`),n=d(e.gx,e.gy,e.gz-1,`normal`,e.depth+1,e.id),r=d(e.gx,e.gy,e.gz-2,`normal`,n.depth+1,n.id),i=d(e.gx,e.gy,e.gz-3,`portal`,r.depth+1,r.id);for(let e of[n,r])e.half=[7.2,7.2,16],e.hasPillars=!1,e.hasLavaFloor=!1,e.isKleinSegment=!0;i.half=[12,10.5,12],f(e,n,t),f(n,r,t),f(r,i,t),v=i;let a=e.pos[2],s=i.pos[2];C={type:`klein_corridor`,entryRoomId:e.id,portalRoomId:i.id,segmentRoomIds:[n.id,r.id],centerXY:[e.pos[0],e.pos[1]],zStart:a,zEnd:s,length:Math.abs(a-s),corridorPos:[e.pos[0],e.pos[1],(a+s)*.5],corridorHalfLen:Math.abs(a-s)*.5,corridorRadius:6.2}}let T=[],E=o.filter(e=>e.id!==p.id&&!e.isKleinSegment);for(let e=0;e<n.enemyCount;e++){let t=E[e%E.length],r=i()*Math.PI*2,a=2.6+i()*2.2,o=t.pos[0]+Math.cos(r)*a,s=t.pos[1]+(i()-.5)*3,c=t.pos[2]+Math.sin(r)*a,l=0;l=n.floor===1?+(e%3==0):n.floor===2?e>=n.enemyCount-2?2:e%2:e===0?1:2;let u=l===2?78:l===1?56:42;T.push({id:e,pos:[o,s,c],home:[o,s,c],hp:u,maxHp:u,type:l,r:l===2?2:l===1?1.85:1.55,alive:!0,fireT:1.6+i()*1.8,hitT:0,phase:i()*Math.PI*2})}let D=S.map((e,t)=>({id:t,pos:[e.pos[0],e.pos[1],e.pos[2]],collected:!1,shieldRestore:40,orbsGrant:4})),O=[],k=[];if(n.floor>=3){let e=n.floor>=4?2:1;for(let t of o){if(t.isKleinSegment)continue;let[r,a,o]=t.pos,[s,c,l]=t.half,u=[];t.portals.nx||u.push([r-s+.9,a+(i()-.5)*c*.7,o+(i()-.5)*l*.6]),t.portals.px||u.push([r+s-.9,a+(i()-.5)*c*.7,o+(i()-.5)*l*.6]),t.portals.nz||u.push([r+(i()-.5)*s*.6,a+(i()-.5)*c*.7,o-l+.9]),t.portals.pz||u.push([r+(i()-.5)*s*.6,a+(i()-.5)*c*.7,o+l-.9]);for(let t=0;t<Math.min(e,u.length);t++){let e=Math.floor(i()*u.length),t=u.splice(e,1)[0];O.push({pos:t,radius:(n.floor>=4?1.55:1.15)+i()*.4,phase:i()*Math.PI*2})}let d=i()<.5?-1:1,f=i()<.5?-1:1;k.push({start:[r+d*s*.88,a+c*.86,o+f*l*.45],mid:[r+d*s*.62,a+(i()-.3)*c*.45,o+f*l*.64],end:[r+d*s*.86,a-c*.75,o+f*l*.82],radius:.28+(n.floor>=4?.14:0),phase:i()*Math.PI*2})}}let A=[v.pos[0],v.pos[1],v.pos[2]];return{floor:n.floor,seed:r,theme:n,isBossFloor:!1,anomaly:C,rooms:o,tunnels:s,startPos:c?[p.pos[0],p.pos[1]-1.2,p.pos[2]+11.5]:[p.pos[0],p.pos[1],p.pos[2]+3],startFwd:[0,0,-1],sealRoomId:x.id,sealPos:w,sealMaxHp:75+n.floor*20,portalRoomId:v.id,portalPos:A,enemies:T,pickups:D,wallEyes:O,tendrils:k,boss:null}}function ye(e,t,n){let r={id:0,gx:0,gy:0,gz:0,pos:[0,0,0],half:[10,9.5,10],role:`start`,depth:0,parentId:-1,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!0},hasPillars:!1,hasLavaFloor:!1,hasBraziers:!0},i={id:1,gx:0,gy:0,gz:-2,pos:[0,0,-70],half:[55,55,55],role:`boss`,depth:1,parentId:0,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!0,nz:!1},hasPillars:!1,hasLavaFloor:!0,hasBraziers:!0},a={id:0,fromId:0,toId:1,axis:`z`,dirKey:`nz`,pos:[0,0,-12.5],radius:6.4,halfLen:6.5,hasTurbine:!1},o=[{id:0,pos:[-20,6,-54],home:[-20,6,-54],hp:80,maxHp:80,type:2,r:2,alive:!0,fireT:2.2,hitT:0,phase:.7},{id:1,pos:[20,-6,-56],home:[20,-6,-56],hp:80,maxHp:80,type:2,r:2,alive:!0,fireT:2.8,hitT:0,phase:2.3},{id:2,pos:[0,14,-44],home:[0,14,-44],hp:80,maxHp:80,type:2,r:2,alive:!0,fireT:3.1,hitT:0,phase:4.1}],s=[{id:0,pos:[-26,-8,-42],collected:!1,shieldRestore:50,orbsGrant:5},{id:1,pos:[26,-8,-42],collected:!1,shieldRestore:50,orbsGrant:5}],c=[{pos:[-53,12,-52],radius:3.2,phase:.4},{pos:[53,12,-52],radius:3.2,phase:1.9},{pos:[-53,-10,-84],radius:3.6,phase:3.2},{pos:[53,-10,-84],radius:3.6,phase:4.7},{pos:[-16,52.5,-70],radius:3.4,phase:2.6},{pos:[16,52.5,-70],radius:3.4,phase:5.1}],l=[{start:[-52,42,-46],mid:[-34,16,-56],end:[-52,-32,-62],radius:.72,phase:.2},{start:[52,42,-46],mid:[34,16,-56],end:[52,-32,-62],radius:.72,phase:1.7},{start:[-52,38,-94],mid:[-34,8,-86],end:[-52,-36,-82],radius:.78,phase:3.1},{start:[52,38,-94],mid:[34,8,-86],end:[52,-36,-82],radius:.78,phase:4.6}],u={name:`ARCHON MALAKOR // LIVING CORE WARDEN`,pos:[0,2,-68],home:[0,2,-68],hp:420,maxHp:420,r:5.8,alive:!0,phase:1,fireT:1.5,novaT:4.2,hitT:0,orbitAng:n()*Math.PI*2};return{floor:e.floor,seed:t,theme:e,isBossFloor:!0,anomaly:{type:`escher_cube`,center:[0,0,-70],half:[55,55,55],cubeSize:110},rooms:[r,i],tunnels:[a],startPos:[0,0,3],startFwd:[0,0,-1],sealRoomId:-1,sealPos:null,sealMaxHp:0,portalRoomId:1,portalPos:[0,0,-116],enemies:o,pickups:s,wallEyes:c,tendrils:l,boss:u}}function be(e,t,n,r,i,a){let o=Math.abs(e)-r,s=Math.abs(t)-i,c=Math.abs(n)-a;return Math.hypot(Math.max(o,0),Math.max(s,0),Math.max(c,0))+Math.min(Math.max(o,Math.max(s,c)),0)}function xe(e,t,n,r,i,a){let o,s,c;r===`x`?(o=Math.abs(t),s=Math.abs(n),c=Math.abs(e)-a):r===`y`?(o=Math.abs(e),s=Math.abs(n),c=Math.abs(t)-a):(o=Math.abs(e),s=Math.abs(t),c=Math.abs(n)-a);let l=Math.max(o,Math.max(s,(o+s)*.70710678))-i;return Math.hypot(Math.max(l,0),Math.max(c,0))+Math.min(Math.max(l,c),0)}function Se(e,t){let n=t[0],r=t[1],i=t[2],a=1e9;for(let t=0;t<e.rooms.length;t++){let o=e.rooms[t],s=be(n-o.pos[0],r-o.pos[1],i-o.pos[2],o.half[0],o.half[1],o.half[2]);s<a&&(a=s)}for(let t=0;t<e.tunnels.length;t++){let o=e.tunnels[t],s=xe(n-o.pos[0],r-o.pos[1],i-o.pos[2],o.axis,o.radius,o.halfLen);s<a&&(a=s)}let o=e.anomaly;if(o&&o.type!==`none`){if(o.type===`five_corner`){if(o.closingTunnel){let e=o.closingTunnel,t=xe(n-e.pos[0],r-e.pos[1],i-e.pos[2],e.axis,e.radius,e.halfLen);t<a&&(a=t)}if(o.bay5Room){let e=o.bay5Room,t=be(n-e.pos[0],r-e.pos[1],i-e.pos[2],e.half[0],e.half[1],e.half[2]);t<a&&(a=t)}if(o.bay5Tunnel){let e=o.bay5Tunnel,t=xe(n-e.pos[0],r-e.pos[1],i-e.pos[2],e.axis,e.radius,e.halfLen);t<a&&(a=t)}}else if(o.type===`monolith_portal`&&o.vaultPos&&o.vaultHalf){let e=be(n-o.vaultPos[0],r-o.vaultPos[1],i-o.vaultPos[2],o.vaultHalf[0],o.vaultHalf[1],o.vaultHalf[2]);e<a&&(a=e)}else if(o.type===`klein_corridor`&&o.corridorPos){let e=xe(n-o.corridorPos[0],r-o.corridorPos[1],i-o.corridorPos[2],`z`,o.corridorRadius||6.2,(o.corridorHalfLen||48)+14);e<a&&(a=e)}}return-a}var Ce=`cc_a51_controls_v1`,we=Object.freeze([`first_person`,`third_person_chase`,`third_person_wide`,`third_person_orbit`]),Te=Object.freeze({first_person:`1ST PERSON COCKPIT`,third_person_chase:`3RD PERSON CHASE`,third_person_wide:`3RD PERSON WIDE`,third_person_orbit:`3RD PERSON ORBIT`}),Ee=Object.freeze({lookMode:`tethered`,invertY:!1,sensitivity:1,autoLevel:!1,medium:0,cameraMode:`first_person`,chaseDist:7.2,chaseHeight:1.85,camStiffness:11.5,camFov:74,camRollLock:!1,speedFovKick:!0,audioMaster:.85,audioSfx:.9,audioAmbience:.78,audioMusic:.65,audioHrtf:!0});function De(e,t=.85){if(e==null||e===``)return t;let n=Number(e);return Number.isFinite(n)?Math.max(0,Math.min(1,Math.round(n*100)/100)):t}function Oe(e){if(e==null||e===``)return 1;let t=Number(e);return Number.isFinite(t)?Math.max(.4,Math.min(2,Math.round(t*20)/20)):1}function ke(e){if(e==null||e===``)return Ee.chaseDist;let t=Number(e);return Number.isFinite(t)?Math.max(4,Math.min(14,Math.round(t*100)/100)):Ee.chaseDist}function Ae(e){if(e==null||e===``)return Ee.chaseHeight;let t=Number(e);return Number.isFinite(t)?Math.max(.6,Math.min(4.5,Math.round(t*100)/100)):Ee.chaseHeight}function je(e){if(e==null||e===``)return Ee.camStiffness;let t=Number(e);return Number.isFinite(t)?Math.max(4,Math.min(22,Math.round(t*100)/100)):Ee.camStiffness}function Me(e){if(e==null||e===``)return Ee.camFov;let t=Number(e);return Number.isFinite(t)?Math.max(60,Math.min(100,Math.round(t))):Ee.camFov}function Ne(e){let t=we.indexOf(e);return t<0?we[0]:we[(t+1)%we.length]}function Pe(e){let t=e&&typeof e==`object`?e:{};return{lookMode:t.lookMode===`locked`?`locked`:`tethered`,invertY:!!t.invertY,sensitivity:Oe(t.sensitivity??Ee.sensitivity),autoLevel:!!t.autoLevel,medium:Number.isInteger(t.medium)&&t.medium>=0&&t.medium<=4?t.medium:0,cameraMode:we.includes(t.cameraMode)?t.cameraMode:Ee.cameraMode,chaseDist:ke(t.chaseDist??Ee.chaseDist),chaseHeight:Ae(t.chaseHeight??Ee.chaseHeight),camStiffness:je(t.camStiffness??Ee.camStiffness),camFov:Me(t.camFov??Ee.camFov),camRollLock:t.camRollLock===void 0?Ee.camRollLock:!!t.camRollLock,speedFovKick:t.speedFovKick===void 0?Ee.speedFovKick:!!t.speedFovKick,audioMaster:De(t.audioMaster,Ee.audioMaster),audioSfx:De(t.audioSfx,Ee.audioSfx),audioAmbience:De(t.audioAmbience,Ee.audioAmbience),audioMusic:De(t.audioMusic,Ee.audioMusic),audioHrtf:t.audioHrtf===void 0?Ee.audioHrtf:!!t.audioHrtf}}function Fe(e=typeof localStorage<`u`?localStorage:null){try{if(!e||typeof e.getItem!=`function`)return{...Ee};let t=e.getItem(Ce);return t?Pe(JSON.parse(t)):{...Ee}}catch{return{...Ee}}}function Ie(e,t=typeof localStorage<`u`?localStorage:null){let n=Pe(e);try{t&&typeof t.setItem==`function`&&t.setItem(Ce,JSON.stringify(n))}catch{}return n}function Le(e,t,{invertY:n=!1,sensitivity:r=1,deadzone:i=.085,maxRadius:a=.88}={}){let o=Math.hypot(e,t);if(o<=i)return{yawRate:0,pitchRate:0,deflected:!1,clampedX:e,clampedY:t,mag:0};let s=Math.min(o,a),c=e/o,l=t/o,u=Math.max(0,Math.min(1,(s-i)/Math.max(.01,a-i))),d=u*(.42+.58*u)*Oe(r),f=n?1:-1;return{yawRate:-c*d*1.15,pitchRate:l*f*d*1.05,deflected:!0,clampedX:c*s,clampedY:l*s,mag:u}}function Re(e,t,{invertY:n=!1,sensitivity:r=1,baseScale:i=.0024}={}){let a=Oe(r)*i,o=n?1:-1;return{dPitch:t*o*a,dYaw:-e*a,walkYawDelta:e*a,walkPitchDelta:t*o*a}}function ze(e,t,n=.15){let r=Number.isFinite(e)?e:0,i=Number.isFinite(t)?t:0,a=Math.hypot(r,i);if(a<=n)return{x:0,y:0,mag:0};let o=Math.min(1,(a-n)/(1-n)),s=o*(.45+.55*o);return{x:r/a*s,y:i/a*s,mag:o}}function Be(e,t,n=.25){if(!e||!e.buttons||!e.buttons[t])return!1;let r=e.buttons[t];return!!(r.pressed||typeof r.value==`number`&&r.value>n)}function Ve(e,{invertY:t=!1,sensitivity:n=1}={}){let r=null;if(e)for(let t=0;t<e.length;t++){let n=e[t];if(n&&n.connected){r=n;break}}if(!r)return{connected:!1,id:``,thrust:0,strafe:0,vert:0,yaw:0,pitch:0,roll:0,firePrimary:!1,fireOrb:!1,flare:!1,cycleMedium:!1,toggleAutoLevel:!1,toggleInvertY:!1,toggleOptions:!1,confirm:!1};let i=r.axes||[],a=ze(i[0]||0,i[1]||0,.15),o=ze(i[2]||0,i[3]||0,.14),s=Oe(n),c=t?1:-1,l=Be(r,0),u=Be(r,1),d=Be(r,2),f=Be(r,3),p=Be(r,4),m=Be(r,5),h=Be(r,6,.22),g=Be(r,7,.22),_=Be(r,9),v=Be(r,12),y=Be(r,13);return{connected:!0,id:String(r.id||`GAMEPAD`).slice(0,32),thrust:-a.y,strafe:a.x,vert:!!l-+!!u,yaw:-o.x*1.15*s,pitch:o.y*c*1.08*s,roll:!!p-+!!m,firePrimary:g,fireOrb:h,flare:f,cycleMedium:d,toggleAutoLevel:v,toggleInvertY:y,toggleOptions:_,confirm:l}}var He=Object.freeze({FIRST_PERSON:`first_person`,CHASE:`third_person_chase`,WIDE:`third_person_wide`,ORBIT:`third_person_orbit`}),J=Object.freeze({[He.FIRST_PERSON]:Object.freeze({distScale:0,heightScale:0,lookAheadDist:16,lookAheadUp:0,fovOffset:0,velLagScale:0,stiffnessScale:1}),[He.CHASE]:Object.freeze({distScale:1,heightScale:1,lookAheadDist:14,lookAheadUp:.35,fovOffset:0,velLagScale:.055,stiffnessScale:1}),[He.WIDE]:Object.freeze({distScale:1.38,heightScale:1.22,lookAheadDist:16.5,lookAheadUp:.45,fovOffset:4,velLagScale:.07,stiffnessScale:.88}),[He.ORBIT]:Object.freeze({distScale:1.15,heightScale:.35,lookAheadDist:0,lookAheadUp:0,fovOffset:0,velLagScale:0,stiffnessScale:1,idleYawSpeed:.32,minDist:3.5,maxDist:18,minPitch:-1.15,maxPitch:1.15})});function Ue(e,t,n){return e<t?t:e>n?n:e}function Y(e,t,n){return[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n]}function We(e,t){return!Array.isArray(e)||e.length<3?[t[0],t[1],t[2]]:[Number.isFinite(e[0])?e[0]:t[0],Number.isFinite(e[1])?e[1]:t[1],Number.isFinite(e[2])?e[2]:t[2]]}function Ge(e,t){let n=We(e,t),r=Math.hypot(n[0],n[1],n[2]);return r<1e-6?[t[0],t[1],t[2]]:[n[0]/r,n[1]/r,n[2]/r]}function Ke(e){let t=Ge(e?.fwd,[0,0,-1]),n=Ge(e?.up,[0,1,0]),r=q.cross(t,n);if(q.len(r)<1e-5){let e=Math.abs(t[1])<.9?[0,1,0]:[1,0,0];r=q.cross(t,e)}r=q.norm(r);let i=q.norm(q.cross(r,t));return{fwd:t,right:r,up:i}}function qe(e,t,n=[0,1,0]){let r=Ge(e,[0,0,-1]),i=q.cross(r,t);if(q.len(i)<1e-5&&(i=q.cross(r,n)),q.len(i)<1e-5){let e=Math.abs(r[1])<.9?[0,1,0]:[1,0,0];i=q.cross(r,e)}i=q.norm(i);let a=q.norm(q.cross(i,r));return{fwd:r,right:i,up:a}}function Je(e,t){let n=q.len(e);if(n<=t||n<1e-6)return[e[0],e[1],e[2]];let r=t/n;return[e[0]*r,e[1]*r,e[2]*r]}function Ye(e=[0,0,0],t=null){let n=We(e,[0,0,0]),r=Ke(t);return{pos:n,lookAt:q.add(n,q.scale(r.fwd,14)),up:[...r.up],right:[...r.right],fwd:[...r.fwd],currentDist:Ee.chaseDist,currentFov:Ee.camFov,orbitYaw:0,orbitPitch:.22,orbitZoomOffset:0,velLag:[0,0,0],initialized:!1,_wallLimit:1/0}}function Xe(e,t,n,r=.85,i=20){let a=We(e,[0,0,0]),o=We(t,a);if(typeof n!=`function`)return{pos:o,clampedFrac:1,hitWall:!1};let s=q.sub(o,a);if(q.len(s)<1e-5)return{pos:o,clampedFrac:1,hitWall:!1};let c=Math.max(4,Math.floor(Number.isFinite(i)?i:20)),l=Number.isFinite(r)?Math.max(.05,r):.85,u=e=>[a[0]+s[0]*e,a[1]+s[1]*e,a[2]+s[2]*e],d=0;for(let e=1;e<=c;e++){let t=e/c,r=n(u(t));if(!Number.isFinite(r)||r<l){let e=d,r=t;for(let t=0;t<4;t++){let t=.5*(e+r),i=n(u(t));Number.isFinite(i)&&i>=l?e=t:r=t}return{pos:u(e),clampedFrac:e,hitWall:!0}}d=t}return{pos:o,clampedFrac:1,hitWall:!1}}function Ze(e,t,n){let r=q.dot(t.up,e),i=q.sub(t.up,q.scale(e,r)),a=q.len(i)>1e-5?q.norm(i):qe(e,t.up).up;if(!n)return a;let o=Ue((Math.max(Math.abs(e[1]),Math.abs(t.fwd[1]))-.72)/(.92-.72),0,1),s=1-o*o*(3-2*o);if(s<=1e-4)return a;let c=[-e[0]*e[1],1-e[1]*e[1],-e[2]*e[1]],l=q.len(c);if(l<1e-4)return a;let u=q.scale(c,1/l);if(s>=.999)return u;let d=[a[0]*(1-s)+u[0]*s,a[1]*(1-s)+u[1]*s,a[2]*(1-s)+u[2]*s];return q.len(d)<1e-4?a:q.norm(d)}function Qe(e,t,n,r,i,a,o){if((typeof e._wallLimit!=`number`||Number.isNaN(e._wallLimit))&&(e._wallLimit=1/0),!i)return e._wallLimit=t?n:1/0,Math.min(n,e._wallLimit);if(t){if(n<e._wallLimit)e._wallLimit=n;else{let t=Math.max(4.5,Math.min(a*.72,9)),r=1-Math.exp(-t*o);e._wallLimit+=(n-e._wallLimit)*r}}else if(Number.isFinite(e._wallLimit)){let t=Math.max(n,r),i=Math.max(4.5,Math.min(a*.72,9)),s=1-Math.exp(-i*o);e._wallLimit+=(t-e._wallLimit)*s,Math.abs(t-e._wallLimit)<.02&&(e._wallLimit=1/0)}return Math.min(n,e._wallLimit)}function $e({camState:e,shipPos:t,shipVel:n=[0,0,0],shipBasis:r,prefs:i=Ee,dt:a=.016,sdfFn:o=null,orbitDelta:s=null}={}){let c=e||Ye(t,r),l=We(t,[0,0,0]),u=We(n,[0,0,0]),d=Ke(r),f=Pe(i),p=Number.isFinite(a)?Ue(a,0,.1):.016,m=f.cameraMode,h=J[m]||J[He.CHASE],g=Me(f.camFov),_=Ue(Math.max(0,q.dot(u,d.fwd))/18,0,1),v=f.speedFovKick?8.5*_**1.2:0,y=g+h.fovOffset+v,b=c.initialized?1-Math.exp(-8*p):1;if(c.currentFov=c.initialized?c.currentFov+(y-c.currentFov)*b:y,m===He.FIRST_PERSON){let e=q.add(l,q.scale(d.fwd,h.lookAheadDist));return c.pos=[...l],c.lookAt=[...e],c.fwd=[...d.fwd],c.right=[...d.right],c.up=[...d.up],c.currentDist=0,c.velLag=[0,0,0],c._wallLimit=1/0,c.initialized=!0,{pos:[...l],lookAt:[...e],up:[...d.up],right:[...d.right],fwd:[...d.fwd],fov:c.currentFov,wallPullFrac:1,isThirdPerson:!1}}let x=ke(f.chaseDist),S=Ae(f.chaseHeight),C=je(f.camStiffness)*h.stiffnessScale,w=!!c.initialized,T=.9;if(m===He.ORBIT){let e=s&&Number.isFinite(s.dYaw)?s.dYaw:0,t=s&&Number.isFinite(s.dPitch)?s.dPitch:0,n=s&&Number.isFinite(s.dZoom)?s.dZoom:0;Math.abs(e)>1e-6?c.orbitYaw+=e:c.orbitYaw+=h.idleYawSpeed*p,c.orbitPitch=Ue(c.orbitPitch+t,h.minPitch,h.maxPitch),Number.isFinite(c.orbitZoomOffset)||(c.orbitZoomOffset=0);let r=Ue(x*h.distScale+c.orbitZoomOffset+n,h.minDist,h.maxDist);c.orbitZoomOffset=r-x*h.distScale;let i=Math.cos(c.orbitPitch),a=Math.sin(c.orbitPitch),u=Math.sin(c.orbitYaw),f=Math.cos(c.orbitYaw),m=[l[0]+u*i*r,l[1]+a*r,l[2]+f*i*r],g=w?1-Math.exp(-C*p):1,_=w?Y(c.pos,m,g):m,v=q.sub(_,l),y=q.len(v),b=y>1e-5?q.scale(v,1/y):[u*i,a,f*i],S=Xe(l,_,o,T,20),E=y*S.clampedFrac,D=Qe(c,S.hitWall,E,r,w,C,p),O=y>1e-5?q.add(l,q.scale(b,D)):[...l];if(typeof o==`function`&&D>1e-4){let e=o(O);(!Number.isFinite(e)||e<T)&&(O=Xe(l,O,o,T,8).pos,D=q.len(q.sub(O,l)),c._wallLimit=Math.min(c._wallLimit,D))}let k=[...l],A=q.sub(k,O),j=qe(q.len(A)>1e-5?q.norm(A):[...d.fwd],[0,1,0],d.up),M=y>1e-5?Ue(D/y,0,1):1;return c.pos=[...O],c.lookAt=[...k],c.fwd=[...j.fwd],c.right=[...j.right],c.up=[...j.up],c.currentDist=D,c.velLag=[0,0,0],c.initialized=!0,{pos:[...O],lookAt:[...k],up:[...j.up],right:[...j.right],fwd:[...j.fwd],fov:c.currentFov,wallPullFrac:M,isThirdPerson:!0}}let E=x*h.distScale,D=S*h.heightScale,O=E*.24,k=Je(q.scale(u,h.velLagScale),O),A=Math.max(3.5,Math.min(C*.55,7.5)),j=w?1-Math.exp(-A*p):1;c.velLag=w?Y(We(c.velLag,[0,0,0]),k,j):k;let M=[l[0]-d.fwd[0]*E+d.up[0]*D-c.velLag[0],l[1]-d.fwd[1]*E+d.up[1]*D-c.velLag[1],l[2]-d.fwd[2]*E+d.up[2]*D-c.velLag[2]],N=q.len(q.sub(M,l)),P=w?1-Math.exp(-C*p):1,F=w?Y(c.pos,M,P):M,I=q.sub(F,l),L=q.len(I),R=L>1e-5?q.scale(I,1/L):q.scale(d.fwd,-1),z=Xe(l,F,o,T,20),B=L*z.clampedFrac,V=Qe(c,z.hitWall,B,N,w,C,p),H=L>1e-5?q.add(l,q.scale(R,V)):[...l];if(typeof o==`function`&&V>1e-4){let e=o(H);(!Number.isFinite(e)||e<T)&&(H=Xe(l,H,o,T,8).pos,V=q.len(q.sub(H,l)),c._wallLimit=Math.min(c._wallLimit,V))}let U=[l[0]+d.fwd[0]*h.lookAheadDist+d.up[0]*h.lookAheadUp,l[1]+d.fwd[1]*h.lookAheadDist+d.up[1]*h.lookAheadUp,l[2]+d.fwd[2]*h.lookAheadDist+d.up[2]*h.lookAheadUp],W=q.sub(U,H),G=q.len(W)>1e-5?q.norm(W):[...d.fwd],ee=Ze(G,d,f.camRollLock),te;if(!w)te=ee;else{let e=Ge(c.up,ee);q.dot(e,ee)<-.98&&(e=Ge(q.add(e,q.scale(d.right,.2)),ee));let t=1-Math.exp(-C*p);te=Ge(Y(e,ee,t),ee)}let ne=qe(G,te,d.up),re=L>1e-5?Ue(V/L,0,1):1;return c.pos=[...H],c.lookAt=[...U],c.fwd=[...ne.fwd],c.right=[...ne.right],c.up=[...ne.up],c.currentDist=V,c.initialized=!0,{pos:[...H],lookAt:[...U],up:[...ne.up],right:[...ne.right],fwd:[...ne.fwd],fov:c.currentFov,wallPullFrac:re,isThirdPerson:!0}}function et(e,t,n,r){if(!e)return e;let i=Number.isFinite(t)?t:0,a=Number.isFinite(n)?n:0,o=Number.isFinite(r)?r:0;return Array.isArray(e.pos)&&(e.pos=[e.pos[0]+i,e.pos[1]+a,e.pos[2]+o]),Array.isArray(e.lookAt)&&(e.lookAt=[e.lookAt[0]+i,e.lookAt[1]+a,e.lookAt[2]+o]),e}function tt(e,t,n,r,i=!1){if(!e)return e;let a=Number.isFinite(r)?r:Array.isArray(t)&&Array.isArray(n)?n[2]-t[2]:0,o=Array.isArray(t)&&Array.isArray(n)?n[0]-t[0]:0,s=Array.isArray(t)&&Array.isArray(n)?n[1]-t[1]:0;return Array.isArray(e.pos)&&(e.pos=[e.pos[0]+o,e.pos[1]+s,e.pos[2]+a]),Array.isArray(e.lookAt)&&(e.lookAt=[e.lookAt[0]+o,e.lookAt[1]+s,e.lookAt[2]+a]),e}function nt({shipPos:e,shipBasis:t,maxDist:n=90,sdfFn:r=null,targets:i=[]}={}){let a=We(e,[0,0,0]),o=Ge(t?.fwd,[0,0,-1]),s=Math.max(1,Number.isFinite(n)?n:90),c=!1,l=s;if(typeof r==`function`){let e=.35,t=0,n=Math.min(.5,s);for(let i=0;i<96;i++){let i=r(q.add(a,q.scale(o,n)));if(!Number.isFinite(i))break;if(i<=e){let i=t,s=n;for(let t=0;t<4;t++){let t=.5*(i+s),n=r(q.add(a,q.scale(o,t)));Number.isFinite(n)&&n>e?i=t:s=t}l=s,c=!0;break}if(n>=s)break;t=n;let u=Math.max(.25,Math.min((i-e)*.75,2.2));n=Math.min(s,n+u)}}let u=c?l:s,d=null,f=1/0,p=1/0;if(Array.isArray(i))for(let e=0;e<i.length;e++){let t=i[e];if(!t||t.alive===!1||t.active===!1)continue;let n=t.pos||t.center;if(!Array.isArray(n)||n.length<3||!Number.isFinite(n[0])||!Number.isFinite(n[1])||!Number.isFinite(n[2]))continue;let r=[n[0],n[1],n[2]],s=q.sub(r,a),c=q.dot(s,o);if(c<=.5||c>u+4)continue;let l=(Number.isFinite(t.radius)?Math.max(.25,t.radius):1.8)+Math.min(1.6,.45+c*.015),m=q.dot(s,s),h=Math.max(0,m-c*c);if(h>l*l)continue;let g=Math.sqrt(Math.max(0,l*l-h)),_=Math.max(.5,c-g);_<=u&&_<f&&(f=_,p=Math.sqrt(m),d=[r[0],r[1],r[2]])}return d?{point:d,dist:p,hitKind:`target`}:c?{point:q.add(a,q.scale(o,l)),dist:l,hitKind:`wall`}:{point:q.add(a,q.scale(o,s)),dist:s,hitKind:`horizon`}}var rt=Object.freeze({hullMetallic:.86,hullRoughness:.28,hullWear:.32,cupolaOpacity:.72,ampGlow:1,bankSpring:1}),it=Object.freeze({cheyenne:{keyDir:[.35,.9,.28],keyCol:[1.35,1.42,1.52],fillDir:[-.65,.42,-.62],fillCol:[.46,.62,.82],bounceCol:[.3,.38,.48],envTop:[.76,.84,.96],envHorizon:[.22,.28,.36],envBottom:[.14,.17,.21],accentCol:[.26,.88,1]},volcanic:{keyDir:[.25,.86,.44],keyCol:[.95,.78,.64],fillDir:[-.6,-.35,-.7],fillCol:[1.25,.42,.16],bounceCol:[1.15,.36,.12],envTop:[.34,.36,.44],envHorizon:[.42,.2,.14],envBottom:[.85,.26,.08],accentCol:[.34,.86,1]},ossuary:{keyDir:[.45,.82,.35],keyCol:[1.38,1.02,.62],fillDir:[-.72,.25,-.64],fillCol:[.68,.48,.32],bounceCol:[.58,.36,.2],envTop:[.66,.54,.38],envHorizon:[.34,.24,.18],envBottom:[.26,.16,.12],accentCol:[.38,.92,.86]},livingCore:{keyDir:[.3,.88,.36],keyCol:[1.28,.56,.88],fillDir:[-.68,.22,-.7],fillCol:[.26,.94,.78],bounceCol:[.82,.22,.54],envTop:[.52,.24,.58],envHorizon:[.28,.14,.32],envBottom:[.46,.14,.36],accentCol:[.2,.98,.78]}}),at=`
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;
varying vec3 vLocalNorm;
varying vec2 vUv;

void main() {
  vUv = uv;
  vLocalPos = position;
  vLocalNorm = normalize(normal);
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,ot=`
precision highp float;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;
varying vec3 vLocalNorm;
varying vec2 vUv;

uniform float uTime;
uniform float uMetallic;
uniform float uRoughness;
uniform float uWear;
uniform float uAmpGlow;
uniform float uBoost;
uniform float uDamageHeat;
uniform float uMaterialKind; // 0.0 = gunmetal hull, 1.0 = dark titanium trim, 2.0 = copper-titanium choke
uniform vec3 uBaseTint;

uniform vec3 uKeyLightDir;
uniform vec3 uKeyLightCol;
uniform vec3 uFillLightDir;
uniform vec3 uFillLightCol;
uniform vec3 uBounceCol;
uniform vec3 uEnvTopCol;
uniform vec3 uEnvHorizonCol;
uniform vec3 uEnvBottomCol;
uniform vec3 uAccentCol;

uniform vec3 uShieldHitDir;
uniform float uShieldHitTime;
uniform float uShieldHitStrength;

const float PI = 3.14159265359;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise2(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

float fbm2(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise2(p);
    p = m * p * 2.04;
    a *= 0.5;
  }
  return v;
}

float distGGX(float ndh, float rough) {
  float a = rough * rough;
  float a2 = a * a;
  float d = (ndh * ndh) * (a2 - 1.0) + 1.0;
  return a2 / max(PI * d * d, 0.0001);
}

float geomSchlick(float ndv, float rough) {
  float r = rough + 1.0;
  float k = (r * r) / 8.0;
  return ndv / max(ndv * (1.0 - k) + k, 0.0001);
}

float geomSmith(float ndv, float ndl, float rough) {
  return geomSchlick(ndv, rough) * geomSchlick(ndl, rough);
}

vec3 fresnelSchlick(float cosTheta, vec3 F0) {
  return F0 + (1.0 - F0) * pow(clamp(1.0 - cosTheta, 0.0, 1.0), 5.0);
}

vec3 evalStudioEnv(vec3 R, float rough) {
  float y = clamp(R.y, -1.0, 1.0);
  vec3 baseEnv = (y >= 0.0)
    ? mix(uEnvHorizonCol, uEnvTopCol, pow(y, 0.65))
    : mix(uEnvHorizonCol, uEnvBottomCol, pow(-y, 0.72));

  // Overhead Cheyenne hangar fluorescent strip-light reflections
  float stripCoord = sin(R.x * 7.5) * cos(R.z * 2.8);
  float overheadMask = smoothstep(0.32, 0.86, y);
  float sharpStrip = smoothstep(0.56 - rough * 0.28, 0.92, stripCoord) * overheadMask;
  float broadBand = smoothstep(0.18, 0.78, abs(sin(R.z * 4.2 + 0.4))) * smoothstep(0.08, 0.55, y);

  // Subtle horizon studio softbox rim bands
  float horizonRim = exp(-abs(y - 0.08) * (7.5 - rough * 3.5)) * (0.55 + 0.45 * sin(R.x * 3.2 + R.z * 2.1));

  vec3 env = baseEnv;
  env += uKeyLightCol * (sharpStrip * (1.35 - rough * 0.85) + broadBand * 0.24);
  env += uFillLightCol * horizonRim * (0.62 - rough * 0.28);
  env += uBounceCol * smoothstep(0.05, -0.78, y) * 0.55;
  return env;
}

vec3 evalLight(vec3 N, vec3 V, vec3 L, vec3 lightCol, vec3 albedo, float metallic, float rough, vec3 F0) {
  float ndl = max(dot(N, L), 0.0);
  if (ndl <= 0.0001) return vec3(0.0);
  vec3 H = normalize(V + L);
  float ndv = max(dot(N, V), 0.001);
  float ndh = max(dot(N, H), 0.0);
  float hdv = max(dot(H, V), 0.0);

  float D = distGGX(ndh, rough);
  float G = geomSmith(ndv, ndl, rough);
  vec3 F = fresnelSchlick(hdv, F0);

  vec3 spec = (D * G * F) / max(4.0 * ndv * ndl, 0.001);
  vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
  return (kD * albedo / PI + spec) * lightCol * ndl;
}

void main() {
  vec3 N = normalize(vWorldNorm);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 Lp = vLocalPos;
  vec3 Ln = normalize(vLocalNorm);

  float r = length(Lp.xz);
  float ang = atan(Lp.x, -Lp.z); // 0 along -Z forward, +/-PI aft

  // Procedural polar aerospace paneling (concentric rings + radial seams + inspection hatches)
  float seamMask = 0.0;
  float panelId = 0.0;
  float edgeSheen = 0.0;
  float brushGrain = 0.0;

  if (uMaterialKind < 0.5) {
    // Concentric panel seam radii matching 1989 Groom Lake S-4 aerospace skin
    float rSeam1 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 1.485));
    float rSeam2 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 1.240));
    float rSeam3 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 0.975));
    float rSeam4 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 0.835));
    float rSeam5 = 1.0 - smoothstep(0.0035, 0.011, abs(r - 0.520));
    float ringSeams = max(max(rSeam1, rSeam2), max(max(rSeam3, rSeam4), rSeam5));

    // Radial panel seams (12 outer sectors, 6 inner sectors, staggered like machined hull plates)
    float outerZone = smoothstep(0.95, 0.99, r) * (1.0 - smoothstep(1.48, 1.52, r));
    float midZone   = smoothstep(0.50, 0.54, r) * (1.0 - smoothstep(0.96, 1.00, r));
    float rad12 = abs(fract((ang / (2.0 * PI)) * 12.0 + 0.5) - 0.5) * (r * 0.52);
    float rad6  = abs(fract((ang / (2.0 * PI)) * 6.0 + 0.25) - 0.5) * (r * 1.04);
    float radSeams = max(
      (1.0 - smoothstep(0.0035, 0.011, rad12)) * outerZone,
      (1.0 - smoothstep(0.0035, 0.011, rad6)) * midZone
    );

    // Subtle recessed hexagonal maintenance access ports at 60-degree intervals
    float sector6 = fract((ang / (2.0 * PI)) * 6.0 + 0.0833) - 0.5;
    vec2 hatchUv = vec2(sector6 * r * 1.05, r - 1.355);
    float hatchBox = max(abs(hatchUv.x) - 0.055, abs(hatchUv.y) - 0.042);
    float hatchSeam = (1.0 - smoothstep(0.002, 0.009, abs(hatchBox))) * step(0.0, Lp.y);

    // Micro fastener dimples along concentric rings
    float rivetAng = fract((ang / (2.0 * PI)) * 72.0);
    float rivetR = min(abs(r - 1.215), abs(r - 1.000));
    float rivetD = length(vec2((rivetAng - 0.5) * r * 0.087, rivetR));
    float rivets = (1.0 - smoothstep(0.004, 0.009, rivetD)) * 0.45;

    seamMask = clamp(max(max(ringSeams, radSeams), max(hatchSeam, rivets)), 0.0, 1.0);

    // Subtle per-plate tonal variation so individual gunmetal plates catch light distinctly
    float ringIdx = floor(r * 3.8);
    float secIdx = floor(((ang + PI) / (2.0 * PI)) * (r > 0.975 ? 12.0 : 6.0));
    panelId = hash21(vec2(ringIdx * 7.3 + 1.1, secIdx * 3.7 + step(0.0, Lp.y) * 19.0));

    // Lathe-turned radial micro-brushed titanium finish
    float fineRing = noise2(vec2(r * 130.0, ang * 6.0));
    float microBrush = noise2(vec2(r * 320.0, ang * 2.0));
    brushGrain = (fineRing * 0.6 + microBrush * 0.4) - 0.5;

    // Bevel ridge edge sheen (equatorial knife lip, deck shoulder, cupola collar)
    float eqLip = 1.0 - smoothstep(0.0, 0.075, abs(r - 1.525));
    float shEdge = 1.0 - smoothstep(0.0, 0.045, abs(r - 0.965));
    float colEdge = 1.0 - smoothstep(0.0, 0.038, abs(r - 0.825));
    edgeSheen = clamp(max(eqLip, max(shEdge * 0.85, colEdge * 0.9)), 0.0, 1.0);
  } else {
    // Hardware trim / waveguide horn lathe brushing
    brushGrain = (noise2(vec2(Lp.y * 140.0 + r * 95.0, ang * 5.0)) - 0.5);
    edgeSheen = pow(1.0 - abs(Ln.y), 2.5) * 0.35;
  }

  // Procedural surface weathering & streaked aerospace patina
  float macroNoise = fbm2(vec2(ang * 2.6 + 1.3, r * 3.4 + Lp.y * 2.2));
  float streakNoise = fbm2(vec2(ang * 9.0, r * 1.8));
  float grime = smoothstep(0.42, 0.82, macroNoise * 0.65 + streakNoise * 0.35) * uWear;
  float seamGrime = seamMask * (0.45 + 0.55 * uWear);

  // Subtle normal perturbation from panel seams & radial lathe brushing using screen-space derivatives
  float bumpH = -seamMask * 0.018 + brushGrain * 0.0022 - grime * 0.003;
  vec3 dPosX = dFdx(vWorldPos);
  vec3 dPosY = dFdy(vWorldPos);
  float dHx = dFdx(bumpH);
  float dHy = dFdy(bumpH);
  vec3 surfGrad = cross(dPosY, N) * dHx + cross(N, dPosX) * dHy;
  float det = dot(dPosX, cross(dPosY, N));
  vec3 Np = (abs(det) > 1e-7) ? normalize(N - surfGrad * (0.35 / max(abs(det), 1e-5)) * sign(det)) : N;
  N = normalize(mix(N, Np, 0.55));

  // Base PBR material albedo, metallic, roughness
  vec3 albedo = uBaseTint;
  if (uMaterialKind < 0.5) {
    // Rich anodized gunmetal / brushed pewter aerospace skin with subtle per-panel tonal contrast
    vec3 coolPewter = vec3(0.24, 0.27, 0.31);
    vec3 warmGunmetal = vec3(0.14, 0.16, 0.19);
    albedo = mix(warmGunmetal, coolPewter, 0.20 + panelId * 0.72);
    // Subtle dark oil weathering streaks & recessed seam occlusion
    vec3 grimeTint = vec3(0.06, 0.055, 0.05);
    albedo = mix(albedo, grimeTint, grime * 0.44);
    albedo *= (1.0 - seamGrime * 0.68);
    // Brightened raw titanium edge wear along beveled lips
    albedo = mix(albedo, vec3(0.56, 0.61, 0.68), edgeSheen * (0.24 + 0.48 * uWear));
    albedo += vec3(brushGrain * 0.032);
  } else if (uMaterialKind < 1.5) {
    albedo = mix(uBaseTint * 0.55, uBaseTint * 0.92, edgeSheen * (0.3 + 0.4 * uWear));
    albedo *= (1.0 - grime * 0.25);
  } else {
    // Copper-titanium inductive choke rings on gravity amplifiers
    albedo = mix(vec3(0.52, 0.30, 0.18), vec3(0.74, 0.48, 0.28), edgeSheen * 0.5 + brushGrain * 0.2);
  }

  float metallic = clamp(uMetallic * (uMaterialKind < 0.5 ? 1.0 : 0.94) - grime * 0.24 - seamGrime * 0.45, 0.08, 0.98);
  float rough = clamp(
    uRoughness + (uMaterialKind > 0.5 && uMaterialKind < 1.5 ? 0.08 : 0.0)
    + (panelId - 0.5) * 0.08
    + brushGrain * 0.06
    + grime * 0.28
    + seamGrime * 0.34
    - edgeSheen * 0.10 * uWear,
    0.07, 0.94
  );

  vec3 F0 = mix(vec3(0.04), albedo, metallic);
  float ndv = max(dot(N, V), 0.001);

  // Direct lights (Key + Fill + crisp Aerospace Rim light)
  vec3 Lkey = normalize(uKeyLightDir);
  vec3 Lfill = normalize(uFillLightDir);
  vec3 Lrim = normalize(vec3(-Lkey.x * 0.85, 0.38, -Lkey.z * 0.85));

  vec3 Lo = vec3(0.0);
  Lo += evalLight(N, V, Lkey, uKeyLightCol * 1.15, albedo, metallic, rough, F0);
  Lo += evalLight(N, V, Lfill, uFillLightCol * 0.78, albedo, metallic, rough, F0);
  Lo += evalLight(N, V, Lrim, mix(uFillLightCol, uAccentCol, 0.50) * 0.65, albedo, metallic, rough, F0);

  // Procedural IBL reflection (multi-level roughness approximation)
  vec3 R = reflect(-V, N);
  vec3 envSpec = evalStudioEnv(R, rough);
  vec3 envDiff = evalStudioEnv(N, 0.92);
  vec3 F_ibl = F0 + (max(vec3(1.0 - rough), F0) - F0) * pow(clamp(1.0 - ndv, 0.0, 1.0), 5.0);
  vec3 kD_ibl = (1.0 - F_ibl) * (1.0 - metallic);

  // Cavity AO near cupola base, equatorial seam, and ventral amplifier wells
  float cavityAO = 1.0 - seamMask * 0.42;
  cavityAO *= 1.0 - 0.28 * (1.0 - smoothstep(0.0, 0.14, abs(r - 0.80))) * step(0.24, Lp.y);
  cavityAO *= 1.0 - 0.30 * smoothstep(-0.18, -0.34, Lp.y) * smoothstep(0.95, 0.35, r);

  vec3 ambient = (kD_ibl * albedo * envDiff * 0.36 + F_ibl * envSpec * (0.72 - rough * 0.36)) * cavityAO;
  vec3 hdrCol = ambient + Lo;

  // Ventral Element-115 Gravity Amplifier cyan bounce illumination onto lower hull & sockets
  if (Lp.y < 0.04) {
    float bellyMask = smoothstep(0.04, -0.22, Lp.y);
    float d0 = length(Lp.xz - vec2(0.0, 0.72));
    float d1 = length(Lp.xz - vec2(-0.6235, -0.36));
    float d2 = length(Lp.xz - vec2(0.6235, -0.36));
    float ampNear = exp(-d0 * 4.2) + exp(-d1 * 4.2) + exp(-d2 * 4.2);
    vec3 ampCol = mix(vec3(0.14, 0.72, 1.0), vec3(0.42, 0.90, 1.0), uBoost * 0.55);
    hdrCol += ampCol * ampNear * bellyMask * (0.20 + 0.28 * uBoost) * uAmpGlow * (0.35 + 0.65 * albedo);
  }

  // Subtle equatorial plasma spill light onto inner beveled lip
  float eqSpill = exp(-abs(Lp.y) * 32.0) * smoothstep(1.38, 1.54, r);
  vec3 haloTint = mix(uAccentCol, vec3(0.58, 0.42, 1.0), uBoost * 0.65);
  hdrCol += haloTint * eqSpill * (0.14 + 0.58 * uBoost) * uAmpGlow;

  // Dynamic thermal damage / overheat glow along panel seams and forward hull
  if (uDamageHeat > 0.005) {
    float heatNoise = fbm2(vec2(ang * 4.5 + uTime * 0.3, r * 5.2));
    float hotMask = clamp(seamMask * 0.85 + smoothstep(0.45, 0.85, heatNoise) * 0.65, 0.0, 1.0);
    vec3 heatCol = mix(vec3(1.1, 0.24, 0.04), vec3(1.8, 0.78, 0.18), hotMask);
    hdrCol += heatCol * hotMask * uDamageHeat * (1.2 + 0.3 * sin(uTime * 11.0));
  }

  // Expanding radial cyan/emerald shield impact ripple across the hull
  if (uShieldHitTime >= 0.0 && uShieldHitTime < 1.35 && uShieldHitStrength > 0.005) {
    vec3 hitDir = normalize(uShieldHitDir);
    vec3 localDir = normalize(Lp + vec3(0.0001));
    float angDist = acos(clamp(dot(localDir, hitDir), -1.0, 1.0)); // 0..PI
    float waveFront = uShieldHitTime * 3.6;
    float fade = exp(-uShieldHitTime * 2.55) * uShieldHitStrength;
    float leadRing = exp(-pow((angDist - waveFront) * 9.5, 2.0));
    float trailRing = exp(-pow((angDist - (waveFront - 0.34)) * 7.5, 2.0)) * 0.55;
    float rippleOsc = (0.5 + 0.5 * sin((angDist - waveFront) * 28.0)) * smoothstep(waveFront + 0.18, waveFront - 0.65, angDist) * smoothstep(waveFront - 1.1, waveFront - 0.15, angDist);

    // Subtle holographic hex/lattice shimmer inside the shockwave
    float lat = 0.55 + 0.45 * sin(ang * 24.0 + r * 14.0) * cos(r * 22.0 - uTime * 8.0);
    float fresRim = pow(1.0 - ndv, 2.2);
    vec3 shieldCol = mix(vec3(0.10, 0.96, 0.74), vec3(0.45, 0.88, 1.0), leadRing);
    float intensity = (leadRing * 1.45 + trailRing * 0.85 + rippleOsc * 0.45 * lat + fresRim * 0.35 * smoothstep(1.3, 0.0, angDist - waveFront)) * fade;
    hdrCol += shieldCol * intensity;
  }

  // Output alpha = 0.0 so area51DescentEngine SSR never treats the saucer hull as a floor!
  gl_FragColor = vec4(hdrCol, 0.0);
}
`,st=`
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;

void main() {
  vLocalPos = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,ct=`
precision highp float;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;

uniform float uTime;
uniform float uCupolaOpacity;
uniform float uBoost;
uniform float uAmpGlow;
uniform vec3 uKeyLightDir;
uniform vec3 uKeyLightCol;
uniform vec3 uFillLightCol;
uniform vec3 uEnvTopCol;
uniform vec3 uEnvHorizonCol;
uniform vec3 uAccentCol;
uniform vec3 uShieldHitDir;
uniform float uShieldHitTime;
uniform float uShieldHitStrength;

void main() {
  vec3 N = normalize(vWorldNorm);
  vec3 V = normalize(cameraPosition - vWorldPos);
  vec3 R = reflect(-V, N);
  float ndv = max(dot(N, V), 0.001);

  // High-gloss smoked obsidian glass Fresnel (razor-sharp mirror grazing reflections, dark mineral center)
  float fres = 0.055 + 0.945 * pow(1.0 - ndv, 4.4);

  // Crisp studio/hangar overhead fluorescent strip reflections on the smooth obsidian dome
  float strip = smoothstep(0.76, 0.97, sin(R.x * 7.2) * cos(R.z * 2.6)) * smoothstep(0.32, 0.86, R.y);
  float keySpec = pow(max(dot(N, normalize(V + normalize(uKeyLightDir))), 0.0), 180.0);
  float softSpec = pow(max(dot(N, normalize(V + normalize(uKeyLightDir))), 0.0), 28.0);
  vec3 envRefl = mix(uEnvHorizonCol * 0.45, uEnvTopCol * 0.65, clamp(R.y * 0.5 + 0.5, 0.0, 1.0));
  envRefl += uKeyLightCol * (strip * 1.45 + keySpec * 2.4 + softSpec * 0.22);

  vec3 glassBody = vec3(0.008, 0.013, 0.022);
  float baseGlow = exp(-max(0.0, vLocalPos.y - 0.335) * 18.0);
  vec3 col = glassBody + envRefl * (0.06 + fres * 0.95);
  col += uAccentCol * (baseGlow * 0.24 + fres * 0.14) * (0.75 + 0.45 * uBoost) * uAmpGlow;

  // Shield ripple crosses the cupola cleanly too
  if (uShieldHitTime >= 0.0 && uShieldHitTime < 1.35 && uShieldHitStrength > 0.005) {
    float angDist = acos(clamp(dot(normalize(vLocalPos), normalize(uShieldHitDir)), -1.0, 1.0));
    float waveFront = uShieldHitTime * 3.6;
    float fade = exp(-uShieldHitTime * 2.55) * uShieldHitStrength;
    float ring = exp(-pow((angDist - waveFront) * 9.5, 2.0));
    col += vec3(0.18, 0.98, 0.82) * ring * fade * 1.65;
  }

  // Dark smoked glass opacity thickening at grazing Fresnel angles while keeping 3-arch interior visible
  float alpha = clamp(mix(uCupolaOpacity * 0.62, 0.94, fres) + uCupolaOpacity * 0.22, 0.14, 0.95);
  gl_FragColor = vec4(col, alpha);
}
`,lt=`
varying vec3 vLocalPos;
varying vec2 vUv;
void main() {
  vLocalPos = position;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,ut=`
precision highp float;

varying vec3 vLocalPos;
varying vec2 vUv;

uniform float uTime;
uniform float uBoost;
uniform float uAmpGlow;
uniform vec3 uAccentCol;

const float PI = 3.14159265359;

float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a, ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-5), 0.0, 1.0);
  return length(pa - ba * h);
}

// Procedural S-4 Alien Edge-Glyphs (matching the 1st-person transparent arch symbology)
float evalAlienGlyph(vec2 p, float id) {
  float d = 1e5;
  int kind = int(mod(id, 6.0));
  if (kind == 0) {
    // Bifurcated diamond chevron + center dot
    d = min(d, segDist(p, vec2(-0.30, -0.22), vec2(0.0, 0.30)));
    d = min(d, segDist(p, vec2(0.30, -0.22), vec2(0.0, 0.30)));
    d = min(d, segDist(p, vec2(-0.18, -0.28), vec2(0.18, -0.28)));
    d = min(d, length(p - vec2(0.0, -0.04)) - 0.065);
  } else if (kind == 1) {
    // Split ring + vertical spine
    float ring = abs(length(p) - 0.24);
    if (abs(p.x) < 0.09 && p.y < 0.0) ring = 1.0;
    d = min(d, ring);
    d = min(d, segDist(p, vec2(0.0, -0.32), vec2(0.0, 0.32)));
    d = min(d, length(p - vec2(0.0, 0.33)) - 0.05);
  } else if (kind == 2) {
    // Three-pronged tuning fork glyph
    d = min(d, segDist(p, vec2(-0.26, 0.28), vec2(-0.26, -0.08)));
    d = min(d, segDist(p, vec2(0.26, 0.28), vec2(0.26, -0.08)));
    d = min(d, segDist(p, vec2(-0.26, -0.08), vec2(0.26, -0.08)));
    d = min(d, segDist(p, vec2(0.0, -0.32), vec2(0.0, 0.24)));
  } else if (kind == 3) {
    // Stepped orbital sigil
    d = min(d, segDist(p, vec2(-0.30, 0.22), vec2(0.30, 0.22)));
    d = min(d, segDist(p, vec2(-0.24, -0.22), vec2(0.24, -0.22)));
    d = min(d, segDist(p, vec2(-0.18, 0.22), vec2(0.18, -0.22)));
    d = min(d, length(p - vec2(-0.26, -0.02)) - 0.055);
    d = min(d, length(p - vec2(0.26, 0.02)) - 0.055);
  } else if (kind == 4) {
    // Triangle apex + inverted crescent bar
    d = min(d, segDist(p, vec2(0.0, 0.30), vec2(-0.28, -0.18)));
    d = min(d, segDist(p, vec2(0.0, 0.30), vec2(0.28, -0.18)));
    d = min(d, segDist(p, vec2(-0.28, -0.18), vec2(0.28, -0.18)));
    d = min(d, segDist(p, vec2(-0.16, -0.30), vec2(0.16, -0.30)));
  } else {
    // Dual parallel chevrons + core orb
    d = min(d, segDist(p, vec2(-0.26, 0.26), vec2(0.0, 0.02)));
    d = min(d, segDist(p, vec2(0.26, 0.26), vec2(0.0, 0.02)));
    d = min(d, segDist(p, vec2(-0.22, -0.26), vec2(0.0, -0.06)));
    d = min(d, segDist(p, vec2(0.22, -0.26), vec2(0.0, -0.06)));
    d = min(d, length(p - vec2(0.0, 0.24)) - 0.055);
  }
  return d;
}

void main() {
  float ang = atan(vLocalPos.x, -vLocalPos.z); // -PI..PI
  float uWrap = fract((ang + PI) / (2.0 * PI));
  float cells = 24.0;
  float cellId = floor(uWrap * cells);
  vec2 cellUv = vec2(fract(uWrap * cells) - 0.5, vUv.y - 0.5);

  float dGlyph = evalAlienGlyph(cellUv * vec2(1.05, 1.15), cellId);
  float stroke = 1.0 - smoothstep(0.032, 0.068, dGlyph);
  float halo = 1.0 - smoothstep(0.03, 0.16, dGlyph);

  // Fine upper and lower machined trim tracks bounding the glyphs
  float borderTrack = (1.0 - smoothstep(0.015, 0.042, abs(abs(cellUv.y) - 0.43))) * 0.72;

  // Symbiotic traveling energy wave circling the cupola collar
  float wave = 0.55 + 0.45 * sin(ang * 3.0 - uTime * (2.6 + uBoost * 4.5));
  float pulse = 0.85 + 0.15 * sin(uTime * 5.2 + cellId * 1.1);

  vec3 darkCollar = vec3(0.05, 0.065, 0.085);
  vec3 glyphCol = mix(uAccentCol, vec3(0.42, 1.0, 0.88), 0.35 + 0.35 * wave);
  glyphCol = mix(glyphCol, vec3(0.62, 0.58, 1.0), uBoost * 0.45);

  float emit = (stroke * 2.4 + halo * 0.55 + borderTrack * 0.65) * (0.72 + 0.58 * wave) * pulse * (0.85 + 0.55 * uBoost) * uAmpGlow;
  vec3 hdrCol = darkCollar + glyphCol * emit;

  gl_FragColor = vec4(hdrCol, 0.0);
}
`,dt=`
varying vec3 vLocalPos;
varying vec2 vUv;
void main() {
  vLocalPos = position;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,ft=`
precision highp float;

varying vec3 vLocalPos;
varying vec2 vUv;

uniform float uTime;
uniform float uBoost;
uniform float uAmpGlow;
uniform float uSpeed;
uniform vec3 uAccentCol;

void main() {
  float ang = atan(vLocalPos.x, -vLocalPos.z);
  float speedFac = clamp(uSpeed / 22.0, 0.0, 1.0);
  float energy = clamp(uBoost * 0.85 + speedFac * 0.45, 0.0, 1.35);

  // Traveling plasma field waves + standing harmonics inside the recessed equatorial slit
  float waveA = 0.5 + 0.5 * sin(ang * 6.0 - uTime * (3.2 + energy * 7.5));
  float waveB = 0.5 + 0.5 * cos(ang * 12.0 + uTime * (4.8 + energy * 9.0));
  float idlePulse = 0.78 + 0.22 * sin(uTime * 2.4 + ang * 2.0);
  float centerBand = 1.0 - smoothstep(0.08, 0.48, abs(vUv.y - 0.5));

  vec3 idleCol = mix(vec3(0.08, 0.68, 0.96), uAccentCol, 0.45);
  vec3 boostCol = mix(vec3(0.24, 0.90, 1.0), vec3(0.66, 0.30, 1.0), 0.55 + 0.45 * waveA);
  vec3 col = mix(idleCol, boostCol, clamp(energy, 0.0, 1.0));
  col = mix(col, vec3(0.86, 0.96, 1.0), centerBand * (0.25 + 0.45 * energy));

  float gain = (0.62 * idlePulse + energy * 1.65) * (0.65 + 0.35 * (waveA * 0.6 + waveB * 0.4)) * uAmpGlow;
  gl_FragColor = vec4(col * gain, 0.0);
}
`,pt=`
varying vec3 vNorm;
varying vec3 vViewDir;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vNorm = normalize(normalMatrix * normal);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`,mt=`
precision highp float;

varying vec3 vNorm;
varying vec3 vViewDir;
varying vec2 vUv;

uniform float uTime;
uniform float uThrottle;
uniform float uAmpGlow;
uniform vec3 uAccentCol;

void main() {
  float ndv = clamp(abs(dot(normalize(vNorm), normalize(vViewDir))), 0.0, 1.0);
  float core = pow(ndv, 0.95);
  float shimmer = 0.90 + 0.10 * sin(uTime * 19.0 + vUv.x * 18.0);
  vec3 edgeCol = mix(vec3(0.08, 0.62, 1.0), uAccentCol, 0.35);
  vec3 hotCore = vec3(0.84, 0.97, 1.0);
  vec3 col = mix(edgeCol, hotCore, core);
  float gain = (1.05 + uThrottle * 1.45) * uAmpGlow * shimmer;
  gl_FragColor = vec4(col * gain, 0.0);
}
`,ht=`
varying vec2 vUv;
varying vec3 vLocalPos;
void main() {
  vUv = uv;
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,gt=`
precision highp float;

varying vec2 vUv;
varying vec3 vLocalPos;

uniform float uTime;
uniform float uThrottle;
uniform float uAmpGlow;
uniform float uIsCone;

void main() {
  if (uIsCone > 0.5) {
    // Sleek translucent Cherenkov gravity-wave cone beneath waveguide horn (keeps core rings crisp!)
    float along = clamp(vUv.y, 0.0, 1.0); // 1 at top near horn, 0 at bottom tip
    float fade = pow(along, 2.1) * (1.0 - smoothstep(0.88, 1.0, along));
    float ripples = 0.55 + 0.45 * sin(along * 28.0 + uTime * (14.0 + uThrottle * 16.0));
    vec3 col = mix(vec3(0.06, 0.46, 0.98), vec3(0.45, 0.92, 1.0), along * 0.85);
    float alpha = fade * ripples * (0.09 + uThrottle * 0.18) * clamp(uAmpGlow, 0.1, 2.2);
    gl_FragColor = vec4(col * (0.85 + uThrottle * 0.65), alpha);
  } else {
    // Crisp concentric gravitational phase-distortion disc right below the amplifier bell mouth
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    if (r > 1.0) discard;
    float rings = 0.5 + 0.5 * sin(r * 24.0 - uTime * (11.0 + uThrottle * 14.0));
    float ringFocus = smoothstep(0.28, 0.90, rings);
    float edgeMask = smoothstep(1.0, 0.30, r) * smoothstep(0.08, 0.28, r);
    float centerGlow = exp(-r * r * 11.0);
    vec3 col = mix(vec3(0.08, 0.64, 1.0), vec3(0.72, 0.96, 1.0), centerGlow * 0.85 + ringFocus * 0.25);
    float alpha = (edgeMask * (0.14 + 0.34 * ringFocus) + centerGlow * 0.32) * (0.28 + uThrottle * 0.38) * clamp(uAmpGlow, 0.1, 2.2);
    gl_FragColor = vec4(col * (0.95 + uThrottle * 0.75), alpha);
  }
}
`,_t=`
varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;
void main() {
  vLocalPos = position;
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}
`,vt=`
precision highp float;

varying vec3 vWorldPos;
varying vec3 vLocalPos;
varying vec3 vWorldNorm;

uniform float uTime;
uniform vec3 uShieldHitDir;
uniform float uShieldHitTime;
uniform float uShieldHitStrength;

void main() {
  if (uShieldHitTime < 0.0 || uShieldHitTime > 1.35 || uShieldHitStrength < 0.005) discard;
  vec3 N = normalize(vWorldNorm);
  vec3 V = normalize(cameraPosition - vWorldPos);
  float ndv = abs(dot(N, V));
  float fres = pow(1.0 - ndv, 2.4);

  vec3 dir = normalize(vLocalPos + vec3(0.0001));
  float angDist = acos(clamp(dot(dir, normalize(uShieldHitDir)), -1.0, 1.0));
  float waveFront = uShieldHitTime * 3.6;
  float fade = exp(-uShieldHitTime * 2.4) * uShieldHitStrength;

  float ring = exp(-pow((angDist - waveFront) * 10.0, 2.0));
  float wake = smoothstep(waveFront + 0.14, waveFront - 0.15, angDist) * smoothstep(waveFront - 0.95, waveFront - 0.1, angDist);
  float ang = atan(vLocalPos.x, -vLocalPos.z);
  float hexGrid = 0.5 + 0.5 * sin(ang * 30.0) * cos(length(vLocalPos.xz) * 26.0 - uTime * 7.0);

  vec3 col = mix(vec3(0.08, 0.95, 0.74), vec3(0.55, 0.92, 1.0), ring);
  float alpha = clamp((ring * 0.82 + wake * (0.22 + 0.35 * hexGrid) + fres * 0.32 * (ring + wake)) * fade, 0.0, 0.92);
  if (alpha < 0.01) discard;
  gl_FragColor = vec4(col * (1.8 + ring * 1.6), alpha);
}
`;function yt(){let e=[new b(1.482,.016),new b(1.524,.017),new b(1.55,.025),new b(1.546,.043),new b(1.512,.064),new b(1.43,.09),new b(1.31,.122),new b(1.17,.16),new b(1.03,.2),new b(.972,.222),new b(.95,.244),new b(.895,.286),new b(.844,.324),new b(.816,.346),new b(.774,.344),new b(.754,.312)],t=new h(e,96);return t.computeVertexNormals(),t}function bt(){let e=[new b(0,-.314),new b(.32,-.31),new b(.46,-.296),new b(.68,-.274),new b(.88,-.248),new b(1.06,-.204),new b(1.24,-.148),new b(1.395,-.092),new b(1.508,-.056),new b(1.546,-.039),new b(1.55,-.024),new b(1.522,-.017),new b(1.482,-.016)],t=new h(e,96);return t.computeVertexNormals(),t}function xt(){let e=[new b(1.484,-.019),new b(1.504,-.015),new b(1.514,0),new b(1.504,.015),new b(1.484,.019)],t=new h(e,96);return t.computeVertexNormals(),t}function St(){let e=[];for(let t=0;t<=26;t++){let n=t/26*Math.PI*.5,r=t===26?0:.778*Math.cos(n)**.93,i=.334+.386*Math.sin(n)**.88;e.push(new b(r,i))}let t=new h(e,72);return t.computeVertexNormals(),t}function Ct(){let e=[new b(.848,.32),new b(.824,.344),new b(.79,.354)],t=new h(e,96);return t.computeVertexNormals(),t}function wt(){let e=[new b(0,-.44),new b(.66,-.37),new b(1.26,-.22),new b(1.615,-.025),new b(1.615,.03),new b(1.35,.165),new b(.98,.32),new b(.76,.52),new b(.42,.7),new b(0,.765)],t=new h(e,64);return t.computeVertexNormals(),t}function Tt(){let e=[new b(.118,-.236),new b(.156,-.264),new b(.184,-.26),new b(.19,-.232),new b(.166,-.185),new b(.15,-.145),new b(.162,-.125),new b(.132,-.095),new b(.112,-.045),new b(.098,.02),new b(0,.032)],t=new h(e,32);return t.computeVertexNormals(),t}function Et(e,t,n){let r=[];for(let n=0;n<=22;n++){let i=n/22,a=(i-.5)*e,o=Math.sin(i*Math.PI)*Math.PI*.41,c=.778*t*Math.cos(o)**.93,l=.332+.386*t*Math.sin(o)**.88;r.push(new s(Math.sin(a)*c,l,-Math.cos(a)*c))}let i=new H(r);return new v(i,24,n,8,!1)}function Dt(e,t=!1){e.transparent=!0,e.depthWrite=!1,e.blending=5,e.blendEquation=100,e.blendSrc=204,e.blendDst=t?201:205,e.blendEquationAlpha=100,e.blendSrcAlpha=200,e.blendDstAlpha=201}function Ot(e,t){return e?Array.isArray(e)||ArrayBuffer.isView(e)?t.set(e[0]||0,e[1]||0,e[2]||0):t.set(e.x||0,e.y||0,e.z||0):t}function kt(t={}){let r={...rt,...t.style||{}},i=it[t.environment||`cheyenne`]||it.cheyenne,o={geos:[],mats:[]},c=e=>(o.geos.push(e),e),l=e=>(o.mats.push(e),e),u={uTime:{value:0},uMetallic:{value:r.hullMetallic},uRoughness:{value:r.hullRoughness},uWear:{value:r.hullWear},uCupolaOpacity:{value:r.cupolaOpacity},uAmpGlow:{value:r.ampGlow},uBoost:{value:0},uSpeed:{value:0},uDamageHeat:{value:0},uKeyLightDir:{value:new s(...i.keyDir).normalize()},uKeyLightCol:{value:new s(...i.keyCol)},uFillLightDir:{value:new s(...i.fillDir).normalize()},uFillLightCol:{value:new s(...i.fillCol)},uBounceCol:{value:new s(...i.bounceCol)},uEnvTopCol:{value:new s(...i.envTop)},uEnvHorizonCol:{value:new s(...i.envHorizon)},uEnvBottomCol:{value:new s(...i.envBottom)},uAccentCol:{value:new s(...i.accentCol)},uShieldHitDir:{value:new s(0,.25,-1).normalize()},uShieldHitTime:{value:-1},uShieldHitStrength:{value:0}};function d(e,t){let n=new N(t);return l(new P({vertexShader:at,fragmentShader:ot,side:0,uniforms:{...u,uMaterialKind:{value:e},uBaseTint:{value:new s(n.r,n.g,n.b)}}}))}let p=d(0,7305090),m=d(1,2501942),h=d(1,4937059),g=d(2,0xa86f46),_=l(new P({vertexShader:st,fragmentShader:ct,side:0,uniforms:{...u}}));Dt(_,!1);let v=l(new P({vertexShader:lt,fragmentShader:ut,side:0,uniforms:{...u}})),y=l(new P({vertexShader:dt,fragmentShader:ft,side:0,uniforms:{...u}})),b=l(new P({vertexShader:_t,fragmentShader:vt,side:0,uniforms:{...u}}));Dt(b,!0);let x=l(new P({vertexShader:pt,fragmentShader:mt,side:0,uniforms:{uTime:u.uTime,uThrottle:{value:.35},uAmpGlow:u.uAmpGlow,uAccentCol:u.uAccentCol}})),C=new a;C.name=`S4_SportModel_Root`;let w=new a;w.name=`S4_SportModel_HullGroup`,C.add(w);let T=new S(c(yt()),p);T.name=`S4_UpperHull`,w.add(T);let D=new S(c(bt()),p);D.name=`S4_LowerHull`,w.add(D);let O=new S(c(xt()),y);O.name=`S4_EquatorialPlasmaRim`,w.add(O);let k=c(new E(.055,.044,.068));for(let e=0;e<12;e++){let t=e/12*Math.PI*2+Math.PI/12,n=new S(k,m);n.position.set(Math.sin(t)*1.505,0,-Math.cos(t)*1.505),n.rotation.y=-t,w.add(n)}let A=new S(c(new E(.22,.036,.13)),m);A.position.set(0,.088,-1.405),A.rotation.x=-.25,w.add(A);let j=new S(c(new E(.14,.015,.045)),x);j.position.set(0,.078,-1.462),j.rotation.x=-.25,w.add(j);let M=[Math.PI,Math.PI/3,-Math.PI/3],F=c(new E(.165,.034,.38)),L=c(new E(.095,.016,.31)),R=c(new E(.128,.012,.022));for(let e=0;e<3;e++){let t=M[e],n=new a;n.position.set(Math.sin(t)*1.155,.156,-Math.cos(t)*1.155),n.rotation.y=-t,n.rotation.x=-.262;let r=new S(F,m);n.add(r);let i=new S(L,x);i.position.y=.013,n.add(i);for(let e=-2;e<=2;e++){let t=new S(R,h);t.position.set(0,.022,e*.058),n.add(t)}w.add(n)}let z=new S(c(Ct()),v);z.name=`S4_AlienGlyphCollar`,w.add(z);let B=new a;B.name=`S4_CupolaInterior`,w.add(B);let V=new S(c(new W(.752,.72,.04,48)),m);V.position.y=.312,B.add(V);for(let e of[{yaw:0,span:1.48,inset:.87},{yaw:2.02,span:1.12,inset:.86},{yaw:-2.02,span:1.12,inset:.86}]){let t=new a;t.rotation.y=e.yaw;let n=new S(c(Et(e.span,e.inset,.022)),m),r=new S(c(Et(e.span*.96,e.inset-.035,.008)),x);t.add(n,r),B.add(t)}let H=new S(c(new W(.16,.22,.1,24)),h);H.position.y=.375,B.add(H);let U=new S(c(new f(.095,1)),x);U.position.y=.485,B.add(U);let G=new S(c(new K(.145,.014,10,32)),g);G.position.y=.485,G.rotation.x=Math.PI*.42,B.add(G);let ee=new S(c(St()),_);ee.name=`S4_CupolaDome`,ee.renderOrder=4,w.add(ee);let te=new S(c(new W(.36,.39,.036,36)),m);te.position.y=-.312,w.add(te);let ne=new S(c(new K(.24,.016,10,36)),g);ne.position.y=-.326,ne.rotation.x=Math.PI*.5,w.add(ne);let re=new a,ie=new S(c(new W(.14,.24,.18,16)),m);ie.scale.set(.85,1,1.85),ie.position.set(0,-.255,-1.04),re.add(ie);let ae=new S(c(new W(.125,.165,.14,18)),h);ae.position.set(0,-.37,-1.14),re.add(ae);let oe=new S(c(new K(.145,.018,10,24)),g);oe.rotation.x=Math.PI*.5,oe.position.set(0,-.405,-1.14),re.add(oe);let se=new S(c(new W(.022,.028,.3,10)),h);se.position.set(-.145,-.295,-1.06),se.rotation.set(.45,0,-.32);let ce=se.clone();ce.position.x=.145,ce.rotation.z=.32,re.add(se,ce),w.add(re);let le=new a;le.name=`S4_ChinWeaponMount`,le.position.set(0,-.44,-1.18),typeof t.chinWeaponScale==`number`&&le.scale.setScalar(t.chinWeaponScale),w.add(le);let de=[{x:0,y:-.262,z:.72,yaw:0},{x:-.6235,y:-.262,z:-.36,yaw:2*Math.PI/3},{x:.6235,y:-.262,z:-.36,yaw:-(2*Math.PI)/3}],q=c(new W(.245,.268,.068,32,1,!0)),fe=c(new K(.242,.022,10,32)),pe=c(new W(.23,.23,.04,24)),me=c(new K(.198,.018,10,28)),he=c(new W(.02,.02,.46,10)),ge=c(Tt()),_e=c(new K(.162,.014,10,28)),ve=c(new K(.128,.018,12,28)),ye=c(new I(.088,20,14)),be=c(new e(.56,.56)),xe=c(new W(.145,.275,.34,24,1,!0)),Se=[];for(let e=0;e<3;e++){let t=de[e],n=new a;n.name=`S4_GravityAmp_${e}`,n.position.set(t.x,t.y,t.z),w.add(n);let r=new S(q,m);r.position.y=-.01;let i=new S(fe,h);i.rotation.x=Math.PI*.5,i.position.y=-.042;let o=new S(pe,m);o.position.y=.02,n.add(r,i,o);let c=new a;c.position.y=-.025,n.add(c);let d=new S(me,h);d.rotation.x=Math.PI*.5,d.position.y=-.04;let f=new S(he,g);f.rotation.z=Math.PI*.5,f.position.y=-.04,c.add(d,f);let _=new a;c.add(_);let v=new S(ge,p);_.add(v);let y=new S(_e,g);y.rotation.x=Math.PI*.5,y.position.y=-.132;let b=new S(_e,m);b.rotation.x=Math.PI*.5,b.scale.set(1.06,1.06,1),b.position.y=-.205,_.add(y,b);let x=l(new P({vertexShader:pt,fragmentShader:mt,side:0,uniforms:{uTime:u.uTime,uThrottle:{value:.25},uAmpGlow:u.uAmpGlow,uAccentCol:u.uAccentCol}})),C=new S(ve,x);C.rotation.x=Math.PI*.5,C.position.y=-.252;let T=new S(ye,x);T.scale.set(1,.52,1),T.position.y=-.218,_.add(C,T);let E=l(new P({vertexShader:ht,fragmentShader:gt,side:2,uniforms:{uTime:u.uTime,uThrottle:{value:.25},uAmpGlow:u.uAmpGlow,uIsCone:{value:0}}}));Dt(E,!0);let D=l(new P({vertexShader:ht,fragmentShader:gt,side:2,uniforms:{uTime:u.uTime,uThrottle:{value:.25},uAmpGlow:u.uAmpGlow,uIsCone:{value:1}}}));Dt(D,!0);let O=new S(be,E);O.rotation.x=Math.PI*.5,O.position.y=-.288,O.renderOrder=6,_.add(O);let k=new S(xe,D);k.position.y=-.43,k.renderOrder=5,_.add(k),Se.push({index:e,mountPos:new s(t.x,t.y,t.z),socketGroup:n,outerGimbal:c,innerGimbal:_,hornMesh:v,coreMat:x,plumeMat:E,plumeConeMat:D,plumeDisc:O,plumeCone:k,pitch:0,roll:0,throttle:.25})}let Ce=new S(c(wt()),b);Ce.name=`S4_ShieldEnergyShell`,Ce.visible=!1,Ce.renderOrder=8,w.add(Ce);let we={roll:0,rollVel:0,pitch:0,pitchVel:0,bobY:0,bobYVel:0,surgeZ:0,surgeZVel:0},Te=new n,Ee=new s,De=new s,Oe=new s,ke=new s;function Ae(e={}){return!e||typeof e!=`object`||(Number.isFinite(e.hullMetallic)&&(r.hullMetallic=Math.max(0,Math.min(1,e.hullMetallic))),Number.isFinite(e.hullRoughness)&&(r.hullRoughness=Math.max(.05,Math.min(.95,e.hullRoughness))),Number.isFinite(e.hullWear)&&(r.hullWear=Math.max(0,Math.min(1,e.hullWear))),Number.isFinite(e.cupolaOpacity)&&(r.cupolaOpacity=Math.max(.05,Math.min(1,e.cupolaOpacity))),Number.isFinite(e.ampGlow)&&(r.ampGlow=Math.max(0,Math.min(2.5,e.ampGlow))),Number.isFinite(e.bankSpring)&&(r.bankSpring=Math.max(0,Math.min(2.5,e.bankSpring))),u.uMetallic.value=r.hullMetallic,u.uRoughness.value=r.hullRoughness,u.uWear.value=r.hullWear,u.uCupolaOpacity.value=r.cupolaOpacity,u.uAmpGlow.value=r.ampGlow),{...r}}function je(e){let t=typeof e==`string`?it[e]||it.cheyenne:e;t&&(t.keyDir&&Ot(t.keyDir,u.uKeyLightDir.value).normalize(),t.keyCol&&Ot(t.keyCol,u.uKeyLightCol.value),t.fillDir&&Ot(t.fillDir,u.uFillLightDir.value).normalize(),t.fillCol&&Ot(t.fillCol,u.uFillLightCol.value),t.bounceCol&&Ot(t.bounceCol,u.uBounceCol.value),t.envTop&&Ot(t.envTop,u.uEnvTopCol.value),t.envHorizon&&Ot(t.envHorizon,u.uEnvHorizonCol.value),t.envBottom&&Ot(t.envBottom,u.uEnvBottomCol.value),t.accentCol&&Ot(t.accentCol,u.uAccentCol.value))}function Me(e=[0,.25,-1],t=1){Ot(e,ke),ke.lengthSq()<1e-6&&ke.set(0,.25,-1),ke.normalize(),u.uShieldHitDir.value.copy(ke),u.uShieldHitTime.value=0,u.uShieldHitStrength.value=Math.max(.15,Math.min(1.6,Number(t)||1)),Ce.visible=!0}function Ne(e=`lance`,t=0){let n=le.scale.x||1,r=le.position;return e===`lance`?new s(r.x+t*.26*n,r.y,r.z-1.18*n):e===`arc`?new s(r.x,r.y-.02*n,r.z-1.18*n):e===`prism`?new s(r.x+t*.14*n,r.y+.04*n,r.z-.78*n):e===`orb`?new s(r.x,r.y+.04*n,r.z-.7*n):new s(r.x,r.y,r.z-1.12*n)}function Pe(e,t,n,r,i,a){let o=t+((n-e)*r-t*i)*a;return[e+o*a,o]}function Fe(e,t,n={}){let i=Math.max(0,Math.min(.05,Number(e)||.016));u.uTime.value=Number.isFinite(t)?t:u.uTime.value+i;let a=Math.max(-1.5,Math.min(1.5,Number(n.thrust)||0)),o=Math.max(-1.5,Math.min(1.5,Number(n.strafe)||0)),s=Math.max(-1.5,Math.min(1.5,Number(n.vert)||0)),c=Math.max(-3,Math.min(3,Number(n.yawRate)||0)),l=Math.max(-3,Math.min(3,Number(n.pitchRate)||0)),d=Math.max(0,Number(n.speed)||0),f=Math.max(0,Math.min(1.5,Number(n.boost)||0)),p=Math.max(0,Math.min(1.5,Number(n.damageHeat)||0));u.uBoost.value+=(f-u.uBoost.value)*Math.min(1,i*8),u.uSpeed.value+=(d-u.uSpeed.value)*Math.min(1,i*7),u.uDamageHeat.value+=(p-u.uDamageHeat.value)*Math.min(1,i*6),u.uShieldHitTime.value>=0&&(u.uShieldHitTime.value+=i,u.uShieldHitTime.value>1.38?(u.uShieldHitTime.value=-1,u.uShieldHitStrength.value=0,Ce.visible=!1):Ce.visible=!0);let m=r.bankSpring,h=36*(.45+.55*Math.max(.25,m)),g=9.2*(.55+.45*Math.max(.25,m)),_=ue.clamp((-o*.24+c*.16)*m,-.44,.44),v=ue.clamp((-a*.15-f*.08+l*.11+s*.06)*m,-.32,.32),y=1-Math.min(.65,d/30),b=((Math.sin(u.uTime.value*2.15)*.042+Math.cos(u.uTime.value*3.4)*.016)*y-s*.085)*Math.max(.2,m),S=(a*.055+f*.075)*Math.max(.2,m);[we.roll,we.rollVel]=Pe(we.roll,we.rollVel,_,h,g,i),[we.pitch,we.pitchVel]=Pe(we.pitch,we.pitchVel,v,h,g,i),[we.bobY,we.bobYVel]=Pe(we.bobY,we.bobYVel,b,28,7.6,i),[we.surgeZ,we.surgeZVel]=Pe(we.surgeZ,we.surgeZVel,S,30,8.2,i),w.rotation.set(we.pitch,0,we.roll),w.position.set(0,we.bobY,we.surgeZ),U.rotation.y=u.uTime.value*(1.2+u.uBoost.value*2.4),U.rotation.x=Math.sin(u.uTime.value*1.7)*.25,G.rotation.z=-u.uTime.value*(1.8+u.uBoost.value*3),x.uniforms.uThrottle.value=.28+u.uBoost.value*.72;let C=ue.clamp(a*.44+f*.24,-.58,.62),T=ue.clamp(o*.44,-.58,.58),E=ue.clamp(.22+Math.abs(a)*.42+Math.abs(o)*.28+Math.max(0,s)*.48-Math.max(0,-s)*.12+f*.85,.08,1.65),D=Math.min(1,i*12);for(let e=0;e<Se.length;e++){let t=Se[e],n=-t.mountPos.z,r=t.mountPos.x*c*.14,i=-n*c*.14,s=Math.sin(u.uTime.value*6.5+e*2.1)*.022,l=Math.cos(u.uTime.value*5.8+e*2.4)*.022,d=ue.clamp(C+r+s,-.62,.62),f=ue.clamp(T+i+l,-.62,.62),p=Math.max(0,t.mountPos.x*-o*.25+t.mountPos.z*a*.2),m=ue.clamp(E+p,.08,1.85);t.pitch+=(d-t.pitch)*D,t.roll+=(f-t.roll)*D,t.throttle+=(m-t.throttle)*D,t.outerGimbal.rotation.x=t.pitch,t.innerGimbal.rotation.z=t.roll,t.coreMat.uniforms.uThrottle.value=t.throttle,t.plumeMat.uniforms.uThrottle.value=t.throttle,t.plumeConeMat.uniforms.uThrottle.value=t.throttle;let h=.72+t.throttle*.56;t.plumeDisc.scale.set(h,h,1);let g=.55+t.throttle*.85,_=.82+t.throttle*.28;t.plumeCone.scale.set(_,g,_),t.plumeCone.position.y=-.26-.17*g}}function Ie(e,t){e&&(Array.isArray(e)||ArrayBuffer.isView(e)?C.position.set(e[0]||0,e[1]||0,e[2]||0):C.position.set(e.x||0,e.y||0,e.z||0)),t&&t.right&&t.up&&t.fwd&&(Ot(t.right,Ee),Ot(t.up,De),Ot(t.fwd,Oe).multiplyScalar(-1),Te.makeBasis(Ee,De,Oe),C.quaternion.setFromRotationMatrix(Te))}function Le(){for(let e of o.geos)e.dispose();for(let e of o.mats)e.dispose();o.geos.length=0,o.mats.length=0}return{root:C,hullGroup:w,chinMount:le,gravityAmps:Se,uniforms:u,getChinMuzzleOffset:Ne,setStyle:Ae,setEnvironment:je,triggerShieldHit:Me,update:Fe,syncToShip:Ie,dispose:Le}}var At=[`lance`,`arc`,`prism`,`orb`],jt=Object.freeze({lance:{id:`lance`,key:`1`,label:`TACHYON LANCE`,short:`LANCE`,cooldown:.125,speed:56,dmg:14,col:`#52d1ff`},arc:{id:`arc`,key:`2`,label:`PHASE ARC`,short:`ARC`,cooldown:.095,speed:90,dmg:10,col:`#5ef2ff`},prism:{id:`prism`,key:`3`,label:`SCATTER-PRISM`,short:`PRISM`,cooldown:.34,speed:48,dmg:14,col:`#ff9436`},orb:{id:`orb`,key:`4`,label:`SINGULARITY ORB`,short:`ORB`,cooldown:.56,speed:30,dmg:64,col:`#2ef5cc`}});function Mt(e,t,n=1.65){let r=new N(e),i=new N(t);return new P({uniforms:{uCoreCol:{value:r},uEdgeCol:{value:i},uBoost:{value:n},uTime:{value:0}},vertexShader:`
      varying vec3 vNorm;
      varying vec3 vViewDir;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNorm = normalize(normalMatrix * normal);
        vViewDir = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }
    `,fragmentShader:`
      precision highp float;
      varying vec3 vNorm;
      varying vec3 vViewDir;
      uniform vec3 uCoreCol;
      uniform vec3 uEdgeCol;
      uniform float uBoost;
      uniform float uTime;
      void main() {
        float ndv = clamp(abs(dot(normalize(vNorm), normalize(vViewDir))), 0.0, 1.0);
        float core = pow(ndv, 1.05);
        float pulse = 0.94 + 0.06 * sin(uTime * 28.0);
        vec3 col = mix(uEdgeCol, uCoreCol, core) * uBoost * pulse;
        gl_FragColor = vec4(col, 1.0);
      }
    `,transparent:!1,depthWrite:!0,side:2})}function Nt(e=8){let t=[],n=[];t.push(0,0,1.08);for(let n=0;n<e;n++){let r=n/e*Math.PI*2;t.push(Math.cos(r)*.34,Math.sin(r)*.34,.28)}let i=1+e;for(let n=0;n<e;n++){let r=n/e*Math.PI*2;t.push(Math.cos(r)*.17,Math.sin(r)*.17,-.42)}let a=1+e*2;t.push(0,0,-1.42);for(let t=0;t<e;t++){let r=(t+1)%e;n.push(0,1+t,1+r),n.push(1+t,i+t,i+r),n.push(1+t,i+r,1+r),n.push(i+t,a,i+r)}let o=new ne;return o.setAttribute(`position`,new r(t,3)),o.setIndex(n),o.computeVertexNormals(),o}function Pt(e,t=0x99ccff,n=.32){return new l({color:e,metalness:.78,roughness:n,emissive:new N(t),emissiveIntensity:.08})}function Ft(e,t=e,n=2.4){return new l({color:e,emissive:new N(t),emissiveIntensity:n,roughness:.18,metalness:.2})}function It(){let e=Pt(2634302,1451062,.34),t=Pt(5399672,3691632,.26),n=Pt(1448226,731686,.22),r=Pt(0x9a643c,4334608,.3),i=Ft(0xc8f4ff,3718911,2.8),a=Ft(0xe0b8ff,0x9c4dff,2.2),o=Ft(0xffd28a,0xff7b1c,2.8),c=Ft(0xa8ffea,1504696,2.8),l=new u({color:197895}),d=new E(1,1,1),p=new W(.5,.5,1,10);p.rotateX(Math.PI*.5);let m=new f(.5,0),h=new K(.5,.11,6,16),g=new I(.5,14,10);function _(e,t,n,r,i=[0,0,0],a=``){let o=new S(e,t);return o.position.set(n[0],n[1],n[2]),o.scale.set(r[0],r[1],r[2]),o.rotation.set(i[0],i[1],i[2]),o.userData={restPos:new s(n[0],n[1],n[2]),restScale:new s(r[0],r[1],r[2]),restRot:new le(i[0],i[1],i[2]),tag:a},o}let v=[_(d,e,[0,-.04,.35],[.76,.2,.56],[0,0,0],`yoke`),_(d,t,[0,.04,.22],[.46,.1,.32],[0,0,0],`bridge`),_(p,e,[-.26,0,.05],[.19,.19,.92],[0,0,0],`sleeveL`),_(p,e,[.26,0,.05],[.19,.19,.92],[0,0,0],`sleeveR`),_(p,t,[-.26,0,-.58],[.115,.115,1.25],[0,0,0],`barrelL`),_(p,t,[.26,0,-.58],[.115,.115,1.25],[0,0,0],`barrelR`),_(d,i,[-.26,.07,-.55],[.036,.032,.88],[0,0,0],`barrelL`),_(d,i,[.26,.07,-.55],[.036,.032,.88],[0,0,0],`barrelR`),_(h,i,[-.26,0,-1.16],[.135,.135,.135],[0,0,0],`barrelL`),_(h,i,[.26,0,-1.16],[.135,.135,.135],[0,0,0],`barrelR`),_(p,i,[0,.01,-.18],[.055,.055,.44],[0,0,0],`cap`)],y=[_(d,e,[0,-.06,.25],[.62,.22,.62],[0,0,0],`base`),_(p,r,[0,.02,-.15],[.28,.28,.36],[0,0,0],`dynamo`),_(h,i,[0,.02,-.18],[.34,.34,.34],[0,0,0],`spinRing`),_(m,a,[0,.02,-.22],[.22,.22,.28],[0,0,0],`core`),_(d,t,[-.3,.06,-.68],[.075,.085,.92],[0,.1,0],`prong`),_(d,t,[.3,.06,-.68],[.075,.085,.92],[0,-.1,0],`prong`),_(d,t,[0,-.18,-.72],[.085,.075,.95],[.08,0,0],`prong`),_(m,i,[-.25,.06,-1.14],[.11,.11,.18],[0,0,0],`tip`),_(m,i,[.25,.06,-1.14],[.11,.11,.18],[0,0,0],`tip`),_(m,i,[0,-.14,-1.18],[.11,.11,.18],[0,0,0],`tip`)],b=[_(d,e,[0,-.1,.22],[.84,.18,.6],[0,0,0],`chassis`),_(d,t,[-.52,-.02,-.24],[.1,.16,.86],[0,.26,-.22],`wing`),_(d,t,[.52,-.02,-.24],[.1,.16,.86],[0,-.26,.22],`wing`),_(p,e,[0,.05,-.34],[.12,.12,.72],[0,0,0],`choke`),_(p,e,[-.24,.06,-.3],[.11,.11,.68],[0,.18,0],`choke`),_(p,e,[.24,.06,-.3],[.11,.11,.68],[0,-.18,0],`choke`),_(p,e,[-.15,-.09,-.32],[.1,.1,.66],[-.08,.1,0],`choke`),_(p,e,[.15,-.09,-.32],[.1,.1,.66],[-.08,-.1,0],`choke`),_(m,o,[0,.06,-.76],[.14,.14,.26],[0,0,0],`crystal`),_(m,o,[-.3,.07,-.68],[.125,.125,.24],[0,.18,0],`crystal`),_(m,o,[.3,.07,-.68],[.125,.125,.24],[0,-.18,0],`crystal`),_(m,o,[-.18,-.09,-.69],[.12,.12,.22],[0,.1,0],`crystal`),_(m,o,[.18,-.09,-.69],[.12,.12,.22],[0,-.1,0],`crystal`)],x=[_(d,n,[0,-.08,.26],[.74,.22,.56],[0,0,0],`mount`),_(d,n,[-.42,.02,-.36],[.13,.22,.94],[0,.18,.12],`jaw`),_(d,n,[.42,.02,-.36],[.13,.22,.94],[0,-.18,-.12],`jaw`),_(d,c,[-.35,.02,-.46],[.032,.05,.72],[0,.18,.12],`jawRail`),_(d,c,[.35,.02,-.46],[.032,.05,.72],[0,-.18,-.12],`jawRail`),_(g,l,[0,.04,-.66],[.3,.3,.3],[0,0,0],`bhCore`),_(h,c,[0,.04,-.66],[.46,.46,.46],[1.15,.25,0],`accRingA`),_(h,i,[0,.04,-.66],[.54,.54,.54],[-.95,.55,0],`accRingB`)],C=[d,m,p],w=[e,t,i,o,c],T=[];for(let e=0;e<28;e++){let t=Math.random(),n=t<.46?.035+Math.random()*.035:t<.8?.07+Math.random()*.05:.11+Math.random()*.06,r=e%4==0,i=new S(C[e%3],r?w[2+e%3]:w[e%2]);i.visible=!1,T.push({mesh:i,baseScale:[n*(.7+Math.random()*.8),n*(.5+Math.random()*.8),n*(.9+Math.random()*1.4)],p0:new s,pMid:new s,p1:new s,spin:new s,delay:0})}return{weapons:{lance:v,arc:y,prism:b,orb:x},shards:T,glowMats:{cyan:i,amber:o,emerald:c,violet:a}}}function Lt(){let e=new a,t=new a;t.position.set(0,-.78,-1.68),e.add(t);let r=It(),i={};for(let e of At){let n=new a;for(let t of r.weapons[e])n.add(t);n.visible=e===`lance`,t.add(n),i[e]=n}let o=new a;for(let e of r.shards)o.add(e.mesh);t.add(o);let c=`lance`,l=null;function u(e){let t=[];for(let n=0;n<e;n++){let e=Math.random()*Math.PI*2,n=(Math.random()-.35)*1.4,r=.28+Math.random()*.72;t.push({kick:new s(Math.cos(e)*Math.cos(n)*r,Math.sin(n)*r*.65+.08,Math.sin(e)*Math.cos(n)*r*.55),drift:new s((Math.random()-.5)*.42,(Math.random()-.5)*.32,(Math.random()-.5)*.38),wobFreq:5.5+Math.random()*8.5,wobPhase:Math.random()*Math.PI*2,stagger:Math.random()*.2,spin:new s((Math.random()-.5)*16,(Math.random()-.5)*16,(Math.random()-.5)*16)})}return t}function d(e,t,n=.28){if(c=t,!e||e===t){l=null;for(let e of r.shards)e.mesh.visible=!1;for(let e of At){i[e].visible=e===t;for(let t of r.weapons[e])f(t)}return}let a=Math.max(r.weapons[e].length,r.weapons[t].length);for(let e of r.shards){let t=Math.random()*Math.PI*2,n=t+(Math.random()-.5)*2.5,r=.32+Math.random()*.88;e.p0.set((Math.random()-.5)*.72,(Math.random()-.5)*.28,(Math.random()-.5)*.9-.2),e.pMid.set(Math.cos(t)*r,(Math.random()-.28)*.62+.1,Math.sin(t)*r*.65-.3),e.p1.set(Math.cos(n)*.36,(Math.random()-.5)*.26,(Math.random()-.5)*.85-.3),e.spin.set((Math.random()-.5)*20,(Math.random()-.5)*20,(Math.random()-.5)*20),e.delay=Math.random()*.2}l={from:e,to:t,age:0,dur:n,lockPlayed:!1,seeds:u(a)}}function f(e){let t=e.userData;e.position.copy(t.restPos),e.rotation.copy(t.restRot),e.scale.copy(t.restScale)}function p(e,n,{recoilL:a=0,recoilR:o=0,recoil:s=0,onMorphLock:u=null}={}){if(t.position.set(Math.sin(n*2.1)*.012,-.78+Math.cos(n*2.7)*.01,-1.68+s*.09),l){l.age+=e;let t=Math.min(1,l.age/Math.max(.05,l.dur));t>=.84&&!l.lockPlayed&&(l.lockPlayed=!0,typeof u==`function`&&u());for(let e of At)i[e].visible=e===l.from&&t<.56||e===l.to&&t>.36;if(t<.56){let e=r.weapons[l.from];for(let r=0;r<e.length;r++){let i=e[r],a=i.userData,o=l.seeds[r%l.seeds.length],s=Math.max(0,Math.min(1,(t-o.stagger*.45)/.48)),c=s*s,u=Math.sin(n*o.wobFreq+o.wobPhase)*.06*c;i.position.set(a.restPos.x+o.kick.x*c+o.drift.x*c+u,a.restPos.y+o.kick.y*c+o.drift.y*c,a.restPos.z+o.kick.z*c+o.drift.z*c),i.rotation.set(a.restRot.x+o.spin.x*c*.25,a.restRot.y+o.spin.y*c*.25,a.restRot.z+o.spin.z*c*.25);let d=Math.max(.01,1-c*.92);i.scale.set(a.restScale.x*d,a.restScale.y*d,a.restScale.z*d)}}if(t>.36){let e=r.weapons[l.to];for(let n=0;n<e.length;n++){let r=e[n],i=r.userData,a=l.seeds[n%l.seeds.length],o=Math.max(0,Math.min(1,(t-.36-a.stagger*.42)/.56)),s=1-o,c=s*s*s,u=o>.85?Math.sin((o-.85)/.15*Math.PI)*.035:0;r.position.set(i.restPos.x+a.kick.x*c-a.drift.x*c*.6,i.restPos.y+a.kick.y*c-a.drift.y*c*.6,i.restPos.z+a.kick.z*c+u),r.rotation.set(i.restRot.x-a.spin.x*c*.22,i.restRot.y-a.spin.y*c*.22,i.restRot.z-a.spin.z*c*.22);let d=Math.min(1,.14+o*.86);r.scale.set(i.restScale.x*d,i.restScale.y*d,i.restScale.z*d)}}for(let e of r.shards){let n=Math.max(0,Math.min(1,(t-e.delay*.65)/.78));if(n<=.01||n>=.99){e.mesh.visible=!1;continue}e.mesh.visible=!0;let r=1-n,i=r*r*e.p0.x+2*r*n*e.pMid.x+n*n*e.p1.x,a=r*r*e.p0.y+2*r*n*e.pMid.y+n*n*e.p1.y,o=r*r*e.p0.z+2*r*n*e.pMid.z+n*n*e.p1.z;e.mesh.position.set(i,a,o),e.mesh.rotation.set(e.spin.x*n*.35,e.spin.y*n*.35,e.spin.z*n*.35);let s=Math.sin(n*Math.PI);e.mesh.scale.set(e.baseScale[0]*s,e.baseScale[1]*s,e.baseScale[2]*s)}if(l.age>=l.dur){l=null;for(let e of r.shards)e.mesh.visible=!1;for(let e of At){i[e].visible=e===c;for(let t of r.weapons[e])f(t)}}}else{for(let e of At)i[e].visible=e===c;if(c===`lance`){let e=Math.max(0,a)**1.35*.42,t=Math.max(0,o)**1.35*.42;for(let n of r.weapons.lance)f(n),n.userData.tag===`barrelL`&&(n.position.z+=e),n.userData.tag===`barrelR`&&(n.position.z+=t)}else if(c===`arc`)for(let e of r.weapons.arc)f(e),e.userData.tag===`spinRing`&&e.rotation.set(n*4.2,n*2.8,0),e.userData.tag===`core`&&e.rotation.set(-n*3.1,n*5.2,0);else if(c===`orb`)for(let e of r.weapons.orb)f(e),e.userData.tag===`accRingA`&&e.rotation.set(1.15+n*2.4,.25+n*3.2,0),e.userData.tag===`accRingB`&&e.rotation.set(-.95-n*2.9,.55-n*2.1,0)}}let m=`first_person`,h=new s;function g(n,r=null){m=n===`third_person`?`third_person`:`first_person`,r&&e.parent!==r&&r.add(e),m===`third_person`?(e.position.set(0,0,0),e.quaternion.identity(),t.position.set(0,0,0),t.scale.setScalar(.88)):(t.position.set(0,-.78,-1.68),t.scale.setScalar(1))}function _(t,r){if(m===`third_person`)return;e.position.set(t[0],t[1],t[2]);let i=new n().makeBasis(new s(r.right[0],r.right[1],r.right[2]),new s(r.up[0],r.up[1],r.up[2]),new s(-r.fwd[0],-r.fwd[1],-r.fwd[2]));e.quaternion.setFromRotationMatrix(i)}function v(n,r,i,a=c){let o=a===`lance`?n*.26:a===`prism`?n*.14:0;if(m===`third_person`&&e.parent){let e=a===`lance`?-1.24:-.92;return t.updateWorldMatrix(!0,!1),h.set(o,.02,e),t.localToWorld(h),[h.x,h.y,h.z]}let s=-.76,l=a===`lance`?2.88:2.55;return[r[0]+i.right[0]*o+i.up[0]*s+i.fwd[0]*l,r[1]+i.right[1]*o+i.up[1]*s+i.fwd[1]*l,r[2]+i.right[2]*o+i.up[2]*s+i.fwd[2]*l]}return{root:e,mount:t,startMorph:d,update:p,setMountMode:g,syncToCamera:_,getMuzzleWorld:v,isMorphing:()=>!!l,getActiveWeapon:()=>c,getMountMode:()=>m}}function Rt(e=900){let t=new a;function n(n,r){let i=new Float32Array(e*6),a=new ne;a.setAttribute(`position`,new G(i,3)),a.setDrawRange(0,0);let o=new c({color:n,transparent:!0,opacity:r,blending:2,depthWrite:!1}),s=new d(a,o);return s.frustumCulled=!1,t.add(s),{posArr:i,geo:a,lines:s,segCount:0}}let r=n(0xc072ff,.82),i=n(3588863,.85),o=n(0xeafaff,.98);function s(t,n,r,i,a,o,s){if(t.segCount>=e)return;let c=t.segCount*6;t.posArr[c]=n,t.posArr[c+1]=r,t.posArr[c+2]=i,t.posArr[c+3]=a,t.posArr[c+4]=o,t.posArr[c+5]=s,t.segCount++}function l(e){let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)}function u(e,t,n){let r=Math.abs(t)<.9?0:1,i=+(Math.abs(t)<.9),a=t*0-n*i,o=n*r-e*0,s=e*i-t*r,c=Math.hypot(a,o,s)||1;a/=c,o/=c,s/=c;let l=t*s-n*o,u=n*a-e*s,d=e*o-t*a;return[a,o,s,l,u,d]}function f(e,t,n,i,a,o=8){let c=t[0]-e[0],l=t[1]-e[1],d=t[2]-e[2],f=Math.hypot(c,l,d);if(f<.05)return;let[p,m,h,g,_,v]=u(c/f,l/f,d/f),y=e[0],b=e[1],x=e[2];for(let t=1;t<=o;t++){let u=t/o,f=Math.sin(u*Math.PI),S=Math.sin(u*7.2+a*11.5+i*3.1)*n*f,C=Math.cos(u*5.8-a*9.2+i*5.7)*n*f,w=e[0]+c*u+p*S+g*C,T=e[1]+l*u+m*S+_*C,E=e[2]+d*u+h*S+v*C;s(r,y,b,x,w,T,E),y=w,b=T,x=E}}function p(e,t,n,r,a,c=7,d=!0){let f=t[0]-e[0],p=t[1]-e[1],m=t[2]-e[2],h=Math.hypot(f,p,m);if(h<.05)return;let[g,_,v,y,b,x]=u(f/h,p/h,m/h),S=Math.floor(a*28),C=e[0],w=e[1],T=e[2];for(let t=1;t<=c;t++){let a=t/c,u=Math.sin(a*Math.PI),E=r*19.3+S*7.1+t*13.7,D=(l(E)-.5)*2*n*u,O=(l(E+43.1)-.5)*2*n*u,k=e[0]+f*a+g*D+y*O,A=e[1]+p*a+_*D+b*O,j=e[2]+m*a+v*D+x*O;if(s(o,C,w,T,k,A,j),s(i,C+g*.03,w+_*.03,T+v*.03,k+g*.03,A+_*.03,j+v*.03),d&&t>1&&t<c-1&&l(E+91.7)>.66){let e=h*(.22+l(E+12.4)*.24),t=l(E+66.2)*Math.PI*2,n=k+f/h*e*.45+(g*Math.cos(t)+y*Math.sin(t))*e*.72,r=A+p/h*e*.45+(_*Math.cos(t)+b*Math.sin(t))*e*.72,a=j+m/h*e*.45+(v*Math.cos(t)+x*Math.sin(t))*e*.72;s(o,k,A,j,n,r,a),s(i,k,A,j,n,r,a)}C=k,w=A,T=j}}function m(e,t,n,r,i){let a=Math.max(2,Math.round(5*n));for(let n=0;n<a;n++){let a=r+n*1.9+Math.floor(i*14)*.7,o=(l(a*3.1)-.5)*2.2,s=a+.95+l(a*5.7)*1.1,c=o+(l(a*9.3)-.5)*1.4,u=t*1.06,d=[e[0]+Math.cos(a)*Math.cos(o)*u,e[1]+Math.sin(o)*u,e[2]+Math.sin(a)*Math.cos(o)*u],m=[e[0]+Math.cos(s)*Math.cos(c)*u,e[1]+Math.sin(c)*u,e[2]+Math.sin(s)*Math.cos(c)*u];f(d,m,t*.28,r+n*7.3,i,6),p(d,m,t*.24,r+n*11.1,i,5,!0)}}function h(e,t){let n=Math.max(0,1-e.age/Math.max(.05,e.life));if(n<=.02)return;let[r,i,a,o,s,c]=u(e.norm[0],e.norm[1],e.norm[2]),l=(.65+.65*n)*(.75+.25*Math.sin(t*32+e.seed)),d=n>.45?3:2;for(let u=0;u<d;u++){let d=e.seed+u*2.15+Math.floor(t*18)*.35,m=[e.pos[0]+(r*Math.cos(d)+o*Math.sin(d))*l,e.pos[1]+(i*Math.cos(d)+s*Math.sin(d))*l,e.pos[2]+(a*Math.cos(d)+c*Math.sin(d))*l];f(e.pos,m,.14*n,e.seed+u*4.1,t,4),p(e.pos,m,.16*n,e.seed+u*9.2,t,4,!1)}}function g(){r.segCount=0,i.segCount=0,o.segCount=0}function _(){for(let e of[r,i,o])e.geo.attributes.position.needsUpdate=!0,e.geo.setDrawRange(0,e.segCount*2)}return{group:t,beginFrame:g,commitFrame:_,addPlasmaTendril:f,addCrispLightning:p,addEnemySkinCrawl:m,addWallFizzle:h}}var zt=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Bt=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],Vt=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Ht=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],Ut=e=>Math.hypot(e[0],e[1],e[2]),Wt=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]),Gt=e=>{let t=Ut(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},Kt=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],qt=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function Jt(e){let t=Gt(e),n=Gt(Ht(t,Math.abs(t[1])>.92?[1,0,0]:[0,1,0]));return{fwd:t,right:n,up:Gt(Ht(n,t))}}function Yt(e,t){let n=e.length;if(n<2)return e[0]||[0,0,0];let r=Math.max(0,Math.min(n-1-1e-5,t*(n-1))),i=Math.floor(r),a=r-i,o=e[Math.max(0,i-1)],s=e[i],c=e[Math.min(n-1,i+1)],l=e[Math.min(n-1,i+2)],u=a*a,d=u*a,f=[0,0,0];for(let e=0;e<3;e++)f[e]=.5*(2*s[e]+(-o[e]+c[e])*a+(2*o[e]-5*s[e]+4*c[e]-l[e])*u+(-o[e]+3*s[e]-3*c[e]+l[e])*d);return f}function Xt(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Zt={1:{id:1,bg:[.028,.043,.068],fog:[.043,.07,.11],rockA:[.47,.49,.51],rockB:[.22,.24,.26],rockStrata:[.55,.56,.57],orgA:[.36,.14,.2],orgB:[.16,.05,.1],trim:[.38,.84,1],warmLight:[1,.78,.46],steel:[.45,.52,.6],darkSteel:[.3,.36,.43],emberFloor:0,pulse:0,blendK:1.5,cragPct:30,organicPct:0,tendrilsOn:!1},2:{id:2,bg:[.032,.052,.08],fog:[.044,.074,.114],rockA:[.41,.4,.4],rockB:[.17,.18,.2],rockStrata:[.49,.45,.41],orgA:[.42,.15,.22],orgB:[.18,.06,.12],trim:[.26,.8,1],warmLight:[1,.68,.3],steel:[.48,.55,.62],darkSteel:[.28,.35,.42],emberFloor:0,pulse:0,blendK:2.3,cragPct:45,organicPct:0,tendrilsOn:!1},3:{id:3,bg:[.068,.032,.032],fog:[.102,.044,.044],rockA:[.35,.26,.23],rockB:[.11,.08,.08],rockStrata:[.47,.29,.21],orgA:[.54,.12,.14],orgB:[.2,.04,.06],trim:[1,.42,.16],warmLight:[1,.48,.18],steel:[.44,.34,.3],darkSteel:[.28,.2,.18],emberFloor:.85,pulse:.25,blendK:2.9,cragPct:68,organicPct:6,tendrilsOn:!0},4:{id:4,bg:[.074,.024,.06],fog:[.11,.032,.086],rockA:[.3,.22,.24],rockB:[.11,.07,.1],rockStrata:[.42,.24,.28],orgA:[.56,.15,.28],orgB:[.22,.05,.14],trim:[.98,.3,.56],warmLight:[1,.36,.52],steel:[.56,.26,.38],darkSteel:[.34,.14,.22],emberFloor:.35,pulse:.72,blendK:3.3,cragPct:65,organicPct:50,tendrilsOn:!0},5:{id:5,bg:[.084,.028,.036],fog:[.13,.04,.052],rockA:[.28,.18,.16],rockB:[.11,.05,.07],rockStrata:[.42,.22,.18],orgA:[.6,.19,.16],orgB:[.24,.06,.11],trim:[1,.76,.24],warmLight:[1,.78,.26],steel:[.66,.34,.22],darkSteel:[.41,.17,.11],emberFloor:.2,pulse:1,blendK:3.8,cragPct:60,organicPct:90,tendrilsOn:!0}};function Qt(e,t,n){let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,0x7fffffff);return r^=r>>>13,((Math.imul(r,0x4bf19f61)^r>>>16)>>>0)/0xffffffff}function $t(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=o*o*(3-2*o),u=s*s*(3-2*s),d=c*c*(3-2*c),f=Qt(r,i,a),p=Qt(r+1,i,a),m=Qt(r,i+1,a),h=Qt(r+1,i+1,a),g=Qt(r,i,a+1),_=Qt(r+1,i,a+1),v=Qt(r,i+1,a+1),y=Qt(r+1,i+1,a+1),b=f+(p-f)*l,x=m+(h-m)*l,S=g+(_-g)*l,C=v+(y-v)*l;return(b+(x-b)*u)*(1-d)+(S+(C-S)*u)*d}function en(e,t,n){let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*n*.25}function tn(e){let t=e.floor===1,n=e.floor===2,r=e.anomaly,i=new Set(r&&r.type===`klein_corridor`&&Array.isArray(r.segmentRoomIds)?r.segmentRoomIds:[]),a=[],o=new Map,s=-1/0,c=1/0;for(let l of e.rooms){if(i.has(l.id))continue;let e=a.length;o.set(l.id,e);let[u,d,f]=l.half,p=n&&(l.role===`start`||l.id===0),m,h=u,g=f,_=l.floorH||d,v=l.archTop||d,y=l.rotY||0;if(t)m=l.cheyenneShape||(l.id===0?`cheyenne_hangar`:l.role===`portal`||l.role===`seal`?`cheyenne_cmd`:`cheyenne_jct`),m===`cheyenne_hangar`?(h=l.id===0?17.5:15.5,g=l.id===0?21:18.5,_=6.5,v=12.2):m===`cheyenne_cmd`?(h=14.5,g=14.5,_=6.5,v=11.2,y=0):(h=10.5,g=10.5,_=6.5,v=8.6,y=0);else if(p)m=`cheyenne_cmd`,h=Math.max(u+1.5,11.2),g=Math.max(f+1.5,11.2),_=Math.max(d-.4,7.2),v=Math.max(d+2.4,10.2),y=0;else{let e=[`icosa_dome`,`hex_silo`,`crystal_vault`,`penta_nexus`];m=l.role===`portal`||l.role===`seal`?`hex_silo`:e[l.id%e.length],_=d+.8,v=d+1.2}let b=Math.max(u,f)+(t||p?.5:1.8),x=_+v;a.push({id:e,mazeRoomId:l.id,pos:[...l.pos],shape:m,role:l.role===`start`?`entry`:l.role,isCompromisedEntry:p,halfW:h,halfL:g,floorH:_,archTop:v,rotY:y,radius:b,height:x,isBoxCavern:!t&&!p&&(r&&r.type===`five_corner`&&r.corners&&r.corners.some(e=>e.roomId===l.id)||r&&r.type===`monolith_portal`&&r.roomId===l.id)}),l.pos[1]>s&&(s=l.pos[1]),l.pos[1]<c&&(c=l.pos[1])}let l=-1;if(r&&r.type===`five_corner`&&r.bay5Room){l=a.length;let e=r.bay5Room;a.push({id:l,mazeRoomId:-5,pos:[...e.pos],shape:`hex_silo`,role:`seal`,isCompromisedEntry:!1,halfW:e.half[0],halfL:e.half[2],floorH:e.half[1]+.5,archTop:e.half[1]+.8,rotY:0,radius:Math.max(e.half[0],e.half[2])+1.4,height:e.half[1]*2+1.4,isBoxCavern:!0}),e.pos[1]>s&&(s=e.pos[1]),e.pos[1]<c&&(c=e.pos[1])}let u=[],d=(e,n,r,i,o=!1)=>{if(e===void 0||n===void 0||e<0||n<0)return;let s=a[e],c=a[n],l=t&&r!==`y`;u.push({id:u.length,a:e,b:n,axis:r,isLoop:o,isArched:l,tunnelR:i+(t?.2:.65),tunnelHalfW:5.7,tunnelFloorH:6.5,tunnelArchH:5.2,curvePts:[s.pos.slice(),Kt(s.pos,c.pos,.5),c.pos.slice()]})};for(let t of e.tunnels)i.has(t.fromId)||i.has(t.toId)||d(o.get(t.fromId),o.get(t.toId),t.axis,t.radius,!1);if(r&&r.type===`five_corner`&&(r.closingTunnel&&d(o.get(r.closingTunnel.fromId),o.get(r.closingTunnel.toId),r.closingTunnel.axis,r.closingTunnel.radius,!0),r.bay5Tunnel&&l>=0&&r.bay5HostRoomId!==void 0&&d(o.get(r.bay5HostRoomId),l,r.bay5Tunnel.axis,r.bay5Tunnel.radius,!1)),r&&r.type===`klein_corridor`&&r.entryRoomId!==void 0){let e=o.get(r.entryRoomId);if(e!==void 0){let t=a[e],n=[t.pos[0],t.pos[1],t.pos[2]-18];u.push({id:u.length,a:e,b:e,axis:`z`,isLoop:!1,isArched:!1,isStub:!0,tunnelR:(r.corridorRadius||6.2)+.5,tunnelHalfW:5.7,tunnelFloorH:6.5,tunnelArchH:5.2,curvePts:[t.pos.slice(),n]})}}let f=a.find(e=>e.role===`entry`||e.mazeRoomId===0)||a[0];return{floor:e.floor,rooms:a,edges:u,entryPos:f?[...f.pos]:[0,0,0],yTop:isFinite(s)?s+12:12,yBot:isFinite(c)?c-12:-40,hasCheyenneGeom:t||n}}function nn(e,t,n){let r=[],i=n||!!e.hasCheyenneGeom,a=t.blendK,o=t.cragPct/100*(n?1.45:1.95),s=a+o+5;for(let t of e.rooms){let[e,n,i]=t.pos;if(t.shape.startsWith(`cheyenne`)){let a=Math.cos(-t.rotY),o=Math.sin(-t.rotY),c=Math.max(t.halfW,t.halfL)+s;r.push({kind:`arched_room`,cx:e,cy:n,cz:i,halfW:t.halfW,halfL:t.halfL,floorH:t.floorH,archTop:t.archTop,cosR:a,sinR:o,minX:e-c,maxX:e+c,minY:n-t.floorH-s,maxY:n+t.archTop+s,minZ:i-c,maxZ:i+c})}else if(t.isBoxCavern){let a=t.halfW+1.2,o=t.floorH+.8,c=t.halfL+1.2;r.push({kind:`box_room`,cx:e,cy:n,cz:i,hx:a,hy:o,hz:c,minX:e-a-s,maxX:e+a+s,minY:n-o-s,maxY:n+o+s,minZ:i-c-s,maxZ:i+c+s})}else if(t.shape===`hex_silo`||t.shape===`penta_nexus`){let a=t.height*.5,o=t.radius*1.12+s;r.push({kind:`cyl_room`,cx:e,cy:n,cz:i,rBot:t.radius,rTop:t.radius*.94,halfH:a,minX:e-o,maxX:e+o,minY:n-a-s,maxY:n+a+s,minZ:i-o,maxZ:i+o})}else{let a=t.radius;r.push({kind:`sphere_room`,cx:e,cy:n,cz:i,rad:a,minX:e-a-s,maxX:e+a+s,minY:n-a-s,maxY:n+a+s,minZ:i-a-s,maxZ:i+a+s})}}for(let t of e.edges){let e=t.curvePts;if(t.isArched&&e.length>=2){let n=[],i=!0;if(e.length>2){let t=e[0],n=zt(e[e.length-1],t),r=Bt(n,1/(Ut(n)||1));for(let n=1;n<e.length-1;n++){let a=zt(e[n],t);if(Ut(zt(a,Bt(r,Vt(a,r))))>.25){i=!1;break}}}if(i)n.push([e[0],e[e.length-1]]);else for(let t=0;t<e.length-1;t++)n.push([e[t],e[t+1]]);for(let e=0;e<n.length;e++){let[i,a]=n[e],o=a[0]-i[0],c=a[1]-i[1],l=a[2]-i[2],u=o*o+c*c+l*l;if(u<.01)continue;let d=Math.sqrt(u),f=Math.hypot(o,l)||1,p=e>0?t.tunnelHalfW:0,m=e<n.length-1?t.tunnelHalfW:0,h=t.tunnelHalfW+s+Math.max(p,m);r.push({kind:`arched_tunnel`,ax:i[0],ay:i[1],az:i[2],dx:o,dy:c,dz:l,len:d,lenSq:u,dirX:o/d,dirY:c/d,dirZ:l/d,latX:-l/f,latZ:o/f,halfW:t.tunnelHalfW,floorH:t.tunnelFloorH,archH:t.tunnelArchH,extStart:p,extEnd:m,minX:Math.min(i[0],a[0])-h,maxX:Math.max(i[0],a[0])+h,minY:Math.min(i[1],a[1])-t.tunnelFloorH-s,maxY:Math.max(i[1],a[1])+t.tunnelArchH+s,minZ:Math.min(i[2],a[2])-h,maxZ:Math.max(i[2],a[2])+h})}}else for(let n=0;n<e.length-1;n++){let i=e[n],a=e[n+1],o=a[0]-i[0],c=a[1]-i[1],l=a[2]-i[2],u=o*o+c*c+l*l;if(u<.01)continue;let d=t.tunnelR,f=d+s;r.push({kind:`capsule`,ax:i[0],ay:i[1],az:i[2],dx:o,dy:c,dz:l,lenSq:u,rad:d,minX:Math.min(i[0],a[0])-f,maxX:Math.max(i[0],a[0])+f,minY:Math.min(i[1],a[1])-f,maxY:Math.max(i[1],a[1])+f,minZ:Math.min(i[2],a[2])-f,maxZ:Math.max(i[2],a[2])+f})}}let c=1/16,l=new Map,u=(e,t,n)=>((e+512)*1024+(t+512))*1024+(n+512);for(let e of r)for(let t=Math.floor(e.minZ*c);t<=Math.floor(e.maxZ*c);t++)for(let n=Math.floor(e.minY*c);n<=Math.floor(e.maxY*c);n++)for(let r=Math.floor(e.minX*c);r<=Math.floor(e.maxX*c);r++){let i=u(r,n,t),a=l.get(i);a||(a=[],l.set(i,a)),a.push(e)}function d(e,t,n,r){if(e.kind===`sphere_room`)return Math.hypot(t-e.cx,n-e.cy,r-e.cz)-e.rad;if(e.kind===`box_room`){let i=Math.abs(t-e.cx)-e.hx,a=Math.abs(n-e.cy)-e.hy,o=Math.abs(r-e.cz)-e.hz;return Math.min(Math.max(i,a,o),0)+Math.hypot(Math.max(i,0),Math.max(a,0),Math.max(o,0))}if(e.kind===`cyl_room`){let i=t-e.cx,a=n-e.cy,o=r-e.cz,s=Math.max(0,Math.min(1,(a+e.halfH)/(2*e.halfH))),c=Math.hypot(i,o)-(e.rBot+(e.rTop-e.rBot)*s),l=Math.abs(a)-e.halfH;return Math.min(Math.max(c,l),0)+Math.hypot(Math.max(c,0),Math.max(l,0))}if(e.kind===`capsule`){let i=t-e.ax,a=n-e.ay,o=r-e.az,s=Math.max(0,Math.min(1,(i*e.dx+a*e.dy+o*e.dz)/e.lenSq));return Math.hypot(i-e.dx*s,a-e.dy*s,o-e.dz*s)-e.rad}if(e.kind===`arched_room`){let i=t-e.cx,a=r-e.cz,o=i*e.cosR-a*e.sinR,s=i*e.sinR+a*e.cosR,c=n-e.cy,l=Math.abs(o)/e.halfW,u=2+(e.archTop-2)*Math.max(0,1-l*l*.68),d=Math.abs(o)-e.halfW,f=Math.abs(s)-e.halfL,p=Math.max(-e.floorH-c,c-u);return Math.min(Math.max(d,f,p),0)+Math.hypot(Math.max(d,0),Math.max(p,0),Math.max(f,0))}let i=t-e.ax,a=n-e.ay,o=r-e.az,s=i*e.dirX+a*e.dirY+o*e.dirZ,c=Math.max(0,Math.min(1,s/e.len)),l=e.ax+e.dx*c,u=e.ay+e.dy*c,d=e.az+e.dz*c,f=Math.abs((t-l)*e.latX+(r-d)*e.latZ),p=n-u,m=Math.max(-(s+(e.extStart||0)),s-(e.len+(e.extEnd||0))),h=f/e.halfW,g=.9+(e.archH-.9)*Math.max(0,1-h*h*.78),_=f-e.halfW,v=Math.max(-e.floorH-p,p-g);return Math.min(Math.max(_,m,v),0)+Math.hypot(Math.max(_,0),Math.max(v,0),Math.max(m,0))}function f(e,t,n){if(!i)return 10;let r=l.get(u(Math.floor(e*c),Math.floor(t*c),Math.floor(n*c)));if(!r)return 10;let a=10;for(let i=0;i<r.length;i++){let o=r[i];if(o.kind===`arched_room`){let r=e-o.cx,i=n-o.cz,s=r*o.cosR-i*o.sinR,c=r*o.sinR+i*o.cosR;if(Math.abs(s)<=o.halfW+3&&Math.abs(c)<=o.halfL+3){let e=t-o.cy+o.floorH;e<a&&(a=e)}}else if(o.kind===`arched_tunnel`){let r=e-o.ax,i=t-o.ay,s=n-o.az,c=r*o.dirX+i*o.dirY+s*o.dirZ;if(c>=-2.5&&c<=o.len+2.5){let r=Math.max(0,Math.min(1,c/o.len)),i=o.ax+o.dx*r,s=o.ay+o.dy*r,l=o.az+o.dz*r;if(Math.abs((e-i)*o.latX+(n-l)*o.latZ)<=o.halfW+3){let e=t-s+o.floorH;e<a&&(a=e)}}}}return a}function p(e,t,n){let r=l.get(u(Math.floor(e*c),Math.floor(t*c),Math.floor(n*c)));if(!r)return 24;let i=24;for(let o=0;o<r.length;o++){let s=d(r[o],e,t,n);i=i>20?s:en(i,s,a)}return i}function m(e,t,n){let r=p(e,t,n);if(r>o+4.5||r<-(o+4.5)||o<.04)return r;let a=i?qt(.6,3,f(e,t,n)):1;if(a<.01)return r;let s=$t(e*.11,t*.13,n*.11),c=1-Math.abs($t(e*.24+3.1,t*.28+1.7,n*.24+5.3)*2-1),l=Math.sin(t*.62+s*2.6)*.22;return r+((s-.5)*1.15+(c-.5)*.85+l)*o*a}function h(e,t,n){let r=.45,i=m(e+r,t,n)-m(e-r,t,n),a=m(e,t+r,n)-m(e,t-r,n),o=m(e,t,n+r)-m(e,t,n-r),s=Math.hypot(i,a,o)||1;return[-i/s,-a/s,-o/s]}return{prims:r,evalBaseSDF:p,evalFullSDF:m,evalGrad:h,evalFloorClearance:f,cragAmp:o,hasCheyenne:i}}var rn=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];function an(e,t,n){let r=t,i=1/r,a=new Map,o=[],s=new Map,c=new Set,l=(e,t,n)=>((e+512)*1024+(t+512))*1024+(n+512),u=(t,n,i)=>{let o=l(t,n,i),s=a.get(o);return s===void 0&&(s=e.evalFullSDF(t*r,n*r,i*r),a.set(o,s)),s},d=e.cragAmp+r*3.6;for(let t of e.prims){let n=Math.floor(t.minX*i)-1,a=Math.ceil(t.maxX*i)+1,s=Math.floor(t.minY*i)-1,f=Math.ceil(t.maxY*i)+1,p=Math.floor(t.minZ*i)-1,m=Math.ceil(t.maxZ*i)+1;for(let t=p;t<=m;t++){let i=(t+.5)*r;for(let p=s;p<=f;p++){let s=(p+.5)*r;for(let f=n;f<=a;f++){let n=l(f,p,t);if(c.has(n)||(c.add(n),Math.abs(e.evalBaseSDF((f+.5)*r,s,i))>d))continue;let a=u(f,p,t),m=u(f+1,p,t),h=u(f,p+1,t),g=u(f+1,p+1,t),_=u(f,p,t+1),v=u(f+1,p,t+1),y=u(f,p+1,t+1),b=u(f+1,p+1,t+1),x=0;a<0&&(x|=1),m<0&&(x|=2),h<0&&(x|=4),g<0&&(x|=8),_<0&&(x|=16),v<0&&(x|=32),y<0&&(x|=64),b<0&&(x|=128),x!==0&&x!==255&&o.push({ix:f,iy:p,iz:t,ck:n,vals:[a,m,h,g,_,v,y,b]})}}}}let f=[],p=[],m=[];for(let t=0;t<o.length;t++){let i=o[t],a=i.vals,c=0,l=0,u=0,d=0;for(let e=0;e<12;e++){let t=rn[e][0],n=rn[e][1],r=a[t],i=a[n];if(r<0!=i<0){let e=r/(r-i);c+=(t&1)+((n&1)-(t&1))*e,l+=(t>>1&1)+((n>>1&1)-(t>>1&1))*e,u+=(t>>2&1)+((n>>2&1)-(t>>2&1))*e,d++}}let h=1/Math.max(1,d),g=(i.ix+c*h)*r,_=(i.iy+l*h)*r,v=(i.iz+u*h)*r,[y,b,x]=e.evalGrad(g,_,v);s.set(i.ck,t),f.push(g,_,v),p.push(y,b,x);let S=(n||e.hasCheyenne)&&b>.68&&e.evalFloorClearance(g,_,v)<1.35?1:0;m.push(S)}let h=[],g=(e,t,n,r,i,a,o)=>{if(e===void 0||t===void 0||n===void 0||r===void 0)return;let s=f[e*3],c=f[e*3+1],l=f[e*3+2],u=f[t*3]-s,d=f[t*3+1]-c,p=f[t*3+2]-l,m=f[n*3]-s,g=f[n*3+1]-c,_=f[n*3+2]-l;(d*_-p*g)*i+(p*m-u*_)*a+(u*g-d*m)*o>=0?h.push(e,t,n,e,n,r):h.push(e,r,n,e,n,t)};for(let e=0;e<o.length;e++){let{ix:t,iy:n,iz:r,vals:i}=o[e],a=i[0];a<0!=i[1]<0&&g(e,s.get(l(t,n-1,r)),s.get(l(t,n-1,r-1)),s.get(l(t,n,r-1)),a<0?-1:1,0,0),a<0!=i[2]<0&&g(e,s.get(l(t-1,n,r)),s.get(l(t-1,n,r-1)),s.get(l(t,n,r-1)),0,a<0?-1:1,0),a<0!=i[4]<0&&g(e,s.get(l(t-1,n,r)),s.get(l(t-1,n-1,r)),s.get(l(t,n-1,r)),0,0,a<0?-1:1)}let _=new ne;return _.setAttribute(`position`,new G(new Float32Array(f),3)),_.setAttribute(`normal`,new G(new Float32Array(p),3)),_.setAttribute(`aFloor`,new G(new Float32Array(m),1)),_.setIndex(new G(new Uint32Array(h),1)),_.computeBoundingSphere(),_}function on(){let e=[],t=[],n=[],r=[],i=[],a=0;return{addBox(o,s,c,l,u,d,f,p,m=0){let h=l*.5,g=u*.5,_=d*.5,v=Math.cos(f),y=Math.sin(f),b=[[[0,0,1],[[-h,-g,_],[h,-g,_],[h,g,_],[-h,g,_]]],[[0,0,-1],[[h,-g,-_],[-h,-g,-_],[-h,g,-_],[h,g,-_]]],[[1,0,0],[[h,-g,_],[h,-g,-_],[h,g,-_],[h,g,_]]],[[-1,0,0],[[-h,-g,-_],[-h,-g,_],[-h,g,_],[-h,g,-_]]],[[0,1,0],[[-h,g,_],[h,g,_],[h,g,-_],[-h,g,-_]]],[[0,-1,0],[[-h,-g,-_],[h,-g,-_],[h,-g,_],[-h,-g,_]]]];for(let[l,u]of b){let d=l[0]*v+l[2]*y,f=-l[0]*y+l[2]*v,h=a;for(let i of u){let u=i[0]*v+i[2]*y,h=-i[0]*y+i[2]*v;e.push(o+u,s+i[1],c+h),t.push(d,l[1],f),n.push(p[0],p[1],p[2]),r.push(m),a++}i.push(h,h+1,h+2,h,h+2,h+3)}},addTube(o,s,c,l,u,d=0){let f=o.length;if(f<2)return;let p=a,m=[];for(let e=0;e<f;e++){let t=o[Math.max(0,e-1)],{right:n,up:r}=Jt(Gt(zt(o[Math.min(f-1,e+1)],t))),i=e/(f-1),a=s+(c-s)*i**.72;m.push({p:o[e],right:n,up:r,rad:a,u:i})}for(let i=0;i<f;i++){let{p:o,right:s,up:c,rad:f,u:p}=m[i];for(let i=0;i<=l;i++){let m=i/l*Math.PI*2,h=Math.cos(m),g=Math.sin(m),_=s[0]*h+c[0]*g,v=s[1]*h+c[1]*g,y=s[2]*h+c[2]*g;e.push(o[0]+_*f,o[1]+v*f,o[2]+y*f),t.push(_,v,y),n.push(u[0],u[1],u[2]),r.push(d>=2?d+p*.99:d),a++}}let h=l+1;for(let e=0;e<f-1;e++)for(let t=0;t<l;t++){let n=p+e*h+t,r=p+(e+1)*h+t,a=p+(e+1)*h+t+1,o=p+e*h+t+1;i.push(n,r,o,r,a,o)}},addRing(e,t,n,r,i,a,o=0){let{right:s,up:c}=Jt(t),l=[];for(let t=0;t<=i;t++){let r=t/i*Math.PI*2;l.push([e[0]+(s[0]*Math.cos(r)+c[0]*Math.sin(r))*n,e[1]+(s[1]*Math.cos(r)+c[1]*Math.sin(r))*n,e[2]+(s[2]*Math.cos(r)+c[2]*Math.sin(r))*n])}this.addTube(l,r,r,6,a,o)},addParabolicArch(e,t,n,r,i,a,o,s,c=0){let l=Math.cos(t),u=Math.sin(t),d=[];d.push([e[0]-n*l,e[1]-r,e[2]+n*u]);for(let t=0;t<=o;t++){let r=-n+t/o*2*n,a=r/n,s=1.1+(i-1.1)*Math.max(0,1-a*a*.78);d.push([e[0]+r*l,e[1]+s,e[2]-r*u])}d.push([e[0]+n*l,e[1]-r,e[2]-n*u]),this.addTube(d,a,a,6,s,c)},toGeometry(){if(!i.length)return null;let a=new ne;return a.setAttribute(`position`,new G(new Float32Array(e),3)),a.setAttribute(`normal`,new G(new Float32Array(t),3)),a.setAttribute(`aCol`,new G(new Float32Array(n),3)),a.setAttribute(`aTag`,new G(new Float32Array(r),1)),a.setIndex(new G(new Uint32Array(i),1)),a.computeBoundingSphere(),a}}}function sn(e){if(!e||!e.length)return null;let t=[],n=[],r=[],i=[],a=[],o=[],s=0;for(let c of e){let e=Gt(c.dir||[0,-1,0]),l=c.height||8,u=c.yaw||0,d=[Math.cos(u),0,-Math.sin(u)],f=Vt(d,e);d=Gt([d[0]-e[0]*f,d[1]-e[1]*f,d[2]-e[2]*f]);let p=Gt(Ht(e,d)),m=c.topRX??c.topR??.45,h=c.topRZ??c.topR??.45,g=c.botRX??c.botR??2.8,_=c.botRZ??c.botR??2.8,v=c.col||[.94,.98,1],y=c.intensity??.11,b=s;for(let o=0;o<2;o++){let u=o,f=o===0?m:g,b=o===0?h:_,x=[c.top[0]+e[0]*(l*u),c.top[1]+e[1]*(l*u),c.top[2]+e[2]*(l*u)];for(let e=0;e<=12;e++){let o=e/12,c=o*Math.PI*2,l=Math.cos(c),m=Math.sin(c),h=x[0]+d[0]*(l*f)+p[0]*(m*b),g=x[1]+d[1]*(l*f)+p[1]*(m*b),_=x[2]+d[2]*(l*f)+p[2]*(m*b),S=Gt([d[0]*(l/Math.max(.15,f))+p[0]*(m/Math.max(.15,b)),d[1]*(l/Math.max(.15,f))+p[1]*(m/Math.max(.15,b)),d[2]*(l/Math.max(.15,f))+p[2]*(m/Math.max(.15,b))]);t.push(h,g,_),n.push(S[0],S[1],S[2]),r.push(o,u),i.push(v[0],v[1],v[2]),a.push(y),s++}}for(let e=0;e<12;e++){let t=b+e,n=b+13+e,r=b+13+e+1,i=b+e+1;o.push(t,n,i,n,r,i)}}if(!o.length)return null;let c=new ne;return c.setAttribute(`position`,new G(new Float32Array(t),3)),c.setAttribute(`normal`,new G(new Float32Array(n),3)),c.setAttribute(`aUv`,new G(new Float32Array(r),2)),c.setAttribute(`aColor`,new G(new Float32Array(i),3)),c.setAttribute(`aIntensity`,new G(new Float32Array(a),1)),c.setIndex(new G(new Uint32Array(o),1)),c.computeBoundingSphere(),c}function cn(e,t){let n=on(),r=[],i=[],a=[.76,.56,.15],o=[.84,.62,.12],s=[.22,.29,.21],c=[.24,.2,.17],l=[.2,.23,.26],u=[.1,.12,.13],d=[.42,.41,.38],f=[.78,.79,.76],p=[.74,.79,.84],m=[.66,.11,.09],h=[.06,.065,.07],g=[.94,.98,1],_=[1,.88,.68],v=[1,.56,.14],y=[.16,.98,.42],b=[.18,.92,1],x=(e,t,n=1)=>{r.push({id:r.length,pos:e.slice(),col:[t[0]*n,t[1]*n,t[2]*n]})},S=(e,t,r,i,a)=>{let o=[];for(let n=0;n<=6;n++){let i=n/6,a=Kt(e,t,i);a[1]-=Math.sin(i*Math.PI)*r,o.push(a)}n.addTube(o,i,i,4,a,0)},C=(e,t,n=1)=>{if(t.shape.startsWith(`cheyenne`)){let r=e[0]-t.pos[0],i=e[2]-t.pos[2],a=Math.cos(-t.rotY),o=Math.sin(-t.rotY),s=r*a-i*o,c=r*o+i*a;return Math.abs(s)<t.halfW+n&&Math.abs(c)<t.halfL+n&&e[1]>t.pos[1]-t.floorH-n&&e[1]<t.pos[1]+t.archTop+n}return Wt(e,t.pos)<t.radius+n},w=t.id===3?6:12;for(let r of e.edges){if(r.isStub)continue;let o=e.rooms[r.a],p=e.rooms[r.b];if(r.isArched){let e=zt(p.pos,o.pos),t=Math.max(1,Math.hypot(e[0],e[2])),r=e[0]/t,m=e[2]/t,y=Math.atan2(r,m),b=-m,C=r,w=e=>{let t=Math.cos(e.rotY),n=Math.sin(e.rotY);return Math.abs(r*t-m*n)*e.halfW+Math.abs(r*n+m*t)*e.halfL},T=w(o)+.35,E=t-(w(p)+.35);for(let e=0;e<2;e++){let i=Math.max(.02,Math.min(.98,(e===0?T:E)/t)),s=Kt(o.pos,p.pos,i),u=e===0?-1:1;n.addParabolicArch(s,y,6.24,6.5,5.44,.68,14,d,.2),n.addParabolicArch(s,y,5.92,6.5,5.12,.24,14,c,0);for(let t of[-1,1]){let i=s[0]+t*6.45*b,o=s[2]+t*6.45*C;if(n.addBox(i,s[1]-2.4,o,1.15,8,1.8,y,d,.2),n.addBox(s[0]+t*5.98*b,s[1]-5.75,s[2]+t*5.98*C,.3,1.45,1.55,y,a,.5),t===1){let t=y+(e===0?.3:-.3),i=s[0]+b*5.65+u*.92*r,a=s[2]+C*5.65+u*.92*m;n.addBox(i,s[1]-3.1,a,.4,6.2,2.65,t,l,0),n.addBox(i-b*.24,s[1]-2.9,a-C*.24,.16,.26,1.05,t,c,0)}let f=[s[0]+t*5.45*b,s[1]+2.35,s[2]+t*5.45*C];n.addBox(s[0]+t*5.78*b,s[1]+2.45,s[2]+t*5.78*C,.45,.2,.2,y,c,0),n.addBox(f[0],f[1],f[2],.24,.36,.24,y,_,1),t===-1&&x(f,_,.65)}n.addBox(s[0]+u*.45*r,s[1]+4.95,s[2]+u*.45*m,1.95,.72,.32,y,l,0)}if(E>T+6){let e=E-T,a=Math.max(3,Math.round(e/5.8)),d=Kt(o.pos,p.pos,T/t),w=Kt(o.pos,p.pos,E/t);for(let e of[-.82,-.46,0,.46,.82]){let t=e*5.3,r=1.05+3.87*Math.max(0,1-e*e*.78);n.addTube([[d[0]+b*t,d[1]+r,d[2]+C*t],[w[0]+b*t,w[1]+r,w[2]+C*t]],.18,.18,4,s,0)}n.addTube([[d[0],d[1]+4.3,d[2]],[w[0],w[1]+4.3,w[2]]],.54,.54,8,f,.7);let D=d;for(let d=1;d<=a;d++){let f=(T+d/a*e)/t,w=Kt(o.pos,p.pos,f);if(d<a){n.addParabolicArch(w,y,5.3,6.45,4.94,.34,14,d%2==0?s:c,0),n.addRing([w[0],w[1]+4.3,w[2]],[r,(p.pos[1]-o.pos[1])/t,m],.58,.07,8,l,0);for(let e of[-1,1]){let t=w[0]+e*2.3*b,r=w[2]+e*2.3*C,i=w[1]+3.4;n.addTube([[t,w[1]+4.55,r],[t,i+.12,r]],.035,.035,4,l,0),n.addBox(t,i+.08,r,.24,.14,2.85,y,l,0),n.addBox(t,i-.04,r,.15,.12,2.55,y,g,1)}let e=d%2==0?g:[.98,.92,.8];x([w[0],w[1]+3.2,w[2]],e,1.25),d%2==1&&i.push({top:[w[0],w[1]+3.3,w[2]],dir:[0,-1,0],height:7.4,topRX:2.1,topRZ:1.25,botRX:4.1,botRZ:2.6,yaw:y,col:e,intensity:.075});for(let e of[-1,1])n.addBox(w[0]+e*5.02*b,w[1]-6.38,w[2]+e*5.02*C,.24,.12,.55,y,_,1)}if(d%2==1){let e=Kt(D,w,.5);for(let t of[-1,1]){let r=t*5.34,i=e[0]+b*r,a=e[1]-.45,o=e[2]+C*r;n.addBox(i+t*.14*b,a,o+t*.14*C,.34,2.15,2.35,y,l,0),n.addBox(i+t*.06*b,a,o+t*.06*C,.1,1.72,1.92,y,v,1),n.addBox(i-t*.02*b,a,o-t*.02*C,.08,.55,.55,y,u,0);for(let e=-2;e<=2;e++)n.addBox(i-t*.08*b,a+e*.34,o-t*.08*C,.1,.13,2.02,y,l,0)}}for(let e of[-1,1]){let t=e*5.08;S([D[0]+b*t,D[1]-2.1,D[2]+C*t],[w[0]+b*t,w[1]-2.1,w[2]+C*t],.62,.095,h),S([D[0]+b*t,D[1]-2.65,D[2]+C*t],[w[0]+b*t,w[1]-2.65,w[2]+C*t],.78,.075,h);let n=e*2.35;S([D[0]+b*n,D[1]+3.5,D[2]+C*n],[w[0]+b*n,w[1]+3.5,w[2]+C*n],.42,.04,h)}D=w}}}else{let e=r.curvePts,i=-1,s=-1;for(let t=0;t<=24;t++){let n=t/24,r=Yt(e,n);!C(r,o,.5)&&!C(r,p,.5)&&(i<0&&(i=n),s=n)}(i<0||s<=i+.05)&&(i=.25,s=.75);let c=Math.max(2,Math.min(6,Math.round(Wt(o.pos,p.pos)/9.5))),l=r.tunnelR||5.4;for(let r=0;r<=c;r++){let o=i+r/c*(s-i),u=Yt(e,o),d=Gt(zt(Yt(e,Math.min(1,o+.03)),u)),f=r===0||r===c,p=t.id<=2&&f;if(n.addRing(u,d,l+.15,f?.42:.3,w,p?a:t.darkSteel,p?.5:0),f||r%2==1){let e=r%2==1?t.trim:t.warmLight;n.addRing(u,d,l-.08,f?.11:.085,w,e,1),r%2==1&&x(u,e,1.05)}}}}for(let r of e.rooms)if(r.shape===`cheyenne_hangar`||r.shape===`cheyenne_cmd`){let C=Math.cos(r.rotY),w=Math.sin(r.rotY),T=(e,t,n)=>[r.pos[0]+e*C+n*w,r.pos[1]+t,r.pos[2]-e*w+n*C],E=(e,t,i,a,o,s,c,l=0)=>{let u=T(e,t,i);n.addBox(u[0],u[1],u[2],a,o,s,r.rotY,c,l)},D=(e,t,i,a,o,s,c,l,u=0)=>{let d=T(e,t,i);n.addBox(d[0],d[1],d[2],a,o,s,r.rotY+c,l,u)},O=t=>e.edges.some(n=>{if(n.a!==r.id&&n.b!==r.id)return!1;let i=e.rooms[n.a===r.id?n.b:n.a];if(!i)return!1;let a=i.pos[0]-r.pos[0],o=i.pos[2]-r.pos[2],s=a*C-o*w;return t<0?s<-8:s>8}),k=!!r.isCompromisedEntry,A=r.shape===`cheyenne_hangar`?[-.82,-.46,.46,.82]:[-.7,.7];for(let e=0;e<A.length;e++){let t=A[e]*r.halfL,i=r.pos[0]+w*t,a=r.pos[2]+C*t,o=r.rotY+(k&&e===0?.085:0),l=k?c:e%2==0?s:c;n.addParabolicArch([i,r.pos[1],a],o,r.halfW-.45,r.floorH,r.archTop-.45,.5,16,l,0)}for(let e of[-.74,-.4,0,.4,.74]){let t=e*(r.halfW-.5),i=1.1+(r.archTop-1.55)*Math.max(0,1-e*e*.78);n.addTube([T(t,i,-r.halfL*.9),T(t,i,r.halfL*.9)],.24,.24,4,k?c:s,0)}n.addTube([T(0,r.archTop-1.55,-r.halfL*.92),T(0,r.archTop-1.55,r.halfL*.92)],.88,.88,10,f,.7);for(let e of[-.65,-.22,.22,.65])n.addRing(T(0,r.archTop-1.55,e*r.halfL),[w,0,C],.93,.09,10,l,0);let j=r.shape===`cheyenne_hangar`?[-.64,-.22,.22,.64]:[-.55,0,.55],M=r.halfW*.34,N=r.archTop-2.65;for(let e=0;e<j.length;e++){let t=j[e]*r.halfL,a=k?e===1?[.85,.94,1]:v:e%2==0?g:[.98,.92,.8];for(let o of[-1,1]){let s=o*M,c=k&&e===0&&o===-1?-.75:0,u=k&&e===0&&o===-1?.16:0;n.addTube([T(s,r.archTop-1.2,t),T(s,N+.14+c,t)],.045,.045,4,l,0),D(s,N+.12+c,t,.34,.18,4.4,u,l,0),D(s,N-.04+c,t,.22,.14,4.1,u,k?a:g,1),e>0&&S(T(s,N+.14,j[e-1]*r.halfL),T(s,N+.14+c,t),.55,.045,h),i.push({top:T(s,N-.1+c,t),dir:[0,-1,0],height:Math.max(5.5,(N+r.floorH)*.72),topRX:.42,topRZ:1.95,botRX:2.35,botRZ:3.45,yaw:r.rotY+u,col:a,intensity:k?.105:.088})}x(T(0,N-.25,t),a,k?1.18:1.28)}if(r.shape===`cheyenne_hangar`){let t=r.archTop-4.1,g=[.56,.4,.12];E(0,t,-4.6,r.halfW*1.78,.82,.62,g,0),E(0,t,-6.4,r.halfW*1.78,.82,.62,g,0),E(0,t+.44,-5.5,r.halfW*1.65,.18,1.35,l,0),E(-(r.halfW-1),t-.62,0,.85,.6,r.halfL*1.75,c,0),E(+(r.halfW-1),t-.62,0,.85,.6,r.halfL*1.75,c,0),E(-4.2,t-.62,-5.5,2.7,1,2.3,l,0),E(-4.2,t-1.25,-5.5,1.1,.2,.45,_,1),n.addTube([T(-4.65,t-1.05,-5.5),T(-4.65,t-2.9,-5.5)],.055,.055,4,h,0),n.addTube([T(-3.75,t-1.05,-5.5),T(-3.75,t-2.9,-5.5)],.055,.055,4,h,0),E(-4.2,t-3.15,-5.5,1.8,.52,.82,a,.5);for(let e=0;e<4;e++){let n=-3+e*3.1,r=n+3.1;S(T(n,t-.45,-4.55),T(r,t-.45,-4.55),.78,.055,h)}let k=r.halfW-3.3,A=-r.halfL+6.8;E(k,-r.floorH+.34,A,4.9,.68,8.6,a,.5),E(k,-r.floorH+2.25,A,4.4,3.15,8,d,.2),E(k-2.24,-r.floorH+1.85,A+1.6,.18,2.25,1.45,l,0),E(k-2.3,-r.floorH+3.18,A+1.6,.16,.2,.48,_,1);for(let e=0;e<5;e++){let t=A-2.8+e*.32;n.addTube([T(k-2.28,-r.floorH+.6,t),T(k-2.28,-r.floorH+6.3,t)],.085,.085,5,s,0)}E(k-2.34,-r.floorH+2.1,A-.55,.34,1.15,.85,l,0),E(k-2.52,-r.floorH+2.45,A-.72,.06,.08,.08,y,1),E(k-2.52,-r.floorH+2.45,A-.54,.06,.08,.08,_,1);for(let e=0;e<4;e++){let t=A+3.35+e*.36;n.addTube([T(k-2.58,-r.floorH+.68,t),T(k-2.58,-r.floorH+2.28,t)],.14,.13,6,e%2==0?s:c,0)}E(k-2.58,-r.floorH+1.65,A+3.9,.38,.1,1.65,l,0),E(k-.25,-r.floorH+4.95,A,5.1,2.45,8.4,c,0),E(k-.35,-r.floorH+6.32,A,5.4,.35,8.8,l,0),E(k-2.74,-r.floorH+5,A,.16,1.22,6.6,[.1,.16,.19],0);for(let e of[-2.45,-1.1,.25,1.6,2.55])E(k-2.81,-r.floorH+4.92,A+e,.14,.64,.78,u,0),E(k-2.86,-r.floorH+4.94,A+e,.07,.44,.58,y,1),E(k-2.86,-r.floorH+4.66,A+e,.07,.07,.42,v,1);E(k-2.8,-r.floorH+5.52,A,.12,.12,6.4,[.76,.88,.86],1);for(let e of[-2.2,0,2.2])E(k-2.9,-r.floorH+5,A+e,.24,1.28,.18,l,0);E(k-2.82,-r.floorH+4.22,A,.22,.2,6.6,_,1),x(T(k-3.6,-r.floorH+4.8,A),_,.7),n.addTube([T(k,-r.floorH+6.5,A-1.5),T(k,-r.floorH+9.2,A-1.5)],.09,.045,5,l,0),E(k,-r.floorH+9.25,A-1.5,.26,.26,.26,[1,.22,.1],1);let j=k-1.25,M=A+5.35;for(let e=0;e<2;e++){let t=M+e*1.28;E(j,-r.floorH+.16,t,.96,.14,.96,l,0);for(let e of[-.36,.36])for(let n of[-.36,.36])E(j+e,-r.floorH+.06,t+n,.12,.12,.12,h,0);n.addTube([T(j,-r.floorH+.22,t),T(j,-r.floorH+2.05,t)],.38,.38,10,p,0),n.addTube([T(j,-r.floorH+2.05,t),T(j,-r.floorH+2.32,t)],.38,.16,10,f,.7),n.addRing(T(j,-r.floorH+1.55,t),[0,1,0],.41,.045,10,a,.5),n.addRing(T(j,-r.floorH+2.38,t),[0,1,0],.22,.035,8,l,0),n.addTube([T(j+.46,-r.floorH+.24,t-.26),T(j+.52,-r.floorH+1.85,t-.26)],.035,.035,4,l,0),n.addTube([T(j+.46,-r.floorH+.24,t+.26),T(j+.52,-r.floorH+1.85,t+.26)],.035,.035,4,l,0)}let N=k-2.36,P=A+4.45;E(N,-r.floorH+1.45,P,.48,1.65,1.08,m,0),E(N-.25,-r.floorH+1.62,P,.06,.72,.68,[.58,.68,.72],0),E(N-.26,-r.floorH+1.38,P+.36,.08,.34,.07,p,0),E(N-.18,-r.floorH+2.42,P,.18,.22,.22,[1,.16,.08],1);for(let e=0;e<2;e++){let t=P+.82+e*.34;n.addTube([T(N+.05,-r.floorH+.05,t),T(N+.05,-r.floorH+1.55,t)],.13,.12,6,m,0),E(N+.05,-r.floorH+1.62,t,.12,.16,.12,l,0)}let F=-r.halfW+2.5,I=-r.halfL+6.8;E(F+1.35,-r.floorH+1.15,I,.55,2.3,8,d,.2),E(F,-r.floorH+4.2,I,3.2,.32,8.2,l,0),E(F+1.52,-r.floorH+4.95,I,.12,.12,8.2,g,0);for(let e of[-3.6,0,3.6])E(F+1.4,-r.floorH+2.1,I+e,.28,4.2,.28,c,0);S(T(F+1.68,-r.floorH+2,I-3.6),T(F+1.68,-r.floorH+2,I+3.6),.72,.11,h),S(T(F+1.68,-r.floorH+1.55,I-3.6),T(F+1.68,-r.floorH+1.55,I+3.6),.86,.08,h),E(F+3.4,-r.floorH+.22,I+2.8,2.6,.44,.55,d,.2),E(k-4.4,-r.floorH+.22,A+2.8,2.6,.44,.55,d,.2),E(F-.1,-r.floorH+.95,I-1.8,2.1,1.9,2.7,s,0),E(F+.1,-r.floorH+.7,I+1.8,1.75,1.4,2.3,g,0),E(F+1.05,-r.floorH+1.15,I+1.8,.16,.26,.45,_,1);let L=O(-1),R=O(1);if(!L){let e=-(r.halfW-6),t=.14,i=Math.cos(t),d=Math.sin(t),f=(t,n,a)=>[e+t*i+a*d,-r.floorH+n,-1.6-t*d+a*i],p=(e,n,r,i,a,o,s,c=0)=>{let l=f(e,n,r);D(l[0],l[1],l[2],i,a,o,t,s,c)};p(0,.62,0,1.78,.66,3.25,o,0),p(0,1.04,-.78,1.56,.34,1.42,o,0),p(0,.94,-1.52,1.18,.42,.12,u,0),p(0,.56,1.66,1.82,.56,.28,a,.5),p(0,.48,-1.64,1.8,.32,.22,l,0),p(0,1.02,.72,.78,.32,.64,s,0),p(0,1.32,.96,.74,.54,.16,s,0);let m=f(0,.96,.04),g=f(0,1.56,.32);n.addTube([T(...m),T(...g)],.055,.045,5,l,0),n.addRing(T(...g),[Math.sin(r.rotY+t)*.42,.9,Math.cos(r.rotY+t)*.42],.22,.032,8,h,0),p(0,1.16,.04,.52,.14,.24,u,0),p(.1,1.24,.06,.14,.04,.1,y,1);for(let e of[-.94,.94])for(let t of[-1.05,1.02]){let r=f(e-Math.sign(e)*.14,.34,t),i=f(e+Math.sign(e)*.14,.34,t);n.addTube([T(...r),T(...i)],.34,.34,8,h,0),p(e+Math.sign(e)*.14,.34,t,.06,.24,.24,o,0)}for(let e of[-.58,.58])p(e,.92,-1.62,.24,.18,.12,_,1);p(-.62,1.38,1.28,.16,.22,.16,v,1);let S=f(0,.42,-1.68),O=f(0,.34,-3.95);n.addTube([T(...S),T(...O)],.065,.055,5,o,0),n.addRing(T(...O),[0,1,0],.14,.035,8,l,0);let k=-(r.halfW-5.7),A=4.5;for(let e of[-.88,.88])E(k+e,-r.floorH+.05,A,.14,.1,5.8,c,0);E(k,-r.floorH+.42,A,2.25,.34,4.35,l,0);for(let e of[-2.18,2.18])E(k,-r.floorH+.42,A+e,2.3,.38,.22,a,.5);for(let e of[-.88,.88])for(let t of[-1.45,0,1.45])n.addTube([T(k+e-.1,-r.floorH+.2,A+t),T(k+e+.1,-r.floorH+.2,A+t)],.2,.2,8,c,0);for(let e of[-1.15,1.15])E(k,-r.floorH+.84,A+e,1.95,.54,.42,s,0);n.addTube([T(k,-r.floorH+1.48,2.75),T(k,-r.floorH+1.48,6.25)],.78,.78,12,l,0),n.addTube([T(k,-r.floorH+1.48,2.55),T(k,-r.floorH+1.48,2.7800000000000002)],.62,.78,10,c,0),n.addTube([T(k,-r.floorH+1.48,6.22),T(k,-r.floorH+1.48,6.45)],.78,.62,10,c,0);for(let e of[-1.42,-.72,0,.72,1.42]){let t=Math.abs(e)>1;n.addRing(T(k,-r.floorH+1.48,A+e),[w,0,C],.84,.085,12,t?a:c,t?.5:0)}for(let e of[-.36,.36])E(k+.76,-r.floorH+1.54,A+e,.14,.34,.46,u,0),E(k+.82,-r.floorH+1.54,A+e,.06,.22,.34,b,1);E(k+.92,-r.floorH+.92,6.22,.28,.48,.34,l,0),E(k+1.06,-r.floorH+1.02,6.22,.05,.16,.22,y,1),x(T(k+1.4,-r.floorH+1.65,A),b,.34)}for(let e of[-1,1]){if(e<0&&L||e>0&&R)continue;let t=e*(r.halfW-.52);for(let n of[6.5,11.8]){E(t+e*.16,2.2,n,.36,2.4,2.8,l,0),E(t+e*.04,2.2,n,.1,1.95,2.35,v,1),E(t-e*.04,2.2,n,.08,.65,.65,u,0);for(let r=-2;r<=2;r++)E(t-e*.1,2.2+r*.38,n,.1,.14,2.48,l,0)}}if((r.role===`entry`||r.role===`start`)&&!e.edges.some(t=>{if(t.a!==r.id&&t.b!==r.id)return!1;let n=e.rooms[t.a===r.id?t.b:t.a];return n&&n.pos[2]-r.pos[2]>8})){let e=r.halfL-1.35,t=12.6,o=-r.floorH+t*.5;E(-11.649999999999999,o+.35,e-.55,2.7,13.799999999999999,2.1,d,.2),E(11.649999999999999,o+.35,e-.55,2.7,13.799999999999999,2.1,d,.2),E(0,-r.floorH+t+1.05,e-.65,25.999999999999996,2.2,2.3,d,.2),E(-11.649999999999999,-r.floorH+.95,e-1.55,2.4,1.9,.32,a,.5),E(11.649999999999999,-r.floorH+.95,e-1.55,2.4,1.9,.32,a,.5),E(-11.249999999999998,-r.floorH+.65,e-2.35,.72,1.3,.72,a,.5),E(11.249999999999998,-r.floorH+.65,e-2.35,.72,1.3,.72,a,.5),E(0,-r.floorH+t+2.35,e-1.15,r.halfW*1.65,.65,1.15,l,0);for(let i of[-1,1])n.addTube([T(i*13.8,-r.floorH+t+2.35,e-1.55),T(i*2.2,-r.floorH+t+2.35,e-1.55)],.36,.3,8,c,0),E(i*7.8,-r.floorH+t+2.35,e-1.45,1.85,1.25,1.25,s,0);for(let n of[-1,1]){let i=n*5.319999999999999;E(i,o,e-.15,10.2,t,.95,l,0),E(i,o+.4,e-.52,9.1,10.399999999999999,.36,s,0);for(let t of[1.85,5.1,8.35,11.45])E(i,-r.floorH+t,e-.78,10.299999999999999,.58,.56,c,0);for(let t of[-3.4,0,3.4])E(i+t,o+.4,e-.76,.48,11.2,.52,l,0);E(i,-r.floorH+.75,e-.8,10.049999999999999,1.45,.42,a,.5),E(n*10.799999999999999,-r.floorH+t-1.2,e-1.75,.58,.58,.45,l,0),E(n*10.799999999999999,-r.floorH+t-1.2,e-2.02,.34,.44,.26,[1,.58,.14],1)}E(0,o,e-.72,.52,t,.78,[.14,.16,.18],0);for(let t of[2.6,5.8,9,11.1])E(0,-r.floorH+t,e-1.05,2.35,.52,.48,g,0),E(0,-r.floorH+t,e-1.28,.65,.68,.28,l,0);E(0,-r.floorH+.06,e-1.1,24.299999999999997,.14,.55,l,0);for(let n of[-6,6])E(n,-r.floorH+t+.35,e-1.85,1.8,.24,.55,l,0),E(n,-r.floorH+t+.18,e-1.85,1.5,.16,.36,_,1),x(T(n,-r.floorH+t-.5,e-2.6),_,.92),i.push({top:T(n,-r.floorH+t+.08,e-1.85),dir:[0,-.94,.34],height:11.5,topRX:.95,topRZ:.45,botRX:4.4,botRZ:2.8,yaw:r.rotY,col:_,intensity:.115})}}else if(r.shape===`cheyenne_cmd`){if(k){for(let e of[-1,1]){let t=e*(r.halfW-1.95),i=r.halfL-4.4;for(let e of[-1.6,1.6])n.addTube([T(t,-r.floorH,i+e),T(t,-r.floorH+1.05,i+e)],.42,.34,6,c,0),n.addRing(T(t,-r.floorH+.52,i+e),[0,1,0],.46,.09,8,a,.5);let o=e*.09;D(t,-r.floorH+3.25,i,2.7,4.4,4.8,o,l,0),D(t,-r.floorH+5.65,i,2.9,.42,5.1,o,c,0),D(t-e*1.38,-r.floorH+3.4,i,.14,1.05,3.2,o,u,0);for(let n of[-.95,0,.95])D(t-e*1.44,-r.floorH+3.42,i+n,.07,.44,.58,o,n===0?v:y,1);E(e*(r.halfW-.65),1.85,0,.42,.46,.42,l,0),E(e*(r.halfW-.92),1.85,0,.24,.36,.24,v,1),x(T(e*(r.halfW-2.2),1.85,0),v,.85),S(T(e*(r.halfW-1.2),r.archTop-2.4,-r.halfL*.45),T(e*(r.halfW-1.4),r.archTop-3.8,r.halfL*.35),1.45,.075,h)}let e=-r.halfL+.65;n.addParabolicArch(T(0,0,e),r.rotY,5.95,r.floorH,5.45,.44,12,c,0);for(let t of[-1,1])E(t*6.4,-r.floorH+1.15,e,.95,2.3,1.1,a,.5),E(t*5.75,2.4,e+.35,.28,.38,.28,v,1)}else{for(let e of[-1,1]){let i=e*10.3,o=-9.8;for(let e of[-1.7,1.7])for(let t of[-2.3,2.3])n.addTube([T(i+e,-r.floorH,o+t),T(i+e,-r.floorH+1.35,o+t)],.5,.42,6,c,0),n.addRing(T(i+e,-r.floorH+.65,o+t),[0,1,0],.54,.11,8,a,.5);E(i,-r.floorH+4.1,o,4.6,5.5,6.4,l,0),E(i,-r.floorH+7.1,o,4.9,.52,6.8,c,0),E(i,-r.floorH+7.8,o,2.6,.95,3.2,t.steel,0);for(let t=0;t<4;t++)n.addTube([T(i-e*2.36,-r.floorH+1.2,-8+t*.3),T(i-e*2.36,-r.floorH+7,-8+t*.3)],.08,.08,5,s,0);E(i-e*2.3,-r.floorH+3,-10.4,.14,.94,3.6,[.1,.16,.19],0),E(i-e*2.3,-r.floorH+5.2,-10.4,.14,.94,3.6,[.16,.14,.11],0);for(let t of[-1.25,-.4,.45,1.25])E(i-e*2.36,-r.floorH+2.98,-10.4+t,.08,.42,.56,y,1),E(i-e*2.36,-r.floorH+5.18,-10.4+t,.08,.42,.56,Math.abs(t)<.6?y:_,1);for(let t of[-1.2,0,1.2])E(i-e*2.4,-r.floorH+3,-10.4+t,.22,.98,.16,l,0),E(i-e*2.4,-r.floorH+5.2,-10.4+t,.22,.98,.16,l,0);x(T(i-e*3.2,-r.floorH+4,o),_,.72)}E(0,6.4,-9.8,16.4,2.2,3.2,l,0),E(0,6.4,-8.18,10.2,1.35,.14,[.1,.16,.2],0);for(let e of[-3.6,-1.8,0,1.8,3.6])E(e,6.38,-8.12,1.15,.74,.08,e===0?b:y,1);for(let e of[-2.7,-.9,.9,2.7])E(e,6.4,-8.08,.16,1.4,.2,l,0);E(0,7.22,-8.15,10.4,.2,.22,_,1),E(0,5.22,-9.8,16.8,.32,3.4,a,.5)}}}else if(r.shape===`cheyenne_jct`){let e=r.pos[1]+5.95;n.addBox(r.pos[0],e,r.pos[2],14.5,.44,.82,0,c,0),n.addBox(r.pos[0],e,r.pos[2],.82,.44,14.5,0,c,0),n.addBox(r.pos[0],e-.34,r.pos[2],3.8,.32,3.8,0,l,0),n.addBox(r.pos[0],e-.54,r.pos[2],2.9,.14,2.9,0,g,1),x([r.pos[0],e-.75,r.pos[2]],g,1.55),i.push({top:[r.pos[0],e-.62,r.pos[2]],dir:[0,-1,0],height:10.2,topRX:1.55,topRZ:1.55,botRX:4.8,botRZ:4.8,yaw:0,col:g,intensity:.095});for(let e of[-1,1])for(let t of[-1,1]){let i=r.pos[0]+e*7.8,o=r.pos[2]+t*7.8;n.addBox(i,r.pos[1]-r.floorH+.85,o,1.35,1.7,1.35,0,d,.2),n.addBox(i,r.pos[1]-r.floorH+1.82,o,1.25,.28,1.25,0,a,.5),n.addBox(i,r.pos[1]-r.floorH+2.12,o,.42,.32,.42,0,_,1)}}else r.isBoxCavern||(n.addRing([r.pos[0],r.pos[1]-r.floorH*.68,r.pos[2]],[0,1,0],r.radius*.56,.36,14,t.darkSteel,0),n.addRing([r.pos[0],r.pos[1]-r.floorH*.64,r.pos[2]],[0,1,0],r.radius*.53,.1,14,t.trim,1)),x([r.pos[0],r.pos[1]+2.8,r.pos[2]],t.warmLight,1.35);return{geo:n.toGeometry(),volGeo:sn(i),fixtures:r}}function ln(e,t,n=-.55){let r=e.slice();for(let e=0;e<5;e++){let e=t.evalFullSDF(r[0],r[1],r[2])-n;if(Math.abs(e)<.25)break;let[i,a,o]=t.evalGrad(r[0],r[1],r[2]);r[0]+=i*e*.65,r[1]+=a*e*.65,r[2]+=o*e*.65}return r}function un(e,t,n,r){let i=Xt(r*97+n.id*419),a=on(),o=n.id>=4?[.96,.24,.38]:[1,.22,.08];for(let r of e.rooms){if(r.shape.startsWith(`cheyenne`)||r.isBoxCavern)continue;let e=r.radius,s=n.id>=4?4:3;for(let n=0;n<s;n++){let c=n/s*Math.PI*2+(i()-.5)*.45,l=(.48+i()*.45)*Math.PI*(i()>.5?1:-1),u=[];for(let i=0;i<=5;i++){let a=i/5,o=c+l*a+Math.sin(a*Math.PI*2.2+n)*.24,s=r.pos[1]-r.floorH*.9+a*(r.floorH+r.archTop*.72),d=e*(.92-(Math.abs(a-.5)*1.4)**2*.14);u.push(ln([r.pos[0]+Math.cos(o)*d,s,r.pos[2]+Math.sin(o)*d],t,i===0?.45:i===5?-1.4:-.55))}let d=[];for(let e=0;e<=12;e++)d.push(Yt(u,e/12));let f=.78+i()*.34;a.addTube(d,f,.14,5,o,2)}}return a.toGeometry()}function dn(e){let t=1/0,n=-1/0,r=1/0,a=-1/0,o=1/0,c=-1/0;for(let i of e.prims)i.minX<t&&(t=i.minX),i.maxX>n&&(n=i.maxX),i.minY<r&&(r=i.minY),i.maxY>a&&(a=i.maxY),i.minZ<o&&(o=i.minZ),i.maxZ>c&&(c=i.maxZ);t-=4,n+=4,r-=4,a+=4,o-=4,c+=4;let l=Math.max(8,n-t),u=Math.max(8,a-r),d=Math.max(8,c-o),f=Math.max(24,Math.min(92,Math.round(l/2.2))),m=Math.max(20,Math.min(52,Math.round(u/1.9))),h=Math.max(24,Math.min(92,Math.round(d/2.2))),g=new Uint8Array(f*m*h),_=l/f,v=u/m,y=d/h,b=0;for(let n=0;n<h;n++){let i=o+(n+.5)*y;for(let n=0;n<m;n++){let a=r+(n+.5)*v;for(let n=0;n<f;n++){let r=t+(n+.5)*_,o=-e.evalBaseSDF(r,a,i),s=Math.max(0,Math.min(1,o/18*.5+.5));g[b++]=s*255+.5|0}}}let x=new L(g,f,m,h);return x.format=re,x.type=i,x.minFilter=p,x.magFilter=p,x.wrapS=A,x.wrapT=A,x.wrapR=A,x.unpackAlignment=1,x.needsUpdate=!0,{tex:x,min:new s(t,r,o),invSize:new s(1/l,1/u,1/d)}}var fn=`
  in float aFloor;
  uniform float uTime;
  uniform float uOrganicMix;
  uniform float uPulse;
  uniform float uHorizonBend;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;
  out float vViewDepth;
  out float vFloor;
  void main() {
    vec3 p = position;
    if (uOrganicMix > 0.25 && uPulse > 0.05) {
      float b = sin(p.x * 0.22 + uTime * 2.1) * cos(p.y * 0.20 - uTime * 1.6) * sin(p.z * 0.22 + uTime * 1.4);
      p += normal * (b * 0.24 * uOrganicMix * uPulse);
    }
    vec4 worldPos = modelMatrix * vec4(p, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vFloor = aFloor;
    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,pn=`
  precision highp float;
  precision highp sampler3D;
  uniform float uTime;
  uniform sampler3D uSdfTex;
  uniform vec3 uSdfMin;
  uniform vec3 uSdfInvSize;
  uniform vec3 uRockA, uRockB, uRockStrata, uOrgA, uOrgB, uTrim, uWarmLight, uFogColor;
  uniform vec3 uCamPos, uCamFwd;
  uniform vec3 uEntryPos;
  uniform vec3 uFlarePos;
  uniform float uFlareInt;
  uniform float uOrganicMix, uEmberFloor, uPulse, uIsCheyenne, uEntryBlendMode;
  uniform int uLightCount;
  uniform vec3 uLights[16];
  uniform vec3 uLightCols[16];
  in vec3 vWorldPos, vWorldNorm;
  in float vViewDepth, vFloor;
  out vec4 outColor;

  float sampleSdfAir(vec3 wp) {
    vec3 uvw = (wp - uSdfMin) * uSdfInvSize;
    if (any(lessThan(uvw, vec3(0.002))) || any(greaterThan(uvw, vec3(0.998)))) return 12.0;
    return (texture(uSdfTex, uvw).r * 2.0 - 1.0) * 18.0;
  }
  float computeSdfAO(vec3 wp, vec3 N) {
    float occ = 0.0;
    float w = 1.0;
    for (int s = 1; s <= 5; s++) {
      float h = 0.14 * float(s * s) + 0.52 * float(s);
      float d = sampleSdfAir(wp + N * h);
      occ += clamp((h - d) / max(0.5, h), 0.0, 1.0) * w;
      w *= 0.60;
    }
    return clamp(1.0 - occ * 0.44, 0.18, 1.0);
  }
  float computeSdfShadow(vec3 wp, vec3 N, vec3 lPos, float distL) {
    if (distL < 2.2) return 1.0;
    vec3 ro = wp + N * 0.72;
    vec3 rd = lPos - ro;
    float maxT = length(rd);
    if (maxT < 1.5) return 1.0;
    rd /= maxT;
    float t = 0.75;
    float res = 1.0;
    for (int s = 0; s < 10; s++) {
      float d = sampleSdfAir(ro + rd * t);
      if (d < -0.22) return 0.04;
      res = min(res, clamp(3.4 * max(0.0, d) / max(0.65, t), 0.04, 1.0));
      t += clamp(d, 0.75, 4.2);
      if (t > maxT - 1.2) break;
    }
    return res;
  }
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  vec3 triplanarMicroNormal(vec3 wp, vec3 gN, float freq) {
    vec3 w = pow(abs(gN), vec3(4.0));
    w /= max(0.001, w.x + w.y + w.z);
    float eps = 0.025;
    vec2 uvX = wp.yz * freq;
    float hx0 = noise2(uvX);
    vec3 dX = vec3(0.0, noise2(uvX + vec2(eps, 0.0)) - hx0, noise2(uvX + vec2(0.0, eps)) - hx0);
    vec2 uvY = wp.xz * freq;
    float hy0 = noise2(uvY);
    vec3 dY = vec3(noise2(uvY + vec2(eps, 0.0)) - hy0, 0.0, noise2(uvY + vec2(0.0, eps)) - hy0);
    vec2 uvZ = wp.xy * freq;
    float hz0 = noise2(uvZ);
    vec3 dZ = vec3(noise2(uvZ + vec2(eps, 0.0)) - hz0, noise2(uvZ + vec2(0.0, eps)) - hz0, 0.0);
    vec3 g = (dX * w.x + dY * w.y + dZ * w.z) / eps;
    return g - gN * dot(g, gN);
  }
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i+vec3(0,0,0)), hash31(i+vec3(1,0,0)), f.x),
          mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x),
          mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y), f.z);
  }
  float D_GGX(float NoH, float a) {
    float a2 = a * a;
    float d = (NoH * NoH) * (a2 - 1.0) + 1.0;
    return a2 / max(0.0001, 3.14159 * d * d);
  }
  float G_Smith(float NoV, float NoL, float r) {
    float k = (r + 1.0) * (r + 1.0) * 0.125;
    return (NoV / (NoV * (1.0 - k) + k)) * (NoL / (NoL * (1.0 - k) + k));
  }
  vec3 F_Schlick(float VoH, vec3 F0) {
    return F0 + (1.0 - F0) * pow(clamp(1.0 - VoH, 0.0, 1.0), 5.0);
  }

  void main() {
    vec3 geomN = normalize(vWorldNorm);
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);

    vec3 wpR = vWorldPos * 0.16;
    float nLow = noise3(wpR * 0.85);
    float nMid = noise3(wpR * 2.45 + vec3(4.1, 1.7, 8.3));
    float nHi = noise3(vWorldPos * 1.95 + vec3(nLow * 0.8));
    float fineGrit = noise3(vWorldPos * 8.6);
    float microGrit = noise3(vWorldPos * 22.0);
    float fbm = nLow * 0.50 + nMid * 0.32 + nHi * 0.18;

    // Stratum II Cheyenne-to-Basalt entry continuity blend (1.0 everywhere on Floor 1; smooth dissolve out of Room 0 on Floor 2)
    float entryDist = length(vWorldPos - uEntryPos);
    float cheyBlend = clamp(
      max(uIsCheyenne, uEntryBlendMode * (1.0 - smoothstep(10.5, 29.0, entryDist + (nLow - 0.5) * 6.5))),
      0.0,
      1.0
    );

    float strataWave = sin(vWorldPos.y * 0.52 + nLow * 2.1 + nMid * 0.65);
    float strataBand = smoothstep(0.25, 0.85, strataWave * 0.5 + 0.5);
    float fissure = (1.0 - smoothstep(0.0, 0.14, abs(nMid - 0.5) * 2.0)) * smoothstep(0.35, 0.85, nLow);

    float e = 0.22;
    vec3 pN = wpR * 2.45 + vec3(4.1, 1.7, 8.3);
    vec3 dNRock = vec3(
      noise3(pN + vec3(e,0,0)) - nMid,
      (noise3(pN + vec3(0,e,0)) - nMid) + cos(vWorldPos.y * 0.52 + nLow * 2.1) * 0.08,
      noise3(pN + vec3(0,0,e)) - nMid
    ) / e;
    vec3 N_rock = normalize(geomN + dNRock * 0.62 + vec3(nHi - 0.5, fineGrit - 0.5, (microGrit - 0.5) * 0.7) * 0.26);

    vec3 rockCol = mix(uRockB * 0.92, uRockA * 1.12, clamp(fbm * 1.15 - 0.08, 0.0, 1.0));
    rockCol = mix(rockCol, uRockStrata * 1.06, strataBand * 0.26);
    rockCol *= (0.82 + 0.26 * smoothstep(0.10, 0.85, N_rock.y));
    rockCol *= (1.0 - fissure * 0.46) * (0.85 + 0.28 * fineGrit);

    float floorMask = smoothstep(0.38, 0.86, vFloor) * cheyBlend;
    vec3 albedo = rockCol;
    vec3 N = N_rock;
    float roughness = mix(0.88, 0.74, strataBand);
    float metallic = 0.02;
    float ao = 1.0 - fissure * 0.36;
    float wetOrgMask = 0.0;
    float puddleMask = 0.0;

    // CHEYENNE MOUNTAIN BOARD-FORMED CONCRETE LINING + TIE-ROD DIMPLES + CHIPPED OLIVE DADO SCUFFING + ROCK BOLTS
    float cheyWall = cheyBlend * (1.0 - floorMask);
    if (cheyWall > 0.05) {
      float damageCrack = uEntryBlendMode * smoothstep(0.28, 0.62, fissure * 1.45 + nMid * 0.48);
      float concreteMask = smoothstep(0.26, 0.66, nLow * 0.72 + (1.0 - abs(geomN.y)) * 0.24 + max(0.0, -geomN.y) * 0.35)
                         * cheyWall * (1.0 - damageCrack * 0.78);
      float plankCoord = (abs(geomN.x) > abs(geomN.z)) ? vWorldPos.z : vWorldPos.x;
      float plankY = vWorldPos.y * 2.85 + plankCoord * 0.015;
      float plankRow = floor(plankY);
      float plankSeg = floor(plankCoord * 0.26 + fract(plankRow * 0.37) * 3.0);
      float plankVar = hash31(vec3(plankRow, plankSeg, 13.7));
      float plankSeamH = smoothstep(0.455, 0.495, abs(fract(plankY) - 0.5));
      float plankSeamV = smoothstep(0.482, 0.498, abs(fract(plankCoord * 0.26 + fract(plankRow * 0.37) * 3.0) - 0.5));
      float plankSeam = max(plankSeamH, plankSeamV * 0.75);
      float woodGrain = noise3(vec3(plankCoord * 1.65, vWorldPos.y * 13.5, (vWorldPos.x + vWorldPos.z) * 0.35));

      // Regular poured-concrete formwork snap-tie rod cone dimples along concrete lifts + lime/rust drip trails
      vec2 tieGrid = vec2(plankCoord * 0.38, vWorldPos.y * 0.56);
      vec2 tieCell = floor(tieGrid);
      vec2 tieUv = fract(tieGrid) - 0.5;
      float tieOn = step(0.18, hash31(vec3(tieCell, 7.3)));
      float tieDist = length(tieUv);
      float tieHole = tieOn * (1.0 - smoothstep(0.022, 0.054, tieDist));
      float tieRim = tieOn * smoothstep(0.044, 0.062, tieDist) * (1.0 - smoothstep(0.062, 0.098, tieDist));
      float tieDrip = tieOn * (1.0 - smoothstep(0.0, 0.044, abs(tieUv.x + (nHi - 0.5) * 0.03)))
                    * smoothstep(-0.42, -0.02, tieUv.y) * step(tieUv.y, 0.0);

      vec3 pouredBase = mix(vec3(0.24, 0.23, 0.20), vec3(0.33, 0.31, 0.27), plankVar);
      vec3 pouredWall = pouredBase * (0.86 + 0.24 * woodGrain) * (1.0 - plankSeam * 0.36);
      pouredWall = pouredWall * (1.0 - tieHole * 0.64) + vec3(0.045, 0.043, 0.038) * tieRim;
      pouredWall *= (1.0 - tieDrip * 0.30);

      // Chipped olive-drab dado band + horizontal scuffing / exposed concrete scrapes + dark top pinstripe
      float dadoBand = smoothstep(0.02, 0.20, vFloor) * (1.0 - smoothstep(0.38, 0.58, vFloor));
      float dadoTopLine = smoothstep(0.34, 0.38, vFloor) * (1.0 - smoothstep(0.40, 0.44, vFloor));
      float scuffHoriz = noise3(vec3(plankCoord * 0.92, vWorldPos.y * 7.6, (vWorldPos.x + vWorldPos.z) * 0.35));
      float scuffZone = smoothstep(0.04, 0.16, vFloor) * (1.0 - smoothstep(0.24, 0.38, vFloor));
      float scuffMask = smoothstep(0.55, 0.80, scuffHoriz * 0.70 + nHi * 0.30) * scuffZone;
      float paintChip = smoothstep(0.30, 0.62, nMid * 0.62 + nHi * 0.38) * (1.0 - scuffMask * 0.78) * (1.0 - damageCrack * 0.85);
      vec3 olivePaint = vec3(0.13, 0.22, 0.13) * (0.84 + 0.28 * fineGrit);
      float oliveCov = dadoBand * paintChip * cheyWall * 0.84;
      pouredWall = mix(pouredWall, olivePaint, oliveCov);
      // Exposed pale chipped concrete & dark rubber/metal bumper scuffs along lower dado
      pouredWall = mix(pouredWall, vec3(0.32, 0.31, 0.28), dadoBand * scuffMask * (1.0 - paintChip) * 0.58);
      pouredWall = mix(pouredWall, vec3(0.075, 0.08, 0.075), scuffMask * smoothstep(0.64, 0.86, fineGrit) * 0.50);
      pouredWall = mix(pouredWall, vec3(0.065, 0.085, 0.065), dadoTopLine * paintChip * cheyWall * 0.68);

      float seepN = noise3(vec3(vWorldPos.x * 0.48, vWorldPos.y * 0.055, vWorldPos.z * 0.48));
      float wallSeep = smoothstep(0.52, 0.84, seepN) * (1.0 - abs(geomN.y)) * cheyWall;
      pouredWall *= (1.0 - wallSeep * 0.40);

      vec3 boltCell = abs(fract(vWorldPos * 0.285) - 0.5);
      float boltPlate = (1.0 - smoothstep(0.024, 0.040, max(boltCell.y, min(boltCell.x, boltCell.z)))) * (1.0 - abs(geomN.y)) * (1.0 - concreteMask * 0.85);

      albedo = mix(albedo, pouredWall, concreteMask * 0.88);
      albedo = mix(albedo, vec3(0.18, 0.16, 0.14), boltPlate * cheyWall * 0.72);
      vec3 tieDimpleN = vec3(tieUv.x * 0.45, tieUv.y * 0.45, 0.0) * (tieRim * 2.2);
      vec3 N_conc = normalize(geomN + vec3(dNRock.x * 0.18, (plankSeam - 0.5) * 0.32 + (woodGrain - 0.5) * 0.16, dNRock.z * 0.18) + tieDimpleN);
      N = normalize(mix(N, N_conc, concreteMask * 0.82));
      float concRough = mix(mix(0.76, 0.54, oliveCov), 0.22, wallSeep);
      concRough = mix(concRough, 0.86, scuffMask * 0.65);
      roughness = mix(roughness, concRough, concreteMask * 0.88);
      ao *= mix(1.0, 0.42, smoothstep(0.05, 0.38, vFloor) * (1.0 - floorMask));
    }

    // WORN SEALED INDUSTRIAL CONCRETE HANGAR FLOOR + ORGANIC OIL/MOISTURE PUDDLES + SPECULAR AISLE POLISH
    float floorSpecBoost = 0.0;
    float cheySsr = 0.0;
    if (floorMask > 0.01) {
      vec2 fGrid = abs(fract(vWorldPos.xz * 0.125) - 0.5);
      float slabSeam = smoothstep(0.478, 0.498, max(fGrid.x, fGrid.y));
      float grime = smoothstep(0.32, 0.76, nLow * 0.58 + nMid * 0.42);
      float puddleField = noise3(vWorldPos * 0.095 + vec3(3.1, 0.0, 7.4)) * 0.58
                        + noise3(vWorldPos * 0.28 + vec3(nLow * 1.4, 0.0, nMid * 1.4)) * 0.42;
      float oilSpot = smoothstep(0.72, 0.88, noise3(vWorldPos * 0.24 + vec3(9.1, 0.0, 3.7)));
      puddleMask = clamp(smoothstep(0.46, 0.72, puddleField) + oilSpot * 0.65, 0.0, 1.0) * (1.0 - slabSeam * 0.85);

      vec3 concrete = vec3(0.24, 0.23, 0.20) * (0.84 + 0.28 * fineGrit) * (0.90 + 0.18 * microGrit);
      concrete *= (1.0 - slabSeam * 0.58) * (1.0 - grime * 0.28) * mix(1.0, 0.64, puddleMask) * (1.0 - oilSpot * 0.24);
      // Faint oil-slick thin-film sheen on deep oil spots
      vec3 oilIrid = 0.5 + 0.5 * cos(vec3(0.0, 2.1, 4.2) + (nHi * 5.0 + max(0.0, dot(geomN, V)) * 4.5));
      concrete += oilIrid * (oilSpot * puddleMask * 0.028);

      float paintWear = smoothstep(0.26, 0.70, nHi * 0.62 + fineGrit * 0.38);
      vec2 modG = abs(mod(vWorldPos.xz + 32.0, 64.0) - 32.0);
      float tireTrack = max(exp(-pow((modG.x - 1.65) * 2.1, 2.0)), exp(-pow((modG.y - 1.65) * 2.1, 2.0))) * (0.45 + 0.55 * nMid);
      concrete *= (1.0 - tireTrack * 0.22);

      float stripe = max((1.0 - smoothstep(0.14, 0.24, modG.x)) * step(0.38, fract(vWorldPos.z * 0.15)),
                         (1.0 - smoothstep(0.14, 0.24, modG.y)) * step(0.38, fract(vWorldPos.x * 0.15)));
      float curb = max(smoothstep(4.95, 5.2, modG.x) * (1.0 - smoothstep(5.45, 5.7, modG.x)),
                       smoothstep(4.95, 5.2, modG.y) * (1.0 - smoothstep(5.45, 5.7, modG.y)));
      float apronBox = max(smoothstep(11.4, 11.65, modG.x) * (1.0 - smoothstep(11.85, 12.1, modG.x)),
                           smoothstep(11.4, 11.65, modG.y) * (1.0 - smoothstep(11.85, 12.1, modG.y)));
      concrete = mix(concrete, vec3(0.56, 0.41, 0.13), clamp((stripe * 0.78 + curb * 0.36) * paintWear, 0.0, 0.78));
      concrete = mix(concrete, vec3(0.48, 0.49, 0.47), apronBox * paintWear * 0.34);

      albedo = mix(albedo, concrete, floorMask);
      float aislePolish = 1.0 - smoothstep(0.8, 5.8, min(modG.x, modG.y));
      // Modulate GGX roughness cleanly between 0.06 glossy wet oil/moisture puddles and 0.34 worn matte concrete
      float dryRough = clamp(0.34 + grime * 0.08 + slabSeam * 0.26 - aislePolish * 0.06, 0.22, 0.62);
      float floorRough = mix(dryRough, 0.06, puddleMask);
      roughness = mix(roughness, floorRough, floorMask);
      floorSpecBoost = floorMask * (1.0 - floorRough);
      // Organic SSR weight breakup matching real damp underground concrete puddles
      cheySsr = mix(0.14 + aislePolish * 0.14, 0.88, puddleMask) * (1.0 - slabSeam * 0.78);
      vec3 floorN = normalize(geomN + vec3(fineGrit - 0.5, 0.0, microGrit - 0.5) * mix(0.085, 0.010, clamp(puddleMask * 0.92 + aislePolish * 0.30, 0.0, 1.0)));
      N = normalize(mix(N, floorN, floorMask));
      ao *= mix(1.0, 0.52, smoothstep(0.86, 0.40, vFloor));
    }

    // STRATUM II VOLCANIC BASALT: GLOWING CYAN/AMBER MINERAL SEAMS + SUBTLE WET BASALT SPECULAR FLOOR REFLECTIONS
    float mineralGlow = 0.0;
    vec3 mineralCol = uTrim;
    float basaltSsr = 0.0;
    if (uEntryBlendMode > 0.05) {
      float basaltArea = uEntryBlendMode * (1.0 - cheyBlend);
      float seamVein = (1.0 - smoothstep(0.0, 0.095, abs(nMid - 0.5) * 2.0)) * smoothstep(0.44, 0.82, nLow);
      float seamSelect = smoothstep(0.34, 0.66, noise3(vWorldPos * 0.085 + vec3(5.2, 1.3, 9.4)));
      mineralCol = mix(uTrim, uWarmLight, seamSelect);
      mineralGlow = seamVein * basaltArea * (0.62 + 0.38 * sin(uTime * 1.45 + vWorldPos.x * 0.14 + vWorldPos.z * 0.14));

      float basaltFloorMask = uEntryBlendMode * (1.0 - floorMask) * smoothstep(0.62, 0.86, geomN.y);
      if (basaltFloorMask > 0.01) {
        float bWet = smoothstep(0.32, 0.74, noise3(vWorldPos * 0.11 + vec3(1.7, 0.0, 5.9)) * 0.58 + nMid * 0.42);
        albedo *= mix(1.0, 0.66, bWet * basaltFloorMask);
        roughness = mix(roughness, mix(0.44, 0.13, bWet), basaltFloorMask);
        N = normalize(mix(N, normalize(geomN + dNRock * 0.14), basaltFloorMask * bWet * 0.72));
        floorSpecBoost = max(floorSpecBoost, basaltFloorMask * mix(0.24, 0.62, bWet));
        basaltSsr = basaltFloorMask * mix(0.16, 0.38, bWet);
      }
    }

    // Distance-faded close-range triplanar micro-normal perturbation (distCam < 18.0) for tactile detail without distance shimmer
    if (distCam < 18.0) {
      float microFade = 1.0 - smoothstep(3.8, 18.0, distCam);
      float microAmp = mix(0.16, 0.075 * (1.0 - puddleMask * 0.85), floorMask);
      vec3 microN = triplanarMicroNormal(vWorldPos, geomN, 17.5);
      N = normalize(N + microN * (microFade * microAmp));
    }

    float bioEmissive = 0.0;
    if (uOrganicMix > 0.02) {
      float orgField = nLow * 0.62 + nMid * 0.38;
      float thresh = mix(1.02, 0.08, uOrganicMix);
      wetOrgMask = smoothstep(thresh - 0.09, thresh + 0.09, orgField) * (1.0 - floorMask);
      if (wetOrgMask > 0.01) {
        float vein = 1.0 - smoothstep(0.0, 0.13, abs(nHi - 0.52));
        float pulse = 0.65 + 0.35 * sin(uTime * 2.8 - length(vWorldPos) * 0.10);
        vec3 bioCol = mix(uOrgB, uOrgA, clamp(fbm * 1.1, 0.0, 1.0)) * (0.84 + 0.30 * smoothstep(-0.2, 0.8, N_rock.y));
        albedo = mix(albedo, bioCol, wetOrgMask);
        N = normalize(mix(N, normalize(geomN + dNRock * 0.45), wetOrgMask));
        roughness = mix(roughness, 0.22, wetOrgMask);
        bioEmissive = vein * wetOrgMask * (0.45 + 0.55 * uPulse) * pulse;
      }
    }

    float emberGlow = 0.0;
    if (uEmberFloor > 0.02) {
      float lavaCrack = (1.0 - smoothstep(0.0, 0.12, abs(nMid - 0.5))) * smoothstep(0.42, 0.85, nLow);
      emberGlow = lavaCrack * smoothstep(0.16, 0.72, geomN.y) * uEmberFloor * (0.78 + 0.22 * sin(uTime * 2.4 + vWorldPos.x * 0.2));
    }

    vec3 F0 = mix(vec3(0.04) + vec3(0.032) * floorSpecBoost, albedo, metallic);
    float NoV = max(0.001, dot(N, V));
    vec3 Lo = vec3(0.0);
    vec3 volScatter = vec3(0.0);
    vec3 rayDir = -V;

    ao *= computeSdfAO(vWorldPos, geomN);

    for (int i = 0; i < 16; i++) {
      if (i >= uLightCount) break;
      vec3 Lvec = uLights[i] - vWorldPos;
      float d2 = dot(Lvec, Lvec);
      if (d2 < 880.0) {
        float d = sqrt(d2);
        vec3 L = Lvec / max(0.001, d);
        float NoL = max(0.0, dot(N, L));
        if (NoL > 0.0) {
          float sh = (i < 6) ? computeSdfShadow(vWorldPos, geomN, uLights[i], d) : 1.0;
          if (sh > 0.02) {
            vec3 H = normalize(L + V);
            float NoH = max(0.0, dot(N, H));
            float VoH = max(0.0, dot(V, H));
            float shroud = mix(0.36, 1.38, smoothstep(-0.22, 0.52, L.y));
            float att = 1.0 / (1.0 + 0.022 * d2 + 0.052 * d);
            vec3 radiance = uLightCols[i] * (4.15 * att * shroud * sh);
            vec3 F = F_Schlick(VoH, F0);
            float D = D_GGX(NoH, roughness * roughness);
            float G = G_Smith(NoV, NoL, roughness);
            vec3 spec = (D * G * F) / max(0.001, 4.0 * NoV * NoL);
            vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
            Lo += (kD * albedo / 3.14159 + spec * (1.0 + floorSpecBoost * 1.15)) * radiance * NoL;
          }
        }
      }
      if (i < 8) {
        vec3 camToL = uLights[i] - uCamPos;
        float tProj = dot(camToL, rayDir);
        if (tProj > 0.6 && tProj < distCam) {
          vec3 closest = uCamPos + rayDir * tProj;
          float dRay2 = dot(closest - uLights[i], closest - uLights[i]);
          volScatter += uLightCols[i] * ((0.018 / (1.0 + dRay2 * 1.55)) * exp(-tProj * 0.028));
        }
      }
    }

    // Tactical S-4 nose light + deployed Element-115 flare
    float spot = smoothstep(0.68, 0.96, dot(rayDir, uCamFwd));
    float attSpot = 1.0 / (1.0 + 0.008 * distCam * distCam);
    {
      float NoL = max(0.0, dot(N, V));
      vec3 F = F_Schlick(NoV, F0);
      float D = D_GGX(NoV, roughness * roughness);
      Lo += ((1.0 - F) * albedo * 0.3183 + F * D * 0.06) * vec3(0.92, 0.94, 0.98) * (NoL * spot * 0.65 * attSpot);
    }
    if (uFlareInt > 0.02) {
      vec3 fVec = uFlarePos - vWorldPos;
      float fd2 = dot(fVec, fVec);
      float fNoL = max(0.0, dot(N, fVec / max(0.001, sqrt(fd2))));
      Lo += albedo * vec3(0.32, 1.0, 0.72) * (fNoL * uFlareInt * 4.5 / (1.0 + 0.02 * fd2));
    }

    vec3 amb = mix(mix(uRockB, uOrgB, wetOrgMask) * 0.38, mix(uRockA, uOrgA, wetOrgMask) * 0.72, N.y * 0.5 + 0.5) * 0.18 * ao;
    float mica = pow(max(0.0, nHi * fineGrit), 10.0) * 0.14 * (1.0 - floorMask) * (1.0 - wetOrgMask);
    float fres = pow(1.0 - NoV, 3.6) * (0.015 + wetOrgMask * 0.34);

    vec3 col = amb * albedo + Lo * mix(1.0, ao, 0.52) + uWarmLight * mica + uTrim * fres + volScatter;
    col += uTrim * (bioEmissive * 0.95) + mineralCol * (mineralGlow * 0.88) + vec3(1.0, 0.32, 0.06) * (emberGlow * 2.4);

    float fogF = 1.0 - exp(-pow(vViewDepth * 0.0068, 1.52));
    col = mix(col, uFogColor * 0.42, clamp(fogF, 0.0, 0.90));

    // Strictly 0.0 on walls/ceilings; organic puddle-modulated floor SSR on Stratum I & subtle wet basalt floor SSR on Stratum II
    float ssrWeight = clamp(floorMask * cheySsr + basaltSsr, 0.0, 0.90);
    outColor = vec4(col, ssrWeight);
  }
`,mn=`
  in vec3 aCol;
  in float aTag;
  uniform float uTime;
  uniform float uHorizonBend;
  out vec3 vWorldPos, vWorldNorm, vCol;
  out float vTag, vViewDepth;
  void main() {
    vec3 p = position;
    if (aTag >= 2.0) {
      float u = fract(aTag);
      float tip = smoothstep(0.15, 1.0, u);
      p.x += sin(uTime * 2.2 + u * 7.5 + p.x * 0.25) * 0.22 * tip;
      p.z += cos(uTime * 1.9 + u * 6.5 + p.z * 0.25) * 0.18 * tip;
    }
    vec4 worldPos = modelMatrix * vec4(p, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vCol = aCol;
    vTag = aTag;
    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,hn=`
  precision highp float;
  precision highp sampler3D;
  uniform float uTime;
  uniform sampler3D uSdfTex;
  uniform vec3 uSdfMin;
  uniform vec3 uSdfInvSize;
  uniform vec3 uCamPos, uCamFwd, uFogColor;
  uniform int uLightCount;
  uniform vec3 uLights[16];
  uniform vec3 uLightCols[16];
  in vec3 vWorldPos, vWorldNorm, vCol;
  in float vTag, vViewDepth;
  out vec4 outColor;

  float sampleSdfAir(vec3 wp) {
    vec3 uvw = (wp - uSdfMin) * uSdfInvSize;
    if (any(lessThan(uvw, vec3(0.002))) || any(greaterThan(uvw, vec3(0.998)))) return 12.0;
    return (texture(uSdfTex, uvw).r * 2.0 - 1.0) * 18.0;
  }
  float computeSdfAO(vec3 wp, vec3 N) {
    float occ = 0.0, w = 1.0;
    for (int s = 1; s <= 4; s++) {
      float h = 0.16 * float(s * s) + 0.55 * float(s);
      float d = sampleSdfAir(wp + N * h);
      occ += clamp((h - d) / max(0.5, h), 0.0, 1.0) * w;
      w *= 0.58;
    }
    return clamp(1.0 - occ * 0.36, 0.28, 1.0);
  }
  float computeSdfShadow(vec3 wp, vec3 N, vec3 lPos, float distL) {
    if (distL < 2.2) return 1.0;
    vec3 ro = wp + N * 0.65;
    vec3 rd = lPos - ro;
    float maxT = length(rd);
    if (maxT < 1.5) return 1.0;
    rd /= maxT;
    float t = 0.75, res = 1.0;
    for (int s = 0; s < 10; s++) {
      float d = sampleSdfAir(ro + rd * t);
      if (d < -0.22) return 0.05;
      res = min(res, clamp(3.4 * max(0.0, d) / max(0.65, t), 0.05, 1.0));
      t += clamp(d, 0.75, 4.2);
      if (t > maxT - 1.2) break;
    }
    return res;
  }
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }
  vec3 triplanarMicroNormal(vec3 wp, vec3 gN, float freq) {
    vec3 w = pow(abs(gN), vec3(4.0));
    w /= max(0.001, w.x + w.y + w.z);
    float eps = 0.025;
    vec2 uvX = wp.yz * freq;
    float hx0 = noise2(uvX);
    vec3 dX = vec3(0.0, noise2(uvX + vec2(eps, 0.0)) - hx0, noise2(uvX + vec2(0.0, eps)) - hx0);
    vec2 uvY = wp.xz * freq;
    float hy0 = noise2(uvY);
    vec3 dY = vec3(noise2(uvY + vec2(eps, 0.0)) - hy0, 0.0, noise2(uvY + vec2(0.0, eps)) - hy0);
    vec2 uvZ = wp.xy * freq;
    float hz0 = noise2(uvZ);
    vec3 dZ = vec3(noise2(uvZ + vec2(eps, 0.0)) - hz0, noise2(uvZ + vec2(0.0, eps)) - hz0, 0.0);
    vec3 g = (dX * w.x + dY * w.y + dZ * w.z) / eps;
    return g - gN * dot(g, gN);
  }
  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i+vec3(0,0,0)), hash31(i+vec3(1,0,0)), f.x),
          mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x),
          mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y), f.z);
  }
  float D_GGX(float NoH, float a) {
    float a2 = a * a;
    float d = (NoH * NoH) * (a2 - 1.0) + 1.0;
    return a2 / max(0.0001, 3.14159 * d * d);
  }
  float G_Smith(float NoV, float NoL, float r) {
    float k = (r + 1.0) * (r + 1.0) * 0.125;
    return (NoV / (NoV * (1.0 - k) + k)) * (NoL / (NoL * (1.0 - k) + k));
  }
  vec3 F_Schlick(float VoH, vec3 F0) {
    return F0 + (1.0 - F0) * pow(clamp(1.0 - VoH, 0.0, 1.0), 5.0);
  }

  void main() {
    vec3 geomN = normalize(vWorldNorm) * (gl_FrontFacing ? 1.0 : -1.0);
    vec3 N = geomN;
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);
    vec3 rayDir = -V;
    vec3 col;

    if (vTag >= 2.0) {
      float u = fract(vTag);
      float twist = sin(vWorldPos.y * 2.4 + u * 22.0 + vWorldPos.x * 1.3) * 0.5 + 0.5;
      float ridge = smoothstep(0.62, 0.94, twist);
      float pulse = 0.55 + 0.45 * sin(u * 16.0 - uTime * 3.8);
      vec3 skin = mix(vec3(0.05, 0.015, 0.02), vec3(0.22, 0.04, 0.05), twist);
      float ndl = max(0.0, dot(N, V)) * 0.85 + (N.y * 0.5 + 0.5) * 0.35;
      float spec = pow(max(0.0, dot(N, normalize(V + vec3(0.2, 0.8, 0.2)))), 30.0) * 0.42;
      float fres = pow(1.0 - max(0.0, dot(N, V)), 2.5);
      col = skin * (0.35 + ndl) + vec3(0.9, 0.50, 0.40) * spec + vCol * (ridge * pulse * 1.15 * mix(1.35, 0.45, u) + fres * 0.30);
    } else if (vTag > 0.85) {
      float scan = 0.94 + 0.06 * sin(vWorldPos.y * 28.0 + uTime * 3.0);
      col = vCol * (3.65 * scan);
    } else {
      float nA = noise3(vWorldPos * 0.85);
      float nB = noise3(vWorldPos * 3.6 + vec3(2.3, 5.1, 1.7));
      float nMicro = noise3(vWorldPos * 14.0);
      vec3 base = vCol;
      float roughness = 0.52;
      float metallic = 0.55;

      if (vTag > 0.62 && vTag < 0.82) {
        float crinkle = sin(vWorldPos.z * 7.5 + vWorldPos.x * 7.5 + nB * 2.4) * 0.5 + 0.5;
        base = vCol * (0.82 + 0.20 * crinkle) * (0.90 + 0.14 * nMicro);
        roughness = mix(0.68, 0.40, crinkle);
        metallic = 0.12;
        N = normalize(N + vec3(nB - 0.5, (crinkle - 0.5) * 0.25, nMicro - 0.5) * 0.18);
      } else if (vTag > 0.35 && vTag < 0.62) {
        float stripe = step(0.5, fract((vWorldPos.x + vWorldPos.y + vWorldPos.z) * 0.82));
        float chip = smoothstep(0.32, 0.72, nB * 0.6 + nMicro * 0.4);
        vec3 haz = mix(vec3(0.10, 0.11, 0.12), vec3(0.60, 0.44, 0.12), stripe);
        base = mix(vec3(0.20, 0.19, 0.17), haz, chip * 0.85) * (0.82 + 0.24 * nA);
        roughness = mix(0.84, 0.54, chip);
        metallic = 0.08;
      } else if (vTag > 0.15 && vTag < 0.35) {
        float plank = smoothstep(0.44, 0.495, abs(fract(vWorldPos.y * 3.4) - 0.5));
        float damp = smoothstep(0.48, 0.82, noise3(vec3(vWorldPos.x * 0.5, vWorldPos.y * 0.08, vWorldPos.z * 0.5)));
        base = vCol * (0.76 + 0.28 * nB) * (0.88 + 0.18 * nMicro) * (1.0 - plank * 0.28) * (1.0 - damp * 0.32);
        roughness = mix(0.88, 0.42, damp);
        metallic = 0.02;
        N = normalize(N + vec3(nB - 0.5, nMicro - 0.5, (nA - 0.5)) * 0.20);
      } else {
        vec3 pGrid = abs(fract(vWorldPos * 0.65) - 0.5);
        float seam = smoothstep(0.455, 0.495, max(pGrid.y, min(pGrid.x, pGrid.z)));
        // Cast-iron rib bolt heads & vertical rust streaks dripping downward beneath bolts and pipe brackets
        vec2 boltCoord = (abs(geomN.x) > abs(geomN.z)) ? vWorldPos.zy : vWorldPos.xy;
        vec2 bGrid = boltCoord * 1.35;
        vec2 bCell = floor(bGrid);
        vec2 bUv = fract(bGrid) - 0.5;
        float bOn = step(0.24, hash31(vec3(bCell, 19.3)));
        float boltHead = bOn * (1.0 - smoothstep(0.042, 0.082, length(bUv)));
        float sideFactor = 1.0 - abs(geomN.y);
        float dripWander = (nB - 0.5) * 0.045;
        float boltDrip = bOn * (1.0 - smoothstep(0.014, 0.056, abs(bUv.x + dripWander)))
                       * smoothstep(-0.48, -0.02, bUv.y) * step(bUv.y, 0.0) * sideFactor;
        float bracketDrip = smoothstep(0.40, 0.49, pGrid.y) * sideFactor * smoothstep(0.32, 0.78, nA);
        float streakMask = clamp(boltDrip * 0.88 + bracketDrip * 0.52, 0.0, 1.0);

        float rustMask = smoothstep(0.46, 0.78, nA * 0.55 + nB * 0.45 + seam * 0.45);
        vec3 rustCol = mix(vec3(0.20, 0.09, 0.045), vec3(0.34, 0.16, 0.065), nMicro);
        vec3 streakRustCol = mix(vec3(0.18, 0.068, 0.028), vec3(0.30, 0.125, 0.045), nB);
        base = mix(vCol * (0.84 + 0.22 * nB), rustCol, rustMask * 0.78);
        base = mix(base, streakRustCol, streakMask * 0.72);
        base = base * (1.0 - seam * 0.44) + vec3(0.07) * boltHead;
        roughness = mix(mix(0.34, 0.84, rustMask), 0.88, streakMask);
        metallic = mix(mix(0.70, 0.14, rustMask), 0.10, streakMask);
        N = normalize(N + vec3(nB - 0.5, nMicro - 0.5, seam * 0.3) * 0.16);
      }

      // Distance-faded close-range triplanar micro-normal perturbation (distCam < 18.0)
      if (distCam < 18.0) {
        float microFade = 1.0 - smoothstep(3.5, 18.0, distCam);
        vec3 microN = triplanarMicroNormal(vWorldPos, geomN, 20.0);
        N = normalize(N + microN * (microFade * 0.14));
      }

      float propAo = computeSdfAO(vWorldPos, N);
      vec3 F0 = mix(vec3(0.04), base, metallic);
      float NoV = max(0.001, dot(N, V));
      vec3 Lo = vec3(0.0);
      for (int i = 0; i < 16; i++) {
        if (i >= uLightCount) break;
        vec3 Lvec = uLights[i] - vWorldPos;
        float d2 = dot(Lvec, Lvec);
        if (d2 > 880.0) continue;
        float d = sqrt(d2);
        vec3 L = Lvec / max(0.001, d);
        float NoL = max(0.0, dot(N, L));
        if (NoL <= 0.0) continue;
        float sh = (i < 6) ? computeSdfShadow(vWorldPos, N, uLights[i], d) : 1.0;
        if (sh <= 0.02) continue;
        vec3 H = normalize(L + V);
        float shroud = mix(0.42, 1.35, smoothstep(-0.22, 0.52, L.y));
        float att = 1.0 / (1.0 + 0.022 * d2 + 0.052 * d);
        vec3 radiance = uLightCols[i] * (4.15 * att * shroud * sh);
        vec3 F = F_Schlick(max(0.0, dot(V, H)), F0);
        float D = D_GGX(max(0.0, dot(N, H)), roughness * roughness);
        float G = G_Smith(NoV, NoL, roughness);
        vec3 spec = (D * G * F) / max(0.001, 4.0 * NoV * NoL);
        Lo += ((vec3(1.0) - F) * (1.0 - metallic) * base / 3.14159 + spec) * radiance * NoL;
      }
      float spot = smoothstep(0.68, 0.96, dot(rayDir, uCamFwd));
      float attSpot = 1.0 / (1.0 + 0.008 * distCam * distCam);
      Lo += base * vec3(0.92, 0.94, 0.98) * (max(0.0, dot(N, V)) * spot * 0.32 * attSpot);
      float hemi = N.y * 0.5 + 0.5;
      vec3 amb = base * mix(vec3(0.045, 0.048, 0.052), vec3(0.11, 0.115, 0.112), hemi) * propAo;
      col = amb + Lo * mix(1.0, propAo, 0.35);
    }

    if (vTag < 0.85) {
      for (int i = 0; i < 8; i++) {
        if (i >= uLightCount) break;
        vec3 camToL = uLights[i] - uCamPos;
        float tProj = dot(camToL, rayDir);
        if (tProj > 0.6 && tProj < distCam) {
          vec3 closest = uCamPos + rayDir * tProj;
          float dRay2 = dot(closest - uLights[i], closest - uLights[i]);
          col += uLightCols[i] * ((0.018 / (1.0 + dRay2 * 1.55)) * exp(-tProj * 0.028));
        }
      }
    }

    float fogF = 1.0 - exp(-pow(vViewDepth * 0.0068, 1.52));
    col = mix(col, uFogColor * 0.42, clamp(fogF, 0.0, 0.90));
    outColor = vec4(col, 0.0);
  }
`,gn=`
  in vec2 aUv;
  in vec3 aColor;
  in float aIntensity;
  uniform float uHorizonBend;
  out vec3 vWorldPos, vWorldNorm, vColor;
  out vec2 vUv;
  out float vIntensity, vViewDepth;
  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vColor = aColor;
    vUv = aUv;
    vIntensity = aIntensity;
    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,_n=`
  precision highp float;
  uniform float uTime;
  uniform vec3 uCamPos;
  in vec3 vWorldPos, vWorldNorm, vColor;
  in vec2 vUv;
  in float vIntensity, vViewDepth;
  out vec4 outColor;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i+vec3(0,0,0)), hash31(i+vec3(1,0,0)), f.x),
          mix(hash31(i+vec3(0,1,0)), hash31(i+vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i+vec3(0,0,1)), hash31(i+vec3(1,0,1)), f.x),
          mix(hash31(i+vec3(0,1,1)), hash31(i+vec3(1,1,1)), f.x), f.y), f.z);
  }

  void main() {
    vec3 N = normalize(vWorldNorm);
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);

    // Soft Fresnel edge fade so cone sides melt smoothly into darkness
    float edgeFade = pow(clamp(abs(dot(N, V)), 0.0, 1.0), 1.75);
    float topSoft = smoothstep(0.0, 0.14, vUv.y);
    float botFade = pow(clamp(1.0 - vUv.y, 0.0, 1.0), 1.85);
    float camFade = smoothstep(1.8, 7.4, distCam);
    float distAtt = exp(-max(0.0, vViewDepth) * 0.014);
    float haze = 0.78 + 0.22 * noise3(vWorldPos * 0.38 + vec3(0.0, uTime * 0.16, uTime * 0.08));

    float a = vIntensity * edgeFade * topSoft * botFade * camFade * distAtt * haze;
    outColor = vec4(vColor * a, 0.0);
  }
`;function vn(e){let t=Zt[e.floor]||Zt[1],n=e.floor===1,r=e.floor===2,i=tn(e),c=nn(i,t,n),l=an(c,n?2.4:2.6,n),u=dn(c),d=cn(i,t),f=t.tendrilsOn?un(i,c,t,e.seed||1986):null,p=d.fixtures.length?d.fixtures:i.rooms.map((e,n)=>({id:n,pos:[e.pos[0],e.pos[1]+2.5,e.pos[2]],col:t.warmLight.slice()})),m=p.map(e=>e.col.slice()),h=e.anomaly,g=r&&h&&h.bay5Room&&h.bay5Room.pos?[...h.bay5Room.pos]:h&&h.doorPos?[...h.doorPos]:e.sealPos?[...e.sealPos]:e.portalPos?[...e.portalPos]:[...i.rooms[i.rooms.length-1]?.pos||[0,0,0]],_=null,v=e=>{_=typeof e==`function`?e:null},y=Array.from({length:16},()=>new s(0,9999,0)),b=Array.from({length:16},()=>new s(0,0,0)),x=new P({glslVersion:o,vertexShader:fn,fragmentShader:pn,side:0,uniforms:{uTime:{value:0},uSdfTex:{value:u.tex},uSdfMin:{value:u.min},uSdfInvSize:{value:u.invSize},uRockA:{value:new s(...t.rockA)},uRockB:{value:new s(...t.rockB)},uRockStrata:{value:new s(...t.rockStrata)},uOrgA:{value:new s(...t.orgA)},uOrgB:{value:new s(...t.orgB)},uTrim:{value:new s(...t.trim)},uWarmLight:{value:new s(...t.warmLight)},uFogColor:{value:new s(...t.fog)},uCamPos:{value:new s},uCamFwd:{value:new s(0,0,-1)},uEntryPos:{value:new s(...i.entryPos||[0,0,0])},uFlarePos:{value:new s(0,-999,0)},uFlareInt:{value:0},uOrganicMix:{value:t.organicPct/100},uEmberFloor:{value:t.emberFloor},uPulse:{value:t.pulse},uIsCheyenne:{value:+!!n},uEntryBlendMode:{value:+!!r},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:y},uLightCols:{value:b}}}),C=new P({glslVersion:o,vertexShader:mn,fragmentShader:hn,side:2,uniforms:{uTime:{value:0},uSdfTex:{value:u.tex},uSdfMin:{value:u.min},uSdfInvSize:{value:u.invSize},uCamPos:{value:new s},uCamFwd:{value:new s(0,0,-1)},uFogColor:{value:new s(...t.fog)},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:y},uLightCols:{value:b}}}),w=null,T=null,E=new a,D=new S(l,x);if(D.frustumCulled=!1,E.add(D),d.geo){let e=new S(d.geo,C);e.frustumCulled=!1,E.add(e)}if(f){let e=new S(f,C);e.frustumCulled=!1,E.add(e)}return d.volGeo&&(w=new P({glslVersion:o,vertexShader:gn,fragmentShader:_n,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendEquationAlpha:100,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0},uCamPos:{value:new s},uHorizonBend:{value:0}}}),T=new S(d.volGeo,w),T.frustumCulled=!1,T.renderOrder=12,E.add(T)),{group:E,volMesh:T,sdfField:c,graph:i,fixtures:p,baseFixtureCols:m,breachPos:g,setFixtureFlickerFn:v,bgColor:t.bg,hasCheyenneFloors:n||r,updateFrame:(e,t,n,r,i,a=0)=>{if(_)for(let e=0;e<p.length;e++){let t=_(e,n,p[e],m[e]);if(typeof t==`number`&&Number.isFinite(t)){let n=m[e];p[e].col[0]=n[0]*t,p[e].col[1]=n[1]*t,p[e].col[2]=n[2]*t}}let o=e[0],s=e[1],c=e[2],l=p.slice().sort((e,t)=>(e.pos[0]-o)**2+(e.pos[1]-s)**2+(e.pos[2]-c)**2-((t.pos[0]-o)**2+(t.pos[1]-s)**2+(t.pos[2]-c)**2)),u=Math.min(16,l.length);for(let e=0;e<16;e++){let t=l[e];t?(y[e].set(t.pos[0],t.pos[1],t.pos[2]),b[e].set(t.col[0],t.col[1],t.col[2])):(y[e].set(0,9999,0),b[e].set(0,0,0))}x.uniforms.uTime.value=n,x.uniforms.uCamPos.value.set(o,s,c),x.uniforms.uCamFwd.value.set(t[0],t[1],t[2]),x.uniforms.uFlarePos.value.set(r[0],r[1],r[2]),x.uniforms.uFlareInt.value=i,x.uniforms.uHorizonBend.value=a,x.uniforms.uLightCount.value=u,C.uniforms.uTime.value=n,C.uniforms.uCamPos.value.set(o,s,c),C.uniforms.uCamFwd.value.set(t[0],t[1],t[2]),C.uniforms.uHorizonBend.value=a,C.uniforms.uLightCount.value=u,w&&(w.uniforms.uTime.value=n,w.uniforms.uCamPos.value.set(o,s,c),w.uniforms.uHorizonBend.value=a)},dispose:()=>{l.dispose(),d.geo&&d.geo.dispose(),d.volGeo&&d.volGeo.dispose(),f&&f.dispose(),u.tex.dispose(),x.dispose(),C.dispose(),w&&w.dispose()}}}var yn=`
uniform float uTime;
uniform float uPeristalsis;
uniform float uWarp;
uniform float uHorizonBend;
varying vec3 vWorldPos;
varying vec3 vWorldNorm;

float vHeartbeat(float t) {
  float cyc = fract(t * 0.72);
  return exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
}

void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vec3 wn = normalize(mat3(modelMatrix) * normal);

  // Peristaltic breathing & organic wall warp on deep strata (0 on Floor 1 sharp geometry!)
  if (uPeristalsis > 0.01 || uWarp > 0.01) {
    float hb = vHeartbeat(uTime - wp.z * 0.022);
    float wave = sin(wp.z * 0.28 - uTime * 2.1) * 0.42 + cos(wp.x * 0.26 + wp.y * 0.24 - uTime * 1.45) * 0.32 + hb * 0.48;
    float lobe = (sin(wp.x * 0.38 + wp.z * 0.31) * cos(wp.y * 0.34 - wp.z * 0.22)) * 0.58;
    float disp = wave * uPeristalsis * 0.55 + lobe * uWarp * 0.52;
    wp.xyz += wn * disp;
    // Perturb world normal analytically so Sobel ink edges breathe and ripple with the tissue!
    vec3 pert = vec3(
      cos(wp.x * 0.38 + wp.z * 0.31 - uTime * 1.1),
      sin(wp.y * 0.34 - wp.z * 0.22 + uTime * 0.9),
      cos(wp.z * 0.28 - uTime * 2.1)
    ) * (0.14 * uPeristalsis + 0.18 * uWarp);
    wn = normalize(wn + pert);
  }

  vWorldPos = wp.xyz;
  vWorldNorm = wn;
  vec4 viewPos = viewMatrix * wp;
  // Phased non-Euclidean horizon bend (Floor 5 Boss Phases 2-3): 0.0 displacement inside d < 18 so near-field combat stays 100% honest!
  if (uHorizonBend > 0.00001) {
    float farD = max(0.0, length(viewPos.xyz) - 18.0);
    viewPos.y += uHorizonBend * farD * farD;
  }
  gl_Position = projectionMatrix * viewPos;
}`;function bn({mode:e=0,baseColor:t=[.78,.76,.72],darkColor:n=[.34,.35,.39],emberStrength:r=0,peristalsis:i=0,warp:a=0,nerveStrength:o=0,side:c=0}={}){return new P({side:c,uniforms:{uTime:{value:0},uMode:{value:e},uBaseColor:{value:new s(...t)},uDarkColor:{value:new s(...n)},uEmberStrength:{value:r},uPeristalsis:{value:i},uWarp:{value:a},uHorizonBend:{value:0},uNerveStrength:{value:o},uShipLightPos:{value:new s(0,0,-2)},uFlarePos:{value:new s(0,-999,0)},uFlareInt:{value:0},uHellLightPos:{value:new s(0,-18,-140)}},vertexShader:yn,fragmentShader:`
precision highp float;
varying vec3 vWorldPos;
varying vec3 vWorldNorm;

uniform float uTime;
uniform int uMode;
uniform vec3 uBaseColor;
uniform vec3 uDarkColor;
uniform float uEmberStrength;
uniform float uPeristalsis;
uniform float uWarp;
uniform float uNerveStrength;
uniform vec3 uShipLightPos;
uniform vec3 uFlarePos;
uniform float uFlareInt;
uniform vec3 uHellLightPos;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float hash31(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}
float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i), hash31(i + vec3(1,0,0)), f.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}
float fbm3(vec3 p) {
  float v = 0.0, a = 0.5;
  for (int i = 0; i < 3; i++) {
    v += a * noise3(p);
    p = p * 2.07 + vec3(13.1, 7.7, 5.3);
    a *= 0.5;
  }
  return v;
}
vec2 voronoi2(vec2 x) {
  vec2 n = floor(x);
  vec2 f = fract(x);
  float md1 = 8.0, md2 = 8.0;
  for (int j = -1; j <= 1; j++)
  for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(float(i), float(j));
    vec2 o = vec2(hash12(n + g + vec2(0.0, 1.7)), hash12(n + g + vec2(5.3, 2.9)));
    o = 0.5 + 0.42 * sin(uTime * 1.55 + 6.2831 * o);
    vec2 r = g + o - f;
    float d = dot(r, r);
    if (d < md1) { md2 = md1; md1 = d; }
    else if (d < md2) { md2 = d; }
  }
  return vec2(sqrt(md1), sqrt(md2) - sqrt(md1));
}
float heartbeat(float t) {
  float cyc = fract(t * 0.72);
  return exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
}

void main() {
  vec3 N = normalize(vWorldNorm);
  if (!gl_FrontFacing) N = -N;
  vec3 P = vWorldPos;

  vec3 an = abs(N);
  vec2 uv = (an.y > an.x && an.y > an.z) ? P.xz : ((an.x > an.z) ? P.zy : P.xy);

  float pat = 1.0;
  float emberCrack = 0.0;
  vec3 bioEmis = vec3(0.0);
  vec3 albedo = uBaseColor;

  if (uMode == 0) {
    // FLOOR 1 COLD STORAGE: Crisp riveted titanium bulkheads + overhead fluorescent strips
    vec2 cell = fract(uv * 0.28);
    float seam = smoothstep(0.018, 0.05, min(min(cell.x, 1.0 - cell.x), min(cell.y, 1.0 - cell.y)));
    float subGrid = smoothstep(0.015, 0.04, abs(fract(uv.x * 0.56) - 0.5));
    float grit = fbm3(P * 0.32);
    pat = mix(0.54, 1.0, seam) * mix(0.90, 1.0, subGrid) * (0.86 + grit * 0.22);
    albedo = mix(uDarkColor, uBaseColor, clamp(pat, 0.0, 1.0));
    float fluor = smoothstep(0.78, 0.94, -N.y) * smoothstep(0.28, 0.10, abs(fract(P.z * 0.12) - 0.5));
    bioEmis += vec3(0.55, 0.92, 0.85) * fluor * 0.42;
  } else if (uMode == 1) {
    // FLOOR 2 FRACTURED EXCAVATION: Split basalt strata + glowing mineral fissures
    float strata = sin(P.y * 1.45 + fbm3(P * 0.24) * 5.2) * 0.5 + 0.5;
    float crackN = abs(fbm3(P * 0.35) - 0.5);
    float crack = smoothstep(0.025, 0.095, crackN);
    pat = mix(0.36, 0.96, crack) * (0.72 + strata * 0.30);
    emberCrack = (1.0 - smoothstep(0.0, 0.048, crackN)) * uEmberStrength;
    albedo = mix(uDarkColor, uBaseColor, clamp(pat, 0.0, 1.0));
  } else if (uMode == 2) {
    // FLOOR 3 CALCIFIED OSSUARY: Carved bone-stone blocks + crimson tendon veins
    float row = floor(uv.y * 0.55);
    vec2 bUv = vec2(fract(uv.x * 0.32 + mod(row, 2.0) * 0.5), fract(uv.y * 0.55));
    float mortar = smoothstep(0.03, 0.085, min(min(bUv.x, 1.0 - bUv.x), min(bUv.y, 1.0 - bUv.y)));
    float blockTone = 0.80 + 0.24 * hash31(vec3(floor(uv.x * 0.32 + mod(row, 2.0) * 0.5), row, floor(P.z * 0.1)));
    float soot = fbm3(P * 0.26);
    pat = mix(0.32, 1.0, mortar) * blockTone * (0.78 + soot * 0.28);
    float deepCr = 1.0 - smoothstep(0.0, 0.045, abs(fbm3(P * 0.28) - 0.52));
    emberCrack = deepCr * uEmberStrength;
    albedo = mix(uDarkColor, uBaseColor, clamp(pat, 0.0, 1.0));
  } else {
    // FLOORS 4 & 5 LIVING ALIEN ORGANISM: Voronoi cellular membrane + pulsing bioluminescent nerve veins!
    vec2 vor = voronoi2(uv * (0.34 + 0.08 * uWarp) + vec2(0.0, -uTime * 0.14 * uPeristalsis));
    float cellMembrane = smoothstep(0.04, 0.25, vor.y);
    float veinLine = 1.0 - smoothstep(0.0, 0.12, vor.y);
    float hb = heartbeat(uTime - P.z * 0.02);
    float nerveWave = pow(max(0.0, sin(P.z * 0.26 - uTime * 4.2 + vor.x * 5.0)), 5.0) * uNerveStrength;

    albedo = mix(uDarkColor, uBaseColor, cellMembrane);
    albedo = mix(albedo, vec3(0.18, 0.05, 0.26), smoothstep(0.45, 0.95, vor.x) * 0.50);

    vec3 veinHue = mix(
      vec3(1.0, 0.12, 0.42),
      vec3(0.14, 1.0, 0.68),
      0.5 + 0.5 * sin(P.z * 0.14 + uTime * 1.5)
    );
    bioEmis += veinHue * veinLine * (0.32 + 0.92 * nerveWave + 0.45 * hb * uPeristalsis) * 0.85;
  }

  // Multi-source lighting
  vec3 hemi = mix(vec3(0.28, 0.27, 0.30), vec3(0.76, 0.74, 0.70), N.y * 0.5 + 0.5);
  vec3 sunDir = normalize(vec3(0.32, 0.85, 0.42));
  float diff = max(dot(N, sunDir), 0.0) * 0.50;

  vec3 toShip = uShipLightPos - P;
  float shipDist = length(toShip);
  vec3 shipDir = toShip / max(0.001, shipDist);
  float shipAtt = clamp(1.0 - shipDist / 50.0, 0.0, 1.0);
  float shipDiff = max(dot(N, shipDir), 0.0) * shipAtt * shipAtt * 1.25;

  vec3 toFl = uFlarePos - P;
  float flDist = length(toFl);
  float flAtt = clamp(1.0 - flDist / 42.0, 0.0, 1.0) * uFlareInt;
  float flDiff = max(dot(N, toFl / max(0.001, flDist)), 0.0) * flAtt * 0.95;

  vec3 toHell = uHellLightPos - P;
  float hellDist = length(toHell);
  float hellAtt = clamp(1.0 - hellDist / 96.0, 0.0, 1.0);
  float hellPulse = 0.88 + 0.12 * sin(uTime * 3.1 + P.z * 0.08);
  float hellDiff = (0.35 + 0.65 * max(dot(N, toHell / max(0.001, hellDist)), 0.0)) * hellAtt * hellPulse;

  vec3 lit = albedo * (hemi * 0.66 + vec3(diff + shipDiff + flDiff));
  lit += albedo * vec3(0.42, 0.22, 0.20) * (hellDiff * 0.85);

  // PBR micro-specular & Fresnel rim highlights across all strata (metallic titanium -> basalt -> wet alien viscera)
  float ndv = max(dot(N, shipDir), 0.0);
  float rim = pow(1.0 - ndv, 3.0) * shipAtt;
  if (uMode == 0) {
    float metalSpec = pow(ndv, 32.0) * shipAtt * 0.62 * pat;
    lit += vec3(0.72, 0.88, 1.0) * metalSpec + vec3(0.24, 0.56, 0.82) * rim * 0.24;
  } else if (uMode == 1 || uMode == 2) {
    float stoneSpec = pow(ndv, 18.0) * shipAtt * 0.34 * pat;
    lit += vec3(0.95, 0.72, 0.52) * stoneSpec + vec3(0.82, 0.32, 0.14) * rim * 0.22;
  } else {
    float wetSpec = pow(ndv, 26.0) * shipAtt * 0.95;
    vec3 fresCol = mix(vec3(0.95, 0.18, 0.45), vec3(0.25, 0.95, 0.82), 0.5 + 0.5 * sin(P.z * 0.12 - uTime));
    lit += vec3(1.0, 0.88, 0.94) * wetSpec + fresCol * rim * 0.48;
  }

  lit += bioEmis;
  if (emberCrack > 0.02) {
    float flick = 0.75 + 0.25 * sin(uTime * 4.5 + P.x * 0.7 + P.z * 0.5);
    lit = mix(lit, vec3(1.0, 0.14, 0.02), clamp(emberCrack * flick, 0.0, 0.95));
  }

  gl_FragColor = vec4(lit, 1.0);
}`})}function xn(){return new P({side:2,uniforms:{uTime:{value:0}},vertexShader:yn,fragmentShader:`
precision highp float;
varying vec3 vWorldPos;
uniform float uTime;

vec2 hash22(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return fract(sin(p) * 43758.5453);
}
float voronoiEdge(vec2 x) {
  vec2 n = floor(x), f = fract(x);
  float md = 8.0, md2 = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = hash22(n + g);
      o = 0.5 + 0.42 * sin(uTime * 0.45 + 6.2831 * o);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) { md2 = md; md = d; }
      else if (d < md2) { md2 = d; }
    }
  }
  return sqrt(md2) - sqrt(md);
}

void main() {
  vec2 p = vWorldPos.xz * 0.14 + vec2(0.0, uTime * 0.08);
  float edge = voronoiEdge(p);
  float vein = 1.0 - smoothstep(0.03, 0.26, edge);
  float pulse = 0.80 + 0.20 * sin(uTime * 2.2 + vWorldPos.x * 0.18 + vWorldPos.z * 0.14);
  // Cooled basalt crust = dark obsidian; molten veins = pure vivid crimson-red signal for Pass 2 hellfire!
  vec3 crust = vec3(0.06, 0.055, 0.065);
  vec3 magma = vec3(1.0, 0.12 + vein * 0.16, 0.02);
  vec3 col = mix(crust, magma, clamp(vein * 1.15 * pulse, 0.0, 1.0));
  gl_FragColor = vec4(col, 1.0);
}`})}function Sn(){return new P({side:2,uniforms:{uTime:{value:0}},vertexShader:`
varying vec2 vUv;
uniform float uTime;
void main() {
  vUv = uv;
  vec3 pos = position;
  float sway = sin(uTime * 6.5 + pos.y * 2.4 + position.x * 3.0) * 0.18 * vUv.y;
  pos.x += sway;
  pos.z += cos(uTime * 5.2 + pos.y * 2.8) * 0.15 * vUv.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
}`,fragmentShader:`
precision highp float;
varying vec2 vUv;
uniform float uTime;
void main() {
  float flick = 0.72 + 0.28 * sin(uTime * 11.0 + vUv.y * 9.0 + vUv.x * 6.2831);
  // Vivid crimson-amber signal (r >> g, b) triggers blazing hellfire glow in Pass 2!
  vec3 col = vec3(1.0, 0.18 * flick, 0.02);
  gl_FragColor = vec4(col, 1.0);
}`})}function Cn(){return new P({side:2,uniforms:{uTime:{value:0},uStabilized:{value:0}},vertexShader:`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,fragmentShader:`
precision highp float;
varying vec2 vUv;
uniform float uTime;
uniform float uStabilized;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash21(i), hash21(i + vec2(1,0)), f.x),
    mix(hash21(i + vec2(0,1)), hash21(i + vec2(1,1)), f.x),
    f.y
  );
}

void main() {
  vec2 uv = vUv * 2.0 - 1.0;
  float r = length(uv);
  float ang = atan(uv.y, uv.x);
  // Twisting abyssal spiral vortex
  float twist = ang + 4.8 * (1.0 - smoothstep(0.0, 1.0, r)) - uTime * 1.4;
  float arms = sin(twist * 5.0 + noise2(vec2(r * 6.0 - uTime * 1.8, ang * 2.0)) * 3.5) * 0.5 + 0.5;
  float rings = sin(r * 22.0 - uTime * 4.2) * 0.5 + 0.5;
  float eyeVoid = smoothstep(0.14, 0.34, r);
  float rimFlare = smoothstep(0.55, 0.94, r) * (1.0 - smoothstep(0.94, 1.02, r));

  // Unstabilized = pure roaring crimson-orange Hell Vortex; Stabilized (Rift Core shattered) = emerald-gold tear!
  vec3 hellCol = mix(vec3(0.04, 0.01, 0.02), vec3(1.0, 0.14, 0.02), clamp(arms * 0.78 + rings * 0.25 + rimFlare * 0.9, 0.0, 1.0) * eyeVoid);
  vec3 openCol = mix(vec3(0.02, 0.06, 0.05), vec3(0.05, 1.0, 0.55), clamp(arms * 0.65 + rings * 0.4 + rimFlare, 0.0, 1.0) * eyeVoid);
  vec3 col = mix(hellCol, openCol, uStabilized);
  gl_FragColor = vec4(col, 1.0);
}`})}function wn(){return new P({uniforms:{uTime:{value:0},uMorph:{value:.7}},vertexShader:`
varying vec3 vLocalNorm;
void main() {
  vLocalNorm = normalize(normal);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,fragmentShader:`
precision highp float;
varying vec3 vLocalNorm;
uniform float uTime;
uniform float uMorph;
void main() {
  vec3 N = normalize(vLocalNorm);
  float cyc = fract(uTime * 0.72);
  float hb = exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
  float gaze = N.z;
  float irisRing = smoothstep(0.68, 0.76, gaze);
  float dilate = 0.905 - 0.038 * hb;
  float pupil = smoothstep(dilate, dilate + 0.025, gaze);
  float fibers = 0.72 + 0.28 * sin(atan(N.y, N.x) * 26.0 + uTime * 2.2);
  vec3 irisCol = mix(vec3(1.0, 0.56, 0.08), vec3(0.14, 1.0, 0.74), clamp(uMorph, 0.0, 1.0)) * fibers;
  vec3 sclera = mix(vec3(0.76, 0.22, 0.28), vec3(0.92, 0.87, 0.80), smoothstep(0.20, 0.70, gaze));
  vec3 col = mix(sclera, irisCol * (1.15 + 0.55 * hb), irisRing);
  col = mix(col, vec3(0.02, 0.01, 0.03), pupil);
  gl_FragColor = vec4(col, 1.0);
}`})}function Tn(){return new P({uniforms:{uTime:{value:0}},vertexShader:`
varying vec3 vWorldPos;
varying vec3 vWorldNorm;
void main() {
  vec4 wp = modelMatrix * vec4(position, 1.0);
  vWorldPos = wp.xyz;
  vWorldNorm = normalize(mat3(modelMatrix) * normal);
  gl_Position = projectionMatrix * viewMatrix * wp;
}`,fragmentShader:`
precision highp float;
varying vec3 vWorldPos;
varying vec3 vWorldNorm;
uniform float uTime;
void main() {
  float cyc = fract(uTime * 0.72);
  float hb = exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
  float wave = 0.5 + 0.5 * sin(vWorldPos.y * 1.4 - uTime * 3.2 + vWorldPos.z * 0.4);
  vec3 col = mix(vec3(0.30, 0.06, 0.22), vec3(1.0, 0.18, 0.52), wave * 0.72 + hb * 0.28);
  gl_FragColor = vec4(col, 1.0);
}`})}function En(){let e=bn({mode:0,baseColor:[.82,.8,.76],darkColor:[.46,.48,.52],side:2}),t=bn({mode:0,baseColor:[.8,.78,.74],darkColor:[.42,.44,.48],side:1}),n=bn({mode:1,baseColor:[.62,.58,.54],darkColor:[.24,.23,.26],emberStrength:.55,peristalsis:.18,warp:.22,side:2}),r=bn({mode:1,baseColor:[.58,.54,.52],darkColor:[.22,.21,.24],emberStrength:.75,peristalsis:.22,warp:.28,side:1}),i=bn({mode:2,baseColor:[.64,.6,.56],darkColor:[.22,.2,.23],emberStrength:.5,peristalsis:.48,warp:.55,side:2}),a=bn({mode:2,baseColor:[.62,.58,.54],darkColor:[.2,.18,.22],emberStrength:.55,peristalsis:.58,warp:.68,side:1}),o=bn({mode:2,baseColor:[.58,.54,.5],darkColor:[.18,.16,.2],emberStrength:.28,peristalsis:.35,warp:.4,side:0}),s=bn({mode:3,baseColor:[.78,.3,.38],darkColor:[.36,.06,.15],peristalsis:1.05,warp:1.15,nerveStrength:1.35,side:2}),c=bn({mode:3,baseColor:[.8,.32,.4],darkColor:[.34,.05,.14],peristalsis:1.12,warp:1.22,nerveStrength:1.45,side:1}),d=bn({mode:3,baseColor:[.86,.26,.44],darkColor:[.28,.04,.18],emberStrength:.4,peristalsis:1.45,warp:1.55,nerveStrength:1.75,side:2}),f=bn({mode:3,baseColor:[.88,.28,.46],darkColor:[.26,.04,.16],emberStrength:.45,peristalsis:1.52,warp:1.62,nerveStrength:1.85,side:1}),p=xn(),m=Sn(),h=Cn(),g=wn(),_=Tn(),v=Mt(0xf4fcff,2536703,1.85),y=Mt(0xfff4d0,0xff6e14,1.8),b=Mt(0xd4fff2,1108136,1.85),x=Mt(0xffe0c8,0xff2808,1.75),S=new u({color:131845}),C=[e,t,n,r,i,a,o,s,c,d,f,p,m,h,g,_,v,y,b,x],w=[e,t,n,r,i,a,o,s,c,d,f];return{apron:new l({color:0xded9cd,roughness:.85,metalness:.08}),concrete:new l({color:0xc8c3b8,roughness:.82,metalness:.12}),concreteIn:new l({color:0xc0bbb0,roughness:.82,metalness:.12,side:1}),concreteDbl:new l({color:0xc0bbb0,roughness:.82,metalness:.12,side:2}),darkSteel:new l({color:6450300,roughness:.34,metalness:.72}),obsidian:new l({color:3093570,roughness:.24,metalness:.82}),wroughtIron:new l({color:2631214,roughness:.42,metalness:.68}),jetHull:new l({color:0xd0d6df,roughness:.36,metalness:.54}),beacon:new u({color:65416}),enemyEye:new u({color:2293674}),hellEmber:new u({color:0xff2205}),lanceBoltMat:v,prismBoltMat:y,orbRingMat:b,enemyPlasmaMat:x,blackHoleMat:S,industrial:e,industrialIn:t,basalt:n,basaltIn:r,gothicStone:i,gothicStoneIn:a,gothicStoneSolid:o,vascular:s,vascularIn:c,livingCore:d,livingCoreIn:f,magma:p,hellfireFlame:m,hellPortal:h,wallEye:g,tendril:_,animatedMaterials:C,surfaceMaterials:w}}function Dn(e,t=1){let n=new a,r=new S(new ee(.62,3.6,6),e.jetHull);r.rotation.x=-Math.PI/2,r.position.set(0,.2,-3.4),n.add(r);let i=new S(new E(2.3,.72,4.6),e.jetHull);i.position.set(0,.15,.2),n.add(i);for(let t of[-.95,.95]){let r=new S(new W(.46,.52,4.2,8),e.darkSteel);r.rotation.x=Math.PI/2,r.position.set(t,.05,1.1),n.add(r);let i=new S(new E(.14,1.45,1.55),e.jetHull);i.position.set(t*1.05,.95,2.25),i.rotation.z=t>0?-.18:.18,n.add(i)}for(let t of[-1,1]){let r=new S(new E(3.8,.14,1.45),e.jetHull);r.position.set(t*2.5,.22,.45),r.rotation.y=t*-.46,n.add(r);let i=new S(new E(1.7,.1,.9),e.jetHull);i.position.set(t*1.75,.05,2.55),i.rotation.y=t*-.35,n.add(i)}let o=new S(new I(.55,8,6),e.obsidian);return o.scale.set(.85,.65,2.4),o.position.set(0,.65,-1.45),n.add(o),n.scale.setScalar(t),n}function On(e,t,n,r,i,o,s){let c=new a;for(let a of[-1,1]){let s=Math.max(1,t),l=new S(new E(i,s,r),o);l.position.set(a*e,s*.5,0),c.add(l);for(let s=0;s<7;s++){let l=s/7,u=(s+1)/7,d=a*e*Math.cos(l*Math.PI*.5),f=t+(n-t)*Math.sin(l*Math.PI*.5)**.78,p=a*e*Math.cos(u*Math.PI*.5),m=t+(n-t)*Math.sin(u*Math.PI*.5)**.78,h=Math.hypot(p-d,m-f)+.18,g=new S(new E(h,i*.88,r*.92),o);g.position.set((d+p)*.5,(f+m)*.5,0),g.rotation.z=Math.atan2(m-f,p-d),c.add(g)}}let l=new S(new f(i*.85,0),s);return l.position.set(0,n-.15,0),c.add(l),c}function kn(e,t,n,r){let i=new a,o=new S(new W(e*.92,e,t-2.4,8),n);i.add(o);let s=new S(new E(e*2.5,1.4,e*2.5),n);s.position.y=-t*.5+.7,i.add(s);let c=new S(new E(e*2.7,1.3,e*2.7),n);c.position.y=t*.5-.65,i.add(c);let l=new S(new K(e*1.06,.14,6,8),r);return l.rotation.x=Math.PI/2,l.position.y=t*.25,i.add(l),i}function An(e,t,n){let r=new a,i=Math.max(3,Math.floor(e/1.1));for(let n=0;n<i;n++){let a=new S(new K(.22,.055,5,8),t);a.position.y=-n*(e/i),a.rotation.y=n%2*(Math.PI/2),r.add(a)}let o=-e,s=new S(new W(1.25,.55,.95,6),t);s.position.y=o,r.add(s);for(let e=0;e<6;e++){let n=e/6*Math.PI*2,i=new S(new ee(.11,.85,4),t);i.position.set(Math.cos(n)*1.15,o+.65,Math.sin(n)*1.15),r.add(i)}let c=new S(new ee(.88,2.35,7,4),n);return c.position.y=o+1.35,r.add(c),r}function jn(e,t){let n=new a;if(e===2){let e=new S(new f(1.45,0),t.wroughtIron);n.add(e);let r=new S(new K(2.15,.16,6,12),t.obsidian);n.add(r);for(let e of[-1,1]){let r=new S(new ee(.32,2.3,5),t.wroughtIron);r.position.set(e*1.15,1.35,.15),r.rotation.z=e*-.58,n.add(r);let i=new S(new E(.28,2.8,.85),t.obsidian);i.position.set(e*2.1,-.1,-.35),i.rotation.z=e*.32,n.add(i)}let i=new S(new f(.58,0),t.hellEmber);i.position.set(0,0,1.15),n.add(i)}else{let r=new S(new f(1.42,0),t.obsidian),i=new S(new E(.55,.48,1.85),t.darkSteel);i.position.set(-1.35,0,0);let a=new S(new E(.55,.48,1.85),t.darkSteel);a.position.set(1.35,0,0);let o=new S(new I(.45,8,6),t.enemyEye);if(o.position.set(0,0,1.05),n.add(r,i,a,o),e===1){let e=new S(new E(.22,1.9,1.1),t.darkSteel);e.position.set(0,1.1,-.2),n.add(e)}}return n}function Mn(t){let n=new j;n.background=new N(0xdad5c8),n.add(new V(0xfffdf6,6052966,2.2));let r=new se(0xffffff,2.8);r.position.set(22,34,18),n.add(r);let i=new S(new e(240,240),t.apron);i.rotation.x=-Math.PI/2,n.add(i);for(let e=18;e>=-26;e-=4.5){let r=new S(new E(.45,.04,2.2),t.darkSteel);r.position.set(0,.02,e),n.add(r)}for(let e of[-1,1])for(let r=0;r<5;r++){let i=new S(new ee(16+r*3,14+r%2*8,5),t.concrete);i.position.set(e*(34+r*6),6,10-r*18),i.rotation.y=r*.7,n.add(i)}let a=Dn(t,1.35);a.position.set(-7.8,1.45,2.2),a.rotation.y=-.32,n.add(a);let o=new S(new E(36,1.6,38),t.concrete);o.position.set(0,20.5,-30),n.add(o);let s=new S(new E(36,21,1.6),t.concrete);s.position.set(0,10.5,-48.5),n.add(s);for(let e of[-1,1]){let r=new S(new E(1.8,21,38),t.concrete);r.position.set(e*17.5,10.5,-30),n.add(r);let i=new S(new E(4.2,21,2.4),t.darkSteel);i.position.set(e*15.8,10.5,-12),n.add(i)}for(let e=-15;e>=-45;e-=6){for(let r of[-1,1]){let i=new S(new E(1.4,20.5,1.1),t.darkSteel);i.position.set(r*16,10.2,e),n.add(i)}let r=new S(new E(32,1.1,.9),t.darkSteel);r.position.set(0,19.2,e),n.add(r)}let c=new S(new E(28.5,15,1),t.darkSteel);c.position.set(0,7.5,-12.2),n.add(c);let l=new S(new K(7.6,.28,8,36),t.beacon);l.rotation.x=Math.PI/2,l.position.set(0,.18,-28),n.add(l);let u=kt({environment:`cheyenne`});u.root.scale.setScalar(2.15),u.root.position.set(0,3.6,-28),n.add(u.root);let d={group:u.root,ampGroup:u.hullGroup,saucer:u},f=new M(0xe8fff0,2.6,56,0);return f.position.set(0,12,-28),n.add(f),{scene:n,shutter:c,s4:d}}function Nn(t){let n=new j;n.background=new N(0xeae5d9),n.add(new V(0xfffdf4,6053994,2.1));let r=new se(0xffffff,2.5);r.position.set(14,48,22),n.add(r);let i=(r,i,a,o,s,c,l)=>{let u=new S(new e(r,i),t.concreteDbl);u.position.set(a,o,s),u.rotation.set(c,l,0),n.add(u)};i(10.8,58,0,0,-25,-Math.PI/2,0),i(10.8,58,0,9.2,-25,Math.PI/2,0),i(58,9.2,-5.4,4.6,-25,0,Math.PI/2),i(58,9.2,5.4,4.6,-25,0,-Math.PI/2),i(10.8,9.2,0,4.6,4,0,Math.PI);for(let e=-2;e>=-52;e-=7.5){for(let r of[-1,1]){let i=new S(new E(1.1,9.2,1.3),t.darkSteel);i.position.set(r*4.85,4.6,e),n.add(i)}let r=new S(new E(10.8,.95,.9),t.darkSteel);r.position.set(0,8.75,e),n.add(r)}let o=new S(new E(.24,.06,86),t.beacon);o.position.set(0,.03,-44),n.add(o);let s=new S(new E(140,56,2.4),t.concrete);s.position.set(0,37.2,-54),n.add(s);for(let e of[-1,1]){let r=new S(new E(64,10,2.4),t.concrete);r.position.set(e*36.4,4.6,-54),n.add(r)}let c=new S(new W(74,74,82,28,1,!0),t.concreteIn);c.position.set(0,22,-122),n.add(c);let l=new S(new ae(75,28),t.concrete);l.rotation.x=Math.PI/2,l.position.set(0,62,-122),n.add(l);let u=new S(new ae(75,28),t.magma);u.rotation.x=-Math.PI/2,u.position.set(0,-18,-122),n.add(u);let d=new S(new E(8.4,.9,36),t.concrete);d.position.set(0,-.45,-71),n.add(d);for(let e of[-4.05,4.05]){let r=new S(new E(.3,1.05,35.5),t.darkSteel);r.position.set(e,.52,-71),n.add(r)}let f=new a;f.position.set(0,25,-126);let p=new a,m=new S(new E(14.8,1.6,70),t.darkSteel);m.position.set(0,2.8,0),p.add(m);let h=new S(new E(12.2,1.5,44),t.darkSteel);h.position.set(-5.2,2.78,-4),h.rotation.y=.16,p.add(h);let g=new S(new E(10.6,8.8,58),t.jetHull);g.position.set(0,-2.4,0),p.add(g);let _=new S(new ee(7.2,16,4),t.jetHull);_.rotation.x=Math.PI/2,_.rotation.z=Math.PI/4,_.position.set(0,-2,36),p.add(_);let v=new S(new E(4.6,8.8,9.2),t.obsidian);v.position.set(5.8,7.6,-3),p.add(v);let y=new S(new E(5.2,2.2,6.2),t.jetHull);y.position.set(5.8,12.6,-3),p.add(y);let b=new S(new W(.32,.72,7.5,6),t.obsidian);b.position.set(5.8,17.2,-3),p.add(b);for(let[e,n,r,i]of[[2.6,15,26,0],[-1.8,14,25,0],[-6.6,-6,22,.16],[-3.2,-9,21,.16]]){let a=new S(new E(.45,.25,r),t.beacon);a.position.set(e,3.68,n),a.rotation.y=i,p.add(a)}for(let[e,n,r]of[[4.4,24,.3],[4.2,12,.2],[-6.8,14,-.4],[4,-20,.5]]){let i=Dn(t,.55);i.position.set(e,4.1,n),i.rotation.y=r,p.add(i)}p.rotation.z=Math.PI,p.rotation.y=.42,f.add(p);let x=new S(new K(28.5,.58,10,48),t.beacon);f.add(x),n.add(f);let C=new M(0xd8ffee,2.6,130,0);return C.position.set(0,18,-104),n.add(C),{scene:n,cvnGroup:f,shipModel:p,haloRing:x}}function Pn(e){let t=new a,n=new S(new f(3.3,0),e.hellEmber);t.add(n);let r=new S(new f(4.2,0),e.wroughtIron);r.scale.set(.95,1.35,.95),t.add(r);for(let n of[-1,1]){let r=new S(new ee(.85,5.2,6),e.obsidian);r.position.set(n*3.1,4.2,.4),r.rotation.z=n*-.55,t.add(r);let i=new S(new ee(.42,4,5),e.wroughtIron);i.position.set(n*5,6.8,.7),i.rotation.z=n*-.18,t.add(i)}let i=new a;for(let t=0;t<4;t++){let n=t<2?-1:1,r=t%2==0?1:-1,a=new S(new E(7.2,1.35,.55),e.obsidian);a.position.set(n*6.8,r*2.5,-1.2),a.rotation.z=n*r*.42,i.add(a);let o=new S(new E(6.4,.28,.75),e.hellEmber);o.position.set(n*6.8,r*2.5,-.85),o.rotation.z=n*r*.42,i.add(o)}t.add(i);let o=new a;o.add(new S(new K(6.8,.42,6,16),e.wroughtIron));for(let t=0;t<8;t++){let n=t/8*Math.PI*2,r=new S(new ee(.38,1.85,4),e.obsidian);r.position.set(Math.cos(n)*7.6,Math.sin(n)*7.6,0),r.rotation.z=n-Math.PI*.5,o.add(r)}t.add(o);let s=new S(new K(8.5,.34,6,18),e.obsidian);t.add(s);let c=new S(new I(1.15,8,6),e.hellEmber);return c.position.set(0,.2,3.6),t.add(c),{group:t,core:n,wingGroup:i,ringA:o,ringB:s}}function Fn(t,n){let r=new j,i=t.floor>=4,o=t.floor>=3;r.background=new N(i?1837076:o?1971222:2894640),r.add(new V(i?0xf6c8dc:o?0xf6dcd0:0xf4f2ea,i?3871272:o?3875360:4934998,1.78));let c=new se(0xffffff,1.45);c.position.set(14,34,16),r.add(c);let l=t.theme.surfaceKind,d=l===`industrial`?n.industrial:l===`basalt`?n.basalt:l===`vascular`?n.vascular:l===`living_core`?n.livingCore:n.gothicStone,p=l===`industrial`?n.industrialIn:l===`basalt`?n.basaltIn:l===`vascular`?n.vascularIn:l===`living_core`?n.livingCoreIn:n.gothicStoneIn,m=i?n.tendril:o?n.wroughtIron:n.darkSteel;n.wallEye&&n.wallEye.uniforms&&n.wallEye.uniforms.uMorph&&(n.wallEye.uniforms.uMorph.value=t.theme.morph||0);let h=[],g=[],_=[],y=[],x=t.floor>=4?7:t.floor>=3?4:1,C=t=>{let[a,s,c]=t.pos,[l,u,f]=t.half,p=(t,n,i,a,o,s,c)=>{let l=new S(new e(t,n,x,x),d);return l.position.set(i,a,o),l.rotation.set(s,c,0),r.add(l),l},h=(e,t,n)=>{let r=Math.max(.1,u-n*.5),i=Math.max(.1,u-n*.5),o=Math.max(.1,l-t*.5);p(l*2,r,a,s+u-r*.5,e,0,0),p(l*2,i,a,s-u+i*.5,e,0,0),p(o,n,a-l+o*.5,s,e,0,0),p(o,n,a+l-o*.5,s,e,0,0)},_=(e,t,n,r)=>{let i=Math.max(.1,u-n*.5),a=Math.max(.1,u-n*.5),o=Math.max(.1,f-t*.5);p(f*2,i,e,s+u-i*.5,c,0,r),p(f*2,a,e,s-u+a*.5,c,0,r),p(o,n,e,s,c-f+o*.5,0,r),p(o,n,e,s,c+f-o*.5,0,r)},v=(e,t,n)=>{let r=Math.max(.1,l-t*.5),i=Math.max(.1,f-n*.5);p(l*2,i,a,e,c-f+i*.5,Math.PI/2,0),p(l*2,i,a,e,c+f-i*.5,Math.PI/2,0),p(r,n,a-l+r*.5,e,c,Math.PI/2,0),p(r,n,a+l-r*.5,e,c,Math.PI/2,0)},y=t.role===`boss`?12.6:10.6,b=11.6;t.portals.nx?_(a-l,y,y,Math.PI/2):p(f*2,u*2,a-l,s,c,0,Math.PI/2),t.portals.px?_(a+l,y,y,-Math.PI/2):p(f*2,u*2,a+l,s,c,0,-Math.PI/2),t.portals.py?v(s+u,b,b):p(l*2,f*2,a,s+u,c,Math.PI/2,0),t.portals.ny?v(s-u,b,b):t.hasLavaFloor||p(l*2,f*2,a,s-u,c,-Math.PI/2,0);let C=null;if(t.portals.pz?h(c+f,y,y):C=p(l*2,u*2,a,s,c+f,0,Math.PI),t.portals.nz?h(c-f,y,y):p(l*2,u*2,a,s,c-f,0,0),t.hasLavaFloor&&!t.portals.ny){let t=new S(new e(l*2.04,f*2.04),n.magma);t.rotation.x=-Math.PI/2,t.position.set(a,s-u+.08,c),r.add(t)}if(t.portals.ny){let e=new S(new K(6,i?.52:.34,8,i?22:16),i?n.tendril:o?n.hellEmber:n.beacon);e.rotation.x=Math.PI/2,e.position.set(a,s-u+.16,c),r.add(e)}if(t.hasPillars&&t.role!==`boss`){let e=l*.68,t=f*.68;for(let l of[-1,1])for(let d of[-1,1]){let f=i?new S(new W(.95,1.35,u*1.98,10,6),n.tendril):o?kn(.85,u*1.98,n.gothicStoneSolid,n.wroughtIron):new S(new E(1.4,u*1.98,1.4),n.darkSteel);f.position.set(a+l*e,s,c+d*t),r.add(f)}}if(o&&t.role!==`boss`){let e=On(l*.94,u*.95,u*1.94,1.1,.95,i?n.vascular:n.gothicStoneSolid,m);e.position.set(a,s-u,c),r.add(e)}if(t.hasBraziers){let e=t.role===`boss`?[[-18,-12],[18,-12],[-18,12],[18,12]]:[[-l*.55,0],[l*.55,0]];for(let[i,o]of e){let e=An(t.role===`boss`?8.5:5.2,n.wroughtIron,n.hellfireFlame);e.position.set(a+i,s+u-.15,c+o),r.add(e),g.push({mesh:e,phase:a*.13+c*.17+i})}}return{plusZWall:C}},w=new Set(t.anomaly&&t.anomaly.type===`klein_corridor`&&Array.isArray(t.anomaly.segmentRoomIds)?t.anomaly.segmentRoomIds:[]),T=null;if(!t.isBossFloor)T=vn(t),r.add(T.group),r.background=new N(...T.bgColor);else for(let e of t.rooms)w.has(e.id)||C(e);let D=t.floor>=4?18:t.floor>=3?12:8,O=t.floor>=4?12:t.floor>=3?6:1,A=t.floor>=4?20:t.floor>=3?12:8,F=(e,t=r)=>{let o=e.halfLen*2,s=new S(new W(e.radius*1.08,e.radius*1.08,o,D,O,!0),p);s.position.set(e.pos[0],e.pos[1],e.pos[2]),e.axis===`z`?(s.rotation.x=Math.PI/2,s.rotation.y=Math.PI/8):(e.axis===`x`&&(s.rotation.z=Math.PI/2),s.rotation.y=Math.PI/8),t.add(s);for(let n=-e.halfLen*.55;n<=e.halfLen*.55;n+=5.8){let r=new S(new K(e.radius*1.01,i?.44:.3,8,A),m);e.axis===`z`?(r.position.set(e.pos[0],e.pos[1],e.pos[2]+n),r.rotation.z=Math.PI/8):e.axis===`x`?(r.position.set(e.pos[0]+n,e.pos[1],e.pos[2]),r.rotation.y=Math.PI/2):(r.position.set(e.pos[0],e.pos[1]+n,e.pos[2]),r.rotation.x=Math.PI/2),t.add(r)}if(e.hasTurbine){let r=new a;r.position.set(e.pos[0],e.pos[1],e.pos[2]);let i=new S(new K(e.radius*.94,.25,6,14),n.obsidian);i.rotation.x=Math.PI/2,r.add(i);for(let t=0;t<4;t++){let i=t/4*Math.PI*2,a=new S(new E(2.2,.22,.65),n.obsidian);a.position.set(Math.cos(i)*(e.radius*.68),0,Math.sin(i)*(e.radius*.68)),a.rotation.y=-i,r.add(a)}t.add(r),h.push(r)}};if(t.isBossFloor)for(let e of t.tunnels)w.has(e.fromId)||w.has(e.toId)||F(e,r);if(Array.isArray(t.wallEyes))for(let e of t.wallEyes){let t=new a;t.position.set(e.pos[0],e.pos[1],e.pos[2]);let i=new S(new I(e.radius,16,12),n.wallEye),o=new S(new K(e.radius*1.04,e.radius*.22,8,16),n.tendril);t.add(i,o),r.add(t),_.push({group:t,baseScale:1,phase:e.phase})}if(Array.isArray(t.tendrils))for(let e of t.tendrils){let t=new H([new s(...e.start),new s(...e.mid),new s(...e.end)]),i=new S(new v(t,14,e.radius,7,!1),n.tendril);r.add(i),y.push({mesh:i,phase:e.phase,baseX:i.position.x})}let L=(e,t=`#f59e0b`,n=`AREA 51 // SUBLEVEL`)=>{if(typeof document>`u`)return new u({color:t,side:2});let r=document.createElement(`canvas`);r.width=256,r.height=128;let i=r.getContext(`2d`);i.fillStyle=`#181a1d`,i.fillRect(0,0,256,128),i.fillStyle=t,i.fillRect(0,0,256,14),i.fillRect(0,114,256,14),i.fillStyle=`#111315`;for(let e=-20;e<280;e+=26)i.beginPath(),i.moveTo(e,0),i.lineTo(e+12,0),i.lineTo(e+4,14),i.lineTo(e-8,14),i.fill(),i.beginPath(),i.moveTo(e,114),i.lineTo(e+12,114),i.lineTo(e+4,128),i.lineTo(e-8,128),i.fill();i.strokeStyle=t,i.lineWidth=3,i.strokeRect(8,20,240,88),i.fillStyle=`#f3eee2`,i.font=`bold 46px ui-monospace, Menlo, monospace`,i.textAlign=`center`,i.textBaseline=`middle`,i.fillText(e,128,56),i.fillStyle=t,i.font=`bold 14px ui-monospace, Menlo, monospace`,i.fillText(n,128,92);let a=new k(r);return a.needsUpdate=!0,new u({map:a,side:2})},R=()=>new P({side:0,uniforms:{uPortalTex:{value:null},uRes:{value:new b(1280,720)},uTime:{value:0},uActive:{value:1}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,fragmentShader:`
      precision highp float;
      uniform sampler2D uPortalTex;
      uniform vec2 uRes;
      uniform float uTime;
      uniform float uActive;
      varying vec2 vUv;
      void main() {
        vec2 suv = clamp(gl_FragCoord.xy / max(vec2(1.0), uRes), vec2(0.002), vec2(0.998));
        vec3 col = texture2D(uPortalTex, suv).rgb;
        col = pow(max(col, vec3(0.0)), vec3(1.52)) * vec3(1.06, 0.85, 0.78);
        vec2 ed = min(vUv, 1.0 - vUv);
        float border = 1.0 - smoothstep(0.0, 0.06, min(ed.x, ed.y));
        float shim = 0.5 + 0.5 * sin(uTime * 3.2 + (vUv.x + vUv.y) * 14.0);
        vec3 rimCol = mix(vec3(0.14, 0.86, 0.62), vec3(1.15, 0.42, 0.18), shim);
        col = mix(col, rimCol, border * 0.62 * uActive);
        gl_FragColor = vec4(col, 0.0);
      }
    `}),z={type:t.anomaly?t.anomaly.type:`none`},B=t.anomaly;if(B&&B.type===`five_corner`){if(!T&&(B.closingTunnel&&F(B.closingTunnel,r),B.bay5Tunnel&&F(B.bay5Tunnel,r),B.bay5Room)){let e=B.bay5Room;C({id:99,pos:e.pos,half:e.half,role:`seal`,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!1,[e.oppKey]:!0},hasPillars:!1,hasLavaFloor:!0,hasBraziers:!0})}let i=(e,t=4.2,r=0)=>{let i=new P({uniforms:{uTime:{value:0},uCol:{value:new s(...e)},uSpeed:{value:t},uPhase:{value:r}},vertexShader:`
          void main() {
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,fragmentShader:`
          precision highp float;
          uniform float uTime, uSpeed, uPhase;
          uniform vec3 uCol;
          void main() {
            float cyc = fract(uTime * uSpeed * 0.25 + uPhase);
            float pulse = 0.25 + 1.85 * (smoothstep(0.0, 0.14, cyc) * (1.0 - smoothstep(0.22, 0.44, cyc)));
            gl_FragColor = vec4(uCol * pulse, 0.0);
          }
        `});return n.animatedMaterials.push(i),i},o=(t,i,o,s,c)=>{let l=new a;l.position.set(s[0],s[1],s[2]),l.lookAt(c[0],s[1],c[2]);let d=new u({color:o,side:2}),f=L(t,o,i),p=new S(new E(8.6,.42,.48),n.darkSteel);p.position.set(0,2.05,-.15),l.add(p);for(let e of[-3.4,3.4]){let t=new S(new W(.11,.11,2.6,6),n.wroughtIron);t.position.set(e,3.35,-.15),l.add(t)}let m=new S(new E(7.3,3.7,.28),n.wroughtIron);m.position.set(0,0,-.18),l.add(m);for(let e of[-1.88,1.88]){let t=new S(new E(7.2,.14,.16),d);t.position.set(0,e,.04),l.add(t)}let h=new S(new e(6.9,3.45),f);return h.position.set(0,0,.02),l.add(h),r.add(l),l},c=(e,t)=>{let i=new a;i.position.set(e[0],e[1],e[2]);let o=new S(new U(5.05,5.65,24),n.darkSteel);o.rotation.x=-Math.PI/2;let s=new S(new U(4.1,4.92,24),t);s.rotation.x=-Math.PI/2,s.position.y=.03;let c=new S(new U(3.48,3.7,24),t);c.rotation.x=-Math.PI/2,c.position.y=.03,i.add(o,s,c);for(let e=0;e<4;e++){let r=e/4*Math.PI*2+Math.PI*.25,a=new S(new E(.62,.16,.62),n.wroughtIron);a.position.set(Math.cos(r)*5.35,.08,Math.sin(r)*5.35),a.rotation.y=r;let o=new S(new E(.32,.08,.32),t);o.position.set(Math.cos(r)*5.35,.18,Math.sin(r)*5.35),o.rotation.y=r,i.add(a,o)}r.add(i)},l=[{label:`BAY 01`,sub:`SECTOR NORTH`,hex:`#f59e0b`},{label:`BAY 02`,sub:`CORE DRILL`,hex:`#38bdf8`},{label:`BAY 03`,sub:`SEISMIC BAY`,hex:`#a855f7`},{label:`BAY 04`,sub:`BLAST LOCK`,hex:`#ef4444`}],d=l.map(e=>new u({color:e.hex,side:2}));for(let e=0;e<B.corners.length;e++){let t=B.corners[e],n=l[e%l.length];o(n.label,n.sub,n.hex,[t.pos[0],t.pos[1]+5.75,t.pos[2]],B.ringCenter),c([t.pos[0],t.pos[1]-8.2,t.pos[2]],d[e%d.length])}let p=t.rooms.find(e=>e.id===B.bay5HostRoomId);if(B.bay5Room){let e=new u({color:`#34d399`,side:2}),t=B.bay5Room.pos;o(`BAY 05`,`ANOMALY BREACH`,`#34d399`,[t[0],t[1]+5.85,t[2]],p?p.pos:B.ringCenter),c([t[0],t[1]-8.4,t[2]],e)}let m=Math.sign(B.drillCornerPos[0]-B.ringCenter[0])||1,h=Math.sign(B.drillCornerPos[2]-B.ringCenter[2])||-1,g=new a;g.position.set(B.drillCornerPos[0]+m*4.4,B.drillCornerPos[1]-6.6,B.drillCornerPos[2]+h*4.4),g.rotation.y=Math.atan2(m,h);let _=new u({color:0xf59e0b}),y=new S(new E(3.2,1.35,4.6),n.darkSteel);y.position.set(0,.35,0),g.add(y);for(let e of[-1.72,1.72]){let t=new S(new E(.65,.95,4.9),n.wroughtIron);t.position.set(e,-.35,0);let r=new S(new E(.14,.24,4.2),_);r.position.set(e*1.16,.45,0),g.add(t,r)}for(let e of[-1,1])for(let t of[-1,1]){let r=new S(new W(.16,.2,2.3,6),n.wroughtIron);r.position.set(e*2.15,-.68,t*1.95),r.rotation.z=e*.52,r.rotation.x=t*-.28;let i=new S(new E(.95,.22,.95),n.darkSteel);i.position.set(e*2.72,-1.52,t*2.25),g.add(r,i)}let b=new S(new E(2.6,1.55,2.5),n.obsidian);b.position.set(0,1.65,-.95);let x=new S(new f(.42,0),i([1,.62,.1],3.8,.1));x.position.set(0,2.75,-1.15),g.add(b,x);let w=new S(new W(.88,1.02,.9,10),n.wroughtIron);w.position.set(0,1.35,1.15);let D=new S(new E(.92,.85,2.9),n.darkSteel);D.position.set(0,1.85,2.35),D.rotation.x=-.22;let O=new S(new E(.76,.72,2.2),n.obsidian);O.position.set(0,2.15,3.85),g.add(w,D,O);for(let e of[-.62,.62]){let t=new S(new W(.11,.13,2.4,6),n.jetHull);t.position.set(e,1.25,2.25),t.rotation.x=1.05,g.add(t)}let k=new a;k.position.set(0,2.12,4.95),k.rotation.x=Math.PI/2;let A=new a,j=new S(new ee(1.32,3.8,8),n.wroughtIron);j.position.set(0,1.45,0);let M=new S(new K(1.22,.16,6,12),n.darkSteel);M.rotation.x=Math.PI/2,M.position.set(0,-.25,0),A.add(j,M);for(let e=0;e<4;e++){let t=e/4*Math.PI*2,r=new S(new E(.22,3.1,.52),n.darkSteel);r.position.set(Math.cos(t)*.78,1.05,Math.sin(t)*.78),r.rotation.y=-t,r.rotation.z=.34,A.add(r)}k.add(A);let N=new S(new f(.36,0),n.lanceBoltMat);N.position.set(0,3.42,0);let I=new u({color:3718648,transparent:!0,opacity:.46,depthWrite:!1,blending:5,blendEquation:100,blendSrc:204,blendDst:201,blendEquationAlpha:100,blendSrcAlpha:200,blendDstAlpha:201}),R=new S(new W(.06,.18,2.8,8),I);R.position.set(0,4.85,0),k.add(N,R),g.add(k),r.add(g);let V=(e,t,o)=>{let s=Math.sign(e[0]-B.ringCenter[0])||1,c=Math.sign(e[2]-B.ringCenter[2])||1,l=new a;l.position.set(e[0]+s*4.8,e[1]-8.2,e[2]+c*4.8),l.lookAt(B.ringCenter[0],e[1]-8.2,B.ringCenter[2]);for(let e=0;e<3;e++){let t=e/3*Math.PI*2+.35,r=new S(new W(.06,.08,2.95,6),n.darkSteel);r.position.set(Math.cos(t)*.56,1.32,Math.sin(t)*.56),r.rotation.z=Math.cos(t)*.38,r.rotation.x=-Math.sin(t)*.38,l.add(r)}let u=new S(new W(.36,.42,.28,8),_);u.position.set(0,2.65,0);let d=new S(new E(.62,.72,.54),n.obsidian);d.position.set(0,3.12,0);let p=new S(new W(.14,.16,.58,8),n.darkSteel);p.rotation.x=Math.PI/2,p.position.set(0,3.14,.36);let m=new S(new W(.045,.045,.55,6),n.jetHull);m.position.set(0,3.7,0);let h=i(t,5.2,o),g=new S(new f(.32,0),h);g.position.set(0,4.1,0);let v=new S(new K(.42,.035,6,12),n.darkSteel);v.position.set(0,4.1,0),l.add(u,d,p,m,g,v),r.add(l)};B.corners[1]&&V(B.corners[1].pos,[.18,.94,1],0),B.corners[2]&&V(B.corners[2].pos,[1,.18,.24],.45);let G=new a;if(p&&B.bay5DirKey){let t=B.bay5DirKey,i=t===`px`?p.half[0]-.3:t===`nx`?-p.half[0]+.3:0,a=t===`pz`?p.half[2]-.3:t===`nz`?-p.half[2]+.3:0;G.position.set(p.pos[0]+i,p.pos[1],p.pos[2]+a),(t===`px`||t===`nx`)&&(G.rotation.y=Math.PI/2);let o=new S(new E(11.2,11.2,1.2),n.darkSteel),s=t===`nz`||t===`nx`?1:-1;for(let e of[-3.4,3.4]){let t=new S(new E(10.8,.72,.35),n.wroughtIron);t.position.set(0,e,s*.62),G.add(t)}let c=new S(new e(6.8,3.4),L(`BAY 05`,`#34d399`,`ANOMALY BREACH`));c.position.set(0,.8,s*.68),(t===`pz`||t===`px`)&&(c.rotation.y=Math.PI),G.add(o,c),r.add(G)}let te=[...B.corners.map(e=>new s(e.pos[0],e.pos[1]-7.4,e.pos[2])),new s(B.corners[0].pos[0],B.corners[0].pos[1]-7.4,B.corners[0].pos[2])],ne=new u({color:3462041,transparent:!0,opacity:.16}),re=new S(new v(new H(te,!0),48,.24,6,!0),ne);r.add(re),z.drillBit=A,z.bulkheadGroup=G,z.bulkheadBaseY=G.position.y,z.guideCableMat=ne}else if(B&&B.type===`monolith_portal`){let t=R();n.animatedMaterials.push(t);let i=(i,o=1)=>{let s=new a;s.position.set(i[0],i[1],i[2]);let c=B.doorHalf[0],l=B.doorHalf[1],u=B.doorHalfThick*2,d=2.1,f=new S(new E(d,l*2+d,u),n.obsidian);f.position.set(-(c+d*.5),0,0);let p=new S(new E(d,l*2+d,u),n.obsidian);p.position.set(c+d*.5,0,0);let m=new S(new E((c+d)*2+1.4,d*1.15,u*1.12),n.obsidian);m.position.set(0,l+d*.55,0);let h=new S(new K(c+.85,.34,6,18,Math.PI),n.gothicStoneSolid);h.position.set(0,l-1.2,u*.52*o);let g=new S(new e(c*2.02,l*2.02),n.obsidian);g.position.set(0,0,-o*.32),o>0&&(g.rotation.y=Math.PI);let _=new S(new e(c*2,l*2),t);_.position.set(0,0,o*.12),o<0&&(_.rotation.y=Math.PI);let v=new M(0xff7a42,4.2,24,1.4);return v.position.set(0,l*.45,o*3.8),s.add(f,p,m,h,g,_,v),r.add(s),{grp:s,quad:_}},o=i(B.doorPos,1),c=i(B.returnDoorPos,-1),l=B.vaultPos,d=B.vaultHalf,f=C({id:199,pos:l,half:d,role:`seal`,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!1},hasPillars:!0,hasLavaFloor:!0,hasBraziers:!0});for(let e of[-16,-4,8]){let t=On(d[0]*.94,d[1]*.92,d[1]*1.94,1.8,1.5,n.gothicStoneSolid,n.wroughtIron);t.position.set(l[0],l[1]-d[1],l[2]+e),r.add(t)}let p=new M(0xff8844,3.4,90,0);p.position.set(l[0],l[1]+8,l[2]-4),r.add(p);let m=new u({color:3462041,transparent:!0,opacity:.16}),h=new S(new v(new H([new s(B.doorPos[0],B.doorPos[1]-7.5,B.doorPos[2]+14),new s(B.doorPos[0],B.doorPos[1]-5.2,B.doorPos[2]+6),new s(B.doorPos[0],B.doorPos[1]-3,B.doorPos[2]+.5)]),18,.24,6,!1),m);r.add(h),z.portalMat=t,z.outerDoorGrp=o.grp,z.innerDoorGrp=c.grp,z.outerDoorQuad=o.quad,z.innerDoorQuad=c.quad,z.vaultPlusZWall=f.plusZWall,z.guideCableMat=m}else if(B&&B.type===`klein_corridor`){let[t,i]=B.centerXY,o=(B.zStart+B.zEnd)*.5,s=B.length,c=B.corridorRadius||6.2,l=new a;l.position.set(t,i,o),r.add(l);let d=new u({color:0xfacc15,side:2}),f=L(`SECTOR 18`,`#facc15`,`KLEIN TRANSIT // INVERT`),m=(t,r,i,o=!1)=>{let s=new a;s.position.set(0,0,i),o&&(s.rotation.z=Math.PI);let l=new S(new W(c*1.12,c*1.12,r,18,12,!0),p);l.rotation.x=Math.PI/2,s.add(l);let u=new S(new E(c*1.48,.35,r),n.darkSteel);u.position.set(0,-c*.84,0),s.add(u);for(let e of[-1,1]){let t=new S(new E(.45,.38,r),d);t.position.set(e*c*.68,-c*.8,0),s.add(t)}for(let t=-r*.5+6;t<=r*.5-6;t+=12){let r=new S(new K(c*.96,.52,8,16,Math.PI),n.tendril);if(r.position.set(0,.4,t),s.add(r),Math.abs(t)%24<12)for(let n of[-1,1]){let r=new S(new e(4.4,2.2),f);r.position.set(c*.88*n,-c*.36,t),r.rotation.y=n>0?-Math.PI/2:Math.PI/2,s.add(r)}}let m=new a;m.position.set(1.6,-c*.78,0);for(let e of[-1.05,1.05]){let t=new S(new E(.18,2.6,3.2),n.jetHull);t.position.set(e,1.15,0),t.rotation.z=e>0?-.14:.14,m.add(t)}let h=new S(new E(3.2,.55,4.2),n.darkSteel);h.position.set(0,.18,.2),m.add(h),s.add(m),t.add(s)};m(l,s,0,!1),m(l,32,-(s*.5+16),!0),m(l,32,+(s*.5+16),!0);let h=new u({color:3462041,transparent:!0,opacity:.18}),g=new S(new W(.22,.22,s,6),h);g.rotation.x=Math.PI/2,g.position.set(0,-c*.72,0),l.add(g),z.corridorGroup=l,z.guideCableMat=h}if(t.isBossFloor){let t=B&&B.center?B.center:[0,0,-70],i=B&&B.half?B.half[0]:55,[o,c,l]=t,d=new u({color:0xfacc15,side:2}),p=L(`CATAPULT 01`,`#facc15`,`CVN-65 INVERTED DECK`),m=L(`HANGAR 18`,`#38bdf8`,`GROOM LAKE // SEALED`),h=new a;h.position.set(o,c+i-.8,l),h.rotation.x=Math.PI;for(let e of[-14,14]){let t=new S(new E(2.6,.65,86),n.darkSteel);t.position.set(e,.35,0);let r=new S(new E(.55,.72,84),d);r.position.set(e,.38,0);let i=new S(new E(10.5,4.2,.75),n.wroughtIron);i.position.set(e,2.2,34),i.rotation.x=.42,h.add(t,r,i)}let g=new S(new e(18,9),p);g.rotation.x=-Math.PI/2,g.position.set(0,.6,-24),h.add(g),r.add(h);let _=new a;_.position.set(o-i+1,c,l),_.rotation.z=-Math.PI/2;for(let e=-3;e<=3;e++){let t=new S(new E(44,1.4,5.2),e%2==0?n.darkSteel:n.obsidian);t.position.set(0,.7,e*7.2),_.add(t)}let b=new S(new e(18,9),m);b.rotation.x=-Math.PI/2,b.position.set(0,1.5,0),_.add(b),r.add(_);let x=new a;x.position.set(o+i-1,c,l),x.rotation.z=Math.PI/2;let C=new S(new E(18,12,34),n.darkSteel);C.position.set(0,6,0);let w=new S(new E(14,10,16),n.obsidian);w.position.set(0,16,-2);let T=new S(new W(.65,1.4,16,6),n.wroughtIron);T.position.set(0,26,-2);let D=new S(new f(1.4,0),n.hellEmber);D.position.set(0,34.5,-2),x.add(C,w,T,D),r.add(x);for(let e of[-24,0,24]){let t=new S(new E(92,.85,6.2),n.darkSteel);t.position.set(o,c-i+1.4,l+e),r.add(t)}for(let e of[l+i-1.5,l-i+1.5])for(let t of[-36,-18,18,36]){let i=new S(new E(2.6,98,2.8),n.wroughtIron);i.position.set(o+t,c,e),r.add(i)}for(let[e,t,i]of[[-50,32,-66],[50,32,-66],[0,50,-76]]){let a=new H([new s(e,t,i),new s(e*.45,t*.4+4,-68),new s(0,2,-68)]),o=new S(new v(a,16,.85,8,!1),n.tendril);r.add(o),y.push({mesh:o,phase:e*.17+t*.11,baseX:0})}let O=Dn(n,1.45);O.position.set(-46,-6,-56),O.rotation.set(.45,.92,-.68),r.add(O)}let G=null,te=null,ne=null,re=null;t.sealPos&&(G=new a,G.position.set(t.sealPos[0],t.sealPos[1],t.sealPos[2]),te=new S(new f(3.1,0),i?n.tendril:o?n.hellEmber:n.beacon),ne=new S(new K(5.2,.34,6,20),i?n.hellEmber:n.obsidian),re=new S(new K(6.4,.28,6,20),m),G.add(te,ne,re),r.add(G));let ie=new a;ie.position.set(t.portalPos[0],t.portalPos[1],t.portalPos[2]);let oe=t.isBossFloor?15:6.8,ce=new S(new ae(oe,32),n.hellPortal),le=new S(new K(oe+.45,t.isBossFloor?1.15:.62,8,24),i?n.tendril:n.wroughtIron),ue=new S(new K(oe-.55,.3,6,28),n.hellEmber);ie.add(ce,le,ue);let de=t.isBossFloor?12:8;for(let e=0;e<de;e++){let r=e/de*Math.PI*2,i=new S(new ee(t.isBossFloor?.95:.55,t.isBossFloor?3.8:2.1,5),n.obsidian);i.position.set(Math.cos(r)*(oe+1.8),Math.sin(r)*(oe+1.8),0),i.rotation.z=r-Math.PI*.5,ie.add(i)}r.add(ie);let q=new M(i?0xff22aa:o?0xff4411:6750122,2.8,72,0);q.position.set(t.portalPos[0],t.portalPos[1],t.portalPos[2]+6),r.add(q);let fe=t.pickups.map(e=>{let t=new a;t.position.set(e.pos[0],e.pos[1],e.pos[2]),t.add(new S(new f(1.35,0),n.beacon));let i=new S(new K(2.1,.14,6,14),n.darkSteel);return t.add(i),r.add(t),t}),pe=null;t.boss&&(pe=Pn(n),pe.group.position.set(t.boss.pos[0],t.boss.pos[1],t.boss.pos[2]),r.add(pe.group));let me=new M(0xffffff,2.35,50,0);r.add(me);let he=new M(8978380,0,42,0);r.add(he);let ge=new S(new f(.45,0),n.beacon);ge.visible=!1,r.add(ge);let _e=t.enemies.map(e=>{let t=jn(e.type,n);return t.position.set(e.pos[0],e.pos[1],e.pos[2]),r.add(t),t}),ve=Nt(8),ye=new f(.42,0);ye.scale(.65,.65,1.85);let be=new I(.55,12,10),xe=new K(.95,.11,6,16),Se=new f(.52,0),Ce=[];for(let e=0;e<28;e++){let e=new a,t=new S(ve,n.lanceBoltMat);t.scale.set(.95,.95,1.35);let i=new S(ye,n.prismBoltMat),o=new a;o.add(new S(be,n.blackHoleMat));let s=new S(xe,n.orbRingMat);s.rotation.set(1.15,.25,0);let c=new S(xe,n.lanceBoltMat);c.scale.setScalar(1.18),c.rotation.set(-.95,.65,0),o.add(s,c);let l=new S(Se,n.enemyPlasmaMat);e.add(t,i,o,l),e.userData={lanceMesh:t,prismMesh:i,orbGroup:o,ringA:s,ringB:c,enemyMesh:l},e.visible=!1,r.add(e),Ce.push(e)}let we=[],Te=new f(.45,0);for(let e=0;e<36;e++){let e=new S(Te,n.obsidian);e.visible=!1,r.add(e),we.push({mesh:e,vel:[0,0,0],life:0})}return{scene:r,turbines:h,braziers:g,wallEyeMeshes:_,tendrilMeshes:y,sealGroup:G,sealCore:te,sealRing1:ne,sealRing2:re,portalGroup:ie,portalInnerRing:ue,portalLight:q,pickupMeshes:fe,bossRig:pe,anomalyRig:z,carvedRig:T,shipLight:me,flareLight:he,flareMesh:ge,droneMeshes:_e,boltMeshes:Ce,debrisPool:we}}function In(e){let t=new j;t.background=new N(2236452),t.add(new V(0xf6f3ea,3881026,1.9));let n=new se(0xffffff,1.9);n.position.set(8,28,16),t.add(n);let r=new S(new W(22,22,28,16,1,!0),e.industrialIn);r.position.set(0,12,-4),t.add(r);let i=new S(new ae(22.5,16),e.concrete);i.rotation.x=Math.PI/2,i.position.set(0,26,-4),t.add(i);let o=new S(new ae(22.5,16),e.concrete);o.rotation.x=-Math.PI/2,o.position.set(0,0,-4),t.add(o);for(let n=0;n<8;n++){let r=n/8*Math.PI*2,i=new S(new E(1.1,26,1.4),e.darkSteel);i.position.set(Math.cos(r)*21.1,13,-4+Math.sin(r)*21.1),i.rotation.y=-r,t.add(i)}for(let n of[-1.05,1.05]){let r=new S(new E(.18,.08,18),e.darkSteel);r.position.set(n,.04,1.5),t.add(r)}let s=new a;s.position.set(0,14.5,-6);for(let t=0;t<3;t++){let n=new S(new K(4.2+t*2.1,.45,6,18),e.darkSteel);n.rotation.x=Math.PI/2,n.position.y=t*2.6,s.add(n)}let c=new S(new ee(2.8,5.5,8),e.obsidian);c.rotation.x=Math.PI,c.position.y=-3.8,s.add(c),t.add(s);let l=new S(new K(3.4,.32,8,24),e.beacon);l.rotation.x=Math.PI/2,l.position.set(0,.18,-6),t.add(l);let u=new S(new W(.85,.85,16,12,1,!0),e.beacon);u.position.set(0,8,-6),t.add(u);let d=new a;d.position.set(0,0,5.5);let p=new S(new E(2.1,.24,2.5),e.darkSteel);p.position.y=.88,d.add(p);for(let t of[-.95,.95]){let n=new S(new E(.14,1.35,.14),e.obsidian);n.position.set(t,1.45,1.12),d.add(n)}let m=new S(new E(2.05,.14,.14),e.jetHull);m.position.set(0,2.05,1.12),d.add(m);for(let t of[-1.02,1.02])for(let n of[-.85,.85]){let r=new S(new W(.32,.32,.16,10),e.obsidian);r.rotation.z=Math.PI/2,r.position.set(t,.34,n),d.add(r)}let h=new S(new W(.65,.85,.42,8),e.obsidian);h.position.y=1.18,d.add(h);let g=new S(new f(.58,0),e.beacon);g.position.y=1.92,d.add(g),t.add(d);let _=new a;_.position.set(0,8.2,-21.5);let v=new S(new ae(9.6,32),e.hellPortal),y=new S(new K(10,.85,8,24),e.wroughtIron),b=new S(new K(9.2,.32,6,28),e.hellEmber);_.add(v,y,b),t.add(_);let x=[];for(let n=0;n<10;n++){let r=new S(new W(.14,.14,14,5),n%2==0?e.beacon:e.hellEmber);r.visible=!1,t.add(r),x.push(r)}let C=new M(8978380,2.8,42,0);return C.position.set(0,5,-6),t.add(C),{scene:t,rotorGroup:s,beamMesh:u,cartGroup:d,sampleCrystal:g,hellGateGroup:_,arcPool:x,beamLight:C}}var Ln=Object.freeze({1:Object.freeze({id:1,name:`Cheyenne Hangar & Concrete Tunnels`,rt60:2.25,preDelayMs:18,earlyCount:14,earlySpreadMs:88,dampHz:4800,lowBoostDb:4.5,wetLevel:.42,brightTail:.68,modDepth:0,droneHz:59.8,ambLevel:.24}),2:Object.freeze({id:2,name:`Fractured Basalt Excavation`,rt60:3.1,preDelayMs:26,earlyCount:16,earlySpreadMs:118,dampHz:3200,lowBoostDb:6,wetLevel:.5,brightTail:.48,modDepth:.08,droneHz:46,ambLevel:.27}),3:Object.freeze({id:3,name:`Calcified Ossuary Cathedral`,rt60:4.4,preDelayMs:38,earlyCount:18,earlySpreadMs:155,dampHz:4200,lowBoostDb:3.5,wetLevel:.62,brightTail:.64,modDepth:.14,droneHz:41.2,ambLevel:.29}),4:Object.freeze({id:4,name:`Vascular Organic Labyrinth`,rt60:2.65,preDelayMs:16,earlyCount:12,earlySpreadMs:74,dampHz:1550,lowBoostDb:7.5,wetLevel:.54,brightTail:.24,modDepth:.32,droneHz:36.7,ambLevel:.31}),5:Object.freeze({id:5,name:`Living Core Abyssal Vault`,rt60:5.2,preDelayMs:46,earlyCount:20,earlySpreadMs:180,dampHz:3700,lowBoostDb:6.5,wetLevel:.66,brightTail:.58,modDepth:.26,droneHz:32.7,ambLevel:.33})});function X(e,t,n){return Number.isFinite(e)?e<t?t:e>n?n:e:t}function Rn(e){let t=Math.round(Number(e));return Number.isFinite(t)?t<1?1:t>5?5:t:1}function zn(e){let t=Number(e)>>>0||1;return function(){t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Bn(e){if(!e)return null;if(Array.isArray(e)||ArrayBuffer.isView(e)){if(e.length<3)return null;let t=Number(e[0]),n=Number(e[1]),r=Number(e[2]);return!Number.isFinite(t)||!Number.isFinite(n)||!Number.isFinite(r)?null:[t,n,r]}if(typeof e==`object`){let t=Number(e.x),n=Number(e.y),r=Number(e.z);return!Number.isFinite(t)||!Number.isFinite(n)||!Number.isFinite(r)?null:[t,n,r]}return null}function Vn(e,t,n){if(e&&Number.isFinite(t))try{typeof e.setValueAtTime==`function`&&Number.isFinite(n)?e.setValueAtTime(t,n):e.value=t}catch{try{e.value=t}catch{}}}function Hn(e,t,n,r){if(!e||!Number.isFinite(t))return;let i=Math.max(.005,Number.isFinite(r)?r:.05);try{typeof e.setTargetAtTime==`function`&&Number.isFinite(n)?e.setTargetAtTime(t,n,i):typeof e.linearRampToValueAtTime==`function`&&Number.isFinite(n)?e.linearRampToValueAtTime(t,n+i*3):e.value=t}catch{try{e.value=t}catch{}}}function Un(e,t,n){if(e&&Number.isFinite(t))try{typeof e.linearRampToValueAtTime==`function`&&Number.isFinite(n)?e.linearRampToValueAtTime(t,n):e.value=t}catch{try{e.value=t}catch{}}}function Wn(e,t,n){if(!e||!Number.isFinite(t))return;let r=Math.max(1e-4,t);try{typeof e.exponentialRampToValueAtTime==`function`&&Number.isFinite(n)?e.exponentialRampToValueAtTime(r,n):typeof e.linearRampToValueAtTime==`function`&&Number.isFinite(n)?e.linearRampToValueAtTime(r,n):e.value=r}catch{try{e.value=r}catch{}}}function Gn(e,t){if(e)try{typeof e.cancelScheduledValues==`function`&&e.cancelScheduledValues(t),typeof e.setValueAtTime==`function`&&Number.isFinite(e.value)&&e.setValueAtTime(e.value,t)}catch{}}function Z(e,t){if(e&&t)try{e.connect(t)}catch{}}function Q(e){if(e)try{e.disconnect()}catch{}}function Kn(e,t){if(e)try{typeof e.stop==`function`&&(Number.isFinite(t)?e.stop(t):e.stop())}catch{}}var qn=new Map;function Jn(e=1.8){let t=Math.round(X(e,.5,8)*100);if(qn.has(t))return qn.get(t);let n=t/100,r=new Float32Array(256),i=Math.tanh(n)||1;for(let e=0;e<256;e++){let t=e*2/255-1;r[e]=Math.tanh(t*n)/i}return qn.set(t,r),r}function Yn(e,t,n){if(!e||typeof e.createBuffer!=`function`)return null;let r=e.createBuffer(1,t.length,n);return typeof r.getChannelData==`function`?r.getChannelData(0).set(t):typeof r.copyToChannel==`function`&&r.copyToChannel(t,0),r}function Xn(e,t,n,r){if(!e||typeof e.createBuffer!=`function`)return null;let i=e.createBuffer(2,t.length,r);return typeof i.getChannelData==`function`?(i.getChannelData(0).set(t),i.getChannelData(1).set(n)):typeof i.copyToChannel==`function`&&(i.copyToChannel(t,0),i.copyToChannel(n,1)),i}function Zn(e=48e3,t=2,n=19860120){let r=Math.round(X(Number(e)||48e3,8e3,192e3)),i=X(Number(t)||2,.1,10),a=Math.max(256,Math.round(r*i)),o=new Float32Array(a),s=zn(n),c=2*Math.PI,l=1/r,u=!0,d=Math.floor((.055+s()*.14)*r),f=.85,p=s(),m=0,h=0,g=1,_=0,v=1,y=0,b=0,x=.96,S=0,C=1,w=0,T=0,E=0,D=0,O=0;for(let e=0;e<a;e++){d--,d<=0&&(u=!u,d=Math.floor(u?(.045+s()*.185)*r:(.012+s()*.042)*r)),f+=((u?1:.08)-f)*(u?.025:.008);let t=120*(.985+s()*.03)*l;if(p+=t,p>=1&&(--p,u||s()<.35)){m=2+Math.floor(s()*4),h=Math.floor(s()*Math.max(2,r*45e-5));let e=c*X(2800+s()*4600,1400,r*.44)*l;v=Math.cos(e),y=Math.sin(e),g=1,_=0,b=(.55+s()*.65)*(.5+.5*f),x=Math.exp(-l/(5e-4+s()*.0014))}let n=s()*2-1,i=n-E*.92;E=n;let a=0;m>0&&(h<=0?(m--,h=Math.max(1,Math.floor((18e-5+s()*65e-5)*r)),C=s()<.5?-1:1,S=.85+s()*.65,a+=C*(.7+s()*.5)):h--),f>.25&&s()<.018*f&&(C=s()<.5?-1:1,S=Math.max(S,.55+s()*.65),a+=C*.45),S*=.72,w<=0&&u&&s()<.0016&&(w=Math.floor((.0025+s()*.011)*r),T=.65+s()*.55);let k=0;if(w>0){w--;let e=(n*.85+(s()<.3?C*.8:0))*T;k=e>=0?Math.tanh(e*4.6):Math.tanh(e*2.1)*.72}let A=g*v-_*y,j=_*v+g*y;g=A,_=j;let M=_*b;b*=x;let N=Math.sin(Math.PI*p),P=Math.abs(N)**.42,F=(P*2-1)*.34+Math.sin(c*2*p)*.16,I=i*(.14+.34*P)*f,L=F*f+a*(.65+.35*f)+C*S*.58+M*.46+k*.62+I,R=L>=0?Math.tanh(L*2.4):Math.tanh(L*1.65)*.84,z=R-D+.996*O;D=R,O=z,o[e]=z}let k=Math.min(Math.floor(r*.012),Math.floor(a*.05));for(let e=0;e<k;e++){let t=e/Math.max(1,k);o[e]*=t,o[a-1-e]*=t}let A=0;for(let e=0;e<a;e++){let t=Number.isFinite(o[e])?o[e]:0;o[e]=t;let n=Math.abs(t);n>A&&(A=n)}let j=0;if(A>1e-9){let e=.92/A;for(let t=0;t<a;t++){o[t]*=e;let n=Math.abs(o[t]);n>j&&(j=n)}}return{samples:o,sampleRate:r,durationSec:i,peak:j}}function Qn(e=48e3,t=1.6,n=19860245){let r=Math.round(X(Number(e)||48e3,8e3,192e3)),i=X(Number(t)||1.6,.2,8),a=Math.max(256,Math.round(r*i)),o=new Float32Array(a),s=new Float32Array(a),c=zn(n),l=2*Math.PI,u=1/r,d=Math.min(3600,r*.44),f=0,p=0,m=0,h=0,g=0,_=0,v=1-Math.exp(-l*Math.min(2600,r*.4)*u),y=Math.exp(-l*360*u);for(let e=0;e<a;e++){let t=e/a,n=Math.sin(Math.PI*t**.72)*(.68+.32*Math.sin(t*19+.7)),r=c()*2-1,i=c()*2-1;f+=v*(r-f),h+=v*(i-h),p=y*(p+f-m),g=y*(g+h-_),m=f,_=h,o[e]=p*n*.14,s[e]=g*n*.14}let b=0;for(let e=0;e<11;e++){let t=.012+e/11*(i*.46)+c()*.045,n=.095+c()*.135,f=.62+c()*.17,p=(c()*2-1)*.9,m=(c()*2-1)*.12,h=.25+c()*.85,g=.55+c()*.55,_=5+Math.floor(c()*3);for(let e=0;e<_&&!(t>=i-.03);e++){let e=Math.floor(t*r);if(e>=a-8)break;b++;let i=X(p,-.95,.95),_=(i+1)*.25*Math.PI,v=Math.cos(_),y=Math.sin(_),x=Math.floor(Math.abs(i)*55e-5*r),S=i>0?x:0,C=i<0?x:0,w=X((1080-h*620)*(.86+c()*.3),380,Math.min(1450,d)),T=[w,X(w*(1.58+c()*.26),420,d),X(w*(2.42+c()*.48),520,d),X(w*(3.35+c()*.65),680,d)],E=[.52,.36,.24,.15],D=(.006+h*.013)*(.75+.4*g),O=[D,D*.68,D*.46,D*.31],k=Math.min(a-e-Math.max(S,C),Math.max(32,Math.floor(D*5.2*r)));if(k<=8)break;let A=Math.min(k,Math.max(6,Math.floor((5e-4+h*9e-4)*r))),j=T.map((e,t)=>{let n=l*e*u,r=c()*l;return{c:Math.cos(r),s:Math.sin(r),cs:Math.cos(n),sn:Math.sin(n),amp:E[t]*g,dec:Math.exp(-u/Math.max(.0012,O[t]))}}),M=0;for(let t=0;t<k;t++){let n=0;for(let e=0;e<j.length;e++){let t=j[e],r=t.c*t.cs-t.s*t.sn,i=t.s*t.cs+t.c*t.sn;t.c=r,t.s=i,n+=i*t.amp,t.amp*=t.dec}if(t<A){let e=1-t/A,r=c()*2-1;M=M*.55+r*.45,n+=M*e*g*.85}let r=e+t+S,i=e+t+C;r<a&&(o[r]+=n*v),i<a&&(s[i]+=n*y)}t+=n,n=Math.max(.014,n*f),g*=.72+c()*.14,p=X(p+m*(.6+c()*.6),-.95,.95)}}let x=Math.floor(a*.95);for(let e=x;e<a;e++){let t=(e-x)/Math.max(1,a-x),n=.5*(1+Math.cos(Math.PI*X(t,0,1)));o[e]*=n,s[e]*=n}let S=0;for(let e=0;e<a;e++){let t=Number.isFinite(o[e])?o[e]:0,n=Number.isFinite(s[e])?s[e]:0;o[e]=t,s[e]=n;let r=Math.abs(t),i=Math.abs(n);r>S&&(S=r),i>S&&(S=i)}let C=0;if(S>1e-9){let e=.88/S;for(let t=0;t<a;t++){o[t]*=e,s[t]*=e;let n=Math.abs(o[t]),r=Math.abs(s[t]);n>C&&(C=n),r>C&&(C=r)}}return{left:o,right:s,sampleRate:r,durationSec:i,peak:C,impactCount:b}}function $n(e=48e3,t=1.2,n=19860390,r=215){let i=Math.round(X(Number(e)||48e3,8e3,192e3)),a=X(Number(t)||1.2,.2,6),o=Math.max(256,Math.round(i*a)),s=new Float32Array(o),c=new Float32Array(o),l=zn(n),u=[1,2.756,5.404,8.933,13.344],d=X(Number(r)||215,70,650),f=2*Math.PI,p=1/i,m=i*.45,h=[.62,.54,.42,.28,.18],g=[.46,.34,.21,.125,.068],_=[.0045,-.0068,.0092,-.0115,.0135],v=[];for(let e=0;e<u.length;e++){let t=d*u[e];if(t>=m)continue;let n=_[e],r=t*(1-n),i=t*(1+n),o=f*r*p,s=f*i*p,c=l()*f,y=c+.55+l()*1.4,b=a/1.2;v.push({cL:Math.cos(c),sL:Math.sin(c),csL:Math.cos(o),snL:Math.sin(o),cR:Math.cos(y),sR:Math.sin(y),csR:Math.cos(s),snR:Math.sin(s),amp:h[e],dec:Math.exp(-p/Math.max(.015,g[e]*b))});let x=t*(1.011+l()*.008);if(x<m&&e<4){let t=f*(x*(1+n*.7))*p,r=f*(x*(1-n*.7))*p,i=l()*f,a=i+1.1+l()*1.2;v.push({cL:Math.cos(i),sL:Math.sin(i),csL:Math.cos(t),snL:Math.sin(t),cR:Math.cos(a),sR:Math.sin(a),csR:Math.cos(r),snR:Math.sin(r),amp:h[e]*.34,dec:Math.exp(-p/Math.max(.012,g[e]*.78*b))})}}let y=Math.min(o,Math.floor(i*.022)),b=Math.min(o,Math.floor(i*.014)),x=0,S=0,C=Math.floor(o*.94);for(let e=0;e<o;e++){let t=e*p,n=1-Math.exp(-t/75e-5),r=0,i=0;for(let e=0;e<v.length;e++){let t=v[e],n=t.cL*t.csL-t.sL*t.snL,a=t.sL*t.csL+t.cL*t.snL;t.cL=n,t.sL=a;let o=t.cR*t.csR-t.sR*t.snR,s=t.sR*t.csR+t.cR*t.snR;t.cR=o,t.sR=s,r+=a*t.amp,i+=s*t.amp,t.amp*=t.dec}if(r*=n,i*=n,e<y){let e=Math.exp(-t/.0042),n=l()*2-1,a=l()*2-1,o=n-x*.86,s=a-S*.86;x=n,S=a,r+=o*e*.95,i+=s*e*.95}if(e<b){let e=Math.exp(-t/.0038),n=Math.sin(f*(145+165*e)*t)*e*.55;r+=n,i+=n*.96}let a=1;if(e>=C){let t=(e-C)/Math.max(1,o-C);a=.5*(1+Math.cos(Math.PI*X(t,0,1)))}s[e]=r*a,c[e]=i*a}let w=0;for(let e=0;e<o;e++){let t=Number.isFinite(s[e])?s[e]:0,n=Number.isFinite(c[e])?c[e]:0;s[e]=t,c[e]=n;let r=Math.abs(t),i=Math.abs(n);r>w&&(w=r),i>w&&(w=i)}let T=0;if(w>1e-9){let e=.9/w;for(let t=0;t<o;t++){s[t]*=e,c[t]*=e;let n=Math.abs(s[t]),r=Math.abs(c[t]);n>T&&(T=n),r>T&&(T=r)}}return{left:s,right:c,sampleRate:i,durationSec:a,peak:T,modes:u.map(e=>d*e)}}function er(e,t=19860419){if(!e||typeof e.createBuffer!=`function`)return{white:null,pink:null,brown:null,crackle:null,arcWelder:null,rockGravel:null,metalClang:null};let n=Math.round(X(Number(e.sampleRate)||48e3,8e3,192e3)),r=Math.max(256,Math.round(n*2)),i=zn(t),a=new Float32Array(r),o=new Float32Array(r),s=new Float32Array(r),c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=Math.exp(-2*Math.PI*16/n),y=0;for(let e=0;e<r;e++){let t=i()*2-1;a[e]=t,c=.99886*c+t*.0555179,l=.99332*l+t*.0750759,u=.969*u+t*.153852,d=.8665*d+t*.3104856,f=.55*f+t*.5329522,p=-.7616*p-t*.016898,o[e]=(c+l+u+d+f+p+m+t*.5362)*.11,m=t*.115926,h=(h+t*.032)*.9965;let n=h-g+v*_;g=h,_=n,s[e]=n;let r=Math.abs(n);r>y&&(y=r)}if(y>1e-9){let e=.88/y;for(let t=0;t<r;t++)s[t]*=e}let b=Zn(n,2,(t^1134593)>>>0),x=Qn(n,1.6,(t^2248706)>>>0),S=$n(n,1.2,(t^3362819)>>>0,215),C=Yn(e,a,n),w=Yn(e,o,n),T=Yn(e,s,n),E=Yn(e,b.samples,n);return{white:C,pink:w,brown:T,crackle:E,arcWelder:E,rockGravel:Xn(e,x.left,x.right,n),metalClang:Xn(e,S.left,S.right,n)}}var tr=new WeakMap;function nr(e,t){let n=t&&typeof t==`object`?t:{};if(n.white&&n.pink&&n.brown&&n.crackle&&n.arcWelder&&n.rockGravel&&n.metalClang||!e||typeof e.createBuffer!=`function`)return n;let r=tr.get(e);return r||(r=er(e,19860419),tr.set(e,r)),{white:n.white||r.white,pink:n.pink||r.pink,brown:n.brown||r.brown,crackle:n.crackle||r.crackle,arcWelder:n.arcWelder||r.arcWelder,rockGravel:n.rockGravel||r.rockGravel,metalClang:n.metalClang||r.metalClang}}function rr(e=1,t=48e3,n=1986){let r=Rn(e),i=Ln[r],a=Math.round(X(Number(t)||48e3,8e3,192e3)),o=i.preDelayMs/1e3,s=Number((i.rt60+o).toFixed(4)),c=Math.max(256,Math.round(a*s)),l=new Float32Array(c),u=new Float32Array(c),d=(Number(n)>>>0^Math.imul(r+17,0x9e3779b1))>>>0,f=zn(d^324508639),p=zn(d^610839776),m=zn(d^0xa5a55a5a),h=zn(d^0x5f3759df),g=Math.min(c-1,Math.max(0,Math.floor(o*a))),_=Math.max(1,Math.floor(i.earlySpreadMs/1e3*a)),v=r===4?14:r===2?6:r===1?2:4,y=(e,t,n,r)=>{if(t<g||t>=c)return;if(v<=2&&r>.65){e[t]+=n,t+1<c&&(e[t+1]+=n*.28*(1-r*.4)),t+2<c&&(e[t+2]-=n*.12*r);return}let i=Math.max(.8,v*(1.15-r*.55)),a=0;for(let e=-v;e<=v;e++)a+=Math.exp(-(e*e)/(2*i*i));let o=a>0?1/a:1;for(let r=-v;r<=v;r++){let a=t+r;if(a>=g&&a<c){let t=Math.exp(-(r*r)/(2*i*i))*o;e[a]+=n*t}}},b=i.earlyCount;for(let e=0;e<b;e++){let t=(e+.5)/b,n=t;n=r===1?t*.92+(e%2==0?0:.04)+(f()-.5)*.04:r===2?t**1.18+(f()-.5)*.14:r===3?t**.88+(f()-.5)*.08:r===4?t**1.35+(f()-.5)*.06:t*.96+Math.sin(e*1.7)*.05+(f()-.5)*.05,n=X(n,.02,.99);let o=g+Math.floor(n*_),s=(1-n*.58)**1.3*(.85+f()*.3),c=(e%2==0?1:-1)*(f()<.25?-1:1),d=-c*(f()<.2?-1:1),p=e%2==0,m=4+f()*10,h=Math.max(4,Math.floor(m/1e3*a)),v=p?o:o+h,x=p?o+h:o,S=r===3||r===5?.86:r===4?.72:.8,C=(.58+f()*.28)*S,w=.6*s;if(p?(y(l,v,w*S*c,i.brightTail),y(u,x,w*C*d,i.brightTail*.88)):(y(u,x,w*S*d,i.brightTail),y(l,v,w*C*c,i.brightTail*.88)),(r===1||r===2)&&e<5){let t=o+h+Math.floor((.011+e*.0042)*a);y(p?u:l,t,-w*.3*c,i.brightTail*.92)}}let x=6.907755278982137/i.rt60,S=x/1.28,C=Math.max(16,Math.floor(_*.62)),w=Math.floor(c*.965),T=Math.max(4,Math.floor(a/3100)),E=g+Math.floor(p()*T),D=g+Math.floor(m()*T),O=Math.max(12,Math.floor(a/620)),k=g+Math.floor(h()*O),A=1,j=0,M=0,N=0,P=0,F=0,I=0,L=0,R=0,z=1-Math.exp(-2*Math.PI*(r===4?155:r===2?185:175)/a),B=(10**(i.lowBoostDb/20)-1)*.36,V=.14+.5*i.brightTail,H=i.modDepth,U=1.15+r*.23,W=1.41+r*.19,G=2*Math.PI,ee=1/a,te=1/i.rt60;for(let e=g;e<c;e++){let t=e-g,n=t*ee,r=X(n*te,0,1.25),o=t<C?t/C:1,s=.35+.65*o*o,d=Math.exp(-x*n)*s,f=Math.exp(-S*n)*s,_=1;if(e>=w){let t=(e-w)/Math.max(1,c-w);_=.5*(1+Math.cos(Math.PI*X(t,0,1)))}let v=(p()*2-1)*.24,y=(m()*2-1)*.24;if(e>=E&&(v+=(p()<.5?-1:1)*1.12,E=e+Math.max(2,Math.floor(T*(.55+p()*.9)))),e>=D&&(y+=(m()<.5?-1:1)*1.12,D=e+Math.max(2,Math.floor(T*(.55+m()*.9)))),e>=k){A=h()<.5?1:-1;let t=.85+h()*.55;h()<.5?(v+=A*t,M=2+Math.floor(h()*6),N=-A*t):(y-=A*t,j=2+Math.floor(h()*6),P=A*t),k=e+Math.max(6,Math.floor(O*(.45+h()*1.1)))}j>0&&(j--,j===0&&(v+=P,P=0)),M>0&&(M--,M===0&&(y+=N,N=0));let b=X(i.dampHz*V**+Math.min(1.15,r),180,a*.44),ne=1-Math.exp(-G*b*ee);F+=ne*(v-F),I+=ne*(y-I),L+=z*(v-L),R+=z*(y-R);let re=H>0?1+H*.35*Math.sin(G*U*n+.4):1,ie=H>0?1+H*.35*Math.sin(G*W*n+2.1):1,ae=(F*d+L*B*f)*_*re*.36,oe=(I*d+R*B*f)*_*ie*.36;l[e]+=ae,u[e]+=oe}let ne=0;for(let e=0;e<c;e++){let t=Number.isFinite(l[e])?l[e]:0,n=Number.isFinite(u[e])?u[e]:0;l[e]=t,u[e]=n;let r=Math.abs(t),i=Math.abs(n);r>ne&&(ne=r),i>ne&&(ne=i)}let re=0;if(ne>1e-9){let e=.82/ne;for(let t=0;t<c;t++){l[t]*=e,u[t]*=e;let n=Math.abs(l[t]),r=Math.abs(u[t]);n>re&&(re=n),r>re&&(re=r)}}return{left:l,right:u,sampleRate:a,durationSec:s,stratum:r,peak:re}}function ir(e,t){let n=Bn(e),r=Bn(t),i=n&&r?Math.hypot(n[0]-r[0],n[1]-r[1],n[2]-r[2]):0,a=X((i-5)/70,0,1),o=a<=0?18e3:a>=1?2200:18e3*(2200/18e3)**a,s=X(i/75,0,1);return{dist:i,airCutoffHz:o,wetSend:s<=0?.22:s>=1?.92:X(.22+.7*s**.78,.22,.92),gainScale:X(i<=6?1:6/(6+1.15*(i-6)),.06,1)}}function ar({speed:e=0,thrust:t=0,strafe:n=0,vert:r=0,yawRate:i=0,boost:a=0,wallDist:o=12,floorDist:s=12}={}){let c=Math.max(0,Math.abs(Number(e)||0)),l=X(c/28,0,1),u=X(Math.abs(Number(t)||0),0,1.5),d=X(Math.abs(Number(n)||0),0,1.5),f=X(Math.abs(Number(r)||0),0,1.5),p=X(Math.abs(Number(i)||0),0,4),m=X(Number(a)||0,0,1.5),h=Number.isFinite(Number(s))?Math.max(0,Number(s)):12,g=Number.isFinite(Number(o))?Math.max(0,Number(o)):12,_=X(u*.45+d*.3+f*.35+p*.14,0,1.2),v=X(36+l*22+m*15+_*5,36,78),y=v*(2.14+.12*Math.min(1,m)+.05*Math.min(1,d)),b=v*(3.42+.24*Math.min(1,m)+.08*Math.min(1,f)),x=X(165+l*580+_*240+m*740,140,2200),S=X(.26+l*.34+_*.16+m*.28,.2,1),C=h<8?X((8-h)/8,0,1):0,w=.68+.32*X(l+m+f*.5,0,1),T=X(C**1.25*w,0,1),E=X(9+l*3.8+m*2.2+T*1.4,9,16),D=g<6?X((6-g)/6,0,1):0,O=c>4?X((c-4)/18,0,1):0,k=X(D**1.2*O*(1+m*.35),0,1);return{baseHz:v,harm2Hz:y,harm3Hz:b,filterHz:x,driveGain:S,downwashLevel:T,flutterHz:E,wallSkimLevel:k,stereoSpread:X(.22+d*.28+Math.min(1,p*.5)*.22+m*.18+k*.22,.15,.95)}}var or=Object.freeze({1:.26,2:.24,3:.28,4:.14,5:.29});function sr(e,t,n,r={}){let i=Rn(r.initialStratum??1),a=X(r.wetScale??1,0,1.5),o=r.seed??1986,s=X(r.crossfadeSec??.85,.02,4),c=!1;if(!e)return{reverbSend:null,setStratum(e){return i=Rn(e),i},setReverbWet(e){a=X(e,0,1.5)},getCurrentStratum(){return i},dispose(){c=!0}};let l=n||t||e.destination,u=new Map;function d(t){let n=Rn(t);if(u.has(n))return u.get(n);let r=rr(n,X(Number(e.sampleRate)||48e3,8e3,192e3),o),i=e.createBuffer(2,r.left.length,r.sampleRate);return typeof i.getChannelData==`function`?(i.getChannelData(0).set(r.left),i.getChannelData(1).set(r.right)):typeof i.copyToChannel==`function`&&(i.copyToChannel(r.left,0),i.copyToChannel(r.right,1)),u.set(n,i),i}let f=e.createGain();f.gain.value=1;let p=e.createGain(),m=e.createGain(),h=e.createConvolver(),g=e.createConvolver();try{h.normalize=!0}catch{}try{g.normalize=!0}catch{}let _=e.createGain(),v=e.createGain(),y=e.createGain(),b=e.createBiquadFilter();b.type=`highpass`,b.frequency.value=55,b.Q.value=.707;let x=Ln[i],S=e.createBiquadFilter();S.type=`lowshelf`,S.frequency.value=185,S.gain.value=x.lowBoostDb;let C=e.createBiquadFilter();C.type=`lowpass`,C.frequency.value=X(x.dampHz*1.45,800,18e3),C.Q.value=.6;let w=e.createGain();w.gain.value=x.wetLevel*a,Z(f,p),Z(f,m),Z(p,h),Z(m,g),Z(h,_),Z(g,v),Z(_,y),Z(v,y),Z(y,b),Z(b,S),Z(S,C),Z(C,w),Z(w,l);let T=[],E=null,D=null,O=null;if(typeof e.createDelay==`function`){E=e.createGain(),E.gain.value=or[i]??.24;let t=e.createBiquadFilter();t.type=`highpass`,t.frequency.value=95,t.Q.value=.707;let n=e.createDelay(.5);n.delayTime.value=.115;let r=e.createDelay(.5);r.delayTime.value=.178,D=e.createBiquadFilter(),D.type=`lowpass`,D.frequency.value=2600,D.Q.value=.7,O=e.createBiquadFilter(),O.type=`lowpass`,O.frequency.value=2600,O.Q.value=.7;let a=e.createGain();a.gain.value=.24;let o=e.createGain();o.gain.value=.24;let s=e.createGain();if(s.gain.value=.78,Z(f,E),Z(E,t),Z(t,n),Z(n,D),Z(D,a),Z(a,r),Z(r,O),Z(O,o),Z(o,n),T.push(E,t,n,r,D,O,a,o,s),typeof e.createStereoPanner==`function`){let t=e.createStereoPanner();t.pan.value=-.82;let n=e.createStereoPanner();n.pan.value=.82,Z(D,t),Z(O,n),Z(t,s),Z(n,s),T.push(t,n)}else Z(D,s),Z(O,s);Z(s,w)}let k=`A`;h.buffer=d(i),p.gain.value=1,_.gain.value=1,m.gain.value=0,v.gain.value=0;function A(t,n=s){if(c)return i;let r=Rn(t),o=X(Number(n)||s,.02,5),l=Number(e.currentTime)||0,u=Ln[r];if(r!==i){let e=k===`A`?`B`:`A`,t=e===`A`?h:g,n=e===`A`?p:m,a=e===`A`?_:v,s=k===`A`?p:m,c=k===`A`?_:v;t.buffer=d(r),Gn(n.gain,l),Gn(s.gain,l),Gn(a.gain,l),Gn(c.gain,l),Vn(n.gain,1,l),Un(s.gain,0,l+o),Un(a.gain,1,l+o),Un(c.gain,0,l+o),k=e,i=r}let f=o*.35;if(Hn(S.gain,u.lowBoostDb,l,f),Hn(C.frequency,X(u.dampHz*1.45,800,18e3),l,f),Hn(w.gain,u.wetLevel*a,l,f),E&&Hn(E.gain,or[r]??.24,l,f),D&&O){let e=r===4?1450:2600;Hn(D.frequency,e,l,f),Hn(O.frequency,e,l,f)}return i}function j(t){if(c)return;a=X(Number(t),0,1.5);let n=Number(e.currentTime)||0,r=Ln[i];Hn(w.gain,r.wetLevel*a,n,.08)}function M(){return i}function N(){if(!c){c=!0,Q(f),Q(p),Q(m),Q(h),Q(g),Q(_),Q(v),Q(y),Q(b),Q(S),Q(C),Q(w);for(let e of T)Q(e);T.length=0,u.clear()}}return{reverbSend:f,setStratum:A,setReverbWet:j,getCurrentStratum:M,dispose:N}}function cr(e,t,n,r={}){let i=!!(r.hrtfEnabled??!0),a=X(r.rolloffFactor??1.25,.2,4),o=[0,0,0],s=[0,0,-1],c=[0,1,0],l=!1,u=new Set,d=new Set;function f(t,n,r){if(l)return;let i=Bn(t),a=Bn(n),u=Bn(r);i&&(o=i),a&&(s=a),u&&(c=u);let d=e?.listener;if(!d)return;let f=Number(e.currentTime)||0;if(d.positionX&&d.positionY&&d.positionZ)Vn(d.positionX,o[0],f),Vn(d.positionY,o[1],f),Vn(d.positionZ,o[2],f);else if(typeof d.setPosition==`function`)try{d.setPosition(o[0],o[1],o[2])}catch{}if(d.forwardX&&d.forwardY&&d.forwardZ&&d.upX&&d.upY&&d.upZ)Vn(d.forwardX,s[0],f),Vn(d.forwardY,s[1],f),Vn(d.forwardZ,s[2],f),Vn(d.upX,c[0],f),Vn(d.upY,c[1],f),Vn(d.upZ,c[2],f);else if(typeof d.setOrientation==`function`)try{d.setOrientation(s[0],s[1],s[2],c[0],c[1],c[2])}catch{}}function p(e){i=!!e;let t=i?`HRTF`:`equalpower`;for(let e of u)if(e.panner)try{e.panner.panningModel=t}catch{}}function m(r=null,{pan:s=0,dryMul:c=1,wetMul:f=1,refDistance:p=7,maxDistance:m=125}={}){if(l||!e)return{input:null,cleanup(){}};let h=t||e.destination,g=Number(e.currentTime)||0,_=e.createGain();_.gain.value=1;let v=[_],y=null,b=Number.isFinite(Number(c))?Number(c):1,x=Number.isFinite(Number(f))?Number(f):1,S=Bn(r);if(S){let t=ir(S,o),r=e.createBiquadFilter();r.type=`lowpass`,r.frequency.value=t.airCutoffHz,r.Q.value=.65,v.push(r),Z(_,r);let s=e.createGain();if(v.push(s),typeof e.createPanner==`function`){if(y=e.createPanner(),y.panningModel=i?`HRTF`:`equalpower`,y.distanceModel=`inverse`,y.refDistance=Math.max(.5,Number(p)||7),y.maxDistance=Math.max(y.refDistance+1,Number(m)||125),y.rolloffFactor=a,y.positionX&&y.positionY&&y.positionZ)Vn(y.positionX,S[0],g),Vn(y.positionY,S[1],g),Vn(y.positionZ,S[2],g);else if(typeof y.setPosition==`function`)try{y.setPosition(S[0],S[1],S[2])}catch{}s.gain.value=X(b,0,4),v.push(y),Z(r,y),Z(y,s),Z(s,h)}else s.gain.value=X(b*t.gainScale,0,4),Z(r,s),Z(s,h);if(n){let i=e.createGain(),a=t.wetSend*X(x,0,3)*(.28+.72*t.gainScale);i.gain.value=X(a,0,2.5),v.push(i),Z(r,i),Z(i,n)}}else{let t=e.createGain();t.gain.value=X(b,0,4),v.push(t);let r=X(Number(s)||0,-1,1);if(Math.abs(r)>.01&&typeof e.createStereoPanner==`function`){let n=e.createStereoPanner();n.pan.value=r,v.push(n),Z(_,n),Z(n,t)}else Z(_,t);if(Z(t,h),n){let t=e.createGain();t.gain.value=X(.22*x,0,2.5),v.push(t),Z(_,t),Z(t,n)}}let C=!1,w={panner:y,disconnectAll(){if(!C){C=!0,u.delete(w);for(let e of v)Q(e)}}};u.add(w);function T(e=0){if(C)return;let t=Number(e)||0;if(t<=0){w.disconnectAll();return}let n=setTimeout(()=>{d.delete(n),w.disconnectAll()},Math.max(10,Math.ceil(t*1e3)));typeof n.unref==`function`&&n.unref(),d.add(n)}return{input:_,cleanup:T}}function h(){if(!l){l=!0;for(let e of d)clearTimeout(e);d.clear();for(let e of Array.from(u))e.disconnectAll();u.clear()}}return{updateListener:f,setHrtfEnabled:p,createVoiceTarget:m,dispose:h}}var lr=Object.freeze({1:{humLevel:.068,pressureLp:105,pressureLevel:.44,airFreq:640,airQ:2.2,airLevel:.14,airSweepHz:.12,airSweepSpan:210,droneLp:125,droneHarm:1.5,breathRate:.085},2:{humLevel:.022,pressureLp:96,pressureLevel:.48,airFreq:360,airQ:1.8,airLevel:.17,airSweepHz:.1,airSweepSpan:155,droneLp:112,droneHarm:1.495,breathRate:.105},3:{humLevel:.003,pressureLp:118,pressureLevel:.46,airFreq:510,airQ:3.1,airLevel:.19,airSweepHz:.085,airSweepSpan:245,droneLp:132,droneHarm:1.502,breathRate:.09},4:{humLevel:.002,pressureLp:78,pressureLevel:.54,airFreq:230,airQ:2.7,airLevel:.2,airSweepHz:.15,airSweepSpan:105,droneLp:96,droneHarm:1.334,breathRate:.16},5:{humLevel:.002,pressureLp:88,pressureLevel:.56,airFreq:295,airQ:2.5,airLevel:.21,airSweepHz:.11,airSweepSpan:150,droneLp:108,droneHarm:1.414,breathRate:.13}});function ur(e,t,n,r){let i=1,a=1,o=!1,s=2.4,c=zn(198651);if(!e)return{setStratum(e){return i=Rn(e),i},update(){},pulseRealityShift(){},setLevel(e){a=X(e,0,2)},dispose(){o=!0}};let l=t||e.destination,u=nr(e,r),d=Ln[i],f=lr[i],p=e.createGain();p.gain.value=d.ambLevel*a,Z(p,l);let m=e.createOscillator();m.type=`sine`,m.frequency.value=f.breathRate;let h=null,g=e.createBiquadFilter();g.type=`lowpass`,g.frequency.value=f.pressureLp,g.Q.value=1;let _=e.createGain();_.gain.value=f.pressureLevel;let v=e.createGain();v.gain.value=.09;let y=u.brown||u.pink;y&&typeof e.createBufferSource==`function`&&(h=e.createBufferSource(),h.buffer=y,h.loop=!0,Z(h,g)),Z(g,_),Z(m,v),Z(v,_.gain),Z(_,p);let b=null;n&&(b=e.createGain(),b.gain.value=.22,Z(_,b),Z(b,n));let x=e.createOscillator();x.type=`sine`,x.frequency.value=d.droneHz;let S=e.createOscillator();S.type=`triangle`,S.frequency.value=d.droneHz*f.droneHarm;let C=e.createBiquadFilter();C.type=`lowpass`,C.frequency.value=f.droneLp,C.Q.value=.85;let w=e.createGain();w.gain.value=.22;let T=e.createGain();T.gain.value=.05,Z(x,C),Z(S,C),Z(C,w),Z(m,T),Z(T,w.gain),Z(w,p);let E=null;n&&(E=e.createGain(),E.gain.value=.18,Z(w,E),Z(E,n));let D=e.createOscillator();D.type=`sine`,D.frequency.value=60;let O=e.createOscillator();O.type=`triangle`,O.frequency.value=120;let k=e.createOscillator();k.type=`sine`,k.frequency.value=180;let A=e.createGain();A.gain.value=.62;let j=e.createGain();j.gain.value=.28;let M=e.createGain();M.gain.value=.1;let N=e.createBiquadFilter();N.type=`lowpass`,N.frequency.value=260,N.Q.value=.9;let P=e.createGain();P.gain.value=f.humLevel,Z(D,A),Z(O,j),Z(k,M),Z(A,N),Z(j,N),Z(M,N),Z(N,P),Z(P,p);let F=null,I=e.createBiquadFilter();I.type=`bandpass`,I.frequency.value=f.airFreq,I.Q.value=f.airQ;let L=e.createGain();L.gain.value=f.airLevel;let R=null;typeof e.createStereoPanner==`function`&&(R=e.createStereoPanner(),R.pan.value=0),u.pink&&typeof e.createBufferSource==`function`&&(F=e.createBufferSource(),F.buffer=u.pink,F.loop=!0,Z(F,I)),Z(I,L),R?(Z(L,R),Z(R,p)):Z(L,p);let z=null;n&&(z=e.createGain(),z.gain.value=.42,Z(L,z),Z(z,n));try{h?.start()}catch{}try{x.start()}catch{}try{S.start()}catch{}try{m.start()}catch{}try{D.start()}catch{}try{O.start()}catch{}try{k.start()}catch{}try{F?.start()}catch{}function B(t,r=.75){let i=Number(e.currentTime)||0,a=Bn(t)||[0,0,0],o=c()*Math.PI*2,s=8+c()*20,l=(c()-.35)*6,u=a[0]+Math.cos(o)*s,d=a[1]+l,f=a[2]+Math.sin(o)*s,m=e.createGain();m.gain.value=1;let h=[m];if(typeof e.createPanner==`function`){let t=e.createPanner();if(t.panningModel=`equalpower`,t.distanceModel=`inverse`,t.refDistance=8,t.maxDistance=90,t.rolloffFactor=1,t.positionX&&t.positionY&&t.positionZ)Vn(t.positionX,u,i),Vn(t.positionY,d,i),Vn(t.positionZ,f,i);else if(typeof t.setPosition==`function`)try{t.setPosition(u,d,f)}catch{}h.push(t),Z(m,t),Z(t,p)}else if(typeof e.createStereoPanner==`function`){let t=e.createStereoPanner();t.pan.value=Math.cos(o)*.85,h.push(t),Z(m,t),Z(t,p)}else Z(m,p);if(n&&r>0){let t=e.createGain();t.gain.value=X(r,0,1.5),h.push(t),Z(m,t),Z(t,n)}return{input:m,cleanup(){for(let e of h)Q(e)}}}function V(t,{baseFreq:n=52,resStartHz:r=380,resEndHz:i=210,dur:a=1.8,wetAmount:o=1.08,level:s=.22}={}){let l=Number(e.currentTime)||0,d=B(t,o),f=[],p=e.createOscillator();p.type=`sawtooth`,Vn(p.frequency,n,l),Wn(p.frequency,Math.max(22,n*(.76+c()*.12)),l+a);let m=e.createGain();m.gain.value=.72,Z(p,m),f.push(p,m);let h=null;if((u.brown||u.pink)&&typeof e.createBufferSource==`function`){h=e.createBufferSource(),h.buffer=u.brown||u.pink,h.loop=!0;let t=e.createGain();t.gain.value=.45,Z(h,t),Z(t,m),f.push(h,t)}let g=m;if(typeof e.createWaveShaper==`function`){let t=e.createWaveShaper();t.curve=Jn(2.6);try{t.oversample=`2x`}catch{}Z(g,t),g=t,f.push(t)}let _=e.createBiquadFilter();_.type=`bandpass`,Vn(_.frequency,r,l),Wn(_.frequency,Math.max(95,i),l+a),_.Q.value=9.5;let v=e.createGain();Vn(v.gain,1e-4,l),Un(v.gain,s,l+a*.34),Wn(v.gain,5e-4,l+a),Z(g,_),Z(_,v),Z(v,d.input),f.push(_,v),p.onended=()=>{Kn(h);for(let e of f)Q(e);d.cleanup()};try{p.start(l),h?.start(l),p.stop(l+a+.04),h?.stop(l+a+.04)}catch{for(let e of f)Q(e);d.cleanup()}}function H(t,{startHz:n=52,endHz:r=22,dur:i=1.25,wetAmount:a=1.15,level:o=.28}={}){let s=Number(e.currentTime)||0,c=B(t,a),l=[],d=e.createOscillator();d.type=`sine`,Vn(d.frequency,n,s),Wn(d.frequency,Math.max(18,r),s+i);let f=e.createGain();Vn(f.gain,1e-4,s),Un(f.gain,o,s+i*.14),Wn(f.gain,5e-4,s+i),Z(d,f),Z(f,c.input),l.push(d,f);let p=null;if((u.brown||u.pink)&&typeof e.createBufferSource==`function`){p=e.createBufferSource(),p.buffer=u.brown||u.pink,p.loop=!0;let t=e.createBiquadFilter();t.type=`lowpass`,t.frequency.value=92,t.Q.value=1.8;let n=e.createGain();Vn(n.gain,1e-4,s),Un(n.gain,o*1.15,s+i*.16),Wn(n.gain,5e-4,s+i),Z(p,t),Z(t,n),Z(n,c.input),l.push(p,t,n)}d.onended=()=>{Kn(p);for(let e of l)Q(e);c.cleanup()};try{d.start(s),p?.start(s),d.stop(s+i+.04),p?.stop(s+i+.04)}catch{for(let e of l)Q(e);c.cleanup()}}function U(t,n,r){if(o)return;let i=Number(e.currentTime)||0,a=c();if(t===1){if(a<.42||r>.35){let t=B(n,.58),a=.09+c()*.16,o=.018+c()*.018,s=[];if(u.white&&typeof e.createBufferSource==`function`){let n=e.createBufferSource();n.buffer=u.white;let a=e.createBiquadFilter();a.type=`bandpass`,a.frequency.value=2600+c()*1200,a.Q.value=1.6;let o=e.createGain();Vn(o.gain,1e-4,i),Un(o.gain,.24*(1+r*.5),i+.0015),Wn(o.gain,5e-4,i+.009),Z(n,a),Z(a,o),Z(o,t.input),s.push(n,a,o);try{n.start(i),n.stop(i+.014)}catch{}}let l=u.arcWelder||u.crackle;if(l&&typeof e.createBufferSource==`function`){let n=e.createBufferSource();n.buffer=l,n.loop=!0;let u=e.createBiquadFilter();u.type=`bandpass`,u.frequency.value=2100+c()*1800,u.Q.value=1.25;let d=e.createGain(),f=i+o;Vn(d.gain,1e-4,f),Un(d.gain,.22*(1+r*.65),f+.008),Wn(d.gain,5e-4,f+a),Z(n,u),Z(u,d),Z(d,t.input),s.push(n,u,d),n.onended=()=>{for(let e of s)Q(e);t.cleanup()};let p=c()*Math.max(.05,(l.duration||1.2)*.6);try{n.start(f,p),n.stop(f+a+.02)}catch{try{n.start(f),n.stop(f+a+.02)}catch{t.cleanup()}}}else t.cleanup()}else if(a<.78)V(n,{baseFreq:44+c()*22,resStartHz:310+c()*210,resEndHz:155+c()*95,dur:1.4+c()*.9,wetAmount:1.05,level:.2});else if(u.metalClang&&typeof e.createBufferSource==`function`){let t=B(n,.96),r=e.createBufferSource();r.buffer=u.metalClang;let a=.72+c()*.48;r.playbackRate&&Vn(r.playbackRate,a,i);let o=e.createBiquadFilter();o.type=`lowpass`,o.frequency.value=2100+c()*1400;let s=e.createGain();s.gain.value=.16,Z(r,o),Z(o,s),Z(s,t.input);let l=Math.min(1.5,(u.metalClang.duration||1.2)/a);r.onended=()=>{Q(r),Q(o),Q(s),t.cleanup()};try{r.start(i),r.stop(i+l+.02)}catch{t.cleanup()}}}else if(t===2){if(a<.36&&u.rockGravel&&typeof e.createBufferSource==`function`){let t=B(n,1.18),r=e.createBufferSource();r.buffer=u.rockGravel;let a=.8+c()*.42;r.playbackRate&&Vn(r.playbackRate,a,i);let o=e.createBiquadFilter();o.type=`lowpass`,o.frequency.value=3400+c()*900;let s=e.createGain(),l=Math.min(1.6,(u.rockGravel.duration||1.6)/a);Vn(s.gain,1e-4,i),Un(s.gain,.26,i+.04),Wn(s.gain,5e-4,i+l),Z(r,o),Z(o,s),Z(s,t.input),r.onended=()=>{Q(r),Q(o),Q(s),t.cleanup()};try{r.start(i),r.stop(i+l+.03)}catch{t.cleanup()}}else if(a<.64){let t=B(n,1.35),r=.044+c()*.024,a=680+c()*480,o=e.createOscillator();o.type=`sine`,Vn(o.frequency,a,i),Wn(o.frequency,a*(1.95+c()*.42),i+r);let s=e.createGain();Vn(s.gain,1e-4,i),Un(s.gain,.14,i+.004),Wn(s.gain,5e-4,i+r),Z(o,s),Z(s,t.input),o.onended=()=>{Q(o),Q(s),t.cleanup()};try{o.start(i),o.stop(i+r+.02)}catch{t.cleanup()}}else if(a<.84)H(n,{startHz:54+c()*14,endHz:22+c()*5,dur:.95+c()*.55,wetAmount:1.12,level:.26});else{let t=B(n,1.05),r=.52,a=e.createOscillator();a.type=`triangle`,a.frequency.value=465+c()*48;let o=e.createBiquadFilter();o.type=`lowpass`,o.frequency.value=640,o.Q.value=.9;let s=e.createGain();Vn(s.gain,1e-4,i),Un(s.gain,.085,i+.11),Wn(s.gain,5e-4,i+r),Z(a,o),Z(o,s),Z(s,t.input),a.onended=()=>{Q(a),Q(o),Q(s),t.cleanup()};try{a.start(i),a.stop(i+r+.03)}catch{t.cleanup()}}}else if(t===3){if(a<.52&&u.pink){let t=B(n,1.28),r=1.65+c()*.95,a=e.createBufferSource();a.buffer=u.pink,a.loop=!0;let o=290+c()*250,s=e.createBiquadFilter();s.type=`bandpass`,Vn(s.frequency,o,i),Wn(s.frequency,o*1.46,i+r*.48),Wn(s.frequency,o*.78,i+r),s.Q.value=7.4;let l=e.createBiquadFilter();l.type=`bandpass`,Vn(l.frequency,o*1.52,i),Wn(l.frequency,o*2.15,i+r*.52),Wn(l.frequency,o*1.18,i+r),l.Q.value=8.2;let d=e.createGain();Vn(d.gain,1e-4,i),Un(d.gain,.17,i+r*.42),Wn(d.gain,5e-4,i+r),Z(a,s),Z(a,l),Z(s,d),Z(l,d),Z(d,t.input),a.onended=()=>{Q(a),Q(s),Q(l),Q(d),t.cleanup()};try{a.start(i),a.stop(i+r+.04)}catch{t.cleanup()}}else if(u.metalClang&&typeof e.createBufferSource==`function`){let t=B(n,1.38),r=e.createBufferSource();r.buffer=u.metalClang;let a=1.15+c()*.75;r.playbackRate&&Vn(r.playbackRate,a,i);let o=e.createBiquadFilter();o.type=`bandpass`,o.frequency.value=1050+c()*1150,o.Q.value=3.2;let s=Math.min(1.2,(u.metalClang.duration||1.2)/a),l=e.createGain();Vn(l.gain,1e-4,i),Un(l.gain,.18,i+.028),Wn(l.gain,5e-4,i+s),Z(r,o),Z(o,l),Z(l,t.input),r.onended=()=>{Q(r),Q(o),Q(l),t.cleanup()};try{r.start(i),r.stop(i+s+.03)}catch{t.cleanup()}}else{let t=B(n,1.35),r=.95+c()*.6,a=420+c()*280,o=e.createOscillator(),s=e.createOscillator();o.type=`sine`,s.type=`sine`,o.frequency.value=a,s.frequency.value=a*2.756;let l=e.createGain();Vn(l.gain,1e-4,i),Un(l.gain,.075,i+.025),Wn(l.gain,4e-4,i+r),Z(o,l),Z(s,l),Z(l,t.input),o.onended=()=>{Q(o),Q(s),Q(l),t.cleanup()};try{o.start(i),s.start(i),o.stop(i+r+.03),s.stop(i+r+.03)}catch{t.cleanup()}}}else if(a<.38&&(u.brown||u.pink)){let t=B(n,1.08),r=1.25+c()*.85,a=e.createBufferSource();a.buffer=u.brown||u.pink,a.loop=!0;let o=e.createBiquadFilter();o.type=`bandpass`,Vn(o.frequency,280+c()*140,i),Wn(o.frequency,88+c()*34,i+r*.62),Wn(o.frequency,190,i+r),o.Q.value=4.5;let s=e.createGain();Vn(s.gain,1e-4,i),Un(s.gain,.25,i+r*.38),Wn(s.gain,5e-4,i+r),Z(a,o),Z(o,s),Z(s,t.input),a.onended=()=>{Q(a),Q(o),Q(s),t.cleanup()};try{a.start(i),a.stop(i+r+.03)}catch{t.cleanup()}}else a<.7?H(n,{startHz:48+c()*14,endHz:20+c()*5,dur:1.45+c()*.8,wetAmount:1.22,level:.28}):V(n,{baseFreq:34+c()*18,resStartHz:210+c()*185,resEndHz:112+c()*68,dur:1.85+c()*.95,wetAmount:1.32,level:.23})}function W(t){if(o)return i;let n=Rn(t);i=n;let r=Ln[n],s=lr[n],c=Number(e.currentTime)||0;return Hn(g.frequency,s.pressureLp,c,.3),Hn(_.gain,s.pressureLevel,c,.3),Hn(x.frequency,r.droneHz,c,.28),Hn(S.frequency,r.droneHz*s.droneHarm,c,.28),Hn(C.frequency,s.droneLp,c,.25),Hn(m.frequency,s.breathRate,c,.3),Hn(P.gain,s.humLevel,c,.25),Hn(I.frequency,s.airFreq,c,.3),Hn(I.Q,s.airQ,c,.3),Hn(L.gain,s.airLevel,c,.3),Hn(p.gain,r.ambLevel*a,c,.3),i}function G(t=.016,n=0,r={}){if(o)return;let a=X(Number(t)||0,0,.25),l=Number.isFinite(Number(n))?Number(n):0,{floorNum:u,listenerPos:d,flickerLevel:f=0}=r||{};u!==void 0&&Rn(u)!==i&&W(u);let p=lr[i],m=Number(e.currentTime)||0,h=X(p.airFreq+Math.sin(l*p.airSweepHz*Math.PI*2)*p.airSweepSpan,90,3600);Hn(I.frequency,h,m,.12),R&&Hn(R.pan,Math.sin(l*.21)*.42,m,.2);let g=X(Number(f)||0,0,1);if(i<=2&&g>.01){let e=1+g*(.45+.35*Math.sin(l*47));Hn(P.gain,p.humLevel*e,m,.03)}s-=a,s<=0&&(U(i,d,g),s=1.8+c()*3.7)}function ee(t=1){if(o)return;let n=Number(e.currentTime)||0,r=X(Number(t)||1,.2,2),i=(18+c()*14)*r,a=c()<.5?-1:1;x.detune&&(Gn(x.detune,n),Vn(x.detune,a*i,n),Hn(x.detune,0,n+.05,.18)),S.detune&&(Gn(S.detune,n),Vn(S.detune,-a*i*1.2,n),Hn(S.detune,0,n+.05,.22)),H([0,0,0],{startHz:62*(1+a*.08),endHz:24,dur:.65,wetAmount:1.15,level:.18*r})}function te(t){if(o)return;a=X(Number(t),0,2);let n=Number(e.currentTime)||0,r=Ln[i];Hn(p.gain,r.ambLevel*a,n,.08)}function ne(){o||(o=!0,Kn(h),Kn(x),Kn(S),Kn(m),Kn(D),Kn(O),Kn(k),Kn(F),Q(h),Q(g),Q(_),Q(v),Q(b),Q(x),Q(S),Q(C),Q(w),Q(m),Q(T),Q(E),Q(D),Q(O),Q(k),Q(A),Q(j),Q(M),Q(N),Q(P),Q(F),Q(I),Q(L),Q(R),Q(z),Q(p))}return{setStratum:W,update:G,pulseRealityShift:ee,setLevel:te,dispose:ne}}function dr(e,t,n,r){let i=!0,a=1,o=!1;if(!e)return{update(e,t){return ar(t)},setActive(e){i=!!e},setLevel(e){a=X(e,0,2)},dispose(){o=!0}};let s=t||e.destination,c=nr(e,r),l=ar({}),u=e.createGain();u.gain.value=1;let d=e.createGain();d.gain.value=i?a:0,Z(u,d),Z(d,s);let f=null;n&&(f=e.createGain(),f.gain.value=.22,Z(d,f),Z(f,n));let p=e.createOscillator();p.type=`sine`,p.frequency.value=l.baseHz;let m=e.createOscillator();m.type=`triangle`,m.frequency.value=l.baseHz*1.0035;let h=e.createGain();h.gain.value=.72;let g=e.createGain();g.gain.value=.28;let _=e.createGain();_.gain.value=1;let v=null;if(typeof e.createWaveShaper==`function`){v=e.createWaveShaper(),v.curve=Jn(1.65);try{v.oversample=`2x`}catch{}}let y=e.createBiquadFilter();y.type=`lowpass`,y.frequency.value=145,y.Q.value=1.15;let b=e.createGain();b.gain.value=l.driveGain*.48,Z(p,h),Z(m,g),Z(h,_),Z(g,_),v?(Z(_,v),Z(v,y)):Z(_,y),Z(y,b),Z(b,u);let x=e.createOscillator();x.type=`sawtooth`,x.frequency.value=l.baseHz*2;let S=e.createOscillator();S.type=`sawtooth`,S.frequency.value=l.baseHz*2.014;let C=e.createGain();C.gain.value=.26;let w=e.createGain();w.gain.value=.26;let T=null,E=e.createGain();E.gain.value=.62,(c.brown||c.pink)&&typeof e.createBufferSource==`function`&&(T=e.createBufferSource(),T.buffer=c.brown||c.pink,T.loop=!0,Z(T,E));let D=e.createGain();D.gain.value=1,Z(x,C),Z(S,w),Z(C,D),Z(w,D),Z(E,D);let O=e.createBiquadFilter();O.type=`bandpass`,O.frequency.value=l.harm2Hz,O.Q.value=5.4;let k=e.createBiquadFilter();k.type=`bandpass`,k.frequency.value=l.harm3Hz,k.Q.value=6;let A=e.createOscillator();A.type=`sine`,A.frequency.value=.52;let j=e.createGain();j.gain.value=18;let M=e.createGain();M.gain.value=-24,Z(A,j),Z(A,M),Z(j,O.frequency),Z(M,k.frequency);let N=null,P=null;typeof e.createStereoPanner==`function`&&(N=e.createStereoPanner(),N.pan.value=-.45,P=e.createStereoPanner(),P.pan.value=.45);let F=e.createBiquadFilter();F.type=`lowpass`,F.frequency.value=l.filterHz,F.Q.value=1.25;let I=e.createGain();I.gain.value=l.driveGain*.38,Z(D,O),Z(D,k),N&&P?(Z(O,N),Z(k,P),Z(N,F),Z(P,F)):(Z(O,F),Z(k,F)),Z(F,I),Z(I,u);let L=null,R=e.createBiquadFilter();R.type=`lowpass`,R.frequency.value=105,R.Q.value=1.65;let z=e.createGain();z.gain.value=.68;let B=e.createOscillator();B.type=`sine`,B.frequency.value=l.flutterHz;let V=e.createGain();V.gain.value=.32;let H=e.createGain();H.gain.value=0,(c.brown||c.pink)&&typeof e.createBufferSource==`function`&&(L=e.createBufferSource(),L.buffer=c.brown||c.pink,L.loop=!0,Z(L,R)),Z(R,z),Z(B,V),Z(V,z.gain),Z(z,H),Z(H,u);let U=null,W=e.createBiquadFilter();W.type=`bandpass`,W.frequency.value=620,W.Q.value=1.1;let G=e.createGain();G.gain.value=0,c.pink&&typeof e.createBufferSource==`function`&&(U=e.createBufferSource(),U.buffer=c.pink,U.loop=!0,Z(U,W)),Z(W,G),Z(G,u);let ee=null,te=null,ne=e.createBiquadFilter();ne.type=`bandpass`,ne.frequency.value=440,ne.Q.value=2;let re=e.createBiquadFilter();re.type=`bandpass`,re.frequency.value=610,re.Q.value=2.2;let ie=e.createGain();ie.gain.value=0;let ae=null,oe=null;typeof e.createStereoPanner==`function`&&(ae=e.createStereoPanner(),ae.pan.value=-.65,oe=e.createStereoPanner(),oe.pan.value=.65),c.pink&&typeof e.createBufferSource==`function`&&(ee=e.createBufferSource(),ee.buffer=c.pink,ee.loop=!0,Z(ee,ne)),c.white&&typeof e.createBufferSource==`function`&&(te=e.createBufferSource(),te.buffer=c.white,te.loop=!0,Z(te,re)),ae&&oe?(Z(ne,ae),Z(re,oe),Z(ae,ie),Z(oe,ie)):(Z(ne,ie),Z(re,ie)),Z(ie,u);try{p.start()}catch{}try{m.start()}catch{}try{x.start()}catch{}try{S.start()}catch{}try{T?.start()}catch{}try{A.start()}catch{}try{B.start()}catch{}try{L?.start()}catch{}try{U?.start()}catch{}try{ee?.start()}catch{}try{te?.start()}catch{}function se(t=.016,n={}){let r=ar(n||{});if(o)return r;let i=Number(e.currentTime)||0,a=X(Number(t)>0?Math.max(.045,t*1.5):.06,.04,.14);Hn(p.frequency,r.baseHz,i,a),Hn(m.frequency,r.baseHz*1.0035,i,a),Hn(y.frequency,125+r.driveGain*115,i,a),Hn(b.gain,r.driveGain*.48,i,a),Hn(x.frequency,r.baseHz*2,i,a),Hn(S.frequency,r.baseHz*(2.012+r.stereoSpread*.012),i,a),Hn(O.frequency,r.harm2Hz,i,a),Hn(k.frequency,r.harm3Hz,i,a),Hn(A.frequency,.42+r.stereoSpread*.95,i,.1),Hn(j.gain,14+r.stereoSpread*32,i,.1),Hn(M.gain,-(18+r.stereoSpread*38),i,.1),Hn(F.frequency,r.filterHz,i,a),Hn(I.gain,r.driveGain*.38,i,a);let s=X(Number(n?.strafe)||0,-1,1),c=X(Number(n?.yawRate)||0,-2,2),l=X(s*.28+c*.14,-.35,.35);if(N&&P){let e=X(.36+r.stereoSpread*.46,.3,.85);Hn(N.pan,X(-e+l*.5,-.95,.2),i,a),Hn(P.pan,X(e+l*.5,-.2,.95),i,a)}if(Hn(B.frequency,r.flutterHz,i,a),Hn(R.frequency,85+r.downwashLevel*105,i,a),Hn(H.gain,r.downwashLevel*.62,i,a),Hn(W.frequency,480+r.downwashLevel*880,i,a),Hn(G.gain,r.downwashLevel*.22,i,a),Hn(ne.frequency,340+r.wallSkimLevel*1040,i,a),Hn(re.frequency,520+r.wallSkimLevel*1340,i,a),Hn(ie.gain,r.wallSkimLevel*.44,i,a),ae&&oe){let e=X(.55+r.wallSkimLevel*.36,.45,.92);Hn(ae.pan,X(-e+l,-.95,.2),i,a),Hn(oe.pan,X(e+l,-.2,.95),i,a)}return r}function ce(t){if(o)return;i=!!t;let n=Number(e.currentTime)||0;Hn(d.gain,i?a:0,n,.08)}function le(t){if(!o&&(a=X(Number(t),0,2),i)){let t=Number(e.currentTime)||0;Hn(d.gain,a,t,.06)}}function K(){o||(o=!0,Kn(p),Kn(m),Kn(x),Kn(S),Kn(T),Kn(A),Kn(B),Kn(L),Kn(U),Kn(ee),Kn(te),Q(p),Q(m),Q(h),Q(g),Q(_),Q(v),Q(y),Q(b),Q(x),Q(S),Q(C),Q(w),Q(T),Q(E),Q(D),Q(O),Q(k),Q(A),Q(j),Q(M),Q(N),Q(P),Q(F),Q(I),Q(B),Q(V),Q(L),Q(R),Q(z),Q(H),Q(U),Q(W),Q(G),Q(ee),Q(te),Q(ne),Q(re),Q(ae),Q(oe),Q(ie),Q(u),Q(d),Q(f))}return{update:se,setActive:ce,setLevel:le,dispose:K}}function fr(e){return Object.freeze({...e,scale:Object.freeze([...e.scale])})}var pr=Object.freeze({1:fr({id:1,name:`Cheyenne Grid (Descent Industrial)`,bpm:118,rootMidi:38,scale:[0,1,3,5,7,8,10],style:`descent_industrial`,swing:.04,reverbMix:.25}),2:fr({id:2,name:`Fractured Basalt (Subterranean Hybrid)`,bpm:108,rootMidi:38,scale:[0,1,3,6,7,8,10],style:`excavation_hybrid`,swing:.03,reverbMix:.36}),3:fr({id:3,name:`Calcified Ossuary (Cathedral Dread)`,bpm:82,rootMidi:38,scale:[0,2,3,5,6,7,8,11],style:`diablo_cathedral`,swing:0,reverbMix:.58}),4:fr({id:4,name:`Vascular Labyrinth (Abyssal Dread)`,bpm:76,rootMidi:36,scale:[0,1,3,6,7,8,11],style:`vascular_dread`,swing:0,reverbMix:.62}),5:fr({id:5,name:`Living Core (Archon Requiem)`,bpm:130,rootMidi:38,scale:[0,1,3,5,6,7,8,10],style:`boss_requiem`,swing:.02,reverbMix:.52}),boarding:fr({id:`boarding`,name:`S-4 Hangar (Dark Ambient Boarding)`,bpm:84,rootMidi:38,scale:[0,2,3,5,7,8,10],style:`boarding_ambient`,swing:0,reverbMix:.44}),cascade:fr({id:`cascade`,name:`Resonance Cascade (Containment Breach)`,bpm:124,rootMidi:38,scale:[0,1,3,6,7,8,11],style:`cascade_tension`,swing:0,reverbMix:.48}),epilogue:fr({id:`epilogue`,name:`Vault 18 Epilogue (Space-Cathedral Shimmer)`,bpm:68,rootMidi:38,scale:[0,2,3,5,7,8,9,10],style:`epilogue_shimmer`,swing:0,reverbMix:.72})});function mr(e,t,n){return Math.max(t,Math.min(n,e))}function hr(e,t=`mine`){let n=typeof t==`string`?t.toLowerCase():`mine`;if(n===`boarding`)return pr.boarding;if(n===`cascade`)return pr.cascade;if(n===`cutscene`||n===`credits`||n===`epilogue`)return pr.epilogue;if(typeof e==`string`){let t=e.toLowerCase();if(t===`boarding`)return pr.boarding;if(t===`cascade`)return pr.cascade;if(t===`epilogue`||t===`cutscene`||t===`credits`)return pr.epilogue}let r=Number(e);return pr[Number.isFinite(r)?mr(Math.round(r),1,5):1]}function gr(e){return 440*2**((e-69)/12)}function _r(){return{kick:0,snare:0,hat:0,metallic:0,bassMidi:null,bassAccent:!1,arpMidi:null,pluckMidi:null,choirChord:null,organChord:null,stabMidi:null}}function vr(e,t,n,r=0){let i=t.length,a=(n%i+i)%i,o=Math.floor(n/i);return e+t[a]+(o+r)*12}function yr(e,t,n,r){let i=Array.from({length:16},_r),a=e.rootMidi,o=e.scale,s=a+[0,0,1,0,0,0,5,1][t],c=[[0,null,0,12,0,null,1,0,0,null,7,0,10,null,1,0],[0,null,0,12,0,7,1,null,0,12,0,10,0,1,3,1],[0,0,null,12,0,null,3,0,0,null,7,8,7,null,3,1],[0,null,12,0,1,0,7,null,10,null,7,5,3,1,0,-2]][n],l=[1,0,0,1,0,0,1,0,1,0,1,0,1,0,1,0];for(let e=0;e<16;e++){let u=i[e],d=c[e];if(d===null?r>.55&&(e===5||e===13)&&(u.bassMidi=s+(t>=4?12:0),u.bassAccent=!0):(u.bassMidi=s+d,u.bassAccent=!!(l[e]||r>.45&&e%4==2)),(e===0||e===4||e===8||e===12)&&(u.kick=e===0?1:.88),(n===1||n===3)&&e===14&&(u.kick=.72),t===7&&e===15&&(u.kick=.78),r>.45&&e===10&&(u.kick=Math.max(u.kick,.74)),r>.72&&e===2&&(u.kick=Math.max(u.kick,.65)),(e===4||e===12)&&(u.snare=.92),n===3&&e===15&&(u.snare=.68),r>.6&&n>=2&&e===14&&(u.snare=.62),e%2==0?u.hat=e%4==2?.68:.34:r>.25&&(u.hat=.36+r*.32),(n%2==0&&e===7||n%2==1&&e===11)&&(u.metallic=.55+r*.25),n===3&&e===14&&(u.metallic=.78),r>.5&&e===3&&(u.metallic=Math.max(u.metallic,.52)),r>.3){let r=(t<4?[0,3,6,10,14]:[0,3,6,9,12,14]).indexOf(e);if(r!==-1){let e=[0,1,2,4,5,1];u.stabMidi=vr(a,o,e[(r+n)%e.length],2)}}if(r>.52&&(r>.78||e%2==0)){let n=[0,2,4,1,5,4,2,1];u.arpMidi=vr(a,o,n[(e+t)%n.length],2)}}return{bpm:e.bpm,steps:i}}function br(e,t,n,r){let i=Array.from({length:16},_r),a=e.rootMidi,o=e.scale,s=a+[0,0,6,1,3,0,8,6][t],c=n%2==0?[0,null,null,0,null,null,6,null,0,null,1,null,null,null,10,null]:[0,null,12,null,null,0,3,null,0,null,6,1,null,0,null,1],l=t<4?[0,3,6,10,12]:[0,2,6,9,12,14],u=[0,1,3,4,5,2,3,1];for(let e=0;e<16;e++){let d=i[e],f=c[e];f===null?r>.45&&(e===4||e===12)&&(d.bassMidi=s,d.bassAccent=!0):(d.bassMidi=s+f-(e===0?12:0),d.bassAccent=e===0||e===6||e===10),(n%2==0?[0,6,8,10]:[0,3,8,11,14]).includes(e)&&(d.kick=e===0?.96:.78),r>.5&&(e===2||e===14)&&(d.kick=Math.max(d.kick,.74)),(e===4||e===12)&&(d.snare=.88),r>.28&&(e===7||e===15)&&(d.snare=.56+r*.25),r>.62&&n===3&&(e===9||e===14)&&(d.snare=.74),e%4==2&&(d.hat=.55),r>.25&&e%2==0&&(d.hat=Math.max(d.hat,.44)),r>.55&&e%2==1&&(d.hat=.35+r*.25),(e===2||e===13||n===3&&e===15)&&(d.metallic=.68+r*.22),r>.4&&e===7&&(d.metallic=.62);let p=l.indexOf(e);p===-1?r>.68&&e%2==1&&(d.arpMidi=vr(a,o,u[(e+n)%u.length],2)):d.arpMidi=vr(a,o,u[(p+t)%u.length],2),n===3&&(e===8||e===11)&&(d.pluckMidi=vr(a,o,e===8?3:1,1)),r>.35&&(e===0||e===6||r>.65&&e===10)&&(d.stabMidi=s+24+(e===6?7:0)),r>.45&&e===0&&(d.organChord=[s,s+7,s+12])}return{bpm:e.bpm,steps:i}}function xr(e,t,n,r){let i=Array.from({length:16},_r),a=e.rootMidi,o=[[50,null,57,null,62,null,65,64,57,null,65,null,63,null,62,null],[50,null,57,null,62,null,68,null,67,null,65,64,62,null,57,null],[46,null,53,null,58,null,62,null,61,null,58,null,56,53,57,null],[45,null,52,null,57,null,61,58,57,null,55,null,52,null,57,null],[50,null,57,null,65,null,62,null,61,null,62,65,57,null,53,null],[43,null,50,null,55,null,58,null,56,null,55,null,53,52,50,null],[51,null,58,null,62,null,67,null,65,null,63,null,62,null,61,null],[45,null,52,null,58,null,61,null,64,null,61,58,57,null,52,null]],s=[[38,45,50],[38,45,50,56],[34,41,46],[33,40,45],[38,45,50,53],[43,50,55],[39,46,51],[33,40,45,49]],c=[[50,53,57],[50,56,57],[46,50,53],[45,49,52,58],[50,53,57,62],[43,46,50],[51,55,58],[45,49,58]],l=o[t],u=s[t],d=c[t];for(let e=0;e<16;e++){let o=i[e];l[e]===null?r>.55&&(e===5||e===13)&&(o.pluckMidi=(l[e-1]??a+24)+1):o.pluckMidi=l[e],(e===0||e===8&&(n===2||n===3||r>.35))&&(o.organChord=u),e===0&&(t===0||t===4)&&(o.metallic=.34),r>.25&&((e===0||e===6||e===8||e===12)&&(o.kick=e===0||e===8?.85+r*.15:.62+r*.2),(e===4||e===12||n===3&&(e===14||e===15))&&(o.snare=.58+r*.3),(e===0||e===8)&&(o.metallic=Math.max(o.metallic,.45+r*.25))),r>.42&&((e===0||r>.65&&e===8)&&(o.choirChord=d),(e===0||e===8)&&(o.bassMidi=u[0],o.bassAccent=e===0)),r>.68&&((e===3||e===10||e===14)&&(o.kick=Math.max(o.kick,.72)),(e===2||e===10)&&(o.stabMidi=d[d.length-1]+12),e%4==2&&(o.hat=.42))}return{bpm:e.bpm,steps:i}}function Sr(e,t,n,r){let i=Array.from({length:16},_r),a=e.rootMidi,o=e.scale,s=[[48,51,55],[48,51,54],[49,51,56],[47,51,55,60],[44,48,51],[42,48,51],[49,55,56],[43,47,51,55]],c=[36,36,37,35,32,30,37,31][t];for(let e=0;e<16;e++){let l=i[e];e===0?l.choirChord=s[t]:e===8&&(n===1||n===3||r>.35)&&(l.choirChord=r>.55?[...s[t],s[t][0]+12]:s[t]),(e===0||e===8&&n%2==1)&&(l.bassMidi=c,l.bassAccent=e===0),(e===0||e===3||e===8)&&(l.kick=e===0?.88:e===3?.58:.72),n===3&&e===11&&(l.kick=.64),(n%2==0&&(e===5||e===13)||n%2==1&&(e===7||e===15))&&(l.metallic=.52+r*.25),n%2==1&&(e===4||e===10||e===14)&&(l.pluckMidi=vr(a,o,(e+t)%o.length,2)),r>.25&&((e===6||e===10||e===14)&&(l.kick=Math.max(l.kick,.65+r*.25)),(e===4||e===12||r>.5&&(e===14||e===15))&&(l.snare=.62+r*.3),e===0&&(l.organChord=[c,c+6,c+12])),r>.48&&(e%4==2&&(l.bassMidi=c+(e===10?6:1),l.bassAccent=!0),(e===2||e===6||e===10||e===14)&&(l.arpMidi=vr(a,o,(e/2+t)%o.length,2))),r>.72&&((e===1||e===7||e===13)&&(l.kick=Math.max(l.kick,.72)),(e===4||e===12)&&(l.stabMidi=s[t][0]+18),e%2==0&&(l.hat=.46))}return{bpm:e.bpm,steps:i}}function Cr(e,t,n,r,i){let a=mr(Math.round(Number(i)||1),1,3),o=e.bpm+(a===2?4:a===3?8:0),s=Array.from({length:16},_r),c=e.rootMidi,l=e.scale,u=c+[0,1,3,7,0,10,6,1][t],d=[[38,45,50],[39,46,51],[41,48,53],[45,52,57],[38,45,50,53],[36,43,48],[44,50,56],[39,45,51]],f=[[50,53,57],[51,55,58],[53,56,60],[57,60,64],[50,53,57],[48,51,55],[50,56,60],[51,57,61]],p=[0,0,12,0,1,0,7,0,0,12,6,0,8,7,1,0];for(let e=0;e<16;e++){let i=s[e];if((a>=2||r>.35||e%2==0||e===3||e===11||e===15)&&(i.bassMidi=u+p[(e+n)%16],i.bassAccent=e%4==0||e===6||e===14),a===1?((e===0||e===4||e===8||e===10||e===12)&&(i.kick=e===0?1:.88),(e===4||e===12)&&(i.snare=.94),e%2==0&&(i.hat=e%4==2?.65:.38),(e===0||e===8||n===3&&e===14)&&(i.metallic=.72)):a===2?((e%2==0||n%2==1&&e===15)&&(i.kick=e%4==0?1:.82),(e===4||e===12||n===3&&e===14)&&(i.snare=.96),i.hat=e%2==0?.62:.42,(e===0||e===6||e===8||e===14)&&(i.metallic=.78)):((e%2==0||e===3||e===7||e===11||e===15)&&(i.kick=e%4==0?1:.86),(e===4||e===12||e===14||n>=2&&e===15)&&(i.snare=1),i.hat=e%2==0?.76:.54,(e%4==0||e===6||e===14)&&(i.metallic=.86)),r>.5&&(e===2||e===14)&&(i.kick=Math.max(i.kick,.82)),r>.65&&n===3&&(e===13||e===15)&&(i.snare=Math.max(i.snare,.82)),e===0||e===8){let e=d[t];i.organChord=a>=3?[...e,e[0]+24]:e}let o=f[t];e===0?i.choirChord=a>=2?[...o,o[0]+12]:o:e===8&&(a>=2||r>.6)&&(i.choirChord=a>=3?[...o,o[0]+12,o[2]+12]:[...o,o[0]+12]),a===1&&r>.25?(e===0||e===6||e===10||e===14)&&(i.stabMidi=vr(c,l,(e+t)%l.length,2)):a===2?(e%2==0&&(i.arpMidi=vr(c,l,(e/2+t)%l.length,2)),(e===0||e===3||e===6||e===10||e===14)&&(i.stabMidi=vr(c,l,(e+n)%l.length,2)),n%2==1&&(e===4||e===8||e===12)&&(i.pluckMidi=vr(c,l,(t+e)%l.length,2))):a>=3&&(i.arpMidi=vr(c,l,(e+t*2)%l.length,2),(e===0||e===2||e===6||e===8||e===10||e===14)&&(i.stabMidi=vr(c,l,(e+t)%l.length,2)+(e===14?12:0)),e%4==0&&(i.pluckMidi=vr(c,l,(e/4+t)%l.length,2)))}return{bpm:o,steps:s}}function wr(e,t,n){let r=Array.from({length:16},_r),i=e.rootMidi,a=e.scale,o=[[50,57,62],[50,55,62],[46,53,57],[45,52,57]];return r[0].bassMidi=i+(n===2?-4:n===3?-5:0),t%2==0&&(r[0].choirChord=o[n]),r[4].arpMidi=vr(i,a,t%a.length,2),r[10].arpMidi=vr(i,a,(t+2)%a.length,2),n===3&&(r[14].metallic=.25),{bpm:e.bpm,steps:r}}function Tr(e,t,n,r){let i=Array.from({length:16},_r),a=e.rootMidi,o=e.scale,s=t;for(let e=0;e<16;e++){let t=i[e];e%2==0&&(t.bassMidi=a+(e%4==0?0:1),t.bassAccent=e%4==0),(e===0||e===4||e===8||e===12)&&(t.kick=.85),(e===4||e===12)&&(t.snare=.65),t.hat=e%2==0?.5:.28,(e===0||e===6||e===12)&&(t.metallic=.68),e%2==0&&(t.arpMidi=vr(a,o,(e/2+s)%o.length,2)),e===0&&(t.organChord=[a,a+6,a+12],t.choirChord=[50,56,61+n%2]),r>.3&&(e===3||e===11)&&(t.stabMidi=vr(a,o,(s+e)%o.length,2))}return{bpm:e.bpm,steps:i}}function Er(e,t){let n=Array.from({length:16},_r),r=[[50,53,57,64],[50,57,62,64],[46,53,57,62],[48,55,57,62],[50,53,57,62],[45,52,57,60],[46,53,57,64],[50,57,64,69]],i=[[38,45,50],[38,45,50],[34,41,46],[36,43,48],[38,45,50],[33,40,45],[34,41,46],[38,45,50]],a=[62,64,65,69,64,62,69,74];return n[0].choirChord=r[t],n[0].organChord=i[t],n[0].pluckMidi=a[t],n[6].pluckMidi=a[(t+2)%8],n[12].pluckMidi=a[(t+5)%8],n[4].arpMidi=a[(t+3)%8]+12,n[10].arpMidi=a[(t+1)%8]+12,t%2==0&&(n[8].metallic=.28),{bpm:e.bpm,steps:n}}function Dr(e,t,n=0,r=1){let i=hr(e,typeof e==`string`?e:`mine`),a=Number.isFinite(Number(t))?Math.floor(Number(t)):0,o=(a%8+8)%8,s=(a%4+4)%4,c=mr(Number.isFinite(Number(n))?Number(n):0,0,1);switch(i.style){case`descent_industrial`:return yr(i,o,s,c);case`excavation_hybrid`:return br(i,o,s,c);case`diablo_cathedral`:return xr(i,o,s,c);case`vascular_dread`:return Sr(i,o,s,c);case`boss_requiem`:return Cr(i,o,s,c,r);case`boarding_ambient`:return wr(i,o,s);case`cascade_tension`:return Tr(i,o,s,c);case`epilogue_shimmer`:return Er(i,o);default:return yr(pr[1],o,s,c)}}function Or(e,t=1.6,n=44100,r=.65,i=1337){let a=mr(Number.isFinite(Number(n))?Math.round(Number(n)):44100,8e3,96e3),o=mr(Number.isFinite(Number(e))?Number(e):220,27.5,a*.42),s=mr(Number.isFinite(Number(t))?Number(t):1.6,.05,8),c=mr(Number.isFinite(Number(r))?Number(r):.65,.05,1),l=(Number.isFinite(Number(i))?Math.floor(Number(i))>>>0:1337)||1,u=()=>(l=Math.imul(l,1664525)+0x3c6ef35f>>>0,l/0xffffffff*2-1),d=Math.max(64,Math.floor(s*a)),f=new Float32Array(d),p=mr(.5-c*.34,.14,.5),m=a/o,h=Math.max(2.2,m-p),g=Math.max(2,Math.floor(h-.1)),_=h-g,v=(1-_)/(1+_),y=new Float32Array(g),b=new Float32Array(g),x=mr(.18+c*.72,.15,.92),S=0,C=0;for(let e=0;e<g;e++){let t=u();S+=x*(t-S),b[e]=S,C+=S}C/=g;let w=Math.max(1,Math.min(g-1,Math.round(g*.18))),T=0;for(let e=0;e<g;e++){let t=b[e]-C-.55*(b[(e-w+g)%g]-C);y[e]=t,T+=t}T/=g;for(let e=0;e<g;e++)y[e]-=T;let E=mr(.006**(1/Math.max(4,o*s*(.72+c*.35))),.984,.9993),D=(e,t,n)=>{let r=2*Math.PI*mr(e,30,a*.42)/a,i=10**(n/40),o=Math.sin(r)/(2*t),s=Math.cos(r),c=1+o*i,l=-2*s,u=1-o*i,d=1+o/i,f=-2*s,p=1-o/i;return{b0:c/d,b1:l/d,b2:u/d,a1:f/d,a2:p/d,x1:0,x2:0,y1:0,y2:0}},O=(e,t)=>{let n=e.b0*t+e.b1*e.x1+e.b2*e.x2-e.a1*e.y1-e.a2*e.y2;return e.x2=e.x1,e.x1=t,e.y2=e.y1,e.y1=n,n},k=D(108,2.2,4.2),A=D(218,1.9,3.2),j=mr(1-Math.exp(-2*Math.PI*(2200+c*3400)/a),.08,.95),M=0,N=y[g-1],P=0,F=0,I=0,L=0,R=0,z=0;for(let e=0;e<d;e++){let t=y[M],n=E*((1-p)*t+p*N);N=t;let r=v*n+P-v*F;P=n,F=r,y[M]=r,M++,M>=g&&(M=0);let i=O(k,t);i=O(A,i),I+=j*(i-I);let a=I-L+.996*R;L=I,R=a,f[e]=a;let o=Math.abs(a);o>z&&(z=o)}let B=z>1e-6?.92/z:0,V=Math.min(Math.floor(a*.0018),Math.floor(d*.1)),H=Math.min(Math.floor(a*.03),Math.floor(d*.25));for(let e=0;e<d;e++){let t=f[e]*B;e<V?t*=e/Math.max(1,V):e>d-H&&(t*=(d-e)/Math.max(1,H)),f[e]=mr(t,-1,1)}return f}function kr(e=3.8,t=512){let n=new Float32Array(t),r=Math.max(.5,e),i=Math.tanh(r)||1;for(let e=0;e<t;e++){let a=e/(t-1)*2-1,o=a>=0?Math.tanh(a*r*1.15)/i:(Math.tanh(a*r*.82)-.11*a*a)/i;n[e]=mr(o,-1,1)}return n}function Ar(e=1.55,t=512){let n=new Float32Array(t),r=Math.max(.4,e),i=Math.tanh(r)||1;for(let e=0;e<t;e++){let a=e/(t-1)*2-1;n[e]=Math.tanh(a*r)/i}return n}function jr(e){return mr(.38+((e&&Number.isFinite(e.reverbMix)?e.reverbMix:.45)-.25)/.47*.34,.38,.72)}function Mr(e){if(!e||typeof e.createBuffer!=`function`)return null;try{let t=e.sampleRate||44100,n=Math.max(256,Math.floor(+t)),r=e.createBuffer(1,n,t),i=r&&typeof r.getChannelData==`function`?r.getChannelData(0):null;if(!i)return null;let a=0x9e3779b9,o=0,s=1,c=0;for(let e=0;e<n;e++){a=Math.imul(a,1664525)+0x3c6ef35f>>>0;let t=a/0xffffffff;a=Math.imul(a,1664525)+0x3c6ef35f>>>0;let n=a/0xffffffff*2-1;o<=0&&t<.018&&(o=3+a%14,s=n>=0?1:-1);let r=0;if(o>0){let e=o/16;r=(n*.72+s*.48)*mr(e*1.6,.25,1),s=-s*.85,o--}else r=n*.04;let l=r-c*.62;c=r,i[e]=mr(l,-1,1)}return r}catch{return null}}function Nr(e){if(!e||typeof e.createBuffer!=`function`)return null;try{let t=e.sampleRate||44100,n=Math.max(256,Math.floor(+t)),r=e.createBuffer(1,n,t),i=e.createBuffer(1,n,t),a=r&&typeof r.getChannelData==`function`?r.getChannelData(0):null,o=i&&typeof i.getChannelData==`function`?i.getChannelData(0):null;if(a&&o){let e=0x51a51a51,t=0,r=0,i=0;for(let s=0;s<n;s++){e=Math.imul(e,1664525)+0x3c6ef35f>>>0;let n=e/0xffffffff*2-1;a[s]=n,t=.997*t+n*.029,r=.985*r+n*.032,i=.95*i+n*.048,o[s]=(t+r+i+n*.18)*.45}}return{white:r,pink:i,arcCrackle:Mr(e)}}catch{return null}}function Pr(e,t,n,r=null){let i=!1,a=!1,o=null,s=1,c=`mine`,l=1,u=0,d=0,f=.78,p=hr(s,c),m=0,h=0,g=0,_=0,v=Dr(p.id,m,d,l),y=0,b=0,x=new Set,S=new Set,C=new Map,w=!!(e&&typeof e.createGain==`function`&&typeof e.createOscillator==`function`),T=r||(w?Nr(e):null),E=T&&T.arcCrackle||(w?Mr(e):null),D=T?{...T,arcCrackle:E}:E?{arcCrackle:E}:null,O=Ar(1.48),k=Ar(2.25),A=kr(3.85),j=kr(5.2),M=kr(4.4),N=null,P=null,F=null,I=null,L=null,R=null,z=null;function B(t){if(!e||typeof e.createWaveShaper!=`function`)return null;try{let n=e.createWaveShaper();return n.curve=t,n.oversample=`2x`,n}catch{return null}}if(w)try{N=e.createGain(),N.gain.value=f,P=e.createGain(),P.gain.value=1;let r=P;typeof e.createBiquadFilter==`function`&&(I=e.createBiquadFilter(),I.type=`lowshelf`,I.frequency.value=105,I.gain&&(I.gain.value=2.2),r.connect(I),r=I,L=e.createBiquadFilter(),L.type=`lowpass`,L.frequency.value=7500,L.Q.value=.65,r.connect(L),r=L),R=B(O),R&&(r.connect(R),r=R),typeof e.createBiquadFilter==`function`&&(z=e.createBiquadFilter(),z.type=`lowpass`,z.frequency.value=18e3,z.Q.value=.7,r.connect(z),r=z),r.connect(N);let i=t||e.destination;i&&N.connect(i),F=e.createGain(),F.gain.value=jr(p)*f,n?F.connect(n):i&&F.connect(N)}catch{}function V(e,t,...n){if(e&&typeof e[t]==`function`)try{e[t](...n)}catch{}}function H(t,n,r=!1){x.add(t);let i=r?{osc:t,stopTime:n}:null;i&&S.add(i);let a=()=>{x.delete(t),i&&S.delete(i);try{t.disconnect()}catch{}};try{t.onended=a}catch{}y!==0&&r&&t.detune&&(V(t.detune,`setValueAtTime`,y,e.currentTime),V(t.detune,`setTargetAtTime`,0,e.currentTime+.03,.14))}function U(t,n=.35,r=0){if(!P)return;let i=t;if(typeof e.createStereoPanner==`function`&&Math.abs(r)>.01){let n=e.createStereoPanner();n.pan.value=mr(r,-.88,.88),t.connect(n),i=n}if(i.connect(P),F&&n>.01){let t=e.createGain();t.gain.value=mr(n,0,1.35),i.connect(t),t.connect(F)}}function W(t,n,r){if(!D||!e||typeof e.createBufferSource!=`function`)return null;let i=D[t]||D.white||D.pink;if(!i)return null;let a=e.createBufferSource();a.buffer=i,a.loop=!0;let o=i.duration>.2?(m*.17+h*.073)%(i.duration-.1):0;return a.start(n,o),a.stop(n+r+.02),H(a,n+r+.02,!1),a}function G(t,n,r,i){if(!e||typeof e.createBuffer!=`function`)return null;let a=e.sampleRate||44100,o=`${Math.round(t*10)}_${Math.round(n*10)}_${Math.round(r*100)}_${i}`;if(C.has(o))return C.get(o);let s=Or(t,n,a,r,i),c=e.createBuffer(1,s.length,a);if(c&&typeof c.getChannelData==`function`&&c.getChannelData(0).set(s),C.size>=72){let e=C.keys().next().value;e!==void 0&&C.delete(e)}return C.set(o,c),c}function ee(t,n,r,i,a,o){if(w&&P)try{let s=gr(n),c=o===`diablo_cathedral`||o===`vascular_dread`||o===`boarding_ambient`,l=o===`excavation_hybrid`;if(c){let n=s>98?s*.5:s,c=r*2.8,l=t+c+.16,u=e.createOscillator();u.type=`sine`,V(u.frequency,`setValueAtTime`,Math.max(28,n),t);let d=e.createOscillator();d.type=`sawtooth`,V(d.frequency,`setValueAtTime`,n,t),V(d.detune,`setValueAtTime`,-6,t);let f=e.createOscillator();f.type=`sawtooth`,V(f.frequency,`setValueAtTime`,n,t),V(f.detune,`setValueAtTime`,7,t);let p=e.createBiquadFilter();p.type=`lowpass`,V(p.frequency,`setValueAtTime`,340+a*260,t),V(p.Q,`setValueAtTime`,1.6,t);let m=e.createBiquadFilter();m.type=`peaking`,V(m.frequency,`setValueAtTime`,145,t),V(m.Q,`setValueAtTime`,1.4,t),V(m.gain,`setValueAtTime`,3.5,t);let h=e.createGain();h.gain.value=.62;let g=e.createGain();g.gain.value=.38;let _=e.createGain(),v=(i?.23:.17)*(o===`boarding_ambient`?.72:1);V(_.gain,`setValueAtTime`,1e-4,t),V(_.gain,`linearRampToValueAtTime`,v,t+.055),V(_.gain,`exponentialRampToValueAtTime`,8e-4,t+c+.12),u.connect(h),h.connect(_),d.connect(p),f.connect(p),p.connect(m),m.connect(g),g.connect(_),U(_,.56,0),u.start(t),d.start(t),f.start(t),u.stop(l),d.stop(l),f.stop(l),H(u,l,!0),H(d,l,!0),H(f,l,!0);return}let u=n>=50?s*.5:s,d=Math.max(30,l||u>78?u*.5:u),f=l?r*1.65:r*(i?.96:.72),p=t+f+.07,m=e.createOscillator();m.type=`sine`,V(m.frequency,`setValueAtTime`,d,t);let h=e.createBiquadFilter();h.type=`lowpass`,V(h.frequency,`setValueAtTime`,180,t),V(h.Q,`setValueAtTime`,.7,t);let g=e.createGain(),_=(i?.24:.18)*(l?1.12:1);V(g.gain,`setValueAtTime`,1e-4,t),V(g.gain,`linearRampToValueAtTime`,_,t+.005),V(g.gain,`exponentialRampToValueAtTime`,8e-4,t+f+.045),m.connect(h),h.connect(g),U(g,.14,0);let v=e.createOscillator();v.type=`sawtooth`,V(v.frequency,`setValueAtTime`,u,t),V(v.detune,`setValueAtTime`,-7,t);let y=e.createOscillator();y.type=`square`,V(y.frequency,`setValueAtTime`,u,t),V(y.detune,`setValueAtTime`,8,t);let b=e.createGain();b.gain.value=.58;let x=e.createGain();x.gain.value=1.15+a*.65+(i?.35:0);let S=B(a>.55||o===`boss_requiem`?j:A),C=e.createBiquadFilter();C.type=`lowpass`;let w=mr(1050+a*820+(i?330:0),900,2200),T=mr(620+a*280,480,1050);V(C.frequency,`setValueAtTime`,w,t),V(C.frequency,`exponentialRampToValueAtTime`,T,t+Math.min(f,.13)),V(C.Q,`setValueAtTime`,mr(1.4+a*1.2+(i?.7:0),1,3.4),t);let E=e.createBiquadFilter();E.type=`peaking`,V(E.frequency,`setValueAtTime`,260,t),V(E.Q,`setValueAtTime`,1.65,t),V(E.gain,`setValueAtTime`,4.5+a*2.4,t);let D=(i?.175:.125)*(o===`boss_requiem`?1.1:1),O=e.createGain();V(O.gain,`setValueAtTime`,1e-4,t),V(O.gain,`linearRampToValueAtTime`,D,t+.004),V(O.gain,`exponentialRampToValueAtTime`,8e-4,t+f+.025);let k=e.createGain();V(k.gain,`setValueAtTime`,1e-4,t+.006),V(k.gain,`linearRampToValueAtTime`,D*.76,t+.011),V(k.gain,`exponentialRampToValueAtTime`,8e-4,t+f+.03),v.connect(x),y.connect(b),b.connect(x),S?(x.connect(S),S.connect(C)):x.connect(C),C.connect(E),E.connect(O),E.connect(k);let M=o===`boss_requiem`?.34:.24;if(U(O,M,-.26),U(k,M,.26),i){let n=W(`pink`,t,.016);if(n){let r=e.createBiquadFilter();r.type=`bandpass`,V(r.frequency,`setValueAtTime`,640+a*320,t),V(r.Q,`setValueAtTime`,1.6,t);let i=e.createGain();V(i.gain,`setValueAtTime`,.14,t),V(i.gain,`exponentialRampToValueAtTime`,.001,t+.014),n.connect(r),r.connect(i),U(i,.2,0)}}m.start(t),v.start(t),y.start(t),m.stop(p),v.stop(p),y.stop(p),H(m,p,!0),H(v,p,!0),H(y,p,!0)}catch{}}function te(t,n,r,i=1){let a=mr(gr(r),46,98),o=.58,s=e.createGain();V(s.gain,`setValueAtTime`,1e-4,t),V(s.gain,`linearRampToValueAtTime`,.34*n*i,t+.008),V(s.gain,`exponentialRampToValueAtTime`,8e-4,t+o),U(s,.64,0);let c=[{ratio:1,gain:.72,decay:o,bend:1.19},{ratio:1.504,gain:.3,decay:.3,bend:1.13},{ratio:1.98,gain:.14,decay:.18,bend:1.1}];for(let n of c){let r=e.createOscillator();r.type=`sine`;let i=a*n.ratio;V(r.frequency,`setValueAtTime`,i*n.bend,t),V(r.frequency,`exponentialRampToValueAtTime`,i,t+.068);let o=e.createGain();V(o.gain,`setValueAtTime`,n.gain,t),V(o.gain,`exponentialRampToValueAtTime`,.001,t+n.decay),r.connect(o),o.connect(s),r.start(t),r.stop(t+n.decay+.04),H(r,t+n.decay+.04,!0)}let l=W(`pink`,t,.045);if(l){let r=e.createBiquadFilter();r.type=`lowpass`,V(r.frequency,`setValueAtTime`,340,t),V(r.frequency,`exponentialRampToValueAtTime`,110,t+.04);let a=e.createGain();V(a.gain,`setValueAtTime`,.28*n*i,t),V(a.gain,`exponentialRampToValueAtTime`,.001,t+.04),l.connect(r),r.connect(a),a.connect(s)}}function ne(t,n,r,i){if(w&&P)try{if(r===`diablo_cathedral`||r===`vascular_dread`){te(t,n,i,1);return}let a=.27,o=e.createGain();o.gain.value=1;let s=e.createOscillator();s.type=`sine`,V(s.frequency,`setValueAtTime`,140,t),V(s.frequency,`exponentialRampToValueAtTime`,48,t+.038),V(s.frequency,`exponentialRampToValueAtTime`,36,t+a);let c=e.createGain();V(c.gain,`setValueAtTime`,1e-4,t),V(c.gain,`linearRampToValueAtTime`,.96,t+.0025),V(c.gain,`exponentialRampToValueAtTime`,8e-4,t+a),s.connect(c),c.connect(o);let l=e.createOscillator();l.type=`triangle`,V(l.frequency,`setValueAtTime`,285,t),V(l.frequency,`exponentialRampToValueAtTime`,84,t+.015);let u=e.createGain();V(u.gain,`setValueAtTime`,.34,t),V(u.gain,`exponentialRampToValueAtTime`,.001,t+.018),l.connect(u),u.connect(o);let d=W(`pink`,t,.018);if(d){let n=e.createBiquadFilter();n.type=`bandpass`,V(n.frequency,`setValueAtTime`,980,t),V(n.Q,`setValueAtTime`,1.8,t);let r=e.createGain();V(r.gain,`setValueAtTime`,.24,t),V(r.gain,`exponentialRampToValueAtTime`,.001,t+.014),d.connect(n),n.connect(r),r.connect(o)}let f=B(k),p=e.createBiquadFilter();p.type=`lowpass`,V(p.frequency,`setValueAtTime`,2600,t),V(p.Q,`setValueAtTime`,.7,t);let m=e.createGain();V(m.gain,`setValueAtTime`,.42*n,t),f?(o.connect(f),f.connect(p)):o.connect(p),p.connect(m),U(m,.16,0),s.start(t),l.start(t),s.stop(t+a+.03),l.stop(t+.03),H(s,t+a+.03,!1),H(l,t+.03,!1),r===`boss_requiem`&&n>=.95&&te(t,n,i,.42)}catch{}}function re(t,n,r){if(w&&P)try{let i=r===`diablo_cathedral`||r===`vascular_dread`,a=i?.28:.17,o=e.createOscillator();o.type=`sine`,V(o.frequency,`setValueAtTime`,i?138:190,t),V(o.frequency,`exponentialRampToValueAtTime`,i?62:92,t+.085);let s=B(k),c=e.createGain();V(c.gain,`setValueAtTime`,1e-4,t),V(c.gain,`linearRampToValueAtTime`,(i?.26:.24)*n,t+.0025),V(c.gain,`exponentialRampToValueAtTime`,8e-4,t+.11),s?(o.connect(s),s.connect(c)):o.connect(c),U(c,i?.62:.36,0),o.start(t),o.stop(t+.13),H(o,t+.13,!1);let l=W(i?`pink`:`white`,t,a+.04);if(l){let r=e.createBiquadFilter();r.type=`bandpass`,V(r.frequency,`setValueAtTime`,i?540:1420,t),V(r.frequency,`exponentialRampToValueAtTime`,i?210:660,t+a),V(r.Q,`setValueAtTime`,i?1.3:1.05,t);let o=e.createBiquadFilter();o.type=`lowpass`,V(o.frequency,`setValueAtTime`,i?2400:5800,t);let s=e.createGain();V(s.gain,`setValueAtTime`,1e-4,t),V(s.gain,`linearRampToValueAtTime`,(i?.22:.24)*n,t+.0025),V(s.gain,`setValueAtTime`,(i?.16:.17)*n,t+a*.42),V(s.gain,`exponentialRampToValueAtTime`,8e-4,t+a),l.connect(r),r.connect(o),o.connect(s),U(s,i?.68:.46,0)}if(!i){let r=e.createGain();r.gain.value=1;let i=e.createOscillator();i.type=`triangle`,V(i.frequency,`setValueAtTime`,342,t);let a=e.createOscillator();a.type=`triangle`,V(a.frequency,`setValueAtTime`,571,t);let o=B(M),s=e.createBiquadFilter();s.type=`bandpass`,V(s.frequency,`setValueAtTime`,1180,t),V(s.Q,`setValueAtTime`,2.4,t);let c=e.createGain();V(c.gain,`setValueAtTime`,1e-4,t),V(c.gain,`linearRampToValueAtTime`,.11*n,t+.002),V(c.gain,`exponentialRampToValueAtTime`,8e-4,t+.11),i.connect(r),a.connect(r),o?(r.connect(o),o.connect(s)):r.connect(s),s.connect(c),U(c,.48,h%2==0?-.14:.14),i.start(t),a.start(t),i.stop(t+.125),a.stop(t+.125),H(i,t+.125,!1),H(a,t+.125,!1)}}catch{}}function ie(t,n,r,i){if(w&&P)try{let a=i===`descent_industrial`||i===`excavation_hybrid`||i===`boss_requiem`||i===`cascade_tension`,o=h%2==1||h%4==2;if(a&&o&&(r>.22||n>.62)&&D&&D.arcCrackle){let i=.024+mr(n,.2,1)*.028,a=W(`arcCrackle`,t,i);if(a){let o=e.createBiquadFilter();o.type=`bandpass`,V(o.frequency,`setValueAtTime`,2800+h*317%1900,t),V(o.Q,`setValueAtTime`,2.8,t);let s=B(M),c=e.createGain();V(c.gain,`setValueAtTime`,1e-4,t),V(c.gain,`linearRampToValueAtTime`,(.11+r*.04)*n,t+.0015),V(c.gain,`exponentialRampToValueAtTime`,8e-4,t+i),a.connect(o),s?(o.connect(s),s.connect(c)):o.connect(c),U(c,.36,(h%2==0?-1:1)*(.36+m%2*.14));return}}let s=n>.72?.085:.032,c=W(`pink`,t,s);if(!c)return;let l=e.createBiquadFilter();l.type=`bandpass`,V(l.frequency,`setValueAtTime`,3800+r*950,t),V(l.Q,`setValueAtTime`,2.4,t);let u=e.createGain();V(u.gain,`setValueAtTime`,1e-4,t),V(u.gain,`linearRampToValueAtTime`,.095*n,t+.0015),V(u.gain,`exponentialRampToValueAtTime`,8e-4,t+s),c.connect(l),l.connect(u),U(u,.24,h%2==0?-.26:.26)}catch{}}function ae(t,n,r,i){if(w&&P)try{if(r===`diablo_cathedral`||r===`vascular_dread`||r===`epilogue_shimmer`||r===`boarding_ambient`){let a=mr(gr(i+12),110,440),o=r===`epilogue_shimmer`?2.1:1.55,s=[{ratio:1,gain:.56,decay:o},{ratio:1.183,gain:.3,decay:o*.78},{ratio:1.506,gain:.22,decay:o*.62},{ratio:2,gain:.2,decay:o*.55},{ratio:2.514,gain:.1,decay:o*.36}],c=e.createBiquadFilter();c.type=`lowpass`,V(c.frequency,`setValueAtTime`,3400,t),V(c.frequency,`exponentialRampToValueAtTime`,1100,t+o);let l=e.createGain();V(l.gain,`setValueAtTime`,1e-4,t),V(l.gain,`linearRampToValueAtTime`,.12*n,t+.006),V(l.gain,`exponentialRampToValueAtTime`,8e-4,t+o),c.connect(l),U(l,.84,m%2==0?-.42:.42);for(let n of s){let r=e.createOscillator();r.type=`sine`,V(r.frequency,`setValueAtTime`,a*n.ratio,t);let i=e.createGain();V(i.gain,`setValueAtTime`,n.gain,t),V(i.gain,`exponentialRampToValueAtTime`,8e-4,t+n.decay),r.connect(i),i.connect(c),r.start(t),r.stop(t+n.decay+.05),H(r,t+n.decay+.05,!0)}return}let a=285+(m*37+h*11)%125,o=.62,s=[{ratio:1,gain:.52,decay:.58},{ratio:2.756,gain:.36,decay:.4},{ratio:5.404,gain:.24,decay:.24},{ratio:8.933,gain:.15,decay:.13}],c=e.createGain();c.gain.value=1;let l=B(M),u=e.createBiquadFilter();u.type=`lowpass`,V(u.frequency,`setValueAtTime`,5600,t),V(u.frequency,`exponentialRampToValueAtTime`,1800,t+o);let d=e.createGain();V(d.gain,`setValueAtTime`,1e-4,t),V(d.gain,`linearRampToValueAtTime`,.16*n,t+.002),V(d.gain,`exponentialRampToValueAtTime`,8e-4,t+o),l?(c.connect(l),l.connect(u)):c.connect(u),u.connect(d);let f=h%2==0?-.44:.44;U(d,.7,f);for(let n of s){let r=e.createOscillator();r.type=`sine`,V(r.frequency,`setValueAtTime`,a*n.ratio,t);let i=e.createGain();V(i.gain,`setValueAtTime`,n.gain,t),V(i.gain,`exponentialRampToValueAtTime`,8e-4,t+n.decay),r.connect(i),i.connect(c),r.start(t),r.stop(t+n.decay+.04),H(r,t+n.decay+.04,!1)}let p=W(`arcCrackle`,t,.048);if(p){let r=e.createBiquadFilter();r.type=`bandpass`,V(r.frequency,`setValueAtTime`,2350,t),V(r.Q,`setValueAtTime`,3.4,t);let i=e.createGain();V(i.gain,`setValueAtTime`,.24*n,t),V(i.gain,`exponentialRampToValueAtTime`,.001,t+.045),p.connect(r),r.connect(i),U(i,.62,f)}}catch{}}function oe(t,n,r){if(w&&P&&typeof e.createBufferSource==`function`)try{let i=gr(n),a=r===`epilogue_shimmer`,o=r===`vascular_dread`,s=a?2.15:o?1.55:1.75,c=a?.72:o?.44:.62,l=(h%4-1.5)*.14,u=i*2**(5/1200),d=n*977+31>>>0,f=n*1319+173>>>0,p=G(i,s,c,d),m=G(u,s,mr(c+.06,.1,.95),f);if(!p||!m)return;let g=a?.86:.78,_=a?.15:.185,v=e.createBufferSource();v.buffer=p;let y=e.createBiquadFilter();y.type=`lowpass`,V(y.frequency,`setValueAtTime`,o?3200:5200,t),V(y.Q,`setValueAtTime`,.7,t);let b=e.createGain();V(b.gain,`setValueAtTime`,_,t),v.connect(y),y.connect(b),U(b,g,mr(l-.36,-.82,.82));let x=.008,S=e.createBufferSource();S.buffer=m;let C=e.createBiquadFilter();C.type=`lowpass`,V(C.frequency,`setValueAtTime`,o?2900:4800,t+x),V(C.Q,`setValueAtTime`,.7,t+x);let w=e.createGain();V(w.gain,`setValueAtTime`,_*.8,t+x),S.connect(C),C.connect(w),U(w,g,mr(l+.36,-.82,.82)),v.start(t),S.start(t+x),v.stop(t+s+.04),S.stop(t+x+s+.04),H(v,t+s+.04,!0),H(S,t+x+s+.04,!0)}catch{}}function se(t,n,r,i,a){if(w&&P&&Array.isArray(n)&&n.length!==0)try{let o=e.createBiquadFilter();o.type=`lowpass`;let s=a===`epilogue_shimmer`?920:mr(1080+i*1120,880,2320);V(o.frequency,`setValueAtTime`,s,t),V(o.Q,`setValueAtTime`,.75,t);let c=e.createGain(),l=(a===`boss_requiem`?.16:.13)/Math.sqrt(n.length);V(c.gain,`setValueAtTime`,1e-4,t),V(c.gain,`linearRampToValueAtTime`,l,t+.068),V(c.gain,`setValueAtTime`,l*.92,t+Math.max(.1,r-.18)),V(c.gain,`exponentialRampToValueAtTime`,8e-4,t+r+.28),o.connect(c),U(c,.76,0);let u=t+r+.32,d=gr(n[0]),f=e.createOscillator();f.type=`sine`,V(f.frequency,`setValueAtTime`,Math.max(26,d*.5),t);let p=e.createGain();p.gain.value=.62,f.connect(p),p.connect(o),f.start(t),f.stop(u),H(f,u,!0);let m=W(`pink`,t,r+.25);if(m){let n=e.createBiquadFilter();n.type=`bandpass`,V(n.frequency,`setValueAtTime`,460,t),V(n.Q,`setValueAtTime`,.9,t);let i=e.createGain();V(i.gain,`setValueAtTime`,1e-4,t),V(i.gain,`linearRampToValueAtTime`,.055,t+.075),V(i.gain,`exponentialRampToValueAtTime`,8e-4,t+r+.24),m.connect(n),n.connect(i),i.connect(o)}for(let r=0;r<n.length;r++){let i=gr(n[r]);for(let n of[{type:`sawtooth`,mult:1,detune:-4.5,gain:.34},{type:`sawtooth`,mult:1,detune:4.5,gain:.3},{type:`sine`,mult:2,detune:3,gain:.24},{type:`sine`,mult:3,detune:-2.5,gain:.11}]){let r=e.createOscillator();r.type=n.type,V(r.frequency,`setValueAtTime`,i*n.mult,t),V(r.detune,`setValueAtTime`,n.detune,t);let a=e.createGain();a.gain.value=n.gain,r.connect(a),a.connect(o),r.start(t),r.stop(u),H(r,u,!0)}}}catch{}}function ce(t,n,r,i,a){if(w&&P&&Array.isArray(n)&&n.length!==0)try{let o=1/Math.sqrt(n.length),s=e.createGain();s.gain.value=o;let c=e.createGain();c.gain.value=o;let l=m%2==0,u=l?310:620,d=l?620:310,f=l?820:1150,p=l?1150:820,h=(n,o,s)=>{let c=e.createBiquadFilter();c.type=`bandpass`,V(c.frequency,`setValueAtTime`,u*s,t),V(c.frequency,`exponentialRampToValueAtTime`,d*s,t+r),V(c.Q,`setValueAtTime`,6.2,t);let l=e.createBiquadFilter();l.type=`bandpass`,V(l.frequency,`setValueAtTime`,f*s,t),V(l.frequency,`exponentialRampToValueAtTime`,p*s,t+r),V(l.Q,`setValueAtTime`,5.8,t);let m=e.createGain();m.gain.value=.68;let h=e.createGain(),g=a===`epilogue_shimmer`?.14:.125+i*.045,_=Math.min(.28,r*.24);V(h.gain,`setValueAtTime`,1e-4,t),V(h.gain,`linearRampToValueAtTime`,g,t+_),V(h.gain,`setValueAtTime`,g*.9,t+Math.max(_+.05,r-.22)),V(h.gain,`exponentialRampToValueAtTime`,8e-4,t+r+.42),n.connect(c),n.connect(l),c.connect(h),l.connect(m),m.connect(h),U(h,.84,o)};h(s,-.54,.985),h(c,.54,1.015);let g=W(`pink`,t,r+.36);if(g){let n=e.createBiquadFilter();n.type=`bandpass`,V(n.frequency,`setValueAtTime`,920,t),V(n.Q,`setValueAtTime`,.85,t);let r=e.createGain();r.gain.value=.28,g.connect(n),n.connect(r),r.connect(s),r.connect(c)}let _=t+r+.45;for(let r of n){let n=gr(r),i=e.createOscillator();i.type=`sawtooth`,V(i.frequency,`setValueAtTime`,n,t),V(i.detune,`setValueAtTime`,-8.5,t),i.connect(s),i.start(t),i.stop(_),H(i,_,!0);let a=e.createOscillator();a.type=`sawtooth`,V(a.frequency,`setValueAtTime`,n,t),V(a.detune,`setValueAtTime`,8.5,t),a.connect(c),a.start(t),a.stop(_),H(a,_,!0)}}catch{}}function le(t,n,r,i,a){if(w&&P)try{if(a===`diablo_cathedral`||a===`vascular_dread`){let a=gr(n>62?n-12:n),o=r*2.6,s=t+o+.14,c=e.createGain();c.gain.value=1;let l=e.createBiquadFilter();l.type=`bandpass`,V(l.frequency,`setValueAtTime`,mr(a*2.2,320,1800),t),V(l.frequency,`exponentialRampToValueAtTime`,mr(a*1.35,220,1200),t+o),V(l.Q,`setValueAtTime`,2.8,t);let u=e.createGain();V(u.gain,`setValueAtTime`,1e-4,t),V(u.gain,`linearRampToValueAtTime`,.14+i*.04,t+.065),V(u.gain,`exponentialRampToValueAtTime`,8e-4,t+o+.1),c.connect(l),l.connect(u),U(u,.76,h%2==0?-.34:.34);let d=W(`pink`,t,o);if(d){let t=e.createGain();t.gain.value=.22,d.connect(t),t.connect(c)}for(let n of[{mult:1,detune:-9,type:`sawtooth`},{mult:1,detune:9,type:`sawtooth`},{mult:1.498,detune:3,type:`triangle`}]){let r=e.createOscillator();r.type=n.type,V(r.frequency,`setValueAtTime`,a*n.mult,t),V(r.detune,`setValueAtTime`,n.detune,t),r.connect(c),r.start(t),r.stop(s),H(r,s,!0)}return}let o=gr(n>60?n-12:n),s=r*1.35,c=t+s+.08,l=e.createGain();l.gain.value=1.25+i*.5;let u=B(j),d=e.createBiquadFilter();d.type=`lowpass`,V(d.frequency,`setValueAtTime`,mr(1450+i*750,1100,2200),t),V(d.frequency,`exponentialRampToValueAtTime`,580,t+s),V(d.Q,`setValueAtTime`,1.6,t);let f=e.createBiquadFilter();f.type=`peaking`,V(f.frequency,`setValueAtTime`,260,t),V(f.Q,`setValueAtTime`,1.5,t),V(f.gain,`setValueAtTime`,5,t);let p=e.createGain();V(p.gain,`setValueAtTime`,1e-4,t),V(p.gain,`linearRampToValueAtTime`,.145+i*.045,t+.005),V(p.gain,`exponentialRampToValueAtTime`,8e-4,t+s+.05),u?(l.connect(u),u.connect(d)):l.connect(d),d.connect(f),f.connect(p),U(p,.42,h%2==0?-.34:.34);for(let n of[{mult:1,detune:-9,gain:.48},{mult:1,detune:10,gain:.46},{mult:1.498,detune:-4,gain:.36}]){let r=e.createOscillator();r.type=`sawtooth`,V(r.frequency,`setValueAtTime`,o*n.mult,t),V(r.detune,`setValueAtTime`,n.detune,t);let i=e.createGain();i.gain.value=n.gain,r.connect(i),i.connect(l),r.start(t),r.stop(c),H(r,c,!0)}}catch{}}function K(t,n,r,i,a){if(w&&P)try{if(a===`boarding_ambient`||a===`epilogue_shimmer`){let i=gr(n>79?n-12:n),a=r*2.8,o=t+a+.08,s=e.createOscillator();s.type=`sine`,V(s.frequency,`setValueAtTime`,i,t);let c=e.createOscillator();c.type=`sine`,V(c.frequency,`setValueAtTime`,i*2,t);let l=e.createGain();V(l.gain,`setValueAtTime`,.22,t),V(l.gain,`exponentialRampToValueAtTime`,.001,t+a*.45);let u=e.createBiquadFilter();u.type=`lowpass`,V(u.frequency,`setValueAtTime`,2400,t),V(u.Q,`setValueAtTime`,.7,t);let d=e.createGain();V(d.gain,`setValueAtTime`,1e-4,t),V(d.gain,`linearRampToValueAtTime`,.072,t+.018),V(d.gain,`exponentialRampToValueAtTime`,8e-4,t+a+.05),s.connect(u),c.connect(l),l.connect(u),u.connect(d),U(d,.8,(h%4-1.5)*.28),s.start(t),c.start(t),s.stop(o),c.stop(o),H(s,o,!0),H(c,o,!0);return}let o=gr(n>64?n-12:n),s=r*.85,c=t+s+.05,l=e.createOscillator();l.type=`sawtooth`,V(l.frequency,`setValueAtTime`,o,t),V(l.detune,`setValueAtTime`,h%2==0?-5:5,t);let u=B(A),d=e.createBiquadFilter();d.type=`lowpass`,V(d.frequency,`setValueAtTime`,mr(1150+i*650,950,1850),t),V(d.frequency,`exponentialRampToValueAtTime`,420,t+s),V(d.Q,`setValueAtTime`,1.8,t);let f=e.createGain();V(f.gain,`setValueAtTime`,1e-4,t),V(f.gain,`linearRampToValueAtTime`,.088+i*.025,t+.003),V(f.gain,`exponentialRampToValueAtTime`,8e-4,t+s+.025),u?(l.connect(u),u.connect(d)):l.connect(d),d.connect(f),U(f,.44,(h%4-1.5)*.28),l.start(t),l.stop(c),H(l,c,!0)}catch{}}function ue(e,t,n){let r=p.style,i=p.rootMidi,a=n*8,o=n*16;if(e.kick>0&&ne(t,e.kick,r,i),e.snare>0&&re(t,e.snare,r),e.hat>0&&ie(t,e.hat,d,r),e.metallic>0&&ae(t,e.metallic,r,i),e.bassMidi!==null&&ee(t,e.bassMidi,n,e.bassAccent,d,r),e.pluckMidi!==null&&oe(t,e.pluckMidi,r),e.arpMidi!==null&&K(t,e.arpMidi,n,d,r),e.stabMidi!==null&&le(t,e.stabMidi,n,d,r),e.organChord){let n=h===0?a:a*.95;se(t,e.organChord,n,d,r)}if(e.choirChord){let n=h===0?o*.92:a*.95;ce(t,e.choirChord,n,d,r)}b++}function de(e){let t=mr(e,.001,.25),n=u>=d?.6:4.5,r=1-Math.exp(-t/n);d+=(u-d)*r,Math.abs(u-d)<5e-4&&(d=u),Math.abs(y)>.1?y*=Math.exp(-t/.18):y=0}function q(){if(!i||a||!e)return;let t=typeof e.currentTime==`number`?e.currentTime:0,n=t>_?t-_:.028;_=t,de(n);for(let e of S)e.stopTime<t-.1&&S.delete(e);g<t-.35&&(g=t+.01);let r=0;for(;g<t+.11&&r<32;){r++,h===0&&(v=Dr(p.id,m,d,l));let e=60/Math.max(40,v.bpm||p.bpm)/4,t=h%2==1?p.swing*e:0,n=v.steps[h];n&&ue(n,g+t,e),g+=e,h++,h>=16&&(h=0,m++)}}function fe(){if(a||i)return;i=!0;let t=e&&typeof e.currentTime==`number`?e.currentTime:0;g=t+.015,_=t,v=Dr(p.id,m,d,l),q(),o=setInterval(q,28)}function pe(){i=!1,o!==null&&(clearInterval(o),o=null);let t=e&&typeof e.currentTime==`number`?e.currentTime:0;for(let e of Array.from(x)){try{typeof e.stop==`function`&&e.stop(t)}catch{}try{typeof e.disconnect==`function`&&e.disconnect()}catch{}}x.clear(),S.clear()}function me(t={}){if(a||!t||typeof t!=`object`)return;let n=!1,r=!1;if(t.floorNum!==void 0&&(s=t.floorNum),t.phase!==void 0&&(c=t.phase),t.bossPhase!==void 0){let e=mr(Math.round(Number(t.bossPhase)||1),1,3);e!==l&&(l=e,r=!0)}t.combatHeat!==void 0&&(u=mr(Number(t.combatHeat)||0,0,1));let i=hr(s,c);if(i.id!==p.id&&(p=i,n=!0),n&&F&&e){let t=typeof e.currentTime==`number`?e.currentTime:0;V(F.gain,`setTargetAtTime`,jr(p)*f,t,.35)}(n||r)&&(v=Dr(p.id,m,d,l))}function he(t){if(f=mr(Number.isFinite(Number(t))?Number(t):f,0,1.5),e){let t=typeof e.currentTime==`number`?e.currentTime:0;N&&V(N.gain,`setTargetAtTime`,f,t,.06),F&&V(F.gain,`setTargetAtTime`,jr(p)*f,t,.06)}}function ge(t=1){if(a||!w||!e)return;let n=mr(Number.isFinite(Number(t))?Number(t):1,.15,2),r=typeof e.currentTime==`number`?e.currentTime:0,i=-38*n;y=i;for(let e of S)e.osc&&e.osc.detune&&(V(e.osc.detune,`cancelScheduledValues`,r),V(e.osc.detune,`setValueAtTime`,i,r),V(e.osc.detune,`linearRampToValueAtTime`,i*.45,r+.09),V(e.osc.detune,`setTargetAtTime`,0,r+.1,.16));if(z){let e=mr(1600/n,420,2600);V(z.frequency,`cancelScheduledValues`,r),V(z.frequency,`setValueAtTime`,e,r),V(z.frequency,`exponentialRampToValueAtTime`,18e3,r+.34)}}function _e(){return{isRunning:i,disposed:a,floorNum:s,phase:c,bossPhase:l,profile:p,bpm:v.bpm,barIndex:m,stepIndex:h,currentHeat:d,targetHeat:u,volume:f,activeNodeCount:x.size,scheduledStepsCount:b}}function ve(){if(!a){pe(),a=!0,C.clear();for(let e of[N,P,F,I,L,R,z])try{e?.disconnect?.()}catch{}N=null,P=null,F=null,I=null,L=null,R=null,z=null}}return{start:fe,stop:pe,setContext:me,setVolume:he,pulseRealityShift:ge,getState:_e,dispose:ve}}function Fr(e=2.2,t=.08){let n=new Float32Array(256),r=Math.tanh(e);for(let i=0;i<256;i++){let a=i*2/256-1;n[i]=Math.tanh((a+t*a*a)*e)/r}return n}function Ir(e,t=.85){let n=Number(e);return Number.isFinite(n)?Math.max(0,Math.min(1,n)):t}function Lr(e={}){let t=null,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null,u=null,d=null,f=null,p=null,m=1,h=`mine`,g=-10,_={master:Ir(e.master,.85),sfx:Ir(e.sfx,.9),ambience:Ir(e.ambience,.78),music:Ir(e.music,.65),hrtf:e.hrtf===void 0||!!e.hrtf,reverbWet:Number.isFinite(Number(e.reverbWet))?Math.max(0,Math.min(1.5,Number(e.reverbWet))):1};function v(){if(!t)return;let e=t.currentTime;try{r&&r.gain.setTargetAtTime(.6*_.master,e,.04),i&&i.gain.setTargetAtTime(.98*_.sfx,e,.04),a&&a.gain.setTargetAtTime(.96*_.ambience,e,.05),o&&o.gain.setTargetAtTime(.5*_.music,e,.06),p&&p.setVolume(_.music),u&&u.setHrtfEnabled(_.hrtf),l&&l.setReverbWet(_.reverbWet)}catch{}}function y(){if(t)return t.state===`suspended`&&t.resume().catch(()=>{}),!0;try{let e=typeof window<`u`&&(window.AudioContext||window.webkitAudioContext);if(!e)return!1;t=new e,c=Fr(3.4,.14),i=t.createGain(),a=t.createGain(),o=t.createGain(),n=t.createGain(),n.gain.value=.94,i.connect(n),a.connect(n),o.connect(n);let g=n;if(typeof t.createBiquadFilter==`function`){let e=t.createBiquadFilter();e.type=`lowshelf`,e.frequency.value=82,e.gain.value=2.4;let n=t.createBiquadFilter();n.type=`peaking`,n.frequency.value=3200,n.Q.value=.8,n.gain.value=1.2,g.connect(e),e.connect(n),g=n}let y=t.createWaveShaper();y.curve=Fr(2,.06),y.oversample=`2x`;let b=t.createDynamicsCompressor();return b.threshold.value=-10.5,b.knee.value=12,b.ratio.value=5.5,b.attack.value=.0025,b.release.value=.11,r=t.createGain(),r.gain.value=.6*_.master,g.connect(y),y.connect(b),b.connect(r),r.connect(t.destination),s=er(t),l=sr(t,n,n,{stratum:m,reverbWet:_.reverbWet}),u=cr(t,i,l.reverbSend,{hrtfEnabled:_.hrtf}),d=ur(t,a,l.reverbSend,s),d.setStratum(m),f=dr(t,i,l.reverbSend,s),f.setActive(h===`mine`),p=Pr(t,o,l.reverbSend,s),p.setContext({floorNum:m,phase:h,combatHeat:0,bossPhase:1}),p.start(),v(),!0}catch{return!1}}function b({worldPos:e=null,pan:n=0,dryMul:r=1,wetMul:a=.55,refDistance:o=8,maxDistance:s=135,holdSec:c=.65}={}){if(!t||!i)return{input:null,release:()=>{}};if(u){let t=u.createVoiceTarget(e,{pan:n,dryMul:r,wetMul:a,refDistance:o,maxDistance:s});return t.cleanup(c+.16),{input:t.input,release:()=>t.cleanup(.02)}}return{input:i,release:()=>{}}}function x(e,{when:n=0,dur:r=.2,vol:a=.25,rate:o=1,rateEnd:l=null,filterType:u=`bandpass`,f0:d=1800,f1:f=900,q:p=1.4,pan:m=0,attack:h=.002,loop:g=!0,randomOffset:_=!0,drive:v=!1,worldPos:y=null,wetMul:x=.55,target:S=null}={}){if(t&&i&&s&&s[e])try{let i=s[e],C=t.currentTime+n,w=t.createBufferSource();w.buffer=i,w.loop=g,w.playbackRate.setValueAtTime(Math.max(.15,o),C),l!==null&&w.playbackRate.exponentialRampToValueAtTime(Math.max(.15,l),C+Math.max(.01,r));let T=_?Math.random()*Math.max(.05,i.duration-.14):0,E=w;if(v&&c&&typeof t.createWaveShaper==`function`){let e=t.createWaveShaper();e.curve=c,E.connect(e),E=e}if(u&&u!==`none`){let e=t.createBiquadFilter();e.type=u,e.frequency.setValueAtTime(Math.max(32,d),C),e.frequency.exponentialRampToValueAtTime(Math.max(32,f),C+Math.max(.008,r)),e.Q.value=p,E.connect(e),E=e}let D=t.createGain();D.gain.setValueAtTime(1e-4,C),D.gain.linearRampToValueAtTime(a,C+h),D.gain.exponentialRampToValueAtTime(6e-4,C+Math.max(h+.01,r));let O=S||b({worldPos:y,pan:m,wetMul:x,holdSec:n+r+.18}).input;if(!O)return;E.connect(D),D.connect(O),w.start(C,T),w.stop(C+r+.035)}catch{}}function S(e,{when:n=0,f0:r=180,f1:a=42,dur:o=.14,vol:s=.24,pan:l=0,attack:u=.002,fmFreq:d=0,fmDepth:f=0,lpHz:p=0,drive:m=!1,worldPos:h=null,wetMul:g=.48,target:_=null}={}){if(t&&i)try{let i=t.currentTime+n,v=t.createOscillator();if(v.type=e,v.frequency.setValueAtTime(Math.max(16,r),i),v.frequency.exponentialRampToValueAtTime(Math.max(16,a),i+Math.max(.008,o)),d>0&&f>0){let e=t.createOscillator(),n=t.createGain();e.type=`sine`,e.frequency.setValueAtTime(d,i),n.gain.setValueAtTime(f,i),n.gain.exponentialRampToValueAtTime(Math.max(1,f*.06),i+Math.max(.008,o)),e.connect(n).connect(v.frequency),e.start(i),e.stop(i+o+.03)}let y=v;if(m&&c&&typeof t.createWaveShaper==`function`){let e=t.createWaveShaper();e.curve=c,y.connect(e),y=e}if(p>0){let e=t.createBiquadFilter();e.type=`lowpass`,e.frequency.setValueAtTime(Math.max(60,p),i),e.frequency.exponentialRampToValueAtTime(Math.max(60,p*.35),i+Math.max(.01,o)),y.connect(e),y=e}let x=t.createGain();x.gain.setValueAtTime(1e-4,i),x.gain.linearRampToValueAtTime(s,i+u),x.gain.exponentialRampToValueAtTime(6e-4,i+o+.012);let S=_||b({worldPos:h,pan:l,wetMul:g,holdSec:n+o+.16}).input;if(!S)return;y.connect(x),x.connect(S),v.start(i),v.stop(i+o+.035)}catch{}}function C(e={}){return e.master!==void 0&&(_.master=Ir(e.master,_.master)),e.sfx!==void 0&&(_.sfx=Ir(e.sfx,_.sfx)),e.ambience!==void 0&&(_.ambience=Ir(e.ambience,_.ambience)),e.music!==void 0&&(_.music=Ir(e.music,_.music)),e.hrtf!==void 0&&(_.hrtf=!!e.hrtf),e.reverbWet!==void 0&&Number.isFinite(Number(e.reverbWet))&&(_.reverbWet=Math.max(0,Math.min(1.5,Number(e.reverbWet)))),v(),{..._}}function w(e=1,n=`mine`){let r=Math.max(1,Math.min(5,Math.round(Number(e)||1)));m=r,h=n||`mine`,t&&(l&&l.setStratum(r,.85),d&&d.setStratum(r),f&&f.setActive(h===`mine`),p&&p.setContext({floorNum:r,phase:h}))}function T(e,n,r){t&&u&&u.updateListener(e,n,r)}function E({level:e=.13}={}){t&&d&&d.setLevel(Math.max(.05,Math.min(1.2,e*6)))}function D(e,n,r={}){if(!t)return;let i=r.floorNum??m,a=r.phase??h;if((i!==m||a!==h)&&w(i,a),r.listenerPos&&r.listenerFwd&&r.listenerUp&&u?.updateListener(r.listenerPos,r.listenerFwd,r.listenerUp),d?.update(e,n,{floorNum:m,listenerPos:r.listenerPos||[0,0,0],flickerLevel:r.flickerLevel||0}),f){let t=r.activePropulsion===void 0?h===`mine`:!!r.activePropulsion;f.setActive(t),t&&r.flight&&f.update(e,r.flight)}p&&p.setContext({floorNum:m,phase:h,combatHeat:r.combatHeat??0,bossPhase:r.bossPhase??1})}function O(e=1){if(!t)return;let n=Math.max(.25,Math.min(1.5,Number(e)||1));d?.pulseRealityShift(n),p?.pulseRealityShift(n);let r=b({pan:(Math.random()<.5?-1:1)*.42,wetMul:1,holdSec:.95}).input;x(`brown`,{dur:.28,vol:.34*n,filterType:`bandpass`,f0:120,f1:720,q:2.8,attack:.18,target:r}),S(`sine`,{when:.24,f0:96,f1:28,dur:.48,vol:.28*n,drive:!0,target:r}),x(`metalClang`,{when:.12,dur:.72,vol:.2*n,rate:.42,rateEnd:.28,filterType:`bandpass`,f0:420,f1:165,q:2.4,loop:!1,randomOffset:!1,target:r})}return{ensureAudio:y,setMix:C,getMix:()=>({..._}),setStratum:w,updateListener:T,updateAmbient:E,updateFrame:D,pulseRealityShift:O,getAcousticProfiles:()=>Ln,playTone(e,t,n,r,i=.22){S(e,{f0:t,f1:n,dur:r,vol:i,lpHz:2400,wetMul:.45})},playLanceFire(e=-1,n=null){if(!t)return;let r=e*.36,i=.94+Math.random()*.12,a=b({worldPos:n,pan:r,dryMul:1,wetMul:.68,holdSec:.46}).input;S(`sine`,{f0:182*i,f1:32,dur:.13,vol:.42,attack:.001,drive:!0,target:a}),x(`metalClang`,{dur:.065,vol:.3,rate:(e<0?2.4:2.65)*i,filterType:`bandpass`,f0:2100,f1:850,q:1.5,loop:!1,randomOffset:!1,attack:.001,target:a}),S(`sawtooth`,{f0:360*i,f1:68,dur:.145,vol:.22,fmFreq:120*i,fmDepth:320,lpHz:2800,drive:!0,target:a}),x(`arcWelder`,{dur:.16,vol:.38,rate:1.05*i,filterType:`highpass`,f0:1950,f1:980,q:.9,drive:!0,attack:.001,target:a})},playElectricCrawlHit(e=null){if(!t)return;let n=b({worldPos:e,pan:(Math.random()-.5)*.38,dryMul:1,wetMul:.78,refDistance:10,holdSec:.58}).input;S(`sine`,{f0:155,f1:36,dur:.11,vol:.32,drive:!0,target:n}),x(`arcWelder`,{dur:.38,vol:.44,rate:.92+Math.random()*.24,filterType:`bandpass`,f0:3600,f1:1150,q:1.6,drive:!0,target:n}),x(`metalClang`,{dur:.12,vol:.18,rate:1.7+Math.random()*.5,filterType:`bandpass`,f0:1800,f1:700,q:1.8,loop:!1,randomOffset:!1,target:n})},playWallFizzle(e=null){if(!t)return;let n=b({worldPos:e,pan:(Math.random()-.5)*.52,dryMul:.92,wetMul:.78,refDistance:9,holdSec:.48}).input;x(`arcWelder`,{dur:.34,vol:.28,rate:1.15+Math.random()*.25,filterType:`bandpass`,f0:4200,f1:1350,q:1.9,drive:!0,attack:.002,target:n}),x(`pink`,{dur:.24,vol:.14,filterType:`highpass`,f0:2800,f1:1200,q:1.2,target:n})},playRockfallDebris(e=null,n=1){if(!t)return;let r=t.currentTime;if(r-g<.22)return;g=r;let i=Math.max(.25,Math.min(1.4,Number(n)||1)),a=b({worldPos:e,pan:(Math.random()-.5)*.6,dryMul:.92,wetMul:.88,refDistance:11,holdSec:1.45}).input;x(`brown`,{dur:.55,vol:.3*i,filterType:`lowpass`,f0:360,f1:75,q:1.1,target:a}),x(`rockGravel`,{dur:1.25,vol:.42*i,rate:.88+Math.random()*.24,filterType:`bandpass`,f0:1450,f1:680,q:.85,loop:!1,randomOffset:!1,target:a})},playPhaseArc(e=null){if(!t)return;let n=b({worldPos:e,pan:(Math.random()-.5)*.42,dryMul:1,wetMul:.68,holdSec:.32}).input;S(`sawtooth`,{f0:120,f1:117,dur:.15,vol:.24,fmFreq:240,fmDepth:155,lpHz:1400,drive:!0,target:n}),x(`arcWelder`,{dur:.17,vol:.44,rate:.85+Math.random()*.35,filterType:`bandpass`,f0:3400,f1:1500,q:1.3,drive:!0,target:n})},playPrismFire(e=null){if(!t)return;let n=b({worldPos:e,pan:0,dryMul:1,wetMul:.78,holdSec:.55}).input;S(`sine`,{f0:165,f1:30,dur:.19,vol:.44,attack:.001,drive:!0,target:n}),x(`brown`,{dur:.26,vol:.4,filterType:`lowpass`,f0:950,f1:120,q:1.2,drive:!0,target:n}),x(`metalClang`,{dur:.24,vol:.32,rate:1.55,pan:-.34,wetMul:.82,filterType:`bandpass`,f0:2600,f1:950,q:1.2,loop:!1,randomOffset:!1}),x(`metalClang`,{when:.014,dur:.24,vol:.3,rate:1.88,pan:.34,wetMul:.82,filterType:`bandpass`,f0:2900,f1:1050,q:1.2,loop:!1,randomOffset:!1}),x(`arcWelder`,{dur:.12,vol:.22,filterType:`highpass`,f0:2600,f1:1200,q:1,target:n})},playPrismBounce(e=null){if(!t)return;let n=(Math.random()-.5)*.82,r=1.9+Math.random()*1.15,i=b({worldPos:e,pan:n,dryMul:.9,wetMul:.94,refDistance:10,holdSec:.55}).input;x(`metalClang`,{dur:.34,vol:.34,rate:r,rateEnd:r*.86,filterType:`bandpass`,f0:3200,f1:1400,q:1.6,loop:!1,randomOffset:!1,target:i})},playOrbFire(e=null){if(!t)return;let n=b({worldPos:e,pan:0,dryMul:1,wetMul:.85,holdSec:.85}).input;x(`brown`,{dur:.22,vol:.32,filterType:`bandpass`,f0:140,f1:880,q:3,attack:.16,target:n}),S(`sine`,{when:.14,f0:120,f1:24,dur:.55,vol:.44,drive:!0,target:n}),S(`sawtooth`,{when:.14,f0:76,f1:26,dur:.48,vol:.24,pan:-.28,lpHz:420,drive:!0,wetMul:.78}),S(`sawtooth`,{when:.14,f0:79.5,f1:27.5,dur:.48,vol:.24,pan:.28,lpHz:420,drive:!0,wetMul:.78}),x(`arcWelder`,{when:.15,dur:.26,vol:.24,filterType:`bandpass`,f0:2100,f1:420,q:1.8,target:n})},playOrbImpact(e=null){if(!t)return;let n=b({worldPos:e,pan:0,dryMul:1,wetMul:1,refDistance:16,maxDistance:170,holdSec:1.65}).input;x(`brown`,{dur:.08,vol:.32,filterType:`bandpass`,f0:160,f1:920,q:2.5,attack:.055,target:n}),S(`sine`,{when:.075,f0:138,f1:19,dur:.92,vol:.54,attack:.002,drive:!0,target:n}),x(`brown`,{when:.075,dur:1.15,vol:.52,filterType:`lowpass`,f0:680,f1:55,q:1.2,drive:!0,target:n}),x(`arcWelder`,{when:.08,dur:.45,vol:.36,filterType:`bandpass`,f0:2800,f1:680,q:1.1,drive:!0,target:n}),x(`rockGravel`,{when:.12,dur:1.15,vol:.32,rate:.82,filterType:`lowpass`,f0:2600,f1:520,q:.9,loop:!1,randomOffset:!1,target:n})},playMorphStart(e=.28){if(!t)return;x(`metalClang`,{dur:.09,vol:.32,rate:1.15,filterType:`bandpass`,f0:1400,f1:520,q:1.6,loop:!1,randomOffset:!1,wetMul:.55});let n=e>.5?12:8,r=Math.min(.82,e*.72);for(let e=0;e<n;e++){let t=.018+e/n*r*(.74+Math.random()*.42),i=1.55+Math.random()*2.15,a=(Math.random()-.5)*.92;x(`metalClang`,{when:t,dur:.055+Math.random()*.03,vol:.22,rate:i,pan:a,filterType:`bandpass`,f0:2200+Math.random()*1400,f1:950,q:1.8,loop:!1,randomOffset:!1,wetMul:.52})}x(`arcWelder`,{when:.025,dur:r,vol:.2,filterType:`bandpass`,f0:2200,f1:3800,q:2,wetMul:.48})},playMorphLock(){t&&(S(`sine`,{f0:165,f1:34,dur:.11,vol:.38,attack:.001,drive:!0,wetMul:.58}),x(`metalClang`,{dur:.24,vol:.42,rate:.88,filterType:`lowpass`,f0:2800,f1:680,q:1.2,loop:!1,randomOffset:!1,attack:.001,wetMul:.62}),x(`white`,{dur:.03,vol:.26,filterType:`bandpass`,f0:2200,f1:750,q:2.2,attack:.001,wetMul:.45}))},playHit(e=!1,n=null){if(!t)return;if(e){this.playOrbImpact(n);return}let r=b({worldPos:n,dryMul:1,wetMul:.65,refDistance:10,holdSec:.32}).input;S(`sine`,{f0:210,f1:48,dur:.1,vol:.3,drive:!0,target:r}),x(`metalClang`,{dur:.12,vol:.26,rate:1.4+Math.random()*.4,filterType:`bandpass`,f0:1950,f1:620,q:1.5,loop:!1,randomOffset:!1,target:r})},playKill(e=!1,n=null){if(!t)return;let r=b({worldPos:n,dryMul:1,wetMul:.96,refDistance:14,maxDistance:165,holdSec:1.45}).input;S(`sine`,{f0:132,f1:19,dur:.92,vol:.52,attack:.002,drive:!0,target:r}),x(`brown`,{dur:1.05,vol:.48,filterType:`lowpass`,f0:e?1150:950,f1:64,q:1.2,drive:!0,target:r}),e?(x(`rockGravel`,{dur:.65,vol:.34,rate:.68,filterType:`bandpass`,f0:1200,f1:280,q:1.6,loop:!1,randomOffset:!1,drive:!0,target:r}),S(`sawtooth`,{f0:155,f1:26,dur:.68,vol:.24,fmFreq:32,fmDepth:140,lpHz:900,drive:!0,target:r})):(x(`metalClang`,{dur:.72,vol:.36,rate:.62,filterType:`lowpass`,f0:2400,f1:380,q:1.1,loop:!1,randomOffset:!1,target:r}),x(`arcWelder`,{dur:.54,vol:.34,filterType:`bandpass`,f0:2600,f1:720,q:1.3,drive:!0,target:r}))},playBossPhase(e=2,n=null){if(!t)return;let r=e>=3?52:66,i=b({worldPos:n,dryMul:1,wetMul:1,refDistance:22,maxDistance:190,holdSec:1.85}).input;S(`sawtooth`,{f0:r,f1:r*.42,dur:1.45,vol:.38,fmFreq:21,fmDepth:52,lpHz:850,drive:!0,target:i}),S(`sawtooth`,{f0:r*1.028,f1:r*.43,dur:1.45,vol:.34,lpHz:780,drive:!0,target:i}),x(`metalClang`,{dur:1.25,vol:.32,rate:.34,rateEnd:.22,filterType:`bandpass`,f0:520,f1:180,q:2.2,loop:!1,randomOffset:!1,drive:!0,target:i}),x(`brown`,{dur:1.4,vol:.46,filterType:`lowpass`,f0:520,f1:55,q:1.4,target:i}),x(`rockGravel`,{when:.15,dur:1.35,vol:.3,rate:.72,filterType:`lowpass`,f0:1800,f1:420,q:1,loop:!1,randomOffset:!1,target:i})},playEnemyFire(e=!1,n=null){if(!t)return;let r=b({worldPos:n,dryMul:.96,wetMul:.8,refDistance:11,maxDistance:130,holdSec:.52}).input;e?(S(`sawtooth`,{f0:210,f1:52,dur:.32,vol:.26,fmFreq:38,fmDepth:195,lpHz:1200,drive:!0,target:r}),x(`brown`,{dur:.28,vol:.28,filterType:`bandpass`,f0:920,f1:210,q:2.8,target:r})):(S(`sawtooth`,{f0:340,f1:66,dur:.26,vol:.24,fmFreq:140,fmDepth:210,lpHz:1850,drive:!0,target:r}),x(`arcWelder`,{dur:.18,vol:.24,filterType:`bandpass`,f0:2400,f1:680,q:1.6,drive:!0,target:r}))},playWarpPortal(){t&&(x(`brown`,{dur:.78,vol:.38,filterType:`bandpass`,f0:160,f1:1400,q:2.6,attack:.22,wetMul:.95}),S(`sine`,{f0:110,f1:380,dur:.76,vol:.26,pan:-.32,drive:!0,wetMul:.95}),x(`metalClang`,{when:.08,dur:.72,vol:.22,rate:.58,rateEnd:1.25,pan:.32,filterType:`bandpass`,f0:950,f1:2600,q:1.8,loop:!1,randomOffset:!1,wetMul:.95}))},playPickup(){t&&(x(`metalClang`,{dur:.22,vol:.2,rate:1.45,pan:-.22,filterType:`bandpass`,f0:1800,f1:2600,q:1.6,loop:!1,randomOffset:!1,wetMul:.65}),S(`sine`,{f0:293.66,f1:587.33,dur:.28,vol:.18,pan:-.18,wetMul:.68}),S(`triangle`,{when:.06,f0:440,f1:880,dur:.32,vol:.14,pan:.18,lpHz:2200,wetMul:.72}))},playHullThud(e=1){if(!t)return;let n=Math.min(1.2,Math.max(.28,e)),r=b({dryMul:1,wetMul:.78,holdSec:.52}).input;S(`sine`,{f0:118,f1:24,dur:.22,vol:.44*n,attack:.001,drive:!0,target:r}),x(`metalClang`,{dur:.34,vol:.34*n,rate:.56+Math.random()*.18,filterType:`lowpass`,f0:1450,f1:260,q:1.2,loop:!1,randomOffset:!1,target:r}),x(`brown`,{dur:.18,vol:.32*n,filterType:`lowpass`,f0:420,f1:85,q:1.2,target:r})},playFlare(e=null){if(!t)return;let n=b({worldPos:e,dryMul:.94,wetMul:.8,holdSec:.45}).input;x(`metalClang`,{dur:.06,vol:.22,rate:2.2,filterType:`highpass`,f0:1600,f1:900,q:1.2,loop:!1,randomOffset:!1,target:n}),x(`pink`,{when:.02,dur:.34,vol:.26,filterType:`bandpass`,f0:2800,f1:950,q:1.7,target:n})},playHeartbeat(e=!1,n=1){t&&S(`sine`,{f0:e?58:74,f1:e?21:24,dur:e?.22:.28,vol:(e?.18:.26)*n,drive:!0,wetMul:.55})},playCartClick(){if(!t)return;let e=b({dryMul:.94,wetMul:.82,holdSec:.28}).input;x(`metalClang`,{dur:.09,vol:.26,rate:1.15+Math.random()*.2,filterType:`bandpass`,f0:1450,f1:540,q:1.8,loop:!1,randomOffset:!1,target:e})},playCascade(e=!1){if(!t)return;let n=b({dryMul:1,wetMul:1,holdSec:2}).input;e?(S(`sine`,{f0:320,f1:24,dur:1.35,vol:.42,drive:!0,target:n}),x(`brown`,{dur:1.25,vol:.4,filterType:`lowpass`,f0:1400,f1:65,q:1.4,target:n}),x(`metalClang`,{dur:1.1,vol:.28,rate:.44,rateEnd:.22,filterType:`lowpass`,f0:1600,f1:220,q:1.2,loop:!1,randomOffset:!1,target:n})):(S(`sawtooth`,{f0:72,f1:380,dur:1.65,vol:.36,fmFreq:48,fmDepth:140,lpHz:2200,drive:!0,target:n}),x(`arcWelder`,{dur:1.6,vol:.46,filterType:`bandpass`,f0:1600,f1:4800,q:1.5,drive:!0,target:n}),x(`rockGravel`,{when:.2,dur:1.35,vol:.32,rate:.78,filterType:`lowpass`,f0:2200,f1:480,q:1,loop:!1,randomOffset:!1,target:n}))},playFootstep(){if(!t)return;let e=b({dryMul:.9,wetMul:.78,holdSec:.26}).input;S(`sine`,{f0:96,f1:30,dur:.09,vol:.16,target:e}),x(`rockGravel`,{dur:.065,vol:.16,rate:1.35+Math.random()*.25,filterType:`lowpass`,f0:1100,f1:340,q:1.1,loop:!1,randomOffset:!0,target:e})},close(){try{p?.dispose()}catch{}try{f?.dispose()}catch{}try{d?.dispose()}catch{}try{u?.dispose()}catch{}try{l?.dispose()}catch{}try{t?.close()}catch{}p=null,f=null,d=null,u=null,l=null,t=null,n=null,r=null,i=null,a=null,o=null,s=null,c=null}}}function Rr(e,t,n,r,i,a){let o=Math.abs(e)-r,s=Math.abs(t)-i,c=Math.abs(n)-a;return Math.hypot(Math.max(o,0),Math.max(s,0),Math.max(c,0))+Math.min(Math.max(o,Math.max(s,c)),0)}function zr(e,t,n,r,i,a){let o,s,c;r===`x`?(o=Math.abs(t),s=Math.abs(n),c=Math.abs(e)-a):r===`y`?(o=Math.abs(e),s=Math.abs(n),c=Math.abs(t)-a):(o=Math.abs(e),s=Math.abs(t),c=Math.abs(n)-a);let l=Math.max(o,Math.max(s,(o+s)*.70710678))-i;return Math.hypot(Math.max(l,0),Math.max(c,0))+Math.min(Math.max(l,c),0)}function Br(e){return{type:(e||{type:`none`}).type||`none`,turnCount:0,sectorPhase:0,unlockedBay5:!1,lastCornerIdx:-1,inVault:!1,portalCooldown:0,parity:0,enteredKlein:!1,portalRevealed:!1,invertedUnlocked:!1,horizonBend:0,loopCount:0,hintActive:!1,hintText:``,seamFlash:0,seamCrossCount:0}}function Vr(e,t,n=null){let r=e&&e.anomaly;if(!r||r.type===`none`)return-1e9;let i=t[0],a=t[1],o=t[2],s=1e9;if(r.type===`five_corner`){if(r.closingTunnel){let e=r.closingTunnel,t=zr(i-e.pos[0],a-e.pos[1],o-e.pos[2],e.axis,e.radius,e.halfLen);t<s&&(s=t)}if((!n||n.unlockedBay5||n.sectorPhase===4)&&r.bay5Room){let e=r.bay5Room,t=Rr(i-e.pos[0],a-e.pos[1],o-e.pos[2],e.half[0],e.half[1],e.half[2]);if(t<s&&(s=t),r.bay5Tunnel){let e=r.bay5Tunnel,t=zr(i-e.pos[0],a-e.pos[1],o-e.pos[2],e.axis,e.radius,e.halfLen);t<s&&(s=t)}}return-s}if(r.type===`monolith_portal`){if(r.vaultPos&&r.vaultHalf){let e=Rr(i-r.vaultPos[0],a-r.vaultPos[1],o-r.vaultPos[2],r.vaultHalf[0],r.vaultHalf[1],r.vaultHalf[2]);e<s&&(s=e)}return-s}if(r.type===`klein_corridor`){if(r.corridorPos&&r.corridorHalfLen){let e=zr(i-r.corridorPos[0],a-r.corridorPos[1],o-r.corridorPos[2],`z`,r.corridorRadius||6.2,r.corridorHalfLen+14);e<s&&(s=e)}return-s}if(r.type===`escher_cube`){if(r.center&&r.half){let e=Rr(i-r.center[0],a-r.center[1],o-r.center[2],r.half[0],r.half[1],r.half[2]);e<s&&(s=e)}return-s}return-1e9}function Hr(e,t){let n=e&&e.anomaly;if(!n||n.type!==`monolith_portal`||!n.doorPos)return 1e9;let r=e=>{let r=t[0]-e[0],i=t[1]-e[1],a=t[2]-e[2],o=n.doorHalf?n.doorHalf[0]:4.2,s=n.doorHalf?n.doorHalf[1]:5.4,c=n.doorHalfThick||1.05,l=1.25,u=Rr(r+(o+l),i,a,l,s+l,c),d=Rr(r-(o+l),i,a,l,s+l,c),f=Rr(r,i-(s+l),a,o+l*2,l,c);return Math.min(u,Math.min(d,f))},i=r(n.doorPos);return n.returnDoorPos&&(i=Math.min(i,r(n.returnDoorPos))),i}function Ur(e,t,n=null,r=null){let i=-1e9;if(typeof r==`function`)i=r(e,t);else{let n=t[0],r=t[1],a=t[2],o=1e9;for(let t=0;t<e.rooms.length;t++){let i=e.rooms[t],s=Rr(n-i.pos[0],r-i.pos[1],a-i.pos[2],i.half[0],i.half[1],i.half[2]);s<o&&(o=s)}for(let t=0;t<e.tunnels.length;t++){let i=e.tunnels[t],s=zr(n-i.pos[0],r-i.pos[1],a-i.pos[2],i.axis,i.radius,i.halfLen);s<o&&(o=s)}i=-o}let a=Vr(e,t,n),o=Math.max(i,a),s=Hr(e,t);return s<o&&(o=s),o}function Wr(e,t,n=null,r=null){let i=.08,a=Ur(e,[t[0]+i,t[1],t[2]],n,r)-Ur(e,[t[0]-i,t[1],t[2]],n,r),o=Ur(e,[t[0],t[1]+i,t[2]],n,r)-Ur(e,[t[0],t[1]-i,t[2]],n,r),s=Ur(e,[t[0],t[1],t[2]+i],n,r)-Ur(e,[t[0],t[1],t[2]-i],n,r),c=Math.hypot(a,o,s)||1;return[a/c,o/c,s/c]}function Gr(e,t,n,r,i=1.45,a=null,o=null){let s=[t[0]+n[0]*r,t[1]+n[1]*r,t[2]+n[2]*r],c=Ur(e,s,a,o);if(c>=i)return{pos:s,vel:n,hitWall:!1,impactSpeed:0};let l=Wr(e,s,a,o),u=i-c,d=[s[0]+l[0]*(u+.02),s[1]+l[1]*(u+.02),s[2]+l[2]*(u+.02)],f=n[0]*l[0]+n[1]*l[1]+n[2]*l[2],p=n,m=0;return f<0&&(m=Math.abs(f),p=[n[0]-l[0]*f*1.35,n[1]-l[1]*f*1.35,n[2]-l[2]*f*1.35]),{pos:d,vel:p,hitWall:!0,impactSpeed:m}}function Kr(e,t,n){if(!e||e.type!==`five_corner`||!Array.isArray(e.corners)||e.corners.length!==4)return{seamCrossed:!1,intensity:0};let r=-1,i=13.5;for(let t=0;t<4;t++){let a=e.corners[t].pos,o=Math.hypot(n[0]-a[0],n[1]-a[1],n[2]-a[2]);o<i&&(i=o,r=t)}if(r===-1)return{seamCrossed:!1,intensity:0};if(t.lastCornerIdx===-1)return t.lastCornerIdx=r,{seamCrossed:!1,intensity:0};if(r===t.lastCornerIdx)return{seamCrossed:!1,intensity:0};let a=(r-t.lastCornerIdx+4)%4;if(t.lastCornerIdx=r,a!==1&&a!==3)return{seamCrossed:!1,intensity:0};let o=a===1?1:-1;t.turnCount+=o,t.sectorPhase=((t.sectorPhase+o)%5+5)%5,t.loopCount=Math.floor(Math.abs(t.turnCount)/4);let s=.65;return t.sectorPhase===4&&!t.unlockedBay5&&(t.unlockedBay5=!0,s=1),t.loopCount>=2&&!t.unlockedBay5?(t.hintActive=!0,t.hintText=`ANOMALY HINT // MAKE 4 CONTINUOUS TURNS AROUND THE RING TO BREACH BAY 05`):t.unlockedBay5&&(t.hintActive=!1,t.hintText=`BAY 05 BREACH OPEN // SHATTER FLOOR 2 SEAL`),t.seamFlash=1,t.seamCrossCount++,{seamCrossed:!0,intensity:s}}function qr(e,t,n,r,i=[],a=.016){if(!e||e.type!==`monolith_portal`||!e.doorPos)return{pos:r,seamCrossed:!1,intensity:0};if(t.portalCooldown>0)return t.portalCooldown=Math.max(0,t.portalCooldown-a),{pos:r,seamCrossed:!1,intensity:0};let o=e.doorHalf?e.doorHalf[0]:4.2,s=e.doorHalf?e.doorHalf[1]:5.4,c=e.portalOffset||[5e3,0,0],l=(e,t)=>{let i=(n[2]-e[2])*t,a=(r[2]-e[2])*t;if(i>0&&a<=0){let t=i/Math.max(1e-6,i-a),c=n[0]+(r[0]-n[0])*t,l=n[1]+(r[1]-n[1])*t;if(Math.abs(c-e[0])<=o&&Math.abs(l-e[1])<=s)return!0}return!1};if(!t.inVault){if(l(e.doorPos,1)){let n=[r[0]+c[0],r[1]+c[1],r[2]+c[2]+(e.returnDoorPos[2]-e.doorPos[2])-.6],a=n[2]-r[2];for(let e=0;e<i.length;e++){let t=i[e];t&&t.pos&&(t.pos=[t.pos[0]+c[0],t.pos[1]+c[1],t.pos[2]+a])}return t.inVault=!0,t.portalCooldown=.25,t.seamFlash=1,t.seamCrossCount++,t.hintText=`OSSUARY VAULT INTERIOR // SHATTER SEAL & EXIT THROUGH MONOLITH`,{pos:n,seamCrossed:!0,intensity:1}}}else if(e.returnDoorPos&&l(e.returnDoorPos,-1)){let n=[r[0]-c[0],r[1]-c[1],e.doorPos[2]+.8],a=n[2]-r[2];for(let e=0;e<i.length;e++){let t=i[e];t&&t.pos&&(t.pos=[t.pos[0]-c[0],t.pos[1]-c[1],t.pos[2]+a])}return t.inVault=!1,t.portalCooldown=.25,t.loopCount++,t.seamFlash=1,t.seamCrossCount++,t.loopCount>=2&&(t.hintActive=!0,t.hintText=`ANOMALY HINT // FLY THROUGH THE FRONT FACE OF THE MONOLITH`),{pos:n,seamCrossed:!0,intensity:.9}}return{pos:r,seamCrossed:!1,intensity:0}}function Jr(e,t,n,r,i=[],a=!0){if(!e||e.type!==`klein_corridor`)return{pos:n,seamCrossed:!1,intensity:0,portalReady:!a};let[o,s]=e.centerXY,c=e.zStart,l=e.zEnd,u=e.length||96,d=(e.corridorRadius||6.2)+2.5,f=Math.hypot(n[0]-o,n[1]-s)<=d;f&&n[2]<c-4&&n[2]>l+4&&(t.enteredKlein=!0);let p=!!(r&&r.up&&r.up[1]<-.75);t.parity===1&&p&&(t.invertedUnlocked=!0),t.loopCount>=2&&!t.invertedUnlocked?(t.hintActive=!0,t.hintText=`ANOMALY HINT // ROLL 180° INVERTED [Q/E] IN THE KLEIN CORRIDOR TO ALIGN PORTAL`):t.parity===1&&!t.invertedUnlocked?t.hintText=`KLEIN PARITY INVERTED // ROLL 180° [Q/E] TO LOCK FLOOR 4 PORTAL`:t.invertedUnlocked&&(t.hintActive=!1,t.hintText=`KLEIN ORIENTATION MATCHED // WARP PORTAL MATERIALIZED`),t.portalRevealed=t.parity===1&&(t.invertedUnlocked||t.loopCount>=3);let m=!a&&t.portalRevealed,h=n,g=!1,_=0;if(f&&n[2]<l&&!m){h=[n[0],n[1],n[2]+u],t.parity^=1,t.loopCount++,t.seamFlash=1,t.seamCrossCount++,g=!0,_=.95;for(let e=0;e<i.length;e++){let t=i[e];if(t&&t.pos&&Math.hypot(t.pos[0]-o,t.pos[1]-s)<=d+4&&t.pos[2]<=c+8&&t.pos[2]>=l-8){let e=t.pos[0]-o,n=t.pos[1]-s,r=t.pos[2]+u;r>c&&(r-=u),t.pos=[o-e,s-n,r],t.vel&&=[-t.vel[0],-t.vel[1],t.vel[2]]}}}return{pos:h,seamCrossed:g,intensity:_,portalReady:m}}function Yr(e,t=1,n=!0,r=.016){let i=0;n&&(i=t>=3?.0016:t===2?8e-4:0);let a=n?2.2:6;return e.horizonBend+=(i-e.horizonBend)*Math.min(1,r*a),!n&&Math.abs(e.horizonBend)<1e-5&&(e.horizonBend=0),e.horizonBend}function Xr({maze:e,anomalyState:t,prevPos:n,pos:r,basis:i,bolts:a=[],sealAlive:o=!0,bossPhase:s=1,bossAlive:c=!0,dt:l=.016}){if(!e||!e.anomaly||!t||e.anomaly.type===`none`)return{pos:r,seamCrossed:!1,intensity:0,portalReady:!o,horizonBend:0};t.seamFlash>0&&(t.seamFlash=Math.max(0,t.seamFlash-l/.35));let u=e.anomaly;if(u.type===`five_corner`){let e=Kr(u,t,r);return{pos:r,seamCrossed:e.seamCrossed,intensity:e.intensity,portalReady:!o,horizonBend:0}}if(u.type===`monolith_portal`){let e=qr(u,t,n,r,a,l);return{pos:e.pos,seamCrossed:e.seamCrossed,intensity:e.intensity,portalReady:!o,horizonBend:0}}if(u.type===`klein_corridor`){let e=Jr(u,t,r,i,a,o);return{pos:e.pos,seamCrossed:e.seamCrossed,intensity:e.intensity,portalReady:e.portalReady,horizonBend:0}}if(u.type===`escher_cube`){let e=Yr(t,s,c,l);return{pos:r,seamCrossed:!1,intensity:0,portalReady:!c,horizonBend:e}}return{pos:r,seamCrossed:!1,intensity:0,portalReady:!o,horizonBend:0}}var Zr=1/1.61803398875,Qr=.3819660112501453,$r=Object.freeze({MACRO_DIST:45,MESO_DIST:14,MICRO_FADE_START:18,MICRO_FADE_FULL:11}),ei=Object.freeze({0:Object.freeze([`buttress`,`cable_tray`,`anchor_plate`,`duct_trunk`]),1:Object.freeze([`pipe_manifold`,`louver_fan`,`breaker_cabinet`,`drain_grate`,`service_ladder`]),2:Object.freeze([`rivet_cluster`,`valve_wheel`,`pipe_clamp`,`pressure_gauge`,`stencil_plaque`,`floodlight_cage`,`tie_ring`,`mineral_crystal`])}),ti=Object.freeze([{top:`SECTOR S-4`,sub:`GROOM LAKE // LVL 01`,accent:`#d8a632`,bg:`#262b24`},{top:`BLAST ZONE`,sub:`STAND CLEAR OF DOORS`,accent:`#e08b22`,bg:`#2c221b`},{top:`HIGH VOLTAGE`,sub:`480V 3-PHASE BUS`,accent:`#e8b62c`,bg:`#242528`},{top:`AIRLOCK 04`,sub:`SEAL PRESSURE 14.7 PSI`,accent:`#58b8c8`,bg:`#1e272b`},{top:`BAY 01`,sub:`HANGAR APRON NORTH`,accent:`#d6a434`,bg:`#252a25`},{top:`BAY 02`,sub:`ORDNANCE TRANSFER`,accent:`#d6a434`,bg:`#252a25`},{top:`BAY 03`,sub:`EXCAVATION SHAFT C`,accent:`#d88c28`,bg:`#28231e`},{top:`BAY 04`,sub:`SEISMIC SHORING RING`,accent:`#d88c28`,bg:`#28231e`},{top:`BAY 05`,sub:`BREACH SEAL ACCESS`,accent:`#44d0e0`,bg:`#1c2429`}]);function ni(e){let t=e^0x9e3779b9;return t=Math.imul(t^t>>>16,0x85ebca6b),t=Math.imul(t^t>>>13,0xc2b2ae35),(t^t>>>16)>>>0}function ri(e,t=0,n=0){let r=ni((e|0)^Math.imul(t|0,668265261));return r=ni(r^Math.imul(n|0,374761393)),r}function ii(e){return(e>>>0)/4294967296}function ai(e){let t=String(e||`cheyenne`),n=0x811c9dc5;for(let e=0;e<t.length;e++)n^=t.charCodeAt(e),n=Math.imul(n,16777619);return n>>>0}function oi(e,t,n){if(Math.abs(t-e)<1e-8)return+(n>=t);let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function si(e,t,n){return e<t?t:e>n?n:e}function ci(e,t,n,r,i){let a=ii(ri(t,71,e+1)),o=n===`basalt`||n===`stratum2`,s=n===`hybrid`,c=r/Math.max(.01,i);if(e===0){if(c>1.75&&a<.55)return a<.28?`cable_tray`:`duct_trunk`;if(c<.65&&a<.55)return`buttress`;let e=ei[0];return e[Math.floor(a*e.length)%e.length]}if(e===1){if(c<.58&&a<.45)return`service_ladder`;if(c>1.65&&a<.42)return a<.22?`pipe_manifold`:`drain_grate`;let e=ei[1];return e[Math.floor(a*e.length)%e.length]}if(o){if(a<.34)return`mineral_crystal`;let e=[`stencil_plaque`,`floodlight_cage`,`rivet_cluster`,`tie_ring`,`valve_wheel`,`pipe_clamp`,`pressure_gauge`];return e[Math.floor((a-.34)/.66*e.length)%e.length]}if(s&&a<.16)return`mineral_crystal`;let l=[`rivet_cluster`,`valve_wheel`,`pipe_clamp`,`pressure_gauge`,`stencil_plaque`,`floodlight_cage`,`tie_ring`];return l[Math.floor(a*l.length)%l.length]}function li(e,t=2,n=1986,r=`cheyenne`){let i=Number(e?.u0??0),a=Number(e?.u1??4),o=Number(e?.v0??0),s=Number(e?.v1??3),c=Math.min(i,a),l=Math.max(i,a),u=Math.min(o,s),d=Math.max(o,s),f=si(Math.floor(Number(t)||0),0,3),p=ri(Number(n)|0,ai(r),1337),m=[];function h(e,t,n,i,a,o,s){let c=t-e,l=i-n;if(a>=f){let u=f===0?0:Math.min(2,o),d=ci(u,s,r,c,l);m.push({u0:e,u1:t,v0:n,v1:i,width:c,height:l,depth:a,tier:u,kind:d,seed:s>>>0});return}let u=ii(ri(s,a+1,11)),d=ii(ri(s,a+1,23)),p=ii(ri(s,a+1,37)),g=c/Math.max(1e-5,l),_;_=g>1.28?!0:g<.78125?!1:u<.5;let v=(p-.5)*.09,y=d<.5,b=si((y?Qr:Zr)+v,.31,.69),x=ri(s,a*3+1,101),S=ri(s,a*3+2,211),C=o+ +!!y,w=o+ +!y;if(_){let r=e+c*b;h(e,r,n,i,a+1,C,x),h(r,t,n,i,a+1,w,S)}else{let r=n+l*b;h(e,t,n,r,a+1,C,x),h(e,t,r,i,a+1,w,S)}}return h(c,l,u,d,0,0,p),m}function ui(e,t=1){let n=Math.max(0,Number(e)||0),r=Math.max(.1,Number(t)||1),i=$r.MICRO_FADE_START*r,a=$r.MICRO_FADE_FULL*r,o=48*r,s=34*r,c=1-oi(a,i,n);return{macro:1,meso:1-oi(s,o,n),micro:c}}function di(e){return Array.isArray(e)?[e[0]||0,e[1]||0,e[2]||0]:[e?.x||0,e?.y||0,e?.z||0]}function fi(e){return typeof e==`number`?Math.max(0,e):Array.isArray(e)?Math.hypot(e[0]||0,e[1]||0,e[2]||0):e&&typeof e==`object`?Math.hypot(e.x||0,e.y||0,e.z||0):0}function pi(e,t,n){let r=n[0]-t[0],i=n[1]-t[1],a=n[2]-t[2],o=r*r+i*i+a*a;if(o<1e-8)return Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]);let s=si(((e[0]-t[0])*r+(e[1]-t[1])*i+(e[2]-t[2])*a)/o,0,1),c=t[0]+r*s,l=t[1]+i*s,u=t[2]+a*s;return Math.hypot(e[0]-c,e[1]-l,e[2]-u)}function mi(e,t,n,r=1.45,i=.75){if(!n)return!0;let a=di(e),o=fi(t),s=Math.max(0,Number(r)||0)+Math.max(0,Number(i)||0);if(Array.isArray(n.rooms)&&Array.isArray(n.edges)){for(let e=0;e<n.rooms.length;e++)if(!mi(a,o,n.rooms[e],r,i))return!1;for(let e=0;e<n.edges.length;e++)if(!mi(a,o,n.edges[e],r,i))return!1;return!0}if(Array.isArray(n.curvePts)&&n.curvePts.length>=2){let e=n.curvePts,t=1/0;for(let n=0;n<e.length-1;n++){let r=pi(a,e[n],e[n+1]);r<t&&(t=r)}return t-o>=s}if(n.pos){let e=di(n.pos);return Math.hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2])-o>=s}return!0}function hi(){let e=[],t=[],n=[],r=[],i=[],a=[],o=0,s=(a,s,c,l,u,d,f,p,m,h,g,_)=>(e.push(a,s,c),t.push(l,u,d),n.push(f,p),r.push(m[0],m[1],m[2]),i.push(h,g,_),o++);return{addBox(e,t,n,r,i,c,l,u=.52,d=.65,f=0,p=0,m=0){let h=r*.5,g=i*.5,_=c*.5,v=Math.cos(p),y=Math.sin(p),b=Math.cos(m),x=Math.sin(m),S=(e,t,n)=>{let r=t*b-n*x,i=t*x+n*b;return[e*v-r*y,e*y+r*v,i]},C=[[[0,0,1],[[-h,-g,_,0,0],[h,-g,_,1,0],[h,g,_,1,1],[-h,g,_,0,1]]],[[0,0,-1],[[h,-g,-_,0,0],[-h,-g,-_,1,0],[-h,g,-_,1,1],[h,g,-_,0,1]]],[[1,0,0],[[h,-g,_,0,0],[h,-g,-_,1,0],[h,g,-_,1,1],[h,g,_,0,1]]],[[-1,0,0],[[-h,-g,-_,0,0],[-h,-g,_,1,0],[-h,g,_,1,1],[-h,g,-_,0,1]]],[[0,1,0],[[-h,g,_,0,0],[h,g,_,1,0],[h,g,-_,1,1],[-h,g,-_,0,1]]],[[0,-1,0],[[-h,-g,-_,0,0],[h,-g,-_,1,0],[h,-g,_,1,1],[-h,-g,_,0,1]]]];for(let[r,i]of C){let[c,p,m]=S(r[0],r[1],r[2]),h=o;for(let r of i){let[i,a,o]=S(r[0],r[1],r[2]);s(e+i,t+a,n+o,c,p,m,r[3],r[4],l,u,d,f)}a.push(h,h+1,h+2,h,h+2,h+3)}},addCylinder(e,t,n,r,i,c,l,u,d,f=.45,p=.72,m=0,h=!0){let g=c*.5,_=(r,i,a)=>u===`x`?[e+a,t+r,n+i]:u===`y`?[e+r,t+a,n+i]:[e+r,t+i,n+a],v=(e,t,n)=>{let r=Math.hypot(e,t,n)||1,i=e/r,a=t/r,o=n/r;return u===`x`?[o,i,a]:u===`y`?[i,o,a]:[i,a,o]},y=(r-i)/Math.max(1e-4,c),b=o;for(let e=0;e<=l;e++){let t=e/l,n=t*Math.PI*2,a=Math.cos(n),o=Math.sin(n),c=_(a*r,o*r,-g),u=_(a*i,o*i,g),h=v(a,o,y);s(c[0],c[1],c[2],h[0],h[1],h[2],t,0,d,f,p,m),s(u[0],u[1],u[2],h[0],h[1],h[2],t,1,d,f,p,m)}for(let e=0;e<l;e++){let t=b+e*2,n=t+1,r=t+3,i=t+2;u===`y`?a.push(t,i,r,t,r,n):a.push(t,n,r,t,r,i)}if(h)for(let e of[-1,1]){let t=e<0?r:i;if(t<1e-4)continue;let n=v(0,0,e),c=_(0,0,e*g),h=s(c[0],c[1],c[2],n[0],n[1],n[2],.5,.5,d,f,p,m),y=o;for(let r=0;r<=l;r++){let i=r/l*Math.PI*2,a=Math.cos(i),o=Math.sin(i),c=_(a*t,o*t,e*g);s(c[0],c[1],c[2],n[0],n[1],n[2],.5+a*.5,.5+o*.5,d,f,p,m)}for(let t=0;t<l;t++)e>0==(u===`y`)?a.push(h,y+t+1,y+t):a.push(h,y+t,y+t+1)}},addTorusXY(e,t,n,r,i,c,l,u,d=.42,f=.68,p=0,m=Math.PI*2,h=0){let g=o;for(let a=0;a<=c;a++){let o=a/c,g=h+o*m,_=Math.cos(g),v=Math.sin(g);for(let a=0;a<=l;a++){let c=a/l,m=c*Math.PI*2,h=Math.cos(m),g=Math.sin(m),y=r+h*i,b=e+_*y,x=t+v*y,S=n+g*i,C=_*h,w=v*h;s(b,x,S,C,w,g,o,c,u,d,f,p)}}let _=l+1;for(let e=0;e<c;e++)for(let t=0;t<l;t++){let n=g+e*_+t,r=g+(e+1)*_+t,i=g+(e+1)*_+t+1,o=g+e*_+t+1;a.push(n,r,i,n,i,o)}},addCrystalSpire(e,t,n,r,i,c,l,u,d,f=3){let p=Math.hypot(r,i,c)||1,m=r/p,h=i/p,g=c/p,_=Math.abs(h)>.9?[1,0,0]:[0,1,0],v=h*_[2]-g*_[1],y=g*_[0]-m*_[2],b=m*_[1]-h*_[0],x=Math.hypot(v,y,b)||1;v/=x,y/=x,b/=x;let S=y*g-b*h,C=b*m-v*g,w=v*h-y*m,T=u*.72,E=e+m*u,D=t+h*u,O=n+g*u,k=[d[0]*.45,d[1]*.45,d[2]*.48],A=[Math.min(1,d[0]*1.25),Math.min(1,d[1]*1.25),Math.min(1,d[2]*1.25)];for(let r=0;r<6;r++){let i=r/6*Math.PI*2,c=(r+1)/6*Math.PI*2,u=(i+c)*.5,p=Math.cos(i),_=Math.sin(i),x=Math.cos(c),j=Math.sin(c),M=Math.cos(u),N=Math.sin(u),P=l*.86,F=[e+(v*p+S*_)*l,t+(y*p+C*_)*l,n+(b*p+w*_)*l],I=[e+(v*x+S*j)*l,t+(y*x+C*j)*l,n+(b*x+w*j)*l],L=[e+m*T+(v*x+S*j)*P,t+h*T+(y*x+C*j)*P,n+g*T+(b*x+w*j)*P],R=[e+m*T+(v*p+S*_)*P,t+h*T+(y*p+C*_)*P,n+g*T+(b*p+w*_)*P],z=v*M+S*N,B=y*M+C*N,V=b*M+w*N,H=o;s(F[0],F[1],F[2],z,B,V,0,0,k,.22,.15,f*.45),s(I[0],I[1],I[2],z,B,V,1,0,k,.22,.15,f*.45),s(L[0],L[1],L[2],z,B,V,1,.72,d,.16,.18,f),s(R[0],R[1],R[2],z,B,V,0,.72,d,.16,.18,f),a.push(H,H+1,H+2,H,H+2,H+3);let U=z*.78+m*.62,W=B*.78+h*.62,G=V*.78+g*.62,ee=Math.hypot(U,W,G)||1,te=o;s(R[0],R[1],R[2],U/ee,W/ee,G/ee,0,.72,d,.12,.2,f),s(L[0],L[1],L[2],U/ee,W/ee,G/ee,1,.72,d,.12,.2,f),s(E,D,O,U/ee,W/ee,G/ee,.5,1,A,.1,.22,f),a.push(te,te+1,te+2)}},toGeometry(){let o=new ne;return o.setAttribute(`position`,new G(new Float32Array(e),3)),o.setAttribute(`normal`,new G(new Float32Array(t),3)),o.setAttribute(`uv`,new G(new Float32Array(n),2)),o.setAttribute(`aMatColor`,new G(new Float32Array(r),3)),o.setAttribute(`aMatProps`,new G(new Float32Array(i),3)),o.setIndex(new G(new Uint32Array(a),1)),o.computeBoundingSphere(),o}}}var $={gunmetal:[.24,.27,.31],darkIron:[.16,.18,.2],olive:[.24,.31,.22],rust:[.34,.21,.14],steelLight:[.46,.5,.54],concrete:[.39,.38,.35],hazardYel:[.8,.58,.14],cableBlk:[.08,.085,.095],copper:[.64,.38,.24],brass:[.74,.6,.28],valveRed:[.74,.16,.12],dialFace:[.88,.85,.76],warmGlow:[1,.78,.42],coolGlow:[.74,.92,1],ledGreen:[.2,.98,.46],ledAmber:[1,.66,.16],basalt:[.18,.17,.19],crystalCyan:[.24,.86,.98],crystalAmber:[1,.64,.22]};function gi(){let e={};{let t=hi();t.addBox(0,0,.04,.82,.94,.08,$.darkIron,.62,.65,0),t.addBox(0,0,.19,.18,.88,.3,$.olive,.54,.58,0),t.addBox(0,.04,.32,.38,.84,.07,$.gunmetal,.42,.74,0),t.addBox(0,-.38,.22,.54,.16,.34,$.hazardYel,.6,.2,4),t.addBox(0,.38,.2,.48,.14,.28,$.rust,.68,.45,0);for(let e of[-.28,.28])for(let n of[-.3,0,.3])t.addCylinder(e,n,.095,.032,.032,.04,6,`z`,$.steelLight,.34,.82,0);e.buttress=t.toGeometry()}{let t=hi();t.addBox(0,.34,.12,.96,.07,.22,$.gunmetal,.46,.74,0),t.addBox(0,-.34,.12,.96,.07,.22,$.gunmetal,.46,.74,0);for(let e=-3;e<=3;e++)t.addBox(e*.135,0,.06,.04,.66,.04,$.darkIron,.55,.7,0);t.addCylinder(0,.16,.15,.068,.068,.98,8,`x`,$.cableBlk,.52,.18,0),t.addCylinder(0,0,.16,.078,.078,.98,8,`x`,$.cableBlk,.48,.2,0),t.addCylinder(0,-.17,.14,.056,.056,.98,8,`x`,$.rust,.58,.48,0);for(let e of[-.36,.36])t.addBox(e,0,.19,.06,.74,.05,$.steelLight,.38,.8,0);e.cable_tray=t.toGeometry()}{let t=hi();t.addBox(0,0,.045,.88,.88,.09,$.gunmetal,.5,.72,0),t.addBox(0,0,.11,.64,.64,.06,$.olive,.58,.46,0),t.addBox(0,0,.13,.78,.1,.06,$.rust,.66,.42,0),t.addBox(0,0,.13,.1,.78,.06,$.rust,.66,.42,0),t.addCylinder(0,0,.17,.16,.13,.14,8,`z`,$.darkIron,.44,.78,0),t.addCylinder(0,0,.24,.07,.07,.07,6,`z`,$.steelLight,.3,.88,0);for(let e of[-.32,.32])for(let n of[-.32,.32])t.addCylinder(e,n,.11,.055,.055,.07,6,`z`,$.steelLight,.32,.85,0);e.anchor_plate=t.toGeometry()}{let t=hi();t.addBox(0,0,.19,.94,.64,.34,$.steelLight,.42,.76,0);for(let e of[-.42,0,.42])t.addBox(e,0,.2,.08,.72,.4,$.gunmetal,.48,.78,0);t.addBox(0,0,.37,.32,.36,.04,$.olive,.54,.52,0),t.addBox(.11,0,.39,.04,.14,.04,$.darkIron,.4,.82,0),e.duct_trunk=t.toGeometry()}{let t=hi();t.addBox(0,0,.03,.92,.84,.06,$.darkIron,.6,.62,0);let n=[-.24,0,.24],r=[$.olive,$.copper,$.gunmetal],i=[.082,.095,.072];for(let e=0;e<3;e++){t.addCylinder(0,n[e],.17,i[e],i[e],.96,10,`x`,r[e],.36,.78,0);for(let r of[-.28,.28])t.addCylinder(r,n[e],.17,i[e]*1.32,i[e]*1.32,.07,10,`x`,$.darkIron,.44,.8,0)}t.addBox(0,0,.17,.14,.68,.18,$.rust,.58,.6,0),e.pipe_manifold=t.toGeometry()}{let t=hi();t.addBox(0,0,.04,.78,.78,.04,$.warmGlow,.4,.1,1),t.addBox(0,.41,.14,.94,.12,.24,$.gunmetal,.46,.74,0),t.addBox(0,-.41,.14,.94,.12,.24,$.gunmetal,.46,.74,0),t.addBox(-.41,0,.14,.12,.74,.24,$.gunmetal,.46,.74,0),t.addBox(.41,0,.14,.12,.74,.24,$.gunmetal,.46,.74,0),t.addTorusXY(0,0,.16,.35,.04,16,6,$.darkIron,.44,.78,0);for(let e of[-.26,-.09,.09,.26])t.addBox(0,e,.255,.76,.036,.06,$.steelLight,.38,.82,0,0,.45);e.louver_fan=t.toGeometry()}{let t=hi();t.addCylinder(0,0,.14,.085,.075,.08,10,`z`,$.darkIron,.38,.82,0);for(let e=0;e<5;e++){let n=e/5*Math.PI*2,r=Math.cos(n)*.18,i=Math.sin(n)*.18;t.addBox(r,i,.14,.26,.095,.025,$.steelLight,.34,.85,0,n,.32)}e.louver_fan_rotor=t.toGeometry()}{let t=hi();t.addBox(0,0,.13,.84,.92,.26,$.olive,.5,.56,0),t.addBox(0,0,.265,.74,.8,.04,$.gunmetal,.44,.7,0),t.addBox(0,-.32,.285,.7,.11,.025,$.hazardYel,.55,.2,4),t.addBox(.28,0,.3,.06,.22,.06,$.steelLight,.32,.86,0),t.addBox(-.37,.24,.27,.05,.12,.06,$.darkIron,.48,.78,0),t.addBox(-.37,-.24,.27,.05,.12,.06,$.darkIron,.48,.78,0),t.addCylinder(-.18,.48,.12,.045,.045,.14,8,`y`,$.darkIron,.44,.8,0),t.addCylinder(.18,.48,.12,.045,.045,.14,8,`y`,$.darkIron,.44,.8,0),t.addCylinder(-.18,.26,.295,.042,.042,.035,8,`z`,$.ledGreen,.15,.1,2),t.addCylinder(-.04,.26,.295,.042,.042,.035,8,`z`,$.ledAmber,.15,.1,2.2),t.addBox(.14,.24,.29,.2,.12,.02,$.dialFace,.25,.12,.85),e.breaker_cabinet=t.toGeometry()}{let t=hi();t.addBox(0,0,.02,.86,.84,.03,[.05,.055,.06],.9,.1,0),t.addBox(0,.41,.06,.94,.1,.11,$.darkIron,.56,.74,0),t.addBox(0,-.41,.06,.94,.1,.11,$.darkIron,.56,.74,0),t.addBox(-.42,0,.06,.1,.74,.11,$.darkIron,.56,.74,0),t.addBox(.42,0,.06,.1,.74,.11,$.darkIron,.56,.74,0);for(let e=-3;e<=3;e++)t.addBox(e*.11,0,.075,.045,.74,.08,$.rust,.64,.62,0);t.addBox(0,0,.085,.78,.05,.05,$.gunmetal,.5,.72,0),e.drain_grate=t.toGeometry()}{let t=hi();t.addCylinder(-.28,0,.18,.036,.036,.96,8,`y`,$.hazardYel,.52,.42,0),t.addCylinder(.28,0,.18,.036,.036,.96,8,`y`,$.hazardYel,.52,.42,0);for(let e=0;e<5;e++){let n=-.38+e*.19;t.addCylinder(0,n,.18,.025,.025,.56,8,`x`,$.steelLight,.36,.82,0)}for(let e of[-.28,.28])for(let n of[-.34,.34])t.addBox(e,n,.09,.06,.08,.18,$.darkIron,.54,.74,0),t.addBox(e,n,.02,.14,.16,.04,$.gunmetal,.5,.74,0);e.service_ladder=t.toGeometry()}{let t=hi();t.addBox(0,0,.035,.9,.84,.07,$.gunmetal,.46,.74,0),t.addBox(0,0,.075,.78,.12,.04,$.rust,.62,.55,0);for(let e of[-.3,0,.3])for(let n of[-.26,0,.26])t.addCylinder(e,n,.095,.062,.052,.065,6,`z`,$.steelLight,.3,.88,0);e.rivet_cluster=t.toGeometry()}{let t=hi();t.addCylinder(0,0,.05,.22,.2,.1,10,`z`,$.darkIron,.5,.76,0),t.addCylinder(0,0,.18,.068,.062,.22,10,`z`,$.brass,.32,.86,0),t.addTorusXY(0,0,.3,.34,.052,18,8,$.valveRed,.42,.46,0);for(let e=0;e<5;e++){let n=e/5*Math.PI*2;t.addBox(Math.cos(n)*.17,Math.sin(n)*.17,.3,.32,.045,.042,$.valveRed,.44,.46,0,n,0)}t.addCylinder(0,0,.33,.075,.065,.07,6,`z`,$.steelLight,.3,.88,0),e.valve_wheel=t.toGeometry()}{let t=hi();t.addBox(0,0,.03,.92,.44,.06,$.darkIron,.56,.7,0),t.addCylinder(0,.1,.16,.085,.085,.96,10,`x`,$.copper,.34,.82,0),t.addCylinder(0,-.1,.15,.068,.068,.96,10,`x`,$.olive,.44,.62,0);for(let e of[-.26,.26])t.addBox(e,0,.16,.09,.48,.22,$.steelLight,.36,.84,0),t.addCylinder(e,.2,.28,.035,.035,.05,6,`z`,$.brass,.32,.86,0),t.addCylinder(e,-.2,.28,.035,.035,.05,6,`z`,$.brass,.32,.86,0);e.pipe_clamp=t.toGeometry()}{let t=hi();t.addBox(0,-.22,.06,.32,.28,.12,$.darkIron,.52,.74,0),t.addCylinder(0,-.06,.11,.055,.055,.24,8,`y`,$.brass,.32,.86,0),t.addCylinder(0,.14,.15,.28,.28,.16,16,`z`,$.brass,.34,.84,0),t.addTorusXY(0,.14,.23,.26,.032,16,6,$.steelLight,.28,.88,0),t.addCylinder(0,.14,.225,.23,.23,.02,16,`z`,$.dialFace,.25,.08,.9),t.addBox(.11,.22,.24,.11,.045,.015,$.valveRed,.4,.1,.85,-.65,0),t.addBox(.05,.18,.25,.2,.028,.018,$.cableBlk,.3,.2,0,.55,0),t.addCylinder(0,.14,.255,.035,.035,.03,8,`z`,$.darkIron,.35,.85,0),e.pressure_gauge=t.toGeometry()}{let t=hi();t.addBox(0,0,.04,.92,.56,.06,$.steelLight,.46,.55,0),e.stencil_plaque=t.toGeometry()}{let t=hi();t.addBox(0,0,.04,.48,.62,.08,$.darkIron,.52,.74,0),t.addCylinder(0,0,.12,.2,.18,.1,12,`z`,$.gunmetal,.44,.78,0),t.addCylinder(0,0,.23,.13,.09,.18,12,`z`,$.warmGlow,.12,.05,1),t.addTorusXY(0,0,.24,.19,.022,14,6,$.steelLight,.36,.84,0),t.addTorusXY(0,0,.33,.14,.02,14,6,$.steelLight,.36,.84,0);for(let e=0;e<4;e++){let n=e/4*Math.PI*2+Math.PI*.25;t.addCylinder(Math.cos(n)*.18,Math.sin(n)*.18,.22,.018,.018,.24,6,`z`,$.steelLight,.36,.84,0)}e.floodlight_cage=t.toGeometry()}{let t=hi();t.addCylinder(0,0,.04,.32,.3,.08,12,`z`,$.gunmetal,.48,.76,0),t.addBox(0,.08,.11,.24,.14,.12,$.darkIron,.46,.78,0),t.addTorusXY(0,-.06,.18,.21,.048,16,8,$.steelLight,.34,.86,0);for(let e=0;e<4;e++){let n=e/4*Math.PI*2+Math.PI*.25;t.addCylinder(Math.cos(n)*.21,Math.sin(n)*.21,.09,.036,.036,.04,6,`z`,$.rust,.56,.65,0)}e.tie_ring=t.toGeometry()}{let t=hi();t.addCylinder(0,0,.05,.38,.28,.1,7,`z`,$.basalt,.88,.08,0),t.addCrystalSpire(0,0,.06,.1,.14,.98,.11,.72,$.crystalCyan,3),t.addCrystalSpire(-.14,.09,.06,-.44,.3,.85,.085,.54,$.crystalCyan,3),t.addCrystalSpire(.16,-.08,.06,.48,-.26,.84,.082,.5,$.crystalAmber,3.2),t.addCrystalSpire(-.08,-.15,.06,-.25,-.48,.84,.072,.44,$.crystalCyan,3),t.addCrystalSpire(.11,.16,.06,.32,.42,.85,.068,.4,$.crystalAmber,3.2),e.mineral_crystal=t.toGeometry()}return e}function _i(){if(typeof document>`u`){let e=new Uint8Array([180,150,90,255]),t=new F(e,1,1,D);return t.needsUpdate=!0,{texture:t,cols:3,rows:3}}let e=document.createElement(`canvas`);e.width=1152,e.height=672;let t=e.getContext(`2d`);for(let e=0;e<ti.length;e++){let n=e%3,r=Math.floor(e/3),i=n*384,a=r*224,o=ti[e];t.fillStyle=o.bg,t.fillRect(i,a,384,224);for(let n=0;n<224;n+=3){let r=.03+.04*ii(ri(e*97+n,3,7));t.fillStyle=n%6==0?`rgba(255,255,255,${r})`:`rgba(0,0,0,${r*1.4})`,t.fillRect(i,a+n,384,2)}t.save(),t.beginPath(),t.rect(i+10,a+10,364,26),t.rect(i+10,a+224-10-26,364,26),t.clip(),t.fillStyle=o.accent,t.fillRect(i,a,384,224),t.fillStyle=`#141618`;for(let e=-224;e<608;e+=34)t.beginPath(),t.moveTo(i+e,a),t.lineTo(i+e+17,a),t.lineTo(i+e-40,a+224),t.lineTo(i+e-57,a+224),t.closePath(),t.fill();t.restore(),t.strokeStyle=o.accent,t.lineWidth=4,t.strokeRect(i+14,a+42,356,140);for(let e of[i+22,i+384-22])for(let n of[a+22,a+224-22])t.fillStyle=`#6c747a`,t.beginPath(),t.arc(e,n,7,0,Math.PI*2),t.fill(),t.strokeStyle=`#1b1f22`,t.lineWidth=2,t.stroke();t.fillStyle=`#ece9dc`,t.textAlign=`center`,t.textBaseline=`middle`,t.font=`bold 46px monospace`,t.fillText(o.top,i+192,a+100.8),t.fillStyle=o.accent,t.font=`bold 20px monospace`,t.fillText(o.sub,i+192,a+150.08),t.fillStyle=`rgba(20,18,16,0.22)`;for(let n=0;n<18;n++){let r=i+ii(ri(e,n,19))*384,o=a+ii(ri(e,n,29))*224,s=6+ii(ri(e,n,43))*22;t.fillRect(r,o,s,2)}}let n=new k(e);return n.colorSpace=oe,n.wrapS=A,n.wrapT=A,n.anisotropy=4,n.needsUpdate=!0,{texture:n,cols:3,rows:3}}var vi=`
  in vec3 aMatColor;
  in vec3 aMatProps;
  uniform float uHorizonBend;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;
  out vec3 vMatColor;
  out vec3 vMatProps;
  out vec2 vUv;
  out float vViewDepth;
  out float vInstPhase;

  void main() {
    #ifdef USE_INSTANCING
      vec4 localPos = instanceMatrix * vec4(position, 1.0);
      mat3 im = mat3(instanceMatrix);
      vec3 scaleSq = max(vec3(1e-5), vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
      vec3 localNorm = im * (normal / scaleSq);
      vInstPhase = fract(dot(instanceMatrix[3].xyz, vec3(0.37, 0.71, 0.53)));
    #else
      vec4 localPos = vec4(position, 1.0);
      vec3 localNorm = normal;
      vInstPhase = 0.25;
    #endif

    vec4 worldPos = modelMatrix * localPos;
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * localNorm);
    vMatColor = aMatColor;
    vMatProps = aMatProps;
    vUv = uv;

    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,yi=`
  precision highp float;
  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uCamFwd;
  uniform vec3 uFogColor;
  uniform float uStratumBlend;
  uniform int uLightCount;
  uniform vec3 uLights[16];
  uniform vec3 uLightCols[16];

  in vec3 vWorldPos;
  in vec3 vWorldNorm;
  in vec3 vMatColor;
  in vec3 vMatProps;
  in vec2 vUv;
  in float vViewDepth;
  in float vInstPhase;

  out vec4 outColor;

  float hash31(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }
  float noise3(vec3 x) {
    vec3 i = floor(x), f = fract(x);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
          mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
      mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
          mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y), f.z);
  }
  float D_GGX(float NoH, float a) {
    float a2 = a * a;
    float d = (NoH * NoH) * (a2 - 1.0) + 1.0;
    return a2 / max(0.0001, 3.14159 * d * d);
  }
  float G_Smith(float NoV, float NoL, float r) {
    float k = (r + 1.0) * (r + 1.0) * 0.125;
    return (NoV / (NoV * (1.0 - k) + k)) * (NoL / (NoL * (1.0 - k) + k));
  }
  vec3 F_Schlick(float VoH, vec3 F0) {
    return F0 + (1.0 - F0) * pow(clamp(1.0 - VoH, 0.0, 1.0), 5.0);
  }

  void main() {
    vec3 N = normalize(vWorldNorm);
    if (!gl_FrontFacing) N = -N;
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);
    vec3 rayDir = -V;

    float rough = clamp(vMatProps.x, 0.08, 0.96);
    float metal = clamp(vMatProps.y, 0.0, 1.0);
    float emisTag = vMatProps.z;
    vec3 base = vMatColor;
    vec3 emis = vec3(0.0);

    float nA = noise3(vWorldPos * 1.4);
    float nB = noise3(vWorldPos * 6.2 + vec3(3.1, 7.3, 1.9));

    if (emisTag > 3.5) {
      // Hazard diagonal stripe trim
      float stripe = step(0.5, fract((vWorldPos.x + vWorldPos.y + vWorldPos.z) * 1.85));
      float chip = smoothstep(0.28, 0.72, nB);
      vec3 haz = mix(vec3(0.08, 0.09, 0.10), vMatColor, stripe);
      base = mix(vec3(0.22, 0.21, 0.19), haz, 0.78 + 0.22 * chip);
      rough = mix(0.76, 0.46, chip);
    } else if (emisTag >= 2.8) {
      // Pulsing Stratum II mineral crystal glow (cyan/amber)
      float pulse = 0.62 + 0.38 * sin(uTime * 2.6 + vInstPhase * 6.2831 + (emisTag - 3.0) * 5.0);
      float fres = pow(1.0 - max(0.0, dot(N, V)), 2.2);
      emis = base * (1.35 * pulse + fres * 1.15);
      rough = 0.14;
      metal = 0.12;
    } else if (emisTag >= 1.8) {
      // Pulsing green / amber breaker cabinet status LEDs
      float freq = (emisTag > 2.1) ? 3.8 : 2.1;
      float blink = 0.45 + 0.55 * smoothstep(-0.2, 0.6, sin(uTime * freq + vInstPhase * 12.566));
      emis = base * (3.2 * blink);
    } else if (emisTag >= 0.8) {
      // Steady warm backlit fan grille / floodlight bulb / illuminated gauge dial
      float hum = 0.94 + 0.06 * sin(uTime * 11.0 + vInstPhase * 6.2831);
      emis = base * (2.6 * hum * (emisTag < 0.95 ? 0.48 : 1.0));
    } else {
      // Procedural industrial metal / paint weathering + micro-rust
      float wear = smoothstep(0.45, 0.82, nA * 0.6 + nB * 0.4);
      vec3 rustCol = mix(vec3(0.20, 0.10, 0.055), vec3(0.34, 0.17, 0.08), nB);
      base = mix(base * (0.86 + 0.26 * nB), rustCol, wear * (0.30 + 0.28 * uStratumBlend));
      rough = clamp(rough + wear * 0.22 - (1.0 - nB) * 0.08, 0.12, 0.94);
    }

    vec3 F0 = mix(vec3(0.04), base, metal);
    float NoV = max(0.001, dot(N, V));
    vec3 Lo = vec3(0.0);

    for (int i = 0; i < 16; i++) {
      if (i >= uLightCount) break;
      vec3 Lvec = uLights[i] - vWorldPos;
      float d2 = dot(Lvec, Lvec);
      if (d2 > 960.0) continue;
      float d = sqrt(d2);
      vec3 L = Lvec / max(0.001, d);
      float NoL = max(0.0, dot(N, L));
      if (NoL <= 0.0) continue;
      vec3 H = normalize(L + V);
      float att = 1.0 / (1.0 + 0.020 * d2 + 0.048 * d);
      vec3 radiance = uLightCols[i] * (4.2 * att);
      vec3 F = F_Schlick(max(0.0, dot(V, H)), F0);
      float D = D_GGX(max(0.0, dot(N, H)), rough * rough);
      float G = G_Smith(NoV, NoL, rough);
      vec3 spec = (D * G * F) / max(0.001, 4.0 * NoV * NoL);
      Lo += ((vec3(1.0) - F) * (1.0 - metal) * base / 3.14159 + spec) * radiance * NoL;
    }

    // Tactical nose headlight
    float spot = smoothstep(0.66, 0.96, dot(rayDir, uCamFwd));
    float attSpot = 1.0 / (1.0 + 0.008 * distCam * distCam);
    Lo += base * vec3(0.92, 0.95, 1.0) * (max(0.0, dot(N, V)) * spot * 0.42 * attSpot);

    float hemi = N.y * 0.5 + 0.5;
    vec3 amb = base * mix(vec3(0.075, 0.082, 0.095), vec3(0.18, 0.19, 0.20), hemi);
    vec3 col = amb + Lo + emis;

    float fogF = 1.0 - exp(-pow(vViewDepth * 0.0068, 1.52));
    col = mix(col, uFogColor * 0.42, clamp(fogF, 0.0, 0.88));

    // MANDATORY ZERO ALPHA so Screen-Space Floor Reflections NEVER treat wall/ceiling greebles as floors!
    outColor = vec4(col, 0.0);
  }
`,bi=`
  in vec2 aTileUv;
  uniform vec2 uTileScale;
  uniform float uHorizonBend;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;
  out vec2 vAtlasUv;
  out float vViewDepth;
  out float vIsFront;

  void main() {
    #ifdef USE_INSTANCING
      vec4 localPos = instanceMatrix * vec4(position, 1.0);
      mat3 im = mat3(instanceMatrix);
      vec3 scaleSq = max(vec3(1e-5), vec3(dot(im[0], im[0]), dot(im[1], im[1]), dot(im[2], im[2])));
      vec3 localNorm = im * (normal / scaleSq);
    #else
      vec4 localPos = vec4(position, 1.0);
      vec3 localNorm = normal;
    #endif

    vec4 worldPos = modelMatrix * localPos;
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * localNorm);
    vAtlasUv = aTileUv + uv * uTileScale;
    vIsFront = step(0.5, normal.z);

    vec4 mv = viewMatrix * worldPos;
    if (uHorizonBend > 0.00001) {
      float farD = max(0.0, length(mv.xyz) - 18.0);
      mv.y += uHorizonBend * farD * farD;
    }
    vViewDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }
`,xi=`
  precision highp float;
  uniform sampler2D uAtlasTex;
  uniform vec3 uCamPos;
  uniform vec3 uCamFwd;
  uniform vec3 uFogColor;
  uniform int uLightCount;
  uniform vec3 uLights[16];
  uniform vec3 uLightCols[16];

  in vec3 vWorldPos;
  in vec3 vWorldNorm;
  in vec2 vAtlasUv;
  in float vViewDepth;
  in float vIsFront;

  out vec4 outColor;

  void main() {
    vec3 N = normalize(vWorldNorm);
    if (!gl_FrontFacing) N = -N;
    vec3 toCam = uCamPos - vWorldPos;
    float distCam = length(toCam);
    vec3 V = toCam / max(0.001, distCam);
    vec3 rayDir = -V;

    vec3 texCol = texture(uAtlasTex, vAtlasUv).rgb;
    vec3 base = mix(vec3(0.22, 0.24, 0.26), texCol, vIsFront);

    vec3 Lo = vec3(0.0);
    for (int i = 0; i < 16; i++) {
      if (i >= uLightCount) break;
      vec3 Lvec = uLights[i] - vWorldPos;
      float d2 = dot(Lvec, Lvec);
      if (d2 > 960.0) continue;
      float d = sqrt(d2);
      vec3 L = Lvec / max(0.001, d);
      float NoL = max(0.0, dot(N, L));
      float att = 1.0 / (1.0 + 0.020 * d2 + 0.048 * d);
      Lo += base * uLightCols[i] * (1.85 * att * NoL);
    }

    float spot = smoothstep(0.64, 0.96, dot(rayDir, uCamFwd));
    float attSpot = 1.0 / (1.0 + 0.008 * distCam * distCam);
    Lo += base * vec3(0.95, 0.96, 1.0) * (max(0.0, dot(N, V)) * spot * 0.52 * attSpot);

    vec3 col = base * 0.24 + Lo;
    float fogF = 1.0 - exp(-pow(vViewDepth * 0.0068, 1.52));
    col = mix(col, uFogColor * 0.42, clamp(fogF, 0.0, 0.88));
    outColor = vec4(col, 0.0);
  }
`;function Si(e,t,n=-.08){if(!t||typeof t.evalFullSDF!=`function`)return e.slice();let r=e.slice();for(let e=0;e<5;e++){let e=t.evalFullSDF(r[0],r[1],r[2])-n;if(Math.abs(e)<.12)break;let[i,a,o]=t.evalGrad(r[0],r[1],r[2]);r[0]+=i*e*.65,r[1]+=a*e*.65,r[2]+=o*e*.65}return r}function Ci(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}function wi(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function Ti(e,t=null){let n=Ci(e),r;if(t){let e=t[0]*n[0]+t[1]*n[1]+t[2]*n[2],i=[t[0]-n[0]*e,t[1]-n[1]*e,t[2]-n[2]*e];Math.hypot(i[0],i[1],i[2])>.15&&(r=Ci(i))}r||=Ci(wi(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n));let i=Ci(wi(n,r));return{xAxis:r,yAxis:i,zAxis:n}}function Ei(e,t=1.65){let{width:n,height:r,kind:i,tier:a}=e;if(i===`stencil_plaque`){let e=si(n*.72,.55,1.35);return[e,si(e*.62,.34,.84),.55]}if(i===`valve_wheel`||i===`pressure_gauge`||i===`floodlight_cage`||i===`tie_ring`){let e=si(Math.min(n,r)*.52,.32,.72);return[e,e,e]}if(i===`mineral_crystal`){let e=si(Math.min(n,r)*.72,.45,1.15);return[e,e,e*1.18]}if(i===`louver_fan`||i===`breaker_cabinet`){let e=si(n*.76,.62,1.42),t=si(r*.78,.68,1.55);return[e,t,si((e+t)*.45,.65,1.15)]}if(i===`service_ladder`)return[si(n*.68,.58,.92),si(r*.88,1.1,2.2),.85];if(a===0){let e=si(n*.82,.85,t),i=si(r*.82,.85,t);return[e,i,si(Math.min(e,i)*.55,.55,.95)]}let o=si(n*.78,.42,1.35),s=si(r*.78,.42,1.35);return[o,s,si(Math.min(o,s)*.55,.38,.85)]}function Di(e,t,n,r={}){let i=typeof n==`number`?n:n?.id??1;i===1||e?.hasCheyenneGeom;let a=si(r.depth??2,0,3),o=(r.seed??1986)|0,s=r.shipRadius??1.45,c=r.margin??.75,l=[];if(!e||!Array.isArray(e.rooms)||!Array.isArray(e.edges))return l;let u=0,d=(n,r,i,o,d,f,p,m,h,g=-1,_=!0)=>{let v=li({u0:-d*.5,u1:d*.5,v0:-f*.5,v1:f*.5},a,p,m);for(let a=0;a<v.length;a++){let d=v[a],f=(d.u0+d.u1)*.5,p=(d.v0+d.v1)*.5,y=[n[0]+r[0]*f+i[0]*p,n[1]+r[1]*f+i[1]*p,n[2]+r[2]*f+i[2]*p];if(t&&typeof t.evalBaseSDF==`function`){let e=t.evalBaseSDF(y[0]+o[0]*.45,y[1]+o[1]*.45,y[2]+o[2]*.45);if(t.evalBaseSDF(y[0]-o[0]*.85,y[1]-o[1]*.85,y[2]-o[2]*.85)<-.95||e>.95)continue}let b=o;if(_&&t&&typeof t.evalFullSDF==`function`){y=Si(y,t,-.06);let e=t.evalGrad(y[0],y[1],y[2]);e[0]*o[0]+e[1]*o[1]+e[2]*o[2]>.35&&(b=e)}let x=Ei(d,h?.curvePts?1.32:1.75),S=[x[0]*.5,x[1]*.5,x[2]*.45];if(!mi(y,S,e,s,c)||!mi([y[0]+b[0]*(x[2]*.35),y[1]+b[1]*(x[2]*.35),y[2]+b[2]*(x[2]*.35)],Math.max(S[0],S[1])*.6,e,s,c))continue;let C=g>=0?g%ti.length:ri(d.seed,u,91)%ti.length;l.push({...d,worldPos:y,normal:b,tangentU:r,scale:x,halfExtent:S,theme:m,plaqueIdx:C,hostType:h?.curvePts?`edge`:`room`,hostId:h?.id??0})}u++};for(let t of e.edges){if(t.isStub)continue;let n=e.rooms[t.a],r=e.rooms[t.b];if(n&&r){if(t.isArched){let e=r.pos[0]-n.pos[0],i=r.pos[1]-n.pos[1],a=r.pos[2]-n.pos[2],s=Math.max(1,Math.hypot(e,a)),c=e/s,l=a/s,u=-l,f=c,p=e=>{let t=Math.cos(e.rotY||0),n=Math.sin(e.rotY||0);return Math.abs(c*t-l*n)*(e.halfW||10)+Math.abs(c*n+l*t)*(e.halfL||10)},m=p(n)+2.2,h=s-(p(r)+2.2);if(h<=m+3)continue;let g=h-m,_=Math.max(1,Math.min(4,Math.floor(g/5.4))),v=Math.min(4.6,g/_*.86);for(let r=0;r<_;r++){let p=(m+(r+.5)/_*g)/s,h=n.pos[0]+e*p,y=n.pos[1]+i*p,b=n.pos[2]+a*p;for(let e of[-1,1]){let n=e*(t.tunnelHalfW-.14),i=[-u*e,0,-f*e],a=[c*e,0,l*e];d([h+u*n,y-1.85,b+f*n],a,[0,1,0],i,v,4.4,ri(o,t.id*31+r,e>0?1:2),`cheyenne`,t,-1,!0);let s=e*(t.tunnelHalfW*.72),p=Ci([-u*e*.72,-.69,-f*e*.72]),m=Ci(wi(p,a));d([h+u*s,y+3.15,b+f*s],a,m,p,v*.85,2.2,ri(o,t.id*43+r,e>0?3:4),`cheyenne`,t,-1,!0)}}}else{let e=t.curvePts;if(!e||e.length<2)continue;let n=e[0],r=e[e.length-1],a=[r[0]-n[0],r[1]-n[1],r[2]-n[2]],s=Math.hypot(a[0],a[1],a[2]);if(s<6)continue;let c=[a[0]/s,a[1]/s,a[2]/s],{xAxis:l,yAxis:u}=Ti(c),f=(t.tunnelR||5.4)-.12,p=Math.max(1,Math.min(3,Math.floor(s/11))),m=i>=2?`basalt`:`cheyenne`;for(let e=0;e<p;e++){let r=.28+(e+.5)/p*.44,i=[n[0]+a[0]*r,n[1]+a[1]*r,n[2]+a[2]*r],s=t.axis===`y`?4:3;for(let n=0;n<s;n++){let r=t.axis===`y`?n/s*Math.PI*2+.4:-.15+n/(s-1)*Math.PI*1.15,a=Math.cos(r),p=Math.sin(r),h=[l[0]*a+u[0]*p,l[1]*a+u[1]*p,l[2]*a+u[2]*p],g=[i[0]+h[0]*f,i[1]+h[1]*f,i[2]+h[2]*f],_=[-h[0],-h[1],-h[2]];d(g,c,Ci(wi(_,c)),_,3.6,2.8,ri(o,t.id*59+e*7+n,17),m,t,-1,!0)}}}}}let f=0;for(let t of e.rooms){let e=t.shape&&t.shape.startsWith(`cheyenne`),n=!e&&i===2&&(t.role===`entry`||t.role===`start`),r=e?`cheyenne`:n?`hybrid`:i>=2?`basalt`:`cheyenne`;if(e||t.isBoxCavern){let n=t.rotY||0,i=Math.cos(n),a=Math.sin(n),s=(e,n,r)=>[t.pos[0]+e*i+r*a,t.pos[1]+n,t.pos[2]-e*a+r*i],c=(e,t,n)=>[e*i+n*a,t,-e*a+n*i],l=t.halfW||10,u=t.halfL||10,p=-t.floorH*.28+.8,m=e?5.2:4.8,h=t.mazeRoomId===-5?8:t.isBoxCavern?4+f++%4:-1,g=l>=14?[-.52,0,.52]:[-.42,.42];for(let e of[-1,1])for(let n=0;n<g.length;n++){let i=g[n]*u*1.15;if(t.shape===`cheyenne_hangar`&&i<-u+11.5)continue;let a=s(e*(l-.16),p,i),f=c(-e,0,0);d(a,c(0,0,e),[0,1,0],f,4.8,m,ri(o,t.id*97+n*13,e>0?11:19),r,t,h,!0)}let _=u>=14?[-.48,.48]:[0];for(let e of[-1,1])if((t.shape!==`cheyenne_hangar`||t.role!==`entry`&&t.role!==`start`||e!==1)&&(t.shape!==`cheyenne_cmd`||e!==-1))for(let n=0;n<_.length;n++){let i=s(_[n]*l*1.15,p,e*(u-.16)),a=c(0,0,-e);d(i,c(e,0,0),[0,1,0],a,4.6,m,ri(o,t.id*113+n*17,e>0?29:37),r,t,h,!0)}if(e){let e=(t.archTop||9)-2.4;for(let n of[-1,1]){let r=l*.64*n,i=Ci(c(-n*.58,-.81,0)),a=c(0,0,n),u=Ci(wi(i,a));d(s(r,e,0),a,u,i,5.2,2.4,ri(o,t.id*131,n>0?41:47),`cheyenne`,t,-1,!0)}}}else{let e=Math.max(6,(t.radius||10.5)-.35);for(let n=0;n<6;n++){let i=n/6*Math.PI*2+t.id*.37,a=Math.cos(i),s=Math.sin(i),c=n%2==0?-.6:1.1,l=[t.pos[0]+a*e,t.pos[1]+c,t.pos[2]+s*e],u=[-a,0,-s];d(l,[-s,0,a],[0,1,0],u,4.2,3.8,ri(o,t.id*149+n*23,53),r,t,-1,!0)}}}return l}function Oi(e,t,r,i={}){let c=typeof r==`object`&&r?r:{id:Number(r)||1,fog:[.043,.07,.11],warmLight:[1,.78,.46]},l=c.id??1,u=Array.isArray(i.prebuiltCells)?i.prebuiltCells:Di(e,t,c,i),d=gi(),f=_i(),p=[];if(Array.isArray(i.fixtures)&&i.fixtures.length>0)for(let e of i.fixtures)p.push(e);else if(e&&Array.isArray(e.rooms)){let t=c.warmLight||[1,.78,.46];for(let n of e.rooms)p.push({pos:[n.pos[0],n.pos[1]+Math.min(4,(n.archTop||6)*.55),n.pos[2]],col:[t[0]*1.25,t[1]*1.25,t[2]*1.25]})}let h=Array.from({length:16},()=>new s(0,9999,0)),g=Array.from({length:16},()=>new s(0,0,0)),_=c.fog||[.043,.07,.11],v=new P({glslVersion:o,vertexShader:vi,fragmentShader:yi,side:0,uniforms:{uTime:{value:0},uCamPos:{value:new s},uCamFwd:{value:new s(0,0,-1)},uFogColor:{value:new s(_[0],_[1],_[2])},uStratumBlend:{value:l>=2?.65:0},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:h},uLightCols:{value:g}}}),y=new P({glslVersion:o,vertexShader:bi,fragmentShader:xi,side:0,uniforms:{uAtlasTex:{value:f.texture},uTileScale:{value:new b(1/f.cols,1/f.rows)},uCamPos:{value:new s},uCamFwd:{value:new s(0,0,-1)},uFogColor:{value:new s(_[0],_[1],_[2])},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:h},uLightCols:{value:g}}}),x=new Map,S=0,C=0,w=0;for(let e of u){e.tier===0?S++:e.tier===1?C++:w++;let t=x.get(e.kind);t||(t=[],x.set(e.kind,t)),t.push(e)}let T=new a;T.name=`Area51FractalGreebles`;let E=[],D=[],O=new s;new z;let k=new s,A=new n,j=new n,M=new z,N=new s(0,0,1),F=new z;for(let[e,t]of x.entries()){let n=d[e];if(!n||t.length===0)continue;let r=e===`stencil_plaque`,i=r?n.clone():n,a=new m(i,r?y:v,t.length);a.frustumCulled=!1,a.name=`greeble_${e}`;let o=null;r&&(o=new Float32Array(t.length*2));let c=[];for(let e=0;e<t.length;e++){let n=t[e],{xAxis:i,yAxis:l,zAxis:u}=Ti(n.normal,n.tangentU);j.makeBasis(new s(i[0],i[1],i[2]),new s(l[0],l[1],l[2]),new s(u[0],u[1],u[2]));let d=new z().setFromRotationMatrix(j),p=n.worldPos,m=n.scale;if(O.set(p[0],p[1],p[2]),k.set(m[0],m[1],m[2]),A.compose(O,d,k),a.setMatrixAt(e,A),r&&o){let t=n.plaqueIdx%ti.length,r=t%f.cols,i=Math.floor(t/f.cols);o[e*2]=r/f.cols,o[e*2+1]=1-(i+1)/f.rows}c.push({index:e,tier:n.tier,pos:p,quat:d,scale:m,lastWeight:1})}if(r&&o&&i.setAttribute(`aTileUv`,new B(o,2)),a.instanceMatrix.needsUpdate=!0,T.add(a),E.push({kind:e,mesh:a,geo:r?i:null,records:c}),e===`louver_fan`&&d.louver_fan_rotor){let e=new m(d.louver_fan_rotor,v,t.length);e.frustumCulled=!1,e.name=`greeble_louver_fan_rotor`;let n=c.map((e,n)=>({...e,rpmSpeed:4.2+ii(ri(t[n].seed,n,77))*3.6,phase:ii(ri(t[n].seed,n,88))*Math.PI*2}));for(let t=0;t<n.length;t++){let r=n[t];O.set(r.pos[0],r.pos[1],r.pos[2]),k.set(r.scale[0],r.scale[1],r.scale[2]),A.compose(O,r.quat,k),e.setMatrixAt(t,A)}e.instanceMatrix.needsUpdate=!0,T.add(e),D.push({mesh:e,records:n})}}return{group:T,stats:{macroCount:S,mesoCount:C,microCount:w,totalInstances:S+C+w},cells:u,update:(e,t=0,n={})=>{let r=di(e),i=n.lodRadiusScale??1,a=n.maxTier??2,o=n.showMacro??!0,s=n.showMeso??!0,c=n.showMicro??!0,l=n.camFwd?di(n.camFwd):[0,0,-1],u=n.horizonBend??0,d=Array.isArray(n.fixtures)&&n.fixtures.length>0?n.fixtures:p;if(d.length>0){let e=d.slice().sort((e,t)=>(e.pos[0]-r[0])**2+(e.pos[1]-r[1])**2+(e.pos[2]-r[2])**2-((t.pos[0]-r[0])**2+(t.pos[1]-r[1])**2+(t.pos[2]-r[2])**2)),t=Math.min(16,e.length);for(let t=0;t<16;t++){let n=e[t];n?(h[t].set(n.pos[0],n.pos[1],n.pos[2]),g[t].set(n.col[0],n.col[1],n.col[2])):(h[t].set(0,9999,0),g[t].set(0,0,0))}v.uniforms.uLightCount.value=t,y.uniforms.uLightCount.value=t}v.uniforms.uTime.value=t,v.uniforms.uCamPos.value.set(r[0],r[1],r[2]),v.uniforms.uCamFwd.value.set(l[0],l[1],l[2]),v.uniforms.uHorizonBend.value=u,typeof n.stratumBlend==`number`&&(v.uniforms.uStratumBlend.value=n.stratumBlend),y.uniforms.uCamPos.value.set(r[0],r[1],r[2]),y.uniforms.uCamFwd.value.set(l[0],l[1],l[2]),y.uniforms.uHorizonBend.value=u;let f=0,m=0,_=0;for(let e=0;e<E.length;e++){let t=E[e],n=!1;for(let e=0;e<t.records.length;e++){let l=t.records[e],u=l.pos[0]-r[0],d=l.pos[1]-r[1],p=l.pos[2]-r[2],h=ui(Math.hypot(u,d,p),i),g=0;if(g=l.tier===0?o&&a>=0?h.macro:0:l.tier===1?s&&a>=1?h.meso:0:c&&a>=2?h.micro:0,g>.02&&(l.tier===0?f++:l.tier===1?m++:_++),Math.abs(g-l.lastWeight)>.0025){l.lastWeight=g;let e=g<.003?0:g;O.set(l.pos[0],l.pos[1],l.pos[2]),k.set(l.scale[0]*e,l.scale[1]*e,l.scale[2]*e),A.compose(O,l.quat,k),t.mesh.setMatrixAt(l.index,A),n=!0}}n&&(t.mesh.instanceMatrix.needsUpdate=!0)}for(let e=0;e<D.length;e++){let n=D[e];for(let e=0;e<n.records.length;e++){let o=n.records[e],c=o.pos[0]-r[0],l=o.pos[1]-r[1],u=o.pos[2]-r[2],d=ui(Math.hypot(c,l,u),i),f=s&&a>=1&&d.meso>.003?d.meso:0;M.setFromAxisAngle(N,t*o.rpmSpeed+o.phase),F.copy(o.quat).multiply(M),O.set(o.pos[0],o.pos[1],o.pos[2]),k.set(o.scale[0]*f,o.scale[1]*f,o.scale[2]*f),A.compose(O,F,k),n.mesh.setMatrixAt(o.index,A)}n.mesh.instanceMatrix.needsUpdate=!0}return{activeMacro:f,activeMeso:m,activeMicro:_}},dispose:()=>{for(let e of Object.values(d))e.dispose();for(let e of E)e.geo&&e.geo.dispose(),e.mesh.dispose();for(let e of D)e.mesh.dispose();f.texture.dispose(),v.dispose(),y.dispose()}}}var ki=Math.PI*2,Ai=34,ji=Ai*.5,Mi=260;function Ni(e,t,n){return e<t?t:e>n?n:e}function Pi(e,t,n){let r=t-e;if(Math.abs(r)<1e-8)return n<e?0:1;let i=Ni((n-e)/r,0,1);return i*i*(3-2*i)}function Fi(e){return e-Math.floor(e)}function Ii(e){return Fi(Math.sin(e*127.1+311.7)*43758.5453123)}function Li(e){let t=e>>>0||1986;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function Ri(e,t=0,n=0,r=0){return e?Array.isArray(e)||ArrayBuffer.isView(e)?[Number.isFinite(e[0])?e[0]:t,Number.isFinite(e[1])?e[1]:n,Number.isFinite(e[2])?e[2]:r]:[Number.isFinite(e.x)?e.x:t,Number.isFinite(e.y)?e.y:n,Number.isFinite(e.z)?e.z:r]:[t,n,r]}function zi(e,t,n){let r=Math.abs(t)<.9?0:1,i=+(Math.abs(t)<.9),a=i*n-0*t,o=0*e-r*n,s=r*t-i*e,c=Math.hypot(a,o,s)||1;a/=c,o/=c,s/=c;let l=t*s-n*o,u=n*a-e*s,d=e*o-t*a;return[a,o,s,l,u,d]}function Bi(e,t=0){let n=Number.isFinite(e)?e:0,r=Number.isFinite(t)?t:0,i=Ii(r*12.9898+1.2345),a=Ii(r*78.233+9.173),o=2.6+i*1.4,s=n+a*o,c=Math.floor(s/o),l=s-c*o,u=Ii(c*37.719+r*113.17+4.31),d=Ii(c*91.13+r*47.29+11.7),f=Ii(c*53.47+r*19.83+23.9),p=Ii(c*71.91+r*61.37+31.4),m=Math.sin(n*120*Math.PI+r*6.2831853)*.008;if(!(u<.72||!(c&1)&&u<.96))return Ni(1+m,.15,1.15);let h=.28+f*.46,g=l-(.22+d*Math.max(.2,o-h-.44));if(g<0||g>h)return Ni(1+m,.15,1.15);let _=g/h,v=Math.sin(_*Math.PI),y=u<.34;if(y&&_>.24&&_<.48)return .15;if(y&&_>=.48&&_<.56)return Ni(1+.14*Math.sin((_-.48)/.08*Math.PI),.15,1.15);let b=12+p*18,x=Math.floor(g*b),S=Fi(g*b),C=Ii(x*17.31+c*101.7+r*29.13),w=.72+.28*Math.abs(Math.sin(n*60*Math.PI+r*3.1)),T=1;if(C<.2)T=.15;else if(C<.68){let e=.18+C/.68*.5,t=S<.62?0:Pi(.62,1,S);T=e+(1-e)*t*.45}else T=C>.9?1.04+(C-.9):.86+C*.14;return Ni(1+(T*w-1)*Pi(0,.16,v),.15,1.15)}function Vi(e,t,n,r=.5,i=11){if(!Number.isFinite(i)||i<=0)return[0,0,0];let a=Ri(e,0,0,0),o=Ri(t,0,0,0),s=Ri(n,0,1,0),c=Math.hypot(s[0],s[1],s[2]),l,u,d;c>1e-6?(l=s[0]/c,u=s[1]/c,d=s[2]/c):(l=0,u=1,d=0);let f=a[0]-o[0],p=a[1]-o[1],m=a[2]-o[2],h=f*f+p*p+m*m,g=Math.sqrt(h);if(!Number.isFinite(g)||g>=i)return[0,0,0];let _=g/i,v=(1-_)*(1-_),y=1.6,b=v/(1+h/(y*y)*.42),x=f*l+p*u+m*d,S=f-l*x,C=p-u*x,w=m-d*x,T=Math.hypot(S,C,w),E=0,D=0,O=0;T>1e-5&&(E=S/T,D=C/T,O=w/T);let k=u*O-d*D,A=d*E-l*O,j=l*D-u*E,M=Pi(1.8,-1.6,x),N=.42+1.18*M,P=(.2+1.45*Ni(Number.isFinite(r)?r:.5,0,2.5))*13.5*b*N,F=Pi(0,.75,T),I=P*(.85+.4*M)*F,L=P*.46*Pi(0,2,T),R=-P*.58*(1-Pi(1.6,5.2,T))+P*.24*Pi(3.4,7.5,T)*M,z=E*I+k*L+l*R,B=D*I+A*L+u*R,V=O*I+j*L+d*R;return[Number.isFinite(z)?z:0,Number.isFinite(B)?B:0,Number.isFinite(V)?V:0]}function Hi(e=96,t=1986){let n=Math.max(1,Math.floor(Number.isFinite(e)?e:96)),r=Li(t+4099),i=new Uint8Array(n),a=new Uint8Array(n),o=new Float32Array(n*3),s=new Float32Array(n*3),c=new Float32Array(n*3),l=new Float32Array(n*3),u=new Float32Array(n),d=new Float32Array(n),f=new Float32Array(n),p=new Float32Array(n),m=0,h=0;function g(){for(let e=0;e<n;e++){let t=(m+e)%n;if(i[t]===0)return m=(t+1)%n,t}let e=m,t=-1;for(let r=0;r<n;r++){let n=d[r]>1e-4?u[r]/d[r]:1;n>t&&(t=n,e=r)}return m=(e+1)%n,e}function _(e,t=[0,-1,0],m=1){let _=Ri(e,0,0,0),v=Ri(t,0,-1,0),y=Math.hypot(v[0],v[1],v[2]),b=y>1e-6?v[0]/y:0,x=y>1e-6?v[1]/y:-1,S=y>1e-6?v[2]/y:0,C=Ni(Number.isFinite(m)?m:1,.15,3),w=Ni(Math.round(8+C*14),4,n),[T,E,D,O,k,A]=zi(b,x,S);for(let e=0;e<w;e++){let t=g(),n=t*3,m=+(e%9<5),v=r()*ki,y=(.15+r()*.95)*(.65+C*.35),w=Math.cos(v),j=Math.sin(v),M=.12+r()*.36;o[n]=_[0]+b*M+(T*w+O*j)*y,o[n+1]=_[1]+x*M+(E*w+k*j)*y,o[n+2]=_[2]+S*M+(D*w+A*j)*y;let N=(m?1.4+r()*4.4:.7+r()*2.4)*(.6+C*.5),P=(m?.8+r()*3.1:.6+r()*2.1)*(.6+C*.45);s[n]=b*N+(T*w+O*j)*P,s[n+1]=x*N+(E*w+k*j)*P-(m?.6+r()*1.4:.25+r()*.55),s[n+2]=S*N+(D*w+A*j)*P,c[n]=r()*ki,c[n+1]=r()*ki,c[n+2]=r()*ki;let F=m?7.5:1.4;l[n]=(r()-.5)*F,l[n+1]=(r()-.5)*F,l[n+2]=(r()-.5)*F,u[t]=0,d[t]=m?.75+r()*.85:1.05+r()*1.15,f[t]=m?(.07+r()*.13)*(.85+C*.15):(.42+r()*.68)*(.8+C*.25),a[t]=m,p[t]=r(),i[t]===0&&(i[t]=1,h++)}return w}function v(e){if(!Number.isFinite(e)||e<=0)return h;let t=Math.min(e,10),r=Math.max(1,Math.ceil(t/.05)),f=t/r,p=Math.exp(-.55*f),m=Math.exp(-2.45*f);for(let e=0;e<r;e++){let e=0;for(let t=0;t<n;t++){if(i[t]===0)continue;let n=u[t]+f;if(n>=d[t]){i[t]=0,u[t]=d[t];continue}u[t]=n,e++;let r=t*3,h=a[t]===1,g=h?-12.5:-2.2,_=h?p:m;s[r]*=_,s[r+1]=s[r+1]*_+g*f,s[r+2]*=_,o[r]+=s[r]*f,o[r+1]+=s[r+1]*f,o[r+2]+=s[r+2]*f,c[r]+=l[r]*f,c[r+1]+=l[r+1]*f,c[r+2]+=l[r+2]*f}if(h=e,h===0)break}return h}function y(){i.fill(0),u.fill(0),h=0,m=0}function b(e){if(e<0||e>=n)return null;let t=e*3;return{active:i[e]===1,kind:a[e],pos:[o[t],o[t+1],o[t+2]],vel:[s[t],s[t+1],s[t+2]],rot:[c[t],c[t+1],c[t+2]],age:u[e],life:d[e],size:f[e],seed:p[e]}}return{maxParticles:n,get activeCount(){return h},getActiveCount:()=>h,active:i,kind:a,pos:o,vel:s,rot:c,rotVel:l,age:u,life:d,size:f,seed:p,triggerBurst:_,step:v,reset:y,getParticle:b}}function Ui(e){return e.transparent=!0,e.depthWrite=!1,e.blending=5,e.blendEquation=100,e.blendSrc=204,e.blendDst=201,e.blendEquationAlpha=100,e.blendSrcAlpha=200,e.blendDstAlpha=201,e}var Wi=`
  in vec3 aColor;
  in float aSize;
  in float aPhase;
  in float aExcite;

  uniform float uTime;
  uniform float uPointScale;
  uniform float uHorizonBend;
  uniform vec3 uCamPos;
  uniform vec3 uExciteTint;

  out vec3 vColor;
  out float vAlpha;
  out float vExcite;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;

    float distCam = length(worldPos.xyz - uCamPos);
    float nearFade = smoothstep(1.2, 3.6, distCam);
    float farFade = 1.0 - smoothstep(12.2, 16.8, distCam);

    float twinkle = 0.74 + 0.26 * sin(uTime * (1.8 + fract(aPhase) * 2.4) + aPhase * 17.3);
    float excite = clamp(aExcite, 0.0, 1.0);

    vColor = mix(aColor, uExciteTint, excite * 0.42);
    vAlpha = nearFade * farFade * twinkle * (0.48 + excite * 0.44);
    vExcite = excite;

    float depth = max(1.6, -mv.z);
    gl_PointSize = clamp(aSize * (1.0 + excite * 0.35) * uPointScale / depth, 1.5, 42.0);
    gl_Position = projectionMatrix * mv;
  }
`,Gi=`
  precision highp float;

  in vec3 vColor;
  in float vAlpha;
  in float vExcite;

  out vec4 outColor;

  void main() {
    vec2 p = gl_PointCoord * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    // Soft Gaussian dust halo + luminous ionized core
    float halo = exp(-r2 * 3.6) * (1.0 - r2);
    float core = exp(-r2 * 14.0);
    float intensity = halo * 0.72 + core * (0.55 + vExcite * 0.45);
    float alpha = clamp(intensity * vAlpha, 0.0, 1.0);

    vec3 col = vColor * (0.95 + core * 0.85 + vExcite * 0.4);
    outColor = vec4(col, alpha);
  }
`,Ki=`
  uniform float uHorizonBend;
  out vec2 vUv;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`,qi=`
  precision highp float;
  uniform vec3 uColor;
  uniform float uOpacity;
  in vec2 vUv;
  out vec4 outColor;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;
    float falloff = exp(-r2 * 3.4) * (1.0 - r2);
    float core = exp(-r2 * 11.0);
    float a = clamp((falloff * 0.62 + core * 0.55) * uOpacity, 0.0, 1.0);
    outColor = vec4(uColor * (1.0 + core * 0.6), a);
  }
`,Ji=`
  uniform float uHorizonBend;
  out vec2 vUv;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`,Yi=`
  precision highp float;

  uniform float uTime;
  uniform vec3 uCamPos;
  uniform vec3 uColor;
  uniform float uIntensity;

  in vec2 vUv;
  in vec3 vWorldPos;
  in vec3 vWorldNorm;

  out vec4 outColor;

  void main() {
    // vUv.y = 1.0 at emitter apex, 0.0 at wide far mouth of ConeGeometry
    float along = clamp(1.0 - vUv.y, 0.0, 1.0);
    float axialFade = pow(1.0 - along, 1.75) * smoothstep(0.0, 0.07, along);

    vec3 N = normalize(vWorldNorm);
    vec3 V = normalize(uCamPos - vWorldPos);
    float edgeSoft = pow(abs(dot(N, V)), 1.55);

    // Subtle swirling atmospheric dust grain inside the rotating beam
    float dustStreak = 0.84 + 0.16 * sin(vUv.x * 25.1327 + along * 8.0 - uTime * 2.1);
    float pulse = 0.92 + 0.08 * sin(uTime * 11.5);

    float alpha = clamp(axialFade * edgeSoft * dustStreak * pulse * uIntensity, 0.0, 0.72);
    vec3 hotCore = mix(uColor, vec3(1.0, 0.92, 0.72), pow(1.0 - along, 3.2) * 0.55);
    outColor = vec4(hotCore, alpha);
  }
`,Xi=`
  uniform float uHorizonBend;
  out vec2 vUv;
  out vec3 vWorldPos;
  out vec3 vWorldNorm;

  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldPos = worldPos.xyz;
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`,Zi=`
  precision highp float;

  uniform float uTime;
  uniform float uPhase;
  uniform vec3 uColor;
  uniform vec3 uCamPos;

  in vec2 vUv;
  in vec3 vWorldPos;
  in vec3 vWorldNorm;

  out vec4 outColor;

  void main() {
    // Fan emanates from apex at (0.5, 1.0) downward across vUv.y in [0, 1]
    float distFromApex = clamp(1.0 - vUv.y, 0.001, 1.0);
    float xOff = (vUv.x - 0.5) * 2.0;
    float fanHalf = mix(0.03, 0.98, distFromApex);
    float fanMask = 1.0 - smoothstep(fanHalf * 0.76, fanHalf, abs(xOff));
    if (fanMask <= 0.001) discard;

    float rayAngle = xOff / max(0.04, fanHalf);
    // Crisp micro-LIDAR rays + active gliding survey scan beam
    float rayGrid = 0.65 + 0.35 * pow(0.5 + 0.5 * cos(rayAngle * 34.0), 4.0);
    float scanPos = sin(uTime * 1.35 + uPhase) * 0.78;
    float scanBeam = exp(-pow((rayAngle - scanPos) * 10.5, 2.0));

    // Soft distance fade into far cavern wall + hot diode apex
    float farFade = pow(1.0 - distFromApex, 1.15) * smoothstep(0.0, 0.04, distFromApex);
    float apexGlow = exp(-distFromApex * 9.0) * exp(-xOff * xOff * 60.0);

    // Subtle grazing boost without harsh edge pop
    vec3 N = normalize(vWorldNorm);
    vec3 V = normalize(uCamPos - vWorldPos);
    float viewFade = 0.55 + 0.45 * abs(dot(N, V));

    float sheetAlpha = fanMask * farFade * (0.14 * rayGrid + 0.32 * scanBeam) * viewFade;
    float alpha = clamp(sheetAlpha + apexGlow * 0.65, 0.0, 0.78);
    vec3 col = mix(uColor, vec3(1.0, 0.98, 0.96), clamp(scanBeam * 0.45 + apexGlow * 0.75, 0.0, 0.85));
    outColor = vec4(col, alpha);
  }
`,Qi=`
  uniform float uHorizonBend;
  out vec3 vWorldNorm;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`,$i=`
  precision highp float;
  uniform vec3 uBaseColor;
  uniform vec3 uEmissive;
  in vec3 vWorldNorm;
  out vec4 outColor;

  void main() {
    vec3 N = normalize(vWorldNorm);
    float diff = 0.35 + 0.65 * max(0.0, dot(N, normalize(vec3(0.35, 0.85, 0.4))));
    // Alpha strictly 0.0 so SSR never mistakes housing fixtures for reflective floors
    outColor = vec4(uBaseColor * diff + uEmissive, 0.0);
  }
`,ea=`
  in float aShade;
  uniform float uHorizonBend;
  out vec3 vWorldNorm;
  out float vShade;

  void main() {
    vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
    mat3 instRot = mat3(instanceMatrix);
    vWorldNorm = normalize(mat3(modelMatrix) * (instRot * normal));
    vShade = aShade;
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`,ta=`
  precision highp float;
  uniform vec3 uRockTint;
  uniform vec3 uLightTint;
  in vec3 vWorldNorm;
  in float vShade;
  out vec4 outColor;

  void main() {
    vec3 N = normalize(vWorldNorm);
    float ndl = max(0.0, dot(N, normalize(vec3(0.28, 0.92, 0.25))));
    vec3 col = uRockTint * (0.28 + 0.72 * ndl) * vShade + uLightTint * (0.14 * ndl);
    // Opaque rock fleck writes alpha 0.0 to preserve floor SSR weights
    outColor = vec4(col, 0.0);
  }
`,na=`
  in float aLifeFrac;
  uniform float uHorizonBend;
  out vec2 vUv;
  out float vLifeFrac;

  void main() {
    vUv = uv;
    vLifeFrac = aLifeFrac;

    // Cylindrical/spherical camera-facing billboarding per instance
    vec4 centerWorld = modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    float scaleX = length(vec3(instanceMatrix[0][0], instanceMatrix[0][1], instanceMatrix[0][2]));
    float scaleY = length(vec3(instanceMatrix[1][0], instanceMatrix[1][1], instanceMatrix[1][2]));

    vec4 mvCenter = viewMatrix * centerWorld;
    mvCenter.y -= uHorizonBend * (mvCenter.z * mvCenter.z) * 0.0018;
    mvCenter.xy += position.xy * vec2(scaleX, scaleY);
    gl_Position = projectionMatrix * mvCenter;
  }
`,ra=`
  precision highp float;
  uniform vec3 uPuffColor;
  in vec2 vUv;
  in float vLifeFrac;
  out vec4 outColor;

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r2 = dot(p, p);
    if (r2 > 1.0) discard;

    float soft = exp(-r2 * 2.8) * (1.0 - r2);
    float env = sin(clamp(vLifeFrac, 0.0, 1.0) * 3.14159265);
    float alpha = clamp(soft * env * 0.42, 0.0, 0.58);
    outColor = vec4(uPuffColor * (0.85 + 0.35 * (1.0 - vLifeFrac)), alpha);
  }
`;function ia(e){return e===1?{moteA:new N(`#ffe8c4`),moteB:new N(`#cbe8ff`),exciteTint:new N(`#e8f7ff`),pebbleRock:new N(`#7a7772`),pebbleLight:new N(`#ffe8c4`),puffColor:new N(`#d6cbb8`),driftY:-.14}:e===2?{moteA:new N(`#ff9c42`),moteB:new N(`#38e8ff`),exciteTint:new N(`#ffd38c`),pebbleRock:new N(`#5a4b44`),pebbleLight:new N(`#ff9c42`),puffColor:new N(`#c9946b`),driftY:.28}:e===3?{moteA:new N(`#e8d8b0`),moteB:new N(`#52f0d8`),exciteTint:new N(`#a4fff0`),pebbleRock:new N(`#665f56`),pebbleLight:new N(`#80f0dc`),puffColor:new N(`#9fb5ae`),driftY:.08}:{moteA:new N(`#ff7a6b`),moteB:new N(`#42e8ff`),exciteTint:new N(`#ffc499`),pebbleRock:new N(`#524046`),pebbleLight:new N(`#ff7a6b`),puffColor:new N(`#b5858a`),driftY:.16}}function aa(e,t){let n=new Map,r=(Array.isArray(e)?e:[]).length;if(r===0)return n;let i=Math.max(1,Math.round(r*.18)),a=[];for(let e=0;e<r;e++)a.push({idx:e,score:Ii(e*19.31+t*.731+2.71)});a.sort((e,t)=>e.score-t.score);for(let e=0;e<Math.min(i,r);e++){let r=a[e].idx,i=17+r*31.7+t%997*.37;n.set(r,i)}return n}function oa(e,t){let n=[],r=e&&Array.isArray(e.rooms)?e.rooms:[],i=(e,t,r,i)=>{for(let t=0;t<n.length;t++){let r=n[t].pos;if(Math.hypot(r[0]-e[0],r[1]-e[1],r[2]-e[2])<10)return}n.push({pos:[e[0],e[1]+t,e[2]],phase:r,beamLength:Ni(i*1.15,10.5,16.5)})};if(r.length>0){let e=r[0],t=Math.max(4.5,(e.archTop||(e.height?e.height*.46:7.5))-1.3);i(e.pos,t,.35,e.radius||12)}if(t&&t.type===`five_corner`){let e=r.find(e=>e.mazeRoomId===t.bay5HostRoomId);if(e){let t=Math.max(4.5,(e.archTop||(e.height?e.height*.46:7.5))-1.2);i(e.pos,t,2.25,e.radius||12)}else t.outerHintPos&&i(t.outerHintPos,6.4,2.25,12);if(t.drillCornerPos){let e=r.find(e=>Math.hypot(e.pos[0]-t.drillCornerPos[0],e.pos[2]-t.drillCornerPos[2])<5),n=e?Math.max(4.5,(e.archTop||(e.height?e.height*.46:7.5))-1.2):6.4;i(t.drillCornerPos,n,4.4,e?e.radius:12)}}if(n.length<2&&r.length>1){let e=r[Math.floor(r.length/2)],t=Math.max(4.5,(e.archTop||7.2)-1.2);i(e.pos,t,2.4,e.radius||12)}if(n.length<3&&r.length>2){let e=r[r.length-1],t=Math.max(4.5,(e.archTop||7.2)-1.2);i(e.pos,t,4.6,e.radius||12)}return n.length===0&&(i([0,0,0],6.8,.35,12),i([0,0,-34],6.8,2.45,12)),n.slice(0,3)}function sa(e,t){let n=[],r=e&&Array.isArray(e.rooms)?e.rooms:[],i=e&&Array.isArray(e.edges)?e.edges:[],a=new Set(t&&t.type===`five_corner`&&Array.isArray(t.corners)?t.corners.map(e=>e.roomId):[]),o=i.map((e,t)=>{let n=r[e.a],i=r[e.b];if(!n||!i)return null;let o=i.pos[0]-n.pos[0],s=i.pos[1]-n.pos[1],c=i.pos[2]-n.pos[2],l=Math.hypot(o,s,c);if(l<4)return null;let u=a.has(n.mazeRoomId)||a.has(i.mazeRoomId),d=0;return u&&(d+=3),e.axis===`y`&&(d+=2),(e.a===0||e.b===0)&&(d+=1.5),{e,ra:n,rb:i,dx:o,dy:s,dz:c,len:l,prio:d,idx:t}}).filter(Boolean);o.sort((e,t)=>t.prio-e.prio||e.idx-t.idx);let s=[];for(let e=0;e<o.length&&n.length<4;e++){let t=o[e],r=[(t.ra.pos[0]+t.rb.pos[0])*.5,(t.ra.pos[1]+t.rb.pos[1])*.5,(t.ra.pos[2]+t.rb.pos[2])*.5],i=!1;for(let e of s)if(Math.hypot(e[0]-r[0],e[1]-r[1],e[2]-r[2])<14){i=!0;break}if(i)continue;s.push(r);let a=t.e.tunnelR||6,c=n.length%2==0,l=Math.atan2(t.dx,t.dz);n.push({pos:r,yaw:l,axis:t.e.axis,spanW:Ni(a*1.95,9,14.5),spanH:Ni(a*1.95,9,14.5),tiltZ:(n.length%2==0?1:-1)*(.56+n.length%3*.08),tiltX:t.e.axis===`y`?.65:.22,colorHex:c?`#22f5b8`:`#ff4858`,phase:n.length*1.73+.4,speed:.58+n.length%3*.14})}if(n.length<3){let e=[[0,1.5,-18],[14,1.5,-36],[-14,1.5,-36]];for(let t=n.length;t<3;t++){let i=r[t]?[r[t].pos[0],r[t].pos[1]+1,r[t].pos[2]]:e[t];n.push({pos:i,yaw:t*.9,axis:`z`,spanW:11.5,spanH:11.5,tiltZ:(t%2==0?1:-1)*.62,tiltX:.22,colorHex:t%2==0?`#22f5b8`:`#ff4858`,phase:t*1.73+.4,speed:.62+t*.1})}}return n}function ca({graph:r=null,floorNum:i=1,fixtures:c=[],anomaly:l=null,sdfField:u=null,seed:d=1986}={}){let p=Li((d>>>0)+i*7919),h=ia(i),g=new a;g.name=`Area51AtmosphereFx_Floor${i}`;let _=[],v=[],y=[],b=e=>(_.push(e),e),x=(e,t=!0)=>(v.push(e),t&&e.uniforms&&e.uniforms.uHorizonBend&&y.push(e),e),C=new Float32Array(Mi*3),w=new Float32Array(Mi*3),T=new Float32Array(Mi*3),D=new Float32Array(Mi),k=new Float32Array(Mi),A=new Float32Array(Mi),j=r&&Array.isArray(r.rooms)&&r.rooms.length>0?r.rooms[0].pos:[0,0,0],M=u&&typeof u.evalBaseSDF==`function`?(e,t,n)=>u.evalBaseSDF(e,t,n):null,F=u&&typeof u.evalGrad==`function`?(e,t,n)=>u.evalGrad(e,t,n):null,I=new N;for(let e=0;e<Mi;e++){let t=e*3,n=j[0]+(p()-.5)*Ai,r=j[1]+(p()-.5)*Ai,i=j[2]+(p()-.5)*Ai;if(M)for(let e=0;e<6&&!(M(n,r,i)<-.5);e++)n=j[0]+(p()-.5)*Ai,r=j[1]+(p()-.5)*Ai,i=j[2]+(p()-.5)*Ai;C[t]=n,C[t+1]=r,C[t+2]=i,w[t]=(p()-.5)*.25,w[t+1]=h.driftY*(.5+p()),w[t+2]=(p()-.5)*.25;let a=p();I.copy(h.moteA).lerp(h.moteB,a<.58?a*.25:.72+(a-.58)*.65),T[t]=I.r,T[t+1]=I.g,T[t+2]=I.b,D[e]=1.15+p()*2.35,k[e]=p()*10,A[e]=0}let L=b(new ne),R=new G(C,3);R.setUsage(O);let V=new G(A,1);V.setUsage(O),L.setAttribute(`position`,R),L.setAttribute(`aColor`,new G(T,3)),L.setAttribute(`aSize`,new G(D,1)),L.setAttribute(`aPhase`,new G(k,1)),L.setAttribute(`aExcite`,V);let H=x(Ui(new P({glslVersion:o,vertexShader:Wi,fragmentShader:Gi,uniforms:{uTime:{value:0},uPointScale:{value:115},uHorizonBend:{value:0},uCamPos:{value:new s(j[0],j[1],j[2])},uExciteTint:{value:h.exciteTint.clone()}}}))),U=new ie(L,H);U.frustumCulled=!1,U.renderOrder=14,g.add(U);let te=aa(c,d),re=Array.from(te.keys()).sort((e,t)=>e-t);function ae(e,t){let n=Math.floor(Number.isFinite(e)?e:-1);if(n<0)return 1;if(te.size>0){let e=te.get(n);return e===void 0?1:Bi(t,e)}return Ii(n*19.31+d*.731+2.71)>=.18?1:Bi(t,17+n*31.7+d%997*.37)}let oe=[];if(i===1&&Array.isArray(c)&&re.length>0){let t=b(new e(3.8,3.8));for(let e=0;e<re.length;e++){let n=re[e],r=c[n];if(!r||!r.pos)continue;let i=x(Ui(new P({glslVersion:o,vertexShader:Ki,fragmentShader:qi,side:2,uniforms:{uHorizonBend:{value:0},uColor:{value:new N(`#d8eeff`)},uOpacity:{value:.24}}}))),a=new S(t,i);a.position.set(r.pos[0],r.pos[1]-.18,r.pos[2]),a.rotation.x=Math.PI*.5,a.frustumCulled=!1,a.renderOrder=12,g.add(a),oe.push({fixtureIndex:n,mat:i})}}let se=[];if(i===2){let e=oa(r,l),t=b(new W(.46,.58,.42,12)),n=b(new f(.44,1)),i=x(new P({glslVersion:o,vertexShader:Qi,fragmentShader:$i,uniforms:{uHorizonBend:{value:0},uBaseColor:{value:new N(`#2a2826`)},uEmissive:{value:new N(`#1a0c02`)}}})),c=x(Ui(new P({glslVersion:o,vertexShader:Ki,fragmentShader:`
            precision highp float;
            uniform vec3 uColor;
            uniform float uOpacity;
            in vec2 vUv;
            out vec4 outColor;
            void main() {
              outColor = vec4(uColor, clamp(uOpacity, 0.0, 0.92));
            }
          `,uniforms:{uHorizonBend:{value:0},uColor:{value:new N(`#ffb13b`)},uOpacity:{value:.85}}})));for(let r=0;r<e.length;r++){let l=e[r],u=new a;u.position.set(l.pos[0],l.pos[1],l.pos[2]);let d=new S(t,i);d.position.y=.22,u.add(d);let f=new S(n,c);f.position.y=-.14,u.add(f);let p=new a;p.position.y=-.16,p.rotation.y=l.phase;let m=l.beamLength,h=m*.27,_=b(new ee(h,m,20,1,!0));_.translate(0,-m*.5,0);let v=x(Ui(new P({glslVersion:o,vertexShader:Ji,fragmentShader:Yi,side:2,uniforms:{uTime:{value:0},uHorizonBend:{value:0},uCamPos:{value:new s},uColor:{value:new N(`#ff9624`)},uIntensity:{value:.34}}}))),y=new S(_,v);y.rotation.set(-Math.PI*.5+.14,0,0),y.frustumCulled=!1,y.renderOrder=15;let C=new S(_,v);C.rotation.set(-Math.PI*.5+.14,Math.PI,0),C.frustumCulled=!1,C.renderOrder=15,p.add(y,C),u.add(p),g.add(u),se.push({root:u,pivot:p,coneMat:v,basePhase:l.phase,angularSpeed:1.45})}}let ce=[];if(i===2){let t=sa(r,l),n=b(new E(.45,.32,.45)),i=x(new P({glslVersion:o,vertexShader:Qi,fragmentShader:$i,uniforms:{uHorizonBend:{value:0},uBaseColor:{value:new N(`#22262b`)},uEmissive:{value:new N(`#0c1c18`)}}}));for(let r=0;r<t.length;r++){let c=t[r],l=new a;l.position.set(c.pos[0],c.pos[1],c.pos[2]),l.rotation.y=c.yaw;let u=new a;u.rotation.set(c.tiltX,0,c.tiltZ);let d=b(new e(c.spanW,c.spanH,1,1)),f=x(Ui(new P({glslVersion:o,vertexShader:Xi,fragmentShader:Zi,side:2,uniforms:{uTime:{value:0},uPhase:{value:c.phase},uHorizonBend:{value:0},uColor:{value:new N(c.colorHex)},uCamPos:{value:new s}}}))),p=new S(d,f);p.frustumCulled=!1,p.renderOrder=13;let m=new S(n,i);m.position.set(0,c.spanH*.5,0),u.add(p,m),l.add(u),g.add(l),ce.push({holder:l,pivot:u,mat:f,baseTiltX:c.tiltX,baseTiltZ:c.tiltZ,phase:c.phase,speed:c.speed})}}let K=Hi(96,d+i*313),ue=K.maxParticles,de=b(new t(1,0)),q=new Float32Array(ue),fe=new B(q,1);fe.setUsage(O),de.setAttribute(`aShade`,fe);let pe=x(new P({glslVersion:o,vertexShader:ea,fragmentShader:ta,uniforms:{uHorizonBend:{value:0},uRockTint:{value:h.pebbleRock.clone()},uLightTint:{value:h.pebbleLight.clone()}}})),me=new m(de,pe,ue);me.count=0,me.frustumCulled=!1,me.renderOrder=11,g.add(me);let he=b(new e(2,2)),ge=new Float32Array(ue),_e=new B(ge,1);_e.setUsage(O),he.setAttribute(`aLifeFrac`,_e);let ve=x(Ui(new P({glslVersion:o,vertexShader:na,fragmentShader:ra,side:2,uniforms:{uHorizonBend:{value:0},uPuffColor:{value:h.puffColor.clone()}}}))),ye=new m(he,ve,ue);ye.count=0,ye.frustumCulled=!1,ye.renderOrder=15,g.add(ye);let be=new n,xe=new s,Se=new z,Ce=new le,we=new s;function Te(){let e=0,t=0;if(K.activeCount>0)for(let n=0;n<ue;n++){if(K.active[n]===0)continue;let r=n*3,i=K.life[n]>1e-4?Ni(K.age[n]/K.life[n],0,1):1;if(K.kind[n]===1){let t=K.size[n]*(1-Pi(.72,1,i)*.75);xe.set(K.pos[r],K.pos[r+1],K.pos[r+2]),Ce.set(K.rot[r],K.rot[r+1],K.rot[r+2]),Se.setFromEuler(Ce);let a=.65+K.seed[n]*.7;we.set(t*a,t*.72,t*(1.35-a*.45)),be.compose(xe,Se,we),me.setMatrixAt(e,be),q[e]=.72+K.seed[n]*.48,e++}else{let e=1+i*1.45,a=K.size[n]*e;xe.set(K.pos[r],K.pos[r+1],K.pos[r+2]),Se.identity(),we.set(a,a,a),be.compose(xe,Se,we),ye.setMatrixAt(t,be),ge[t]=i,t++}}me.count=e,ye.count=t,e>0&&(me.instanceMatrix.needsUpdate=!0,fe.needsUpdate=!0),t>0&&(ye.instanceMatrix.needsUpdate=!0,_e.needsUpdate=!0)}function Ee(e,t=[0,-1,0],n=1){let r=K.triggerBurst(e,t,n);return Te(),r}let De=[0,0,0];function Oe(e,t,n=null,r=null,i=null){let a=Number.isFinite(e)&&e>0?Math.min(e,.1):0,o=Number.isFinite(t)?t:0,s=!!(n&&n.pos),c=s?Ri(n.pos,0,0,0):null,l=s?Ri(n.basis&&n.basis.up||n.up,0,1,0):[0,1,0],u=.5;s&&(Number.isFinite(n.throttle)?u=n.throttle:Number.isFinite(n.thrust)||Number.isFinite(n.boost)?u=Ni(Math.abs(n.thrust||0)*.65+(n.boost||0)*.55+.25,0,1.5):Number.isFinite(n.speed)&&(u=Ni(.25+n.speed/24,.25,1.4)));let d=r?Ri(r,0,0,0):c||[j[0],j[1],j[2]],f=i&&Number.isFinite(i.horizonBend)?i.horizonBend:0;for(let e=0;e<y.length;e++)y[e].uniforms.uHorizonBend.value=f;let p=Math.exp(-2.15*a),m=o*.45;for(let e=0;e<Mi;e++){let t=e*3,n=k[e],r=C[t],i=C[t+1],o=C[t+2],s=w[t],f=w[t+1],g=w[t+2],_=Math.sin(m+n*1.9+i*.14)*.42,v=h.driftY+Math.cos(m*.8+n*2.3+r*.12)*.22,y=Math.cos(m*.9+n*1.7+o*.14)*.42;s=s*p+_*(1-p),f=f*p+v*(1-p),g=g*p+y*(1-p);let b=0;if(c&&a>0){De[0]=r,De[1]=i,De[2]=o;let e=Vi(De,c,l,u,11),t=Math.hypot(e[0],e[1],e[2]);t>1e-4&&(s+=e[0]*a*1.85,f+=e[1]*a*1.85,g+=e[2]*a*1.85,b=Ni(t/10.5,0,1))}let x=Math.hypot(s,f,g);if(x>18){let e=18/x;s*=e,f*=e,g*=e}if(r+=s*a,i+=f*a,o+=g*a,M&&F){let e=M(r,i,o);if(e>-.22&&e<3.5){let t=F(r,i,o),n=e+.28;r+=t[0]*n,i+=t[1]*n,o+=t[2]*n;let a=s*t[0]+f*t[1]+g*t[2];a<0&&(s-=t[0]*a*1.25,f-=t[1]*a*1.25,g-=t[2]*a*1.25)}}let S=!1,T=r-d[0],E=i-d[1],D=o-d[2];(T>ji||T<-17)&&(r=d[0]+((T+ji)%Ai+Ai)%Ai-ji,S=!0),(E>ji||E<-17)&&(i=d[1]+((E+ji)%Ai+Ai)%Ai-ji,S=!0),(D>ji||D<-17)&&(o=d[2]+((D+ji)%Ai+Ai)%Ai-ji,S=!0),S&&(s*=.25,f=h.driftY,g*=.25,M&&M(r,i,o)>-.3&&(r=d[0]+(r-d[0])*.45,i=d[1]+(i-d[1])*.45,o=d[2]+(o-d[2])*.45)),C[t]=r,C[t+1]=i,C[t+2]=o,w[t]=s,w[t+1]=f,w[t+2]=g,A[e]+=(b-A[e])*Math.min(1,a*6.5)}if(R.needsUpdate=!0,V.needsUpdate=!0,H.uniforms.uTime.value=o,H.uniforms.uCamPos.value.set(d[0],d[1],d[2]),i&&Number.isFinite(i.viewportHeight)){let e=Number.isFinite(i.pixelRatio)?i.pixelRatio:1;H.uniforms.uPointScale.value=i.viewportHeight*e*.13}for(let e=0;e<oe.length;e++){let t=oe[e],n=ae(t.fixtureIndex,o);t.mat.uniforms.uOpacity.value=.24*n}for(let e=0;e<se.length;e++){let t=se[e];t.pivot.rotation.y=t.basePhase+o*t.angularSpeed,t.coneMat.uniforms.uTime.value=o,t.coneMat.uniforms.uCamPos.value.set(d[0],d[1],d[2])}for(let e=0;e<ce.length;e++){let t=ce[e];t.pivot.rotation.x=t.baseTiltX+Math.sin(o*t.speed+t.phase)*.22,t.pivot.rotation.z=t.baseTiltZ+Math.cos(o*t.speed*.7+t.phase)*.08,t.mat.uniforms.uTime.value=o,t.mat.uniforms.uCamPos.value.set(d[0],d[1],d[2])}K.activeCount>0&&(K.step(a),Te())}function ke(){for(let e=0;e<_.length;e++)_[e].dispose();for(let e=0;e<v.length;e++)v[e].dispose();K.reset()}return{group:g,getFixtureFlickerScale:ae,triggerImpactDust:Ee,update:Oe,dispose:ke,dustPool:K,agingFixtureIndices:re,beaconCount:se.length,laserCount:ce.length}}var la=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,ua=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uSceneTex;
uniform sampler2D uNormTex;
uniform sampler2D uDepthTex;
uniform mat4 uProj;
uniform mat4 uInvProj;
uniform vec2 uInvRes;

vec3 viewPosFromDepth(vec2 uv, float depth) {
  vec4 clip = vec4(uv * 2.0 - 1.0, depth * 2.0 - 1.0, 1.0);
  vec4 vp = uInvProj * clip;
  return vp.xyz / vp.w;
}
float viewZFromDepth(float depth) {
  float zNdc = depth * 2.0 - 1.0;
  return (uInvProj[2][2] * zNdc + uInvProj[3][2]) / (uInvProj[2][3] * zNdc + uInvProj[3][3]);
}
void main() {
  float reflMask = texture2D(uSceneTex, vUv).a;
  if (reflMask < 0.025) { gl_FragColor = vec4(0.0); return; }
  float depth0 = texture2D(uDepthTex, vUv).r;
  if (depth0 >= 0.9999) { gl_FragColor = vec4(0.0); return; }

  vec3 vp0 = viewPosFromDepth(vUv, depth0);
  vec3 N = normalize(texture2D(uNormTex, vUv).rgb * 2.0 - 1.0);
  vec3 Vdir = normalize(vp0);
  vec3 R = reflect(Vdir, N);
  if (R.z > 0.20) { gl_FragColor = vec4(0.0); return; }

  vec3 p = vp0 + N * 0.16;
  vec3 prevP = p;
  bool hit = false;
  vec2 hitUv = vec2(0.0);
  float hitStepFrac = 0.0;

  for (int i = 0; i < 24; i++) {
    float stepLen = 0.45 + float(i) * 0.24;
    prevP = p;
    p += R * stepLen;
    if (p.z > -0.25) break;
    vec4 clip = uProj * vec4(p, 1.0);
    vec3 ndc = clip.xyz / clip.w;
    vec2 uv = ndc.xy * 0.5 + 0.5;
    if (uv.x < 0.01 || uv.x > 0.99 || uv.y < 0.01 || uv.y > 0.99) break;
    float sd = texture2D(uDepthTex, uv).r;
    if (sd >= 0.9999) continue;
    float sceneZ = viewZFromDepth(sd);
    float diff = sceneZ - p.z;
    float thick = 0.65 + stepLen * 1.15;
    if (diff > 0.0 && diff < thick) {
      vec3 lo = prevP, hi = p;
      for (int b = 0; b < 3; b++) {
        vec3 mid = 0.5 * (lo + hi);
        vec4 mc = uProj * vec4(mid, 1.0);
        vec2 muv = (mc.xy / mc.w) * 0.5 + 0.5;
        float mz = viewZFromDepth(texture2D(uDepthTex, muv).r);
        if (mz - mid.z > 0.0) { hi = mid; hitUv = muv; } else { lo = mid; }
      }
      hit = true;
      hitStepFrac = float(i) / 24.0;
      break;
    }
  }
  if (!hit) { gl_FragColor = vec4(0.0); return; }

  vec2 spread = uInvRes * (1.2 + hitStepFrac * 3.8);
  vec3 refl = (
    texture2D(uSceneTex, hitUv).rgb * 0.40 +
    texture2D(uSceneTex, clamp(hitUv + vec2(spread.x, 0.0), 0.005, 0.995)).rgb * 0.15 +
    texture2D(uSceneTex, clamp(hitUv - vec2(spread.x, 0.0), 0.005, 0.995)).rgb * 0.15 +
    texture2D(uSceneTex, clamp(hitUv + vec2(0.0, spread.y), 0.005, 0.995)).rgb * 0.15 +
    texture2D(uSceneTex, clamp(hitUv - vec2(0.0, spread.y), 0.005, 0.995)).rgb * 0.15
  );
  refl = min(refl, vec3(4.5));
  vec2 edgeD = min(hitUv, 1.0 - hitUv);
  float edgeFade = smoothstep(0.0, 0.12, min(edgeD.x, edgeD.y));
  float distFade = 1.0 - smoothstep(0.58, 1.0, hitStepFrac);
  float fres = 0.22 + 0.78 * pow(1.0 - max(0.0, dot(-Vdir, N)), 2.8);
  float w = reflMask * edgeFade * distFade * fres * 0.54;
  gl_FragColor = vec4(refl * w, w);
}`,da=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
void main() {
  vec3 c = texture2D(uTex, vUv).rgb;
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  float thresh = 1.02;
  float knee = 0.55;
  float soft = clamp(lum - thresh + knee, 0.0, 2.0 * knee);
  soft = (soft * soft) / (4.0 * knee + 0.0001);
  float contrib = max(soft, lum - thresh) / max(lum, 0.0001);
  gl_FragColor = vec4(min(c * contrib, vec3(5.0)), 1.0);
}`,fa=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
void main() {
  vec3 sum = texture2D(uTex, vUv).rgb * 0.227027;
  sum += (texture2D(uTex, vUv + uDir * 1.384615).rgb + texture2D(uTex, vUv - uDir * 1.384615).rgb) * 0.316216;
  sum += (texture2D(uTex, vUv + uDir * 3.230769).rgb + texture2D(uTex, vUv - uDir * 3.230769).rgb) * 0.070270;
  gl_FragColor = vec4(sum, 1.0);
}`,pa=`
precision highp float;

varying vec2 vUv;

uniform sampler2D uColorTex;
uniform sampler2D uNormTex;
uniform sampler2D uDepthTex;
uniform sampler2D uSsrTex;
uniform sampler2D uBloomHalf;
uniform sampler2D uBloomQuarter;
uniform vec2 uRes;
uniform float uTime;
uniform float uNear;
uniform float uFar;
uniform int uRenderMode;     // 0 = Cinematic PBR Realism (Default!), 1 = Sketchbook Ink
uniform int uMedium;         // 0 = Auto (Stratum Morph), 1 = Warm Vellum, 2 = Obsidian Chalk, 3 = Hellfire Crimson, 4 = Bio-Alien UV
uniform float uHellBlend;    // 0.0 at Floor 1 Cold Storage -> 1.0 at Floor 5 Living Core
uniform float uMorph;        // 0.0 sharp geometry -> 1.0 living alien organism
uniform float uTopo;         // 0.0 straight graphite hatch -> 1.65 undulating topographic contour ripples
uniform float uChroma;       // 0.0 clean optics -> 1.55 heartbeat-synced chromatic prism split
uniform float uTrip;         // 0.0 rigid frame -> 1.45 dream-wave hallucination UV warp
uniform float uBloom;        // 0.22 subtle -> 1.95 bioluminescent bloom
uniform float uBoilHz;
uniform float uHatchDensity;
uniform float uInkWeight;
uniform float uWobble;
uniform float uFogAmt;
uniform float uTransition;
uniform float uHitFlash;
uniform float uSeamFlash;
uniform float uCarvedHdr;
uniform float uSsrOn;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}
float noise2(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i), hash12(i + vec2(1.0, 0.0)), f.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float heartbeat(float t) {
  float cyc = fract(t * 0.72);
  return exp(-pow((cyc - 0.14) * 14.0, 2.0)) + 0.68 * exp(-pow((cyc - 0.31) * 16.0, 2.0));
}
float pencilHatch(vec2 px, float angle, float freq, float boilSeed) {
  float c = cos(angle), s = sin(angle);
  vec2 rp = mat2(c, -s, s, c) * px;
  float wig = (noise2(vec2(rp.x * 0.018, floor(rp.y * freq) * 1.37 + boilSeed)) - 0.5) * 1.45;
  float line = abs(fract((rp.y * freq) + wig * 0.22) - 0.5) * 2.0;
  float tooth = noise2(px * 0.42 + boilSeed * 7.3);
  return smoothstep(0.16 + tooth * 0.22, 0.62, line);
}
float sampleDepthEnc(vec2 uv) {
  float rawD = texture2D(uDepthTex, uv).x;
  if (rawD >= 0.9999) return 0.0;
  float ndcZ = rawD * 2.0 - 1.0;
  float linZ = (2.0 * uNear * uFar) / max(0.001, (uFar + uNear - ndcZ * (uFar - uNear)));
  return 1.0 / (1.0 + linZ * 0.036);
}

void main() {
  float boilStep = (uBoilHz > 0.5) ? floor(uTime * uBoilHz) : 0.0;
  float boilSeed = mod(boilStep * 13.37, 197.0);
  float hb = heartbeat(uTime);

  vec2 px = gl_FragCoord.xy;
  vec2 texel = 1.0 / uRes;
  vec2 centered = vUv * 2.0 - 1.0;
  float radDist = length(centered);
  vec2 radDir = (radDist > 0.001) ? (centered / radDist) : vec2(0.0);

  // Hallucination dream-wave UV warp + transient non-Euclidean seam-crossing ripple
  vec2 tripOff = vec2(0.0);
  if (uTrip > 0.01) {
    float waveA = sin(vUv.y * 8.5 + uTime * 2.05) * cos(vUv.x * 5.5 - uTime * 1.35);
    float waveB = cos(vUv.x * 9.0 + uTime * 1.75) * sin(vUv.y * 6.0 + uTime * 1.45);
    float edgeMask = smoothstep(0.05, 0.95, radDist);
    tripOff = vec2(waveA, waveB) * (0.0068 * uTrip * (0.45 + 0.55 * edgeMask))
            + radDir * (sin(radDist * 10.0 - uTime * 3.1) * 0.0022 * uTrip * (0.5 + 0.5 * hb));
  }
  if (uSeamFlash > 0.005) {
    tripOff += radDir * (sin(radDist * 16.0 - uTime * 20.0) * 0.0055 * uSeamFlash);
  }

  vec2 boilOff = (uRenderMode == 0)
    ? vec2(0.0)
    : (vec2(noise2(px * 0.022 + boilSeed), noise2(px * 0.022 + boilSeed + 41.7)) - 0.5) * 2.15 * uWobble * texel;
  vec2 uv = clamp(vUv + boilOff + tripOff, vec2(0.002), vec2(0.998));

  // Heartbeat-synced radial chromatic prism split on deeper strata + seam-crossing flash
  float effChroma = uChroma + uSeamFlash * 1.35;
  vec3 rawCol;
  if (effChroma > 0.01) {
    vec2 caShift = radDir * (0.0018 + 0.0036 * hb) * effChroma * (0.28 + radDist * 1.15);
    float rCh = texture2D(uColorTex, clamp(uv + caShift, vec2(0.002), vec2(0.998))).r;
    float gCh = texture2D(uColorTex, uv).g;
    float bCh = texture2D(uColorTex, clamp(uv - caShift, vec2(0.002), vec2(0.998))).b;
    rawCol = vec3(rCh, gCh, bCh);
  } else if (uRenderMode == 0 && uCarvedHdr > 0.5) {
    vec2 caC = (vUv - 0.5) * (dot(vUv - 0.5, vUv - 0.5) * 0.0042);
    rawCol = vec3(
      texture2D(uColorTex, clamp(uv + caC, vec2(0.001), vec2(0.999))).r,
      texture2D(uColorTex, uv).g,
      texture2D(uColorTex, clamp(uv - caC, vec2(0.001), vec2(0.999))).b
    );
  } else {
    rawCol = texture2D(uColorTex, uv).rgb;
  }
  float depth = sampleDepthEnc(uv);

  // ==================== MODE 0A: PHOTOREALISTIC CARVED-ROCK HDR + SSR + BLOOM ====================
  if (uRenderMode == 0 && uCarvedHdr > 0.5) {
    vec3 hdr = max(rawCol, vec3(0.0));
    if (uSsrOn > 0.5) {
      vec3 ssr = (
        texture2D(uSsrTex, uv).rgb * 0.44 +
        texture2D(uSsrTex, uv + vec2(texel.x * 1.5, 0.0)).rgb * 0.14 +
        texture2D(uSsrTex, uv - vec2(texel.x * 1.5, 0.0)).rgb * 0.14 +
        texture2D(uSsrTex, uv + vec2(0.0, texel.y * 1.5)).rgb * 0.14 +
        texture2D(uSsrTex, uv - vec2(0.0, texel.y * 1.5)).rgb * 0.14
      );
      hdr += ssr;
    }
    vec3 bloom = texture2D(uBloomHalf, uv).rgb * 0.42 + texture2D(uBloomQuarter, uv).rgb * 0.36;
    hdr += bloom;

    vec3 col = hdr * 1.14;
    col = clamp((col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14), 0.0, 1.0);

    float r2 = dot(vUv - 0.5, vUv - 0.5);
    col *= 1.0 - smoothstep(0.24, 0.88, r2 * 1.35) * 0.24;
    float grain = (hash12(px + vec2(fract(uTime * 13.7) * 197.0, fract(uTime * 7.3) * 113.0)) - 0.5) * 0.024;
    col = clamp(col + grain, 0.0, 1.0);

    col += vec3(0.18, 0.78, 0.58) * smoothstep(0.32, 1.18, radDist) * uSeamFlash * 0.34;
    col = mix(col, vec3(0.95, 0.22, 0.18), uHitFlash * 0.38);
    col = mix(col, vec3(0.03, 0.05, 0.08), uTransition);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  float eRad = (uRenderMode == 0) ? 1.35 : (1.05 + 0.55 * uInkWeight);
  vec2 ox = vec2(texel.x * eRad, 0.0);
  vec2 oy = vec2(0.0, texel.y * eRad);

  float dL = sampleDepthEnc(uv - ox), dR = sampleDepthEnc(uv + ox);
  float dD = sampleDepthEnc(uv - oy), dU = sampleDepthEnc(uv + oy);
  vec3 nL = texture2D(uNormTex, uv - ox).rgb * 2.0 - 1.0;
  vec3 nR = texture2D(uNormTex, uv + ox).rgb * 2.0 - 1.0;
  vec3 nD = texture2D(uNormTex, uv - oy).rgb * 2.0 - 1.0;
  vec3 nU = texture2D(uNormTex, uv + oy).rgb * 2.0 - 1.0;

  float depthEdge = abs((dL + dR) - 2.0 * depth) + abs((dD + dU) - 2.0 * depth);
  float normEdge = length(nR - nL) + length(nU - nD);

  // ==================== MODE 0B: CINEMATIC PBR REALISM (BOARDING / FLOOR 5 / CASCADE) ====================
  if (uRenderMode == 0) {
    float creviceAO = 1.0 - clamp(depthEdge * 4.4 + normEdge * 0.24, 0.0, 0.46);
    vec3 col = max(rawCol, vec3(0.0));
    col = pow(col, vec3(1.68)) * (depth > 0.002 ? creviceAO : 1.0);
    vec3 gradeCold = vec3(0.76, 0.86, 0.98);
    vec3 gradeHell = vec3(1.06, 0.84, 0.76);
    vec3 gradeBio  = vec3(0.96, 0.62, 0.86);
    vec3 grade = mix(mix(gradeCold, gradeHell, smoothstep(0.08, 0.62, uHellBlend)), gradeBio, smoothstep(0.45, 0.95, uMorph));
    col *= grade;

    vec3 bloomH = vec3(0.0);
    float wSum = 0.0;
    for (int k = -6; k <= 6; k++) {
      if (k == 0) continue;
      float fk = float(k);
      float w = exp(-(fk * fk) / 14.0);
      vec2 suv = clamp(uv + vec2(texel.x * fk * 4.5, 0.0), vec2(0.002), vec2(0.998));
      vec3 s = texture2D(uColorTex, suv).rgb;
      float lumS = dot(s, vec3(0.299, 0.587, 0.114));
      bloomH += max(s - vec3(0.78), vec3(0.0)) * smoothstep(0.72, 1.25, lumS) * w;
      wSum += w;
    }
    bloomH /= max(0.001, wSum);

    vec3 bloomV = vec3(0.0);
    for (int k = -2; k <= 2; k++) {
      if (k == 0) continue;
      float fk = float(k);
      vec2 suv = clamp(uv + vec2(0.0, texel.y * fk * 4.2), vec2(0.002), vec2(0.998));
      vec3 s = texture2D(uColorTex, suv).rgb;
      bloomV += max(s - vec3(0.80), vec3(0.0)) * 0.25;
    }
    float bloomGain = 0.75 + clamp(uBloom, 0.0, 2.0) * (0.45 + 0.18 * hb);
    col += (bloomH * 1.35 + bloomV * 0.72) * bloomGain;

    float fogAmt = (depth > 0.002) ? (1.0 - smoothstep(0.025, 0.26 * uFogAmt + 0.04, depth)) : 0.0;
    vec3 fogCold = vec3(0.032, 0.048, 0.072);
    vec3 fogHell = vec3(0.110, 0.032, 0.024);
    vec3 fogBio  = vec3(0.085, 0.014, 0.095);
    vec3 fogCol = mix(mix(fogCold, fogHell, smoothstep(0.08, 0.62, uHellBlend)), fogBio, smoothstep(0.45, 0.95, uMorph));
    col = mix(col, fogCol, fogAmt * 0.62);

    col *= 1.05;
    col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
    col = pow(clamp(col, 0.0, 1.0), vec3(1.0 / 2.2));

    float vigPbr = 1.0 - dot(centered * vec2(0.48, 0.64), centered * vec2(0.48, 0.64)) * (0.36 + uHellBlend * 0.14 + hb * 0.10 * uMorph);
    col *= clamp(vigPbr, 0.50, 1.02);
    float bioStr = smoothstep(0.45, 0.95, uMorph);
    if (bioStr > 0.05) {
      float rimPulse = smoothstep(0.55, 1.25, radDist) * hb * 0.22 * bioStr;
      col += vec3(0.48, 0.05, 0.24) * rimPulse;
    }
    col += vec3(0.18, 0.78, 0.58) * smoothstep(0.32, 1.18, radDist) * uSeamFlash * 0.34;
    col = mix(col, vec3(0.95, 0.22, 0.18), uHitFlash * 0.38);
    col = mix(col, vec3(0.03, 0.05, 0.08), uTransition);
    gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    return;
  }

  // ==================== MODE 1: SKETCHBOOK INK (PRESERVED!) ====================
  vec3 inkRaw = (uCarvedHdr > 0.5) ? (max(rawCol, vec3(0.0)) * 1.45 / (vec3(1.0) + max(rawCol, vec3(0.0)) * 1.15)) : rawCol;
  float accentE115 = smoothstep(0.16, 0.48, inkRaw.g - max(inkRaw.r, inkRaw.b * 0.85));
  float accentHell = smoothstep(0.26, 0.62, inkRaw.r - max(inkRaw.g * 1.15, inkRaw.b * 1.2));
  float accentBio  = smoothstep(0.18, 0.58, (inkRaw.r + inkRaw.b) * 0.55 - inkRaw.g * 0.72);

  vec3 srgbCol = pow(max(inkRaw, vec3(0.0)), vec3(1.0 / 2.2));
  float lum = clamp(dot(srgbCol, vec3(0.299, 0.587, 0.114)), 0.0, 1.0);

  vec2 ghostOff = (vec2(hash12(vec2(boilSeed, 1.3)), hash12(vec2(boilSeed, 5.7))) - 0.5) * 3.2 * uWobble * texel;
  float dGhost = abs((sampleDepthEnc(uv + ghostOff) + sampleDepthEnc(uv - ghostOff)) - 2.0 * depth);

  float edge = smoothstep(0.008, 0.042, depthEdge * 4.2)
             + smoothstep(0.24, 0.80, normEdge) * 0.94
             + smoothstep(0.015, 0.055, dGhost * 3.0) * 0.30;
  edge = clamp(edge * uInkWeight, 0.0, 1.0);

  float fogFade = 1.0 - smoothstep(0.032, 0.28 * uFogAmt + 0.05, depth);
  if (depth < 0.002) fogFade = 0.0;
  float shaded = mix(lum, 0.94, fogFade * 0.74);
  edge *= mix(1.0, 0.34, fogFade);

  float freq = 0.145 * uHatchDensity;
  float h1 = pencilHatch(px,  0.72, freq, boilSeed);
  float h2 = pencilHatch(px, -0.78, freq * 1.08, boilSeed + 17.0);
  float h3 = pencilHatch(px,  0.08, freq * 1.25, boilSeed + 33.0);
  float h4 = pencilHatch(px,  1.52, freq * 1.45, boilSeed + 51.0);

  // Undulating psychedelic topographic contour ripples that overtake straight crosshatching on deep strata!
  float topoLine = 0.0;
  if (uTopo > 0.01 && depth > 0.002) {
    float flowN = noise2(vUv * 5.2 + vec2(uTime * 0.18, -uTime * 0.24));
    float field = lum * (14.0 + 4.5 * uTopo) + flowN * 2.8 + radDist * 3.2 - uTime * (1.55 + 0.45 * hb);
    float contour = abs(fract(field) - 0.5) * 2.0;
    topoLine = (1.0 - smoothstep(0.05, 0.22, contour)) * clamp(uTopo * 0.62, 0.0, 1.0) * (1.0 - fogFade * 0.7);
  }

  float ink = 1.0;
  if (depth > 0.002) {
    float hatchMix = clamp(1.0 - uTopo * 0.36, 0.38, 1.0);
    if (shaded < 0.74) ink = min(ink, mix(1.0, h1, smoothstep(0.74, 0.52, shaded) * 0.60 * hatchMix));
    if (shaded < 0.52) ink = min(ink, mix(1.0, h2, smoothstep(0.52, 0.33, shaded) * 0.74 * hatchMix));
    if (shaded < 0.34) ink = min(ink, mix(1.0, h3, smoothstep(0.34, 0.17, shaded) * 0.82 * hatchMix));
    if (shaded < 0.18) ink = min(ink, mix(1.0, h4, smoothstep(0.18, 0.04, shaded) * 0.90 * hatchMix));
    ink *= mix(0.40, 1.0, smoothstep(0.02, 0.78, shaded));
    ink = min(ink, 1.0 - topoLine * 0.58);
  } else {
    float skyHatch = pencilHatch(px, 0.24, freq * 0.45, boilSeed * 0.5);
    float wisp = smoothstep(0.45, 0.88, noise2(px * 0.008 + vec2(uTime * 0.04, 0.0)));
    ink = mix(0.86, 1.0, shaded) * mix(1.0, mix(0.92, 1.0, skyHatch), wisp * 0.55);
  }
  ink = min(ink, 1.0 - edge * 0.95);

  float paperTooth = (noise2(px * 0.75 + boilSeed * 0.25) - 0.5) * 0.08 + (noise2(px * 0.09) - 0.5) * 0.05;
  float vig = 1.0 - dot(centered * vec2(0.55, 0.72), centered * vec2(0.55, 0.72)) * (0.42 + uHellBlend * 0.20 + hb * 0.12 * uMorph);

  // Palette 1: Warm Vellum & Graphite (Floor 1 Sharp Industrial)
  vec3 vellumPaper = vec3(0.925, 0.898, 0.832) + paperTooth;
  vec3 graphiteInk = vec3(0.082, 0.080, 0.090);
  vec3 vellumCol = mix(graphiteInk, vellumPaper, clamp(ink, 0.0, 1.0));

  // Palette 2: Diablo Brimstone & Bone Chalk (Floors 2-3 Excavation / Ossuary)
  vec3 abyssPaper = vec3(0.145, 0.105, 0.098) + paperTooth * 0.55;
  vec3 boneChalk  = vec3(0.88, 0.78, 0.68);
  vec3 diabloCol  = mix(abyssPaper, boneChalk, pow(clamp(ink, 0.0, 1.0), 1.15) * 0.72);
  diabloCol = mix(diabloCol, vec3(0.035, 0.024, 0.028), edge * 0.86);

  // Palette 3: Obsidian Chalk (Manual High-Contrast Noir)
  vec3 darkPaper = vec3(0.066, 0.070, 0.082) + paperTooth * 0.45;
  vec3 chalk = vec3(0.89, 0.87, 0.81);
  vec3 obsidianCol = mix(darkPaper, chalk, pow(1.0 - clamp(ink, 0.0, 1.0), 0.82));

  // Palette 4: Bio-Ultraviolet Living Alien Organism (Floors 4-5 Vascular & Living Core!)
  vec3 bioVoid   = vec3(0.052, 0.022, 0.082) + paperTooth * 0.35;
  vec3 bioFlesh  = mix(vec3(0.76, 0.18, 0.44), vec3(0.96, 0.46, 0.68), shaded);
  vec3 bioBase   = mix(bioVoid, bioFlesh, pow(clamp(ink, 0.0, 1.0), 1.05) * 0.76);
  // Blend actual procedural Voronoi cellular color directly into the deep organism tissue
  bioBase = mix(bioBase, srgbCol * 1.12, 0.42);
  vec3 bioEdgeGlow = mix(vec3(0.14, 0.96, 0.76), vec3(1.0, 0.22, 0.62), 0.5 + 0.5 * sin(vUv.y * 6.0 - uTime * 2.2));
  vec3 bioCol = mix(bioBase, vec3(0.025, 0.010, 0.042), edge * 0.78);
  bioCol += bioEdgeGlow * (topoLine * 0.42 + edge * 0.24 * (0.65 + 0.35 * hb));

  vec3 col;
  float hellStrength = (uMedium == 0) ? uHellBlend : ((uMedium == 3 || uMedium == 4) ? 1.0 : 0.0);
  float bioStrength  = (uMedium == 0) ? smoothstep(0.48, 0.95, uMorph) : ((uMedium == 4) ? 1.0 : 0.0);
  if (uMedium == 0) {
    vec3 midCol = mix(vellumCol, diabloCol, smoothstep(0.08, 0.62, uHellBlend));
    col = mix(midCol, bioCol, bioStrength);
  } else if (uMedium == 1) {
    col = vellumCol;
  } else if (uMedium == 2) {
    col = obsidianCol;
  } else if (uMedium == 3) {
    col = diabloCol;
  } else {
    col = bioCol;
  }

  // Subtle glowing topographic ink tint on Floors 2-3 before full Bio-UV takeover
  if (uTopo > 0.05 && bioStrength < 0.95) {
    vec3 topoTint = mix(vec3(0.95, 0.42, 0.18), vec3(0.20, 0.96, 0.78), bioStrength);
    col += topoTint * topoLine * 0.22 * (1.0 - bioStrength);
  }

  // 8-tap Bioluminescent Bloom around emissive veins, eyes, crystals, magma, and portals!
  if (uBloom > 0.12) {
    vec3 bloomAcc = vec3(0.0);
    float bRad = (2.6 + 2.2 * clamp(uBloom, 0.0, 2.0));
    vec2 bOff = texel * bRad;
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2( bOff.x, 0.0), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(-bOff.x, 0.0), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(0.0,  bOff.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(0.0, -bOff.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    vec2 bDiag = bOff * 1.45;
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2( bDiag.x,  bDiag.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(-bDiag.x,  bDiag.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2( bDiag.x, -bDiag.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    bloomAcc += max(texture2D(uColorTex, clamp(uv + vec2(-bDiag.x, -bDiag.y), vec2(0.002), vec2(0.998))).rgb - 0.48, vec3(0.0));
    col += (bloomAcc * 0.125) * uBloom * (0.42 + 0.24 * hb);
  }

  vec3 e115Glow = mix(vec3(0.18, 0.92, 0.62), vec3(0.72, 0.98, 0.88), 0.35);
  col = mix(col, e115Glow, clamp(accentE115 * 0.86, 0.0, 0.92));

  float emberCore = smoothstep(0.45, 0.95, rawCol.r + rawCol.g * 0.5);
  vec3 hellfireCol = mix(vec3(0.92, 0.16, 0.05), vec3(1.0, 0.78, 0.24), emberCore * 0.62);
  col = mix(col, hellfireCol, clamp(accentHell * (0.82 + 0.16 * hellStrength), 0.0, 0.96));
  col += vec3(0.65, 0.12, 0.04) * accentHell * edge * 0.35;

  // Magenta-ultraviolet nerve & eyeball iris accent boost on Floors 4-5
  if (bioStrength > 0.05) {
    vec3 bioAccent = mix(vec3(0.95, 0.16, 0.58), vec3(0.24, 1.0, 0.82), 0.5 + 0.5 * sin(uTime * 2.6 + radDist * 4.0));
    col = mix(col, bioAccent, clamp(accentBio * 0.68 * bioStrength, 0.0, 0.78));
  }

  col *= clamp(vig, 0.44, 1.04);
  // Subtle arterial heartbeat rim pulse on deep strata
  if (bioStrength > 0.05) {
    float rimPulse = smoothstep(0.55, 1.25, radDist) * hb * 0.24 * bioStrength;
    col += vec3(0.48, 0.05, 0.24) * rimPulse;
  }
  col += vec3(0.24, 0.85, 0.62) * smoothstep(0.32, 1.18, radDist) * uSeamFlash * 0.36;
  col = mix(col, vec3(0.95, 0.22, 0.18), uHitFlash * 0.42);
  col = mix(col, (hellStrength > 0.5 || bioStrength > 0.5 || uMedium == 2 ? vec3(0.03) : vec3(0.96, 0.94, 0.89)), uTransition);
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`;function ma(e){let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)}function ha(e,t,n,r,i,a,o,s=1.35,c=1){let l=Math.max(2,Math.min(14,Math.floor(Math.hypot(r-t,i-n)/42)));for(let u=0;u<c;u++){e.beginPath();for(let c=0;c<=l;c++){let d=c/l,f=(ma(a*17.3+o+u*31.1+c*7.7)-.5)*2*s,p=(ma(a*23.1+o+u*47.9+c*11.3)-.5)*2*s,m=t+(r-t)*d+f,h=n+(i-n)*d+p;c===0?e.moveTo(m,h):e.lineTo(m,h)}e.stroke()}}function ga(e,t,n,r,i,a,o,s,c,l=1.35,u=2){for(let d=0;d<u;d++){e.beginPath();for(let u=0;u<=24;u++){let f=u/24,p=a+(o-a)*f,m=(ma(s*19.1+c+d*29.7+u*5.3)-.5)*2*l,h=(ma(s*27.3+c+d*41.3+u*9.1)-.5)*2*l,g=t+Math.cos(p)*r+m,_=n+Math.sin(p)*i+h;u===0?e.moveTo(g,_):e.lineTo(g,_)}e.stroke()}}function _a(e,t,n,r,i,a,o,s){let c=(ma(o*13.7+s)-.5)*.9,l=(ma(o*29.3+s)-.5)*.9;e.save(),e.translate(t+c,n+l),e.rotate(r);let u=i;switch(e.beginPath(),a%8){case 0:e.arc(0,-u*.15,u*.52,Math.PI*.15,Math.PI*.85),e.moveTo(0,-u*.72),e.lineTo(0,u*.65),e.stroke(),e.beginPath(),e.arc(0,-u*.32,u*.13,0,Math.PI*2),e.fill();break;case 1:e.moveTo(-u*.38,-u*.68),e.lineTo(-u*.38,-u*.05),e.quadraticCurveTo(0,u*.25,u*.38,-u*.05),e.lineTo(u*.38,-u*.68),e.moveTo(0,u*.12),e.lineTo(0,u*.72),e.moveTo(-u*.42,u*.42),e.lineTo(u*.42,u*.42),e.stroke();break;case 2:e.arc(0,0,u*.56,-.4,Math.PI*1.25),e.stroke(),e.beginPath(),e.arc(0,0,u*.26,Math.PI*.5,Math.PI*1.9),e.stroke(),e.beginPath(),e.arc(u*.52,-u*.34,u*.11,0,Math.PI*2),e.fill();break;case 3:e.moveTo(-u*.48,-u*.52),e.lineTo(0,u*.18),e.lineTo(u*.48,-u*.52),e.moveTo(-u*.3,-u*.05),e.lineTo(0,u*.58),e.lineTo(u*.3,-u*.05),e.moveTo(-u*.44,-u*.68),e.lineTo(u*.44,-u*.68),e.stroke();break;case 4:e.arc(-u*.24,0,u*.45,-Math.PI*.42,Math.PI*.42),e.stroke(),e.beginPath(),e.arc(u*.24,0,u*.45,Math.PI*.58,Math.PI*1.42),e.stroke(),e.beginPath(),e.moveTo(-u*.48,u*.55),e.lineTo(u*.48,-u*.55),e.stroke();break;case 5:e.moveTo(-u*.35,-u*.66),e.lineTo(-u*.35,u*.48),e.quadraticCurveTo(-u*.35,u*.72,u*.26,u*.52),e.moveTo(-u*.35,-u*.12),e.lineTo(u*.32,-u*.44),e.stroke();for(let t of[-.45,0,.45])e.beginPath(),e.arc(u*.44,t*u,u*.09,0,Math.PI*2),e.fill();break;case 6:e.moveTo(0,-u*.68),e.lineTo(u*.48,0),e.lineTo(0,u*.68),e.lineTo(-u*.48,0),e.closePath(),e.moveTo(-u*.62,0),e.lineTo(u*.62,0),e.stroke();break;default:for(let t=0;t<3;t++){let n=t/3*Math.PI*2;e.beginPath(),e.arc(Math.cos(n)*u*.34,Math.sin(n)*u*.34,u*.22,n-1,n+1),e.stroke()}e.beginPath(),e.arc(0,0,u*.11,0,Math.PI*2),e.fill()}e.restore()}function va(e,t,n){let r=q.sub(n,t),i=q.sub(e,t),a=q.dot(r,r);if(a<1e-6)return q.len(i);let o=Math.max(0,Math.min(1,q.dot(i,r)/a));return q.len(q.sub(e,q.add(t,q.scale(r,o))))}function ya({aircraftName:t=`F-14A TOMCAT`,pilotCallsign:r=`COWBOY`,startPhase:a=`boarding`,seed:o=null,onComplete:c=()=>{},onAbort:l=()=>{}}={}){let u=o===null?(Date.now()^Math.floor(Math.random()*99999))&65535||1986:Number(o)>>>0,d=document.createElement(`div`);d.id=`area51Fp3dRoot`,d.style.cssText=`position:fixed;inset:0;z-index:9500;background:#141312;color:#e8e1d1;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;user-select:none;overflow:hidden;`,d.innerHTML=`
    <canvas id="a51GlCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair;"></canvas>
    <canvas id="a51HudCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;"></canvas>
    <div id="a51TopBar" style="position:fixed;top:10px;left:10px;right:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;background:rgba(16,15,14,0.86);border:1px solid rgba(232,225,209,0.24);border-radius:6px;backdrop-filter:blur(8px);z-index:20;">
      <div style="display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:0.12em;font-weight:700;color:#f4eee0;text-transform:uppercase;">
        <span id="a51StatusDot" style="width:8px;height:8px;border-radius:50%;background:#6ee7b7;box-shadow:0 0 10px #6ee7b7;"></span>
        <span id="a51TopTitle">LEVEL 3 // S-4 ABYSS • FLOOR 1/5</span>
        <span style="color:#9a9282;font-weight:500;">${r} • SEED #${u}</span>
        <span id="a51PadBadge" style="display:none;padding:2px 6px;border-radius:4px;background:rgba(16,185,129,0.18);border:1px solid rgba(110,231,183,0.55);color:#6ee7b7;font-size:9.5px;letter-spacing:0.1em;">PAD READY</span>
      </div>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px;">
        <button id="a51SkipBtn" style="background:#e8e1d1;color:#141312;border:1px solid #f4eee0;border-radius:4px;padding:5px 10px;font:700 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Skip Boarding [Space]</button>
        <button id="a51CamBtn" style="background:rgba(16,48,42,0.92);color:#6ee7b7;border:1px solid rgba(52,211,153,0.55);border-radius:4px;padding:5px 9px;font:700 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Cam: 1st Person [C]</button>
        <button id="a51RenderBtn" style="background:rgba(16,44,62,0.92);color:#7dd3fc;border:1px solid rgba(56,189,248,0.55);border-radius:4px;padding:5px 9px;font:700 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Style: PBR Realism [V]</button>
        <button id="a51LookBtn" style="background:rgba(34,32,30,0.92);color:#a7f3d0;border:1px solid rgba(110,231,183,0.45);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Look: Tethered</button>
        <button id="a51InvertBtn" style="background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Invert Y: OFF</button>
        <button id="a51FlightBtn" style="background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Flight: 6-DOF Zero-G</button>
        <button id="a51MediumBtn" style="background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Ink: Auto (Stratum)</button>
        <button id="a51OptsBtn" style="background:rgba(44,41,37,0.94);color:#fde68a;border:1px solid rgba(253,230,138,0.45);border-radius:4px;padding:5px 9px;font:700 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Options [O]</button>
        <button id="a51AbortBtn" style="background:rgba(68,24,24,0.88);color:#fecaca;border:1px solid rgba(248,113,113,0.45);border-radius:4px;padding:5px 9px;font:600 11px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Abort to Hangar</button>
      </div>
    </div>

    <div id="a51OptsDrawer" style="display:none;position:fixed;top:54px;right:10px;width:min(400px,calc(100vw - 20px));max-height:calc(100vh - 76px);overflow-y:auto;background:rgba(16,15,14,0.94);border:1px solid rgba(232,225,209,0.34);border-radius:8px;padding:12px 14px;backdrop-filter:blur(10px);z-index:30;box-shadow:0 16px 40px rgba(0,0,0,0.65);color:#f0e9d8;">
      <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid rgba(232,225,209,0.18);">
        <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;color:#fde68a;">S-4 FLIGHT &amp; CAMERA OPTIONS</div>
        <button id="a51OptsCloseBtn" style="background:transparent;color:#bdb5a4;border:1px solid rgba(232,225,209,0.22);border-radius:4px;padding:2px 7px;font:700 10px/1.2 ui-monospace,Menlo,monospace;cursor:pointer;">CLOSE [O]</button>
      </div>

      <div style="display:flex;flex-direction:column;gap:9px;font-size:11px;">
        <div>
          <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">
            <div style="font-weight:700;">Camera View Mode [C]</div>
            <div style="font-size:9.5px;color:#9a9282;">S-4 Arches vs 3rd-Person Saucer</div>
          </div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;">
            <button id="a51OptCamFpBtn" style="padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">1st Person</button>
            <button id="a51OptCamChaseBtn" style="padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">3P Chase</button>
            <button id="a51OptCamWideBtn" style="padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">3P Wide</button>
            <button id="a51OptCamOrbitBtn" style="padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">3P Orbit</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Chase Distance</div>
            <div id="a51OptChaseDistVal" style="font-size:9.5px;color:#6ee7b7;">7.2m</div>
          </div>
          <input id="a51OptChaseDistRange" type="range" min="4.0" max="14.0" step="0.2" value="7.2" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Chase Vertical Offset</div>
            <div id="a51OptChaseHeightVal" style="font-size:9.5px;color:#6ee7b7;">1.85m</div>
          </div>
          <input id="a51OptChaseHeightRange" type="range" min="0.6" max="4.5" step="0.1" value="1.85" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Camera Spring Stiffness</div>
            <div id="a51OptCamStiffVal" style="font-size:9.5px;color:#6ee7b7;">11.5</div>
          </div>
          <input id="a51OptCamStiffRange" type="range" min="4.0" max="22.0" step="0.5" value="11.5" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Field of View (FOV)</div>
            <div id="a51OptCamFovVal" style="font-size:9.5px;color:#6ee7b7;">74 deg</div>
          </div>
          <input id="a51OptCamFovRange" type="range" min="60" max="100" step="1" value="74" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">3rd-Person Horizon Mode</div>
            <div style="font-size:9.5px;color:#9a9282;">Full 6-DOF roll follow vs level horizon</div>
          </div>
          <button id="a51OptRollLockBtn" style="padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">6-DOF Follow</button>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Dynamic Speed FOV Kick</div>
            <div style="font-size:9.5px;color:#9a9282;">Subtle FOV widen at high thrust speed</div>
          </div>
          <button id="a51OptSpeedFovBtn" style="padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">ON</button>
        </div>

        <div style="border-top:1px solid rgba(232,225,209,0.14);padding-top:7px;display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Visual Rendering Style</div>
            <div style="font-size:9.5px;color:#9a9282;">Cinematic PBR Realism vs Sketchbook Ink [V]</div>
          </div>
          <div style="display:flex;gap:4px;">
            <button id="a51OptPbrBtn" style="padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">PBR Realism</button>
            <button id="a51OptSketchBtn" style="padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Sketchbook</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Mouse Look Mode</div>
            <div style="font-size:9.5px;color:#9a9282;">Tethered virtual stick vs Locked pointer</div>
          </div>
          <div style="display:flex;gap:4px;">
            <button id="a51OptTetherBtn" style="padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Tethered</button>
            <button id="a51OptLockBtn" style="padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">Locked</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Invert Pitch (Y-Axis)</div>
            <div style="font-size:9.5px;color:#9a9282;">Applies to Mouse &amp; Gamepad Right Stick [I]</div>
          </div>
          <button id="a51OptInvertBtn" style="padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">OFF (FPS)</button>
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Look Sensitivity</div>
            <div id="a51OptSensVal" style="font-size:9.5px;color:#6ee7b7;">1.00x</div>
          </div>
          <input id="a51OptSensRange" type="range" min="0.4" max="2.0" step="0.05" value="1.0" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
        </div>

        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-weight:700;">Roll Stabilization</div>
            <div style="font-size:9.5px;color:#9a9282;">True 360° Zero-G vs gentle horizon leveling</div>
          </div>
          <button id="a51OptAutoLvlBtn" style="padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;">6-DOF Zero-G</button>
        </div>

        <div style="border-top:1px solid rgba(232,225,209,0.16);padding-top:8px;display:flex;flex-direction:column;gap:7px;">
          <div style="display:flex;align-items:center;justify-content:space-between;">
            <div style="font-size:10px;font-weight:700;letter-spacing:0.12em;color:#fde68a;">3D SPATIAL AUDIO &amp; ADAPTIVE SCORE</div>
            <button id="a51OptHrtfBtn" style="padding:3px 9px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;">3D HRTF</button>
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div>
              <div style="font-weight:700;">Master Volume</div>
              <div id="a51OptAudioMasterVal" style="font-size:9.5px;color:#6ee7b7;">85%</div>
            </div>
            <input id="a51OptAudioMasterRange" type="range" min="0" max="1" step="0.05" value="0.85" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div>
              <div style="font-weight:700;">Weapons, Propulsion &amp; SFX</div>
              <div id="a51OptAudioSfxVal" style="font-size:9.5px;color:#6ee7b7;">90%</div>
            </div>
            <input id="a51OptAudioSfxRange" type="range" min="0" max="1" step="0.05" value="0.90" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div>
              <div style="font-weight:700;">Stratum Ambience &amp; Reverb</div>
              <div id="a51OptAudioAmbVal" style="font-size:9.5px;color:#6ee7b7;">78%</div>
            </div>
            <input id="a51OptAudioAmbRange" type="range" min="0" max="1" step="0.05" value="0.78" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
          </div>
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
            <div>
              <div style="font-weight:700;">Adaptive Score (Descent to Cathedral)</div>
              <div id="a51OptAudioMusicVal" style="font-size:9.5px;color:#6ee7b7;">65%</div>
            </div>
            <input id="a51OptAudioMusicRange" type="range" min="0" max="1" step="0.05" value="0.65" style="width:155px;accent-color:#6ee7b7;cursor:pointer;" />
          </div>
        </div>

        <div style="margin-top:4px;padding-top:8px;border-top:1px solid rgba(232,225,209,0.16);font-size:10px;line-height:1.5;color:#bdb5a4;">
          <div id="a51OptPadStatus" style="color:#6ee7b7;font-weight:700;margin-bottom:3px;">GAMEPAD: Plug in or press any button to activate</div>
          <div><strong style="color:#f0e9d8;">Camera:</strong> [C] Cycle 1st/3rd Person | Orbit Drag in 3P Orbit</div>
          <div><strong style="color:#f0e9d8;">Weapons:</strong> 1-4 or Scroll (Nano-Chunk Switch) | Hold LMB Auto-Fire</div>
          <div><strong style="color:#f0e9d8;">Gamepad 6-DOF:</strong> L-Stick Move | R-Stick Aim | LB/RB Roll | RT/LT Fire</div>
        </div>
      </div>
    </div>

    <div id="a51BottomBar" style="position:fixed;bottom:10px;left:10px;right:10px;display:flex;align-items:flex-end;justify-content:space-between;pointer-events:none;z-index:15;gap:12px;">
      <div style="background:rgba(16,15,14,0.84);border:1px solid rgba(232,225,209,0.22);border-radius:5px;padding:8px 12px;max-width:min(410px,34vw);backdrop-filter:blur(6px);">
        <div id="a51SectorLbl" style="font-size:10px;letter-spacing:0.15em;color:#6ee7b7;text-transform:uppercase;margin-bottom:2px;">GROOM DRY LAKE // HANGAR 18 APPROACH</div>
        <div id="a51Narrative" style="font-size:11px;line-height:1.4;color:#f0e9d8;">Touchdown complete. Stepping out of ${t} to board the S-4 Lenticular gravity craft.</div>
      </div>
      <div id="a51ControlsHint" style="background:rgba(16,15,14,0.80);border:1px solid rgba(232,225,209,0.18);border-radius:5px;padding:6px 10px;font-size:10px;line-height:1.48;color:#bdb5a4;text-align:right;backdrop-filter:blur(6px);">
        <div>1-4 Weapons | Hold LMB Fire | W/S/A/D/Q/E 6-DOF | [C] Cam | [V] Style</div>
        <div>Look: Tethered Virtual Stick | I Invert Y | O Options</div>
      </div>
    </div>
  `,document.body.appendChild(d);let f=d.querySelector(`#a51GlCanvas`),m=d.querySelector(`#a51HudCanvas`),h=m.getContext(`2d`),v=new te({canvas:f,antialias:!1,powerPreference:`high-performance`});v.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),v.autoClear=!0;let E=new w(74,window.innerWidth/Math.max(1,window.innerHeight),.25,360),D=new x({side:2}),O=En(),k=Lt(),A=kt({environment:`cheyenne`});A.root.visible=!1;let M=Rt(960),N=Mn(O),F=In(O),I=Nn(O),L=null,z=null,B=null,V=v.capabilities.isWebGL2&&(v.extensions.has(`EXT_color_buffer_float`)||v.extensions.has(`EXT_color_buffer_half_float`))?g:i,H=null,U=null,W=null,G=null,ee=null,ne=null,re=null,ie=null,ae=E.clone(),oe=new y,se=new n,le=new R,K=1,ue=1,me={uColorTex:{value:null},uNormTex:{value:null},uDepthTex:{value:null},uSsrTex:{value:null},uBloomHalf:{value:null},uBloomQuarter:{value:null},uRes:{value:new b(1280,720)},uTime:{value:0},uNear:{value:E.near},uFar:{value:E.far},uRenderMode:{value:0},uMedium:{value:0},uHellBlend:{value:0},uMorph:{value:0},uTopo:{value:0},uChroma:{value:0},uTrip:{value:0},uBloom:{value:.22},uBoilHz:{value:12},uHatchDensity:{value:.95},uInkWeight:{value:1.15},uWobble:{value:1.05},uFogAmt:{value:.78},uTransition:{value:.85},uHitFlash:{value:0},uSeamFlash:{value:0},uCarvedHdr:{value:0},uSsrOn:{value:0}},he=new e(2,2),ge=new C(-1,1,1,-1,0,1),_e=new j,ye=new P({vertexShader:la,fragmentShader:pa,uniforms:me,depthTest:!1,depthWrite:!1});_e.add(new S(he,ye));let be={uSceneTex:{value:null},uNormTex:{value:null},uDepthTex:{value:null},uProj:{value:new n},uInvProj:{value:new n},uInvRes:{value:new b(1/1280,1/720)}},xe=new j;xe.add(new S(he,new P({vertexShader:la,fragmentShader:ua,uniforms:be,depthTest:!1,depthWrite:!1})));let Ce={uTex:{value:null}},we=new j;we.add(new S(he,new P({vertexShader:la,fragmentShader:da,uniforms:Ce,depthTest:!1,depthWrite:!1})));let Ee={uTex:{value:null},uDir:{value:new b(1,0)}},Pe=new j;Pe.add(new S(he,new P({vertexShader:la,fragmentShader:fa,uniforms:Ee,depthTest:!1,depthWrite:!1})));function ze(){let e=Math.min(window.devicePixelRatio||1,1.5),t=Math.max(320,window.innerWidth),n=Math.max(240,window.innerHeight);v.setSize(t,n,!1),K=Math.floor(t*e),ue=Math.floor(n*e),m.width=K,m.height=ue,E.aspect=t/n,E.updateProjectionMatrix(),ae.aspect=E.aspect,ae.updateProjectionMatrix(),H&&H.dispose(),U&&U.dispose(),W&&W.dispose(),G&&G.dispose(),ee&&ee.dispose(),ne&&ne.dispose(),re&&re.dispose(),ie&&ie.dispose();let r=new T(K,ue,ce);H=new _(K,ue,{minFilter:p,magFilter:p,type:V,depthBuffer:!0,depthTexture:r}),U=new _(K,ue,{minFilter:p,magFilter:p,depthBuffer:!0});let i=Math.max(2,K>>1),a=Math.max(2,ue>>1),o=Math.max(2,K>>2),s=Math.max(2,ue>>2);W=new _(i,a,{minFilter:p,magFilter:p,type:V,depthBuffer:!0});let c=(e,t)=>new _(e,t,{minFilter:p,magFilter:p,type:V,depthBuffer:!1});G=c(i,a),ee=c(i,a),ne=c(i,a),re=c(o,s),ie=c(o,s),me.uColorTex.value=H.texture,me.uNormTex.value=U.texture,me.uDepthTex.value=H.depthTexture,me.uSsrTex.value=G.texture,me.uBloomHalf.value=ee.texture,me.uBloomQuarter.value=re.texture,me.uRes.value.set(K,ue),be.uSceneTex.value=H.texture,be.uNormTex.value=U.texture,be.uDepthTex.value=H.depthTexture,be.uInvRes.value.set(1/K,1/ue)}ze();let Be=Fe(),J=Lr({master:Be.audioMaster,sfx:Be.audioSfx,ambience:Be.audioAmbience,music:Be.audioMusic,hrtf:Be.audioHrtf});function Ue(){J.ensureAudio()&&J.setStratum(Y.currentFloor||1,Y.phase||`mine`)}let Y={phase:a,runSeed:u,currentFloor:1,floorsCleared:0,maze:null,anomalyState:Br(null),radarTrail:[],time:0,boardingTime:0,shutterOpen:0,s4Hover:0,canopySeal:0,archClear:1,archShimmer:0,hellBlend:0,morph:0,combatHeat:0,shaderFx:{peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:.22},lastBeatIdx:-1,lastBeatDub:-1,paused:!1,renderMode:0,medium:Be.medium,autoLevel:Be.autoLevel,lookMode:Be.lookMode,invertY:Be.invertY,sensitivity:Be.sensitivity,cameraMode:Be.cameraMode||He.FIRST_PERSON,chaseDist:Be.chaseDist??7.2,chaseHeight:Be.chaseHeight??1.85,camStiffness:Be.camStiffness??11.5,camFov:Be.camFov??74,camRollLock:!!Be.camRollLock,speedFovKick:Be.speedFovKick!==!1,audioMaster:Be.audioMaster??.85,audioSfx:Be.audioSfx??.9,audioAmbience:Be.audioAmbience??.78,audioMusic:Be.audioMusic??.65,audioHrtf:Be.audioHrtf!==!1,optionsOpen:!1,pos:[0,2.3,14],vel:[0,0,0],basis:fe([0,0,-1],[0,1,0]),angVel:[0,0,0],camState:Ye([0,2.3,14],fe([0,0,-1],[0,1,0])),camFrame:null,aimPoint:[0,2.3,-46],aimHitKind:`horizon`,lastFlight:{thrust:0,strafe:0,vert:0,yawRate:0,pitchRate:0,speed:0,boost:0,damageHeat:0},orbitDrag:{active:!1,lastX:0,lastY:0,dYaw:0,dPitch:0,dZoom:0},shield:de.maxShield,flux:de.maxFlux,orbs:de.startingOrbs,score:0,dronesDestroyed:0,bossDefeated:!1,weapon:`lance`,recoil:0,recoilL:0,recoilR:0,arcActiveT:0,arcTargetPos:null,hitFlash:0,screenShake:0,gunSide:1,fireCooldown:0,orbCooldown:0,wallArcs:[],sealHp:0,sealMaxHp:0,sealAlive:!0,portalUnlocked:!1,flarePos:[0,-999,0],flareAge:99,drones:[],pickups:[],boss:null,bolts:[],walkPos:[0,2.2,13.5],walkYaw:0,walkPitch:.02,walkBob:0,lastStepSign:1,cartZ:5.5,cascadeTriggered:!1,cascadeTimer:0,portalScale:1,lastCartClickZ:5.5,cutsceneIdx:0,cutsceneT:0,creditsScroll:0,keys:{},pointerLocked:!1,mouseX:0,mouseY:0,mouseActive:!1,mouseDownLeft:!1,gamepadConnected:!1,gamepadId:``,prevPadBtns:{confirm:!1,fireOrb:!1,flare:!1,cycleMedium:!1,toggleAutoLevel:!1,toggleInvertY:!1,toggleOptions:!1},transitionFlash:.85,statusMsg:``,statusTimer:0,destroyed:!1},We=d.querySelector(`#a51TopTitle`),Ge=d.querySelector(`#a51SkipBtn`),Ke=d.querySelector(`#a51CamBtn`),qe=d.querySelector(`#a51RenderBtn`),Je=d.querySelector(`#a51OptCamFpBtn`),Xe=d.querySelector(`#a51OptCamChaseBtn`),Ze=d.querySelector(`#a51OptCamWideBtn`),Qe=d.querySelector(`#a51OptCamOrbitBtn`),rt=d.querySelector(`#a51OptChaseDistRange`),it=d.querySelector(`#a51OptChaseDistVal`),at=d.querySelector(`#a51OptChaseHeightRange`),ot=d.querySelector(`#a51OptChaseHeightVal`),st=d.querySelector(`#a51OptCamStiffRange`),ct=d.querySelector(`#a51OptCamStiffVal`),lt=d.querySelector(`#a51OptCamFovRange`),ut=d.querySelector(`#a51OptCamFovVal`),dt=d.querySelector(`#a51OptRollLockBtn`),ft=d.querySelector(`#a51OptSpeedFovBtn`),pt=d.querySelector(`#a51OptPbrBtn`),mt=d.querySelector(`#a51OptSketchBtn`),ht=d.querySelector(`#a51MediumBtn`),gt=d.querySelector(`#a51FlightBtn`),_t=d.querySelector(`#a51LookBtn`),vt=d.querySelector(`#a51InvertBtn`),yt=d.querySelector(`#a51OptsBtn`),bt=d.querySelector(`#a51OptsDrawer`),xt=d.querySelector(`#a51OptsCloseBtn`),St=d.querySelector(`#a51OptTetherBtn`),Ct=d.querySelector(`#a51OptLockBtn`),wt=d.querySelector(`#a51OptInvertBtn`),Tt=d.querySelector(`#a51OptSensRange`),Et=d.querySelector(`#a51OptSensVal`),Dt=d.querySelector(`#a51OptAutoLvlBtn`),Ot=d.querySelector(`#a51OptHrtfBtn`),Mt=d.querySelector(`#a51OptAudioMasterRange`),Nt=d.querySelector(`#a51OptAudioMasterVal`),Pt=d.querySelector(`#a51OptAudioSfxRange`),Ft=d.querySelector(`#a51OptAudioSfxVal`),It=d.querySelector(`#a51OptAudioAmbRange`),zt=d.querySelector(`#a51OptAudioAmbVal`),Bt=d.querySelector(`#a51OptAudioMusicRange`),Vt=d.querySelector(`#a51OptAudioMusicVal`),Ht=d.querySelector(`#a51OptPadStatus`),Ut=d.querySelector(`#a51PadBadge`),Wt=d.querySelector(`#a51StatusDot`),Gt=d.querySelector(`#a51ControlsHint`),Kt=d.querySelector(`#a51BottomBar`),qt=d.querySelector(`#a51AbortBtn`),Jt=d.querySelector(`#a51SectorLbl`),Yt=d.querySelector(`#a51Narrative`);function Xt(){return{cameraMode:Y.cameraMode,chaseDist:Y.chaseDist,chaseHeight:Y.chaseHeight,camStiffness:Y.camStiffness,camFov:Y.camFov,camRollLock:Y.camRollLock,speedFovKick:Y.speedFovKick}}function Qt(){return Y.phase===`mine`&&Y.cameraMode!==He.FIRST_PERSON}function $t(){Ie({lookMode:Y.lookMode,invertY:Y.invertY,sensitivity:Y.sensitivity,autoLevel:Y.autoLevel,medium:Math.min(4,Y.medium),...Xt(),audioMaster:Y.audioMaster,audioSfx:Y.audioSfx,audioAmbience:Y.audioAmbience,audioMusic:Y.audioMusic,audioHrtf:Y.audioHrtf})}function en(e,t=2.6){Y.statusMsg=e,Y.statusTimer=t}function tn(){L&&(Qt()?(A.root.visible=!0,A.root.parent!==L.scene&&L.scene.add(A.root),k.setMountMode(`third_person`,A.chinMount)):(A.root.visible=!1,k.setMountMode(`first_person`,L.scene)))}function nn(){if(!Y.maze)return null;let e=Y.currentFloor===1&&L&&L.carvedRig&&L.carvedRig.sdfField?(e,t)=>-L.carvedRig.sdfField.evalFullSDF(t[0],t[1],t[2]):Se;return t=>Ur(Y.maze,t,Y.anomalyState,e)}function rn(e,t=!0){let n=Object.values(He).includes(e)?e:He.FIRST_PERSON,r=Y.cameraMode!==He.FIRST_PERSON;Y.cameraMode=n,!r&&n!==He.FIRST_PERSON&&(Y.camState.initialized=!1,Y.camState.orbitYaw=.45,Y.camState.orbitPitch=.22),tn(),Y.phase===`mine`&&L&&(A.syncToShip(Y.pos,Y.basis),Y.camFrame=$e({camState:Y.camState,shipPos:Y.pos,shipVel:Y.vel,shipBasis:Y.basis,prefs:Xt(),dt:.016,sdfFn:nn()})),$t(),t&&en(`CAMERA VIEW: ${(Te[n]||`1st Person`).toUpperCase()}`,1.8),gn()}function an(e,t=!0){Y.lookMode=e===`locked`?`locked`:`tethered`,$t(),Y.lookMode===`tethered`?(document.pointerLockElement===f&&document.exitPointerLock?.(),en(`LOOK MODE: TETHERED (VIRTUAL STICK)`,1.8)):(Y.mouseActive=!1,t&&!Y.optionsOpen&&f.requestPointerLock?.(),en(`LOOK MODE: LOCKED (POINTER LOCK)`,1.8)),gn()}function on(){Y.invertY=!Y.invertY,$t(),en(Y.invertY?`PITCH Y-AXIS: INVERTED (FLIGHT STICK)`:`PITCH Y-AXIS: STANDARD (FPS)`,1.8),gn()}function sn(e){Y.optionsOpen=!!e,bt&&(bt.style.display=Y.optionsOpen?`block`:`none`),Y.optionsOpen&&document.pointerLockElement===f&&document.exitPointerLock?.(),gn()}function cn(e,t=10){if(!L)return;let n=0;for(let r of L.debrisPool)if(r.life<=0&&(r.mesh.position.set(e[0],e[1],e[2]),r.mesh.visible=!0,r.vel=[(Math.random()-.5)*24,(Math.random()-.5)*24,(Math.random()-.5)*24],r.life=1.2+Math.random()*.6,n++,n>=t))break}function ln(e){if(!Y.maze)return[0,1,0];let t=.28,n=Ur(Y.maze,[e[0]+t,e[1],e[2]],Y.anomalyState,Se)-Ur(Y.maze,[e[0]-t,e[1],e[2]],Y.anomalyState,Se),r=Ur(Y.maze,[e[0],e[1]+t,e[2]],Y.anomalyState,Se)-Ur(Y.maze,[e[0],e[1]-t,e[2]],Y.anomalyState,Se),i=Ur(Y.maze,[e[0],e[1],e[2]+t],Y.anomalyState,Se)-Ur(Y.maze,[e[0],e[1],e[2]-t],Y.anomalyState,Se),a=Math.hypot(n,r,i);return a<1e-4?[0,1,0]:[n/a,r/a,i/a]}function un(e){let t=ln(e);Y.wallArcs.push({pos:[e[0]+t[0]*.18,e[1]+t[1]*.18,e[2]+t[2]*.18],norm:t,age:0,life:.48+Math.random()*.14,seed:Math.random()*100}),Y.wallArcs.length>14&&Y.wallArcs.shift(),B&&B.triggerImpactDust(e,t,.95),J.playWallFizzle(e),J.playRockfallDebris(e,.8)}function dn(e){Y.renderMode=+(e===1),en(Y.renderMode===0?`RENDER STYLE: CINEMATIC PBR REALISM`:`RENDER STYLE: SKETCHBOOK INK`,1.8),gn()}function fn(e,t=!1){if(!jt[e])return;let n=Y.weapon;Y.weapon=e,!t&&n&&n!==e?(Ue(),k.startMorph(n,e,.28),J.playMorphStart(.28),en(`WEAPON MORPH // [${jt[e].key}] ${jt[e].label}`,1.5)):t&&k.startMorph(e,e,.01),gn()}function pn(e){z&&=(z.dispose(),null),B&&=(B.dispose(),null),L&&L.carvedRig&&L.carvedRig.dispose();let t=ve(e,Y.runSeed);Y.currentFloor=t.floor,Y.maze=t,Y.anomalyState=Br(t.anomaly),Y.radarTrail=[[...t.startPos]];for(let e of O.surfaceMaterials)e.uniforms&&e.uniforms.uHorizonBend&&(e.uniforms.uHorizonBend.value=0);if(L=Fn(t,O),L.scene.add(A.root),L.scene.add(M.group),L.carvedRig&&(t.floor===1||t.floor===2)){let e=L.carvedRig;z=Oi(e.graph,e.sdfField,Zt[t.floor]||Zt[1],{seed:Y.runSeed,maxDepth:2}),L.scene.add(z.group),B=ca({graph:e.graph,floorNum:t.floor,fixtures:e.fixtures,anomaly:t.anomaly,sdfField:e.sdfField,seed:Y.runSeed}),L.scene.add(B.group),typeof e.setFixtureFlickerFn==`function`&&e.setFixtureFlickerFn(B.getFixtureFlickerScale)}A.setEnvironment({1:`cheyenne`,2:`volcanic`,3:`ossuary`,4:`livingCore`,5:`livingCore`}[t.floor]||`cheyenne`),Y.pos=[...t.startPos],Y.vel=[0,0,0],Y.angVel=[0,0,0],Y.basis=fe(t.startFwd,[0,1,0]),Y.camState=Ye(Y.pos,Y.basis),tn(),A.syncToShip(Y.pos,Y.basis),Y.camFrame=$e({camState:Y.camState,shipPos:Y.pos,shipVel:Y.vel,shipBasis:Y.basis,prefs:Xt(),dt:.016,sdfFn:nn()}),Y.aimPoint=q.add(Y.pos,q.scale(Y.basis.fwd,60)),Y.aimHitKind=`horizon`,Y.drones=t.enemies.map(e=>({...e,pos:[...e.pos],home:[...e.home],shockCrawl:0})),Y.pickups=t.pickups.map(e=>({...e,pos:[...e.pos]})),Y.boss=t.boss?{...t.boss,pos:[...t.boss.pos],home:[...t.boss.home],shockCrawl:0}:null,Y.bolts=[],Y.wallArcs=[],Y.arcActiveT=0,Y.sealMaxHp=t.sealMaxHp,Y.sealHp=t.sealMaxHp,Y.sealAlive=!!t.sealPos,Y.portalUnlocked=!Y.sealAlive&&!Y.boss,Y.hellBlend=t.theme.hellBlend,Y.morph=t.theme.morph??0,Y.shaderFx={peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:.22,...t.theme.shaderFx||{}},Y.flareAge=99,Y.transitionFlash=.88,Y.archShimmer=.85,e===1?Y.archClear=.08:Y.archClear=1,Y.shield=Math.min(de.maxShield,Math.max(Y.shield,75)+20),Y.orbs=Math.min(12,Math.max(Y.orbs,6)+2),E.fov=Y.camFov||74,E.updateProjectionMatrix(),en(t.isBossFloor?`FLOOR 5/5 // LIVING CORE: ESCHER CUBE & ARCHON MALAKOR!`:`FLOOR ${t.floor}/5 // SHATTER THE SEAL TO OPEN THE WARP PORTAL`,3.8),J.setStratum(t.floor,`mine`),J.playWarpPortal(),gn()}function mn(e=.22){Y.morph=0,Y.shaderFx={peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:e}}function hn(e){Y.phase=e,Y.transitionFlash=.88,Y.bolts=[],Y.wallArcs=[],J.setStratum(Y.currentFloor||1,e),Kt&&(Kt.style.display=e===`credits`?`none`:`flex`),e===`boarding`?(Y.boardingTime=0,Y.shutterOpen=0,Y.canopySeal=0,Y.archClear=0,Y.hellBlend=0,mn(.18),Y.pos=[0,2.3,14],Y.basis=fe([0,.02,-1],[0,1,0]),E.fov=66,E.updateProjectionMatrix(),Ge.style.display=`inline-block`,Ge.textContent=`Skip Boarding [Space]`):e===`mine`?(Ge.style.display=`none`,pn(1)):e===`cascade`?(Ge.style.display=`none`,Y.walkPos=[0,2.25,13.5],Y.walkYaw=0,Y.walkPitch=.04,Y.cartZ=5.5,Y.lastCartClickZ=5.5,Y.cascadeTriggered=!1,Y.cascadeTimer=0,Y.portalScale=1,Y.hellBlend=.35,mn(.42),Y.pos=[...Y.walkPos],Y.basis=fe([0,.04,-1],[0,1,0]),E.fov=68,E.updateProjectionMatrix(),en(`LANDED AT GRAVITON CHAMBER // PUSH SAMPLE CART INTO BEAM`,4.2)):e===`cutscene`?(Ge.style.display=`inline-block`,Ge.textContent=`Next Scene [Space]`,Y.cutsceneIdx=0,Y.cutsceneT=0,Y.hellBlend=.12,mn(.26),E.fov=65,E.updateProjectionMatrix()):e===`credits`&&(Ge.style.display=`inline-block`,Ge.textContent=`Claim S-4 & Return [Space]`,Y.creditsScroll=0,Y.hellBlend=.18,mn(.32),E.fov=66,E.updateProjectionMatrix()),gn()}function gn(){if(ht.textContent=[`Ink: Auto (Stratum)`,`Ink: Warm Vellum`,`Ink: Obsidian`,`Ink: Hellfire`,`Ink: Bio-Alien`][Y.medium%5],ht.style.opacity=Y.renderMode===1?`1.0`:`0.58`,gt.textContent=Y.autoLevel?`Flight: Auto-Level`:`Flight: 6-DOF Zero-G`,Ke){let e=Te[Y.cameraMode]||`1st Person`,t=Y.cameraMode!==He.FIRST_PERSON;Ke.textContent=`Cam: ${e} [C]`,Ke.style.background=t?`rgba(16,62,48,0.94)`:`rgba(26,42,40,0.92)`,Ke.style.color=t?`#6ee7b7`:`#a7f3d0`,Ke.style.borderColor=t?`rgba(52,211,153,0.82)`:`rgba(110,231,183,0.45)`}if(qe&&(qe.textContent=Y.renderMode===0?`Style: PBR Realism [V]`:`Style: Sketchbook [V]`,qe.style.background=Y.renderMode===0?`rgba(16,44,62,0.92)`:`rgba(58,48,34,0.92)`,qe.style.color=Y.renderMode===0?`#7dd3fc`:`#fde68a`,qe.style.borderColor=Y.renderMode===0?`rgba(56,189,248,0.55)`:`rgba(253,230,138,0.55)`),We&&(Y.phase===`mine`?We.textContent=`LEVEL 3 // S-4 ABYSS • FLOOR ${Y.currentFloor}/5`:Y.phase===`cascade`?We.textContent=`LEVEL 3 // GRAVITON TEST CHAMBER`:Y.phase===`cutscene`?We.textContent=`LEVEL 3 // EPILOGUE ${Y.cutsceneIdx+1}/3`:Y.phase===`credits`?We.textContent=`CORONADO COWBOYS // CREDITS`:We.textContent=`LEVEL 3 // AREA 51: HANGAR 18`),Wt){let e=Y.phase===`mine`&&Y.morph>=.72,t=Y.phase===`mine`&&Y.hellBlend>.55;Wt.style.background=e?`#f472b6`:t?`#fb7185`:`#6ee7b7`,Wt.style.boxShadow=e?`0 0 12px #ec4899`:t?`0 0 10px #f43f5e`:`0 0 10px #6ee7b7`}Y.lookMode===`locked`?(_t.textContent=Y.pointerLocked?`Look: Locked (ESC)`:`Look: Locked (Click)`,_t.style.borderColor=Y.pointerLocked?`rgba(110,231,183,0.85)`:`rgba(253,230,138,0.65)`,_t.style.color=Y.pointerLocked?`#6ee7b7`:`#fde68a`):(_t.textContent=`Look: Tethered`,_t.style.borderColor=`rgba(110,231,183,0.45)`,_t.style.color=`#a7f3d0`),vt&&(vt.textContent=Y.invertY?`Invert Y: ON`:`Invert Y: OFF`,vt.style.borderColor=Y.invertY?`rgba(110,231,183,0.75)`:`rgba(232,225,209,0.24)`,vt.style.color=Y.invertY?`#6ee7b7`:`#d7cfbe`),Ut&&(Ut.style.display=Y.gamepadConnected?`inline-block`:`none`);let e=`background:#6ee7b7;color:#141312;border:1px solid #a7f3d0;`,n=`background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);`,r=[[Je,He.FIRST_PERSON],[Xe,He.CHASE],[Ze,He.WIDE],[Qe,He.ORBIT]];for(let[t,i]of r)t&&(t.style.cssText=`padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.cameraMode===i?e:n}`);if(rt&&(rt.value=String(Y.chaseDist)),it&&(it.textContent=`${Y.chaseDist.toFixed(1)}m`),at&&(at.value=String(Y.chaseHeight)),ot&&(ot.textContent=`${Y.chaseHeight.toFixed(2)}m`),st&&(st.value=String(Y.camStiffness)),ct&&(ct.textContent=`${Y.camStiffness.toFixed(1)}`),lt&&(lt.value=String(Y.camFov)),ut&&(ut.textContent=`${Math.round(Y.camFov)} deg`),dt&&(dt.textContent=Y.camRollLock?`Horizon Lock`:`6-DOF Follow`,dt.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.camRollLock?e:n}`),ft&&(ft.textContent=Y.speedFovKick?`ON`:`OFF`,ft.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.speedFovKick?e:n}`),pt&&mt&&(pt.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.renderMode===0?e:n}`,mt.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.renderMode===1?e:n}`),St&&Ct&&(St.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.lookMode===`tethered`?e:n}`,Ct.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.lookMode===`locked`?e:n}`),wt&&(wt.textContent=Y.invertY?`ON (Flight Stick)`:`OFF (FPS)`,wt.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.invertY?e:n}`),Tt&&(Tt.value=String(Y.sensitivity)),Et&&(Et.textContent=`${Y.sensitivity.toFixed(2)}x`),Dt&&(Dt.textContent=Y.autoLevel?`Auto-Level ON`:`6-DOF Zero-G`,Dt.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.autoLevel?e:n}`),Ot&&(Ot.textContent=Y.audioHrtf?`3D HRTF`:`Stereo`,Ot.style.cssText=`padding:3px 9px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;${Y.audioHrtf?e:n}`),Mt&&(Mt.value=String(Y.audioMaster)),Nt&&(Nt.textContent=`${Math.round(Y.audioMaster*100)}%`),Pt&&(Pt.value=String(Y.audioSfx)),Ft&&(Ft.textContent=`${Math.round(Y.audioSfx*100)}%`),It&&(It.value=String(Y.audioAmbience)),zt&&(zt.textContent=`${Math.round(Y.audioAmbience*100)}%`),Bt&&(Bt.value=String(Y.audioMusic)),Vt&&(Vt.textContent=`${Math.round(Y.audioMusic*100)}%`),Ht&&(Ht.textContent=Y.gamepadConnected?`GAMEPAD ACTIVE: ${Y.gamepadId}`:`GAMEPAD: Plug in or press any button to activate`,Ht.style.color=Y.gamepadConnected?`#6ee7b7`:`#9a9282`),Gt){if(Y.phase===`cascade`)Gt.innerHTML=`
          <div>W/S/A/D or L-Stick: Walk &amp; Push Test Cart into Beam</div>
          <div>Mouse / R-Stick: Look Around | V Style | I Invert Y | O Options</div>
        `;else{let e=Y.gamepadConnected?`Gamepad: L-Stick Move | R-Stick Aim | LB/RB Roll | RT/LT Fire | A/B Up/Down`:Y.lookMode===`locked`?`Look: Locked Pointer (Click Canvas to Lock, ESC Unlocks) | I Invert Y | O Options`:`Look: Tethered Virtual Stick (Move from Center to Turn) | I Invert Y | O Options`;Gt.innerHTML=`
          <div>1-4 / Scroll Weapons | Hold LMB Fire | W/S/A/D/Q/E 6-DOF | [C] Cam | [V] Style</div>
          <div>${e}</div>
        `}}Y.phase===`boarding`?(Jt.style.color=`#6ee7b7`,Y.boardingTime<3.4?(Jt.textContent=`GROOM DRY LAKE // TOUCHDOWN COMPLETE`,Yt.textContent=`Parked ${t} outside Hangar 18. Blast shutters grinding open into Sector S-4.`):Y.boardingTime<7.4?(Jt.textContent=`HANGAR 18 // S-4 "LENTICULAR" TEST ARTICLE`,Yt.textContent=`Walking past your parked jet toward the hovering Element-115 lenticular disc. Three gravity cones hum beneath its hull.`):(Jt.textContent=`S-4 ARCHED DOME SEALED // LAUNCH CHUTE OPENING`,Yt.textContent=`Dark curved arches begin phasing transparent as alien symbols ignite along their rims. Dropping into Floor 1.`)):Y.phase===`mine`&&Y.maze?(Jt.textContent=Y.maze.theme.name,Jt.style.color=Y.morph>=.72?`#f472b6`:Y.hellBlend>.55?`#fb923c`:`#6ee7b7`,Y.maze.isBossFloor?Yt.textContent=Y.boss&&Y.boss.alive?`BOSS FIGHT: Destroy ARCHON MALAKOR guarding the Portal to Hell! Grab side Element-115 crystals to recharge Shields & Orbs.`:`ARCHON MALAKOR DESTROYED! Fly straight into the stabilized emerald Portal to land at the Graviton Containment Chamber.`:Yt.textContent=Y.sealAlive?`${Y.maze.theme.subtitle} Follow the waypoint chevron to the Seal Lock.`:`FLOOR ${Y.currentFloor} WARP PORTAL OPEN! Follow the emerald waypoint chevron and fly straight through the swirling portal.`):Y.phase===`cascade`?(Jt.style.color=Y.cascadeTriggered?`#fb923c`:`#6ee7b7`,Y.cascadeTriggered?(Jt.textContent=`WARNING // DIMENSIONAL CASCADE IN PROGRESS`,Yt.textContent=`Element-115 sample locked into the Graviton Containment Beam! Dimensional feedback collapsing the Portal to Hell...`):(Jt.textContent=`GRAVITON SPECTROMETER // TEST CHAMBER C-33/A`,Yt.textContent=`S-4 docked. Walk behind the Element-115 Sample Cart on the steel rails and push it forward (W) into the vertical beam to seal the Hell Portal.`)):Y.phase===`cutscene`&&(Jt.style.color=`#6ee7b7`,Y.cutsceneIdx===0?(Jt.textContent=`EPILOGUE I // VAULT 18: DIMENSIONAL EQUILIBRIUM`,Yt.textContent=`With the Hell Portal sealed, the inverted USS Enterprise (CVN-65) drifts silently above the cooling abyss.`):Y.cutsceneIdx===1?(Jt.textContent=`EPILOGUE II // GROOM DRY LAKE, 04:18 LOCAL`,Yt.textContent=`Hangar 18 blast shutters grind shut behind your parked ${t}. Nevada desert stillness returns.`):(Jt.textContent=`EPILOGUE III // SECTOR S-4 EYES-ONLY ARCHIVE`,Yt.textContent=`INCIDENT 115-B CLOSED. Press SPACE, A, or Click to roll credits.`))}function _n(e,t,n,r=!1){if(Y.combatHeat=Math.min(1,(Y.combatHeat||0)+.28),t===`seal`&&Y.sealAlive){let e=Y.maze?.sealPos||null;Y.sealHp=Math.max(0,Y.sealHp-n),Y.screenShake=.42,r?J.playElectricCrawlHit(e):J.playHit(!1,e),Y.sealHp<=0?(Y.sealAlive=!1,Y.portalUnlocked=!0,Y.transitionFlash=.65,Y.score+=2500,cn(Y.maze.sealPos,20),J.playKill(!1,e),J.playRockfallDebris(e,1.3),en(`FLOOR ${Y.currentFloor} SEAL SHATTERED! ENTER THE EMERALD WARP PORTAL!`,4.8)):en(`FLOOR ${Y.currentFloor} SEAL INTEGRITY: ${Math.round(Y.sealHp/Y.sealMaxHp*100)}%`,1.4)}else if(t===`boss`&&Y.boss&&Y.boss.alive){let e=Y.boss.pos,t=Y.boss.phase;Y.boss.hp=Math.max(0,Y.boss.hp-n),Y.boss.hitT=1,r&&(Y.boss.shockCrawl=1),Y.screenShake=.48,Y.combatHeat=1;let i=Y.boss.hp/Y.boss.maxHp<=.32?3:Y.boss.hp/Y.boss.maxHp<=.66?2:1;i>t?(Y.boss.phase=i,J.playBossPhase(i,e)):r?J.playElectricCrawlHit(e):J.playHit(!1,e),Y.boss.hp<=0&&(Y.boss.alive=!1,Y.bossDefeated=!0,Y.portalUnlocked=!0,Y.transitionFlash=.92,Y.score+=1e4,cn(Y.boss.pos,32),J.playKill(!0,e),en(`ARCHON MALAKOR BANISHED! FLY INTO THE EMERALD PORTAL TO LAND!`,6))}else if(t===`drone`&&e&&e.alive){let t=e.pos;e.hp-=n,e.hitT=1,r&&(e.shockCrawl=1),e.hp<=0?(e.alive=!1,Y.dronesDestroyed++,Y.score+=e.type===2?1e3:600,Y.screenShake=.45,cn(t,10),J.playKill(e.type===2||Y.morph>.5,t),en(e.type===2?`ABYSSAL SENTINEL BANISHED`:`S-4 SECURITY DRONE DESTROYED`,1.6)):r?J.playElectricCrawlHit(t):J.playHit(!1,t)}}function vn(e=null){if(Y.phase!==`mine`)return;let t=e||Y.weapon,n=jt[t]||jt.lance;if(t===`orb`){yn();return}if(Y.fireCooldown>0||Y.flux<1.5)return;Ue(),Y.fireCooldown=n.cooldown,Y.flux=Math.max(0,Y.flux-(t===`prism`?3:1.2)),Y.gunSide*=-1;let r=Y.gunSide;r<0?Y.recoilL=1:Y.recoilR=1,Y.recoil=t===`prism`?1.15:.65;let i=e=>{if(Qt()&&Y.aimPoint){let t=q.sub(Y.aimPoint,e);if(q.len(t)>2)return q.norm(t)}return Y.basis.fwd};if(t===`lance`){let e=k.getMuzzleWorld(r,Y.pos,Y.basis,`lance`),t=i(e);Y.bolts.length>=26&&Y.bolts.shift(),Y.bolts.push({pos:e,vel:q.scale(t,n.speed),kind:`lance`,side:r,r:.44,dmg:n.dmg,life:2,age:0,seed:Math.random()*100}),J.playLanceFire(r)}else if(t===`arc`){Y.arcActiveT=.22;let e=null,t=null,r=999,i=(n,i,a,o=46)=>{let s=q.sub(n,Y.pos),c=q.len(s);if(c<1.5||c>o)return;let l=q.dot(q.scale(s,1/c),Y.basis.fwd);if(l>.8){let o=c*(1.25-l);o<r&&(r=o,e={pos:n,obj:i},t=a)}};for(let e of Y.drones)e.alive&&i(e.pos,e,`drone`);if(Y.boss&&Y.boss.alive&&i(Y.boss.pos,Y.boss,`boss`,65),Y.sealAlive&&Y.maze?.sealPos&&i(Y.maze.sealPos,null,`seal`,52),e)Y.arcTargetPos=[...e.pos],_n(e.obj,t,n.dmg,!0);else{let e=nn(),t=[...Y.pos];for(let n=0;n<34;n++)if(t=q.add(t,q.scale(Y.basis.fwd,1.1)),e&&e(t)<.25){un(t);break}Y.arcTargetPos=t}J.playPhaseArc()}else if(t===`prism`){let e=k.getMuzzleWorld(0,Y.pos,Y.basis,`prism`),t=i(e);for(let[r,i]of[[0,0],[.16,.05],[-.16,.05],[.1,-.12],[-.1,-.12]]){let a=q.norm(q.add(q.add(t,q.scale(Y.basis.right,r)),q.scale(Y.basis.up,i)));Y.bolts.length>=26&&Y.bolts.shift(),Y.bolts.push({pos:[...e],vel:q.scale(a,n.speed),kind:`prism`,r:.38,dmg:n.dmg,bounces:2,life:2.2,age:0,seed:Math.random()*100})}J.playPrismFire()}}function yn(){if(Y.phase!==`mine`||Y.orbCooldown>0||Y.orbs<=0)return;Ue(),Y.orbCooldown=jt.orb.cooldown,Y.orbs--,Y.recoil=1.35;let e=k.getMuzzleWorld(0,Y.pos,Y.basis,`orb`),t=Y.basis.fwd;if(Qt()&&Y.aimPoint){let n=q.sub(Y.aimPoint,e);q.len(n)>2&&(t=q.norm(n))}Y.bolts.length>=26&&Y.bolts.shift(),Y.bolts.push({pos:e,vel:q.scale(t,jt.orb.speed),kind:`orb`,r:.68,dmg:jt.orb.dmg,life:3.1,age:0,seed:Math.random()*100}),J.playOrbFire()}function bn(){Y.phase===`mine`&&(Ue(),Y.flarePos=q.add(Y.pos,q.scale(Y.basis.fwd,3)),Y.flareAge=0,en(`CHALK PHASE FLARE DEPLOYED`,1.6),J.playFlare())}function xn(){Y.phase===`cutscene`?Y.cutsceneIdx<2?(Y.cutsceneIdx++,Y.cutsceneT=0,Y.transitionFlash=.75,gn()):hn(`credits`):Y.phase===`credits`&&Sn()}function Sn(e={}){if(Y.destroyed)return;let t={score:Y.score+18e3,dronesDestroyed:Y.dronesDestroyed,elapsedSec:Math.round(Y.time),seed:Y.runSeed,revealId:`resonance_cascade_complete`,...e};Kn(),c(t)}function Cn(e,t,n,r,i,a){e.moveTo(t-r,n),e.lineTo(t-r,n-a),e.bezierCurveTo(t-r,n-i*.88,t-r*.34,n-i*1.03,t,n-i),e.bezierCurveTo(t+r*.34,n-i*1.03,t+r,n-i*.88,t+r,n-a),e.lineTo(t+r,n),e.quadraticCurveTo(t,n-i*.035,t-r,n),e.closePath()}function wn(e,t,n,r,i,a){if(a<.22){let r=a/.22;return{x:e-n,y:t-i*r,ang:-Math.PI*.5}}if(a>.78){let r=(a-.78)/.22;return{x:e+n,y:t-i*(1-r),ang:Math.PI*.5}}let o=(a-.22)/.56,s=Math.PI*(1-o),c=e+Math.cos(s)*n,l=r-i,u=Math.sin(s),d=t-i-Math.max(0,u)**.82*l,f=Math.sin(s)*n,p=-.82*Math.max(.02,u)**-.18*Math.cos(s)*l;return{x:c,y:d,ang:Math.atan2(p,f)}}function Tn(){let e=m.width,n=m.height;h.clearRect(0,0,e,n);let i=Math.floor(Y.time*12),a=1.25,o=Y.time*.72%1,s=Math.exp(-(((o-.14)*14)**2))+.68*Math.exp(-(((o-.31)*16)**2)),c=Y.medium===0?Y.hellBlend:+(Y.medium===3||Y.medium===4),l=Y.medium===0?Math.max(0,Math.min(1,(Y.morph-.45)/.55)):+(Y.medium===4),u=Y.renderMode===0||Y.medium===2||c>.52||l>.35,d=u?`rgba(235, 224, 206, 0.90)`:`rgba(20, 19, 22, 0.92)`,f=u?`rgba(235, 224, 206, 0.34)`:`rgba(20, 19, 22, 0.34)`,p=l>.25?`rgba(${Math.round(14+l*14)}, ${Math.round(13-l*5)}, ${Math.round(16+l*18)}, 0.92)`:u?`rgba(12, 16, 22, 0.88)`:`rgba(26, 25, 29, 0.90)`,g=u?`rgba(10, 14, 20, 0.84)`:`rgba(234, 227, 210, 0.90)`,_=92+c*158,v=235-c*90,y=188-c*122,b=.5+.5*Math.sin(Y.time*2.2+s*1.4),x=244*(1-b*.72)+b*.72*48,S=66*(1-b*.72)+b*.72*245,C=168*(1-b*.72)+b*.72*216,w=Math.round(_*(1-l)+x*l),T=Math.round(v*(1-l)+S*l),D=Math.round(y*(1-l)+C*l),O=`rgba(${w}, ${T}, ${D}, ${Math.min(1,.9+s*.1*l).toFixed(2)})`,k=`rgba(${w}, ${T}, ${D}, ${(.34+s*.28*l).toFixed(2)})`,A=u?O:`rgba(22, 21, 24, 0.82)`,j=e*.5,M=n*.5;if(Y.phase===`boarding`){if(Y.canopySeal>.01){h.save(),h.globalAlpha=Y.canopySeal,h.strokeStyle=d,h.lineWidth=Math.max(2.2,e*.0028),h.beginPath(),Cn(h,j,n*.86,e*.29,n*.77,n*.25),h.stroke(),h.strokeStyle=O,h.fillStyle=O,h.lineWidth=1.4;for(let t=0;t<11;t++){let r=wn(j,n*.86,e*.298,n*.78,n*.25,.14+t/10*.72);_a(h,r.x,r.y,r.ang,Math.max(6,e*.0068),t,i,300+t*17)}h.restore()}}else if(Y.phase===`mine`&&Y.maze){let t=Qt(),r=t?(Math.random()-.5)*Y.screenShake*8:-q.dot(Y.vel,Y.basis.right)*.85+(Math.random()-.5)*Y.screenShake*10,o=t?(Math.random()-.5)*Y.screenShake*8:q.dot(Y.vel,Y.basis.up)*.85+Y.recoil*4.5+(Math.random()-.5)*Y.screenShake*10;if(h.save(),h.translate(r,o),!t){let t=n*.84,r=[{ax:j,by:t,hw:e*.295,hh:n*.77,sh:n*.22,glyphs:13,seedBase:100},{ax:j-e*.445,by:t+n*.04,hw:e*.115,hh:n*.64,sh:n*.18,glyphs:7,seedBase:200},{ax:j+e*.445,by:t+n*.04,hw:e*.115,hh:n*.64,sh:n*.18,glyphs:7,seedBase:300}];h.save(),h.fillStyle=p,h.beginPath(),h.rect(-60,-60,e+120,n+120);for(let e of r)Cn(h,e.ax,e.by,e.hw,e.hh,e.sh);if(h.fill(`evenodd`),l>.05){let t=h.createLinearGradient(j-e*.36,n*.8,j+e*.36,n);t.addColorStop(0,`rgba(244, 63, 142, ${(.12*l).toFixed(3)})`),t.addColorStop(.35,`rgba(139, 92, 246, ${(.14*l*(.7+.3*s)).toFixed(3)})`),t.addColorStop(.68,`rgba(34, 245, 208, ${(.14*l*(.7+.3*s)).toFixed(3)})`),t.addColorStop(1,`rgba(244, 63, 142, ${(.12*l).toFixed(3)})`),h.fillStyle=t,h.fillRect(0,n*.81,e,n*.22)}h.strokeStyle=u?`rgba(235, 224, 206, 0.14)`:`rgba(235, 228, 212, 0.18)`,h.lineWidth=1;for(let t of[-1,1]){let r=j+t*e*.312;for(let e=n*.18;e<n*.82;e+=18)ha(h,r-8,e,r+8,e+8,i,40+Math.floor(e),a*.4,1)}h.restore();let o=Math.max(0,1-Y.archClear)+Y.archShimmer*.26;if(o>.015){h.save();for(let e of r){h.save(),h.beginPath(),Cn(h,e.ax,e.by,e.hw,e.hh,e.sh),h.clip();let t=e.by-e.hh+Y.archClear*e.hh;Y.archClear<.99&&(h.fillStyle=p,h.globalAlpha=Math.min(.92,(1-Y.archClear)*1.15),h.fillRect(e.ax-e.hw-10,t,e.hw*2+20,e.by-t+20)),h.globalAlpha=Math.min(.85,o*1.2),h.strokeStyle=O,h.lineWidth=2.2,ha(h,e.ax-e.hw,t,e.ax+e.hw,t,i,e.seedBase+9,a*1.4,2),h.restore()}h.restore()}let c=Math.max(6.5,Math.min(11.5,e*.0074));for(let t of r){h.strokeStyle=k,h.lineWidth=Math.max(4.5,e*(.0042+.0022*s*l)),h.beginPath(),Cn(h,t.ax,t.by,t.hw+2,t.hh+2,t.sh),h.stroke(),h.strokeStyle=d,h.lineWidth=Math.max(1.8,e*.002),h.beginPath(),Cn(h,t.ax,t.by,t.hw,t.hh,t.sh),h.stroke(),h.lineWidth=Math.max(1.25,e*.0012);for(let e=0;e<t.glyphs;e++){let n=.08+e/Math.max(1,t.glyphs-1)*.84,r=wn(t.ax,t.by,t.hw+c*1.45,t.hh+c*1.45,t.sh,n);if(l>.05){let n=.5+.5*Math.sin(Y.time*3.1+e*.72+t.seedBase*.03),r=`rgb(${Math.round(w*(1-n*.55)+n*.55*42)},${Math.round(T*(1-n*.55)+n*.55*250)},${Math.round(D*(1-n*.55)+n*.55*224)})`;h.strokeStyle=r,h.fillStyle=r}else h.strokeStyle=O,h.fillStyle=O;h.globalAlpha=Math.min(1,.72+.28*Math.sin(Y.time*2.8+e*.9+t.seedBase)+s*.22*l),_a(h,r.x,r.y,r.ang,c*(1+s*.09*l),e+t.seedBase,i,t.seedBase+e*19)}h.globalAlpha=1}}let c=n*.815,m=Math.min(e,n)*.062,_=c+m*1.15;if(t){h.fillStyle=`rgba(12, 16, 20, 0.56)`,h.strokeStyle=`rgba(110, 231, 183, 0.24)`,h.lineWidth=1;let e=m*6.4,t=m*2.15;h.beginPath(),h.roundRect?.(j-e*.5,_-t*.5,e,t,10)||h.rect(j-e*.5,_-t*.5,e,t),h.fill(),h.stroke()}else{h.strokeStyle=O,h.lineWidth=1.5+s*.8*l,ga(h,j,n*1.18,e*.33,n*.38,Math.PI*1.24,Math.PI*1.76,i,53,a*.7,1);let t=Math.min(1,q.len(Y.vel)/18);for(let n=-1;n<=1;n++){let r=j+n*e*.185,i=c+Math.abs(n)*24+22;h.strokeStyle=O,h.lineWidth=1.4,h.beginPath(),h.arc(r,i,6.5+t*2.2,0,Math.PI*2),h.stroke(),(t>.12||Math.sin(Y.time*4+n)>0)&&(h.fillStyle=O,h.beginPath(),h.arc(r,i,3+t*1.5,0,Math.PI*2),h.fill())}}if(h.strokeStyle=O,h.lineWidth=1.5,h.beginPath(),h.arc(j,_,m,0,Math.PI*2),h.stroke(),h.strokeStyle=k,h.lineWidth=1,ha(h,j-m,_,j+m,_,i,141,a*.4,1),ha(h,j,_-m,j,_+m,i,147,a*.4,1),Y.radarTrail&&Y.radarTrail.length>1){h.save(),h.beginPath(),h.arc(j,_,m*.92,0,Math.PI*2),h.clip();let e=.014;h.strokeStyle=`rgba(110, 231, 183, 0.52)`,h.lineWidth=1.25,h.beginPath();let t=!1;for(let n=0;n<Y.radarTrail.length;n++){let r=Y.radarTrail[n],i=n>0?Y.radarTrail[n-1]:null;i&&q.len(q.sub(r,i))>40&&(t=!1);let a=q.sub(r,Y.pos),o=q.dot(a,Y.basis.right),s=q.dot(a,Y.basis.fwd),c=j+o*m*e,l=_-s*m*e;t?h.lineTo(c,l):(h.moveTo(c,l),t=!0)}h.stroke(),h.restore()}let v=(e,t,n)=>{let r=q.sub(e,Y.pos),i=q.dot(r,Y.basis.right),a=q.dot(r,Y.basis.up),o=q.dot(r,Y.basis.fwd),s=.014,c=j+Math.max(-m*.85,Math.min(m*.85,i*m*s)),l=_-Math.max(-m*.85,Math.min(m*.85,a*m*s));h.fillStyle=t,h.globalAlpha=o>=0?.95:.42,h.beginPath(),h.arc(c,l,n,0,Math.PI*2),h.fill(),h.globalAlpha=1};for(let e of Y.drones)e.alive&&v(e.pos,e.type===2?`#fb7185`:`#e8e1d1`,2.9);for(let e of Y.pickups)e.collected||v(e.pos,`#38bdf8`,2.8);Y.sealAlive&&Y.maze.sealPos&&v(Y.maze.sealPos,`#f97316`,4.5),Y.boss&&Y.boss.alive&&v(Y.boss.pos,`#ef4444`,5.2),v(Y.maze.portalPos,Y.portalUnlocked?`#34d399`:`#a855f7`,4.6),h.fillStyle=`#f0e9d8`,h.font=`700 ${Math.max(10,Math.floor(e*.0104))}px ui-monospace, Menlo, monospace`,h.textAlign=`right`,h.fillText(`SHLD ${Math.round(Y.shield)}`,j-m-14,_-9),h.fillText(`E115 ${Math.round(Y.flux)}`,j-m-14,_+11),h.textAlign=`left`;let y=Y.drones.filter(e=>e.alive).length;h.fillText(`ORBS ${Y.orbs}  HOST ${y}`,j+m+14,_-9),h.fillStyle=Y.portalUnlocked?`#6ee7b7`:l>.35?`#f472b6`:`#fb923c`,h.fillText(`FLOOR ${Y.currentFloor}/5`,j+m+14,_+11);let b=Math.max(9,Math.floor(e*.0086));h.font=`700 ${b}px ui-monospace, Menlo, monospace`,h.textAlign=`center`;let x=Math.max(66,Math.floor(e*.062)),S=j-(x*4+18)*.5,C=c-22;At.forEach((e,t)=>{let n=jt[e],r=Y.weapon===e,i=S+t*(x+6);h.fillStyle=r?`rgba(18, 36, 48, 0.92)`:`rgba(10, 14, 20, 0.65)`,h.fillRect(i,C,x,18),h.strokeStyle=r?n.col:`rgba(200, 215, 230, 0.25)`,h.lineWidth=r?1.6:1,h.strokeRect(i,C,x,18),h.fillStyle=r?n.col:`rgba(200, 215, 230, 0.58)`,h.fillText(`[${n.key}] ${n.short}`,i+x*.5,C+12.5)});let N=Y.maze.anomaly,P=Y.anomalyState,F=Y.boss&&Y.boss.alive?Y.boss.pos:Y.sealAlive&&Y.maze.sealPos?Y.maze.sealPos:Y.maze.portalPos,I=Y.boss&&Y.boss.alive?`ARCHON MALAKOR`:Y.sealAlive?`SHOOT SEAL LOCK`:Y.maze.isBossFloor?`LAND AT CHAMBER`:`FLOOR ${Y.currentFloor} WARP PORTAL`;if(N&&P&&!(Y.boss&&Y.boss.alive)&&(N.type===`five_corner`&&Y.sealAlive&&!P.unlockedBay5?(F=N.outerHintPos||(N.corners&&N.corners[0]?N.corners[0].pos:F),I=P.hintActive&&P.hintText?P.hintText:`5-CORNER RING // ROUND CORNERS (${P.sectorPhase+1}/5)`):N.type===`monolith_portal`?Y.sealAlive&&!P.inVault?(F=N.doorPos,I=P.hintActive&&P.hintText?P.hintText:`ENTER MONOLITH FRONT FACE`):!Y.sealAlive&&P.inVault&&(F=N.returnDoorPos,I=`EXIT MONOLITH VAULT`):N.type===`klein_corridor`&&!Y.sealAlive&&!P.portalRevealed&&(F=Y.maze.portalPos,I=P.hintText||(P.parity===1?`KLEIN INVERTED // ROLL 180° [Q/E]`:`FLY THROUGH KLEIN CORRIDOR`))),F){let t=q.sub(F,Y.pos),r=Math.round(q.len(t)),i=q.dot(t,Y.basis.right),a=q.dot(t,Y.basis.up),o=q.dot(t,Y.basis.fwd),s=Math.atan2(-a,i),c=Math.min(e,n)*.145,l=j+Math.cos(s)*c,u=M+Math.sin(s)*c,d=Y.portalUnlocked?`#34d399`:`#fb923c`;(o<0||Math.hypot(i,a)>Math.max(4,o*.32))&&(h.save(),h.translate(l,u),h.rotate(s),h.strokeStyle=d,h.fillStyle=d,h.lineWidth=2,h.beginPath(),h.moveTo(9,0),h.lineTo(-6,-6),h.lineTo(-3,0),h.lineTo(-6,6),h.closePath(),h.fill(),h.restore());let f=Math.max(10,Math.floor(e*.0098));h.font=`700 ${f}px ui-monospace, Menlo, monospace`;let p=`${I} // ${r}M`,m=h.measureText(p).width,_=n*.12;h.fillStyle=g,h.fillRect(j-m*.5-12,_-f,m+24,f+11),h.strokeStyle=d,h.lineWidth=1.4,h.strokeRect(j-m*.5-12,_-f,m+24,f+11),h.fillStyle=d,h.textAlign=`center`,h.fillText(p,j,_+1)}if(Y.boss&&Y.boss.alive){let t=Math.min(420,e*.38),r=j-t*.5,i=n*.155,a=Math.max(0,Y.boss.hp/Y.boss.maxHp);h.fillStyle=`rgba(14,12,14,0.90)`,h.fillRect(r-4,i-4,t+8,22),h.fillStyle=Y.boss.phase===3?`#f43f5e`:Y.boss.phase===2?`#f97316`:`#fb923c`,h.fillRect(r,i,t*a,14),h.strokeStyle=`#f0e9d8`,h.lineWidth=1.4,h.strokeRect(r-4,i-4,t+8,22),h.fillStyle=`#f0e9d8`,h.font=`700 ${Math.max(10,Math.floor(e*.0095))}px ui-monospace, Menlo, monospace`,h.textAlign=`center`,h.fillText(`ARCHON MALAKOR (PHASE ${Y.boss.phase}) • ${Math.ceil(Y.boss.hp)}/${Y.boss.maxHp}`,j,i+14+16)}let L=j,R=M,z=!0;t&&Y.aimPoint&&(Pn.set(Y.aimPoint[0],Y.aimPoint[1],Y.aimPoint[2]),Pn.project(E),Pn.z<1?(L=(Pn.x*.5+.5)*e,R=(-Pn.y*.5+.5)*n,L=Math.max(e*.08,Math.min(e*.92,L)),R=Math.max(n*.12,Math.min(n*.86,R))):z=!1);let B=Math.min(e,n)*.026;if(z){let e=t&&Y.aimHitKind===`target`;h.strokeStyle=e?`#fb923c`:A,h.lineWidth=e?2.1:1.65,ga(h,L,R,B*1.15,B*1.15,-.5,.5,i,201,a*.4,1),ga(h,L,R,B*1.15,B*1.15,Math.PI-.5,Math.PI+.5,i,207,a*.4,1),h.beginPath(),h.arc(L,R,B*.28,0,Math.PI*2),h.stroke(),t&&(h.fillStyle=e?`#fb923c`:`#6ee7b7`,h.beginPath(),h.arc(L,R,2.2,0,Math.PI*2),h.fill());let n=q.dot([0,1,0],Y.basis.right),r=q.dot([0,1,0],Y.basis.up),o=Math.atan2(-r,n);ha(h,L+B*1.5*Math.cos(o),R+B*1.5*Math.sin(o),L+B*2.1*Math.cos(o),R+B*2.1*Math.sin(o),i,221,a*.4,1)}if(Y.lookMode===`tethered`&&!Y.pointerLocked&&!Y.optionsOpen&&Y.cameraMode!==He.ORBIT){let t=Math.min(e,n)*.085;if(h.save(),h.strokeStyle=f,h.lineWidth=1.1,h.setLineDash([4,5]),h.beginPath(),h.arc(j,M,t,0,Math.PI*2),h.stroke(),h.setLineDash([]),Y.mouseActive){let t=Le(Y.mouseX,Y.mouseY,{invertY:Y.invertY,sensitivity:Y.sensitivity});if(t.deflected){let r=j+t.clampedX*(e*.44),o=M+t.clampedY*(n*.44);h.strokeStyle=O,h.lineWidth=1.45,ha(h,j,M,r,o,i,239,a*.55,1),h.beginPath(),h.arc(r,o,5.2,0,Math.PI*2),h.stroke()}}h.restore()}else if(Y.lookMode===`locked`&&!Y.pointerLocked&&!Y.optionsOpen&&!Y.gamepadConnected){let t=`CLICK CANVAS TO LOCK CURSOR [ESC UNLOCKS]`,n=Math.max(10,Math.floor(e*.0102));h.font=`700 ${n}px ui-monospace, Menlo, monospace`;let r=h.measureText(t).width,i=M-B*2.9;h.fillStyle=g,h.fillRect(j-r*.5-10,i-n+1,r+20,n+9),h.strokeStyle=d,h.lineWidth=1.1,h.strokeRect(j-r*.5-10,i-n+1,r+20,n+9),h.fillStyle=d,h.textAlign=`center`,h.fillText(t,j,i+2)}if(Y.statusTimer>0){let t=Math.max(12,Math.floor(e*.0122));h.font=`700 ${t}px ui-monospace, Menlo, monospace`;let r=h.measureText(Y.statusMsg).width,i=Y.boss&&Y.boss.alive?n*.265:n*.21;h.fillStyle=g,h.fillRect(j-r*.5-16,i-t,r+32,t+14),h.strokeStyle=d,h.lineWidth=1.4,h.strokeRect(j-r*.5-16,i-t,r+32,t+14),h.fillStyle=d,h.textAlign=`center`,h.fillText(Y.statusMsg,j,i+2)}h.restore()}else if(Y.phase===`cascade`){h.save(),h.strokeStyle=A,h.lineWidth=1.5,ha(h,j-8,M,j-2,M,i,401,a*.4,1),ha(h,j+2,M,j+8,M,i,405,a*.4,1),ha(h,j,M-8,j,M-2,i,409,a*.4,1),ha(h,j,M+2,j,M+8,i,413,a*.4,1);let t=Math.max(0,Math.min(1,(5.5-Y.cartZ)/10.7)),r=Y.cascadeTriggered?Y.cascadeTimer<3.6?`DIMENSIONAL CASCADE // PORTAL IMPLODING!`:`PORTAL SEALED // CONTAINMENT RESTORED`:`PUSH TEST CART INTO BEAM (WALK FORWARD [W]) • ${Math.round(t*100)}%`,o=Math.max(12,Math.floor(e*.0135));h.font=`700 ${o}px ui-monospace, Menlo, monospace`;let s=h.measureText(r).width,c=n*.14;h.fillStyle=g,h.fillRect(j-s*.5-18,c-o,s+36,o+16),h.strokeStyle=Y.cascadeTriggered?`#fb923c`:`#34d399`,h.lineWidth=1.6,h.strokeRect(j-s*.5-18,c-o,s+36,o+16),h.fillStyle=d,h.textAlign=`center`,h.fillText(r,j,c+2),h.restore()}else if(Y.phase===`cutscene`){h.save();let r=n*.11;h.fillStyle=`rgba(12, 11, 12, 0.94)`,h.fillRect(0,0,e,r),h.fillRect(0,n-r,e,r);let i=[{head:`VAULT 18 // USS ENTERPRISE (CVN-65?)`,lines:[`The dimensional cascade sealed the rift below Nevada.`,`Above the cooling mist, your own carrier hangs upside down in impossible silence.`]},{head:`GROOM DRY LAKE // 04:18 LOCAL`,lines:[`Hangar 18 blast shutters lock closed behind your parked ${t}.`,`The alkali flats return to stillness before sunrise.`]},{head:`EYES ONLY // SECTOR S-4 INCIDENT 115-B`,lines:[`PORTAL STATUS: SEALED. ELEMENT-115 LENTICULAR CRAFT RETAINED FOR EVALUATION.`,`OFFICIAL PUBLIC BRIEFING: HIGH-ALTITUDE WEATHER BALLOON.`]}],a=i[Y.cutsceneIdx]||i[0],o=Math.max(14,Math.floor(e*.017)),s=Math.max(11,Math.floor(e*.0112));h.font=`700 ${o}px ui-monospace, Menlo, monospace`;let c=h.measureText(a.head).width;h.font=`600 ${s}px ui-monospace, Menlo, monospace`;let l=a.lines.reduce((e,t)=>Math.max(e,h.measureText(t).width),0),u=Math.min(e*.88,Math.max(c,l)+56),d=Y.cutsceneIdx===2?114:94,f=Y.cutsceneIdx===2?M-d*.5:r+16;h.fillStyle=`rgba(234, 227, 210, 0.94)`,h.fillRect(j-u*.5,f,u,d),h.strokeStyle=`#141312`,h.lineWidth=2,h.strokeRect(j-u*.5,f,u,d),h.fillStyle=`#141312`,h.textAlign=`center`,h.font=`700 ${o}px ui-monospace, Menlo, monospace`,h.fillText(a.head,j,f+32),h.font=`600 ${s}px ui-monospace, Menlo, monospace`,a.lines.forEach((e,t)=>{h.fillText(e,j,f+58+t*20)}),h.restore()}else if(Y.phase===`credits`){h.save(),h.fillStyle=`rgba(12, 11, 13, 0.68)`,h.fillRect(0,0,e,n);let t=[{txt:`CORONADO COWBOYS`,big:!0,col:`#fde68a`},{txt:`LEVEL 3: SECTOR S-4 ABYSS // COMPLETE`,col:`#6ee7b7`},{txt:``},{txt:`PILOT CALLSIGN: ${r}`,col:`#f4eee0`},{txt:`LABYRINTH SEED: #${Y.runSeed}`,col:`#f4eee0`},{txt:`FLOORS CLEARED: 5 / 5 (GEOMETRY TO LIVING CORE)`,col:`#f4eee0`},{txt:`BREACH WARDEN ARCHON MALAKOR: BANISHED`,col:`#fb923c`},{txt:`DIMENSIONAL CASCADE: HELL PORTAL SEALED`,col:`#6ee7b7`},{txt:`HOSTILES DESTROYED: ${Y.dronesDestroyed}  •  SCORE: ${(Y.score+18e3).toLocaleString()}`,col:`#fde68a`},{txt:``},{txt:`// 100% PROCEDURAL THREE.JS & GLSL ENGINE //`,col:`#a7f3d0`},{txt:`ZERO PREBAKED TEXTURES • ZERO SPRITES`,col:`#bdb5a4`},{txt:`S-4 TRANSPARENT ARCHED COCKPIT`,col:`#bdb5a4`},{txt:`PROCEDURAL 6-DOF 3D TREE-MAZE GENERATOR`,col:`#bdb5a4`},{txt:`GOTHIC CATACOMBS & PORTAL TO THE ABYSS`,col:`#bdb5a4`},{txt:`GRAVITON SPECTROMETER CONTAINMENT FINALE`,col:`#bdb5a4`},{txt:``},{txt:`NEW AIRCRAFT UNLOCKED: S-4 "LENTICULAR"`,col:`#6ee7b7`},{txt:`[ PRESS SPACE, A, OR CLICK TO RETURN TO HANGAR ]`,col:`#fde68a`}],i=n*.88-Y.creditsScroll*44;h.textAlign=`center`,t.forEach((t,r)=>{let a=i+r*34;a<64||a>n-32||(h.font=t.big?`900 ${Math.max(24,Math.floor(e*.032))}px ui-monospace, Menlo, monospace`:`700 ${Math.max(12,Math.floor(e*.0125))}px ui-monospace, Menlo, monospace`,h.fillStyle=t.col||`#f0e9d8`,h.fillText(t.txt,j,a))}),h.restore()}}function Dn(e){Y.time+=e,Y.transitionFlash=Math.max(0,Y.transitionFlash-e*1.15),Y.hitFlash=Math.max(0,Y.hitFlash-e*2.5),Y.screenShake=Math.max(0,Y.screenShake-e*3),Y.recoil=Math.max(0,Y.recoil-e*6.5),Y.recoilL=Math.max(0,Y.recoilL-e*5.2),Y.recoilR=Math.max(0,Y.recoilR-e*5.2),Y.arcActiveT=Math.max(0,Y.arcActiveT-e),Y.archShimmer=Math.max(0,Y.archShimmer-e*1.6),Y.fireCooldown=Math.max(0,Y.fireCooldown-e),Y.orbCooldown=Math.max(0,Y.orbCooldown-e),Y.statusTimer=Math.max(0,Y.statusTimer-e),Y.flareAge+=e;for(let t=Y.wallArcs.length-1;t>=0;t--)Y.wallArcs[t].age+=e,Y.wallArcs[t].age>=Y.wallArcs[t].life&&Y.wallArcs.splice(t,1);let t=Ve(typeof navigator<`u`&&navigator.getGamepads?navigator.getGamepads():null,{invertY:Y.invertY,sensitivity:Y.sensitivity}),n=e=>!(!t[e]||Y.prevPadBtns[e]);if((t.connected!==Y.gamepadConnected||t.id!==Y.gamepadId)&&(Y.gamepadConnected=t.connected,Y.gamepadId=t.id,t.connected&&en(`GAMEPAD LINKED: ${t.id}`,2.2),gn()),t.connected&&(n(`toggleOptions`)&&sn(!Y.optionsOpen),n(`toggleInvertY`)&&on(),n(`toggleAutoLevel`)&&(Y.autoLevel=!Y.autoLevel,$t(),en(Y.autoLevel?`FLIGHT: AUTO-LEVEL ON`:`FLIGHT: 6-DOF ZERO-G`,1.8),gn()),n(`cycleMedium`)&&(Y.renderMode===0?dn(1):(Y.medium=(Y.medium+1)%5,$t(),gn())),n(`confirm`))){if(Y.phase===`boarding`){Y.prevPadBtns.confirm=!0,hn(`mine`);return}if(Y.phase===`cutscene`||Y.phase===`credits`){Y.prevPadBtns.confirm=!0,xn();return}}let r=()=>{Y.prevPadBtns.confirm=t.confirm,Y.prevPadBtns.fireOrb=t.fireOrb,Y.prevPadBtns.flare=t.flare,Y.prevPadBtns.cycleMedium=t.cycleMedium,Y.prevPadBtns.toggleAutoLevel=t.toggleAutoLevel,Y.prevPadBtns.toggleInvertY=t.toggleInvertY,Y.prevPadBtns.toggleOptions=t.toggleOptions};if(Y.phase===`boarding`){r(),Y.boardingTime+=e,Y.hellBlend=0;let t=Y.boardingTime;if(Y.shutterOpen=Math.max(0,Math.min(1,(t-.4)/3)),Y.s4Hover=Math.sin(t*2.4)*.25+Math.max(0,(t-7.6)*.2),t<3.4){let e=t/3.4;Y.pos=[Math.sin(t*.7)*.35,2.35,14-e*11.5],Y.basis=fe([-.08*(1-e),.04,-1],[0,1,0])}else if(t<7.6){let e=(t-3.4)/4.2;Y.pos=[Math.sin(e*Math.PI)*1.5,2.2+Math.sin(t*7.4)*.07,2.5-e*20.5],Y.basis=fe(q.norm(q.sub([0,3.6,-28],Y.pos)),[0,1,0])}else if(t<11.2){let e=(t-7.6)/3.6;Y.canopySeal=Math.min(1,e*1.6),Y.pos=[0,2.2+e*2.1,-18-e*8.5],Y.basis=fe([0,-.05-e*.22,-1],[0,1,0]),J.updateAmbient({baseHz:38+e*34,harmRatio:1.5,level:.14})}else{hn(`mine`);return}gn();return}let i=Y.keys;if(Y.phase===`mine`&&Y.maze){Y.flux=Math.min(de.maxFlux,Y.flux+e*de.fluxRegen),Y.archClear=Math.min(1,Y.archClear+e*.55),k.update(e,Y.time,{recoilL:Y.recoilL,recoilR:Y.recoilR,recoil:Y.recoil,onMorphLock:()=>J.playMorphLock()});let a=Y.invertY?-1:1,o=(+!!i.ArrowUp-!!i.ArrowDown)*a,s=+!!i.ArrowLeft-!!i.ArrowRight,c=+!!i.KeyQ-!!i.KeyE;if(Y.lookMode===`tethered`&&!Y.pointerLocked&&Y.mouseActive&&!Y.optionsOpen&&Y.cameraMode!==He.ORBIT){let e=Le(Y.mouseX,Y.mouseY,{invertY:Y.invertY,sensitivity:Y.sensitivity});s+=e.yawRate,o+=e.pitchRate}if(t.connected&&(s+=t.yaw,o+=t.pitch,c+=t.roll),Y.angVel[0]+=(o*de.pitchRate-Y.angVel[0])*Math.min(1,e*8.5),Y.angVel[1]+=(s*de.yawRate-Y.angVel[1])*Math.min(1,e*8.5),Y.angVel[2]+=(c*de.rollRate-Y.angVel[2])*Math.min(1,e*7.5),Y.basis=pe(Y.basis,Y.angVel[0]*e,Y.angVel[1]*e,Y.angVel[2]*e),Y.autoLevel){let t=q.dot([0,1,0],Y.basis.right);Y.basis=pe(Y.basis,0,0,-t*e*2.4)}let l=Math.max(-1,Math.min(1,+!!i.KeyW-!!i.KeyS+(t.connected?t.thrust:0))),u=Math.max(-1,Math.min(1,+!!i.KeyD-!!i.KeyA+(t.connected?t.strafe:0))),d=Math.max(-1,Math.min(1,(i.Space||i.KeyR?1:0)-(i.ShiftLeft||i.ShiftRight||i.ControlLeft?1:0)+(t.connected?t.vert:0))),f=q.add(q.add(q.scale(Y.basis.fwd,l),q.scale(Y.basis.right,u)),q.scale(Y.basis.up,d));Y.vel=q.scale(q.add(Y.vel,q.scale(f,de.accel*e)),Math.exp(-e*de.damping));let p=[...Y.pos],m=Y.currentFloor===1&&L&&L.carvedRig&&L.carvedRig.sdfField?(e,t)=>-L.carvedRig.sdfField.evalFullSDF(t[0],t[1],t[2]):Se,h=Gr(Y.maze,Y.pos,Y.vel,e,de.shipRadius,Y.anomalyState,m);Y.pos=h.pos,Y.vel=h.vel,h.hitWall&&h.impactSpeed>5&&(Y.screenShake=Math.min(1,h.impactSpeed*.06),Y.archShimmer=Math.min(1,Y.archShimmer+.45),A.triggerShieldHit([0,.15,-1],Math.min(1.1,h.impactSpeed*.08)),B&&B.triggerImpactDust(Y.pos,[0,-1,0],Math.min(1.2,h.impactSpeed*.1)),J.playHullThud(h.impactSpeed*.08),J.playRockfallDebris(Y.pos,Math.min(1.15,h.impactSpeed*.09)));let g=Xr({maze:Y.maze,anomalyState:Y.anomalyState,prevPos:p,pos:Y.pos,basis:Y.basis,bolts:Y.bolts,sealAlive:Y.sealAlive,bossPhase:Y.boss?Y.boss.phase:1,bossAlive:!!(Y.boss&&Y.boss.alive),dt:e}),_=[...Y.pos];if(Y.pos=g.pos,g.seamCrossed){let e=Y.pos[0]-_[0],t=Y.pos[1]-_[1],n=Y.pos[2]-_[2];Y.maze.anomaly&&Y.maze.anomaly.type===`monolith_portal`&&Math.hypot(e,t,n)>25?et(Y.camState,e,t,n):Y.maze.anomaly&&Y.maze.anomaly.type===`klein_corridor`&&Math.abs(n)>12&&tt(Y.camState,_,Y.pos,n,!0),J.pulseRealityShift(g.intensity),Y.archShimmer=Math.max(Y.archShimmer,.55*g.intensity),Y.anomalyState&&Y.anomalyState.hintText&&en(Y.anomalyState.hintText,3.2)}let v=q.len(Y.vel);Y.lastFlight={thrust:l,strafe:u,vert:d,yawRate:Y.angVel[1],pitchRate:Y.angVel[0],speed:v,boost:Math.max(0,Math.min(1,(v-14)/14)),damageHeat:Math.max(0,Math.min(1,(de.maxShield-Y.shield)/de.maxShield))},A.update(e,Y.time,Y.lastFlight),A.syncToShip(Y.pos,Y.basis);let y=e=>Ur(Y.maze,e,Y.anomalyState,m),b=Y.orbitDrag.dYaw||Y.orbitDrag.dPitch||Y.orbitDrag.dZoom?{dYaw:Y.orbitDrag.dYaw,dPitch:Y.orbitDrag.dPitch,dZoom:Y.orbitDrag.dZoom}:null;if(Y.orbitDrag.dYaw=0,Y.orbitDrag.dPitch=0,Y.orbitDrag.dZoom=0,Y.camFrame=$e({camState:Y.camState,shipPos:Y.pos,shipVel:Y.vel,shipBasis:Y.basis,prefs:Xt(),dt:e,sdfFn:y,orbitDelta:b}),B){let t=Qt()&&Y.camFrame?Y.camFrame.pos:Y.pos,n=Math.min(1.5,.35+Math.abs(l)*.55+Math.abs(d)*.45+Y.lastFlight.boost*.65);B.update(e,Y.time,{pos:Y.pos,vel:Y.vel,basis:Y.basis,throttle:n},t)}let x=[];for(let e of Y.drones)e.alive&&x.push({pos:e.pos,radius:e.r+1.2});Y.boss&&Y.boss.alive&&x.push({pos:Y.boss.pos,radius:Y.boss.r+1.8}),Y.sealAlive&&Y.maze.sealPos&&x.push({pos:Y.maze.sealPos,radius:5.2});let S=nt({shipPos:Y.pos,shipBasis:Y.basis,maxDist:95,sdfFn:y,targets:x});if(Y.aimPoint=S.point,Y.aimHitKind=S.hitKind,Y.radarTrail){let e=Y.radarTrail[Y.radarTrail.length-1];(!e||q.len(q.sub(Y.pos,e))>=2.6)&&(Y.radarTrail.push([...Y.pos]),Y.radarTrail.length>180&&Y.radarTrail.shift())}(Y.mouseDownLeft||t.connected&&t.firePrimary)&&vn(),t.connected&&n(`fireOrb`)&&yn(),t.connected&&n(`flare`)&&bn(),r();for(let e of Y.pickups)!e.collected&&q.len(q.sub(Y.pos,e.pos))<4.5&&(e.collected=!0,Y.shield=Math.min(de.maxShield,Y.shield+e.shieldRestore),Y.orbs=Math.min(14,Y.orbs+e.orbsGrant),Y.score+=500,J.playPickup(),en(`E-115 CACHE ABSORBED // +${e.shieldRestore} SHLD • +${e.orbsGrant} ORBS`,2.2));let C=Y.maze.isBossFloor?16.5:8.5;if(Y.portalUnlocked&&g.portalReady&&q.len(q.sub(Y.pos,Y.maze.portalPos))<C){Y.floorsCleared=Math.max(Y.floorsCleared,Y.currentFloor),Y.currentFloor<5?pn(Y.currentFloor+1):Sn({nextMode:`abyss_arpg`,revealId:`abyss_arpg_landing`});return}if(Y.boss&&Y.boss.alive){let t=Y.boss;t.hitT=Math.max(0,t.hitT-e*4),t.shockCrawl=Math.max(0,(t.shockCrawl||0)-e*1.15);let n=t.hp/t.maxHp;t.phase=n<=.32?3:n<=.66?2:1;let r=t.phase===3?1.05:t.phase===2?.72:.48;t.orbitAng+=e*r;let i=Math.sin(t.orbitAng)*18.5,a=1.5+Math.cos(t.orbitAng*1.4)*8.5,o=-68+Math.cos(t.orbitAng*.8)*14;if(t.pos[0]+=(i-t.pos[0])*Math.min(1,e*1.9),t.pos[1]+=(a-t.pos[1])*Math.min(1,e*1.9),t.pos[2]+=(o-t.pos[2])*Math.min(1,e*1.9),t.fireT-=e,t.fireT<=0){t.fireT=t.phase===3?1.15:t.phase===2?1.55:2;let e=q.norm(q.sub(Y.pos,t.pos));Y.bolts.length>=26&&Y.bolts.shift(),Y.bolts.push({pos:q.add(t.pos,q.scale(e,6.2)),vel:q.scale(e,30),kind:`enemy`,hell:!0,r:.75,dmg:12,life:3.4,age:0})}if(t.phase>=2&&(t.novaT-=e,t.novaT<=0)){t.novaT=t.phase===3?3.2:4.6;let e=q.norm(q.sub(Y.pos,t.pos)),n=q.norm(q.cross(e,[0,1,0]));for(let r of[-.28,0,.28]){let i=q.norm(q.add(e,q.scale(n,r)));Y.bolts.length>=26&&Y.bolts.shift(),Y.bolts.push({pos:q.add(t.pos,q.scale(i,6)),vel:q.scale(i,26),kind:`enemy`,hell:!0,r:.65,dmg:10,life:3.2,age:0})}J.playEnemyFire(!0,t.pos)}}let w=Y.boss&&Y.boss.alive?.65:0;for(let t of Y.drones){if(!t.alive)continue;t.hitT=Math.max(0,t.hitT-e*4),t.shockCrawl=Math.max(0,(t.shockCrawl||0)-e*1.15);let n=t.home[0]+Math.sin(Y.time*.9+t.phase)*3,r=t.home[1]+Math.cos(Y.time*1.2+t.phase)*1.8,i=t.home[2]+Math.cos(Y.time*.7+t.phase)*2.6;t.pos[0]+=(n-t.pos[0])*Math.min(1,e*1.8),t.pos[1]+=(r-t.pos[1])*Math.min(1,e*1.8),t.pos[2]+=(i-t.pos[2])*Math.min(1,e*1.8);let a=q.sub(Y.pos,t.pos),o=q.len(a);if(o<38&&(w=Math.max(w,Math.max(0,1-o/38)*.65)),o<36&&o>5&&(t.fireT-=e,t.fireT<=0)){t.fireT=(t.type===2?2:2.5)+Math.random()*1.4;let e=q.norm(a);Y.bolts.length>=26&&Y.bolts.shift(),Y.bolts.push({pos:q.add(t.pos,q.scale(e,t.r+.6)),vel:q.scale(e,25),kind:`enemy`,hell:t.type===2,r:.46,dmg:8,life:2.8,age:0}),J.playEnemyFire(t.type===2,t.pos)}}for(let t=Y.bolts.length-1;t>=0;t--){let n=Y.bolts[t];n.life-=e,n.age=(n.age||0)+e;let r=n.pos;if(n.pos=q.add(n.pos,q.scale(n.vel,e)),n.kind===`enemy`){if(va(Y.pos,r,n.pos)<1.9+n.r*.5){Y.shield=Math.max(10,Y.shield-n.dmg),Y.hitFlash=.85,Y.screenShake=.65,Y.archShimmer=.95,Y.combatHeat=Math.min(1,(Y.combatHeat||0)+.35);let e=q.sub(n.pos,Y.pos),r=[q.dot(e,Y.basis.right),q.dot(e,Y.basis.up),-q.dot(e,Y.basis.fwd)];A.triggerShieldHit(r,1.25),J.playHullThud(.85),Y.bolts.splice(t,1);continue}}else{let e=n.kind===`lance`||n.kind===`laser`,i=n.kind===`orb`||n.kind===`missile`;if(Y.sealAlive&&Y.maze.sealPos&&va(Y.maze.sealPos,r,n.pos)<5.2+n.r){i&&(J.playOrbImpact(n.pos),Y.screenShake=.72),_n(null,`seal`,n.dmg,e),Y.bolts.splice(t,1);continue}if(Y.boss&&Y.boss.alive&&va(Y.boss.pos,r,n.pos)<Y.boss.r+n.r+.8){i&&(J.playOrbImpact(n.pos),Y.screenShake=.75),_n(Y.boss,`boss`,n.dmg,e),Y.bolts.splice(t,1);continue}let a=!1;for(let t of Y.drones)if(t.alive&&va(t.pos,r,n.pos)<t.r+n.r+.75){a=!0,i&&(J.playOrbImpact(n.pos),Y.screenShake=.72),_n(t,`drone`,n.dmg,e);break}if(a){Y.bolts.splice(t,1);continue}}if(Ur(Y.maze,n.pos,Y.anomalyState,Se)<.25){if(n.kind===`prism`&&(n.bounces||0)>0){let e=ln(n.pos),t=q.dot(n.vel,e);t<0&&(n.vel=q.sub(n.vel,q.scale(e,2*t))),n.pos=q.add(r,q.scale(e,.35)),n.bounces--,J.playPrismBounce(n.pos);continue}n.kind===`lance`||n.kind===`laser`?un(n.pos):(n.kind===`orb`||n.kind===`missile`)&&(J.playOrbImpact(n.pos),J.playRockfallDebris(n.pos,1.25),Y.screenShake=.55,cn(n.pos,10)),Y.bolts.splice(t,1)}else n.life<=0&&Y.bolts.splice(t,1)}if(L)for(let t of L.debrisPool)t.life>0&&(t.life-=e,t.mesh.position.x+=t.vel[0]*e,t.mesh.position.y+=t.vel[1]*e,t.mesh.position.z+=t.vel[2]*e,t.mesh.rotation.x+=e*4.2,t.mesh.rotation.y+=e*3.1,t.mesh.scale.setScalar(Math.max(.01,t.life)),t.life<=0&&(t.mesh.visible=!1));let T=Y.mouseDownLeft||Y.bolts.length>0?.32:0,E=Math.min(1,Math.max(w,T)),D=E>Y.combatHeat?2.4:.28;Y.combatHeat+=(E-Y.combatHeat)*Math.min(1,e*D);let O=Math.max(.5,y(Y.pos)),j=Math.max(.5,y([Y.pos[0],Y.pos[1]-2.6,Y.pos[2]])+2.6),M=Qt()&&Y.camFrame?Y.camFrame.pos:Y.pos,N=Qt()&&Y.camFrame?Y.camFrame.fwd:Y.basis.fwd,P=Qt()&&Y.camFrame?Y.camFrame.up:Y.basis.up;if(J.updateFrame(e,Y.time,{floorNum:Y.currentFloor,phase:Y.phase,combatHeat:Y.combatHeat,bossPhase:Y.boss&&Y.boss.alive?Y.boss.phase:1,listenerPos:M,listenerFwd:N,listenerUp:P,activePropulsion:!0,flight:{speed:Y.lastFlight.speed,thrust:Y.lastFlight.thrust,strafe:Y.lastFlight.strafe,vert:Y.lastFlight.vert,yawRate:Y.lastFlight.yawRate,boost:Y.lastFlight.boost,wallDist:O,floorDist:j}}),Y.morph>.32){let e=Y.time*.72,t=Math.floor(e),n=e-t,r=Math.min(1,(Y.morph-.32)/.68);n>=.12&&Y.lastBeatIdx!==t&&(Y.lastBeatIdx=t,J.playHeartbeat(!1,r)),n>=.29&&Y.lastBeatDub!==t&&(Y.lastBeatDub=t,J.playHeartbeat(!0,r))}gn()}else if(Y.phase===`cascade`){r();let n=Math.max(-1,Math.min(1,(i.KeyW||i.ArrowUp?1:0)-(i.KeyS||i.ArrowDown?1:0)+(t.connected?t.thrust:0))),a=Math.max(-1,Math.min(1,(i.KeyD||i.ArrowRight?1:0)-(i.KeyA||i.ArrowLeft?1:0)+(t.connected?t.strafe:0)));if(t.connected&&(Math.abs(t.yaw)>.001||Math.abs(t.pitch)>.001))Y.walkYaw-=t.yaw*1.45*e,Y.walkPitch=Math.max(-.72,Math.min(.82,Y.walkPitch+t.pitch*1.25*e));else if(Y.lookMode===`tethered`&&!Y.pointerLocked&&!Y.optionsOpen){let t=Y.invertY?1:-1,n=Y.mouseActive?Y.mouseX*.72*Y.sensitivity:0,r=Y.mouseActive?Math.max(-.68,Math.min(.75,Y.mouseY*t*.45*Y.sensitivity+.04)):.04;Y.walkYaw+=(n-Y.walkYaw)*Math.min(1,e*4.5),Y.walkPitch+=(r-Y.walkPitch)*Math.min(1,e*4)}let o=Math.sin(Y.walkYaw),s=Math.cos(Y.walkYaw),c=o,l=-s,u=s,d=o,f=6.2,p=Y.walkPos[0]+(c*n+u*a)*f*e,m=Y.walkPos[2]+(l*n+d*a)*f*e,h=p,g=m+4,_=Math.hypot(h,g);if(_>18.8&&(p=h/_*18.8,m=-4+g/_*18.8),!Y.cascadeTriggered){let e=Math.abs(p)<1.95,t=m>Y.cartZ+.8&&m<Y.cartZ+3.2;if(e&&t&&m<Y.cartZ+2.55){let e=Y.cartZ+2.55-m;Y.cartZ=Math.max(-5.3,Y.cartZ-e*.72),m=Y.cartZ+2.55,Math.abs(Y.cartZ-Y.lastCartClickZ)>.75&&(Y.lastCartClickZ=Y.cartZ,J.playCartClick()),Y.cartZ<=-5.15&&(Y.cascadeTriggered=!0,Y.cascadeTimer=0,Y.transitionFlash=.65,Y.screenShake=1,J.playCascade(!1),en(`DIMENSIONAL CASCADE INITIATED // SEALING PORTAL TO HELL!`,5))}}else if(Y.cascadeTimer+=e,Y.screenShake=Y.cascadeTimer<3.8?Math.min(1,.45+Math.sin(Y.time*18)*.35):Math.max(0,1-(Y.cascadeTimer-3.8)),Y.portalScale=Math.max(.001,1-Math.min(1,Y.cascadeTimer/3.8)**2.2),Y.cascadeTimer>3.6&&Y.cascadeTimer<4.1&&(Y.transitionFlash=Math.min(1,(Y.cascadeTimer-3.6)*2.2),J.playCascade(!0)),Y.cascadeTimer>=5.2){Sn({nextMode:`abyss_arpg`,revealId:`abyss_arpg_landing`});return}let v=Math.hypot(p-Y.walkPos[0],m-Y.walkPos[2]);if(v>.003){Y.walkBob+=e*7.8;let t=Math.sin(Y.walkBob)>=0?1:-1;t!==Y.lastStepSign&&t>0&&J.playFootstep(),Y.lastStepSign=t}Y.walkPos=[p,2.25+Math.sin(Y.walkBob)*.08*(v>.003?1:.1),m],Y.pos=[...Y.walkPos];let y=Math.cos(Y.walkPitch),b=Math.sin(Y.walkPitch);Y.basis=fe([o*y,b,-s*y],[0,1,0]),gn()}else if(Y.phase===`cutscene`){if(r(),Y.cutsceneT+=e,Y.cutsceneIdx===0){let e=Math.min(1,Y.cutsceneT/5.5);Y.pos=[Math.sin(e*1.4)*1.8,2.25,-52-e*26],Y.basis=fe([0,.24+e*.06,-.96],[0,1,0])}else if(Y.cutsceneIdx===1){let e=Math.min(1,Y.cutsceneT/5.5);Y.shutterOpen=Math.max(0,.72*(1-e)),Y.pos=[2.5-e*4,2.8,12.5+e*3.5],Y.basis=fe(q.norm(q.sub([-3.5,4,-10],Y.pos)),[0,1,0])}else Y.pos=[0,3,-76],Y.basis=fe([0,.26,-.96],[0,1,0]);Y.cutsceneT>=6&&xn(),gn()}else if(Y.phase===`credits`){r(),Y.creditsScroll+=e;let t=Y.time*.14;Y.pos=[Math.sin(t)*18,8+Math.sin(t*.6)*3,-82+Math.cos(t)*8],Y.basis=fe(q.norm(q.sub([0,25,-126],Y.pos)),[0,1,0])}}let On=new n,kn=new s,An=new s,jn=new s,Pn=new s;function Ln(){let e=Qt()&&!!(Y.camFrame&&Y.camFrame.isThirdPerson),t=e?Y.camFrame.pos:Y.pos,n=e?Y.camFrame.right:Y.basis.right,r=e?Y.camFrame.up:Y.basis.up,i=e?Y.camFrame.fwd:Y.basis.fwd;kn.set(n[0],n[1],n[2]),An.set(r[0],r[1],r[2]),jn.set(-i[0],-i[1],-i[2]),On.makeBasis(kn,An,jn),E.quaternion.setFromRotationMatrix(On),E.position.set(t[0],t[1],t[2]),E.updateMatrixWorld();let a=Y.flareAge<12?Math.max(0,1-Y.flareAge/12):0,o=Y.phase===`mine`&&Y.anomalyState?Y.anomalyState.horizonBend:0;for(let e of O.animatedMaterials)e.uniforms.uTime.value=Y.time;for(let e of O.surfaceMaterials)e.uniforms.uShipLightPos.value.copy(E.position),e.uniforms.uFlarePos.value.set(Y.flarePos[0],Y.flarePos[1],Y.flarePos[2]),e.uniforms.uFlareInt.value=a,e.uniforms.uHorizonBend&&(e.uniforms.uHorizonBend.value=o);let s;if(Y.phase===`boarding`||Y.phase===`cutscene`&&Y.cutsceneIdx===1)s=N.scene,N.shutter.position.y=7.5+Y.shutterOpen*12,N.s4.group.position.y=3.55+Y.s4Hover,N.s4.saucer?(N.s4.saucer.update(.016,Y.time,{thrust:0,strafe:0,vert:.28,speed:0,boost:.18}),N.s4.group.rotation.y=Y.time*.22):N.s4.ampGroup.rotation.y=Y.time*.85;else if(Y.phase===`mine`&&L){s=L.scene,O.hellPortal.uniforms.uStabilized.value=+!!Y.portalUnlocked,L.shipLight.position.set(Y.pos[0],Y.pos[1],Y.pos[2]);let e=Y.time*.72%1,t=Math.exp(-(((e-.14)*14)**2))+.68*Math.exp(-(((e-.31)*16)**2)),n=(Y.camFrame&&Number.isFinite(Y.camFrame.fov)?Y.camFrame.fov:Y.camFov||74)+(Y.shaderFx.trip>.05?t*2.6*Y.shaderFx.trip:0);Math.abs(E.fov-n)>.04&&(E.fov=n,E.updateProjectionMatrix());for(let e of L.turbines)e.rotation.y=Y.time*1.15;for(let e of L.braziers)e.mesh.rotation.z=Math.sin(Y.time*1.1+e.phase)*.05,e.mesh.rotation.x=Math.cos(Y.time*.85+e.phase)*.04;if(L.wallEyeMeshes)for(let e of L.wallEyeMeshes){e.group.lookAt(E.position);let n=e.baseScale*(1+t*.12*Y.shaderFx.peristalsis+Math.sin(Y.time*2.1+e.phase)*.04);e.group.scale.setScalar(n)}if(L.tendrilMeshes)for(let e of L.tendrilMeshes)e.mesh.position.x=e.baseX+Math.sin(Y.time*1.6+e.phase)*.28;L.sealGroup&&(L.sealGroup.visible=Y.sealAlive,Y.sealAlive&&(L.sealCore.rotation.set(Y.time*.9,Y.time*1.3,0),L.sealRing1.rotation.set(.7,Y.time*.8,0),L.sealRing2.rotation.set(-Y.time*.65,.5,0))),L.portalGroup.rotation.z=Y.time*.22,L.portalInnerRing.material=Y.portalUnlocked?O.beacon:O.hellEmber;let r=Y.maze?Y.maze.anomaly:null,i=Y.anomalyState,o=L.anomalyRig;if(r&&i&&o){if(r.type===`five_corner`){if(o.drillBit&&(o.drillBit.rotation.y=Y.time*4.5),o.bulkheadGroup){let e=(o.bulkheadBaseY||0)+(i.unlockedBay5?12.5:0);o.bulkheadGroup.position.y+=(e-o.bulkheadGroup.position.y)*.14,o.bulkheadGroup.visible=!i.unlockedBay5||Math.abs(e-o.bulkheadGroup.position.y)>.25}o.guideCableMat&&(o.guideCableMat.opacity=i.hintActive?.58+.36*Math.sin(Y.time*6):.16)}else if(r.type===`monolith_portal`)o.guideCableMat&&(o.guideCableMat.opacity=i.hintActive?.58+.36*Math.sin(Y.time*6):.16);else if(r.type===`klein_corridor`&&(o.corridorGroup&&(o.corridorGroup.rotation.z=i.parity*Math.PI),L.portalGroup.visible=!!i.portalRevealed,o.guideCableMat)){let e=i.hintActive||i.parity===1&&!i.portalRevealed;o.guideCableMat.opacity=e?.55+.38*Math.sin(Y.time*6.5):.18}}else L.portalGroup.visible=!0;for(let e=0;e<L.pickupMeshes.length;e++){let t=Y.pickups[e],n=L.pickupMeshes[e];n.visible=!(!t||t.collected),n.visible&&(n.rotation.y=Y.time*1.6+e,n.position.y=t.pos[1]+Math.sin(Y.time*2.5+e)*.45)}if(L.bossRig&&Y.boss&&(L.bossRig.group.visible=Y.boss.alive,Y.boss.alive)){L.bossRig.group.position.set(Y.boss.pos[0],Y.boss.pos[1],Y.boss.pos[2]),L.bossRig.group.lookAt(E.position);let e=Y.boss.phase===3?2.4:Y.boss.phase===2?1.4:.75;L.bossRig.ringA.rotation.z=Y.time*e,L.bossRig.ringB.rotation.set(Y.time*e*.7,Y.time*.9,0),L.bossRig.wingGroup.rotation.z=Math.sin(Y.time*2.4)*.22}L.flareLight.intensity=a*3,L.flareLight.position.set(Y.flarePos[0],Y.flarePos[1],Y.flarePos[2]),L.flareMesh.visible=a>.02,L.flareMesh.position.copy(L.flareLight.position);for(let e=0;e<L.droneMeshes.length;e++){let t=Y.drones[e],n=L.droneMeshes[e];n.visible=!!(t&&t.alive),n.visible&&(n.position.set(t.pos[0],t.pos[1],t.pos[2]),n.lookAt(E.position),n.scale.setScalar(t.type===2?1.18:t.type===1?1.1:.96))}k.syncToCamera(Y.pos,Y.basis);let c=[];for(let e=0;e<L.boltMeshes.length;e++){let t=Y.bolts[e],n=L.boltMeshes[e];if(n.visible=!!t,t){let e=n.userData;n.position.set(t.pos[0],t.pos[1],t.pos[2]);let r=t.kind===`lance`||t.kind===`laser`,i=t.kind===`prism`,a=t.kind===`orb`||t.kind===`missile`,o=t.kind===`enemy`;e&&(e.lanceMesh.visible=r,e.prismMesh.visible=i,e.orbGroup.visible=a,e.enemyMesh.visible=o,r?(n.lookAt(t.pos[0]+t.vel[0],t.pos[1]+t.vel[1],t.pos[2]+t.vel[2]),n.scale.setScalar(1),c.push(t)):i?(n.lookAt(t.pos[0]+t.vel[0],t.pos[1]+t.vel[1],t.pos[2]+t.vel[2]),e.prismMesh.rotation.z=Y.time*12+(t.seed||0),n.scale.setScalar(1)):a?(n.rotation.set(0,0,0),n.scale.setScalar(1.05),e.ringA.rotation.set(1.15+Y.time*3.8,.25+Y.time*4.5,0),e.ringB.rotation.set(-.95-Y.time*4.2,.65-Y.time*3.1,0)):(n.rotation.set(Y.time*5,Y.time*3.8,0),n.scale.setScalar(t.r/.42)))}}M.beginFrame();let l=11.5;for(let e=0;e<c.length;e++){let t=c[e],n=k.getMuzzleWorld(t.side||1,Y.pos,Y.basis,`lance`),r=q.len(q.sub(t.pos,n));if(r<8.5&&r>.4){let e=1-r/8.5;M.addPlasmaTendril(n,t.pos,.24*e+.08,(t.seed||1)+3.1,Y.time,6),M.addCrispLightning(n,t.pos,.22*e+.06,(t.seed||1)+7.4,Y.time,6,!0)}for(let n=e+1;n<c.length;n++){let r=c[n],i=q.len(q.sub(t.pos,r.pos));if(i<l){let a=.28+.34*(1-i/l);M.addPlasmaTendril(t.pos,r.pos,a*1.15,(t.seed||e)+n*4.3,Y.time,8),M.addCrispLightning(t.pos,r.pos,a,(t.seed||e)*1.7+n*9.1,Y.time,7,!0)}}for(let e of Y.drones)e.alive&&q.len(q.sub(t.pos,e.pos))<9.5&&(M.addPlasmaTendril(t.pos,e.pos,.42,(t.seed||1)+e.phase,Y.time,7),M.addCrispLightning(t.pos,e.pos,.36,(t.seed||1)*2.1+e.phase,Y.time,6,!0));Y.boss&&Y.boss.alive&&q.len(q.sub(t.pos,Y.boss.pos))<13.5&&(M.addPlasmaTendril(t.pos,Y.boss.pos,.58,(t.seed||1)+19.2,Y.time,8),M.addCrispLightning(t.pos,Y.boss.pos,.48,(t.seed||1)+31.7,Y.time,7,!0))}for(let e of Y.drones)e.alive&&(e.shockCrawl||0)>.04&&M.addEnemySkinCrawl(e.pos,e.r*1.15,e.shockCrawl,e.phase*13.7,Y.time);Y.boss&&Y.boss.alive&&(Y.boss.shockCrawl||0)>.04&&M.addEnemySkinCrawl(Y.boss.pos,Y.boss.r*.92,Y.boss.shockCrawl*1.35,77.3,Y.time);for(let e of Y.wallArcs)M.addWallFizzle(e,Y.time);if(Y.arcActiveT>0&&Y.arcTargetPos){let e=k.getMuzzleWorld(0,Y.pos,Y.basis,`arc`);M.addPlasmaTendril(e,Y.arcTargetPos,.62,11.4,Y.time,10),M.addPlasmaTendril(e,Y.arcTargetPos,.5,27.9,Y.time,10),M.addCrispLightning(e,Y.arcTargetPos,.55,41.2,Y.time,9,!0),M.addCrispLightning(e,Y.arcTargetPos,.35,63.8,Y.time,8,!0)}M.commitFrame()}else if(Y.phase===`cascade`){s=F.scene,O.hellPortal.uniforms.uStabilized.value=Y.cascadeTriggered?Math.min(1,Y.cascadeTimer/2.2):0;let e=Y.cascadeTriggered?6.5:1.1;F.rotorGroup.rotation.y=Y.time*e,F.cartGroup.position.z=Y.cartZ,F.sampleCrystal.rotation.y=Y.time*2.2,F.sampleCrystal.position.y=1.92+Math.sin(Y.time*3.5)*.14;let t=Y.cascadeTriggered?1.6+Math.sin(Y.time*28)*.65:.95+Math.sin(Y.time*5)*.12;F.beamMesh.scale.set(t,1,t),F.hellGateGroup.rotation.z=Y.time*(Y.cascadeTriggered?2.4:.25),F.hellGateGroup.scale.setScalar(Y.portalScale);for(let e=0;e<F.arcPool.length;e++){let t=F.arcPool[e];if(t.visible=Y.cascadeTriggered&&Y.cascadeTimer<4,t.visible){let n=e/F.arcPool.length*Math.PI*2+Y.time*3.5;t.position.set(Math.cos(n)*4.5,4+e%4*3.2,-10-e%3*3.5),t.rotation.set(Math.sin(Y.time*14+e)*1.2,n,Math.cos(Y.time*11+e)*1.4)}}}else s=I.scene,I.shipModel.position.y=Math.sin(Y.time*.48)*1.15,I.shipModel.rotation.y=.42+Math.sin(Y.time*.16)*.07,I.shipModel.rotation.z=Math.PI+Math.sin(Y.time*.28)*.035,I.haloRing.rotation.z=Y.time*.14;let c=!!(Y.phase===`mine`&&L&&L.carvedRig);if(c&&(L.carvedRig.updateFrame(t,i,Y.time,Y.flarePos,a,o),z&&z.update(t,Y.time,{lodRadiusScale:1,maxTier:2})),Y.phase===`mine`&&L&&Y.maze&&Y.maze.anomaly&&Y.maze.anomaly.type===`monolith_portal`&&W&&L.anomalyRig&&L.anomalyRig.portalMat){let e=Y.maze.anomaly,n=Y.anomalyState,r=L.anomalyRig,a=n.inVault?e.returnDoorPos:e.doorPos,o=n.inVault?-1:1,c=(t[2]-a[2])*o>-1;if(E.updateMatrixWorld(),se.multiplyMatrices(E.projectionMatrix,E.matrixWorldInverse),oe.setFromProjectionMatrix(se),le.center.set(a[0],a[1],a[2]),le.radius=Math.hypot(e.doorHalf[0],e.doorHalf[1])+2.5,c&&oe.intersectsSphere(le)){let o=e.portalOffset||[5e3,0,0],c=e.returnDoorPos[2]-e.doorPos[2],l=n.inVault?-o[0]:o[0],u=n.inVault?-o[1]:o[1],d=n.inVault?-(o[2]+c):o[2]+c;ae.quaternion.copy(E.quaternion),ae.fov=E.fov,ae.aspect=E.aspect,ae.far=E.far,ae.position.set(E.position.x+l,E.position.y+u,E.position.z+d);let f=e.doorHalf[0],p=e.doorHalf[1],m=999;for(let e of[-1,1])for(let n of[-1,1]){let r=(a[0]+e*f-t[0])*i[0]+(a[1]+n*p-t[1])*i[1]+(a[2]-t[2])*i[2];r<m&&(m=r)}ae.near=Math.max(.25,Math.min(28,m-.35)),ae.updateProjectionMatrix();let h=!r.outerDoorGrp||r.outerDoorGrp.visible,g=!r.innerDoorGrp||r.innerDoorGrp.visible,_=k.root.visible,y=A.root.visible,b=!r.vaultPlusZWall||r.vaultPlusZWall.visible;r.outerDoorGrp&&(r.outerDoorGrp.visible=!1),r.innerDoorGrp&&(r.innerDoorGrp.visible=!1),!n.inVault&&r.vaultPlusZWall&&(r.vaultPlusZWall.visible=!1),k.root.visible=!1,A.root.visible=!1,M.group.visible=!1;for(let e of O.surfaceMaterials)e.uniforms.uShipLightPos.value.copy(ae.position);L.shipLight.position.copy(ae.position),s.overrideMaterial=null,v.setRenderTarget(W),v.render(s,ae),r.outerDoorGrp&&(r.outerDoorGrp.visible=h),r.innerDoorGrp&&(r.innerDoorGrp.visible=g),r.vaultPlusZWall&&(r.vaultPlusZWall.visible=b),k.root.visible=_,A.root.visible=y;for(let e of O.surfaceMaterials)e.uniforms.uShipLightPos.value.copy(E.position);L.shipLight.position.set(Y.pos[0],Y.pos[1],Y.pos[2]),r.portalMat.uniforms.uPortalTex.value=W.texture,r.portalMat.uniforms.uRes.value.set(K,ue)}}M.group.visible=!0,s.overrideMaterial=null,v.setRenderTarget(H),v.render(s,E);let l=B?B.group.visible:!1,u=L&&L.carvedRig?L.carvedRig.volMesh:null,d=u?u.visible:!1;M.group.visible=!1,B&&(B.group.visible=!1),u&&(u.visible=!1),s.overrideMaterial=D,v.setRenderTarget(U),v.render(s,E),s.overrideMaterial=null,M.group.visible=!0,B&&(B.group.visible=l),u&&(u.visible=d);let f=!!(c&&Y.renderMode===0&&L.carvedRig.hasCheyenneFloors&&G);if(c&&Y.renderMode===0&&ee&&ne&&re&&ie){f&&(be.uProj.value.copy(E.projectionMatrix),be.uInvProj.value.copy(E.projectionMatrixInverse),v.setRenderTarget(G),v.render(xe,ge)),Ce.uTex.value=H.texture,v.setRenderTarget(ee),v.render(we,ge);let e=Math.max(2,K>>1),t=Math.max(2,ue>>1),n=Math.max(2,K>>2),r=Math.max(2,ue>>2);Ee.uTex.value=ee.texture,Ee.uDir.value.set(1/e,0),v.setRenderTarget(ne),v.render(Pe,ge),Ee.uTex.value=ne.texture,Ee.uDir.value.set(0,1/t),v.setRenderTarget(ee),v.render(Pe,ge),Ee.uTex.value=ee.texture,Ee.uDir.value.set(1/n,0),v.setRenderTarget(ie),v.render(Pe,ge),Ee.uTex.value=ie.texture,Ee.uDir.value.set(0,1/r),v.setRenderTarget(re),v.render(Pe,ge)}let p=Y.phase===`mine`&&Y.anomalyState?Y.anomalyState.seamFlash:0;me.uTime.value=Y.time,me.uRenderMode.value=Y.renderMode,me.uMedium.value=Y.medium,me.uHellBlend.value=Y.hellBlend,me.uMorph.value=Y.morph,me.uTopo.value=Y.shaderFx.topo,me.uChroma.value=Y.shaderFx.chroma,me.uTrip.value=Y.shaderFx.trip,me.uBloom.value=Y.shaderFx.bloom,me.uBoilHz.value=12+p*22,me.uTransition.value=Y.transitionFlash,me.uHitFlash.value=Y.hitFlash,me.uSeamFlash.value=p,me.uCarvedHdr.value=+!!c,me.uSsrOn.value=+!!f,v.setRenderTarget(null),v.render(_e,ge),Tn()}let X=0,Rn=performance.now();function zn(e){if(Y.destroyed)return;let t=Math.min(.05,Math.max(.001,(e-Rn)/1e3));Rn=e,Y.paused||(Dn(t),Ln()),X=requestAnimationFrame(zn)}let Bn=e=>{if(!Y.destroyed){if(Ue(),Y.keys[e.code]=!0,e.code===`KeyI`&&!e.repeat)on();else if(e.code===`KeyO`&&!e.repeat)sn(!Y.optionsOpen);else if(e.code===`KeyV`&&!e.repeat)dn(+(Y.renderMode===0));else if(e.code===`KeyC`&&!e.repeat&&Y.phase===`mine`)rn(Ne(Y.cameraMode));else if(e.code===`Escape`&&Y.optionsOpen)sn(!1);else{if(!e.repeat&&Y.phase===`mine`){if(e.code===`Digit1`){fn(`lance`);return}if(e.code===`Digit2`){fn(`arc`);return}if(e.code===`Digit3`){fn(`prism`);return}if(e.code===`Digit4`){fn(`orb`);return}}if(e.code===`Space`){if(e.preventDefault(),Y.phase===`boarding`){hn(`mine`);return}if(Y.phase===`cutscene`||Y.phase===`credits`){xn();return}}if(e.code===`Enter`){if(Y.phase===`boarding`){hn(`mine`);return}if(Y.phase===`cutscene`||Y.phase===`credits`){xn();return}}e.code===`KeyX`&&yn(),e.code===`KeyF`&&bn()}}},Vn=e=>{Y.keys[e.code]=!1},Hn=e=>{Y.destroyed||Y.phase!==`mine`||Y.optionsOpen||(Y.cameraMode===He.ORBIT?Y.orbitDrag.dZoom+=Math.sign(e.deltaY)*.65:fn(At[(At.indexOf(Y.weapon)+(e.deltaY>0?1:-1)+At.length)%At.length]))},Un=()=>{Y.pointerLocked=document.pointerLockElement===f,Y.pointerLocked&&(Y.lookMode=`locked`),gn()},Wn=e=>{if(!Y.destroyed){if(Y.phase===`mine`&&Y.cameraMode===He.ORBIT&&Y.orbitDrag.active){let t=e.clientX-Y.orbitDrag.lastX,n=e.clientY-Y.orbitDrag.lastY;Y.orbitDrag.lastX=e.clientX,Y.orbitDrag.lastY=e.clientY,Y.orbitDrag.dYaw-=t*.008,Y.orbitDrag.dPitch+=n*.006}else if(Y.pointerLocked){let t=Re(e.movementX,e.movementY,{invertY:Y.invertY,sensitivity:Y.sensitivity,baseScale:Y.phase===`cascade`?.0022:.0024});Y.phase===`mine`?Y.basis=pe(Y.basis,t.dPitch,t.dYaw,0):Y.phase===`cascade`&&(Y.walkYaw+=t.walkYawDelta,Y.walkPitch=Math.max(-.72,Math.min(.82,Y.walkPitch+t.walkPitchDelta)))}else Y.lookMode===`tethered`&&(Y.mouseActive=!0,Y.mouseX=e.clientX/window.innerWidth*2-1,Y.mouseY=e.clientY/window.innerHeight*2-1)}},Gn=e=>{Y.destroyed||e.target!==f||(Ue(),Y.optionsOpen?sn(!1):Y.phase===`cutscene`||Y.phase===`credits`?xn():Y.phase===`mine`&&Y.cameraMode===He.ORBIT&&e.button===0?(Y.orbitDrag.active=!0,Y.orbitDrag.lastX=e.clientX,Y.orbitDrag.lastY=e.clientY):Y.lookMode===`locked`&&!Y.pointerLocked?f.requestPointerLock?.():e.button===2?yn():(Y.mouseDownLeft=!0,vn()))},Z=()=>{Y.mouseDownLeft=!1,Y.orbitDrag.active=!1},Q=e=>e.preventDefault();window.addEventListener(`resize`,ze),window.addEventListener(`keydown`,Bn),window.addEventListener(`keyup`,Vn),window.addEventListener(`mouseup`,Z),window.addEventListener(`wheel`,Hn,{passive:!0}),document.addEventListener(`pointerlockchange`,Un),f.addEventListener(`mousemove`,Wn),f.addEventListener(`mousedown`,Gn),f.addEventListener(`contextmenu`,Q),Ge.onclick=()=>{Ue(),Y.phase===`boarding`?hn(`mine`):xn()},Ke&&(Ke.onclick=()=>{Ue(),rn(Ne(Y.cameraMode))}),Je&&(Je.onclick=()=>{Ue(),rn(He.FIRST_PERSON)}),Xe&&(Xe.onclick=()=>{Ue(),rn(He.CHASE)}),Ze&&(Ze.onclick=()=>{Ue(),rn(He.WIDE)}),Qe&&(Qe.onclick=()=>{Ue(),rn(He.ORBIT)}),rt&&rt.addEventListener(`input`,e=>{Y.chaseDist=ke(e.target.value),$t(),gn()}),at&&at.addEventListener(`input`,e=>{Y.chaseHeight=Ae(e.target.value),$t(),gn()}),st&&st.addEventListener(`input`,e=>{Y.camStiffness=je(e.target.value),$t(),gn()}),lt&&lt.addEventListener(`input`,e=>{Y.camFov=Me(e.target.value),E.fov=Y.camFov,E.updateProjectionMatrix(),$t(),gn()}),dt&&(dt.onclick=()=>{Y.camRollLock=!Y.camRollLock,$t(),gn()}),ft&&(ft.onclick=()=>{Y.speedFovKick=!Y.speedFovKick,$t(),gn()}),qe&&(qe.onclick=()=>{Ue(),dn(+(Y.renderMode===0))}),pt&&(pt.onclick=()=>{Ue(),dn(0)}),mt&&(mt.onclick=()=>{Ue(),dn(1)}),ht.onclick=()=>{Y.renderMode===0?dn(1):(Y.medium=(Y.medium+1)%5,$t(),gn())},gt.onclick=()=>{Y.autoLevel=!Y.autoLevel,$t(),gn()},_t.onclick=()=>{Ue(),Y.lookMode===`tethered`?an(`locked`,!0):an(`tethered`,!1)},vt&&(vt.onclick=()=>{Ue(),on()}),yt&&(yt.onclick=()=>{Ue(),sn(!Y.optionsOpen)}),xt&&(xt.onclick=()=>sn(!1)),St&&(St.onclick=()=>an(`tethered`,!1)),Ct&&(Ct.onclick=()=>an(`locked`,!1)),wt&&(wt.onclick=()=>on()),Dt&&(Dt.onclick=()=>{Y.autoLevel=!Y.autoLevel,$t(),gn()}),Tt&&Tt.addEventListener(`input`,e=>{Y.sensitivity=Oe(e.target.value),$t(),gn()}),Ot&&(Ot.onclick=()=>{Ue(),Y.audioHrtf=!Y.audioHrtf,J.setMix({hrtf:Y.audioHrtf}),$t(),gn()}),Mt&&Mt.addEventListener(`input`,e=>{Ue(),Y.audioMaster=De(e.target.value,.85),J.setMix({master:Y.audioMaster}),$t(),gn()}),Pt&&Pt.addEventListener(`input`,e=>{Ue(),Y.audioSfx=De(e.target.value,.9),J.setMix({sfx:Y.audioSfx}),$t(),gn()}),It&&It.addEventListener(`input`,e=>{Ue(),Y.audioAmbience=De(e.target.value,.78),J.setMix({ambience:Y.audioAmbience}),$t(),gn()}),Bt&&Bt.addEventListener(`input`,e=>{Ue(),Y.audioMusic=De(e.target.value,.65),J.setMix({music:Y.audioMusic}),$t(),gn()}),qt.onclick=()=>{Kn(),l()};function Kn(){Y.destroyed||(Y.destroyed=!0,cancelAnimationFrame(X),document.pointerLockElement===f&&document.exitPointerLock?.(),window.removeEventListener(`resize`,ze),window.removeEventListener(`keydown`,Bn),window.removeEventListener(`keyup`,Vn),window.removeEventListener(`mouseup`,Z),window.removeEventListener(`wheel`,Hn),document.removeEventListener(`pointerlockchange`,Un),f.removeEventListener(`mousemove`,Wn),f.removeEventListener(`mousedown`,Gn),f.removeEventListener(`contextmenu`,Q),J.close(),A.dispose(),N?.s4?.saucer?.dispose(),z?.dispose(),z=null,B?.dispose(),B=null,L?.carvedRig?.dispose(),H?.dispose(),U?.dispose(),W?.dispose(),G?.dispose(),ee?.dispose(),ne?.dispose(),re?.dispose(),ie?.dispose(),v.dispose(),d.remove())}return hn(a),X=requestAnimationFrame(zn),{unmount:Kn,selectWeapon:fn,setRenderMode:dn,setCameraMode:rn,setOptionsOpen:sn,fireActiveWeapon:vn,setSaucerStyle:e=>A.setStyle(e),triggerShieldHit:(e,t)=>A.triggerShieldHit(e,t),getGreebleStats:()=>z?.stats||null,triggerImpactDust:(e,t=[0,-1,0],n=1)=>B?.triggerImpactDust(e,t,n),getAudioMix:()=>J.getMix(),setAudioMix:e=>{let t=J.setMix(e);return Y.audioMaster=t.master,Y.audioSfx=t.sfx,Y.audioAmbience=t.ambience,Y.audioMusic=t.music,Y.audioHrtf=t.hrtf,$t(),gn(),t},getCameraState:()=>({mode:Y.cameraMode,camState:Y.camState,camFrame:Y.camFrame,aimPoint:Y.aimPoint,aimHitKind:Y.aimHitKind}),jumpPhase(e){hn(e),Ln()},jumpToFloor(e=1){Y.phase=`mine`,Ge.style.display=`none`,Kt&&(Kt.style.display=`flex`),pn(e),Y.archClear=1,Y.archShimmer=0,Y.transitionFlash=0,Ln()},teleport(e,t=null,n=[0,1,0]){Array.isArray(e)&&e.length===3&&(Y.pos=[e[0],e[1],e[2]],Y.vel=[0,0,0]),Array.isArray(t)&&t.length===3&&(Y.basis=fe(t,n)),Y.camState.initialized=!1,A.syncToShip(Y.pos,Y.basis),Y.phase===`mine`&&L&&(Y.camFrame=$e({camState:Y.camState,shipPos:Y.pos,shipVel:Y.vel,shipBasis:Y.basis,prefs:Xt(),dt:.016,sdfFn:nn()})),Ln()},getAnomalyState:()=>Y.anomalyState,jumpToCascade(e=!1){hn(`cascade`),Y.transitionFlash=0,e&&(Y.cartZ=-5.2,Y.walkPos=[0,2.25,-2],Y.pos=[...Y.walkPos],Y.cascadeTriggered=!0,Y.cascadeTimer=1.6,Y.portalScale=.72),gn(),Ln()},jumpToCutscene(e=0){hn(`cutscene`),Y.cutsceneIdx=e,Y.cutsceneT=2,Y.transitionFlash=0,Dn(.016),Ln()},jumpToCredits(){hn(`credits`),Y.creditsScroll=4.2,Y.transitionFlash=0,Dn(.016),Ln()},stepSim:Dn,renderOnce:Ln,getState:()=>Y}}export{ya as mountArea51Descent};