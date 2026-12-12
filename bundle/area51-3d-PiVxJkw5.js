var e=1e3,t=1001,n=1002,r=1003,i=1006,a=1008,o=1009,s=1012,c=1014,l=1015,u=1016,d=1017,f=1018,p=1020,m=1023,h=1026,g=1027,_=1028,v=1029,y=1030,b=1031,x=1033,S=2300,C=2301,w=2302,T=2303,E=2400,D=2401,O=2402,k=`srgb`,A=`srgb-linear`,j=`linear`,M=`srgb`,N=7680,P=35048,F=`300 es`,I=2e3;function L(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function R(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function ee(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function te(){let e=ee(`canvas`);return e.style.display=`block`,e}var z={};function ne(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function re(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function B(...e){e=re(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function V(...e){e=re(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function ie(...e){let t=e.join(` `);t in z||(z[t]=!0,B(...e))}function ae(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var oe={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},se=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},ce=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),le=1234567,ue=Math.PI/180,de=180/Math.PI;function fe(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(ce[e&255]+ce[e>>8&255]+ce[e>>16&255]+ce[e>>24&255]+`-`+ce[t&255]+ce[t>>8&255]+`-`+ce[t>>16&15|64]+ce[t>>24&255]+`-`+ce[n&63|128]+ce[n>>8&255]+`-`+ce[n>>16&255]+ce[n>>24&255]+ce[r&255]+ce[r>>8&255]+ce[r>>16&255]+ce[r>>24&255]).toLowerCase()}function H(e,t,n){return Math.max(t,Math.min(n,e))}function pe(e,t){return(e%t+t)%t}function me(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function U(e,t,n){return e===t?0:(n-e)/(t-e)}function he(e,t,n){return(1-n)*e+n*t}function ge(e,t,n,r){return he(e,t,1-Math.exp(-n*r))}function _e(e,t=1){return t-Math.abs(pe(e,t*2)-t)}function ve(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function ye(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function be(e,t){return e+Math.floor(Math.random()*(t-e+1))}function xe(e,t){return e+Math.random()*(t-e)}function Se(e){return e*(.5-Math.random())}function Ce(e){e!==void 0&&(le=e);let t=le+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function we(e){return e*ue}function Te(e){return e*de}function Ee(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function De(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Oe(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function ke(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:B(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Ae(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function je(e,t){if(t.constructor===Float32Array)return e;let n=Ae(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Me(e,t){if(t.constructor===Float32Array)return e;let n=Ae(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var W={DEG2RAD:ue,RAD2DEG:de,generateUUID:fe,clamp:H,euclideanModulo:pe,mapLinear:me,inverseLerp:U,lerp:he,damp:ge,pingpong:_e,smoothstep:ve,smootherstep:ye,randInt:be,randFloat:xe,randFloatSpread:Se,seededRandom:Ce,degToRad:we,radToDeg:Te,isPowerOfTwo:Ee,ceilPowerOfTwo:De,floorPowerOfTwo:Oe,setQuaternionFromProperEuler:ke,normalize:Me,denormalize:je},G=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Ne=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:B(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(H(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},K=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(q.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(q.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Pe.copy(this).projectOnVector(e),this.sub(Pe)}reflect(e){return this.sub(Pe.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(H(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Pe=new K,q=new Ne,Fe=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return ie(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Ie.makeScale(e,t)),this}rotate(e){return ie(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Ie.makeRotation(-e)),this}translate(e,t){return ie(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Ie.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Ie=new Fe,Le=new Fe().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Re=new Fe().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function ze(){let e={enabled:!0,workingColorSpace:A,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Ve(e.r),e.g=Ve(e.g),e.b=Ve(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=He(e.r),e.g=He(e.g),e.b=He(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?j:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[A]:{primaries:t,whitePoint:r,transfer:j,toXYZ:Le,fromXYZ:Re,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:k},outputColorSpaceConfig:{drawingBufferColorSpace:k}},[k]:{primaries:t,whitePoint:r,transfer:M,toXYZ:Le,fromXYZ:Re,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:k}}}),e}var Be=ze();function Ve(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function He(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Ue,We=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Ue===void 0&&(Ue=ee(`canvas`)),Ue.width=e.width,Ue.height=e.height;let t=Ue.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Ue}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=ee(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Ve(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Ve(t[e]/255)*255):t[e]=Ve(t[e]);return{data:t,width:e.width,height:e.height}}return B(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},Ge=0,Ke=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:Ge++}),this.uuid=fe(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(qe(r[t].image)):e.push(qe(r[t]))}else e=qe(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function qe(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?We.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(B(`Texture: Unable to serialize Texture.`),{})}var Je=0,Ye=new K,Xe=class r extends se{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,s=t,c=t,l=i,u=a,d=m,f=o,p=r.DEFAULT_ANISOTROPY,h=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:Je++}),this.uuid=fe(),this.name=``,this.source=new Ke(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=s,this.wrapT=c,this.magFilter=l,this.minFilter=u,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new G(0,0),this.repeat=new G(1,1),this.center=new G(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Fe,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ye).x}get height(){return this.source.getSize(Ye).y}get depth(){return this.source.getSize(Ye).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){B(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Xe.DEFAULT_IMAGE=null,Xe.DEFAULT_MAPPING=300,Xe.DEFAULT_ANISOTROPY=1;var Ze=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=H(this.x,e.x,t.x),this.y=H(this.y,e.y,t.y),this.z=H(this.z,e.z,t.z),this.w=H(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=H(this.x,e,t),this.y=H(this.y,e,t),this.z=H(this.z,e,t),this.w=H(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(H(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Qe=class extends se{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:i,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Ze(0,0,e,t),this.scissorTest=!1,this.viewport=new Ze(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Xe({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:i,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Ke(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},$e=class extends Qe{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},et=class extends Xe{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},tt=class extends Xe{constructor(e=null,n=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},nt=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/rt.setFromMatrixColumn(e,0).length(),i=1/rt.setFromMatrixColumn(e,1).length(),a=1/rt.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(at,e,ot)}lookAt(e,t,n){let r=this.elements;return lt.subVectors(e,t),lt.lengthSq()===0&&(lt.z=1),lt.normalize(),st.crossVectors(n,lt),st.lengthSq()===0&&(Math.abs(n.z)===1?lt.x+=1e-4:lt.z+=1e-4,lt.normalize(),st.crossVectors(n,lt)),st.normalize(),ct.crossVectors(lt,st),r[0]=st.x,r[4]=ct.x,r[8]=lt.x,r[1]=st.y,r[5]=ct.y,r[9]=lt.y,r[2]=st.z,r[6]=ct.z,r[10]=lt.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],I=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*I,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*I,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*I,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*I,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=rt.set(r[0],r[1],r[2]).length(),o=rt.set(r[4],r[5],r[6]).length(),s=rt.set(r[8],r[9],r[10]).length();i<0&&(a=-a),it.copy(this);let c=1/a,l=1/o,u=1/s;return it.elements[0]*=c,it.elements[1]*=c,it.elements[2]*=c,it.elements[4]*=l,it.elements[5]*=l,it.elements[6]*=l,it.elements[8]*=u,it.elements[9]*=u,it.elements[10]*=u,t.setFromRotationMatrix(it),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=I,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=I,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},rt=new K,it=new nt,at=new K(0,0,0),ot=new K(1,1,1),st=new K,ct=new K,lt=new K,ut=new nt,dt=new Ne,ft=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(H(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-H(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(H(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-H(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(H(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-H(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:B(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return ut.makeRotationFromQuaternion(e),this.setFromRotationMatrix(ut,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return dt.setFromEuler(this),this.setFromQuaternion(dt,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};ft.DEFAULT_ORDER=`XYZ`;var pt=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},mt=0,ht=new K,gt=new Ne,_t=new nt,vt=new K,yt=new K,bt=new K,xt=new Ne,St=new K(1,0,0),Ct=new K(0,1,0),wt=new K(0,0,1),Tt={type:`added`},Et={type:`removed`},Dt={type:`childadded`,child:null},Ot={type:`childremoved`,child:null},kt=class e extends se{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:mt++}),this.uuid=fe(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new K,n=new ft,r=new Ne,i=new K(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new nt},normalMatrix:{value:new Fe}}),this.matrix=new nt,this.matrixWorld=new nt,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new pt,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return gt.setFromAxisAngle(e,t),this.quaternion.multiply(gt),this}rotateOnWorldAxis(e,t){return gt.setFromAxisAngle(e,t),this.quaternion.premultiply(gt),this}rotateX(e){return this.rotateOnAxis(St,e)}rotateY(e){return this.rotateOnAxis(Ct,e)}rotateZ(e){return this.rotateOnAxis(wt,e)}translateOnAxis(e,t){return ht.copy(e).applyQuaternion(this.quaternion),this.position.add(ht.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(St,e)}translateY(e){return this.translateOnAxis(Ct,e)}translateZ(e){return this.translateOnAxis(wt,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(_t.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?vt.copy(e):vt.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),yt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_t.lookAt(yt,vt,this.up):_t.lookAt(vt,yt,this.up),this.quaternion.setFromRotationMatrix(_t),r&&(_t.extractRotation(r.matrixWorld),gt.setFromRotationMatrix(_t),this.quaternion.premultiply(gt.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(V(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(Tt),Dt.child=e,this.dispatchEvent(Dt),Dt.child=null):V(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Et),Ot.child=e,this.dispatchEvent(Ot),Ot.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),_t.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),_t.multiply(e.parent.matrixWorld)),e.applyMatrix4(_t),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(Tt),Dt.child=e,this.dispatchEvent(Dt),Dt.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yt,e,bt),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(yt,xt,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};kt.DEFAULT_UP=new K(0,1,0),kt.DEFAULT_MATRIX_AUTO_UPDATE=!0,kt.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var At=class extends kt{constructor(){super(),this.isGroup=!0,this.type=`Group`}},jt={type:`move`},Mt=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new At,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new At,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new At,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(jt)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new At;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},Nt={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Pt={h:0,s:0,l:0},Ft={h:0,s:0,l:0};function It(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var J=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=k){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,Be.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=Be.workingColorSpace){return this.r=e,this.g=t,this.b=n,Be.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=Be.workingColorSpace){if(e=pe(e,1),t=H(t,0,1),n=H(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=It(i,r,e+1/3),this.g=It(i,r,e),this.b=It(i,r,e-1/3)}return Be.colorSpaceToWorking(this,r),this}setStyle(e,t=k){function n(t){t!==void 0&&parseFloat(t)<1&&B(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:B(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);B(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=k){let n=Nt[e.toLowerCase()];return n===void 0?B(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Ve(e.r),this.g=Ve(e.g),this.b=Ve(e.b),this}copyLinearToSRGB(e){return this.r=He(e.r),this.g=He(e.g),this.b=He(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=k){return Be.workingToColorSpace(Lt.copy(this),e),Math.round(H(Lt.r*255,0,255))*65536+Math.round(H(Lt.g*255,0,255))*256+Math.round(H(Lt.b*255,0,255))}getHexString(e=k){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=Be.workingColorSpace){Be.workingToColorSpace(Lt.copy(this),t);let n=Lt.r,r=Lt.g,i=Lt.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=Be.workingColorSpace){return Be.workingToColorSpace(Lt.copy(this),t),e.r=Lt.r,e.g=Lt.g,e.b=Lt.b,e}getStyle(e=k){Be.workingToColorSpace(Lt.copy(this),e);let t=Lt.r,n=Lt.g,r=Lt.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Pt),this.setHSL(Pt.h+e,Pt.s+t,Pt.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Pt),e.getHSL(Ft);let n=he(Pt.h,Ft.h,t),r=he(Pt.s,Ft.s,t),i=he(Pt.l,Ft.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Lt=new J;J.NAMES=Nt;var Rt=class extends kt{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new ft,this.environmentIntensity=1,this.environmentRotation=new ft,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},zt=new K,Bt=new K,Vt=new K,Ht=new K,Ut=new K,Wt=new K,Gt=new K,Kt=new K,qt=new K,Jt=new K,Yt=new Ze,Xt=new Ze,Zt=new Ze,Qt=class e{constructor(e=new K,t=new K,n=new K){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),zt.subVectors(e,t),r.cross(zt);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){zt.subVectors(r,t),Bt.subVectors(n,t),Vt.subVectors(e,t);let a=zt.dot(zt),o=zt.dot(Bt),s=zt.dot(Vt),c=Bt.dot(Bt),l=Bt.dot(Vt),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Ht)!==null&&Ht.x>=0&&Ht.y>=0&&Ht.x+Ht.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Ht)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Ht.x),s.addScaledVector(a,Ht.y),s.addScaledVector(o,Ht.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return Yt.setScalar(0),Xt.setScalar(0),Zt.setScalar(0),Yt.fromBufferAttribute(e,t),Xt.fromBufferAttribute(e,n),Zt.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(Yt,i.x),a.addScaledVector(Xt,i.y),a.addScaledVector(Zt,i.z),a}static isFrontFacing(e,t,n,r){return zt.subVectors(n,t),Bt.subVectors(e,t),zt.cross(Bt).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return zt.subVectors(this.c,this.b),Bt.subVectors(this.a,this.b),zt.cross(Bt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Ut.subVectors(r,n),Wt.subVectors(i,n),Kt.subVectors(e,n);let s=Ut.dot(Kt),c=Wt.dot(Kt);if(s<=0&&c<=0)return t.copy(n);qt.subVectors(e,r);let l=Ut.dot(qt),u=Wt.dot(qt);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Ut,a);Jt.subVectors(e,i);let f=Ut.dot(Jt),p=Wt.dot(Jt);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Wt,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Gt.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Gt,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Ut,a).addScaledVector(Wt,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},$t=class{constructor(e=new K(1/0,1/0,1/0),t=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(tn.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(tn.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=tn.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,tn):tn.fromBufferAttribute(r,t),tn.applyMatrix4(e.matrixWorld),this.expandByPoint(tn);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),nn.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),nn.copy(e.boundingBox)),nn.applyMatrix4(e.matrixWorld),this.union(nn)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,tn),tn.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(un),dn.subVectors(this.max,un),rn.subVectors(e.a,un),an.subVectors(e.b,un),on.subVectors(e.c,un),sn.subVectors(an,rn),cn.subVectors(on,an),ln.subVectors(rn,on);let t=[0,-sn.z,sn.y,0,-cn.z,cn.y,0,-ln.z,ln.y,sn.z,0,-sn.x,cn.z,0,-cn.x,ln.z,0,-ln.x,-sn.y,sn.x,0,-cn.y,cn.x,0,-ln.y,ln.x,0];return!mn(t,rn,an,on,dn)||(t=[1,0,0,0,1,0,0,0,1],!mn(t,rn,an,on,dn))?!1:(fn.crossVectors(sn,cn),t=[fn.x,fn.y,fn.z],mn(t,rn,an,on,dn))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,tn).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(tn).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(en[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),en[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),en[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),en[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),en[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),en[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),en[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),en[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(en)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},en=[new K,new K,new K,new K,new K,new K,new K,new K],tn=new K,nn=new $t,rn=new K,an=new K,on=new K,sn=new K,cn=new K,ln=new K,un=new K,dn=new K,fn=new K,pn=new K;function mn(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){pn.fromArray(e,a);let o=i.x*Math.abs(pn.x)+i.y*Math.abs(pn.y)+i.z*Math.abs(pn.z),s=t.dot(pn),c=n.dot(pn),l=r.dot(pn);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var hn=new K,gn=new G,_n=0,vn=class extends se{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:_n++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=l,this.version=0,this._normalizationScale=e===void 0?void 0:Ae(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)gn.fromBufferAttribute(this,t),gn.applyMatrix3(e),this.setXY(t,gn.x,gn.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix3(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyMatrix4(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.applyNormalMatrix(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)hn.fromBufferAttribute(this,t),hn.transformDirection(e),this.setXYZ(t,hn.x,hn.y,hn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?je(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Me(e,this.array):Math.round(e*t)}},yn=class extends vn{constructor(e,t,n){super(new Uint16Array(e),t,n)}},bn=class extends vn{constructor(e,t,n){super(new Uint32Array(e),t,n)}},xn=class extends vn{constructor(e,t,n){super(new Float32Array(e),t,n)}},Sn=new $t,Cn=new K,wn=new K,Tn=class{constructor(e=new K,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?Sn.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;Cn.subVectors(e,this.center);let t=Cn.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(Cn,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(wn.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(Cn.copy(e.center).add(wn)),this.expandByPoint(Cn.copy(e.center).sub(wn))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},En=0,Dn=new nt,On=new kt,kn=new K,An=new $t,jn=new $t,Mn=new K,Nn=class e extends se{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:En++}),this.uuid=fe(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(L(e)?bn:yn)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new Fe().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Dn.makeRotationFromQuaternion(e),this.applyMatrix4(Dn),this}rotateX(e){return Dn.makeRotationX(e),this.applyMatrix4(Dn),this}rotateY(e){return Dn.makeRotationY(e),this.applyMatrix4(Dn),this}rotateZ(e){return Dn.makeRotationZ(e),this.applyMatrix4(Dn),this}translate(e,t,n){return Dn.makeTranslation(e,t,n),this.applyMatrix4(Dn),this}scale(e,t,n){return Dn.makeScale(e,t,n),this.applyMatrix4(Dn),this}lookAt(e){return On.lookAt(e),On.updateMatrix(),this.applyMatrix4(On.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(kn).negate(),this.translate(kn.x,kn.y,kn.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new xn(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&B(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new $t);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];An.setFromBufferAttribute(n),this.morphTargetsRelative?(Mn.addVectors(this.boundingBox.min,An.min),this.boundingBox.expandByPoint(Mn),Mn.addVectors(this.boundingBox.max,An.max),this.boundingBox.expandByPoint(Mn)):(this.boundingBox.expandByPoint(An.min),this.boundingBox.expandByPoint(An.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&V(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Tn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new K,1/0);else if(e){let n=this.boundingSphere.center;if(An.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];jn.setFromBufferAttribute(n),this.morphTargetsRelative?(Mn.addVectors(An.min,jn.min),An.expandByPoint(Mn),Mn.addVectors(An.max,jn.max),An.expandByPoint(Mn)):(An.expandByPoint(jn.min),An.expandByPoint(jn.max))}An.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)Mn.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(Mn));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)Mn.fromBufferAttribute(a,t),o&&(kn.fromBufferAttribute(e,t),Mn.add(kn)),r=Math.max(r,n.distanceToSquared(Mn))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&V(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){V(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new vn(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new K,s[e]=new K;let l=new K,u=new K,d=new K,f=new G,p=new G,m=new G,h=new K,g=new K;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new K,b=new K,x=new K,S=new K;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new vn(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new K,i=new K,a=new K,o=new K,s=new K,c=new K,l=new K,u=new K;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)Mn.fromBufferAttribute(e,t),Mn.normalize(),e.setXYZ(t,Mn.x,Mn.y,Mn.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new vn(a,r,i)}if(this.index===null)return B(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Pn=new K,Fn=new K,In=new Fe,Ln=class{constructor(e=new K(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Pn.subVectors(n,t).cross(Fn.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Pn),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||In.getNormalMatrix(e),r=this.coplanarPoint(Pn).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},Rn=0,zn=class extends se{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Rn++}),this.uuid=fe(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new J(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=N,this.stencilZFail=N,this.stencilZPass=N,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){B(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new J().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Ln().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new G().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new G().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Bn=new K,Vn=new K,Hn=new K,Un=new K,Wn=class{constructor(e=new K,t=new K(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Bn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Bn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Bn.copy(this.origin).addScaledVector(this.direction,t),Bn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){Vn.copy(e).add(t).multiplyScalar(.5),Hn.copy(t).sub(e).normalize(),Un.copy(this.origin).sub(Vn);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Hn),o=Un.dot(this.direction),s=-Un.dot(Hn),c=Un.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(Vn).addScaledVector(Hn,d),f}intersectSphere(e,t){if(e.radius<0)return null;Bn.subVectors(e.center,this.origin);let n=Bn.dot(this.direction),r=Bn.dot(Bn)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Bn)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,I=1/w,L=T-P*D,R=E-F*D,ee=O-P*A,te=k-F*A,z=j-P*N,ne=M-F*N,re=z*te-ne*ee,B=L*ne-R*z,V=ee*R-te*L;if(r){if(re<0||B<0||V<0)return null}else if((re<0||B<0||V<0)&&(re>0||B>0||V>0))return null;let ie=re+B+V;if(ie===0)return null;let ae=I*(re*D+B*A+V*N);return(ie>0?ae<0:ae>0)?null:this.at(ae/ie,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Gn=class extends zn{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new J(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ft,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Kn=new nt,qn=new Wn,Jn=new Tn,Yn=new K,Xn=new K,Zn=new K,Qn=new K,$n=new K,er=new K,tr=new K,nr=new K,Y=class extends kt{constructor(e=new Nn,t=new Gn){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){er.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&($n.fromBufferAttribute(s,e),a?er.addScaledVector($n,r):er.addScaledVector($n.sub(t),r))}t.add(er)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Jn.copy(n.boundingSphere),Jn.applyMatrix4(i),qn.copy(e.ray).recast(e.near),Jn.containsPoint(qn.origin)===!1&&(qn.intersectSphere(Jn,Yn)===null||qn.origin.distanceToSquared(Yn)>(e.far-e.near)**2)||(Kn.copy(i).invert(),qn.copy(e.ray).applyMatrix4(Kn),(n.boundingBox===null||qn.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,qn)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=ir(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=ir(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=ir(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=ir(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function rr(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;nr.copy(s),nr.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(nr);return l<n.near||l>n.far?null:{distance:l,point:nr.clone(),object:e}}function ir(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Xn),e.getVertexPosition(c,Zn),e.getVertexPosition(l,Qn);let u=rr(e,t,n,r,Xn,Zn,Qn,tr);if(u){let e=new K;Qt.getBarycoord(tr,Xn,Zn,Qn,e),i&&(u.uv=Qt.getInterpolatedAttribute(i,s,c,l,e,new G)),a&&(u.uv1=Qt.getInterpolatedAttribute(a,s,c,l,e,new G)),o&&(u.normal=Qt.getInterpolatedAttribute(o,s,c,l,e,new K),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new K,materialIndex:0};Qt.getNormal(Xn,Zn,Qn,t.normal),u.face=t,u.barycoord=e}return u}var ar=class extends Xe{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},or=class extends vn{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},sr=new nt,cr=new nt,lr=[],ur=new $t,dr=new nt,fr=new Y,pr=new Tn,mr=class extends Y{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new or(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,dr)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new $t),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,sr),ur.copy(e.boundingBox).applyMatrix4(sr),this.boundingBox.union(ur)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new Tn),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,sr),pr.copy(e.boundingSphere).applyMatrix4(sr),this.boundingSphere.union(pr)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(fr.geometry=this.geometry,fr.material=this.material,fr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),pr.copy(this.boundingSphere),pr.applyMatrix4(n),e.ray.intersectsSphere(pr)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,sr),cr.multiplyMatrices(n,sr),fr.matrixWorld=cr,fr.raycast(e,lr);for(let e=0,n=lr.length;e<n;e++){let n=lr[e];n.instanceId=i,n.object=this,t.push(n)}lr.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new or(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new ar(new Float32Array(r*this.count),r,this.count,_,l));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null)}},hr=new Tn,gr=new G(.5,.5),_r=new K,vr=class{constructor(e=new Ln,t=new Ln,n=new Ln,r=new Ln,i=new Ln,a=new Ln){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=I,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),hr.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),hr.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(hr)}intersectsSprite(e){return hr.center.set(0,0,0),hr.radius=.7071067811865476+gr.distanceTo(e.center),hr.applyMatrix4(e.matrixWorld),this.intersectsSphere(hr)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(_r.x=r.normal.x>0?e.max.x:e.min.x,_r.y=r.normal.y>0?e.max.y:e.min.y,_r.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(_r)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},yr=new nt,br=class e{constructor(){this.coordinateSystem=I,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];yr.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new vr),n[e].setFromProjectionMatrix(yr,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new vr),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},xr=class extends zn{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new J(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},Sr=new K,Cr=new K,wr=new nt,Tr=new Wn,Er=new Tn,Dr=new K,Or=new K,kr=class extends kt{constructor(e=new Nn,t=new xr){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)Sr.fromBufferAttribute(t,e-1),Cr.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=Sr.distanceTo(Cr);e.setAttribute(`lineDistance`,new xn(n,1))}else B(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Er.copy(n.boundingSphere),Er.applyMatrix4(r),Er.radius+=i,e.ray.intersectsSphere(Er)===!1)return;wr.copy(r).invert(),Tr.copy(e.ray).applyMatrix4(wr);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=Ar(this,e,Tr,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=Ar(this,e,Tr,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=Ar(this,e,Tr,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=Ar(this,e,Tr,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Ar(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(Sr.fromBufferAttribute(s,i),Cr.fromBufferAttribute(s,a),n.distanceSqToSegment(Sr,Cr,Dr,Or)>r)return;Dr.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(Dr);if(!(c<t.near||c>t.far))return{distance:c,point:Or.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var jr=new K,Mr=new K,Nr=class extends kr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)jr.fromBufferAttribute(t,e),Mr.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+jr.distanceTo(Mr);e.setAttribute(`lineDistance`,new xn(n,1))}else B(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Pr=class extends zn{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new J(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},Fr=new nt,Ir=new Wn,Lr=new Tn,Rr=new K,zr=class extends kt{constructor(e=new Nn,t=new Pr){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Lr.copy(n.boundingSphere),Lr.applyMatrix4(r),Lr.radius+=i,e.ray.intersectsSphere(Lr)===!1)return;Fr.copy(r).invert(),Ir.copy(e.ray).applyMatrix4(Fr);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Rr.fromBufferAttribute(l,n),Br(Rr,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Rr.fromBufferAttribute(l,a),Br(Rr,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function Br(e,t,n,r,i,a,o){let s=Ir.distanceSqToPoint(e);if(s<n){let n=new K;Ir.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Vr=class extends Xe{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},Hr=class extends Xe{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Ur=class extends Xe{constructor(e,t,n=c,i,a,o,s=r,l=r,u,d=h,f=1){if(d!==1026&&d!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:f},i,a,o,s,l,d,n,u),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ke(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Wr=class extends Ur{constructor(e,t=c,n=301,i,a,o=r,s=r,l,u=h){let d={width:e,height:e,depth:1},f=[d,d,d,d,d,d];super(e,e,t,n,i,a,o,s,l,u),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Gr=class extends Xe{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},X=class e extends Nn{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new xn(c,3)),this.setAttribute(`normal`,new xn(l,3)),this.setAttribute(`uv`,new xn(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new K;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Kr=class e extends Nn{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new K,l=new G;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new xn(a,3)),this.setAttribute(`normal`,new xn(o,3)),this.setAttribute(`uv`,new xn(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},qr=class e extends Nn{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new xn(u,3)),this.setAttribute(`normal`,new xn(d,3)),this.setAttribute(`uv`,new xn(f,2));function _(){let a=new K,_=new K,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new G,m=new K,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Jr=class e extends qr{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Yr=class e extends Nn{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new xn(i,3)),this.setAttribute(`normal`,new xn(i.slice(),3)),this.setAttribute(`uv`,new xn(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new K,r=new K,i=new K;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new K;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new K;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new K,t=new K,n=new K,r=new K,o=new G,s=new G,c=new G;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Xr=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){B(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new G:new K);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new K,r=[],i=[],a=[],o=new K,s=new nt;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new K)}i[0]=new K,a[0]=new K;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(H(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(H(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Zr=class extends Xr{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new G){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Qr=class extends Zr{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function $r(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var ei=new K,ti=new K,ni=new $r,ri=new $r,ii=new $r,ai=class extends Xr{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new K){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(ti.subVectors(r[0],r[1]).add(r[0]),c=ti);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(ei.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=ei),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),ni.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),ri.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),ii.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(ni.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),ri.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),ii.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(ni.calc(s),ri.calc(s),ii.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new K().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function oi(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function si(e,t){let n=1-e;return n*n*t}function ci(e,t){return 2*(1-e)*e*t}function li(e,t){return e*e*t}function ui(e,t,n,r){return si(e,t)+ci(e,n)+li(e,r)}function di(e,t){let n=1-e;return n*n*n*t}function fi(e,t){let n=1-e;return 3*n*n*e*t}function pi(e,t){return 3*(1-e)*e*e*t}function mi(e,t){return e*e*e*t}function hi(e,t,n,r,i){return di(e,t)+fi(e,n)+pi(e,r)+mi(e,i)}var gi=class extends Xr{constructor(e=new G,t=new G,n=new G,r=new G){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(hi(e,r.x,i.x,a.x,o.x),hi(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},_i=class extends Xr{constructor(e=new K,t=new K,n=new K,r=new K){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(hi(e,r.x,i.x,a.x,o.x),hi(e,r.y,i.y,a.y,o.y),hi(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},vi=class extends Xr{constructor(e=new G,t=new G){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new G){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new G){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},yi=class extends Xr{constructor(e=new K,t=new K){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new K){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new K){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},bi=class extends Xr{constructor(e=new G,t=new G,n=new G){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(ui(e,r.x,i.x,a.x),ui(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},xi=class extends Xr{constructor(e=new K,t=new K,n=new K){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(ui(e,r.x,i.x,a.x),ui(e,r.y,i.y,a.y),ui(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},Si=Object.freeze({__proto__:null,ArcCurve:Qr,CatmullRomCurve3:ai,CubicBezierCurve:gi,CubicBezierCurve3:_i,EllipseCurve:Zr,LineCurve:vi,LineCurve3:yi,QuadraticBezierCurve:bi,QuadraticBezierCurve3:xi,SplineCurve:class extends Xr{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new G){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(oi(o,s.x,c.x,l.x,u.x),oi(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new G().fromArray(n))}return this}}}),Ci=class e extends Yr{constructor(e=1,t=0){let n=(1+Math.sqrt(5))/2,r=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1];super(r,[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1],e,t),this.type=`IcosahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},wi=class e extends Nn{constructor(e=[new G(0,-.5),new G(.5,0),new G(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=H(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new K,d=new G,f=new K,p=new K,m=new K,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new xn(a,3)),this.setAttribute(`uv`,new xn(o,2)),this.setAttribute(`normal`,new xn(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},Ti=class e extends Yr{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},Ei=class e extends Nn{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new xn(p,3)),this.setAttribute(`normal`,new xn(m,3)),this.setAttribute(`uv`,new xn(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},Di=class e extends Nn{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new K,p=new G;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new xn(s,3)),this.setAttribute(`normal`,new xn(c,3)),this.setAttribute(`uv`,new xn(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},Oi=class e extends Nn{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new K,d=new K,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new xn(p,3)),this.setAttribute(`normal`,new xn(m,3)),this.setAttribute(`uv`,new xn(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},ki=class e extends Nn{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new K,f=new K,p=new K;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new xn(c,3)),this.setAttribute(`normal`,new xn(l,3)),this.setAttribute(`uv`,new xn(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},Ai=class e extends Nn{constructor(e=new xi(new K(-1,-1,0),new K(-1,1,0),new K(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new K,s=new K,c=new G,l=new K,u=[],d=[],f=[],p=[];m(),this.setIndex(p),this.setAttribute(`position`,new xn(u,3)),this.setAttribute(`normal`,new xn(d,3)),this.setAttribute(`uv`,new xn(f,2));function m(){for(let e=0;e<t;e++)h(e);h(i===!1?t:0),_(),g()}function h(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function g(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}function _(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new Si[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function ji(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(Ni(i))i.isRenderTargetTexture?(B(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(Ni(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function Mi(e){let t={};for(let n=0;n<e.length;n++){let r=ji(e[n]);for(let e in r)t[e]=r[e]}return t}function Ni(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function Pi(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function Fi(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Be.workingColorSpace}var Ii={clone:ji,merge:Mi},Li=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Ri=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,zi=class extends zn{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Li,this.fragmentShader=Ri,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=ji(e.uniforms),this.uniformsGroups=Pi(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new J().setHex(r.value);break;case`v2`:this.uniforms[n].value=new G().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new K().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Ze().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new Fe().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new nt().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},Bi=class extends zi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Vi=class extends zn{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new J(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new J(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new G(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new ft,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Hi=class extends zn{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type=`MeshNormalMaterial`,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new G(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}},Ui=class extends zn{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Wi=class extends zn{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Gi(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Ki(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var qi=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},Ji=class extends qi{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:E,endingEnd:E}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case D:i=e,o=2*t-n;break;case O:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case D:a=e,s=2*n-t;break;case O:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Yi=class extends qi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},Xi=class extends qi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Zi=class extends qi{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=ea(n,t,g,y,r);i[p]=Qi(x,o,_,b,m)}return i}};function Qi(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function $i(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function ea(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Qi(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=$i(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var ta=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Gi(t,this.TimeBufferType),this.values=Gi(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Gi(e.times,Array),values:Gi(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Ki(e.settings)&&(n.settings={inTangents:Gi(e.settings.inTangents,Array),outTangents:Gi(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new Xi(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Yi(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new Ji(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Zi(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case S:t=this.InterpolantFactoryMethodDiscrete;break;case C:t=this.InterpolantFactoryMethodLinear;break;case w:t=this.InterpolantFactoryMethodSmooth;break;case T:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return B(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return S;case this.InterpolantFactoryMethodLinear:return C;case this.InterpolantFactoryMethodSmooth:return w;case this.InterpolantFactoryMethodBezier:return T}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Ki(this.settings)&&(na(this.settings.inTangents,e),na(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Ki(this.settings)&&(ra(this.settings.inTangents,e),ra(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(V(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(V(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){V(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){V(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&R(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){V(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===w,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,Ki(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function na(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function ra(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}ta.prototype.ValueTypeName=``,ta.prototype.TimeBufferType=Float32Array,ta.prototype.ValueBufferType=Float32Array,ta.prototype.DefaultInterpolation=C;var ia=class extends ta{constructor(e,t,n){super(e,t,n)}};ia.prototype.ValueTypeName=`bool`,ia.prototype.ValueBufferType=Array,ia.prototype.DefaultInterpolation=S,ia.prototype.InterpolantFactoryMethodLinear=void 0,ia.prototype.InterpolantFactoryMethodSmooth=void 0;var aa=class extends ta{constructor(e,t,n,r){super(e,t,n,r)}};aa.prototype.ValueTypeName=`color`;var oa=class extends ta{constructor(e,t,n,r){super(e,t,n,r)}};oa.prototype.ValueTypeName=`number`;var sa=class extends qi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Ne.slerpFlat(i,0,a,c-o,a,c,s);return i}},ca=class extends ta{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new sa(this.times,this.values,this.getValueSize(),e)}};ca.prototype.ValueTypeName=`quaternion`,ca.prototype.InterpolantFactoryMethodSmooth=void 0;var la=class extends ta{constructor(e,t,n){super(e,t,n)}};la.prototype.ValueTypeName=`string`,la.prototype.ValueBufferType=Array,la.prototype.DefaultInterpolation=S,la.prototype.InterpolantFactoryMethodLinear=void 0,la.prototype.InterpolantFactoryMethodSmooth=void 0;var ua=class extends ta{constructor(e,t,n,r){super(e,t,n,r)}};ua.prototype.ValueTypeName=`vector`;var da=class extends kt{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new J(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},fa=class extends da{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(kt.DEFAULT_UP),this.updateMatrix(),this.groundColor=new J(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},pa=new nt,ma=new K,ha=new K,ga=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new G(512,512),this.mapType=o,this.map=null,this.mapPass=null,this.matrix=new nt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new vr,this._frameExtents=new G(1,1),this._viewportCount=1,this._viewports=[new Ze(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;ma.setFromMatrixPosition(e.matrixWorld),t.position.copy(ma),ha.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(ha),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){pa.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(pa,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(pa)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},_a=new K,va=new Ne,ya=new K,ba=class extends kt{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new nt,this.projectionMatrix=new nt,this.projectionMatrixInverse=new nt,this.coordinateSystem=I,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(_a,va,ya),ya.x===1&&ya.y===1&&ya.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_a,va,ya.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(_a,va,ya),ya.x===1&&ya.y===1&&ya.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(_a,va,ya.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},xa=new K,Sa=new G,Ca=new G,wa=class extends ba{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=de*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(ue*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return de*2*Math.atan(Math.tan(ue*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){xa.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(xa.x,xa.y).multiplyScalar(-e/xa.z),xa.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(xa.x,xa.y).multiplyScalar(-e/xa.z)}getViewSize(e,t){return this.getViewBounds(e,Sa,Ca),t.subVectors(Ca,Sa)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(ue*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},Ta=class extends ga{constructor(){super(new wa(90,1,.5,500)),this.isPointLightShadow=!0}},Ea=class extends da{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new Ta}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},Da=class extends ba{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},Oa=class extends ga{constructor(){super(new Da(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ka=class extends da{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(kt.DEFAULT_UP),this.updateMatrix(),this.target=new kt,this.shadow=new Oa}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Aa=-90,ja=1,Ma=class extends kt{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new wa(Aa,ja,e,t);r.layers=this.layers,this.add(r);let i=new wa(Aa,ja,e,t);i.layers=this.layers,this.add(i);let a=new wa(Aa,ja,e,t);a.layers=this.layers,this.add(a);let o=new wa(Aa,ja,e,t);o.layers=this.layers,this.add(o);let s=new wa(Aa,ja,e,t);s.layers=this.layers,this.add(s);let c=new wa(Aa,ja,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Na=class extends wa{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},Pa=`\\[\\]\\.:\\/`,Fa=RegExp(`[\\[\\]\\.:\\/]`,`g`),Ia=`[^\\[\\]\\.:\\/]`,La=`[^`+Pa.replace(`\\.`,``)+`]`,Ra=`((?:WC+[\\/:])*)`.replace(`WC`,Ia),za=`(WCOD+)?`.replace(`WCOD`,La),Ba=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,Ia),Va=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,Ia),Ha=RegExp(`^`+Ra+za+Ba+Va+`$`),Ua=[`material`,`materials`,`bones`,`map`],Wa=class{constructor(e,t,n){let r=n||Ga.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ga=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(Fa,``)}static parseTrackName(e){let t=Ha.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);Ua.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){B(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){V(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){V(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){V(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){V(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){V(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){V(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ga.Composite=Wa,Ga.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Ga.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Ga.prototype.GetterByBindingType=[Ga.prototype._getValue_direct,Ga.prototype._getValue_array,Ga.prototype._getValue_arrayElement,Ga.prototype._getValue_toArray],Ga.prototype.SetterByBindingTypeAndVersioning=[[Ga.prototype._setValue_direct,Ga.prototype._setValue_direct_setNeedsUpdate,Ga.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ga.prototype._setValue_array,Ga.prototype._setValue_array_setNeedsUpdate,Ga.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ga.prototype._setValue_arrayElement,Ga.prototype._setValue_arrayElement_setNeedsUpdate,Ga.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ga.prototype._setValue_fromArray,Ga.prototype._setValue_fromArray_setNeedsUpdate,Ga.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function Ka(e,t,n,r){let i=qa(r);switch(n){case 1021:return e*t;case _:case v:return e*t/i.components*i.byteLength;case y:case b:return e*t*2/i.components*i.byteLength;case 1022:return e*t*3/i.components*i.byteLength;case m:case x:return e*t*4/i.components*i.byteLength;case 33776:case 33777:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(e,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(e,8)*Math.max(t,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 37496:case 37490:case 37491:case 37808:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(e/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(e/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function qa(e){switch(e){case o:case 1010:return{byteLength:1,components:1};case s:case 1011:case u:return{byteLength:2,components:1};case d:case f:return{byteLength:2,components:4};case c:case 1013:case l:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?B(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function Ja(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Ya(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var Xa={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},Z={common:{diffuse:{value:new J(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Fe}},envmap:{envMap:{value:null},envMapRotation:{value:new Fe},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Fe}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Fe}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Fe},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Fe},normalScale:{value:new G(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Fe},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Fe}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Fe}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Fe}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new J(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new J(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0},uvTransform:{value:new Fe}},sprite:{diffuse:{value:new J(0xffffff)},opacity:{value:1},center:{value:new G(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Fe},alphaMap:{value:null},alphaMapTransform:{value:new Fe},alphaTest:{value:0}}},Za={basic:{uniforms:Mi([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.fog]),vertexShader:Xa.meshbasic_vert,fragmentShader:Xa.meshbasic_frag},lambert:{uniforms:Mi([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new J(0)},envMapIntensity:{value:1}}]),vertexShader:Xa.meshlambert_vert,fragmentShader:Xa.meshlambert_frag},phong:{uniforms:Mi([Z.common,Z.specularmap,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,Z.lights,{emissive:{value:new J(0)},specular:{value:new J(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Xa.meshphong_vert,fragmentShader:Xa.meshphong_frag},standard:{uniforms:Mi([Z.common,Z.envmap,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.roughnessmap,Z.metalnessmap,Z.fog,Z.lights,{emissive:{value:new J(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xa.meshphysical_vert,fragmentShader:Xa.meshphysical_frag},toon:{uniforms:Mi([Z.common,Z.aomap,Z.lightmap,Z.emissivemap,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.gradientmap,Z.fog,Z.lights,{emissive:{value:new J(0)}}]),vertexShader:Xa.meshtoon_vert,fragmentShader:Xa.meshtoon_frag},matcap:{uniforms:Mi([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,Z.fog,{matcap:{value:null}}]),vertexShader:Xa.meshmatcap_vert,fragmentShader:Xa.meshmatcap_frag},points:{uniforms:Mi([Z.points,Z.fog]),vertexShader:Xa.points_vert,fragmentShader:Xa.points_frag},dashed:{uniforms:Mi([Z.common,Z.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xa.linedashed_vert,fragmentShader:Xa.linedashed_frag},depth:{uniforms:Mi([Z.common,Z.displacementmap]),vertexShader:Xa.depth_vert,fragmentShader:Xa.depth_frag},normal:{uniforms:Mi([Z.common,Z.bumpmap,Z.normalmap,Z.displacementmap,{opacity:{value:1}}]),vertexShader:Xa.meshnormal_vert,fragmentShader:Xa.meshnormal_frag},sprite:{uniforms:Mi([Z.sprite,Z.fog]),vertexShader:Xa.sprite_vert,fragmentShader:Xa.sprite_frag},background:{uniforms:{uvTransform:{value:new Fe},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xa.background_vert,fragmentShader:Xa.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Fe}},vertexShader:Xa.backgroundCube_vert,fragmentShader:Xa.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xa.cube_vert,fragmentShader:Xa.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xa.equirect_vert,fragmentShader:Xa.equirect_frag},distance:{uniforms:Mi([Z.common,Z.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xa.distance_vert,fragmentShader:Xa.distance_frag},shadow:{uniforms:Mi([Z.lights,Z.fog,{color:{value:new J(0)},opacity:{value:1}}]),vertexShader:Xa.shadow_vert,fragmentShader:Xa.shadow_frag}};Za.physical={uniforms:Mi([Za.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Fe},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Fe},clearcoatNormalScale:{value:new G(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Fe},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new Fe},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Fe},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Fe},sheen:{value:0},sheenColor:{value:new J(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Fe},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Fe},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Fe},transmissionSamplerSize:{value:new G},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Fe},attenuationDistance:{value:0},attenuationColor:{value:new J(0)},specularColor:{value:new J(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Fe},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Fe},anisotropyVector:{value:new G},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Fe}}]),vertexShader:Xa.meshphysical_vert,fragmentShader:Xa.meshphysical_frag};var Qa={r:0,b:0,g:0},$a=new nt,eo=new Fe;eo.set(-1,0,0,0,1,0,0,0,1);function to(e,t,n,r,i,a){let o=new J(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new Y(new X(1,1,1),new zi({name:`BackgroundCubeMaterial`,uniforms:ji(Za.backgroundCube.uniforms),vertexShader:Za.backgroundCube.vertexShader,fragmentShader:Za.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4($a.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(eo),l.material.toneMapped=Be.getTransfer(i.colorSpace)!==M,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Y(new Ei(2,2),new zi({name:`BackgroundMaterial`,uniforms:ji(Za.background.uniforms),vertexShader:Za.background.vertexShader,fragmentShader:Za.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=Be.getTransfer(i.colorSpace)!==M,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(Qa,Fi(e)),n.buffers.color.setClear(Qa.r,Qa.g,Qa.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function no(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function ro(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function io(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(B(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&B(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&B(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function ao(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Ln,s=new Fe,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var oo=class extends $e{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Vr(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new X(5,5,5),a=new zi({name:`CubemapFromEquirect`,uniforms:ji(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});a.uniforms.tEquirect.value=t;let o=new Y(r,a),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=i),new Ma(1,10,this).update(e,o),t.minFilter=s,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},so=256,co=3,lo=20,uo=256,fo=16,po=3,mo=new K,ho=new J,go=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Ma(1,10,null),this._boxMesh=new Y(new X(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=mo}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(ho));let h=new Ma(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Co(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=So(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(so,Oe(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?so:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=_o(e,!1,!1),n=Math.log2(e)-co;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=_o(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Co()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=So()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=yo(),this._integrationMaterial=bo());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/fo);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-po)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(uo*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=xo());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function _o(e,t,n){return new oo(e,{minFilter:a,generateMipmaps:t,type:u,colorSpace:A,depthBuffer:n})}function vo(e,t,n){return new zi({name:e,uniforms:t,vertexShader:Xa.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function yo(){return vo(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${uo}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function bo(){return vo(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:fo}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function xo(){return vo(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${lo}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function So(){return vo(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Co(){return vo(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function wo(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new oo(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new go(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new go(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function To(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&ie(`WebGLRenderer: `+e+` extension not supported.`),t}}}function Eo(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?bn:yn)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function Do(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Oo(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:V(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function ko(e,t,n){let r=new WeakMap,i=new Ze;function a(a,o,s){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u===void 0?0:u.length,f=r.get(o);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],u=o.morphAttributes.color||[],p=0;e===!0&&(p=1),n===!0&&(p=2),a===!0&&(p=3);let m=o.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new et(g,m,h,d);_.type=l,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let r=s[t],o=c[t],l=u[t],d=m*h*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(l,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=l.itemSize===4?i.w:1)}}f={count:d,texture:_,size:new G(m,h)},r.set(o,f);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}return{update:a}}function Ao(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var jo={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function Mo(e,t,n,r,i,a){let o=new $e(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,d=new Nn;d.setAttribute(`position`,new xn([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute(`uv`,new xn([0,2,0,0,2,0],2));let f=new Bi({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),m=new Y(d,f),h=new Da(-1,1,1,-1,0,1),_=null,v=null,y=!1,b,x=null,S=[],C=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<S.length;n++){let r=S[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){S=e,C=S.length>0&&S[0].isRenderPass===!0;let t=o.width,n=o.height;S.length>0&&s===null&&(s=new $e(t,n,{type:u,depthBuffer:!1,stencilBuffer:!1}),c=new $e(t,n,{type:u,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&S.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Ur(t,n),a===!0&&(l.format=g,l.type=p)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<S.length;e++){let i=S[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(y||e.toneMapping===0&&S.length===0)return!1;if(x=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return C===!1&&e.setRenderTarget(o),b=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return C},this.end=function(e,t){e.toneMapping=b,y=!0;let n=o,r=s;for(let i=0;i<S.length;i++){let a=S[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(_!==e.outputColorSpace||v!==e.toneMapping){_=e.outputColorSpace,v=e.toneMapping,f.defines={},Be.getTransfer(_)===`srgb`&&(f.defines.SRGB_TRANSFER=``);let t=jo[v];t&&(f.defines[t]=``),f.needsUpdate=!0}f.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(x),e.render(m,h),x=null,y=!1},this.isCompositing=function(){return y},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),d.dispose(),f.dispose()}}var No=new Xe,Po=new Ur(1,1),Fo=new Wr(1),Io=new et,Lo=new tt,Ro=new Vr,zo=[],Bo=[],Vo=new Float32Array(16),Ho=new Float32Array(9),Uo=new Float32Array(4);function Wo(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=zo[i];if(a===void 0&&(a=new Float32Array(i),zo[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Go(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Ko(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function qo(e,t){let n=Bo[t];n===void 0&&(n=new Int32Array(t),Bo[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function Jo(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Yo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Go(n,t))return;e.uniform2fv(this.addr,t),Ko(n,t)}}function Xo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Go(n,t))return;e.uniform3fv(this.addr,t),Ko(n,t)}}function Zo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Go(n,t))return;e.uniform4fv(this.addr,t),Ko(n,t)}}function Qo(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Go(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Ko(n,t)}else{if(Go(n,r))return;Uo.set(r),e.uniformMatrix2fv(this.addr,!1,Uo),Ko(n,r)}}function $o(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Go(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Ko(n,t)}else{if(Go(n,r))return;Ho.set(r),e.uniformMatrix3fv(this.addr,!1,Ho),Ko(n,r)}}function es(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Go(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Ko(n,t)}else{if(Go(n,r))return;Vo.set(r),e.uniformMatrix4fv(this.addr,!1,Vo),Ko(n,r)}}function ts(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function ns(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Go(n,t))return;e.uniform2iv(this.addr,t),Ko(n,t)}}function rs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Go(n,t))return;e.uniform3iv(this.addr,t),Ko(n,t)}}function is(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Go(n,t))return;e.uniform4iv(this.addr,t),Ko(n,t)}}function as(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function os(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Go(n,t))return;e.uniform2uiv(this.addr,t),Ko(n,t)}}function ss(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Go(n,t))return;e.uniform3uiv(this.addr,t),Ko(n,t)}}function cs(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Go(n,t))return;e.uniform4uiv(this.addr,t),Ko(n,t)}}function ls(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function us(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?ls(Po):No,n.setTexture2D(t||a,i)}function ds(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||Lo,i)}function fs(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?ls(Fo):Ro,n.setTextureCube(t||a,i)}function ps(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||Io,i)}function ms(e){switch(e){case 5126:return Jo;case 35664:return Yo;case 35665:return Xo;case 35666:return Zo;case 35674:return Qo;case 35675:return $o;case 35676:return es;case 5124:case 35670:return ts;case 35667:case 35671:return ns;case 35668:case 35672:return rs;case 35669:case 35673:return is;case 5125:return as;case 36294:return os;case 36295:return ss;case 36296:return cs;case 35678:case 36198:case 36298:case 36306:case 35682:return us;case 35679:case 36299:case 36307:return ds;case 35680:case 36300:case 36308:case 36293:return fs;case 36289:case 36303:case 36311:case 36292:return ps}}function hs(e,t){e.uniform1fv(this.addr,t)}function gs(e,t){let n=Wo(t,this.size,2);e.uniform2fv(this.addr,n)}function _s(e,t){let n=Wo(t,this.size,3);e.uniform3fv(this.addr,n)}function vs(e,t){let n=Wo(t,this.size,4);e.uniform4fv(this.addr,n)}function ys(e,t){let n=Wo(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function bs(e,t){let n=Wo(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function xs(e,t){let n=Wo(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function Ss(e,t){e.uniform1iv(this.addr,t)}function Cs(e,t){e.uniform2iv(this.addr,t)}function ws(e,t){e.uniform3iv(this.addr,t)}function Ts(e,t){e.uniform4iv(this.addr,t)}function Es(e,t){e.uniform1uiv(this.addr,t)}function Ds(e,t){e.uniform2uiv(this.addr,t)}function Os(e,t){e.uniform3uiv(this.addr,t)}function ks(e,t){e.uniform4uiv(this.addr,t)}function As(e,t,n){let r=this.cache,i=t.length,a=qo(n,i);Go(r,a)||(e.uniform1iv(this.addr,a),Ko(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?ls(Po):No;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function js(e,t,n){let r=this.cache,i=t.length,a=qo(n,i);Go(r,a)||(e.uniform1iv(this.addr,a),Ko(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||Lo,a[e])}function Ms(e,t,n){let r=this.cache,i=t.length,a=qo(n,i);Go(r,a)||(e.uniform1iv(this.addr,a),Ko(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?ls(Fo):Ro;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function Ns(e,t,n){let r=this.cache,i=t.length,a=qo(n,i);Go(r,a)||(e.uniform1iv(this.addr,a),Ko(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||Io,a[e])}function Ps(e){switch(e){case 5126:return hs;case 35664:return gs;case 35665:return _s;case 35666:return vs;case 35674:return ys;case 35675:return bs;case 35676:return xs;case 5124:case 35670:return Ss;case 35667:case 35671:return Cs;case 35668:case 35672:return ws;case 35669:case 35673:return Ts;case 5125:return Es;case 36294:return Ds;case 36295:return Os;case 36296:return ks;case 35678:case 36198:case 36298:case 36306:case 35682:return As;case 35679:case 36299:case 36307:return js;case 35680:case 36300:case 36308:case 36293:return Ms;case 36289:case 36303:case 36311:case 36292:return Ns}}var Fs=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=ms(t.type)}},Is=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=Ps(t.type)}},Ls=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},Rs=/(\w+)(\])?(\[|\.)?/g;function zs(e,t){e.seq.push(t),e.map[t.id]=t}function Bs(e,t,n){let r=e.name,i=r.length;for(Rs.lastIndex=0;;){let a=Rs.exec(r),o=Rs.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){zs(n,l===void 0?new Fs(s,e,t):new Is(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new Ls(s),zs(n,e)),n=e}}}var Vs=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);Bs(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Hs(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var Us=37297,Ws=0;function Gs(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Ks=new Fe;function qs(e){Be._getMatrix(Ks,Be.workingColorSpace,e);let t=`mat3( ${Ks.elements.map(e=>e.toFixed(4))} )`;switch(Be.getTransfer(e)){case j:return[t,`LinearTransferOETF`];case M:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function Js(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Gs(e.getShaderSource(t),r)}return i}function Ys(e,t){let n=qs(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var Xs={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Zs(e,t){let n=Xs[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Qs=new K;function $s(){return Be.getLuminanceCoefficients(Qs),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Qs.x.toFixed(4)}, ${Qs.y.toFixed(4)}, ${Qs.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function ec(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(rc).join(`
`)}function tc(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function nc(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function rc(e){return e!==``}function ic(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ac(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var oc=/^[ \t]*#include +<([\w\d./]+)>/gm;function sc(e){return e.replace(oc,cc)}function cc(e,t){let n=Xa[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return sc(n)}var lc=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function uc(e){return e.replace(lc,dc)}function dc(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function fc(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var pc={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function mc(e){return pc[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var hc={302:`ENVMAP_MODE_REFRACTION`};function gc(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:hc[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var _c={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function vc(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:_c[e.combine]||`ENVMAP_BLENDING_NONE`}function yc(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=mc(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=gc(n),d=vc(n),f=ec(n),p=tc(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(rc).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(rc).join(`
`),g.length>0&&(g+=`
`)):(h=[fc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(rc).join(`
`),g=[fc(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:Xa.tonemapping_pars_fragment,n.toneMapping===0?``:Zs(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,Xa.colorspace_pars_fragment,Ys(`linearToOutputTexel`,n.outputColorSpace),$s(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(rc).join(`
`)),o=sc(o),o=ic(o,n),o=ac(o,n),s=sc(s),s=ic(s,n),s=ac(s,n),o=uc(o),s=uc(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Hs(i,i.VERTEX_SHADER,v),x=Hs(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=Js(i,b,`vertex`),n=Js(i,x,`fragment`);V(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Vs(i,m),w=nc(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,Us)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Ws++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var bc=0,xc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new Sc(e),t.set(e,n)),n}},Sc=class{constructor(e){this.id=bc++,this.code=e,this.usedTimes=0}};function Cc(e){return e===1030||e===37490||e===36285}function wc(e,t,n,r,i,a){let o=new pt,s=new xc,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Za[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,I=!!b,L=I&&b.isPMREMTexture===!0,R=!!i.aoMap,ee=!!i.lightMap,te=!!i.bumpMap&&i.wireframe===!1,z=!!i.normalMap,ne=!!i.displacementMap,re=!!i.emissiveMap,V=!!i.metalnessMap,ie=!!i.roughnessMap,ae=i.anisotropy>0,oe=i.clearcoat>0,se=i.diffuseRoughness>0,ce=i.dispersion>0,le=i.retroreflectivity>0,ue=i.iridescence>0,de=i.sheen>0,fe=i.transmission>0,H=ae&&!!i.anisotropyMap,pe=oe&&!!i.clearcoatMap,me=oe&&!!i.clearcoatNormalMap,U=oe&&!!i.clearcoatRoughnessMap,he=se&&!!i.diffuseRoughnessMap,ge=ue&&!!i.iridescenceMap,_e=ue&&!!i.iridescenceThicknessMap,ve=de&&!!i.sheenColorMap,ye=de&&!!i.sheenRoughnessMap,be=!!i.specularMap,xe=!!i.specularColorMap,Se=!!i.specularIntensityMap,Ce=fe&&!!i.transmissionMap,we=fe&&!!i.thicknessMap,Te=!!i.gradientMap,Ee=!!i.alphaMap,De=i.alphaTest>0,Oe=!!i.alphaHash,ke=!!i.extensions,Ae=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(Ae=e.toneMapping);let je=L?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,Me={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:Be.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:I,envMapMode:I&&b.mapping,envMapPMREM:L,envMapMaxLod:L?je.length-1:null,envMapSize:L?je[0].width:null,aoMap:R,lightMap:ee,bumpMap:te,normalMap:z,displacementMap:ne,emissiveMap:re,normalMapObjectSpace:z&&i.normalMapType===1,normalMapTangentSpace:z&&i.normalMapType===0,packedNormalMap:z&&i.normalMapType===0&&Cc(i.normalMap.format),metalnessMap:V,roughnessMap:ie,anisotropy:ae,anisotropyMap:H,clearcoat:oe,clearcoatMap:pe,clearcoatNormalMap:me,clearcoatRoughnessMap:U,diffuseRoughness:se,diffuseRoughnessMap:he,dispersion:ce,retroreflection:le,iridescence:ue,iridescenceMap:ge,iridescenceThicknessMap:_e,sheen:de,sheenColorMap:ve,sheenRoughnessMap:ye,specularMap:be,specularColorMap:xe,specularIntensityMap:Se,transmission:fe,transmissionMap:Ce,thicknessMap:we,gradientMap:Te,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Ee,alphaTest:De,alphaHash:Oe,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:R&&p(i.aoMap.channel),lightMapUv:ee&&p(i.lightMap.channel),bumpMapUv:te&&p(i.bumpMap.channel),normalMapUv:z&&p(i.normalMap.channel),displacementMapUv:ne&&p(i.displacementMap.channel),emissiveMapUv:re&&p(i.emissiveMap.channel),metalnessMapUv:V&&p(i.metalnessMap.channel),roughnessMapUv:ie&&p(i.roughnessMap.channel),anisotropyMapUv:H&&p(i.anisotropyMap.channel),clearcoatMapUv:pe&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:me&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:U&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:he&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:ge&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:_e&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:ve&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:ye&&p(i.sheenRoughnessMap.channel),specularMapUv:be&&p(i.specularMap.channel),specularColorMapUv:xe&&p(i.specularColorMap.channel),specularIntensityMapUv:Se&&p(i.specularIntensityMap.channel),transmissionMapUv:Ce&&p(i.transmissionMap.channel),thicknessMapUv:we&&p(i.thicknessMap.channel),alphaMapUv:Ee&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(z||ae),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||Ee),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&z===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:Ae,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&Be.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:re&&i.emissiveMap.isVideoTexture===!0&&Be.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:ke&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(ke&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return Me.vertexUv1s=c.has(1),Me.vertexUv2s=c.has(2),Me.vertexUv3s=c.has(3),c.clear(),Me}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Za[t];n=Ii.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new yc(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function Tc(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function Ec(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Dc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function Oc(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||Ec),r.length>1&&r.sort(t||Dc),i.length>1&&i.sort(t||Dc)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function kc(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new Oc,e.set(t,[i])):n>=r.length?(i=new Oc,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function Ac(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new K,color:new J};break;case`SpotLight`:n={position:new K,direction:new K,color:new J,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new K,color:new J,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new K,skyColor:new J,groundColor:new J};break;case`RectAreaLight`:n={color:new J,position:new K,halfWidth:new K,halfHeight:new K}}return e[t.id]=n,n}}}function jc(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var Mc=0;function Nc(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function Pc(e){let t=new Ac,n=jc(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new K);let i=new K,a=new nt,o=new nt;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(Nc);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Z.LTC_FLOAT_1,r.rectAreaLTC2=Z.LTC_FLOAT_2):(r.rectAreaLTC1=Z.LTC_HALF_1,r.rectAreaLTC2=Z.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=Mc++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function Fc(e){let t=new Pc(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function Ic(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new Fc(e),t.set(n,[a])):r>=i.length?(a=new Fc(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var Lc=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Rc=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,zc=[new K(1,0,0),new K(-1,0,0),new K(0,1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1)],Bc=[new K(0,-1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1),new K(0,-1,0),new K(0,-1,0)],Vc=new nt,Hc=new K,Uc=new K;function Wc(e,t,n){let a=new vr,o=new G,s=new G,d=new Ze,f=new Ui,p=new Wi,m={},g=n.maxTextureSize,_={0:1,1:0,2:2},v=new zi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new G},radius:{value:4}},vertexShader:Lc,fragmentShader:Rc}),b=v.clone();b.defines.HORIZONTAL_PASS=1;let x=new Nn;x.setAttribute(`position`,new vn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new Y(x,v),C=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let w=this.type;this.render=function(t,n,f){if(C.enabled===!1||C.autoUpdate===!1&&C.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let p=e.getRenderTarget(),m=e.getActiveCubeFace(),_=e.getActiveMipmapLevel(),v=e.state;v.setBlending(0),v.buffers.depth.getReversed()===!0?v.buffers.color.setClear(0,0,0,0):v.buffers.color.setClear(1,1,1,1),v.buffers.depth.setTest(!0),v.setScissorTest(!1);let b=w!==this.type;b&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let p=0,m=t.length;p<m;p++){let m=t[p],_=m.shadow;if(_===void 0){B(`WebGLShadowMap:`,m,`has no shadow.`);continue}if(_.autoUpdate===!1&&_.needsUpdate===!1)continue;o.copy(_.mapSize);let x=_.getFrameExtents();o.multiply(x),s.copy(_.mapSize),(o.x>g||o.y>g)&&(o.x>g&&(s.x=Math.floor(g/x.x),o.x=s.x*x.x,_.mapSize.x=s.x),o.y>g&&(s.y=Math.floor(g/x.y),o.y=s.y*x.y,_.mapSize.y=s.y));let S=e.state.buffers.depth.getReversed();if(_.camera._reversedDepth=S,_.map===null||b===!0){if(_.map!==null&&(_.map.depthTexture!==null&&(_.map.depthTexture.dispose(),_.map.depthTexture=null),_.map.dispose()),this.type===3){if(m.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}_.map=new $e(o.x,o.y,{format:y,type:u,minFilter:i,magFilter:i,generateMipmaps:!1}),_.map.texture.name=m.name+`.shadowMap`,_.map.depthTexture=new Ur(o.x,o.y,l),_.map.depthTexture.name=m.name+`.shadowMapDepth`,_.map.depthTexture.format=h,_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=r,_.map.depthTexture.magFilter=r}else m.isPointLight?(_.map=new oo(o.x),_.map.depthTexture=new Wr(o.x,c)):(_.map=new $e(o.x,o.y),_.map.depthTexture=new Ur(o.x,o.y,c)),_.map.depthTexture.name=m.name+`.shadowMap`,_.map.depthTexture.format=h,this.type===1?(_.map.depthTexture.compareFunction=S?518:515,_.map.depthTexture.minFilter=i,_.map.depthTexture.magFilter=i):(_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=r,_.map.depthTexture.magFilter=r);_.camera.updateProjectionMatrix()}_.map.isWebGLCubeRenderTarget!==!0&&(_.map.width!==o.x||_.map.height!==o.y)&&_.map.setSize(o.x,o.y);let C=_.map.isWebGLCubeRenderTarget?6:_.getViewportCount();m.isPointLight!==!0&&_.updateMatrices(m,f);let w=_.camera.layers.mask&0xfffffffe?_.camera.layers:f.layers;for(let t=0;t<C;t++){let r=_.getCamera(t);if(m.isPointLight){let e=_.camera,n=_.matrix,r=m.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Hc.setFromMatrixPosition(m.matrixWorld),e.position.copy(Hc),Uc.copy(e.position),Uc.add(zc[t]),e.up.copy(Bc[t]),e.lookAt(Uc),e.updateMatrixWorld(),n.makeTranslation(-Hc.x,-Hc.y,-Hc.z),Vc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),_._frustum.setFromProjectionMatrix(Vc,e.coordinateSystem,e.reversedDepth)}if(_.map.isWebGLCubeRenderTarget)e.setRenderTarget(_.map,t),e.clear();else{t===0&&(e.setRenderTarget(_.map),e.clear());let n=_.getViewport(t);d.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),v.viewport(d)}a=_.getFrustum(t),D(n,f,r,m,w,this.type)}_.isPointLightShadow!==!0&&this.type===3&&T(_,f),_.needsUpdate=!1}w=this.type,C.needsUpdate=!1,e.setRenderTarget(p,m,_)};function T(n,r){let i=t.update(S);v.defines.VSM_SAMPLES!==n.blurSamples&&(v.defines.VSM_SAMPLES=n.blurSamples,b.defines.VSM_SAMPLES=n.blurSamples,v.needsUpdate=!0,b.needsUpdate=!0),n.mapPass===null?n.mapPass=new $e(o.x,o.y,{format:y,type:u}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),v.uniforms.shadow_pass.value=n.map.depthTexture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,v,S,null),b.uniforms.shadow_pass.value=n.mapPass.texture,b.uniforms.resolution.value.set(n.map.width,n.map.height),b.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,b,S,null)}function E(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?p:f,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=m[e];r===void 0&&(r={},m[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,O)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?_[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function D(n,r,i,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(a))){n.modelViewMatrix.multiplyMatrices(i.matrixWorldInverse,n.matrixWorld);let a=t.update(n),s=n.material;if(Array.isArray(s)){let t=a.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=E(n,d,o,c);n.onBeforeShadow(e,n,r,i,a,t,u),e.renderBufferDirect(i,null,a,t,n,u),n.onAfterShadow(e,n,r,i,a,t,u)}}}else if(s.visible){let t=E(n,s,o,c);n.onBeforeShadow(e,n,r,i,a,t,null),e.renderBufferDirect(i,null,a,t,n,null),n.onAfterShadow(e,n,r,i,a,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)D(l[e],r,i,o,s,c)}function O(e){e.target.removeEventListener(`dispose`,O);for(let t in m){let n=m[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Gc(e,t){function n(){let t=!1,n=new Ze,r=null,i=new Ze(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?B(e.DEPTH_TEST):ie(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=oe[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?B(e.STENCIL_TEST):ie(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new J(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=P>=1);let I=null,L={},R=e.getParameter(e.SCISSOR_BOX),ee=e.getParameter(e.VIEWPORT),te=new Ze().fromArray(R),z=new Ze().fromArray(ee);function ne(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let re={};re[e.TEXTURE_2D]=ne(e.TEXTURE_2D,e.TEXTURE_2D,1),re[e.TEXTURE_CUBE_MAP]=ne(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),re[e.TEXTURE_2D_ARRAY]=ne(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),re[e.TEXTURE_3D]=ne(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),B(e.DEPTH_TEST),o.setFunc(3),H(!1),pe(1),B(e.CULL_FACE),de(0);function B(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ie(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function ae(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function se(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ce(t){return h!==t&&(e.useProgram(t),h=t,!0)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function de(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ie(e.BLEND),g=!1);else if(g===!1&&(B(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:V(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:V(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:V(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:V(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(le[n],le[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function fe(t,n){t.side===2?ie(e.CULL_FACE):B(e.CULL_FACE);let r=t.side===1;n&&(r=!r),H(r),t.blending===1&&t.transparent===!1?de(0):de(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),U(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?B(e.SAMPLE_ALPHA_TO_COVERAGE):ie(e.SAMPLE_ALPHA_TO_COVERAGE)}function H(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function pe(t){t===0?ie(e.CULL_FACE):(B(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function me(t){t!==k&&(N&&e.lineWidth(t),k=t)}function U(t,n,r){t?(B(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ie(e.POLYGON_OFFSET_FILL)}function he(t){t?B(e.SCISSOR_TEST):ie(e.SCISSOR_TEST)}function ge(t){t===void 0&&(t=e.TEXTURE0+M-1),I!==t&&(e.activeTexture(t),I=t)}function _e(t,n,r){r===void 0&&(r=I===null?e.TEXTURE0+M-1:I);let i=L[r];i===void 0&&(i={type:void 0,texture:void 0},L[r]=i),(i.type!==t||i.texture!==n)&&(I!==r&&(e.activeTexture(r),I=r),e.bindTexture(t,n||re[t]),i.type=t,i.texture=n)}function ve(){let t=L[I];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function ye(){try{e.compressedTexImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function be(){try{e.compressedTexImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function xe(){try{e.texSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Se(){try{e.texSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ce(){try{e.compressedTexSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function we(){try{e.compressedTexSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Te(){try{e.texStorage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ee(){try{e.texStorage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function De(){try{e.texImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Oe(){try{e.texImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function ke(t){return d[t]===void 0?e.getParameter(t):d[t]}function Ae(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function je(t){te.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),te.copy(t))}function Me(t){z.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),z.copy(t))}function W(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function G(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function Ne(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},I=null,L={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new J(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,te.set(0,0,e.canvas.width,e.canvas.height),z.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:B,disable:ie,bindFramebuffer:ae,drawBuffers:se,useProgram:ce,setBlending:de,setMaterial:fe,setFlipSided:H,setCullFace:pe,setLineWidth:me,setPolygonOffset:U,setScissorTest:he,activeTexture:ge,bindTexture:_e,unbindTexture:ve,compressedTexImage2D:ye,compressedTexImage3D:be,texImage2D:De,texImage3D:Oe,pixelStorei:Ae,getParameter:ke,updateUBOMapping:W,uniformBlockBinding:G,texStorage2D:Te,texStorage3D:Ee,texSubImage2D:xe,texSubImage3D:Se,compressedTexSubImage2D:Ce,compressedTexSubImage3D:we,scissor:je,viewport:Me,reset:Ne}}function Kc(o,s,c,l,u,d,f){let p=s.has(`WEBGL_multisampled_render_to_texture`)?s.get(`WEBGL_multisampled_render_to_texture`):null,m=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),h=new G,_=new WeakMap,v=new Set,y,b=new WeakMap,x=new Set,S=new FinalizationRegistry(e=>x.delete(e)),C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):ee(`canvas`)}function T(e,t,n){let r=1,i=Ce(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);y===void 0&&(y=w(n,a));let o=t?w(n,a):y;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function E(e){return e.generateMipmaps}function D(e){o.generateMipmap(e)}function O(e){return e.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?o.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function k(e,t,n,r,i,a=!1){if(e!==null){if(o[e]!==void 0)return o[e];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let c;r&&(c=s.get(`EXT_texture_norm16`),c||B(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=t;if(t===o.RED&&(n===o.FLOAT&&(l=o.R32F),n===o.HALF_FLOAT&&(l=o.R16F),n===o.UNSIGNED_BYTE&&(l=o.R8),n===o.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),n===o.SHORT&&c&&(l=c.R16_SNORM_EXT)),t===o.RED_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.R8UI),n===o.UNSIGNED_SHORT&&(l=o.R16UI),n===o.UNSIGNED_INT&&(l=o.R32UI),n===o.BYTE&&(l=o.R8I),n===o.SHORT&&(l=o.R16I),n===o.INT&&(l=o.R32I)),t===o.RG&&(n===o.FLOAT&&(l=o.RG32F),n===o.HALF_FLOAT&&(l=o.RG16F),n===o.UNSIGNED_BYTE&&(l=o.RG8),n===o.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),n===o.SHORT&&c&&(l=c.RG16_SNORM_EXT)),t===o.RG_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RG8UI),n===o.UNSIGNED_SHORT&&(l=o.RG16UI),n===o.UNSIGNED_INT&&(l=o.RG32UI),n===o.BYTE&&(l=o.RG8I),n===o.SHORT&&(l=o.RG16I),n===o.INT&&(l=o.RG32I)),t===o.RGB_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RGB8UI),n===o.UNSIGNED_SHORT&&(l=o.RGB16UI),n===o.UNSIGNED_INT&&(l=o.RGB32UI),n===o.BYTE&&(l=o.RGB8I),n===o.SHORT&&(l=o.RGB16I),n===o.INT&&(l=o.RGB32I)),t===o.RGBA_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RGBA8UI),n===o.UNSIGNED_SHORT&&(l=o.RGBA16UI),n===o.UNSIGNED_INT&&(l=o.RGBA32UI),n===o.BYTE&&(l=o.RGBA8I),n===o.SHORT&&(l=o.RGBA16I),n===o.INT&&(l=o.RGBA32I)),t===o.RGB&&(n===o.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),n===o.SHORT&&c&&(l=c.RGB16_SNORM_EXT),n===o.UNSIGNED_INT_5_9_9_9_REV&&(l=o.RGB9_E5),n===o.UNSIGNED_INT_10F_11F_11F_REV&&(l=o.R11F_G11F_B10F)),t===o.RGBA){let e=a?j:Be.getTransfer(i);n===o.FLOAT&&(l=o.RGBA32F),n===o.HALF_FLOAT&&(l=o.RGBA16F),n===o.UNSIGNED_BYTE&&(l=e===`srgb`?o.SRGB8_ALPHA8:o.RGBA8),n===o.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),n===o.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),n===o.UNSIGNED_SHORT_4_4_4_4&&(l=o.RGBA4),n===o.UNSIGNED_SHORT_5_5_5_1&&(l=o.RGB5_A1)}return(l===o.R16F||l===o.R32F||l===o.RG16F||l===o.RG32F||l===o.RGBA16F||l===o.RGBA32F)&&s.get(`EXT_color_buffer_float`),l}function A(e,t){let n;return e?t===null||t===1014||t===1020?n=o.DEPTH24_STENCIL8:t===1015?n=o.DEPTH32F_STENCIL8:t===1012&&(n=o.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):t===null||t===1014||t===1020?n=o.DEPTH_COMPONENT24:t===1015?n=o.DEPTH_COMPONENT32F:t===1012&&(n=o.DEPTH_COMPONENT16),n}function M(e,t){return E(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function N(e){let t=new WeakRef(e);l.get(e).__ref=t,x.add(t),S.register(e,t,t)}function P(e){let t=l.get(e).__ref;t!==void 0&&(x.delete(t),S.unregister(t))}function F(e){L(e.target)}function I(e){R(e.target)}function L(e){e.removeEventListener(`dispose`,F),P(e),te(e),e.isVideoTexture&&_.delete(e),e.isHTMLTexture&&v.delete(e)}function R(e){e.removeEventListener(`dispose`,I),P(e),ne(e)}function te(e){let t=l.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=b.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&z(e),Object.keys(r).length===0&&b.delete(n)}l.remove(e)}function z(e){let t=l.get(e);o.deleteTexture(t.__webglTexture);let n=e.source,r=b.get(n);delete r[t.__cacheKey],f.memory.textures--}function ne(e){let t=l.get(e);t.__depthDisposeCallback&&t.__depthDisposeCallback();let n=e.depthTexture;if(n&&n.renderTarget===e&&L(n),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(t.__webglFramebuffer[e]))for(let n=0;n<t.__webglFramebuffer[e].length;n++)o.deleteFramebuffer(t.__webglFramebuffer[e][n]);else o.deleteFramebuffer(t.__webglFramebuffer[e]);t.__webglDepthbuffer&&o.deleteRenderbuffer(t.__webglDepthbuffer[e])}else{if(Array.isArray(t.__webglFramebuffer))for(let e=0;e<t.__webglFramebuffer.length;e++)o.deleteFramebuffer(t.__webglFramebuffer[e]);else o.deleteFramebuffer(t.__webglFramebuffer);if(t.__webglDepthbuffer&&o.deleteRenderbuffer(t.__webglDepthbuffer),t.__webglMultisampledFramebuffer&&o.deleteFramebuffer(t.__webglMultisampledFramebuffer),t.__webglColorRenderbuffer)for(let e=0;e<t.__webglColorRenderbuffer.length;e++)t.__webglColorRenderbuffer[e]&&o.deleteRenderbuffer(t.__webglColorRenderbuffer[e]);t.__webglDepthRenderbuffer&&o.deleteRenderbuffer(t.__webglDepthRenderbuffer)}let r=e.textures;for(let e=0,t=r.length;e<t;e++){let t=l.get(r[e]);t.__webglTexture&&(o.deleteTexture(t.__webglTexture),f.memory.textures--),l.remove(r[e])}l.remove(e)}let re=0;function ie(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ae(e,t){let n=l.get(e);if(e.isVideoTexture&&xe(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&n.__version!==e.version){let r=e.image;if(r===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(r.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{pe(n,e,t);return}}else e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null);c.bindTexture(o.TEXTURE_2D,n.__webglTexture,o.TEXTURE0+t)}function oe(e,t){let n=l.get(e);e.version>0&&n.__version!==e.version?me(n,e,t):c.bindTexture(o.TEXTURE_CUBE_MAP,n.__webglTexture,o.TEXTURE0+t)}let se={[e]:o.REPEAT,[t]:o.CLAMP_TO_EDGE,[n]:o.MIRRORED_REPEAT},ce={[r]:o.NEAREST,1004:o.NEAREST_MIPMAP_NEAREST,1005:o.NEAREST_MIPMAP_LINEAR,[i]:o.LINEAR,1007:o.LINEAR_MIPMAP_NEAREST,[a]:o.LINEAR_MIPMAP_LINEAR},le={512:o.NEVER,519:o.ALWAYS,513:o.LESS,515:o.LEQUAL,514:o.EQUAL,518:o.GEQUAL,516:o.GREATER,517:o.NOTEQUAL};function ue(e,t){if(t.type===1015&&s.has(`OES_texture_float_linear`)===!1&&(t.magFilter===1006||t.magFilter===1007||t.magFilter===1005||t.magFilter===1008||t.minFilter===1006||t.minFilter===1007||t.minFilter===1005||t.minFilter===1008)&&B(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),o.texParameteri(e,o.TEXTURE_WRAP_S,se[t.wrapS]),o.texParameteri(e,o.TEXTURE_WRAP_T,se[t.wrapT]),(e===o.TEXTURE_3D||e===o.TEXTURE_2D_ARRAY)&&o.texParameteri(e,o.TEXTURE_WRAP_R,se[t.wrapR]),o.texParameteri(e,o.TEXTURE_MAG_FILTER,ce[t.magFilter]),o.texParameteri(e,o.TEXTURE_MIN_FILTER,ce[t.minFilter]),t.compareFunction&&(o.texParameteri(e,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(e,o.TEXTURE_COMPARE_FUNC,le[t.compareFunction])),s.has(`EXT_texture_filter_anisotropic`)===!0){if(t.magFilter===1003||t.minFilter!==1005&&t.minFilter!==1008||t.type===1015&&s.has(`OES_texture_float_linear`)===!1)return;if(t.anisotropy>1||l.get(t).__currentAnisotropy){let n=s.get(`EXT_texture_filter_anisotropic`);o.texParameterf(e,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,u.getMaxAnisotropy())),l.get(t).__currentAnisotropy=t.anisotropy}}}function de(e,t){let n=!1;e.__webglInit===void 0&&(e.__webglInit=!0,t.addEventListener(`dispose`,F),N(t));let r=t.source,i=b.get(r);i===void 0&&(i={},b.set(r,i));let a=ie(t);if(a!==e.__cacheKey){i[a]===void 0&&(i[a]={texture:o.createTexture(),usedTimes:0},f.memory.textures++,n=!0),i[a].usedTimes++;let r=i[e.__cacheKey];r!==void 0&&(i[e.__cacheKey].usedTimes--,r.usedTimes===0&&z(t)),e.__cacheKey=a,e.__webglTexture=i[a].texture}return n}function fe(e,t,n){return Math.floor(Math.floor(e/n)/t)}function H(e,t,n,r){let i=e.updateRanges;if(i.length===0)c.texSubImage2D(o.TEXTURE_2D,0,0,0,t.width,t.height,n,r,t.data);else{i.sort((e,t)=>e.start-t.start);let a=0;for(let e=1;e<i.length;e++){let n=i[a],r=i[e],o=n.start+n.count,s=fe(r.start,t.width,4),c=fe(n.start,t.width,4);r.start<=o+1&&s===c&&fe(r.start+r.count-1,t.width,4)===s?n.count=Math.max(n.count,r.start+r.count-n.start):(++a,i[a]=r)}i.length=a+1;let s=c.getParameter(o.UNPACK_ROW_LENGTH),l=c.getParameter(o.UNPACK_SKIP_PIXELS),u=c.getParameter(o.UNPACK_SKIP_ROWS);c.pixelStorei(o.UNPACK_ROW_LENGTH,t.width);for(let e=0,a=i.length;e<a;e++){let a=i[e],s=Math.floor(a.start/4),l=Math.ceil(a.count/4),u=s%t.width,d=Math.floor(s/t.width),f=l;c.pixelStorei(o.UNPACK_SKIP_PIXELS,u),c.pixelStorei(o.UNPACK_SKIP_ROWS,d),c.texSubImage2D(o.TEXTURE_2D,0,u,d,f,1,n,r,t.data)}e.clearUpdateRanges(),c.pixelStorei(o.UNPACK_ROW_LENGTH,s),c.pixelStorei(o.UNPACK_SKIP_PIXELS,l),c.pixelStorei(o.UNPACK_SKIP_ROWS,u)}}function pe(e,t,n){let r=o.TEXTURE_2D;(t.isDataArrayTexture||t.isCompressedArrayTexture)&&(r=o.TEXTURE_2D_ARRAY),t.isData3DTexture&&(r=o.TEXTURE_3D);let i=de(e,t),a=t.source;c.bindTexture(r,e.__webglTexture,o.TEXTURE0+n);let s=l.get(a);if(a.version!==s.__version||i===!0){if(c.activeTexture(o.TEXTURE0+n),!(typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap)){let e=Be.getPrimaries(Be.workingColorSpace),n=t.colorSpace===``?null:Be.getPrimaries(t.colorSpace),r=t.colorSpace===``||e===n?o.NONE:o.BROWSER_DEFAULT_WEBGL;c.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,t.flipY),c.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),c.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,r)}c.pixelStorei(o.UNPACK_ALIGNMENT,t.unpackAlignment);let e=T(t.image,!1,u.maxTextureSize);e=Se(t,e);let l=d.convert(t.format,t.colorSpace),f=d.convert(t.type),p=k(t.internalFormat,l,f,t.normalized,t.colorSpace,t.isVideoTexture);ue(r,t);let m,h=t.mipmaps,_=t.isVideoTexture!==!0,y=s.__version===void 0||i===!0,b=a.dataReady,x=M(t,e);if(t.isDepthTexture)p=A(t.format===g,t.type),y&&(_?c.texStorage2D(o.TEXTURE_2D,1,p,e.width,e.height):c.texImage2D(o.TEXTURE_2D,0,p,e.width,e.height,0,l,f,null));else if(t.isDataTexture){if(h.length>0){_&&y&&c.texStorage2D(o.TEXTURE_2D,x,p,h[0].width,h[0].height);for(let e=0,t=h.length;e<t;e++)m=h[e],_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,f,m.data):c.texImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,l,f,m.data);t.generateMipmaps=!1}else _?(y&&c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height),b&&H(t,e,l,f)):c.texImage2D(o.TEXTURE_2D,0,p,e.width,e.height,0,l,f,e.data)}else if(t.isCompressedTexture){if(t.isCompressedArrayTexture){_&&y&&c.texStorage3D(o.TEXTURE_2D_ARRAY,x,p,h[0].width,h[0].height,e.depth);for(let n=0,r=h.length;n<r;n++)if(m=h[n],t.format!==1023){if(l!==null){if(_){if(b){if(t.layerUpdates.size>0){let e=Ka(m.width,m.height,t.format,t.type);for(let r of t.layerUpdates){let t=m.data.subarray(r*e/m.data.BYTES_PER_ELEMENT,(r+1)*e/m.data.BYTES_PER_ELEMENT);c.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,r,m.width,m.height,1,l,t)}}else c.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,0,m.width,m.height,e.depth,l,m.data)}}else c.compressedTexImage3D(o.TEXTURE_2D_ARRAY,n,p,m.width,m.height,e.depth,0,m.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?b&&c.texSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,0,m.width,m.height,e.depth,l,f,m.data):c.texImage3D(o.TEXTURE_2D_ARRAY,n,p,m.width,m.height,e.depth,0,l,f,m.data);t.layerUpdates.size>0&&t.clearLayerUpdates()}else{_&&y&&c.texStorage2D(o.TEXTURE_2D,x,p,h[0].width,h[0].height);for(let e=0,n=h.length;e<n;e++)m=h[e],t.format===1023?_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,f,m.data):c.texImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,l,f,m.data):l===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?b&&c.compressedTexSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,m.data):c.compressedTexImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,m.data)}}else if(t.isDataArrayTexture){if(_){if(y&&c.texStorage3D(o.TEXTURE_2D_ARRAY,x,p,e.width,e.height,e.depth),b){if(t.layerUpdates.size>0){let n=Ka(e.width,e.height,t.format,t.type);for(let r of t.layerUpdates){let t=e.data.subarray(r*n/e.data.BYTES_PER_ELEMENT,(r+1)*n/e.data.BYTES_PER_ELEMENT);c.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,r,e.width,e.height,1,l,f,t)}t.clearLayerUpdates()}else c.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,e.width,e.height,e.depth,l,f,e.data)}}else c.texImage3D(o.TEXTURE_2D_ARRAY,0,p,e.width,e.height,e.depth,0,l,f,e.data)}else if(t.isData3DTexture)_?(y&&c.texStorage3D(o.TEXTURE_3D,x,p,e.width,e.height,e.depth),b&&c.texSubImage3D(o.TEXTURE_3D,0,0,0,0,e.width,e.height,e.depth,l,f,e.data)):c.texImage3D(o.TEXTURE_3D,0,p,e.width,e.height,e.depth,0,l,f,e.data);else if(t.isFramebufferTexture){if(y){if(_)c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height);else{let t=e.width,n=e.height;for(let e=0;e<x;e++)c.texImage2D(o.TEXTURE_2D,e,p,t,n,0,l,f,null),t>>=1,n>>=1}}}else if(t.isHTMLTexture){if(`texElementImage2D`in o){let n=o.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),e.parentNode!==n){n.appendChild(e),v.add(t),n.onpaint=e=>{let t=e.changedElements;for(let e of v)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(o.texElementImage2D.length===3)o.texElementImage2D(o.TEXTURE_2D,o.RGBA8,e);else{let t=o.RGBA,n=o.RGBA,r=o.UNSIGNED_BYTE;o.texElementImage2D(o.TEXTURE_2D,0,t,n,r,e)}o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE)}}else if(h.length>0){if(_&&y){let e=Ce(h[0]);c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height)}for(let e=0,t=h.length;e<t;e++)m=h[e],_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,l,f,m):c.texImage2D(o.TEXTURE_2D,e,p,l,f,m);t.generateMipmaps=!1}else if(_){if(y){let t=Ce(e);c.texStorage2D(o.TEXTURE_2D,x,p,t.width,t.height)}b&&c.texSubImage2D(o.TEXTURE_2D,0,0,0,l,f,e)}else c.texImage2D(o.TEXTURE_2D,0,p,l,f,e);E(t)&&t.mipmapsAutoUpdate===!0&&D(r),s.__version=a.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function me(e,t,n){if(t.image.length!==6)return;let r=de(e,t),i=t.source;c.bindTexture(o.TEXTURE_CUBE_MAP,e.__webglTexture,o.TEXTURE0+n);let a=l.get(i);if(i.version!==a.__version||r===!0){c.activeTexture(o.TEXTURE0+n);let e=Be.getPrimaries(Be.workingColorSpace),s=t.colorSpace===``?null:Be.getPrimaries(t.colorSpace),l=t.colorSpace===``||e===s?o.NONE:o.BROWSER_DEFAULT_WEBGL;c.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,t.flipY),c.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),c.pixelStorei(o.UNPACK_ALIGNMENT,t.unpackAlignment),c.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let f=t.isCompressedTexture||t.image[0].isCompressedTexture,p=t.image[0]&&t.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=T(t.image[e],!0,u.maxCubemapSize):m[e]=p?t.image[e].image:t.image[e],m[e]=Se(t,m[e]);let h=m[0],_=d.convert(t.format,t.colorSpace),v=d.convert(t.type),y=k(t.internalFormat,_,v,t.normalized,t.colorSpace),b=t.isVideoTexture!==!0,x=a.__version===void 0||r===!0,S=i.dataReady,C=M(t,h);ue(o.TEXTURE_CUBE_MAP,t);let w;if(t.isDepthTexture){if(y=A(t.format===g,t.type),x){if(b)c.texStorage2D(o.TEXTURE_CUBE_MAP,1,y,h.width,h.height);else for(let e=0;e<6;e++)c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,h.width,h.height,0,_,v,null)}}else if(f){b&&x&&c.texStorage2D(o.TEXTURE_CUBE_MAP,C,y,h.width,h.height);for(let e=0;e<6;e++){w=m[e].mipmaps;for(let n=0;n<w.length;n++){let r=w[n];t.format===1023?b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,_,v,r.data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,y,r.width,r.height,0,_,v,r.data):_===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):b?S&&c.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,_,r.data):c.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,y,r.width,r.height,0,r.data)}}}else{if(w=t.mipmaps,b&&x){w.length>0&&C++;let e=Ce(m[0]);c.texStorage2D(o.TEXTURE_CUBE_MAP,C,y,e.width,e.height)}for(let e=0;e<6;e++)if(p){b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,m[e].width,m[e].height,_,v,m[e].data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,m[e].width,m[e].height,0,_,v,m[e].data);for(let t=0;t<w.length;t++){let n=w[t].image[e].image;b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,n.width,n.height,_,v,n.data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,y,n.width,n.height,0,_,v,n.data)}}else{b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,_,v,m[e]):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,_,v,m[e]);for(let t=0;t<w.length;t++){let n=w[t];b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,_,v,n.image[e]):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,y,_,v,n.image[e])}}}E(t)&&t.mipmapsAutoUpdate===!0&&D(o.TEXTURE_CUBE_MAP),a.__version=i.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function U(e,t,n,r,i,a){let s=d.convert(n.format,n.colorSpace),u=d.convert(n.type),f=k(n.internalFormat,s,u,n.normalized,n.colorSpace),m=l.get(t),h=l.get(n);if(h.__renderTarget=t,!m.__hasExternalTextures){let e=Math.max(1,t.width>>a),n=Math.max(1,t.height>>a);i===o.TEXTURE_3D||i===o.TEXTURE_2D_ARRAY?c.texImage3D(i,a,f,e,n,t.depth,0,s,u,null):c.texImage2D(i,a,f,e,n,0,s,u,null)}c.bindFramebuffer(o.FRAMEBUFFER,e),be(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,r,i,h.__webglTexture,0,ye(t)):(i===o.TEXTURE_2D||i>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&i<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,r,i,h.__webglTexture,a),c.bindFramebuffer(o.FRAMEBUFFER,null)}function he(e,t,n){if(o.bindRenderbuffer(o.RENDERBUFFER,e),t.depthBuffer){let r=t.depthTexture,i=r&&r.isDepthTexture?r.type:null,a=A(t.stencilBuffer,i),s=t.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;be(t)?p.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,ye(t),a,t.width,t.height):n?o.renderbufferStorageMultisample(o.RENDERBUFFER,ye(t),a,t.width,t.height):o.renderbufferStorage(o.RENDERBUFFER,a,t.width,t.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,s,o.RENDERBUFFER,e)}else{let e=t.textures;for(let r=0;r<e.length;r++){let i=e[r],a=d.convert(i.format,i.colorSpace),s=d.convert(i.type),c=k(i.internalFormat,a,s,i.normalized,i.colorSpace);be(t)?p.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,ye(t),c,t.width,t.height):n?o.renderbufferStorageMultisample(o.RENDERBUFFER,ye(t),c,t.width,t.height):o.renderbufferStorage(o.RENDERBUFFER,c,t.width,t.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function ge(e,t,n){let r=t.isWebGLCubeRenderTarget===!0;if(c.bindFramebuffer(o.FRAMEBUFFER,e),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let i=l.get(t.depthTexture);i.__renderTarget=t;let a=r?t.depthTexture.image[0]:t.depthTexture.image;i.__webglTexture&&a.width===t.width&&a.height===t.height||(a.width=t.width,a.height=t.height,t.depthTexture.needsUpdate=!0),r?oe(t.depthTexture,0):ae(t.depthTexture,0);let s=i.__webglTexture,u=ye(t),d=r?o.TEXTURE_CUBE_MAP_POSITIVE_X+n:o.TEXTURE_2D,f=t.depthTexture.format===1027?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;if(t.depthTexture.format===1026)be(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,f,d,s,0,u):o.framebufferTexture2D(o.FRAMEBUFFER,f,d,s,0);else if(t.depthTexture.format===1027)be(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,f,d,s,0,u):o.framebufferTexture2D(o.FRAMEBUFFER,f,d,s,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function _e(e){let t=l.get(e),n=e.isWebGLCubeRenderTarget===!0;if(t.__boundDepthTexture!==e.depthTexture){let n=e.depthTexture;if(t.__depthDisposeCallback&&t.__depthDisposeCallback(),n){let e=()=>{delete t.__boundDepthTexture,delete t.__depthDisposeCallback,n.removeEventListener(`dispose`,e)};n.addEventListener(`dispose`,e),t.__depthDisposeCallback=e}t.__boundDepthTexture=n}if(e.depthTexture&&!t.__autoAllocateDepthBuffer){if(n)for(let n=0;n<6;n++)ge(t.__webglFramebuffer[n],e,n);else e.texture.mipmaps.length>0?ge(t.__webglFramebuffer[0],e,0):ge(t.__webglFramebuffer,e,0)}else if(n){t.__webglDepthbuffer=[];for(let n=0;n<6;n++)if(c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer[n]),t.__webglDepthbuffer[n]===void 0)t.__webglDepthbuffer[n]=o.createRenderbuffer(),he(t.__webglDepthbuffer[n],e,!1);else{let r=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,i=t.__webglDepthbuffer[n];o.bindRenderbuffer(o.RENDERBUFFER,i),o.framebufferRenderbuffer(o.FRAMEBUFFER,r,o.RENDERBUFFER,i)}}else if(e.texture.mipmaps.length>0?c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer[0]):c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer),t.__webglDepthbuffer===void 0)t.__webglDepthbuffer=o.createRenderbuffer(),he(t.__webglDepthbuffer,e,!1);else{let n=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,r=t.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,r),o.framebufferRenderbuffer(o.FRAMEBUFFER,n,o.RENDERBUFFER,r)}c.bindFramebuffer(o.FRAMEBUFFER,null)}let ve=[];function ye(e){return Math.min(u.maxSamples,e.samples)}function be(e){let t=l.get(e);return e.samples>0&&s.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function xe(e){let t=f.render.frame;_.get(e)!==t&&(_.set(e,t),e.update())}function Se(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(Be.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):V(`WebGLTextures: Unsupported texture color space:`,n)),t}function Ce(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(h.width=e.naturalWidth||e.width,h.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(h.width=e.displayWidth,h.height=e.displayHeight):(h.width=e.width,h.height=e.height),h}this.allocateTextureUnit=function(){let e=re;return e>=u.maxTextures&&B(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+u.maxTextures),re+=1,e},this.resetTextureUnits=function(){re=0},this.getTextureUnits=function(){return re},this.setTextureUnits=function(e){re=e},this.setTexture2D=ae,this.setTexture2DArray=function(e,t){let n=l.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?pe(n,e,t):(e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null),c.bindTexture(o.TEXTURE_2D_ARRAY,n.__webglTexture,o.TEXTURE0+t))},this.setTexture3D=function(e,t){let n=l.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?pe(n,e,t):c.bindTexture(o.TEXTURE_3D,n.__webglTexture,o.TEXTURE0+t)},this.setTextureCube=oe,this.rebindTextures=function(e,t,n){let r=l.get(e);t!==void 0&&U(r.__webglFramebuffer,e,e.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),n!==void 0&&_e(e)},this.setupRenderTarget=function(e){let t=e.texture,n=l.get(e),r=l.get(t);e.addEventListener(`dispose`,I),N(e);let i=e.textures,a=e.isWebGLCubeRenderTarget===!0,s=i.length>1;if(s||(r.__webglTexture===void 0&&(r.__webglTexture=o.createTexture()),r.__version=t.version,f.memory.textures++),a){n.__webglFramebuffer=[];for(let e=0;e<6;e++)if(t.mipmaps.length>0){n.__webglFramebuffer[e]=[];for(let r=0;r<t.mipmaps.length;r++)n.__webglFramebuffer[e][r]=o.createFramebuffer()}else n.__webglFramebuffer[e]=o.createFramebuffer()}else{if(t.mipmaps.length>0){n.__webglFramebuffer=[];for(let e=0;e<t.mipmaps.length;e++)n.__webglFramebuffer[e]=o.createFramebuffer()}else n.__webglFramebuffer=o.createFramebuffer();if(s)for(let e=0,t=i.length;e<t;e++){let t=l.get(i[e]);t.__webglTexture===void 0&&(t.__webglTexture=o.createTexture(),f.memory.textures++)}if(e.samples>0&&be(e)===!1){n.__webglMultisampledFramebuffer=o.createFramebuffer(),n.__webglColorRenderbuffer=[],c.bindFramebuffer(o.FRAMEBUFFER,n.__webglMultisampledFramebuffer);for(let t=0;t<i.length;t++){let r=i[t];n.__webglColorRenderbuffer[t]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,n.__webglColorRenderbuffer[t]);let a=d.convert(r.format,r.colorSpace),s=d.convert(r.type),c=k(r.internalFormat,a,s,r.normalized,r.colorSpace,e.isXRRenderTarget===!0),l=ye(e);o.renderbufferStorageMultisample(o.RENDERBUFFER,l,c,e.width,e.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+t,o.RENDERBUFFER,n.__webglColorRenderbuffer[t])}o.bindRenderbuffer(o.RENDERBUFFER,null),e.depthBuffer&&(n.__webglDepthRenderbuffer=o.createRenderbuffer(),he(n.__webglDepthRenderbuffer,e,!0)),c.bindFramebuffer(o.FRAMEBUFFER,null)}}if(a){c.bindTexture(o.TEXTURE_CUBE_MAP,r.__webglTexture),ue(o.TEXTURE_CUBE_MAP,t);for(let r=0;r<6;r++)if(t.mipmaps.length>0)for(let i=0;i<t.mipmaps.length;i++)U(n.__webglFramebuffer[r][i],e,t,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else U(n.__webglFramebuffer[r],e,t,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);E(t)?D(o.TEXTURE_CUBE_MAP):t.mipmaps.length>0&&o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),c.unbindTexture()}else if(s){for(let t=0,r=i.length;t<r;t++){let r=i[t],a=l.get(r),s=o.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(s=e.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),c.bindTexture(s,a.__webglTexture),ue(s,r),U(n.__webglFramebuffer,e,r,o.COLOR_ATTACHMENT0+t,s,0),E(r)&&D(s)}c.unbindTexture()}else{let i=o.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),c.bindTexture(i,r.__webglTexture),ue(i,t),t.mipmaps.length>0)for(let r=0;r<t.mipmaps.length;r++)U(n.__webglFramebuffer[r],e,t,o.COLOR_ATTACHMENT0,i,r);else U(n.__webglFramebuffer,e,t,o.COLOR_ATTACHMENT0,i,0);E(t)?D(i):t.mipmaps.length>0&&o.texParameteri(i,o.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),c.unbindTexture()}e.depthBuffer&&_e(e)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(E(r)&&r.mipmapsAutoUpdate===!0){let t=O(e),n=l.get(r).__webglTexture;c.bindTexture(t,n),D(t),c.unbindTexture()}}},this.updateMultisampleRenderTarget=function(e){if(e.samples>0){if(be(e)===!1){let t=e.textures,n=e.width,r=e.height,i=o.COLOR_BUFFER_BIT,a=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,s=l.get(e),u=t.length>1;if(u)for(let e=0;e<t.length;e++)c.bindFramebuffer(o.FRAMEBUFFER,s.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.RENDERBUFFER,null),c.bindFramebuffer(o.FRAMEBUFFER,s.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.TEXTURE_2D,null,0);c.bindFramebuffer(o.READ_FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.texture.mipmaps.length>0?c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglFramebuffer[0]):c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglFramebuffer);for(let c=0;c<t.length;c++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(i|=o.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(i|=o.STENCIL_BUFFER_BIT)),u){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,s.__webglColorRenderbuffer[c]);let e=l.get(t[c]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,e,0)}o.blitFramebuffer(0,0,n,r,0,0,n,r,i,o.NEAREST),m===!0&&(ve.length=0,ve.push(o.COLOR_ATTACHMENT0+c),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&ve.push(a),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,ve))}if(c.bindFramebuffer(o.READ_FRAMEBUFFER,null),c.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),u)for(let e=0;e<t.length;e++){c.bindFramebuffer(o.FRAMEBUFFER,s.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.RENDERBUFFER,s.__webglColorRenderbuffer[e]);let n=l.get(t[e]).__webglTexture;c.bindFramebuffer(o.FRAMEBUFFER,s.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.TEXTURE_2D,n,0)}c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&m){let t=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[t])}}},this.setupDepthRenderbuffer=_e,this.setupFrameBufferTexture=U,this.useMultisampledRTT=be,this.dispose=function(){for(let e of x){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?R(t):L(t))}x.clear(),v.clear()}}function qc(e,t){function n(n,r=``){let i,a=Be.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var Jc=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Yc=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Xc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Gr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new zi({vertexShader:Jc,fragmentShader:Yc,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Y(new Ei(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Zc=class extends se{constructor(e,t){super();let n=this,r=null,i=1,a=null,s=`local-floor`,l=1,u=null,d=null,f=null,_=null,v=null,y=null,b=typeof XRWebGLBinding<`u`,x=new Xc,S={},C=t.getContextAttributes(),w=null,T=null,E=[],D=[],O=new G,k=null,A=null,j=new wa;j.viewport=new Ze;let M=new wa;M.viewport=new Ze;let N=[j,M],P=new Na,F=null,I=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=E[e];return t===void 0&&(t=new Mt,E[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=E[e];return t===void 0&&(t=new Mt,E[e]=t),t.getGripSpace()},this.getHand=function(e){let t=E[e];return t===void 0&&(t=new Mt,E[e]=t),t.getHandSpace()};function L(e){let t=D.indexOf(e.inputSource);if(t===-1)return;let n=E[t];n!==void 0&&(n.update(e.inputSource,e.frame,u||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function R(){r.removeEventListener(`select`,L),r.removeEventListener(`selectstart`,L),r.removeEventListener(`selectend`,L),r.removeEventListener(`squeeze`,L),r.removeEventListener(`squeezestart`,L),r.removeEventListener(`squeezeend`,L),r.removeEventListener(`end`,R),r.removeEventListener(`inputsourceschange`,ee);for(let e=0;e<E.length;e++){let t=D[e];t!==null&&(D[e]=null,E[e].disconnect(t))}F=null,I=null,x.reset();for(let e in S)delete S[e];if(e.setRenderTarget(w),v=null,_=null,f=null,r=null,T=null,V.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){s=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return u||a},this.setReferenceSpace=function(e){u=e},this.getBaseLayer=function(){return _===null?v:_},this.getBinding=function(){return f===null&&b&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return y},this.getSession=function(){return r},this.setSession=async function(d){if(r=d,r!==null){if(w=e.getRenderTarget(),r.addEventListener(`select`,L),r.addEventListener(`selectstart`,L),r.addEventListener(`selectend`,L),r.addEventListener(`squeeze`,L),r.addEventListener(`squeezestart`,L),r.addEventListener(`squeezeend`,L),r.addEventListener(`end`,R),r.addEventListener(`inputsourceschange`,ee),C.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),b&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,s=null;C.depth&&(s=C.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=C.stencil?g:h,a=C.stencil?p:c);let l={colorFormat:t.RGBA8,depthFormat:s,scaleFactor:i};f=this.getBinding(),_=f.createProjectionLayer(l),r.updateRenderState({layers:[_]}),e.setPixelRatio(1),e.setSize(_.textureWidth,_.textureHeight,!1),T=new $e(_.textureWidth,_.textureHeight,{format:m,type:o,depthTexture:new Ur(_.textureWidth,_.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:C.stencil,colorSpace:e.outputColorSpace,samples:C.antialias?4:0,resolveDepthBuffer:_.ignoreDepthValues===!1,resolveStencilBuffer:_.ignoreDepthValues===!1,storeMultisampledDepthBuffer:_.ignoreDepthValues===!1,storeMultisampledStencilBuffer:_.ignoreDepthValues===!1})}else{let n={antialias:C.antialias,alpha:!0,depth:C.depth,stencil:C.stencil,framebufferScaleFactor:i};v=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:v}),e.setPixelRatio(1),e.setSize(v.framebufferWidth,v.framebufferHeight,!1),T=new $e(v.framebufferWidth,v.framebufferHeight,{format:m,type:o,colorSpace:e.outputColorSpace,stencilBuffer:C.stencil,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),u=null,a=await r.requestReferenceSpace(s),V.setContext(r),V.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function ee(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=D.indexOf(n);r>=0&&(D[r]=null,E[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=D.indexOf(n);if(r===-1){for(let e=0;e<E.length;e++)if(e>=D.length){D.push(n),r=e;break}else if(D[e]===null){D[e]=n,r=e;break}if(r===-1)break}let i=E[r];i&&i.connect(n)}}function te(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;x.texture!==null&&(x.depthNear>0&&(t=x.depthNear),x.depthFar>0&&(n=x.depthFar)),P.near=M.near=j.near=t,P.far=M.far=j.far=n,(F!==P.near||I!==P.far)&&(r.updateRenderState({depthNear:P.near,depthFar:P.far}),F=P.near,I=P.far),P.layers.mask=e.layers.mask|6,j.layers.mask=P.layers.mask&-5,M.layers.mask=P.layers.mask&-3;let i=e.parent,a=P.cameras;te(P,i);for(let e=0;e<a.length;e++)te(a[e],i);P.projectionMatrix.copy(j.projectionMatrix),P.projectionMatrixInverse.copy(j.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),z(e,P,i)};function z(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=de*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(_!==null||v!==null)return l},this.setFoveation=function(e){l=e,_!==null&&(_.fixedFoveation=e),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=e)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(P)},this.getCameraTexture=function(e){return S[e]};let ne=null;function re(t,i){if(d=i.getViewerPose(u||a),y=i,d!==null){let t=d.views;v!==null&&(e.setRenderTargetFramebuffer(T,v.framebuffer),e.setRenderTarget(T));let i=!1;t.length!==P.cameras.length&&(P.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(v!==null)a=v.getViewport(r);else{let t=f.getViewSubImage(_,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(T,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(T))}let o=N[n];o===void 0&&(o=new wa,o.layers.enable(n),o.viewport=new Ze,N[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(P.matrix.copy(o.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),i===!0&&P.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&b){f=n.getBinding();let e=f.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&x.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&b){e.state.unbindTexture(),f=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=S[n];e||(e=new Gr,S[n]=e);let t=f.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<E.length;e++){let t=D[e],n=E[e];t!==null&&n!==void 0&&n.update(t,i,u||a)}ne&&ne(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),y=null}let V=new Ja;V.setAnimationLoop(re),this.setAnimationLoop=function(e){ne=e},this.dispose=function(){}}},Qc=new nt,$c=new Fe;$c.set(-1,0,0,0,1,0,0,0,1);function el(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,Fi(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Qc.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply($c),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function tl(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):B(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var nl=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),rl=null;function il(){return rl===null&&(rl=new ar(nl,16,16,y,u),rl.name=`DFG_LUT`,rl.minFilter=i,rl.magFilter=i,rl.wrapS=t,rl.wrapT=t,rl.generateMipmaps=!1,rl.needsUpdate=!0),rl}var al=class{constructor(e={}){let{canvas:t=te(),context:n=null,depth:r=!0,stencil:i=!1,alpha:l=!1,antialias:m=!1,premultipliedAlpha:h=!0,preserveDrawingBuffer:g=!1,powerPreference:_=`default`,failIfMajorPerformanceCaveat:y=!1,reversedDepthBuffer:S=!1,outputBufferType:C=o}=e;this.isWebGLRenderer=!0;let w;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);w=n.getContextAttributes().alpha}else w=l;let T=C,E=new Set([x,b,v]),D=new Set([o,c,s,p,d,f]),O=new Uint32Array(4),A=new Int32Array(4),j={textures:[],min:[],max:[],resolution:[]},M=null,N=null,P=[],F=[],L=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let R=this,ee=!1,z=null,re=null,ie=null,oe=null;this._outputColorSpace=k;let se=0,ce=0,le=null,ue=-1,de=null,fe=new Ze,H=new Ze,pe=null,me=new J(0),U=0,he=t.width,ge=t.height,_e=1,ve=null,ye=null,be=new Ze(0,0,he,ge),xe=new Ze(0,0,he,ge),Se=!1,Ce=new vr,we=new br,Te=!1,Ee=!1,De=new nt,Oe=new K,ke=new Ze,Ae={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},je=!1;function Me(){return le===null?_e:1}let W=n;function G(e,n){return t.getContext(e,n)}let Ne,Pe,q,Fe,Ie,Le,Re,ze,Ve,He,Ue,We,Ge,Ke,qe,Je,Ye,Xe,Qe,et,tt,rt,it;try{let e={alpha:!0,depth:r,stencil:i,antialias:m,premultipliedAlpha:h,preserveDrawingBuffer:g,powerPreference:_,failIfMajorPerformanceCaveat:y};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,st,!1),t.addEventListener(`webglcontextrestored`,ct,!1),t.addEventListener(`webglcontextcreationerror`,lt,!1),W===null){let t=`webgl2`;if(W=G(t,e),W===null)throw G(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}at()}catch(e){throw t.removeEventListener(`webglcontextlost`,st,!1),t.removeEventListener(`webglcontextrestored`,ct,!1),t.removeEventListener(`webglcontextcreationerror`,lt,!1),V(`WebGLRenderer: `+e.message),e}function at(){Ne=new To(W),Ne.init(),tt=new qc(W,Ne),Pe=new io(W,Ne,e,tt),q=new Gc(W,Ne),Pe.reversedDepthBuffer&&S&&q.buffers.depth.setReversed(!0),re=W.createFramebuffer(),ie=W.createFramebuffer(),oe=W.createFramebuffer(),Fe=new Oo(W),Ie=new Tc,Le=new Kc(W,Ne,q,Ie,Pe,tt,Fe),Re=new wo(R),ze=new Ya(W),rt=new no(W,ze),Ve=new Eo(W,ze,Fe,rt),He=new Ao(W,Ve,ze,rt,Fe),Xe=new ko(W,Pe,Le),qe=new ao(Ie),Ue=new wc(R,Re,Ne,Pe,rt,qe),We=new el(R,Ie),Ge=new kc,Ke=new Ic(Ne),Ye=new to(R,Re,q,He,w,h),Je=new Wc(R,He,Pe),it=new tl(W,Fe,Pe,q),Qe=new ro(W,Ne,Fe),et=new Do(W,Ne,Fe),Fe.programs=Ue.programs,R.capabilities=Pe,R.extensions=Ne,R.properties=Ie,R.renderLists=Ge,R.shadowMap=Je,R.state=q,R.info=Fe}T!==1009&&(L=new Mo(T,t.width,t.height,m,r,i));let ot=new Zc(R,W);this.xr=ot,this.getContext=function(){return W},this.getContextAttributes=function(){return W.getContextAttributes()},this.forceContextLoss=function(){let e=Ne.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ne.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return _e},this.setPixelRatio=function(e){e!==void 0&&(_e=e,this.setSize(he,ge,!1))},this.getSize=function(e){return e.set(he,ge)},this.setSize=function(e,n,r=!0){ot.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(he=e,ge=n,t.width=Math.floor(e*_e),t.height=Math.floor(n*_e),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),L!==null&&L.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(he*_e,ge*_e).floor()},this.setDrawingBufferSize=function(e,n,r){he=e,ge=n,_e=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(T===1009)V(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){B(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}L.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(fe)},this.getViewport=function(e){return e.copy(be)},this.setViewport=function(e,t,n,r){e.isVector4?be.set(e.x,e.y,e.z,e.w):be.set(e,t,n,r),q.viewport(fe.copy(be).multiplyScalar(Me()).round())},this.getScissor=function(e){return e.copy(xe)},this.setScissor=function(e,t,n,r){e.isVector4?xe.set(e.x,e.y,e.z,e.w):xe.set(e,t,n,r),q.scissor(H.copy(xe).multiplyScalar(Me()).round())},this.getScissorTest=function(){return Se},this.setScissorTest=function(e){q.setScissorTest(Se=e)},this.setOpaqueSort=function(e){ve=e},this.setTransparentSort=function(e){ye=e},this.getClearColor=function(e){return e.copy(Ye.getClearColor())},this.setClearColor=function(){Ye.setClearColor(...arguments)},this.getClearAlpha=function(){return Ye.getClearAlpha()},this.setClearAlpha=function(){Ye.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(le!==null){let t=le.texture.format;e=E.has(t)}if(e){let e=le.texture.type,t=D.has(e),n=Ye.getClearColor(),r=Ye.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(O[0]=i,O[1]=a,O[2]=o,O[3]=r,W.clearBufferuiv(W.COLOR,0,O)):(A[0]=i,A[1]=a,A[2]=o,A[3]=r,W.clearBufferiv(W.COLOR,0,A))}else r|=W.COLOR_BUFFER_BIT}t&&(r|=W.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=W.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&W.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),z=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,st,!1),t.removeEventListener(`webglcontextrestored`,ct,!1),t.removeEventListener(`webglcontextcreationerror`,lt,!1),Ye.dispose(),Ge.dispose(),Ke.dispose(),Le.dispose(),Ie.dispose(),Re.dispose(),He.dispose(),Ve.dispose(),rt.dispose(),it.dispose(),Ue.dispose(),ot.dispose(),ot.removeEventListener(`sessionstart`,gt),ot.removeEventListener(`sessionend`,_t),vt.stop()};function st(e){e.preventDefault(),ne(`WebGLRenderer: Context Lost.`),ee=!0}function ct(){ne(`WebGLRenderer: Context Restored.`),ee=!1;let e=Fe.autoReset,t=Je.enabled,n=Je.autoUpdate,r=Je.needsUpdate,i=Je.type;at(),Fe.autoReset=e,Je.enabled=t,Je.autoUpdate=n,Je.needsUpdate=r,Je.type=i}function lt(e){V(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ut(e){let t=e.target;t.removeEventListener(`dispose`,ut),dt(t)}function dt(e){ft(e),Ie.remove(e)}function ft(e){let t=Ie.get(e).programs;t!==void 0&&(t.forEach(function(e){Ue.releaseProgram(e)}),e.isShaderMaterial&&Ue.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=Ae);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=kt(e,t,n,r,i);q.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ve.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;rt.setup(i,r,s,n,c);let h,g=Qe;if(c!==null&&(h=ze.get(c),g=et,g.setIndex(h)),i.isMesh)r.wireframe===!0?(q.setLineWidth(r.wireframeLinewidth*Me()),g.setMode(W.LINES)):g.setMode(W.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),q.setLineWidth(e*Me()),i.isLineSegments?g.setMode(W.LINES):i.isLineLoop?g.setMode(W.LINE_LOOP):g.setMode(W.LINE_STRIP)}else i.isPoints?g.setMode(W.POINTS):i.isSprite&&g.setMode(W.TRIANGLES);if(i.isBatchedMesh){if(Ne.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?ze.get(c).bytesPerElement:1,o=Ie.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(W,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function pt(e,t,n,r){z!==null&&e.isNodeMaterial&&z.setObject(r,e),Te===!0&&qe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Tt(e,t,r),e.side=0,e.needsUpdate=!0,Tt(e,t,r),e.side=2):Tt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),z!==null&&z.renderStart(e,t,n),N=Ke.get(n),N.init(t),F.push(N),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),N.setupLights(),z!==null&&z.updateLights(N.state.lightsArray),Ee=this.localClippingEnabled,Te=qe.init(this.clippingPlanes,Ee),Te===!0&&qe.setGlobalState(this.clippingPlanes,t),z!==null&&Je.render(N.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];pt(o,n,t,e),r.add(o)}else pt(i,n,t,e),r.add(i)}}),N=F.pop(),z!==null&&z.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=Ie.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ne.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let mt=null;function ht(e){mt&&mt(e)}function gt(){vt.stop()}function _t(){vt.start()}let vt=new Ja;vt.setAnimationLoop(ht),typeof self<`u`&&vt.setContext(self),this.setAnimationLoop=function(e){mt=e,ot.setAnimationLoop(e),e===null?vt.stop():vt.start()},ot.addEventListener(`sessionstart`,gt),ot.addEventListener(`sessionend`,_t),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){V(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ee===!0)return;z!==null&&z.renderStart(e,t);let n=ot.enabled===!0&&ot.isPresenting===!0,r=L!==null&&(le===null||n)&&L.begin(R,le);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(L===null||L.isCompositing()===!1)&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(t),t=ot.getCamera()),e.isScene===!0&&e.onBeforeRender(R,e,t,le),N=Ke.get(e,F.length),N.init(t),N.state.textureUnits=Le.getTextureUnits(),F.push(N),De.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?we.setFromArrayCamera(t):Ce.setFromProjectionMatrix(De,I,t.reversedDepth),Ee=this.localClippingEnabled,Te=qe.init(this.clippingPlanes,Ee),M=Ge.get(e,P.length),M.init(),P.push(M),this.info.render.frame++,ot.enabled===!0&&ot.isPresenting===!0){let e=R.xr.getDepthSensingMesh();e!==null&&yt(e,t,-1/0,R.sortObjects)}yt(e,t,0,R.sortObjects),M.finish(),z!==null&&z.updateLights(N.state.lightsArray),R.sortObjects===!0&&M.sort(ve,ye),je=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,je&&Ye.addToRenderList(M,e),this.info.autoReset===!0&&this.info.reset(),Te===!0&&qe.beginShadows();let i=N.state.shadowsArray;if(Je.render(i,e,t),Te===!0&&qe.endShadows(),(r&&L.hasRenderPass())===!1){let n=M.opaque,r=M.transmissive;if(N.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)xt(n,r,e,i[t]);je&&Ye.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];bt(M,e,n,n.viewport)}}else r.length>0&&xt(n,r,e,t),je&&Ye.render(e),bt(M,e,t)}le!==null&&ce===0&&(Le.updateMultisampleRenderTarget(le),Le.updateRenderTargetMipmap(le)),r&&L.end(R),e.isScene===!0&&e.onAfterRender(R,e,t),rt.resetDefaultState(),ue=-1,de=null,F.pop(),F.length>0?(N=F[F.length-1],Le.setTextureUnits(N.state.textureUnits),Te===!0&&qe.setGlobalState(R.clippingPlanes,N.state.camera)):N=null,P.pop(),M=P.length>0?P[P.length-1]:null,z!==null&&z.renderEnd()};function yt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)N.pushLight(e),e.castShadow&&N.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?we:Ce;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&ke.setFromMatrixPosition(e.matrixWorld).applyMatrix4(De);let i=He.update(e),a=e.material;a.visible&&M.push(e,i,a,n,ke.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?we:Ce;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=He.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),ke.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),ke.copy(e.boundingSphere.center)),ke.applyMatrix4(e.matrixWorld).applyMatrix4(De)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&M.push(e,i,c,n,ke.z,s,t)}}else a.visible&&M.push(e,i,a,n,ke.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)yt(i[e],t,n,r)}function bt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;N.setupLightsView(n),Te===!0&&qe.setGlobalState(R.clippingPlanes,n),r&&q.viewport(fe.copy(r)),i.length>0&&St(i,t,n),a.length>0&&St(a,t,n),o.length>0&&St(o,t,n),q.buffers.depth.setTest(!0),q.buffers.depth.setMask(!0),q.buffers.color.setMask(!0),q.setPolygonOffset(!1)}function xt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(N.state.transmissionRenderTarget[r.id]===void 0){let e=Ne.has(`EXT_color_buffer_half_float`)||Ne.has(`EXT_color_buffer_float`);N.state.transmissionRenderTarget[r.id]=new $e(1,1,{generateMipmaps:!0,type:e?u:o,minFilter:a,samples:Math.max(4,Pe.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Be.workingColorSpace})}let s=N.state.transmissionRenderTarget[r.id],c=r.viewport||fe;s.setSize(c.z*R.transmissionResolutionScale,c.w*R.transmissionResolutionScale);let l=R.getRenderTarget(),d=R.getActiveCubeFace(),f=R.getActiveMipmapLevel();R.setRenderTarget(s),R.getClearColor(me),U=R.getClearAlpha(),U<1&&R.setClearColor(0xffffff,.5),R.clear(),je&&Ye.render(n);let p=R.toneMapping;R.toneMapping=0;let m=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),N.setupLightsView(r),Te===!0&&qe.setGlobalState(R.clippingPlanes,r),St(e,n,r),Le.updateMultisampleRenderTarget(s),Le.updateRenderTargetMipmap(s),Ne.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Ct(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Le.updateMultisampleRenderTarget(s),Le.updateRenderTargetMipmap(s))}R.setRenderTarget(l,d,f),R.setClearColor(me,U),m!==void 0&&(r.viewport=m),R.toneMapping=p}function St(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Ct(o,t,n,s,l,c)}}function Ct(e,t,n,r,i,a){z!==null&&i.isNodeMaterial&&z.setObject(e,i),e.onBeforeRender(R,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(R,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,R.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,R.renderBufferDirect(n,t,r,i,e,a),i.side=2):R.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(R,t,n,r,i,a)}function wt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Tt(e,t,n){t.isScene!==!0&&(t=Ae);let r=Ie.get(e),i=N.state.lights,a=N.state.shadowsArray,o=i.state.version,s=Ue.getParameters(e,i.state,a,t,n,N.state.lightProbeGridArray),c=Ue.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Re.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ut),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Ot(e,s),d}else s.uniforms=Ue.getUniforms(e),z!==null&&e.isNodeMaterial&&z.build(e,n,s),e.onBeforeCompile(s,R),d=Ue.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=qe.uniform),Ot(e,s),r.needsLights=jt(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=wt(N.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Et(e,t,n,r,i){let a=Ie.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Tt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Dt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Vs.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Ot(e,t){let n=Ie.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function kt(e,t,n,r,i){t.isScene!==!0&&(t=Ae),Le.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=le===null?R.outputColorSpace:le.isXRRenderTarget===!0?le.texture.colorSpace:Be.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Re.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(le===null||le.isXRRenderTarget===!0)&&(h=R.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=Ie.get(r),y=N.state.lights;if(Te===!0&&(Ee===!0||e!==de)){let t=e===de&&r.id===ue;qe.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==qe.numPlanes||v.numIntersection!==qe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===wt(N.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?Et(r,t,i,s,h):Tt(r,t,i),z&&r.isNodeMaterial&&z.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),D=v.uniforms;if(q.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==ue&&(ue=r.id,w=!0),C||de!==e){q.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(W,`projectionMatrix`,e.projectionMatrix),E.setValue(W,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(W,Oe.setFromMatrixPosition(e.matrixWorld)),Pe.logarithmicDepthBuffer&&E.setValue(W,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(W,`isOrthographic`,e.isOrthographicCamera===!0),de!==e&&(de=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(W,`sunShadowMap`,y.state.sunShadowMap,Le),y.state.directionalShadowMap.length>0&&E.setValue(W,`directionalShadowMap`,y.state.directionalShadowMap,Le),y.state.spotShadowMap.length>0&&E.setValue(W,`spotShadowMap`,y.state.spotShadowMap,Le),y.state.pointShadowMap.length>0&&E.setValue(W,`pointShadowMap`,y.state.pointShadowMap,Le)),i.isSkinnedMesh){E.setOptional(W,i,`bindMatrix`),E.setOptional(W,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(W,`boneTexture`,e.boneTexture,Le))}i.isBatchedMesh&&(E.setOptional(W,i,`batchingTexture`),E.setValue(W,`batchingTexture`,i._matricesTexture,Le),E.setOptional(W,i,`batchingIdTexture`),E.setValue(W,`batchingIdTexture`,i._indirectTexture,Le),E.setOptional(W,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(W,`batchingColorTexture`,i._colorsTexture,Le));let O=n.morphAttributes;if((O.position!==void 0||O.normal!==void 0||O.color!==void 0)&&Xe.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(W,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=il()),w){if(E.setValue(W,`toneMappingExposure`,R.toneMappingExposure),v.needsLights&&At(D,T),a&&r.fog===!0&&We.refreshFogUniforms(D,a),We.refreshMaterialUniforms(D,r,_e,ge,N.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=j,t=0;for(let n of N.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;D.probesSH.value=e.textures,D.probesMin.value=e.min,D.probesMax.value=e.max,D.probesResolution.value=e.resolution}Vs.upload(W,Dt(v),D,Le)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Vs.upload(W,Dt(v),D,Le),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(W,`center`,i.center),E.setValue(W,`modelViewMatrix`,i.modelViewMatrix),E.setValue(W,`normalMatrix`,i.normalMatrix),E.setValue(W,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];it.update(n,S),it.bind(n,S)}}return S}function At(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function jt(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return se},this.getActiveMipmapLevel=function(){return ce},this.getRenderTarget=function(){return le},this.setRenderTargetTextures=function(e,t,n){let r=Ie.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),Ie.get(e.texture).__webglTexture=t,Ie.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=Ie.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){le=e,se=t,ce=n;let r=null,i=!1,a=!1;if(e){let o=Ie.get(e);if(o.__useDefaultFramebuffer!==void 0){q.bindFramebuffer(W.FRAMEBUFFER,o.__webglFramebuffer),fe.copy(e.viewport),H.copy(e.scissor),pe=e.scissorTest,q.viewport(fe),q.scissor(H),q.setScissorTest(pe),ue=-1;return}if(o.__webglFramebuffer===void 0)Le.setupRenderTarget(e);else if(o.__hasExternalTextures)Le.rebindTextures(e,Ie.get(e.texture).__webglTexture,Ie.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&Ie.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Le.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=Ie.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Le.useMultisampledRTT(e)===!1?Ie.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,fe.copy(e.viewport),H.copy(e.scissor),pe=e.scissorTest}else fe.copy(be).multiplyScalar(_e).floor(),H.copy(xe).multiplyScalar(_e).floor(),pe=Se;if(n!==0&&(r=re),q.bindFramebuffer(W.FRAMEBUFFER,r)&&q.drawBuffers(e,r),q.viewport(fe),q.scissor(H),q.setScissorTest(pe),i){let r=Ie.get(e.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=Ie.get(e.textures[t]);W.framebufferTextureLayer(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=Ie.get(e.texture);W.framebufferTexture2D(W.FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,t.__webglTexture,n)}ue=-1};function Mt(e){let t=Ie.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Pe.textureFormatReadable(e.format),t.__typeReadable=Pe.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=Ie.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){q.bindFramebuffer(W.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+s);let u=Mt(o);if(u.__formatReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&W.readPixels(t,n,r,i,tt.convert(c),tt.convert(l),a)}finally{let e=le===null?null:Ie.get(le).__webglFramebuffer;q.bindFramebuffer(W.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=Ie.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){q.bindFramebuffer(W.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&W.readBuffer(W.COLOR_ATTACHMENT0+s);let d=Mt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=W.createBuffer();W.bindBuffer(W.PIXEL_PACK_BUFFER,f),W.bufferData(W.PIXEL_PACK_BUFFER,a.byteLength,W.STREAM_READ),W.readPixels(t,n,r,i,tt.convert(l),tt.convert(u),0),W.bindBuffer(W.PIXEL_PACK_BUFFER,null);let p=le===null?null:Ie.get(le).__webglFramebuffer;q.bindFramebuffer(W.FRAMEBUFFER,p);let m=W.fenceSync(W.SYNC_GPU_COMMANDS_COMPLETE,0);return W.flush(),await ae(W,m,4),W.bindBuffer(W.PIXEL_PACK_BUFFER,f),W.getBufferSubData(W.PIXEL_PACK_BUFFER,0,a),W.bindBuffer(W.PIXEL_PACK_BUFFER,null),W.deleteBuffer(f),W.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Le.setTexture2D(e,0),W.copyTexSubImage2D(W.TEXTURE_2D,n,0,0,o,s,i,a),q.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=tt.convert(t.format),_=tt.convert(t.type),v;t.isData3DTexture?(Le.setTexture3D(t,0),v=W.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Le.setTexture2DArray(t,0),v=W.TEXTURE_2D_ARRAY):(Le.setTexture2D(t,0),v=W.TEXTURE_2D),q.activeTexture(W.TEXTURE0),q.pixelStorei(W.UNPACK_FLIP_Y_WEBGL,t.flipY),q.pixelStorei(W.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),q.pixelStorei(W.UNPACK_ALIGNMENT,t.unpackAlignment);let y=q.getParameter(W.UNPACK_ROW_LENGTH),b=q.getParameter(W.UNPACK_IMAGE_HEIGHT),x=q.getParameter(W.UNPACK_SKIP_PIXELS),S=q.getParameter(W.UNPACK_SKIP_ROWS),C=q.getParameter(W.UNPACK_SKIP_IMAGES);q.pixelStorei(W.UNPACK_ROW_LENGTH,h.width),q.pixelStorei(W.UNPACK_IMAGE_HEIGHT,h.height),q.pixelStorei(W.UNPACK_SKIP_PIXELS,l),q.pixelStorei(W.UNPACK_SKIP_ROWS,u),q.pixelStorei(W.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=Ie.get(e),r=Ie.get(t),h=Ie.get(n.__renderTarget),g=Ie.get(r.__renderTarget);q.bindFramebuffer(W.READ_FRAMEBUFFER,h.__webglFramebuffer),q.bindFramebuffer(W.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,Ie.get(e).__webglTexture,i,d+n),W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,Ie.get(t).__webglTexture,a,m+n)),W.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,W.DEPTH_BUFFER_BIT,W.NEAREST);q.bindFramebuffer(W.READ_FRAMEBUFFER,null),q.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||Ie.has(e)){let n=Ie.get(e),r=Ie.get(t);q.bindFramebuffer(W.READ_FRAMEBUFFER,ie),q.bindFramebuffer(W.DRAW_FRAMEBUFFER,oe);for(let e=0;e<c;e++)w?W.framebufferTextureLayer(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):W.framebufferTexture2D(W.READ_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,n.__webglTexture,i),T?W.framebufferTextureLayer(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):W.framebufferTexture2D(W.DRAW_FRAMEBUFFER,W.COLOR_ATTACHMENT0,W.TEXTURE_2D,r.__webglTexture,a),i===0?T?W.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):W.copyTexSubImage2D(v,a,f,p,l,u,o,s):W.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,W.COLOR_BUFFER_BIT,W.NEAREST);q.bindFramebuffer(W.READ_FRAMEBUFFER,null),q.bindFramebuffer(W.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?W.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?W.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):W.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?W.texSubImage2D(W.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?W.compressedTexSubImage2D(W.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):W.texSubImage2D(W.TEXTURE_2D,a,f,p,o,s,g,_,h);q.pixelStorei(W.UNPACK_ROW_LENGTH,y),q.pixelStorei(W.UNPACK_IMAGE_HEIGHT,b),q.pixelStorei(W.UNPACK_SKIP_PIXELS,x),q.pixelStorei(W.UNPACK_SKIP_ROWS,S),q.pixelStorei(W.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&W.generateMipmap(v),q.unbindTexture()},this.initRenderTarget=function(e){Ie.get(e).__webglFramebuffer===void 0&&Le.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Le.setTextureCube(e,0):e.isData3DTexture?Le.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Le.setTexture2DArray(e,0):Le.setTexture2D(e,0),q.unbindTexture()},this.resetState=function(){se=0,ce=0,le=null,q.reset(),rt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return I}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=Be._getDrawingBufferColorSpace(e),t.unpackColorSpace=Be._getUnpackColorSpace()}},ol=Object.freeze({shipRadius:1.45,accel:38,damping:2.35,pitchRate:1.72,yawRate:1.82,rollRate:2.25,maxShield:100,maxFlux:100,fluxRegen:5.8,laserCooldown:.13,laserSpeed:74,laserDamage:18,orbCooldown:.55,orbSpeed:48,orbDamage:58,startingOrbs:10}),Q={add:(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],sub:(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],scale:(e,t)=>[e[0]*t,e[1]*t,e[2]*t],dot:(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],cross:(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],len:e=>Math.hypot(e[0],e[1],e[2]),norm:e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},rotAxis:(e,t,n)=>{let r=Math.cos(n),i=Math.sin(n),a=Q.norm(t),o=Q.dot(a,e),s=Q.cross(a,e);return[e[0]*r+s[0]*i+a[0]*o*(1-r),e[1]*r+s[1]*i+a[1]*o*(1-r),e[2]*r+s[2]*i+a[2]*o*(1-r)]}};function sl(e=[0,0,-1],t=[0,1,0]){let n=Q.norm(e),r=Q.norm(Q.cross(n,t));return{fwd:n,right:r,up:Q.norm(Q.cross(r,n))}}function cl(e,t,n,r){let{fwd:i,right:a,up:o}=e;return Math.abs(t)>1e-6&&(i=Q.rotAxis(i,a,t),o=Q.rotAxis(o,a,t)),Math.abs(n)>1e-6&&(i=Q.rotAxis(i,o,n),a=Q.rotAxis(a,o,n)),Math.abs(r)>1e-6&&(o=Q.rotAxis(o,i,-r),a=Q.rotAxis(a,i,-r)),i=Q.norm(i),a=Q.norm(Q.cross(i,o)),o=Q.norm(Q.cross(a,i)),{fwd:i,right:a,up:o}}var ll=Object.freeze([{floor:1,id:`cold_storage`,name:`STRATUM I // CHEYENNE COMPLEX (GROOM LAKE)`,subtitle:`Granite-carved subterranean aircraft hangars, steel shoring, and blast tunnels. Shatter the Security Seal to ignite the Floor 1 Warp Portal.`,hellBlend:0,morph:0,shaderFx:Object.freeze({peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:.22}),surfaceKind:`industrial`,roomCount:7,targetDrops:1,enemyCount:5,hasLava:!1,hasBraziers:!1,isBossFloor:!1},{floor:2,id:`breached_excavation`,name:`STRATUM II // THE FRACTURED EXCAVATION`,subtitle:`Titanium bulkheads split open into volcanic basalt and glowing mineral veins. Break the Breach Seal.`,hellBlend:.3,morph:.28,shaderFx:Object.freeze({peristalsis:.22,warp:.28,eyes:.08,nerves:.35,topo:.24,chroma:.18,trip:.12,bloom:.5}),surfaceKind:`basalt`,roomCount:8,targetDrops:2,enemyCount:6,hasLava:!0,hasBraziers:!1,isBossFloor:!1},{floor:3,id:`calcified_ossuary`,name:`STRATUM III // CALCIFIED OSSUARY`,subtitle:`Steel ribs bend into vaulted bone arches as crimson tendons and watching eyes breach the catacombs.`,hellBlend:.62,morph:.55,shaderFx:Object.freeze({peristalsis:.58,warp:.68,eyes:.38,nerves:.85,topo:.65,chroma:.45,trip:.38,bloom:.9}),surfaceKind:`ossuary`,roomCount:8,targetDrops:2,enemyCount:6,hasLava:!0,hasBraziers:!0,isBossFloor:!1},{floor:4,id:`vascular_labyrinth`,name:`STRATUM IV // THE VASCULAR LABYRINTH`,subtitle:`Zero straight edges remain. Peristaltic living walls breathe around you; shatter the Neural Seal to reach the Core.`,hellBlend:.86,morph:.8,shaderFx:Object.freeze({peristalsis:1.05,warp:1.18,eyes:.85,nerves:1.35,topo:1.15,chroma:.95,trip:.85,bloom:1.45}),surfaceKind:`vascular`,roomCount:9,targetDrops:2,enemyCount:7,hasLava:!0,hasBraziers:!1,isBossFloor:!1},{floor:5,id:`living_core`,name:`STRATUM V // GROUND ZERO: THE LIVING CORE`,subtitle:`Inside a colossal beating alien organism! Destroy ARCHON MALAKOR guarding the Abyssal Portal to reach Containment.`,hellBlend:1,morph:1,shaderFx:Object.freeze({peristalsis:1.45,warp:1.55,eyes:1.25,nerves:1.75,topo:1.65,chroma:1.55,trip:1.45,bloom:1.95}),surfaceKind:`living_core`,roomCount:2,targetDrops:0,enemyCount:3,hasLava:!0,hasBraziers:!0,isBossFloor:!0}]);function ul(e){let t=Math.floor(Number(e))>>>0||19860516;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var dl=[{key:`px`,opp:`nx`,dx:1,dy:0,dz:0,axis:`x`},{key:`nx`,opp:`px`,dx:-1,dy:0,dz:0,axis:`x`},{key:`py`,opp:`ny`,dx:0,dy:1,dz:0,axis:`y`},{key:`ny`,opp:`py`,dx:0,dy:-1,dz:0,axis:`y`},{key:`pz`,opp:`nz`,dx:0,dy:0,dz:1,axis:`z`},{key:`nz`,opp:`pz`,dx:0,dy:0,dz:-1,axis:`z`}];function fl(e,t,n){return`${e},${t},${n}`}function pl(e=1,t=1986){let n=ll[Math.max(0,Math.min(ll.length-1,e-1))],r=(Math.floor(t)>>>0^Math.imul(e,0x9e3779b1))>>>0,i=ul(r);if(n.isBossFloor)return ml(n,r,i);let a=new Map,o=[],s=[],c=n.floor===1,l=c?64:32,u=c?34:32,d=(e,t,r,s=`normal`,d=0,f=-1)=>{let p=o.length,m=s===`portal`,h=s===`seal`,g=s===`start`,_,v,y,b=null,x=0,S=6.5,C=10.5;c?g?(b=`cheyenne_hangar`,_=17.5,v=6.5,y=21,S=6.5,C=12.2,x=0):p===1?(b=`cheyenne_jct`,_=10.5,v=6.5,y=10.5,S=6.5,C=8.6,x=0):m||h?(b=`cheyenne_cmd`,_=14.5,v=6.5,y=14.5,S=6.5,C=11.2,x=0):(b=(Math.abs(e)+Math.abs(r))%2==1?`cheyenne_jct`:i()<.56?`cheyenne_hangar`:`cheyenne_cmd`,b===`cheyenne_hangar`?(_=15.5,v=6.5,y=18.5,S=6.5,C=12.2,x=Math.abs(e+r)%2==0?0:Math.PI*.5):b===`cheyenne_cmd`?(_=14.5,v=6.5,y=14.5,S=6.5,C=11.2,x=0):(_=10.5,v=6.5,y=10.5,S=6.5,C=8.6,x=0)):(_=m?12:h?11.2:g?9.5:9.2+i()*2.2,v=m?10.5:h?9.6:g?7.8:8+i()*2,y=m?12:h?11.2:g?9.5:9.2+i()*2.2);let w={id:p,gx:e,gy:t,gz:r,pos:[e*l,t*u,r*l],half:[_,v,y],role:s,depth:d,parentId:f,cheyenneShape:b,rotY:x,floorH:S,archTop:C,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!1},hasPillars:!c&&!g&&(n.floor>=2||i()<.55),hasLavaFloor:n.hasLava&&!g&&(m||h||i()<.65),hasBraziers:n.hasBraziers||n.floor===2&&(m||h)};return o.push(w),a.set(fl(e,t,r),p),w},f=(e,t,r)=>{e.portals[r.key]=!0,t.portals[r.opp]=!0;let a=c?r.axis===`y`?6:5.7:r.axis===`y`?5.6:5.1,o=[(e.pos[0]+t.pos[0])*.5,(e.pos[1]+t.pos[1])*.5,(e.pos[2]+t.pos[2])*.5],d=r.axis===`y`?u:l;s.push({id:s.length,fromId:e.id,toId:t.id,axis:r.axis,dirKey:r.key,pos:o,radius:a,halfLen:d*.5,hasTurbine:r.axis===`y`&&n.floor<=2&&i()<.65})},p=d(0,0,0,`start`,0,-1),m=d(0,0,-1,`normal`,1,p.id);f(p,m,dl.find(e=>e.key===`nz`));let h=Math.max(4,n.roomCount-2),g=m,_=0;for(let e=2;e<h;e++){let t=dl.filter(t=>{if(t.key===`pz`&&e<3||t.key===`py`&&_<n.targetDrops)return!1;let r=g.gx+t.dx,i=g.gy+t.dy,o=g.gz+t.dz;return!a.has(fl(r,i,o))});if(t.length===0)break;let r=[];for(let e of t){let t=2;e.key===`ny`?t=_<n.targetDrops?9:2:e.key===`nz`?t=4:e.key===`px`||e.key===`nx`?t=3:e.key===`py`&&(t=1);for(let n=0;n<t;n++)r.push(e)}let o=r[Math.floor(i()*r.length)];o.key===`ny`&&_++;let s=e===h-1?`portal`:`normal`,c=d(g.gx+o.dx,g.gy+o.dy,g.gz+o.dz,s,g.depth+1,g.id);f(g,c,o),g=c}g.role=`portal`,c?(g.cheyenneShape=`cheyenne_cmd`,g.half=[14.5,6.5,14.5],g.floorH=6.5,g.archTop=11.2,g.rotY=0):g.half=[12,10.5,12];let v=g,y=Math.max(2,n.roomCount-o.length),b=[];for(let e=0;e<y+2&&b.length<y;e++){let e=o.filter(e=>e.id>0&&e.role!==`portal`),t=e[Math.floor(i()*e.length)];if(!t)break;let n=dl.filter(e=>!a.has(fl(t.gx+e.dx,t.gy+e.dy,t.gz+e.dz)));if(n.length===0)continue;let r=n[Math.floor(i()*n.length)],s=b.length===0?`seal`:`cache`,c=d(t.gx+r.dx,t.gy+r.dy,t.gz+r.dz,s,t.depth+1,t.id);f(t,c,r),b.push(c)}let x=o.find(e=>e.role===`seal`);x||(x=o[Math.max(1,Math.floor(o.length/2))],x.role=`seal`,c?(x.cheyenneShape=`cheyenne_cmd`,x.half=[14.5,6.5,14.5],x.floorH=6.5,x.archTop=11.2,x.rotY=0):x.half=[11.2,9.6,11.2]);let S=o.filter(e=>e.role===`cache`),C={type:`none`},w=[x.pos[0],x.pos[1],x.pos[2]];if(n.floor===2){let e=(e,t)=>dl.find(n=>n.dx===e&&n.dy===0&&n.dz===t),t=[x,...o.filter(e=>e.id!==p.id&&e.role!==`portal`&&e.id!==x.id)],n=null,r=[[1,1],[1,-1],[-1,1],[-1,-1]];for(let i of t){for(let[t,o]of r){let r=[i.gx+t,i.gy,i.gz],s=[i.gx+t,i.gy,i.gz+o],c=[i.gx,i.gy,i.gz+o];if(!a.has(fl(...r))&&!a.has(fl(...s))&&!a.has(fl(...c))){let l=a.has(fl(s[0]+t,s[1],s[2]))?a.has(fl(s[0],s[1],s[2]+o))?null:e(0,o):e(t,0);if(!l)continue;let u=i,p=d(r[0],r[1],r[2],`normal`,u.depth+1,u.id),m=d(s[0],s[1],s[2],`normal`,p.depth+1,p.id),h=d(c[0],c[1],c[2],`normal`,m.depth+1,m.id);for(let e of[p,m,h])e.half=[9.8,8.6,9.8],e.hasPillars=!1;f(u,p,e(t,0)),f(p,m,e(0,o)),f(m,h,e(-t,0));let g=e(0,-o);h.portals[g.key]=!0,u.portals[g.opp]=!0;let _={id:-1,fromId:h.id,toId:u.id,axis:g.axis,dirKey:g.key,pos:[(h.pos[0]+u.pos[0])*.5,u.pos[1],(h.pos[2]+u.pos[2])*.5],radius:5.1,halfLen:16},v=[m.pos[0]+l.dx*32,m.pos[1],m.pos[2]+l.dz*32],y={gx:m.gx+l.dx,gy:m.gy,gz:m.gz+l.dz,pos:v,half:[10.6,9.2,10.6],dirKey:l.key,oppKey:l.opp},b={axis:l.axis,dirKey:l.key,pos:[(m.pos[0]+v[0])*.5,m.pos[1],(m.pos[2]+v[2])*.5],radius:5.1,halfLen:16};m.portals[l.key]=!0;let x=[(u.pos[0]+m.pos[0])*.5,u.pos[1],(u.pos[2]+m.pos[2])*.5],S=[u,p,m,h].map(e=>({roomId:e.id,pos:[...e.pos],ang:Math.atan2(e.pos[2]-x[2],e.pos[0]-x[0])})).sort((e,t)=>e.ang-t.ang).map((e,t)=>({idx:t,roomId:e.roomId,pos:e.pos,bayLabel:`BAY 0${t+1}`}));w=[...v],n={type:`five_corner`,ringCenter:x,corners:S,closingTunnel:_,bay5HostRoomId:m.id,bay5DirKey:l.key,bay5Room:y,bay5Tunnel:b,drillCornerPos:[...S[0].pos],outerHintPos:[...m.pos],turnCount:0,sectorPhase:0,unlockedBay5:!1};break}}if(n)break}n&&(C=n)}else if(n.floor===3){x.half=[16,12.5,16],x.hasPillars=!1;let e=[x.pos[0],x.pos[1],x.pos[2]],t=[5e3,0,0],n=[e[0]+t[0],e[1],e[2]],r=[24,18,28],i=[n[0],n[1],n[2]+18];w=[n[0],n[1],n[2]-10],C={type:`monolith_portal`,roomId:x.id,doorPos:e,doorNormal:[0,0,1],doorHalf:[4.2,5.4],doorHalfThick:1.05,portalOffset:t,vaultPos:n,vaultHalf:r,returnDoorPos:i,outerHintPos:[e[0],e[1],e[2]+5.5]}}else if(n.floor===4){v.role=`normal`;let e=o[1];for(let t of o)t.id>0&&t.gz<e.gz&&(e=t);let t=dl.find(e=>e.key===`nz`),n=d(e.gx,e.gy,e.gz-1,`normal`,e.depth+1,e.id),r=d(e.gx,e.gy,e.gz-2,`normal`,n.depth+1,n.id),i=d(e.gx,e.gy,e.gz-3,`portal`,r.depth+1,r.id);for(let e of[n,r])e.half=[7.2,7.2,16],e.hasPillars=!1,e.hasLavaFloor=!1,e.isKleinSegment=!0;i.half=[12,10.5,12],f(e,n,t),f(n,r,t),f(r,i,t),v=i;let a=e.pos[2],s=i.pos[2];C={type:`klein_corridor`,entryRoomId:e.id,portalRoomId:i.id,segmentRoomIds:[n.id,r.id],centerXY:[e.pos[0],e.pos[1]],zStart:a,zEnd:s,length:Math.abs(a-s),corridorPos:[e.pos[0],e.pos[1],(a+s)*.5],corridorHalfLen:Math.abs(a-s)*.5,corridorRadius:6.2}}let T=[],E=o.filter(e=>e.id!==p.id&&!e.isKleinSegment);for(let e=0;e<n.enemyCount;e++){let t=E[e%E.length],r=i()*Math.PI*2,a=2.6+i()*2.2,o=t.pos[0]+Math.cos(r)*a,s=t.pos[1]+(i()-.5)*3,c=t.pos[2]+Math.sin(r)*a,l=0;l=n.floor===1?+(e%3==0):n.floor===2?e>=n.enemyCount-2?2:e%2:e===0?1:2;let u=l===2?78:l===1?56:42;T.push({id:e,pos:[o,s,c],home:[o,s,c],hp:u,maxHp:u,type:l,r:l===2?2:l===1?1.85:1.55,alive:!0,fireT:1.6+i()*1.8,hitT:0,phase:i()*Math.PI*2})}let D=S.map((e,t)=>({id:t,pos:[e.pos[0],e.pos[1],e.pos[2]],collected:!1,shieldRestore:40,orbsGrant:4})),O=[],k=[];if(n.floor>=3){let e=n.floor>=4?2:1;for(let t of o){if(t.isKleinSegment)continue;let[r,a,o]=t.pos,[s,c,l]=t.half,u=[];t.portals.nx||u.push([r-s+.9,a+(i()-.5)*c*.7,o+(i()-.5)*l*.6]),t.portals.px||u.push([r+s-.9,a+(i()-.5)*c*.7,o+(i()-.5)*l*.6]),t.portals.nz||u.push([r+(i()-.5)*s*.6,a+(i()-.5)*c*.7,o-l+.9]),t.portals.pz||u.push([r+(i()-.5)*s*.6,a+(i()-.5)*c*.7,o+l-.9]);for(let t=0;t<Math.min(e,u.length);t++){let e=Math.floor(i()*u.length),t=u.splice(e,1)[0];O.push({pos:t,radius:(n.floor>=4?1.55:1.15)+i()*.4,phase:i()*Math.PI*2})}let d=i()<.5?-1:1,f=i()<.5?-1:1;k.push({start:[r+d*s*.88,a+c*.86,o+f*l*.45],mid:[r+d*s*.62,a+(i()-.3)*c*.45,o+f*l*.64],end:[r+d*s*.86,a-c*.75,o+f*l*.82],radius:.28+(n.floor>=4?.14:0),phase:i()*Math.PI*2})}}let A=[v.pos[0],v.pos[1],v.pos[2]];return{floor:n.floor,seed:r,theme:n,isBossFloor:!1,anomaly:C,rooms:o,tunnels:s,startPos:c?[p.pos[0],p.pos[1]-1.2,p.pos[2]+11.5]:[p.pos[0],p.pos[1],p.pos[2]+3],startFwd:[0,0,-1],sealRoomId:x.id,sealPos:w,sealMaxHp:75+n.floor*20,portalRoomId:v.id,portalPos:A,enemies:T,pickups:D,wallEyes:O,tendrils:k,boss:null}}function ml(e,t,n){let r={id:0,gx:0,gy:0,gz:0,pos:[0,0,0],half:[10,9.5,10],role:`start`,depth:0,parentId:-1,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!0},hasPillars:!1,hasLavaFloor:!1,hasBraziers:!0},i={id:1,gx:0,gy:0,gz:-2,pos:[0,0,-70],half:[55,55,55],role:`boss`,depth:1,parentId:0,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!0,nz:!1},hasPillars:!1,hasLavaFloor:!0,hasBraziers:!0},a={id:0,fromId:0,toId:1,axis:`z`,dirKey:`nz`,pos:[0,0,-12.5],radius:6.4,halfLen:6.5,hasTurbine:!1},o=[{id:0,pos:[-20,6,-54],home:[-20,6,-54],hp:80,maxHp:80,type:2,r:2,alive:!0,fireT:2.2,hitT:0,phase:.7},{id:1,pos:[20,-6,-56],home:[20,-6,-56],hp:80,maxHp:80,type:2,r:2,alive:!0,fireT:2.8,hitT:0,phase:2.3},{id:2,pos:[0,14,-44],home:[0,14,-44],hp:80,maxHp:80,type:2,r:2,alive:!0,fireT:3.1,hitT:0,phase:4.1}],s=[{id:0,pos:[-26,-8,-42],collected:!1,shieldRestore:50,orbsGrant:5},{id:1,pos:[26,-8,-42],collected:!1,shieldRestore:50,orbsGrant:5}],c=[{pos:[-53,12,-52],radius:3.2,phase:.4},{pos:[53,12,-52],radius:3.2,phase:1.9},{pos:[-53,-10,-84],radius:3.6,phase:3.2},{pos:[53,-10,-84],radius:3.6,phase:4.7},{pos:[-16,52.5,-70],radius:3.4,phase:2.6},{pos:[16,52.5,-70],radius:3.4,phase:5.1}],l=[{start:[-52,42,-46],mid:[-34,16,-56],end:[-52,-32,-62],radius:.72,phase:.2},{start:[52,42,-46],mid:[34,16,-56],end:[52,-32,-62],radius:.72,phase:1.7},{start:[-52,38,-94],mid:[-34,8,-86],end:[-52,-36,-82],radius:.78,phase:3.1},{start:[52,38,-94],mid:[34,8,-86],end:[52,-36,-82],radius:.78,phase:4.6}],u={name:`ARCHON MALAKOR // LIVING CORE WARDEN`,pos:[0,2,-68],home:[0,2,-68],hp:420,maxHp:420,r:5.8,alive:!0,phase:1,fireT:1.5,novaT:4.2,hitT:0,orbitAng:n()*Math.PI*2};return{floor:e.floor,seed:t,theme:e,isBossFloor:!0,anomaly:{type:`escher_cube`,center:[0,0,-70],half:[55,55,55],cubeSize:110},rooms:[r,i],tunnels:[a],startPos:[0,0,3],startFwd:[0,0,-1],sealRoomId:-1,sealPos:null,sealMaxHp:0,portalRoomId:1,portalPos:[0,0,-116],enemies:o,pickups:s,wallEyes:c,tendrils:l,boss:u}}function hl(e,t,n,r,i,a){let o=Math.abs(e)-r,s=Math.abs(t)-i,c=Math.abs(n)-a;return Math.hypot(Math.max(o,0),Math.max(s,0),Math.max(c,0))+Math.min(Math.max(o,Math.max(s,c)),0)}function gl(e,t,n,r,i,a){let o,s,c;r===`x`?(o=Math.abs(t),s=Math.abs(n),c=Math.abs(e)-a):r===`y`?(o=Math.abs(e),s=Math.abs(n),c=Math.abs(t)-a):(o=Math.abs(e),s=Math.abs(t),c=Math.abs(n)-a);let l=Math.max(o,Math.max(s,(o+s)*.70710678))-i;return Math.hypot(Math.max(l,0),Math.max(c,0))+Math.min(Math.max(l,c),0)}function _l(e,t){let n=t[0],r=t[1],i=t[2],a=1e9;for(let t=0;t<e.rooms.length;t++){let o=e.rooms[t],s=hl(n-o.pos[0],r-o.pos[1],i-o.pos[2],o.half[0],o.half[1],o.half[2]);s<a&&(a=s)}for(let t=0;t<e.tunnels.length;t++){let o=e.tunnels[t],s=gl(n-o.pos[0],r-o.pos[1],i-o.pos[2],o.axis,o.radius,o.halfLen);s<a&&(a=s)}let o=e.anomaly;if(o&&o.type!==`none`){if(o.type===`five_corner`){if(o.closingTunnel){let e=o.closingTunnel,t=gl(n-e.pos[0],r-e.pos[1],i-e.pos[2],e.axis,e.radius,e.halfLen);t<a&&(a=t)}if(o.bay5Room){let e=o.bay5Room,t=hl(n-e.pos[0],r-e.pos[1],i-e.pos[2],e.half[0],e.half[1],e.half[2]);t<a&&(a=t)}if(o.bay5Tunnel){let e=o.bay5Tunnel,t=gl(n-e.pos[0],r-e.pos[1],i-e.pos[2],e.axis,e.radius,e.halfLen);t<a&&(a=t)}}else if(o.type===`monolith_portal`&&o.vaultPos&&o.vaultHalf){let e=hl(n-o.vaultPos[0],r-o.vaultPos[1],i-o.vaultPos[2],o.vaultHalf[0],o.vaultHalf[1],o.vaultHalf[2]);e<a&&(a=e)}else if(o.type===`klein_corridor`&&o.corridorPos){let e=gl(n-o.corridorPos[0],r-o.corridorPos[1],i-o.corridorPos[2],`z`,o.corridorRadius||6.2,(o.corridorHalfLen||48)+14);e<a&&(a=e)}}return-a}var vl=`cc_a51_controls_v1`,yl=Object.freeze([`first_person`,`third_person_chase`,`third_person_wide`,`third_person_orbit`]),bl=Object.freeze({first_person:`1ST PERSON COCKPIT`,third_person_chase:`3RD PERSON CHASE`,third_person_wide:`3RD PERSON WIDE`,third_person_orbit:`3RD PERSON ORBIT`}),xl=Object.freeze({lookMode:`tethered`,invertY:!1,sensitivity:1,autoLevel:!1,medium:0,cameraMode:`first_person`,chaseDist:7.2,chaseHeight:1.85,camStiffness:11.5,camFov:74,camRollLock:!1,speedFovKick:!0});function Sl(e){if(e==null||e===``)return 1;let t=Number(e);return Number.isFinite(t)?Math.max(.4,Math.min(2,Math.round(t*20)/20)):1}function Cl(e){if(e==null||e===``)return xl.chaseDist;let t=Number(e);return Number.isFinite(t)?Math.max(4,Math.min(14,Math.round(t*100)/100)):xl.chaseDist}function wl(e){if(e==null||e===``)return xl.chaseHeight;let t=Number(e);return Number.isFinite(t)?Math.max(.6,Math.min(4.5,Math.round(t*100)/100)):xl.chaseHeight}function Tl(e){if(e==null||e===``)return xl.camStiffness;let t=Number(e);return Number.isFinite(t)?Math.max(4,Math.min(22,Math.round(t*100)/100)):xl.camStiffness}function El(e){if(e==null||e===``)return xl.camFov;let t=Number(e);return Number.isFinite(t)?Math.max(60,Math.min(100,Math.round(t))):xl.camFov}function Dl(e){let t=yl.indexOf(e);return t<0?yl[0]:yl[(t+1)%yl.length]}function Ol(e){let t=e&&typeof e==`object`?e:{};return{lookMode:t.lookMode===`locked`?`locked`:`tethered`,invertY:!!t.invertY,sensitivity:Sl(t.sensitivity??xl.sensitivity),autoLevel:!!t.autoLevel,medium:Number.isInteger(t.medium)&&t.medium>=0&&t.medium<=4?t.medium:0,cameraMode:yl.includes(t.cameraMode)?t.cameraMode:xl.cameraMode,chaseDist:Cl(t.chaseDist??xl.chaseDist),chaseHeight:wl(t.chaseHeight??xl.chaseHeight),camStiffness:Tl(t.camStiffness??xl.camStiffness),camFov:El(t.camFov??xl.camFov),camRollLock:t.camRollLock===void 0?xl.camRollLock:!!t.camRollLock,speedFovKick:t.speedFovKick===void 0?xl.speedFovKick:!!t.speedFovKick}}function kl(e=typeof localStorage<`u`?localStorage:null){try{if(!e||typeof e.getItem!=`function`)return{...xl};let t=e.getItem(vl);return t?Ol(JSON.parse(t)):{...xl}}catch{return{...xl}}}function Al(e,t=typeof localStorage<`u`?localStorage:null){let n=Ol(e);try{t&&typeof t.setItem==`function`&&t.setItem(vl,JSON.stringify(n))}catch{}return n}function jl(e,t,{invertY:n=!1,sensitivity:r=1,deadzone:i=.085,maxRadius:a=.88}={}){let o=Math.hypot(e,t);if(o<=i)return{yawRate:0,pitchRate:0,deflected:!1,clampedX:e,clampedY:t,mag:0};let s=Math.min(o,a),c=e/o,l=t/o,u=Math.max(0,Math.min(1,(s-i)/Math.max(.01,a-i))),d=u*(.42+.58*u)*Sl(r),f=n?1:-1;return{yawRate:-c*d*1.15,pitchRate:l*f*d*1.05,deflected:!0,clampedX:c*s,clampedY:l*s,mag:u}}function Ml(e,t,{invertY:n=!1,sensitivity:r=1,baseScale:i=.0024}={}){let a=Sl(r)*i,o=n?1:-1;return{dPitch:t*o*a,dYaw:-e*a,walkYawDelta:e*a,walkPitchDelta:t*o*a}}function Nl(e,t,n=.15){let r=Number.isFinite(e)?e:0,i=Number.isFinite(t)?t:0,a=Math.hypot(r,i);if(a<=n)return{x:0,y:0,mag:0};let o=Math.min(1,(a-n)/(1-n)),s=o*(.45+.55*o);return{x:r/a*s,y:i/a*s,mag:o}}function Pl(e,t,n=.25){if(!e||!e.buttons||!e.buttons[t])return!1;let r=e.buttons[t];return!!(r.pressed||typeof r.value==`number`&&r.value>n)}function Fl(e,{invertY:t=!1,sensitivity:n=1}={}){let r=null;if(e)for(let t=0;t<e.length;t++){let n=e[t];if(n&&n.connected){r=n;break}}if(!r)return{connected:!1,id:``,thrust:0,strafe:0,vert:0,yaw:0,pitch:0,roll:0,firePrimary:!1,fireOrb:!1,flare:!1,cycleMedium:!1,toggleAutoLevel:!1,toggleInvertY:!1,toggleOptions:!1,confirm:!1};let i=r.axes||[],a=Nl(i[0]||0,i[1]||0,.15),o=Nl(i[2]||0,i[3]||0,.14),s=Sl(n),c=t?1:-1,l=Pl(r,0),u=Pl(r,1),d=Pl(r,2),f=Pl(r,3),p=Pl(r,4),m=Pl(r,5),h=Pl(r,6,.22),g=Pl(r,7,.22),_=Pl(r,9),v=Pl(r,12),y=Pl(r,13);return{connected:!0,id:String(r.id||`GAMEPAD`).slice(0,32),thrust:-a.y,strafe:a.x,vert:!!l-+!!u,yaw:-o.x*1.15*s,pitch:o.y*c*1.08*s,roll:!!p-+!!m,firePrimary:g,fireOrb:h,flare:f,cycleMedium:d,toggleAutoLevel:v,toggleInvertY:y,toggleOptions:_,confirm:l}}var Il=Object.freeze({FIRST_PERSON:`first_person`,CHASE:`third_person_chase`,WIDE:`third_person_wide`,ORBIT:`third_person_orbit`}),Ll=Object.freeze({[Il.FIRST_PERSON]:Object.freeze({distScale:0,heightScale:0,lookAheadDist:16,lookAheadUp:0,fovOffset:0,velLagScale:0,stiffnessScale:1}),[Il.CHASE]:Object.freeze({distScale:1,heightScale:1,lookAheadDist:14,lookAheadUp:.35,fovOffset:0,velLagScale:.055,stiffnessScale:1}),[Il.WIDE]:Object.freeze({distScale:1.38,heightScale:1.22,lookAheadDist:16.5,lookAheadUp:.45,fovOffset:4,velLagScale:.07,stiffnessScale:.88}),[Il.ORBIT]:Object.freeze({distScale:1.15,heightScale:.35,lookAheadDist:0,lookAheadUp:0,fovOffset:0,velLagScale:0,stiffnessScale:1,idleYawSpeed:.32,minDist:3.5,maxDist:18,minPitch:-1.15,maxPitch:1.15})});function Rl(e,t,n){return e<t?t:e>n?n:e}function zl(e,t,n){return[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n]}function Bl(e,t){return!Array.isArray(e)||e.length<3?[t[0],t[1],t[2]]:[Number.isFinite(e[0])?e[0]:t[0],Number.isFinite(e[1])?e[1]:t[1],Number.isFinite(e[2])?e[2]:t[2]]}function Vl(e,t){let n=Bl(e,t),r=Math.hypot(n[0],n[1],n[2]);return r<1e-6?[t[0],t[1],t[2]]:[n[0]/r,n[1]/r,n[2]/r]}function Hl(e){let t=Vl(e?.fwd,[0,0,-1]),n=Vl(e?.up,[0,1,0]),r=Q.cross(t,n);if(Q.len(r)<1e-5){let e=Math.abs(t[1])<.9?[0,1,0]:[1,0,0];r=Q.cross(t,e)}r=Q.norm(r);let i=Q.norm(Q.cross(r,t));return{fwd:t,right:r,up:i}}function Ul(e,t,n=[0,1,0]){let r=Vl(e,[0,0,-1]),i=Q.cross(r,t);if(Q.len(i)<1e-5&&(i=Q.cross(r,n)),Q.len(i)<1e-5){let e=Math.abs(r[1])<.9?[0,1,0]:[1,0,0];i=Q.cross(r,e)}i=Q.norm(i);let a=Q.norm(Q.cross(i,r));return{fwd:r,right:i,up:a}}function Wl(e,t){let n=Q.len(e);if(n<=t||n<1e-6)return[e[0],e[1],e[2]];let r=t/n;return[e[0]*r,e[1]*r,e[2]*r]}function Gl(e=[0,0,0],t=null){let n=Bl(e,[0,0,0]),r=Hl(t);return{pos:n,lookAt:Q.add(n,Q.scale(r.fwd,14)),up:[...r.up],right:[...r.right],fwd:[...r.fwd],currentDist:xl.chaseDist,currentFov:xl.camFov,orbitYaw:0,orbitPitch:.22,orbitZoomOffset:0,velLag:[0,0,0],initialized:!1,_wallLimit:1/0}}function Kl(e,t,n,r=.85,i=20){let a=Bl(e,[0,0,0]),o=Bl(t,a);if(typeof n!=`function`)return{pos:o,clampedFrac:1,hitWall:!1};let s=Q.sub(o,a);if(Q.len(s)<1e-5)return{pos:o,clampedFrac:1,hitWall:!1};let c=Math.max(4,Math.floor(Number.isFinite(i)?i:20)),l=Number.isFinite(r)?Math.max(.05,r):.85,u=e=>[a[0]+s[0]*e,a[1]+s[1]*e,a[2]+s[2]*e],d=0;for(let e=1;e<=c;e++){let t=e/c,r=n(u(t));if(!Number.isFinite(r)||r<l){let e=d,r=t;for(let t=0;t<4;t++){let t=.5*(e+r),i=n(u(t));Number.isFinite(i)&&i>=l?e=t:r=t}return{pos:u(e),clampedFrac:e,hitWall:!0}}d=t}return{pos:o,clampedFrac:1,hitWall:!1}}function ql(e,t,n){let r=Q.dot(t.up,e),i=Q.sub(t.up,Q.scale(e,r)),a=Q.len(i)>1e-5?Q.norm(i):Ul(e,t.up).up;if(!n)return a;let o=Rl((Math.max(Math.abs(e[1]),Math.abs(t.fwd[1]))-.72)/(.92-.72),0,1),s=1-o*o*(3-2*o);if(s<=1e-4)return a;let c=[-e[0]*e[1],1-e[1]*e[1],-e[2]*e[1]],l=Q.len(c);if(l<1e-4)return a;let u=Q.scale(c,1/l);if(s>=.999)return u;let d=[a[0]*(1-s)+u[0]*s,a[1]*(1-s)+u[1]*s,a[2]*(1-s)+u[2]*s];return Q.len(d)<1e-4?a:Q.norm(d)}function Jl(e,t,n,r,i,a,o){if((typeof e._wallLimit!=`number`||Number.isNaN(e._wallLimit))&&(e._wallLimit=1/0),!i)return e._wallLimit=t?n:1/0,Math.min(n,e._wallLimit);if(t){if(n<e._wallLimit)e._wallLimit=n;else{let t=Math.max(4.5,Math.min(a*.72,9)),r=1-Math.exp(-t*o);e._wallLimit+=(n-e._wallLimit)*r}}else if(Number.isFinite(e._wallLimit)){let t=Math.max(n,r),i=Math.max(4.5,Math.min(a*.72,9)),s=1-Math.exp(-i*o);e._wallLimit+=(t-e._wallLimit)*s,Math.abs(t-e._wallLimit)<.02&&(e._wallLimit=1/0)}return Math.min(n,e._wallLimit)}function Yl({camState:e,shipPos:t,shipVel:n=[0,0,0],shipBasis:r,prefs:i=xl,dt:a=.016,sdfFn:o=null,orbitDelta:s=null}={}){let c=e||Gl(t,r),l=Bl(t,[0,0,0]),u=Bl(n,[0,0,0]),d=Hl(r),f=Ol(i),p=Number.isFinite(a)?Rl(a,0,.1):.016,m=f.cameraMode,h=Ll[m]||Ll[Il.CHASE],g=El(f.camFov),_=Rl(Math.max(0,Q.dot(u,d.fwd))/18,0,1),v=f.speedFovKick?8.5*_**1.2:0,y=g+h.fovOffset+v,b=c.initialized?1-Math.exp(-8*p):1;if(c.currentFov=c.initialized?c.currentFov+(y-c.currentFov)*b:y,m===Il.FIRST_PERSON){let e=Q.add(l,Q.scale(d.fwd,h.lookAheadDist));return c.pos=[...l],c.lookAt=[...e],c.fwd=[...d.fwd],c.right=[...d.right],c.up=[...d.up],c.currentDist=0,c.velLag=[0,0,0],c._wallLimit=1/0,c.initialized=!0,{pos:[...l],lookAt:[...e],up:[...d.up],right:[...d.right],fwd:[...d.fwd],fov:c.currentFov,wallPullFrac:1,isThirdPerson:!1}}let x=Cl(f.chaseDist),S=wl(f.chaseHeight),C=Tl(f.camStiffness)*h.stiffnessScale,w=!!c.initialized,T=.9;if(m===Il.ORBIT){let e=s&&Number.isFinite(s.dYaw)?s.dYaw:0,t=s&&Number.isFinite(s.dPitch)?s.dPitch:0,n=s&&Number.isFinite(s.dZoom)?s.dZoom:0;Math.abs(e)>1e-6?c.orbitYaw+=e:c.orbitYaw+=h.idleYawSpeed*p,c.orbitPitch=Rl(c.orbitPitch+t,h.minPitch,h.maxPitch),Number.isFinite(c.orbitZoomOffset)||(c.orbitZoomOffset=0);let r=Rl(x*h.distScale+c.orbitZoomOffset+n,h.minDist,h.maxDist);c.orbitZoomOffset=r-x*h.distScale;let i=Math.cos(c.orbitPitch),a=Math.sin(c.orbitPitch),u=Math.sin(c.orbitYaw),f=Math.cos(c.orbitYaw),m=[l[0]+u*i*r,l[1]+a*r,l[2]+f*i*r],g=w?1-Math.exp(-C*p):1,_=w?zl(c.pos,m,g):m,v=Q.sub(_,l),y=Q.len(v),b=y>1e-5?Q.scale(v,1/y):[u*i,a,f*i],S=Kl(l,_,o,T,20),E=y*S.clampedFrac,D=Jl(c,S.hitWall,E,r,w,C,p),O=y>1e-5?Q.add(l,Q.scale(b,D)):[...l];if(typeof o==`function`&&D>1e-4){let e=o(O);(!Number.isFinite(e)||e<T)&&(O=Kl(l,O,o,T,8).pos,D=Q.len(Q.sub(O,l)),c._wallLimit=Math.min(c._wallLimit,D))}let k=[...l],A=Q.sub(k,O),j=Ul(Q.len(A)>1e-5?Q.norm(A):[...d.fwd],[0,1,0],d.up),M=y>1e-5?Rl(D/y,0,1):1;return c.pos=[...O],c.lookAt=[...k],c.fwd=[...j.fwd],c.right=[...j.right],c.up=[...j.up],c.currentDist=D,c.velLag=[0,0,0],c.initialized=!0,{pos:[...O],lookAt:[...k],up:[...j.up],right:[...j.right],fwd:[...j.fwd],fov:c.currentFov,wallPullFrac:M,isThirdPerson:!0}}let E=x*h.distScale,D=S*h.heightScale,O=E*.24,k=Wl(Q.scale(u,h.velLagScale),O),A=Math.max(3.5,Math.min(C*.55,7.5)),j=w?1-Math.exp(-A*p):1;c.velLag=w?zl(Bl(c.velLag,[0,0,0]),k,j):k;let M=[l[0]-d.fwd[0]*E+d.up[0]*D-c.velLag[0],l[1]-d.fwd[1]*E+d.up[1]*D-c.velLag[1],l[2]-d.fwd[2]*E+d.up[2]*D-c.velLag[2]],N=Q.len(Q.sub(M,l)),P=w?1-Math.exp(-C*p):1,F=w?zl(c.pos,M,P):M,I=Q.sub(F,l),L=Q.len(I),R=L>1e-5?Q.scale(I,1/L):Q.scale(d.fwd,-1),ee=Kl(l,F,o,T,20),te=L*ee.clampedFrac,z=Jl(c,ee.hitWall,te,N,w,C,p),ne=L>1e-5?Q.add(l,Q.scale(R,z)):[...l];if(typeof o==`function`&&z>1e-4){let e=o(ne);(!Number.isFinite(e)||e<T)&&(ne=Kl(l,ne,o,T,8).pos,z=Q.len(Q.sub(ne,l)),c._wallLimit=Math.min(c._wallLimit,z))}let re=[l[0]+d.fwd[0]*h.lookAheadDist+d.up[0]*h.lookAheadUp,l[1]+d.fwd[1]*h.lookAheadDist+d.up[1]*h.lookAheadUp,l[2]+d.fwd[2]*h.lookAheadDist+d.up[2]*h.lookAheadUp],B=Q.sub(re,ne),V=Q.len(B)>1e-5?Q.norm(B):[...d.fwd],ie=ql(V,d,f.camRollLock),ae;if(!w)ae=ie;else{let e=Vl(c.up,ie);Q.dot(e,ie)<-.98&&(e=Vl(Q.add(e,Q.scale(d.right,.2)),ie));let t=1-Math.exp(-C*p);ae=Vl(zl(e,ie,t),ie)}let oe=Ul(V,ae,d.up),se=L>1e-5?Rl(z/L,0,1):1;return c.pos=[...ne],c.lookAt=[...re],c.fwd=[...oe.fwd],c.right=[...oe.right],c.up=[...oe.up],c.currentDist=z,c.initialized=!0,{pos:[...ne],lookAt:[...re],up:[...oe.up],right:[...oe.right],fwd:[...oe.fwd],fov:c.currentFov,wallPullFrac:se,isThirdPerson:!0}}function Xl(e,t,n,r){if(!e)return e;let i=Number.isFinite(t)?t:0,a=Number.isFinite(n)?n:0,o=Number.isFinite(r)?r:0;return Array.isArray(e.pos)&&(e.pos=[e.pos[0]+i,e.pos[1]+a,e.pos[2]+o]),Array.isArray(e.lookAt)&&(e.lookAt=[e.lookAt[0]+i,e.lookAt[1]+a,e.lookAt[2]+o]),e}function Zl(e,t,n,r,i=!1){if(!e)return e;let a=Number.isFinite(r)?r:Array.isArray(t)&&Array.isArray(n)?n[2]-t[2]:0,o=Array.isArray(t)&&Array.isArray(n)?n[0]-t[0]:0,s=Array.isArray(t)&&Array.isArray(n)?n[1]-t[1]:0;return Array.isArray(e.pos)&&(e.pos=[e.pos[0]+o,e.pos[1]+s,e.pos[2]+a]),Array.isArray(e.lookAt)&&(e.lookAt=[e.lookAt[0]+o,e.lookAt[1]+s,e.lookAt[2]+a]),e}function Ql({shipPos:e,shipBasis:t,maxDist:n=90,sdfFn:r=null,targets:i=[]}={}){let a=Bl(e,[0,0,0]),o=Vl(t?.fwd,[0,0,-1]),s=Math.max(1,Number.isFinite(n)?n:90),c=!1,l=s;if(typeof r==`function`){let e=.35,t=0,n=Math.min(.5,s);for(let i=0;i<96;i++){let i=r(Q.add(a,Q.scale(o,n)));if(!Number.isFinite(i))break;if(i<=e){let i=t,s=n;for(let t=0;t<4;t++){let t=.5*(i+s),n=r(Q.add(a,Q.scale(o,t)));Number.isFinite(n)&&n>e?i=t:s=t}l=s,c=!0;break}if(n>=s)break;t=n;let u=Math.max(.25,Math.min((i-e)*.75,2.2));n=Math.min(s,n+u)}}let u=c?l:s,d=null,f=1/0,p=1/0;if(Array.isArray(i))for(let e=0;e<i.length;e++){let t=i[e];if(!t||t.alive===!1||t.active===!1)continue;let n=t.pos||t.center;if(!Array.isArray(n)||n.length<3||!Number.isFinite(n[0])||!Number.isFinite(n[1])||!Number.isFinite(n[2]))continue;let r=[n[0],n[1],n[2]],s=Q.sub(r,a),c=Q.dot(s,o);if(c<=.5||c>u+4)continue;let l=(Number.isFinite(t.radius)?Math.max(.25,t.radius):1.8)+Math.min(1.6,.45+c*.015),m=Q.dot(s,s),h=Math.max(0,m-c*c);if(h>l*l)continue;let g=Math.sqrt(Math.max(0,l*l-h)),_=Math.max(.5,c-g);_<=u&&_<f&&(f=_,p=Math.sqrt(m),d=[r[0],r[1],r[2]])}return d?{point:d,dist:p,hitKind:`target`}:c?{point:Q.add(a,Q.scale(o,l)),dist:l,hitKind:`wall`}:{point:Q.add(a,Q.scale(o,s)),dist:s,hitKind:`horizon`}}var $l=Object.freeze({hullMetallic:.86,hullRoughness:.28,hullWear:.32,cupolaOpacity:.72,ampGlow:1,bankSpring:1}),eu=Object.freeze({cheyenne:{keyDir:[.35,.9,.28],keyCol:[1.35,1.42,1.52],fillDir:[-.65,.42,-.62],fillCol:[.46,.62,.82],bounceCol:[.3,.38,.48],envTop:[.76,.84,.96],envHorizon:[.22,.28,.36],envBottom:[.14,.17,.21],accentCol:[.26,.88,1]},volcanic:{keyDir:[.25,.86,.44],keyCol:[.95,.78,.64],fillDir:[-.6,-.35,-.7],fillCol:[1.25,.42,.16],bounceCol:[1.15,.36,.12],envTop:[.34,.36,.44],envHorizon:[.42,.2,.14],envBottom:[.85,.26,.08],accentCol:[.34,.86,1]},ossuary:{keyDir:[.45,.82,.35],keyCol:[1.38,1.02,.62],fillDir:[-.72,.25,-.64],fillCol:[.68,.48,.32],bounceCol:[.58,.36,.2],envTop:[.66,.54,.38],envHorizon:[.34,.24,.18],envBottom:[.26,.16,.12],accentCol:[.38,.92,.86]},livingCore:{keyDir:[.3,.88,.36],keyCol:[1.28,.56,.88],fillDir:[-.68,.22,-.7],fillCol:[.26,.94,.78],bounceCol:[.82,.22,.54],envTop:[.52,.24,.58],envHorizon:[.28,.14,.32],envBottom:[.46,.14,.36],accentCol:[.2,.98,.78]}}),tu=`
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
`,nu=`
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
`,ru=`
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
`,iu=`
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
`,au=`
varying vec3 vLocalPos;
varying vec2 vUv;
void main() {
  vLocalPos = position;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,ou=`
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
`,su=`
varying vec3 vLocalPos;
varying vec2 vUv;
void main() {
  vLocalPos = position;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,cu=`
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
`,lu=`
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
`,uu=`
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
`,du=`
varying vec2 vUv;
varying vec3 vLocalPos;
void main() {
  vUv = uv;
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,fu=`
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
`,pu=`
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
`,mu=`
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
`;function hu(){let e=new wi([new G(1.482,.016),new G(1.524,.017),new G(1.55,.025),new G(1.546,.043),new G(1.512,.064),new G(1.43,.09),new G(1.31,.122),new G(1.17,.16),new G(1.03,.2),new G(.972,.222),new G(.95,.244),new G(.895,.286),new G(.844,.324),new G(.816,.346),new G(.774,.344),new G(.754,.312)],96);return e.computeVertexNormals(),e}function gu(){let e=new wi([new G(0,-.314),new G(.32,-.31),new G(.46,-.296),new G(.68,-.274),new G(.88,-.248),new G(1.06,-.204),new G(1.24,-.148),new G(1.395,-.092),new G(1.508,-.056),new G(1.546,-.039),new G(1.55,-.024),new G(1.522,-.017),new G(1.482,-.016)],96);return e.computeVertexNormals(),e}function _u(){let e=new wi([new G(1.484,-.019),new G(1.504,-.015),new G(1.514,0),new G(1.504,.015),new G(1.484,.019)],96);return e.computeVertexNormals(),e}function vu(){let e=[];for(let t=0;t<=26;t++){let n=t/26*Math.PI*.5,r=t===26?0:.778*Math.cos(n)**.93,i=.334+.386*Math.sin(n)**.88;e.push(new G(r,i))}let t=new wi(e,72);return t.computeVertexNormals(),t}function yu(){let e=new wi([new G(.848,.32),new G(.824,.344),new G(.79,.354)],96);return e.computeVertexNormals(),e}function bu(){let e=new wi([new G(0,-.44),new G(.66,-.37),new G(1.26,-.22),new G(1.615,-.025),new G(1.615,.03),new G(1.35,.165),new G(.98,.32),new G(.76,.52),new G(.42,.7),new G(0,.765)],64);return e.computeVertexNormals(),e}function xu(){let e=new wi([new G(.118,-.236),new G(.156,-.264),new G(.184,-.26),new G(.19,-.232),new G(.166,-.185),new G(.15,-.145),new G(.162,-.125),new G(.132,-.095),new G(.112,-.045),new G(.098,.02),new G(0,.032)],32);return e.computeVertexNormals(),e}function Su(e,t,n){let r=[];for(let n=0;n<=22;n++){let i=n/22,a=(i-.5)*e,o=Math.sin(i*Math.PI)*Math.PI*.41,s=.778*t*Math.cos(o)**.93,c=.332+.386*t*Math.sin(o)**.88;r.push(new K(Math.sin(a)*s,c,-Math.cos(a)*s))}return new Ai(new ai(r),24,n,8,!1)}function Cu(e,t=!1){e.transparent=!0,e.depthWrite=!1,e.blending=5,e.blendEquation=100,e.blendSrc=204,e.blendDst=t?201:205,e.blendEquationAlpha=100,e.blendSrcAlpha=200,e.blendDstAlpha=201}function wu(e,t){return e?Array.isArray(e)||ArrayBuffer.isView(e)?t.set(e[0]||0,e[1]||0,e[2]||0):t.set(e.x||0,e.y||0,e.z||0):t}function Tu(e={}){let t={...$l,...e.style||{}},n=eu[e.environment||`cheyenne`]||eu.cheyenne,r={geos:[],mats:[]},i=e=>(r.geos.push(e),e),a=e=>(r.mats.push(e),e),o={uTime:{value:0},uMetallic:{value:t.hullMetallic},uRoughness:{value:t.hullRoughness},uWear:{value:t.hullWear},uCupolaOpacity:{value:t.cupolaOpacity},uAmpGlow:{value:t.ampGlow},uBoost:{value:0},uSpeed:{value:0},uDamageHeat:{value:0},uKeyLightDir:{value:new K(...n.keyDir).normalize()},uKeyLightCol:{value:new K(...n.keyCol)},uFillLightDir:{value:new K(...n.fillDir).normalize()},uFillLightCol:{value:new K(...n.fillCol)},uBounceCol:{value:new K(...n.bounceCol)},uEnvTopCol:{value:new K(...n.envTop)},uEnvHorizonCol:{value:new K(...n.envHorizon)},uEnvBottomCol:{value:new K(...n.envBottom)},uAccentCol:{value:new K(...n.accentCol)},uShieldHitDir:{value:new K(0,.25,-1).normalize()},uShieldHitTime:{value:-1},uShieldHitStrength:{value:0}};function s(e,t){let n=new J(t);return a(new zi({vertexShader:tu,fragmentShader:nu,side:0,uniforms:{...o,uMaterialKind:{value:e},uBaseTint:{value:new K(n.r,n.g,n.b)}}}))}let c=s(0,7305090),l=s(1,2501942),u=s(1,4937059),d=s(2,0xa86f46),f=a(new zi({vertexShader:ru,fragmentShader:iu,side:0,uniforms:{...o}}));Cu(f,!1);let p=a(new zi({vertexShader:au,fragmentShader:ou,side:0,uniforms:{...o}})),m=a(new zi({vertexShader:su,fragmentShader:cu,side:0,uniforms:{...o}})),h=a(new zi({vertexShader:pu,fragmentShader:mu,side:0,uniforms:{...o}}));Cu(h,!0);let g=a(new zi({vertexShader:lu,fragmentShader:uu,side:0,uniforms:{uTime:o.uTime,uThrottle:{value:.35},uAmpGlow:o.uAmpGlow,uAccentCol:o.uAccentCol}})),_=new At;_.name=`S4_SportModel_Root`;let v=new At;v.name=`S4_SportModel_HullGroup`,_.add(v);let y=new Y(i(hu()),c);y.name=`S4_UpperHull`,v.add(y);let b=new Y(i(gu()),c);b.name=`S4_LowerHull`,v.add(b);let x=new Y(i(_u()),m);x.name=`S4_EquatorialPlasmaRim`,v.add(x);let S=i(new X(.055,.044,.068));for(let e=0;e<12;e++){let t=e/12*Math.PI*2+Math.PI/12,n=new Y(S,l);n.position.set(Math.sin(t)*1.505,0,-Math.cos(t)*1.505),n.rotation.y=-t,v.add(n)}let C=new Y(i(new X(.22,.036,.13)),l);C.position.set(0,.088,-1.405),C.rotation.x=-.25,v.add(C);let w=new Y(i(new X(.14,.015,.045)),g);w.position.set(0,.078,-1.462),w.rotation.x=-.25,v.add(w);let T=[Math.PI,Math.PI/3,-Math.PI/3],E=i(new X(.165,.034,.38)),D=i(new X(.095,.016,.31)),O=i(new X(.128,.012,.022));for(let e=0;e<3;e++){let t=T[e],n=new At;n.position.set(Math.sin(t)*1.155,.156,-Math.cos(t)*1.155),n.rotation.y=-t,n.rotation.x=-.262;let r=new Y(E,l);n.add(r);let i=new Y(D,g);i.position.y=.013,n.add(i);for(let e=-2;e<=2;e++){let t=new Y(O,u);t.position.set(0,.022,e*.058),n.add(t)}v.add(n)}let k=new Y(i(yu()),p);k.name=`S4_AlienGlyphCollar`,v.add(k);let A=new At;A.name=`S4_CupolaInterior`,v.add(A);let j=new Y(i(new qr(.752,.72,.04,48)),l);j.position.y=.312,A.add(j);for(let e of[{yaw:0,span:1.48,inset:.87},{yaw:2.02,span:1.12,inset:.86},{yaw:-2.02,span:1.12,inset:.86}]){let t=new At;t.rotation.y=e.yaw;let n=new Y(i(Su(e.span,e.inset,.022)),l),r=new Y(i(Su(e.span*.96,e.inset-.035,.008)),g);t.add(n,r),A.add(t)}let M=new Y(i(new qr(.16,.22,.1,24)),u);M.position.y=.375,A.add(M);let N=new Y(i(new Ti(.095,1)),g);N.position.y=.485,A.add(N);let P=new Y(i(new ki(.145,.014,10,32)),d);P.position.y=.485,P.rotation.x=Math.PI*.42,A.add(P);let F=new Y(i(vu()),f);F.name=`S4_CupolaDome`,F.renderOrder=4,v.add(F);let I=new Y(i(new qr(.36,.39,.036,36)),l);I.position.y=-.312,v.add(I);let L=new Y(i(new ki(.24,.016,10,36)),d);L.position.y=-.326,L.rotation.x=Math.PI*.5,v.add(L);let R=new At,ee=new Y(i(new qr(.14,.24,.18,16)),l);ee.scale.set(.85,1,1.85),ee.position.set(0,-.255,-1.04),R.add(ee);let te=new Y(i(new qr(.125,.165,.14,18)),u);te.position.set(0,-.37,-1.14),R.add(te);let z=new Y(i(new ki(.145,.018,10,24)),d);z.rotation.x=Math.PI*.5,z.position.set(0,-.405,-1.14),R.add(z);let ne=new Y(i(new qr(.022,.028,.3,10)),u);ne.position.set(-.145,-.295,-1.06),ne.rotation.set(.45,0,-.32);let re=ne.clone();re.position.x=.145,re.rotation.z=.32,R.add(ne,re),v.add(R);let B=new At;B.name=`S4_ChinWeaponMount`,B.position.set(0,-.44,-1.18),typeof e.chinWeaponScale==`number`&&B.scale.setScalar(e.chinWeaponScale),v.add(B);let V=[{x:0,y:-.262,z:.72,yaw:0},{x:-.6235,y:-.262,z:-.36,yaw:2*Math.PI/3},{x:.6235,y:-.262,z:-.36,yaw:-(2*Math.PI)/3}],ie=i(new qr(.245,.268,.068,32,1,!0)),ae=i(new ki(.242,.022,10,32)),oe=i(new qr(.23,.23,.04,24)),se=i(new ki(.198,.018,10,28)),ce=i(new qr(.02,.02,.46,10)),le=i(xu()),ue=i(new ki(.162,.014,10,28)),de=i(new ki(.128,.018,12,28)),fe=i(new Oi(.088,20,14)),H=i(new Ei(.56,.56)),pe=i(new qr(.145,.275,.34,24,1,!0)),me=[];for(let e=0;e<3;e++){let t=V[e],n=new At;n.name=`S4_GravityAmp_${e}`,n.position.set(t.x,t.y,t.z),v.add(n);let r=new Y(ie,l);r.position.y=-.01;let i=new Y(ae,u);i.rotation.x=Math.PI*.5,i.position.y=-.042;let s=new Y(oe,l);s.position.y=.02,n.add(r,i,s);let f=new At;f.position.y=-.025,n.add(f);let p=new Y(se,u);p.rotation.x=Math.PI*.5,p.position.y=-.04;let m=new Y(ce,d);m.rotation.z=Math.PI*.5,m.position.y=-.04,f.add(p,m);let h=new At;f.add(h);let g=new Y(le,c);h.add(g);let _=new Y(ue,d);_.rotation.x=Math.PI*.5,_.position.y=-.132;let y=new Y(ue,l);y.rotation.x=Math.PI*.5,y.scale.set(1.06,1.06,1),y.position.y=-.205,h.add(_,y);let b=a(new zi({vertexShader:lu,fragmentShader:uu,side:0,uniforms:{uTime:o.uTime,uThrottle:{value:.25},uAmpGlow:o.uAmpGlow,uAccentCol:o.uAccentCol}})),x=new Y(de,b);x.rotation.x=Math.PI*.5,x.position.y=-.252;let S=new Y(fe,b);S.scale.set(1,.52,1),S.position.y=-.218,h.add(x,S);let C=a(new zi({vertexShader:du,fragmentShader:fu,side:2,uniforms:{uTime:o.uTime,uThrottle:{value:.25},uAmpGlow:o.uAmpGlow,uIsCone:{value:0}}}));Cu(C,!0);let w=a(new zi({vertexShader:du,fragmentShader:fu,side:2,uniforms:{uTime:o.uTime,uThrottle:{value:.25},uAmpGlow:o.uAmpGlow,uIsCone:{value:1}}}));Cu(w,!0);let T=new Y(H,C);T.rotation.x=Math.PI*.5,T.position.y=-.288,T.renderOrder=6,h.add(T);let E=new Y(pe,w);E.position.y=-.43,E.renderOrder=5,h.add(E),me.push({index:e,mountPos:new K(t.x,t.y,t.z),socketGroup:n,outerGimbal:f,innerGimbal:h,hornMesh:g,coreMat:b,plumeMat:C,plumeConeMat:w,plumeDisc:T,plumeCone:E,pitch:0,roll:0,throttle:.25})}let U=new Y(i(bu()),h);U.name=`S4_ShieldEnergyShell`,U.visible=!1,U.renderOrder=8,v.add(U);let he={roll:0,rollVel:0,pitch:0,pitchVel:0,bobY:0,bobYVel:0,surgeZ:0,surgeZVel:0},ge=new nt,_e=new K,ve=new K,ye=new K,be=new K;function xe(e={}){return!e||typeof e!=`object`||(Number.isFinite(e.hullMetallic)&&(t.hullMetallic=Math.max(0,Math.min(1,e.hullMetallic))),Number.isFinite(e.hullRoughness)&&(t.hullRoughness=Math.max(.05,Math.min(.95,e.hullRoughness))),Number.isFinite(e.hullWear)&&(t.hullWear=Math.max(0,Math.min(1,e.hullWear))),Number.isFinite(e.cupolaOpacity)&&(t.cupolaOpacity=Math.max(.05,Math.min(1,e.cupolaOpacity))),Number.isFinite(e.ampGlow)&&(t.ampGlow=Math.max(0,Math.min(2.5,e.ampGlow))),Number.isFinite(e.bankSpring)&&(t.bankSpring=Math.max(0,Math.min(2.5,e.bankSpring))),o.uMetallic.value=t.hullMetallic,o.uRoughness.value=t.hullRoughness,o.uWear.value=t.hullWear,o.uCupolaOpacity.value=t.cupolaOpacity,o.uAmpGlow.value=t.ampGlow),{...t}}function Se(e){let t=typeof e==`string`?eu[e]||eu.cheyenne:e;t&&(t.keyDir&&wu(t.keyDir,o.uKeyLightDir.value).normalize(),t.keyCol&&wu(t.keyCol,o.uKeyLightCol.value),t.fillDir&&wu(t.fillDir,o.uFillLightDir.value).normalize(),t.fillCol&&wu(t.fillCol,o.uFillLightCol.value),t.bounceCol&&wu(t.bounceCol,o.uBounceCol.value),t.envTop&&wu(t.envTop,o.uEnvTopCol.value),t.envHorizon&&wu(t.envHorizon,o.uEnvHorizonCol.value),t.envBottom&&wu(t.envBottom,o.uEnvBottomCol.value),t.accentCol&&wu(t.accentCol,o.uAccentCol.value))}function Ce(e=[0,.25,-1],t=1){wu(e,be),be.lengthSq()<1e-6&&be.set(0,.25,-1),be.normalize(),o.uShieldHitDir.value.copy(be),o.uShieldHitTime.value=0,o.uShieldHitStrength.value=Math.max(.15,Math.min(1.6,Number(t)||1)),U.visible=!0}function we(e=`lance`,t=0){let n=B.scale.x||1,r=B.position;return e===`lance`?new K(r.x+t*.26*n,r.y,r.z-1.18*n):e===`arc`?new K(r.x,r.y-.02*n,r.z-1.18*n):e===`prism`?new K(r.x+t*.14*n,r.y+.04*n,r.z-.78*n):e===`orb`?new K(r.x,r.y+.04*n,r.z-.7*n):new K(r.x,r.y,r.z-1.12*n)}function Te(e,t,n,r,i,a){let o=t+((n-e)*r-t*i)*a;return[e+o*a,o]}function Ee(e,n,r={}){let i=Math.max(0,Math.min(.05,Number(e)||.016));o.uTime.value=Number.isFinite(n)?n:o.uTime.value+i;let a=Math.max(-1.5,Math.min(1.5,Number(r.thrust)||0)),s=Math.max(-1.5,Math.min(1.5,Number(r.strafe)||0)),c=Math.max(-1.5,Math.min(1.5,Number(r.vert)||0)),l=Math.max(-3,Math.min(3,Number(r.yawRate)||0)),u=Math.max(-3,Math.min(3,Number(r.pitchRate)||0)),d=Math.max(0,Number(r.speed)||0),f=Math.max(0,Math.min(1.5,Number(r.boost)||0)),p=Math.max(0,Math.min(1.5,Number(r.damageHeat)||0));o.uBoost.value+=(f-o.uBoost.value)*Math.min(1,i*8),o.uSpeed.value+=(d-o.uSpeed.value)*Math.min(1,i*7),o.uDamageHeat.value+=(p-o.uDamageHeat.value)*Math.min(1,i*6),o.uShieldHitTime.value>=0&&(o.uShieldHitTime.value+=i,o.uShieldHitTime.value>1.38?(o.uShieldHitTime.value=-1,o.uShieldHitStrength.value=0,U.visible=!1):U.visible=!0);let m=t.bankSpring,h=36*(.45+.55*Math.max(.25,m)),_=9.2*(.55+.45*Math.max(.25,m)),y=W.clamp((-s*.24+l*.16)*m,-.44,.44),b=W.clamp((-a*.15-f*.08+u*.11+c*.06)*m,-.32,.32),x=1-Math.min(.65,d/30),S=((Math.sin(o.uTime.value*2.15)*.042+Math.cos(o.uTime.value*3.4)*.016)*x-c*.085)*Math.max(.2,m),C=(a*.055+f*.075)*Math.max(.2,m);[he.roll,he.rollVel]=Te(he.roll,he.rollVel,y,h,_,i),[he.pitch,he.pitchVel]=Te(he.pitch,he.pitchVel,b,h,_,i),[he.bobY,he.bobYVel]=Te(he.bobY,he.bobYVel,S,28,7.6,i),[he.surgeZ,he.surgeZVel]=Te(he.surgeZ,he.surgeZVel,C,30,8.2,i),v.rotation.set(he.pitch,0,he.roll),v.position.set(0,he.bobY,he.surgeZ),N.rotation.y=o.uTime.value*(1.2+o.uBoost.value*2.4),N.rotation.x=Math.sin(o.uTime.value*1.7)*.25,P.rotation.z=-o.uTime.value*(1.8+o.uBoost.value*3),g.uniforms.uThrottle.value=.28+o.uBoost.value*.72;let w=W.clamp(a*.44+f*.24,-.58,.62),T=W.clamp(s*.44,-.58,.58),E=W.clamp(.22+Math.abs(a)*.42+Math.abs(s)*.28+Math.max(0,c)*.48-Math.max(0,-c)*.12+f*.85,.08,1.65),D=Math.min(1,i*12);for(let e=0;e<me.length;e++){let t=me[e],n=-t.mountPos.z,r=t.mountPos.x*l*.14,i=-n*l*.14,c=Math.sin(o.uTime.value*6.5+e*2.1)*.022,u=Math.cos(o.uTime.value*5.8+e*2.4)*.022,d=W.clamp(w+r+c,-.62,.62),f=W.clamp(T+i+u,-.62,.62),p=Math.max(0,t.mountPos.x*-s*.25+t.mountPos.z*a*.2),m=W.clamp(E+p,.08,1.85);t.pitch+=(d-t.pitch)*D,t.roll+=(f-t.roll)*D,t.throttle+=(m-t.throttle)*D,t.outerGimbal.rotation.x=t.pitch,t.innerGimbal.rotation.z=t.roll,t.coreMat.uniforms.uThrottle.value=t.throttle,t.plumeMat.uniforms.uThrottle.value=t.throttle,t.plumeConeMat.uniforms.uThrottle.value=t.throttle;let h=.72+t.throttle*.56;t.plumeDisc.scale.set(h,h,1);let g=.55+t.throttle*.85,_=.82+t.throttle*.28;t.plumeCone.scale.set(_,g,_),t.plumeCone.position.y=-.26-.17*g}}function De(e,t){e&&(Array.isArray(e)||ArrayBuffer.isView(e)?_.position.set(e[0]||0,e[1]||0,e[2]||0):_.position.set(e.x||0,e.y||0,e.z||0)),t&&t.right&&t.up&&t.fwd&&(wu(t.right,_e),wu(t.up,ve),wu(t.fwd,ye).multiplyScalar(-1),ge.makeBasis(_e,ve,ye),_.quaternion.setFromRotationMatrix(ge))}function Oe(){for(let e of r.geos)e.dispose();for(let e of r.mats)e.dispose();r.geos.length=0,r.mats.length=0}return{root:_,hullGroup:v,chinMount:B,gravityAmps:me,uniforms:o,getChinMuzzleOffset:we,setStyle:xe,setEnvironment:Se,triggerShieldHit:Ce,update:Ee,syncToShip:De,dispose:Oe}}var Eu=[`lance`,`arc`,`prism`,`orb`],Du=Object.freeze({lance:{id:`lance`,key:`1`,label:`TACHYON LANCE`,short:`LANCE`,cooldown:.125,speed:56,dmg:14,col:`#52d1ff`},arc:{id:`arc`,key:`2`,label:`PHASE ARC`,short:`ARC`,cooldown:.095,speed:90,dmg:10,col:`#5ef2ff`},prism:{id:`prism`,key:`3`,label:`SCATTER-PRISM`,short:`PRISM`,cooldown:.34,speed:48,dmg:14,col:`#ff9436`},orb:{id:`orb`,key:`4`,label:`SINGULARITY ORB`,short:`ORB`,cooldown:.56,speed:30,dmg:64,col:`#2ef5cc`}});function Ou(e,t,n=1.65){let r=new J(e),i=new J(t);return new zi({uniforms:{uCoreCol:{value:r},uEdgeCol:{value:i},uBoost:{value:n},uTime:{value:0}},vertexShader:`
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
    `,transparent:!1,depthWrite:!0,side:2})}function ku(e=8){let t=[],n=[];t.push(0,0,1.08);for(let n=0;n<e;n++){let r=n/e*Math.PI*2;t.push(Math.cos(r)*.34,Math.sin(r)*.34,.28)}let r=1+e;for(let n=0;n<e;n++){let r=n/e*Math.PI*2;t.push(Math.cos(r)*.17,Math.sin(r)*.17,-.42)}let i=1+e*2;t.push(0,0,-1.42);for(let t=0;t<e;t++){let a=(t+1)%e;n.push(0,1+t,1+a),n.push(1+t,r+t,r+a),n.push(1+t,r+a,1+a),n.push(r+t,i,r+a)}let a=new Nn;return a.setAttribute(`position`,new xn(t,3)),a.setIndex(n),a.computeVertexNormals(),a}function Au(e,t=0x99ccff,n=.32){return new Vi({color:e,metalness:.78,roughness:n,emissive:new J(t),emissiveIntensity:.08})}function ju(e,t=e,n=2.4){return new Vi({color:e,emissive:new J(t),emissiveIntensity:n,roughness:.18,metalness:.2})}function Mu(){let e=Au(2634302,1451062,.34),t=Au(5399672,3691632,.26),n=Au(1448226,731686,.22),r=Au(0x9a643c,4334608,.3),i=ju(0xc8f4ff,3718911,2.8),a=ju(0xe0b8ff,0x9c4dff,2.2),o=ju(0xffd28a,0xff7b1c,2.8),s=ju(0xa8ffea,1504696,2.8),c=new Gn({color:197895}),l=new X(1,1,1),u=new qr(.5,.5,1,10);u.rotateX(Math.PI*.5);let d=new Ti(.5,0),f=new ki(.5,.11,6,16),p=new Oi(.5,14,10);function m(e,t,n,r,i=[0,0,0],a=``){let o=new Y(e,t);return o.position.set(n[0],n[1],n[2]),o.scale.set(r[0],r[1],r[2]),o.rotation.set(i[0],i[1],i[2]),o.userData={restPos:new K(n[0],n[1],n[2]),restScale:new K(r[0],r[1],r[2]),restRot:new ft(i[0],i[1],i[2]),tag:a},o}let h=[m(l,e,[0,-.04,.35],[.76,.2,.56],[0,0,0],`yoke`),m(l,t,[0,.04,.22],[.46,.1,.32],[0,0,0],`bridge`),m(u,e,[-.26,0,.05],[.19,.19,.92],[0,0,0],`sleeveL`),m(u,e,[.26,0,.05],[.19,.19,.92],[0,0,0],`sleeveR`),m(u,t,[-.26,0,-.58],[.115,.115,1.25],[0,0,0],`barrelL`),m(u,t,[.26,0,-.58],[.115,.115,1.25],[0,0,0],`barrelR`),m(l,i,[-.26,.07,-.55],[.036,.032,.88],[0,0,0],`barrelL`),m(l,i,[.26,.07,-.55],[.036,.032,.88],[0,0,0],`barrelR`),m(f,i,[-.26,0,-1.16],[.135,.135,.135],[0,0,0],`barrelL`),m(f,i,[.26,0,-1.16],[.135,.135,.135],[0,0,0],`barrelR`),m(u,i,[0,.01,-.18],[.055,.055,.44],[0,0,0],`cap`)],g=[m(l,e,[0,-.06,.25],[.62,.22,.62],[0,0,0],`base`),m(u,r,[0,.02,-.15],[.28,.28,.36],[0,0,0],`dynamo`),m(f,i,[0,.02,-.18],[.34,.34,.34],[0,0,0],`spinRing`),m(d,a,[0,.02,-.22],[.22,.22,.28],[0,0,0],`core`),m(l,t,[-.3,.06,-.68],[.075,.085,.92],[0,.1,0],`prong`),m(l,t,[.3,.06,-.68],[.075,.085,.92],[0,-.1,0],`prong`),m(l,t,[0,-.18,-.72],[.085,.075,.95],[.08,0,0],`prong`),m(d,i,[-.25,.06,-1.14],[.11,.11,.18],[0,0,0],`tip`),m(d,i,[.25,.06,-1.14],[.11,.11,.18],[0,0,0],`tip`),m(d,i,[0,-.14,-1.18],[.11,.11,.18],[0,0,0],`tip`)],_=[m(l,e,[0,-.1,.22],[.84,.18,.6],[0,0,0],`chassis`),m(l,t,[-.52,-.02,-.24],[.1,.16,.86],[0,.26,-.22],`wing`),m(l,t,[.52,-.02,-.24],[.1,.16,.86],[0,-.26,.22],`wing`),m(u,e,[0,.05,-.34],[.12,.12,.72],[0,0,0],`choke`),m(u,e,[-.24,.06,-.3],[.11,.11,.68],[0,.18,0],`choke`),m(u,e,[.24,.06,-.3],[.11,.11,.68],[0,-.18,0],`choke`),m(u,e,[-.15,-.09,-.32],[.1,.1,.66],[-.08,.1,0],`choke`),m(u,e,[.15,-.09,-.32],[.1,.1,.66],[-.08,-.1,0],`choke`),m(d,o,[0,.06,-.76],[.14,.14,.26],[0,0,0],`crystal`),m(d,o,[-.3,.07,-.68],[.125,.125,.24],[0,.18,0],`crystal`),m(d,o,[.3,.07,-.68],[.125,.125,.24],[0,-.18,0],`crystal`),m(d,o,[-.18,-.09,-.69],[.12,.12,.22],[0,.1,0],`crystal`),m(d,o,[.18,-.09,-.69],[.12,.12,.22],[0,-.1,0],`crystal`)],v=[m(l,n,[0,-.08,.26],[.74,.22,.56],[0,0,0],`mount`),m(l,n,[-.42,.02,-.36],[.13,.22,.94],[0,.18,.12],`jaw`),m(l,n,[.42,.02,-.36],[.13,.22,.94],[0,-.18,-.12],`jaw`),m(l,s,[-.35,.02,-.46],[.032,.05,.72],[0,.18,.12],`jawRail`),m(l,s,[.35,.02,-.46],[.032,.05,.72],[0,-.18,-.12],`jawRail`),m(p,c,[0,.04,-.66],[.3,.3,.3],[0,0,0],`bhCore`),m(f,s,[0,.04,-.66],[.46,.46,.46],[1.15,.25,0],`accRingA`),m(f,i,[0,.04,-.66],[.54,.54,.54],[-.95,.55,0],`accRingB`)],y=[l,d,u],b=[e,t,i,o,s],x=[];for(let e=0;e<28;e++){let t=Math.random(),n=t<.46?.035+Math.random()*.035:t<.8?.07+Math.random()*.05:.11+Math.random()*.06,r=e%4==0,i=new Y(y[e%3],r?b[2+e%3]:b[e%2]);i.visible=!1,x.push({mesh:i,baseScale:[n*(.7+Math.random()*.8),n*(.5+Math.random()*.8),n*(.9+Math.random()*1.4)],p0:new K,pMid:new K,p1:new K,spin:new K,delay:0})}return{weapons:{lance:h,arc:g,prism:_,orb:v},shards:x,glowMats:{cyan:i,amber:o,emerald:s,violet:a}}}function Nu(){let e=new At,t=new At;t.position.set(0,-.78,-1.68),e.add(t);let n=Mu(),r={};for(let e of Eu){let i=new At;for(let t of n.weapons[e])i.add(t);i.visible=e===`lance`,t.add(i),r[e]=i}let i=new At;for(let e of n.shards)i.add(e.mesh);t.add(i);let a=`lance`,o=null;function s(e){let t=[];for(let n=0;n<e;n++){let e=Math.random()*Math.PI*2,n=(Math.random()-.35)*1.4,r=.28+Math.random()*.72;t.push({kick:new K(Math.cos(e)*Math.cos(n)*r,Math.sin(n)*r*.65+.08,Math.sin(e)*Math.cos(n)*r*.55),drift:new K((Math.random()-.5)*.42,(Math.random()-.5)*.32,(Math.random()-.5)*.38),wobFreq:5.5+Math.random()*8.5,wobPhase:Math.random()*Math.PI*2,stagger:Math.random()*.2,spin:new K((Math.random()-.5)*16,(Math.random()-.5)*16,(Math.random()-.5)*16)})}return t}function c(e,t,i=.28){if(a=t,!e||e===t){o=null;for(let e of n.shards)e.mesh.visible=!1;for(let e of Eu){r[e].visible=e===t;for(let t of n.weapons[e])l(t)}return}let c=Math.max(n.weapons[e].length,n.weapons[t].length);for(let e of n.shards){let t=Math.random()*Math.PI*2,n=t+(Math.random()-.5)*2.5,r=.32+Math.random()*.88;e.p0.set((Math.random()-.5)*.72,(Math.random()-.5)*.28,(Math.random()-.5)*.9-.2),e.pMid.set(Math.cos(t)*r,(Math.random()-.28)*.62+.1,Math.sin(t)*r*.65-.3),e.p1.set(Math.cos(n)*.36,(Math.random()-.5)*.26,(Math.random()-.5)*.85-.3),e.spin.set((Math.random()-.5)*20,(Math.random()-.5)*20,(Math.random()-.5)*20),e.delay=Math.random()*.2}o={from:e,to:t,age:0,dur:i,lockPlayed:!1,seeds:s(c)}}function l(e){let t=e.userData;e.position.copy(t.restPos),e.rotation.copy(t.restRot),e.scale.copy(t.restScale)}function u(e,i,{recoilL:s=0,recoilR:c=0,recoil:u=0,onMorphLock:d=null}={}){if(t.position.set(Math.sin(i*2.1)*.012,-.78+Math.cos(i*2.7)*.01,-1.68+u*.09),o){o.age+=e;let t=Math.min(1,o.age/Math.max(.05,o.dur));t>=.84&&!o.lockPlayed&&(o.lockPlayed=!0,typeof d==`function`&&d());for(let e of Eu)r[e].visible=e===o.from&&t<.56||e===o.to&&t>.36;if(t<.56){let e=n.weapons[o.from];for(let n=0;n<e.length;n++){let r=e[n],a=r.userData,s=o.seeds[n%o.seeds.length],c=Math.max(0,Math.min(1,(t-s.stagger*.45)/.48)),l=c*c,u=Math.sin(i*s.wobFreq+s.wobPhase)*.06*l;r.position.set(a.restPos.x+s.kick.x*l+s.drift.x*l+u,a.restPos.y+s.kick.y*l+s.drift.y*l,a.restPos.z+s.kick.z*l+s.drift.z*l),r.rotation.set(a.restRot.x+s.spin.x*l*.25,a.restRot.y+s.spin.y*l*.25,a.restRot.z+s.spin.z*l*.25);let d=Math.max(.01,1-l*.92);r.scale.set(a.restScale.x*d,a.restScale.y*d,a.restScale.z*d)}}if(t>.36){let e=n.weapons[o.to];for(let n=0;n<e.length;n++){let r=e[n],i=r.userData,a=o.seeds[n%o.seeds.length],s=Math.max(0,Math.min(1,(t-.36-a.stagger*.42)/.56)),c=1-s,l=c*c*c,u=s>.85?Math.sin((s-.85)/.15*Math.PI)*.035:0;r.position.set(i.restPos.x+a.kick.x*l-a.drift.x*l*.6,i.restPos.y+a.kick.y*l-a.drift.y*l*.6,i.restPos.z+a.kick.z*l+u),r.rotation.set(i.restRot.x-a.spin.x*l*.22,i.restRot.y-a.spin.y*l*.22,i.restRot.z-a.spin.z*l*.22);let d=Math.min(1,.14+s*.86);r.scale.set(i.restScale.x*d,i.restScale.y*d,i.restScale.z*d)}}for(let e of n.shards){let n=Math.max(0,Math.min(1,(t-e.delay*.65)/.78));if(n<=.01||n>=.99){e.mesh.visible=!1;continue}e.mesh.visible=!0;let r=1-n,i=r*r*e.p0.x+2*r*n*e.pMid.x+n*n*e.p1.x,a=r*r*e.p0.y+2*r*n*e.pMid.y+n*n*e.p1.y,o=r*r*e.p0.z+2*r*n*e.pMid.z+n*n*e.p1.z;e.mesh.position.set(i,a,o),e.mesh.rotation.set(e.spin.x*n*.35,e.spin.y*n*.35,e.spin.z*n*.35);let s=Math.sin(n*Math.PI);e.mesh.scale.set(e.baseScale[0]*s,e.baseScale[1]*s,e.baseScale[2]*s)}if(o.age>=o.dur){o=null;for(let e of n.shards)e.mesh.visible=!1;for(let e of Eu){r[e].visible=e===a;for(let t of n.weapons[e])l(t)}}}else{for(let e of Eu)r[e].visible=e===a;if(a===`lance`){let e=Math.max(0,s)**1.35*.42,t=Math.max(0,c)**1.35*.42;for(let r of n.weapons.lance)l(r),r.userData.tag===`barrelL`&&(r.position.z+=e),r.userData.tag===`barrelR`&&(r.position.z+=t)}else if(a===`arc`)for(let e of n.weapons.arc)l(e),e.userData.tag===`spinRing`&&e.rotation.set(i*4.2,i*2.8,0),e.userData.tag===`core`&&e.rotation.set(-i*3.1,i*5.2,0);else if(a===`orb`)for(let e of n.weapons.orb)l(e),e.userData.tag===`accRingA`&&e.rotation.set(1.15+i*2.4,.25+i*3.2,0),e.userData.tag===`accRingB`&&e.rotation.set(-.95-i*2.9,.55-i*2.1,0)}}let d=`first_person`,f=new K;function p(n,r=null){d=n===`third_person`?`third_person`:`first_person`,r&&e.parent!==r&&r.add(e),d===`third_person`?(e.position.set(0,0,0),e.quaternion.identity(),t.position.set(0,0,0),t.scale.setScalar(.88)):(t.position.set(0,-.78,-1.68),t.scale.setScalar(1))}function m(t,n){if(d===`third_person`)return;e.position.set(t[0],t[1],t[2]);let r=new nt().makeBasis(new K(n.right[0],n.right[1],n.right[2]),new K(n.up[0],n.up[1],n.up[2]),new K(-n.fwd[0],-n.fwd[1],-n.fwd[2]));e.quaternion.setFromRotationMatrix(r)}function h(n,r,i,o=a){let s=o===`lance`?n*.26:o===`prism`?n*.14:0;if(d===`third_person`&&e.parent){let e=o===`lance`?-1.24:-.92;return t.updateWorldMatrix(!0,!1),f.set(s,.02,e),t.localToWorld(f),[f.x,f.y,f.z]}let c=-.76,l=o===`lance`?2.88:2.55;return[r[0]+i.right[0]*s+i.up[0]*c+i.fwd[0]*l,r[1]+i.right[1]*s+i.up[1]*c+i.fwd[1]*l,r[2]+i.right[2]*s+i.up[2]*c+i.fwd[2]*l]}return{root:e,mount:t,startMorph:c,update:u,setMountMode:p,syncToCamera:m,getMuzzleWorld:h,isMorphing:()=>!!o,getActiveWeapon:()=>a,getMountMode:()=>d}}function Pu(e=900){let t=new At;function n(n,r){let i=new Float32Array(e*6),a=new Nn;a.setAttribute(`position`,new vn(i,3)),a.setDrawRange(0,0);let o=new Nr(a,new xr({color:n,transparent:!0,opacity:r,blending:2,depthWrite:!1}));return o.frustumCulled=!1,t.add(o),{posArr:i,geo:a,lines:o,segCount:0}}let r=n(0xc072ff,.82),i=n(3588863,.85),a=n(0xeafaff,.98);function o(t,n,r,i,a,o,s){if(t.segCount>=e)return;let c=t.segCount*6;t.posArr[c]=n,t.posArr[c+1]=r,t.posArr[c+2]=i,t.posArr[c+3]=a,t.posArr[c+4]=o,t.posArr[c+5]=s,t.segCount++}function s(e){let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)}function c(e,t,n){let r=Math.abs(t)<.9?0:1,i=+(Math.abs(t)<.9),a=t*0-n*i,o=n*r-e*0,s=e*i-t*r,c=Math.hypot(a,o,s)||1;a/=c,o/=c,s/=c;let l=t*s-n*o,u=n*a-e*s,d=e*o-t*a;return[a,o,s,l,u,d]}function l(e,t,n,i,a,s=8){let l=t[0]-e[0],u=t[1]-e[1],d=t[2]-e[2],f=Math.hypot(l,u,d);if(f<.05)return;let[p,m,h,g,_,v]=c(l/f,u/f,d/f),y=e[0],b=e[1],x=e[2];for(let t=1;t<=s;t++){let c=t/s,f=Math.sin(c*Math.PI),S=Math.sin(c*7.2+a*11.5+i*3.1)*n*f,C=Math.cos(c*5.8-a*9.2+i*5.7)*n*f,w=e[0]+l*c+p*S+g*C,T=e[1]+u*c+m*S+_*C,E=e[2]+d*c+h*S+v*C;o(r,y,b,x,w,T,E),y=w,b=T,x=E}}function u(e,t,n,r,l,u=7,d=!0){let f=t[0]-e[0],p=t[1]-e[1],m=t[2]-e[2],h=Math.hypot(f,p,m);if(h<.05)return;let[g,_,v,y,b,x]=c(f/h,p/h,m/h),S=Math.floor(l*28),C=e[0],w=e[1],T=e[2];for(let t=1;t<=u;t++){let c=t/u,l=Math.sin(c*Math.PI),E=r*19.3+S*7.1+t*13.7,D=(s(E)-.5)*2*n*l,O=(s(E+43.1)-.5)*2*n*l,k=e[0]+f*c+g*D+y*O,A=e[1]+p*c+_*D+b*O,j=e[2]+m*c+v*D+x*O;if(o(a,C,w,T,k,A,j),o(i,C+g*.03,w+_*.03,T+v*.03,k+g*.03,A+_*.03,j+v*.03),d&&t>1&&t<u-1&&s(E+91.7)>.66){let e=h*(.22+s(E+12.4)*.24),t=s(E+66.2)*Math.PI*2,n=k+f/h*e*.45+(g*Math.cos(t)+y*Math.sin(t))*e*.72,r=A+p/h*e*.45+(_*Math.cos(t)+b*Math.sin(t))*e*.72,c=j+m/h*e*.45+(v*Math.cos(t)+x*Math.sin(t))*e*.72;o(a,k,A,j,n,r,c),o(i,k,A,j,n,r,c)}C=k,w=A,T=j}}function d(e,t,n,r,i){let a=Math.max(2,Math.round(5*n));for(let n=0;n<a;n++){let a=r+n*1.9+Math.floor(i*14)*.7,o=(s(a*3.1)-.5)*2.2,c=a+.95+s(a*5.7)*1.1,d=o+(s(a*9.3)-.5)*1.4,f=t*1.06,p=[e[0]+Math.cos(a)*Math.cos(o)*f,e[1]+Math.sin(o)*f,e[2]+Math.sin(a)*Math.cos(o)*f],m=[e[0]+Math.cos(c)*Math.cos(d)*f,e[1]+Math.sin(d)*f,e[2]+Math.sin(c)*Math.cos(d)*f];l(p,m,t*.28,r+n*7.3,i,6),u(p,m,t*.24,r+n*11.1,i,5,!0)}}function f(e,t){let n=Math.max(0,1-e.age/Math.max(.05,e.life));if(n<=.02)return;let[r,i,a,o,s,d]=c(e.norm[0],e.norm[1],e.norm[2]),f=(.65+.65*n)*(.75+.25*Math.sin(t*32+e.seed)),p=n>.45?3:2;for(let c=0;c<p;c++){let p=e.seed+c*2.15+Math.floor(t*18)*.35,m=[e.pos[0]+(r*Math.cos(p)+o*Math.sin(p))*f,e.pos[1]+(i*Math.cos(p)+s*Math.sin(p))*f,e.pos[2]+(a*Math.cos(p)+d*Math.sin(p))*f];l(e.pos,m,.14*n,e.seed+c*4.1,t,4),u(e.pos,m,.16*n,e.seed+c*9.2,t,4,!1)}}function p(){r.segCount=0,i.segCount=0,a.segCount=0}function m(){for(let e of[r,i,a])e.geo.attributes.position.needsUpdate=!0,e.geo.setDrawRange(0,e.segCount*2)}return{group:t,beginFrame:p,commitFrame:m,addPlasmaTendril:l,addCrispLightning:u,addEnemySkinCrawl:d,addWallFizzle:f}}var Fu=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],Iu=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],Lu=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],Ru=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],zu=e=>Math.hypot(e[0],e[1],e[2]),Bu=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]),Vu=e=>{let t=zu(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},Hu=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],Uu=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function Wu(e){let t=Vu(e),n=Vu(Ru(t,Math.abs(t[1])>.92?[1,0,0]:[0,1,0]));return{fwd:t,right:n,up:Vu(Ru(n,t))}}function Gu(e,t){let n=e.length;if(n<2)return e[0]||[0,0,0];let r=Math.max(0,Math.min(n-1-1e-5,t*(n-1))),i=Math.floor(r),a=r-i,o=e[Math.max(0,i-1)],s=e[i],c=e[Math.min(n-1,i+1)],l=e[Math.min(n-1,i+2)],u=a*a,d=u*a,f=[0,0,0];for(let e=0;e<3;e++)f[e]=.5*(2*s[e]+(-o[e]+c[e])*a+(2*o[e]-5*s[e]+4*c[e]-l[e])*u+(-o[e]+3*s[e]-3*c[e]+l[e])*d);return f}function Ku(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var qu={1:{id:1,bg:[.028,.043,.068],fog:[.043,.07,.11],rockA:[.47,.49,.51],rockB:[.22,.24,.26],rockStrata:[.55,.56,.57],orgA:[.36,.14,.2],orgB:[.16,.05,.1],trim:[.38,.84,1],warmLight:[1,.78,.46],steel:[.45,.52,.6],darkSteel:[.3,.36,.43],emberFloor:0,pulse:0,blendK:1.5,cragPct:30,organicPct:0,tendrilsOn:!1},2:{id:2,bg:[.032,.052,.08],fog:[.044,.074,.114],rockA:[.41,.4,.4],rockB:[.17,.18,.2],rockStrata:[.49,.45,.41],orgA:[.42,.15,.22],orgB:[.18,.06,.12],trim:[.26,.8,1],warmLight:[1,.68,.3],steel:[.48,.55,.62],darkSteel:[.28,.35,.42],emberFloor:0,pulse:0,blendK:2.3,cragPct:45,organicPct:0,tendrilsOn:!1},3:{id:3,bg:[.068,.032,.032],fog:[.102,.044,.044],rockA:[.35,.26,.23],rockB:[.11,.08,.08],rockStrata:[.47,.29,.21],orgA:[.54,.12,.14],orgB:[.2,.04,.06],trim:[1,.42,.16],warmLight:[1,.48,.18],steel:[.44,.34,.3],darkSteel:[.28,.2,.18],emberFloor:.85,pulse:.25,blendK:2.9,cragPct:68,organicPct:6,tendrilsOn:!0},4:{id:4,bg:[.074,.024,.06],fog:[.11,.032,.086],rockA:[.3,.22,.24],rockB:[.11,.07,.1],rockStrata:[.42,.24,.28],orgA:[.56,.15,.28],orgB:[.22,.05,.14],trim:[.98,.3,.56],warmLight:[1,.36,.52],steel:[.56,.26,.38],darkSteel:[.34,.14,.22],emberFloor:.35,pulse:.72,blendK:3.3,cragPct:65,organicPct:50,tendrilsOn:!0},5:{id:5,bg:[.084,.028,.036],fog:[.13,.04,.052],rockA:[.28,.18,.16],rockB:[.11,.05,.07],rockStrata:[.42,.22,.18],orgA:[.6,.19,.16],orgB:[.24,.06,.11],trim:[1,.76,.24],warmLight:[1,.78,.26],steel:[.66,.34,.22],darkSteel:[.41,.17,.11],emberFloor:.2,pulse:1,blendK:3.8,cragPct:60,organicPct:90,tendrilsOn:!0}};function Ju(e,t,n){let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,0x7fffffff);return r^=r>>>13,((Math.imul(r,0x4bf19f61)^r>>>16)>>>0)/0xffffffff}function Yu(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=o*o*(3-2*o),u=s*s*(3-2*s),d=c*c*(3-2*c),f=Ju(r,i,a),p=Ju(r+1,i,a),m=Ju(r,i+1,a),h=Ju(r+1,i+1,a),g=Ju(r,i,a+1),_=Ju(r+1,i,a+1),v=Ju(r,i+1,a+1),y=Ju(r+1,i+1,a+1),b=f+(p-f)*l,x=m+(h-m)*l,S=g+(_-g)*l,C=v+(y-v)*l;return(b+(x-b)*u)*(1-d)+(S+(C-S)*u)*d}function Xu(e,t,n){let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*n*.25}function Zu(e){let t=e.floor===1,n=e.floor===2,r=e.anomaly,i=new Set(r&&r.type===`klein_corridor`&&Array.isArray(r.segmentRoomIds)?r.segmentRoomIds:[]),a=[],o=new Map,s=-1/0,c=1/0;for(let l of e.rooms){if(i.has(l.id))continue;let e=a.length;o.set(l.id,e);let[u,d,f]=l.half,p=n&&(l.role===`start`||l.id===0),m,h=u,g=f,_=l.floorH||d,v=l.archTop||d,y=l.rotY||0;if(t)m=l.cheyenneShape||(l.id===0?`cheyenne_hangar`:l.role===`portal`||l.role===`seal`?`cheyenne_cmd`:`cheyenne_jct`),m===`cheyenne_hangar`?(h=l.id===0?17.5:15.5,g=l.id===0?21:18.5,_=6.5,v=12.2):m===`cheyenne_cmd`?(h=14.5,g=14.5,_=6.5,v=11.2,y=0):(h=10.5,g=10.5,_=6.5,v=8.6,y=0);else if(p)m=`cheyenne_cmd`,h=Math.max(u+1.5,11.2),g=Math.max(f+1.5,11.2),_=Math.max(d-.4,7.2),v=Math.max(d+2.4,10.2),y=0;else{let e=[`icosa_dome`,`hex_silo`,`crystal_vault`,`penta_nexus`];m=l.role===`portal`||l.role===`seal`?`hex_silo`:e[l.id%e.length],_=d+.8,v=d+1.2}let b=Math.max(u,f)+(t||p?.5:1.8),x=_+v;a.push({id:e,mazeRoomId:l.id,pos:[...l.pos],shape:m,role:l.role===`start`?`entry`:l.role,isCompromisedEntry:p,halfW:h,halfL:g,floorH:_,archTop:v,rotY:y,radius:b,height:x,isBoxCavern:!t&&!p&&(r&&r.type===`five_corner`&&r.corners&&r.corners.some(e=>e.roomId===l.id)||r&&r.type===`monolith_portal`&&r.roomId===l.id)}),l.pos[1]>s&&(s=l.pos[1]),l.pos[1]<c&&(c=l.pos[1])}let l=-1;if(r&&r.type===`five_corner`&&r.bay5Room){l=a.length;let e=r.bay5Room;a.push({id:l,mazeRoomId:-5,pos:[...e.pos],shape:`hex_silo`,role:`seal`,isCompromisedEntry:!1,halfW:e.half[0],halfL:e.half[2],floorH:e.half[1]+.5,archTop:e.half[1]+.8,rotY:0,radius:Math.max(e.half[0],e.half[2])+1.4,height:e.half[1]*2+1.4,isBoxCavern:!0}),e.pos[1]>s&&(s=e.pos[1]),e.pos[1]<c&&(c=e.pos[1])}let u=[],d=(e,n,r,i,o=!1)=>{if(e===void 0||n===void 0||e<0||n<0)return;let s=a[e],c=a[n],l=t&&r!==`y`;u.push({id:u.length,a:e,b:n,axis:r,isLoop:o,isArched:l,tunnelR:i+(t?.2:.65),tunnelHalfW:5.7,tunnelFloorH:6.5,tunnelArchH:5.2,curvePts:[s.pos.slice(),Hu(s.pos,c.pos,.5),c.pos.slice()]})};for(let t of e.tunnels)i.has(t.fromId)||i.has(t.toId)||d(o.get(t.fromId),o.get(t.toId),t.axis,t.radius,!1);if(r&&r.type===`five_corner`&&(r.closingTunnel&&d(o.get(r.closingTunnel.fromId),o.get(r.closingTunnel.toId),r.closingTunnel.axis,r.closingTunnel.radius,!0),r.bay5Tunnel&&l>=0&&r.bay5HostRoomId!==void 0&&d(o.get(r.bay5HostRoomId),l,r.bay5Tunnel.axis,r.bay5Tunnel.radius,!1)),r&&r.type===`klein_corridor`&&r.entryRoomId!==void 0){let e=o.get(r.entryRoomId);if(e!==void 0){let t=a[e],n=[t.pos[0],t.pos[1],t.pos[2]-18];u.push({id:u.length,a:e,b:e,axis:`z`,isLoop:!1,isArched:!1,isStub:!0,tunnelR:(r.corridorRadius||6.2)+.5,tunnelHalfW:5.7,tunnelFloorH:6.5,tunnelArchH:5.2,curvePts:[t.pos.slice(),n]})}}let f=a.find(e=>e.role===`entry`||e.mazeRoomId===0)||a[0];return{floor:e.floor,rooms:a,edges:u,entryPos:f?[...f.pos]:[0,0,0],yTop:isFinite(s)?s+12:12,yBot:isFinite(c)?c-12:-40,hasCheyenneGeom:t||n}}function Qu(e,t,n){let r=[],i=n||!!e.hasCheyenneGeom,a=t.blendK,o=t.cragPct/100*(n?1.45:1.95),s=a+o+5;for(let t of e.rooms){let[e,n,i]=t.pos;if(t.shape.startsWith(`cheyenne`)){let a=Math.cos(-t.rotY),o=Math.sin(-t.rotY),c=Math.max(t.halfW,t.halfL)+s;r.push({kind:`arched_room`,cx:e,cy:n,cz:i,halfW:t.halfW,halfL:t.halfL,floorH:t.floorH,archTop:t.archTop,cosR:a,sinR:o,minX:e-c,maxX:e+c,minY:n-t.floorH-s,maxY:n+t.archTop+s,minZ:i-c,maxZ:i+c})}else if(t.isBoxCavern){let a=t.halfW+1.2,o=t.floorH+.8,c=t.halfL+1.2;r.push({kind:`box_room`,cx:e,cy:n,cz:i,hx:a,hy:o,hz:c,minX:e-a-s,maxX:e+a+s,minY:n-o-s,maxY:n+o+s,minZ:i-c-s,maxZ:i+c+s})}else if(t.shape===`hex_silo`||t.shape===`penta_nexus`){let a=t.height*.5,o=t.radius*1.12+s;r.push({kind:`cyl_room`,cx:e,cy:n,cz:i,rBot:t.radius,rTop:t.radius*.94,halfH:a,minX:e-o,maxX:e+o,minY:n-a-s,maxY:n+a+s,minZ:i-o,maxZ:i+o})}else{let a=t.radius;r.push({kind:`sphere_room`,cx:e,cy:n,cz:i,rad:a,minX:e-a-s,maxX:e+a+s,minY:n-a-s,maxY:n+a+s,minZ:i-a-s,maxZ:i+a+s})}}for(let t of e.edges){let e=t.curvePts;if(t.isArched&&e.length>=2){let n=[],i=!0;if(e.length>2){let t=e[0],n=Fu(e[e.length-1],t),r=Iu(n,1/(zu(n)||1));for(let n=1;n<e.length-1;n++){let a=Fu(e[n],t);if(zu(Fu(a,Iu(r,Lu(a,r))))>.25){i=!1;break}}}if(i)n.push([e[0],e[e.length-1]]);else for(let t=0;t<e.length-1;t++)n.push([e[t],e[t+1]]);for(let e=0;e<n.length;e++){let[i,a]=n[e],o=a[0]-i[0],c=a[1]-i[1],l=a[2]-i[2],u=o*o+c*c+l*l;if(u<.01)continue;let d=Math.sqrt(u),f=Math.hypot(o,l)||1,p=e>0?t.tunnelHalfW:0,m=e<n.length-1?t.tunnelHalfW:0,h=t.tunnelHalfW+s+Math.max(p,m);r.push({kind:`arched_tunnel`,ax:i[0],ay:i[1],az:i[2],dx:o,dy:c,dz:l,len:d,lenSq:u,dirX:o/d,dirY:c/d,dirZ:l/d,latX:-l/f,latZ:o/f,halfW:t.tunnelHalfW,floorH:t.tunnelFloorH,archH:t.tunnelArchH,extStart:p,extEnd:m,minX:Math.min(i[0],a[0])-h,maxX:Math.max(i[0],a[0])+h,minY:Math.min(i[1],a[1])-t.tunnelFloorH-s,maxY:Math.max(i[1],a[1])+t.tunnelArchH+s,minZ:Math.min(i[2],a[2])-h,maxZ:Math.max(i[2],a[2])+h})}}else for(let n=0;n<e.length-1;n++){let i=e[n],a=e[n+1],o=a[0]-i[0],c=a[1]-i[1],l=a[2]-i[2],u=o*o+c*c+l*l;if(u<.01)continue;let d=t.tunnelR,f=d+s;r.push({kind:`capsule`,ax:i[0],ay:i[1],az:i[2],dx:o,dy:c,dz:l,lenSq:u,rad:d,minX:Math.min(i[0],a[0])-f,maxX:Math.max(i[0],a[0])+f,minY:Math.min(i[1],a[1])-f,maxY:Math.max(i[1],a[1])+f,minZ:Math.min(i[2],a[2])-f,maxZ:Math.max(i[2],a[2])+f})}}let c=1/16,l=new Map,u=(e,t,n)=>((e+512)*1024+(t+512))*1024+(n+512);for(let e of r)for(let t=Math.floor(e.minZ*c);t<=Math.floor(e.maxZ*c);t++)for(let n=Math.floor(e.minY*c);n<=Math.floor(e.maxY*c);n++)for(let r=Math.floor(e.minX*c);r<=Math.floor(e.maxX*c);r++){let i=u(r,n,t),a=l.get(i);a||(a=[],l.set(i,a)),a.push(e)}function d(e,t,n,r){if(e.kind===`sphere_room`)return Math.hypot(t-e.cx,n-e.cy,r-e.cz)-e.rad;if(e.kind===`box_room`){let i=Math.abs(t-e.cx)-e.hx,a=Math.abs(n-e.cy)-e.hy,o=Math.abs(r-e.cz)-e.hz;return Math.min(Math.max(i,a,o),0)+Math.hypot(Math.max(i,0),Math.max(a,0),Math.max(o,0))}if(e.kind===`cyl_room`){let i=t-e.cx,a=n-e.cy,o=r-e.cz,s=Math.max(0,Math.min(1,(a+e.halfH)/(2*e.halfH))),c=Math.hypot(i,o)-(e.rBot+(e.rTop-e.rBot)*s),l=Math.abs(a)-e.halfH;return Math.min(Math.max(c,l),0)+Math.hypot(Math.max(c,0),Math.max(l,0))}if(e.kind===`capsule`){let i=t-e.ax,a=n-e.ay,o=r-e.az,s=Math.max(0,Math.min(1,(i*e.dx+a*e.dy+o*e.dz)/e.lenSq));return Math.hypot(i-e.dx*s,a-e.dy*s,o-e.dz*s)-e.rad}if(e.kind===`arched_room`){let i=t-e.cx,a=r-e.cz,o=i*e.cosR-a*e.sinR,s=i*e.sinR+a*e.cosR,c=n-e.cy,l=Math.abs(o)/e.halfW,u=2+(e.archTop-2)*Math.max(0,1-l*l*.68),d=Math.abs(o)-e.halfW,f=Math.abs(s)-e.halfL,p=Math.max(-e.floorH-c,c-u);return Math.min(Math.max(d,f,p),0)+Math.hypot(Math.max(d,0),Math.max(p,0),Math.max(f,0))}let i=t-e.ax,a=n-e.ay,o=r-e.az,s=i*e.dirX+a*e.dirY+o*e.dirZ,c=Math.max(0,Math.min(1,s/e.len)),l=e.ax+e.dx*c,u=e.ay+e.dy*c,d=e.az+e.dz*c,f=Math.abs((t-l)*e.latX+(r-d)*e.latZ),p=n-u,m=Math.max(-(s+(e.extStart||0)),s-(e.len+(e.extEnd||0))),h=f/e.halfW,g=.9+(e.archH-.9)*Math.max(0,1-h*h*.78),_=f-e.halfW,v=Math.max(-e.floorH-p,p-g);return Math.min(Math.max(_,m,v),0)+Math.hypot(Math.max(_,0),Math.max(v,0),Math.max(m,0))}function f(e,t,n){if(!i)return 10;let r=l.get(u(Math.floor(e*c),Math.floor(t*c),Math.floor(n*c)));if(!r)return 10;let a=10;for(let i=0;i<r.length;i++){let o=r[i];if(o.kind===`arched_room`){let r=e-o.cx,i=n-o.cz,s=r*o.cosR-i*o.sinR,c=r*o.sinR+i*o.cosR;if(Math.abs(s)<=o.halfW+3&&Math.abs(c)<=o.halfL+3){let e=t-o.cy+o.floorH;e<a&&(a=e)}}else if(o.kind===`arched_tunnel`){let r=e-o.ax,i=t-o.ay,s=n-o.az,c=r*o.dirX+i*o.dirY+s*o.dirZ;if(c>=-2.5&&c<=o.len+2.5){let r=Math.max(0,Math.min(1,c/o.len)),i=o.ax+o.dx*r,s=o.ay+o.dy*r,l=o.az+o.dz*r;if(Math.abs((e-i)*o.latX+(n-l)*o.latZ)<=o.halfW+3){let e=t-s+o.floorH;e<a&&(a=e)}}}}return a}function p(e,t,n){let r=l.get(u(Math.floor(e*c),Math.floor(t*c),Math.floor(n*c)));if(!r)return 24;let i=24;for(let o=0;o<r.length;o++){let s=d(r[o],e,t,n);i=i>20?s:Xu(i,s,a)}return i}function m(e,t,n){let r=p(e,t,n);if(r>o+4.5||r<-(o+4.5)||o<.04)return r;let a=i?Uu(.6,3,f(e,t,n)):1;if(a<.01)return r;let s=Yu(e*.11,t*.13,n*.11),c=1-Math.abs(Yu(e*.24+3.1,t*.28+1.7,n*.24+5.3)*2-1),l=Math.sin(t*.62+s*2.6)*.22;return r+((s-.5)*1.15+(c-.5)*.85+l)*o*a}function h(e,t,n){let r=.45,i=m(e+r,t,n)-m(e-r,t,n),a=m(e,t+r,n)-m(e,t-r,n),o=m(e,t,n+r)-m(e,t,n-r),s=Math.hypot(i,a,o)||1;return[-i/s,-a/s,-o/s]}return{prims:r,evalBaseSDF:p,evalFullSDF:m,evalGrad:h,evalFloorClearance:f,cragAmp:o,hasCheyenne:i}}var $u=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];function ed(e,t,n){let r=t,i=1/r,a=new Map,o=[],s=new Map,c=new Set,l=(e,t,n)=>((e+512)*1024+(t+512))*1024+(n+512),u=(t,n,i)=>{let o=l(t,n,i),s=a.get(o);return s===void 0&&(s=e.evalFullSDF(t*r,n*r,i*r),a.set(o,s)),s},d=e.cragAmp+r*3.6;for(let t of e.prims){let n=Math.floor(t.minX*i)-1,a=Math.ceil(t.maxX*i)+1,s=Math.floor(t.minY*i)-1,f=Math.ceil(t.maxY*i)+1,p=Math.floor(t.minZ*i)-1,m=Math.ceil(t.maxZ*i)+1;for(let t=p;t<=m;t++){let i=(t+.5)*r;for(let p=s;p<=f;p++){let s=(p+.5)*r;for(let f=n;f<=a;f++){let n=l(f,p,t);if(c.has(n)||(c.add(n),Math.abs(e.evalBaseSDF((f+.5)*r,s,i))>d))continue;let a=u(f,p,t),m=u(f+1,p,t),h=u(f,p+1,t),g=u(f+1,p+1,t),_=u(f,p,t+1),v=u(f+1,p,t+1),y=u(f,p+1,t+1),b=u(f+1,p+1,t+1),x=0;a<0&&(x|=1),m<0&&(x|=2),h<0&&(x|=4),g<0&&(x|=8),_<0&&(x|=16),v<0&&(x|=32),y<0&&(x|=64),b<0&&(x|=128),x!==0&&x!==255&&o.push({ix:f,iy:p,iz:t,ck:n,vals:[a,m,h,g,_,v,y,b]})}}}}let f=[],p=[],m=[];for(let t=0;t<o.length;t++){let i=o[t],a=i.vals,c=0,l=0,u=0,d=0;for(let e=0;e<12;e++){let t=$u[e][0],n=$u[e][1],r=a[t],i=a[n];if(r<0!=i<0){let e=r/(r-i);c+=(t&1)+((n&1)-(t&1))*e,l+=(t>>1&1)+((n>>1&1)-(t>>1&1))*e,u+=(t>>2&1)+((n>>2&1)-(t>>2&1))*e,d++}}let h=1/Math.max(1,d),g=(i.ix+c*h)*r,_=(i.iy+l*h)*r,v=(i.iz+u*h)*r,[y,b,x]=e.evalGrad(g,_,v);s.set(i.ck,t),f.push(g,_,v),p.push(y,b,x);let S=(n||e.hasCheyenne)&&b>.68&&e.evalFloorClearance(g,_,v)<1.35?1:0;m.push(S)}let h=[],g=(e,t,n,r,i,a,o)=>{if(e===void 0||t===void 0||n===void 0||r===void 0)return;let s=f[e*3],c=f[e*3+1],l=f[e*3+2],u=f[t*3]-s,d=f[t*3+1]-c,p=f[t*3+2]-l,m=f[n*3]-s,g=f[n*3+1]-c,_=f[n*3+2]-l;(d*_-p*g)*i+(p*m-u*_)*a+(u*g-d*m)*o>=0?h.push(e,t,n,e,n,r):h.push(e,r,n,e,n,t)};for(let e=0;e<o.length;e++){let{ix:t,iy:n,iz:r,vals:i}=o[e],a=i[0];a<0!=i[1]<0&&g(e,s.get(l(t,n-1,r)),s.get(l(t,n-1,r-1)),s.get(l(t,n,r-1)),a<0?-1:1,0,0),a<0!=i[2]<0&&g(e,s.get(l(t-1,n,r)),s.get(l(t-1,n,r-1)),s.get(l(t,n,r-1)),0,a<0?-1:1,0),a<0!=i[4]<0&&g(e,s.get(l(t-1,n,r)),s.get(l(t-1,n-1,r)),s.get(l(t,n-1,r)),0,0,a<0?-1:1)}let _=new Nn;return _.setAttribute(`position`,new vn(new Float32Array(f),3)),_.setAttribute(`normal`,new vn(new Float32Array(p),3)),_.setAttribute(`aFloor`,new vn(new Float32Array(m),1)),_.setIndex(new vn(new Uint32Array(h),1)),_.computeBoundingSphere(),_}function td(){let e=[],t=[],n=[],r=[],i=[],a=0;return{addBox(o,s,c,l,u,d,f,p,m=0){let h=l*.5,g=u*.5,_=d*.5,v=Math.cos(f),y=Math.sin(f),b=[[[0,0,1],[[-h,-g,_],[h,-g,_],[h,g,_],[-h,g,_]]],[[0,0,-1],[[h,-g,-_],[-h,-g,-_],[-h,g,-_],[h,g,-_]]],[[1,0,0],[[h,-g,_],[h,-g,-_],[h,g,-_],[h,g,_]]],[[-1,0,0],[[-h,-g,-_],[-h,-g,_],[-h,g,_],[-h,g,-_]]],[[0,1,0],[[-h,g,_],[h,g,_],[h,g,-_],[-h,g,-_]]],[[0,-1,0],[[-h,-g,-_],[h,-g,-_],[h,-g,_],[-h,-g,_]]]];for(let[l,u]of b){let d=l[0]*v+l[2]*y,f=-l[0]*y+l[2]*v,h=a;for(let i of u){let u=i[0]*v+i[2]*y,h=-i[0]*y+i[2]*v;e.push(o+u,s+i[1],c+h),t.push(d,l[1],f),n.push(p[0],p[1],p[2]),r.push(m),a++}i.push(h,h+1,h+2,h,h+2,h+3)}},addTube(o,s,c,l,u,d=0){let f=o.length;if(f<2)return;let p=a,m=[];for(let e=0;e<f;e++){let t=o[Math.max(0,e-1)],{right:n,up:r}=Wu(Vu(Fu(o[Math.min(f-1,e+1)],t))),i=e/(f-1),a=s+(c-s)*i**.72;m.push({p:o[e],right:n,up:r,rad:a,u:i})}for(let i=0;i<f;i++){let{p:o,right:s,up:c,rad:f,u:p}=m[i];for(let i=0;i<=l;i++){let m=i/l*Math.PI*2,h=Math.cos(m),g=Math.sin(m),_=s[0]*h+c[0]*g,v=s[1]*h+c[1]*g,y=s[2]*h+c[2]*g;e.push(o[0]+_*f,o[1]+v*f,o[2]+y*f),t.push(_,v,y),n.push(u[0],u[1],u[2]),r.push(d>=2?d+p*.99:d),a++}}let h=l+1;for(let e=0;e<f-1;e++)for(let t=0;t<l;t++){let n=p+e*h+t,r=p+(e+1)*h+t,a=p+(e+1)*h+t+1,o=p+e*h+t+1;i.push(n,r,o,r,a,o)}},addRing(e,t,n,r,i,a,o=0){let{right:s,up:c}=Wu(t),l=[];for(let t=0;t<=i;t++){let r=t/i*Math.PI*2;l.push([e[0]+(s[0]*Math.cos(r)+c[0]*Math.sin(r))*n,e[1]+(s[1]*Math.cos(r)+c[1]*Math.sin(r))*n,e[2]+(s[2]*Math.cos(r)+c[2]*Math.sin(r))*n])}this.addTube(l,r,r,6,a,o)},addParabolicArch(e,t,n,r,i,a,o,s,c=0){let l=Math.cos(t),u=Math.sin(t),d=[];d.push([e[0]-n*l,e[1]-r,e[2]+n*u]);for(let t=0;t<=o;t++){let r=-n+t/o*2*n,a=r/n,s=1.1+(i-1.1)*Math.max(0,1-a*a*.78);d.push([e[0]+r*l,e[1]+s,e[2]-r*u])}d.push([e[0]+n*l,e[1]-r,e[2]-n*u]),this.addTube(d,a,a,6,s,c)},toGeometry(){if(!i.length)return null;let a=new Nn;return a.setAttribute(`position`,new vn(new Float32Array(e),3)),a.setAttribute(`normal`,new vn(new Float32Array(t),3)),a.setAttribute(`aCol`,new vn(new Float32Array(n),3)),a.setAttribute(`aTag`,new vn(new Float32Array(r),1)),a.setIndex(new vn(new Uint32Array(i),1)),a.computeBoundingSphere(),a}}}function nd(e){if(!e||!e.length)return null;let t=[],n=[],r=[],i=[],a=[],o=[],s=0;for(let c of e){let e=Vu(c.dir||[0,-1,0]),l=c.height||8,u=c.yaw||0,d=[Math.cos(u),0,-Math.sin(u)],f=Lu(d,e);d=Vu([d[0]-e[0]*f,d[1]-e[1]*f,d[2]-e[2]*f]);let p=Vu(Ru(e,d)),m=c.topRX??c.topR??.45,h=c.topRZ??c.topR??.45,g=c.botRX??c.botR??2.8,_=c.botRZ??c.botR??2.8,v=c.col||[.94,.98,1],y=c.intensity??.11,b=s;for(let o=0;o<2;o++){let u=o,f=o===0?m:g,b=o===0?h:_,x=[c.top[0]+e[0]*(l*u),c.top[1]+e[1]*(l*u),c.top[2]+e[2]*(l*u)];for(let e=0;e<=12;e++){let o=e/12,c=o*Math.PI*2,l=Math.cos(c),m=Math.sin(c),h=x[0]+d[0]*(l*f)+p[0]*(m*b),g=x[1]+d[1]*(l*f)+p[1]*(m*b),_=x[2]+d[2]*(l*f)+p[2]*(m*b),S=Vu([d[0]*(l/Math.max(.15,f))+p[0]*(m/Math.max(.15,b)),d[1]*(l/Math.max(.15,f))+p[1]*(m/Math.max(.15,b)),d[2]*(l/Math.max(.15,f))+p[2]*(m/Math.max(.15,b))]);t.push(h,g,_),n.push(S[0],S[1],S[2]),r.push(o,u),i.push(v[0],v[1],v[2]),a.push(y),s++}}for(let e=0;e<12;e++){let t=b+e,n=b+13+e,r=b+13+e+1,i=b+e+1;o.push(t,n,i,n,r,i)}}if(!o.length)return null;let c=new Nn;return c.setAttribute(`position`,new vn(new Float32Array(t),3)),c.setAttribute(`normal`,new vn(new Float32Array(n),3)),c.setAttribute(`aUv`,new vn(new Float32Array(r),2)),c.setAttribute(`aColor`,new vn(new Float32Array(i),3)),c.setAttribute(`aIntensity`,new vn(new Float32Array(a),1)),c.setIndex(new vn(new Uint32Array(o),1)),c.computeBoundingSphere(),c}function rd(e,t){let n=td(),r=[],i=[],a=[.76,.56,.15],o=[.84,.62,.12],s=[.22,.29,.21],c=[.24,.2,.17],l=[.2,.23,.26],u=[.1,.12,.13],d=[.42,.41,.38],f=[.78,.79,.76],p=[.74,.79,.84],m=[.66,.11,.09],h=[.06,.065,.07],g=[.94,.98,1],_=[1,.88,.68],v=[1,.56,.14],y=[.16,.98,.42],b=[.18,.92,1],x=(e,t,n=1)=>{r.push({id:r.length,pos:e.slice(),col:[t[0]*n,t[1]*n,t[2]*n]})},S=(e,t,r,i,a)=>{let o=[];for(let n=0;n<=6;n++){let i=n/6,a=Hu(e,t,i);a[1]-=Math.sin(i*Math.PI)*r,o.push(a)}n.addTube(o,i,i,4,a,0)},C=(e,t,n=1)=>{if(t.shape.startsWith(`cheyenne`)){let r=e[0]-t.pos[0],i=e[2]-t.pos[2],a=Math.cos(-t.rotY),o=Math.sin(-t.rotY),s=r*a-i*o,c=r*o+i*a;return Math.abs(s)<t.halfW+n&&Math.abs(c)<t.halfL+n&&e[1]>t.pos[1]-t.floorH-n&&e[1]<t.pos[1]+t.archTop+n}return Bu(e,t.pos)<t.radius+n},w=t.id===3?6:12;for(let r of e.edges){if(r.isStub)continue;let o=e.rooms[r.a],p=e.rooms[r.b];if(r.isArched){let e=Fu(p.pos,o.pos),t=Math.max(1,Math.hypot(e[0],e[2])),r=e[0]/t,m=e[2]/t,y=Math.atan2(r,m),b=-m,C=r,w=e=>{let t=Math.cos(e.rotY),n=Math.sin(e.rotY);return Math.abs(r*t-m*n)*e.halfW+Math.abs(r*n+m*t)*e.halfL},T=w(o)+.35,E=t-(w(p)+.35);for(let e=0;e<2;e++){let i=Math.max(.02,Math.min(.98,(e===0?T:E)/t)),s=Hu(o.pos,p.pos,i),u=e===0?-1:1;n.addParabolicArch(s,y,6.24,6.5,5.44,.68,14,d,.2),n.addParabolicArch(s,y,5.92,6.5,5.12,.24,14,c,0);for(let t of[-1,1]){let i=s[0]+t*6.45*b,o=s[2]+t*6.45*C;if(n.addBox(i,s[1]-2.4,o,1.15,8,1.8,y,d,.2),n.addBox(s[0]+t*5.98*b,s[1]-5.75,s[2]+t*5.98*C,.3,1.45,1.55,y,a,.5),t===1){let t=y+(e===0?.3:-.3),i=s[0]+b*5.65+u*.92*r,a=s[2]+C*5.65+u*.92*m;n.addBox(i,s[1]-3.1,a,.4,6.2,2.65,t,l,0),n.addBox(i-b*.24,s[1]-2.9,a-C*.24,.16,.26,1.05,t,c,0)}let f=[s[0]+t*5.45*b,s[1]+2.35,s[2]+t*5.45*C];n.addBox(s[0]+t*5.78*b,s[1]+2.45,s[2]+t*5.78*C,.45,.2,.2,y,c,0),n.addBox(f[0],f[1],f[2],.24,.36,.24,y,_,1),t===-1&&x(f,_,.65)}n.addBox(s[0]+u*.45*r,s[1]+4.95,s[2]+u*.45*m,1.95,.72,.32,y,l,0)}if(E>T+6){let e=E-T,a=Math.max(3,Math.round(e/5.8)),d=Hu(o.pos,p.pos,T/t),w=Hu(o.pos,p.pos,E/t);for(let e of[-.82,-.46,0,.46,.82]){let t=e*5.3,r=1.05+3.87*Math.max(0,1-e*e*.78);n.addTube([[d[0]+b*t,d[1]+r,d[2]+C*t],[w[0]+b*t,w[1]+r,w[2]+C*t]],.18,.18,4,s,0)}n.addTube([[d[0],d[1]+4.3,d[2]],[w[0],w[1]+4.3,w[2]]],.54,.54,8,f,.7);let D=d;for(let d=1;d<=a;d++){let f=(T+d/a*e)/t,w=Hu(o.pos,p.pos,f);if(d<a){n.addParabolicArch(w,y,5.3,6.45,4.94,.34,14,d%2==0?s:c,0),n.addRing([w[0],w[1]+4.3,w[2]],[r,(p.pos[1]-o.pos[1])/t,m],.58,.07,8,l,0);for(let e of[-1,1]){let t=w[0]+e*2.3*b,r=w[2]+e*2.3*C,i=w[1]+3.4;n.addTube([[t,w[1]+4.55,r],[t,i+.12,r]],.035,.035,4,l,0),n.addBox(t,i+.08,r,.24,.14,2.85,y,l,0),n.addBox(t,i-.04,r,.15,.12,2.55,y,g,1)}let e=d%2==0?g:[.98,.92,.8];x([w[0],w[1]+3.2,w[2]],e,1.25),d%2==1&&i.push({top:[w[0],w[1]+3.3,w[2]],dir:[0,-1,0],height:7.4,topRX:2.1,topRZ:1.25,botRX:4.1,botRZ:2.6,yaw:y,col:e,intensity:.075});for(let e of[-1,1])n.addBox(w[0]+e*5.02*b,w[1]-6.38,w[2]+e*5.02*C,.24,.12,.55,y,_,1)}if(d%2==1){let e=Hu(D,w,.5);for(let t of[-1,1]){let r=t*5.34,i=e[0]+b*r,a=e[1]-.45,o=e[2]+C*r;n.addBox(i+t*.14*b,a,o+t*.14*C,.34,2.15,2.35,y,l,0),n.addBox(i+t*.06*b,a,o+t*.06*C,.1,1.72,1.92,y,v,1),n.addBox(i-t*.02*b,a,o-t*.02*C,.08,.55,.55,y,u,0);for(let e=-2;e<=2;e++)n.addBox(i-t*.08*b,a+e*.34,o-t*.08*C,.1,.13,2.02,y,l,0)}}for(let e of[-1,1]){let t=e*5.08;S([D[0]+b*t,D[1]-2.1,D[2]+C*t],[w[0]+b*t,w[1]-2.1,w[2]+C*t],.62,.095,h),S([D[0]+b*t,D[1]-2.65,D[2]+C*t],[w[0]+b*t,w[1]-2.65,w[2]+C*t],.78,.075,h);let n=e*2.35;S([D[0]+b*n,D[1]+3.5,D[2]+C*n],[w[0]+b*n,w[1]+3.5,w[2]+C*n],.42,.04,h)}D=w}}}else{let e=r.curvePts,i=-1,s=-1;for(let t=0;t<=24;t++){let n=t/24,r=Gu(e,n);!C(r,o,.5)&&!C(r,p,.5)&&(i<0&&(i=n),s=n)}(i<0||s<=i+.05)&&(i=.25,s=.75);let c=Math.max(2,Math.min(6,Math.round(Bu(o.pos,p.pos)/9.5))),l=r.tunnelR||5.4;for(let r=0;r<=c;r++){let o=i+r/c*(s-i),u=Gu(e,o),d=Vu(Fu(Gu(e,Math.min(1,o+.03)),u)),f=r===0||r===c,p=t.id<=2&&f;if(n.addRing(u,d,l+.15,f?.42:.3,w,p?a:t.darkSteel,p?.5:0),f||r%2==1){let e=r%2==1?t.trim:t.warmLight;n.addRing(u,d,l-.08,f?.11:.085,w,e,1),r%2==1&&x(u,e,1.05)}}}}for(let r of e.rooms)if(r.shape===`cheyenne_hangar`||r.shape===`cheyenne_cmd`){let C=Math.cos(r.rotY),w=Math.sin(r.rotY),T=(e,t,n)=>[r.pos[0]+e*C+n*w,r.pos[1]+t,r.pos[2]-e*w+n*C],E=(e,t,i,a,o,s,c,l=0)=>{let u=T(e,t,i);n.addBox(u[0],u[1],u[2],a,o,s,r.rotY,c,l)},D=(e,t,i,a,o,s,c,l,u=0)=>{let d=T(e,t,i);n.addBox(d[0],d[1],d[2],a,o,s,r.rotY+c,l,u)},O=t=>e.edges.some(n=>{if(n.a!==r.id&&n.b!==r.id)return!1;let i=e.rooms[n.a===r.id?n.b:n.a];if(!i)return!1;let a=i.pos[0]-r.pos[0],o=i.pos[2]-r.pos[2],s=a*C-o*w;return t<0?s<-8:s>8}),k=!!r.isCompromisedEntry,A=r.shape===`cheyenne_hangar`?[-.82,-.46,.46,.82]:[-.7,.7];for(let e=0;e<A.length;e++){let t=A[e]*r.halfL,i=r.pos[0]+w*t,a=r.pos[2]+C*t,o=r.rotY+(k&&e===0?.085:0),l=k?c:e%2==0?s:c;n.addParabolicArch([i,r.pos[1],a],o,r.halfW-.45,r.floorH,r.archTop-.45,.5,16,l,0)}for(let e of[-.74,-.4,0,.4,.74]){let t=e*(r.halfW-.5),i=1.1+(r.archTop-1.55)*Math.max(0,1-e*e*.78);n.addTube([T(t,i,-r.halfL*.9),T(t,i,r.halfL*.9)],.24,.24,4,k?c:s,0)}n.addTube([T(0,r.archTop-1.55,-r.halfL*.92),T(0,r.archTop-1.55,r.halfL*.92)],.88,.88,10,f,.7);for(let e of[-.65,-.22,.22,.65])n.addRing(T(0,r.archTop-1.55,e*r.halfL),[w,0,C],.93,.09,10,l,0);let j=r.shape===`cheyenne_hangar`?[-.64,-.22,.22,.64]:[-.55,0,.55],M=r.halfW*.34,N=r.archTop-2.65;for(let e=0;e<j.length;e++){let t=j[e]*r.halfL,a=k?e===1?[.85,.94,1]:v:e%2==0?g:[.98,.92,.8];for(let o of[-1,1]){let s=o*M,c=k&&e===0&&o===-1?-.75:0,u=k&&e===0&&o===-1?.16:0;n.addTube([T(s,r.archTop-1.2,t),T(s,N+.14+c,t)],.045,.045,4,l,0),D(s,N+.12+c,t,.34,.18,4.4,u,l,0),D(s,N-.04+c,t,.22,.14,4.1,u,k?a:g,1),e>0&&S(T(s,N+.14,j[e-1]*r.halfL),T(s,N+.14+c,t),.55,.045,h),i.push({top:T(s,N-.1+c,t),dir:[0,-1,0],height:Math.max(5.5,(N+r.floorH)*.72),topRX:.42,topRZ:1.95,botRX:2.35,botRZ:3.45,yaw:r.rotY+u,col:a,intensity:k?.105:.088})}x(T(0,N-.25,t),a,k?1.18:1.28)}if(r.shape===`cheyenne_hangar`){let t=r.archTop-4.1,g=[.56,.4,.12];E(0,t,-4.6,r.halfW*1.78,.82,.62,g,0),E(0,t,-6.4,r.halfW*1.78,.82,.62,g,0),E(0,t+.44,-5.5,r.halfW*1.65,.18,1.35,l,0),E(-(r.halfW-1),t-.62,0,.85,.6,r.halfL*1.75,c,0),E(+(r.halfW-1),t-.62,0,.85,.6,r.halfL*1.75,c,0),E(-4.2,t-.62,-5.5,2.7,1,2.3,l,0),E(-4.2,t-1.25,-5.5,1.1,.2,.45,_,1),n.addTube([T(-4.65,t-1.05,-5.5),T(-4.65,t-2.9,-5.5)],.055,.055,4,h,0),n.addTube([T(-3.75,t-1.05,-5.5),T(-3.75,t-2.9,-5.5)],.055,.055,4,h,0),E(-4.2,t-3.15,-5.5,1.8,.52,.82,a,.5);for(let e=0;e<4;e++){let n=-3+e*3.1,r=n+3.1;S(T(n,t-.45,-4.55),T(r,t-.45,-4.55),.78,.055,h)}let k=r.halfW-3.3,A=-r.halfL+6.8;E(k,-r.floorH+.34,A,4.9,.68,8.6,a,.5),E(k,-r.floorH+2.25,A,4.4,3.15,8,d,.2),E(k-2.24,-r.floorH+1.85,A+1.6,.18,2.25,1.45,l,0),E(k-2.3,-r.floorH+3.18,A+1.6,.16,.2,.48,_,1);for(let e=0;e<5;e++){let t=A-2.8+e*.32;n.addTube([T(k-2.28,-r.floorH+.6,t),T(k-2.28,-r.floorH+6.3,t)],.085,.085,5,s,0)}E(k-2.34,-r.floorH+2.1,A-.55,.34,1.15,.85,l,0),E(k-2.52,-r.floorH+2.45,A-.72,.06,.08,.08,y,1),E(k-2.52,-r.floorH+2.45,A-.54,.06,.08,.08,_,1);for(let e=0;e<4;e++){let t=A+3.35+e*.36;n.addTube([T(k-2.58,-r.floorH+.68,t),T(k-2.58,-r.floorH+2.28,t)],.14,.13,6,e%2==0?s:c,0)}E(k-2.58,-r.floorH+1.65,A+3.9,.38,.1,1.65,l,0),E(k-.25,-r.floorH+4.95,A,5.1,2.45,8.4,c,0),E(k-.35,-r.floorH+6.32,A,5.4,.35,8.8,l,0),E(k-2.74,-r.floorH+5,A,.16,1.22,6.6,[.1,.16,.19],0);for(let e of[-2.45,-1.1,.25,1.6,2.55])E(k-2.81,-r.floorH+4.92,A+e,.14,.64,.78,u,0),E(k-2.86,-r.floorH+4.94,A+e,.07,.44,.58,y,1),E(k-2.86,-r.floorH+4.66,A+e,.07,.07,.42,v,1);E(k-2.8,-r.floorH+5.52,A,.12,.12,6.4,[.76,.88,.86],1);for(let e of[-2.2,0,2.2])E(k-2.9,-r.floorH+5,A+e,.24,1.28,.18,l,0);E(k-2.82,-r.floorH+4.22,A,.22,.2,6.6,_,1),x(T(k-3.6,-r.floorH+4.8,A),_,.7),n.addTube([T(k,-r.floorH+6.5,A-1.5),T(k,-r.floorH+9.2,A-1.5)],.09,.045,5,l,0),E(k,-r.floorH+9.25,A-1.5,.26,.26,.26,[1,.22,.1],1);let j=k-1.25,M=A+5.35;for(let e=0;e<2;e++){let t=M+e*1.28;E(j,-r.floorH+.16,t,.96,.14,.96,l,0);for(let e of[-.36,.36])for(let n of[-.36,.36])E(j+e,-r.floorH+.06,t+n,.12,.12,.12,h,0);n.addTube([T(j,-r.floorH+.22,t),T(j,-r.floorH+2.05,t)],.38,.38,10,p,0),n.addTube([T(j,-r.floorH+2.05,t),T(j,-r.floorH+2.32,t)],.38,.16,10,f,.7),n.addRing(T(j,-r.floorH+1.55,t),[0,1,0],.41,.045,10,a,.5),n.addRing(T(j,-r.floorH+2.38,t),[0,1,0],.22,.035,8,l,0),n.addTube([T(j+.46,-r.floorH+.24,t-.26),T(j+.52,-r.floorH+1.85,t-.26)],.035,.035,4,l,0),n.addTube([T(j+.46,-r.floorH+.24,t+.26),T(j+.52,-r.floorH+1.85,t+.26)],.035,.035,4,l,0)}let N=k-2.36,P=A+4.45;E(N,-r.floorH+1.45,P,.48,1.65,1.08,m,0),E(N-.25,-r.floorH+1.62,P,.06,.72,.68,[.58,.68,.72],0),E(N-.26,-r.floorH+1.38,P+.36,.08,.34,.07,p,0),E(N-.18,-r.floorH+2.42,P,.18,.22,.22,[1,.16,.08],1);for(let e=0;e<2;e++){let t=P+.82+e*.34;n.addTube([T(N+.05,-r.floorH+.05,t),T(N+.05,-r.floorH+1.55,t)],.13,.12,6,m,0),E(N+.05,-r.floorH+1.62,t,.12,.16,.12,l,0)}let F=-r.halfW+2.5,I=-r.halfL+6.8;E(F+1.35,-r.floorH+1.15,I,.55,2.3,8,d,.2),E(F,-r.floorH+4.2,I,3.2,.32,8.2,l,0),E(F+1.52,-r.floorH+4.95,I,.12,.12,8.2,g,0);for(let e of[-3.6,0,3.6])E(F+1.4,-r.floorH+2.1,I+e,.28,4.2,.28,c,0);S(T(F+1.68,-r.floorH+2,I-3.6),T(F+1.68,-r.floorH+2,I+3.6),.72,.11,h),S(T(F+1.68,-r.floorH+1.55,I-3.6),T(F+1.68,-r.floorH+1.55,I+3.6),.86,.08,h),E(F+3.4,-r.floorH+.22,I+2.8,2.6,.44,.55,d,.2),E(k-4.4,-r.floorH+.22,A+2.8,2.6,.44,.55,d,.2),E(F-.1,-r.floorH+.95,I-1.8,2.1,1.9,2.7,s,0),E(F+.1,-r.floorH+.7,I+1.8,1.75,1.4,2.3,g,0),E(F+1.05,-r.floorH+1.15,I+1.8,.16,.26,.45,_,1);let L=O(-1),R=O(1);if(!L){let e=-(r.halfW-6),t=.14,i=Math.cos(t),d=Math.sin(t),f=(t,n,a)=>[e+t*i+a*d,-r.floorH+n,-1.6-t*d+a*i],p=(e,n,r,i,a,o,s,c=0)=>{let l=f(e,n,r);D(l[0],l[1],l[2],i,a,o,t,s,c)};p(0,.62,0,1.78,.66,3.25,o,0),p(0,1.04,-.78,1.56,.34,1.42,o,0),p(0,.94,-1.52,1.18,.42,.12,u,0),p(0,.56,1.66,1.82,.56,.28,a,.5),p(0,.48,-1.64,1.8,.32,.22,l,0),p(0,1.02,.72,.78,.32,.64,s,0),p(0,1.32,.96,.74,.54,.16,s,0);let m=f(0,.96,.04),g=f(0,1.56,.32);n.addTube([T(...m),T(...g)],.055,.045,5,l,0),n.addRing(T(...g),[Math.sin(r.rotY+t)*.42,.9,Math.cos(r.rotY+t)*.42],.22,.032,8,h,0),p(0,1.16,.04,.52,.14,.24,u,0),p(.1,1.24,.06,.14,.04,.1,y,1);for(let e of[-.94,.94])for(let t of[-1.05,1.02]){let r=f(e-Math.sign(e)*.14,.34,t),i=f(e+Math.sign(e)*.14,.34,t);n.addTube([T(...r),T(...i)],.34,.34,8,h,0),p(e+Math.sign(e)*.14,.34,t,.06,.24,.24,o,0)}for(let e of[-.58,.58])p(e,.92,-1.62,.24,.18,.12,_,1);p(-.62,1.38,1.28,.16,.22,.16,v,1);let S=f(0,.42,-1.68),O=f(0,.34,-3.95);n.addTube([T(...S),T(...O)],.065,.055,5,o,0),n.addRing(T(...O),[0,1,0],.14,.035,8,l,0);let k=-(r.halfW-5.7),A=4.5;for(let e of[-.88,.88])E(k+e,-r.floorH+.05,A,.14,.1,5.8,c,0);E(k,-r.floorH+.42,A,2.25,.34,4.35,l,0);for(let e of[-2.18,2.18])E(k,-r.floorH+.42,A+e,2.3,.38,.22,a,.5);for(let e of[-.88,.88])for(let t of[-1.45,0,1.45])n.addTube([T(k+e-.1,-r.floorH+.2,A+t),T(k+e+.1,-r.floorH+.2,A+t)],.2,.2,8,c,0);for(let e of[-1.15,1.15])E(k,-r.floorH+.84,A+e,1.95,.54,.42,s,0);n.addTube([T(k,-r.floorH+1.48,2.75),T(k,-r.floorH+1.48,6.25)],.78,.78,12,l,0),n.addTube([T(k,-r.floorH+1.48,2.55),T(k,-r.floorH+1.48,2.7800000000000002)],.62,.78,10,c,0),n.addTube([T(k,-r.floorH+1.48,6.22),T(k,-r.floorH+1.48,6.45)],.78,.62,10,c,0);for(let e of[-1.42,-.72,0,.72,1.42]){let t=Math.abs(e)>1;n.addRing(T(k,-r.floorH+1.48,A+e),[w,0,C],.84,.085,12,t?a:c,t?.5:0)}for(let e of[-.36,.36])E(k+.76,-r.floorH+1.54,A+e,.14,.34,.46,u,0),E(k+.82,-r.floorH+1.54,A+e,.06,.22,.34,b,1);E(k+.92,-r.floorH+.92,6.22,.28,.48,.34,l,0),E(k+1.06,-r.floorH+1.02,6.22,.05,.16,.22,y,1),x(T(k+1.4,-r.floorH+1.65,A),b,.34)}for(let e of[-1,1]){if(e<0&&L||e>0&&R)continue;let t=e*(r.halfW-.52);for(let n of[6.5,11.8]){E(t+e*.16,2.2,n,.36,2.4,2.8,l,0),E(t+e*.04,2.2,n,.1,1.95,2.35,v,1),E(t-e*.04,2.2,n,.08,.65,.65,u,0);for(let r=-2;r<=2;r++)E(t-e*.1,2.2+r*.38,n,.1,.14,2.48,l,0)}}if((r.role===`entry`||r.role===`start`)&&!e.edges.some(t=>{if(t.a!==r.id&&t.b!==r.id)return!1;let n=e.rooms[t.a===r.id?t.b:t.a];return n&&n.pos[2]-r.pos[2]>8})){let e=r.halfL-1.35,t=12.6,o=-r.floorH+t*.5;E(-11.649999999999999,o+.35,e-.55,2.7,13.799999999999999,2.1,d,.2),E(11.649999999999999,o+.35,e-.55,2.7,13.799999999999999,2.1,d,.2),E(0,-r.floorH+t+1.05,e-.65,25.999999999999996,2.2,2.3,d,.2),E(-11.649999999999999,-r.floorH+.95,e-1.55,2.4,1.9,.32,a,.5),E(11.649999999999999,-r.floorH+.95,e-1.55,2.4,1.9,.32,a,.5),E(-11.249999999999998,-r.floorH+.65,e-2.35,.72,1.3,.72,a,.5),E(11.249999999999998,-r.floorH+.65,e-2.35,.72,1.3,.72,a,.5),E(0,-r.floorH+t+2.35,e-1.15,r.halfW*1.65,.65,1.15,l,0);for(let i of[-1,1])n.addTube([T(i*13.8,-r.floorH+t+2.35,e-1.55),T(i*2.2,-r.floorH+t+2.35,e-1.55)],.36,.3,8,c,0),E(i*7.8,-r.floorH+t+2.35,e-1.45,1.85,1.25,1.25,s,0);for(let n of[-1,1]){let i=n*5.319999999999999;E(i,o,e-.15,10.2,t,.95,l,0),E(i,o+.4,e-.52,9.1,10.399999999999999,.36,s,0);for(let t of[1.85,5.1,8.35,11.45])E(i,-r.floorH+t,e-.78,10.299999999999999,.58,.56,c,0);for(let t of[-3.4,0,3.4])E(i+t,o+.4,e-.76,.48,11.2,.52,l,0);E(i,-r.floorH+.75,e-.8,10.049999999999999,1.45,.42,a,.5),E(n*10.799999999999999,-r.floorH+t-1.2,e-1.75,.58,.58,.45,l,0),E(n*10.799999999999999,-r.floorH+t-1.2,e-2.02,.34,.44,.26,[1,.58,.14],1)}E(0,o,e-.72,.52,t,.78,[.14,.16,.18],0);for(let t of[2.6,5.8,9,11.1])E(0,-r.floorH+t,e-1.05,2.35,.52,.48,g,0),E(0,-r.floorH+t,e-1.28,.65,.68,.28,l,0);E(0,-r.floorH+.06,e-1.1,24.299999999999997,.14,.55,l,0);for(let n of[-6,6])E(n,-r.floorH+t+.35,e-1.85,1.8,.24,.55,l,0),E(n,-r.floorH+t+.18,e-1.85,1.5,.16,.36,_,1),x(T(n,-r.floorH+t-.5,e-2.6),_,.92),i.push({top:T(n,-r.floorH+t+.08,e-1.85),dir:[0,-.94,.34],height:11.5,topRX:.95,topRZ:.45,botRX:4.4,botRZ:2.8,yaw:r.rotY,col:_,intensity:.115})}}else if(r.shape===`cheyenne_cmd`){if(k){for(let e of[-1,1]){let t=e*(r.halfW-1.95),i=r.halfL-4.4;for(let e of[-1.6,1.6])n.addTube([T(t,-r.floorH,i+e),T(t,-r.floorH+1.05,i+e)],.42,.34,6,c,0),n.addRing(T(t,-r.floorH+.52,i+e),[0,1,0],.46,.09,8,a,.5);let o=e*.09;D(t,-r.floorH+3.25,i,2.7,4.4,4.8,o,l,0),D(t,-r.floorH+5.65,i,2.9,.42,5.1,o,c,0),D(t-e*1.38,-r.floorH+3.4,i,.14,1.05,3.2,o,u,0);for(let n of[-.95,0,.95])D(t-e*1.44,-r.floorH+3.42,i+n,.07,.44,.58,o,n===0?v:y,1);E(e*(r.halfW-.65),1.85,0,.42,.46,.42,l,0),E(e*(r.halfW-.92),1.85,0,.24,.36,.24,v,1),x(T(e*(r.halfW-2.2),1.85,0),v,.85),S(T(e*(r.halfW-1.2),r.archTop-2.4,-r.halfL*.45),T(e*(r.halfW-1.4),r.archTop-3.8,r.halfL*.35),1.45,.075,h)}let e=-r.halfL+.65;n.addParabolicArch(T(0,0,e),r.rotY,5.95,r.floorH,5.45,.44,12,c,0);for(let t of[-1,1])E(t*6.4,-r.floorH+1.15,e,.95,2.3,1.1,a,.5),E(t*5.75,2.4,e+.35,.28,.38,.28,v,1)}else{for(let e of[-1,1]){let i=e*10.3,o=-9.8;for(let e of[-1.7,1.7])for(let t of[-2.3,2.3])n.addTube([T(i+e,-r.floorH,o+t),T(i+e,-r.floorH+1.35,o+t)],.5,.42,6,c,0),n.addRing(T(i+e,-r.floorH+.65,o+t),[0,1,0],.54,.11,8,a,.5);E(i,-r.floorH+4.1,o,4.6,5.5,6.4,l,0),E(i,-r.floorH+7.1,o,4.9,.52,6.8,c,0),E(i,-r.floorH+7.8,o,2.6,.95,3.2,t.steel,0);for(let t=0;t<4;t++)n.addTube([T(i-e*2.36,-r.floorH+1.2,-8+t*.3),T(i-e*2.36,-r.floorH+7,-8+t*.3)],.08,.08,5,s,0);E(i-e*2.3,-r.floorH+3,-10.4,.14,.94,3.6,[.1,.16,.19],0),E(i-e*2.3,-r.floorH+5.2,-10.4,.14,.94,3.6,[.16,.14,.11],0);for(let t of[-1.25,-.4,.45,1.25])E(i-e*2.36,-r.floorH+2.98,-10.4+t,.08,.42,.56,y,1),E(i-e*2.36,-r.floorH+5.18,-10.4+t,.08,.42,.56,Math.abs(t)<.6?y:_,1);for(let t of[-1.2,0,1.2])E(i-e*2.4,-r.floorH+3,-10.4+t,.22,.98,.16,l,0),E(i-e*2.4,-r.floorH+5.2,-10.4+t,.22,.98,.16,l,0);x(T(i-e*3.2,-r.floorH+4,o),_,.72)}E(0,6.4,-9.8,16.4,2.2,3.2,l,0),E(0,6.4,-8.18,10.2,1.35,.14,[.1,.16,.2],0);for(let e of[-3.6,-1.8,0,1.8,3.6])E(e,6.38,-8.12,1.15,.74,.08,e===0?b:y,1);for(let e of[-2.7,-.9,.9,2.7])E(e,6.4,-8.08,.16,1.4,.2,l,0);E(0,7.22,-8.15,10.4,.2,.22,_,1),E(0,5.22,-9.8,16.8,.32,3.4,a,.5)}}}else if(r.shape===`cheyenne_jct`){let e=r.pos[1]+5.95;n.addBox(r.pos[0],e,r.pos[2],14.5,.44,.82,0,c,0),n.addBox(r.pos[0],e,r.pos[2],.82,.44,14.5,0,c,0),n.addBox(r.pos[0],e-.34,r.pos[2],3.8,.32,3.8,0,l,0),n.addBox(r.pos[0],e-.54,r.pos[2],2.9,.14,2.9,0,g,1),x([r.pos[0],e-.75,r.pos[2]],g,1.55),i.push({top:[r.pos[0],e-.62,r.pos[2]],dir:[0,-1,0],height:10.2,topRX:1.55,topRZ:1.55,botRX:4.8,botRZ:4.8,yaw:0,col:g,intensity:.095});for(let e of[-1,1])for(let t of[-1,1]){let i=r.pos[0]+e*7.8,o=r.pos[2]+t*7.8;n.addBox(i,r.pos[1]-r.floorH+.85,o,1.35,1.7,1.35,0,d,.2),n.addBox(i,r.pos[1]-r.floorH+1.82,o,1.25,.28,1.25,0,a,.5),n.addBox(i,r.pos[1]-r.floorH+2.12,o,.42,.32,.42,0,_,1)}}else r.isBoxCavern||(n.addRing([r.pos[0],r.pos[1]-r.floorH*.68,r.pos[2]],[0,1,0],r.radius*.56,.36,14,t.darkSteel,0),n.addRing([r.pos[0],r.pos[1]-r.floorH*.64,r.pos[2]],[0,1,0],r.radius*.53,.1,14,t.trim,1)),x([r.pos[0],r.pos[1]+2.8,r.pos[2]],t.warmLight,1.35);return{geo:n.toGeometry(),volGeo:nd(i),fixtures:r}}function id(e,t,n=-.55){let r=e.slice();for(let e=0;e<5;e++){let e=t.evalFullSDF(r[0],r[1],r[2])-n;if(Math.abs(e)<.25)break;let[i,a,o]=t.evalGrad(r[0],r[1],r[2]);r[0]+=i*e*.65,r[1]+=a*e*.65,r[2]+=o*e*.65}return r}function ad(e,t,n,r){let i=Ku(r*97+n.id*419),a=td(),o=n.id>=4?[.96,.24,.38]:[1,.22,.08];for(let r of e.rooms){if(r.shape.startsWith(`cheyenne`)||r.isBoxCavern)continue;let e=r.radius,s=n.id>=4?4:3;for(let n=0;n<s;n++){let c=n/s*Math.PI*2+(i()-.5)*.45,l=(.48+i()*.45)*Math.PI*(i()>.5?1:-1),u=[];for(let i=0;i<=5;i++){let a=i/5,o=c+l*a+Math.sin(a*Math.PI*2.2+n)*.24,s=r.pos[1]-r.floorH*.9+a*(r.floorH+r.archTop*.72),d=e*(.92-(Math.abs(a-.5)*1.4)**2*.14);u.push(id([r.pos[0]+Math.cos(o)*d,s,r.pos[2]+Math.sin(o)*d],t,i===0?.45:i===5?-1.4:-.55))}let d=[];for(let e=0;e<=12;e++)d.push(Gu(u,e/12));let f=.78+i()*.34;a.addTube(d,f,.14,5,o,2)}}return a.toGeometry()}function od(e){let n=1/0,r=-1/0,a=1/0,s=-1/0,c=1/0,l=-1/0;for(let t of e.prims)t.minX<n&&(n=t.minX),t.maxX>r&&(r=t.maxX),t.minY<a&&(a=t.minY),t.maxY>s&&(s=t.maxY),t.minZ<c&&(c=t.minZ),t.maxZ>l&&(l=t.maxZ);n-=4,r+=4,a-=4,s+=4,c-=4,l+=4;let u=Math.max(8,r-n),d=Math.max(8,s-a),f=Math.max(8,l-c),p=Math.max(24,Math.min(92,Math.round(u/2.2))),m=Math.max(20,Math.min(52,Math.round(d/1.9))),h=Math.max(24,Math.min(92,Math.round(f/2.2))),g=new Uint8Array(p*m*h),v=u/p,y=d/m,b=f/h,x=0;for(let t=0;t<h;t++){let r=c+(t+.5)*b;for(let t=0;t<m;t++){let i=a+(t+.5)*y;for(let t=0;t<p;t++){let a=n+(t+.5)*v,o=-e.evalBaseSDF(a,i,r),s=Math.max(0,Math.min(1,o/18*.5+.5));g[x++]=s*255+.5|0}}}let S=new tt(g,p,m,h);return S.format=_,S.type=o,S.minFilter=i,S.magFilter=i,S.wrapS=t,S.wrapT=t,S.wrapR=t,S.unpackAlignment=1,S.needsUpdate=!0,{tex:S,min:new K(n,a,c),invSize:new K(1/u,1/d,1/f)}}var sd=`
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
`,cd=`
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
`,ld=`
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
`,ud=`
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
`,dd=`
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
`,fd=`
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
`;function pd(e){let t=qu[e.floor]||qu[1],n=e.floor===1,r=e.floor===2,i=Zu(e),a=Qu(i,t,n),o=ed(a,n?2.4:2.6,n),s=od(a),c=rd(i,t),l=t.tendrilsOn?ad(i,a,t,e.seed||1986):null,u=c.fixtures.length?c.fixtures:i.rooms.map((e,n)=>({id:n,pos:[e.pos[0],e.pos[1]+2.5,e.pos[2]],col:t.warmLight.slice()})),d=u.map(e=>e.col.slice()),f=e.anomaly,p=r&&f&&f.bay5Room&&f.bay5Room.pos?[...f.bay5Room.pos]:f&&f.doorPos?[...f.doorPos]:e.sealPos?[...e.sealPos]:e.portalPos?[...e.portalPos]:[...i.rooms[i.rooms.length-1]?.pos||[0,0,0]],m=null,h=e=>{m=typeof e==`function`?e:null},g=Array.from({length:16},()=>new K(0,9999,0)),_=Array.from({length:16},()=>new K(0,0,0)),v=new zi({glslVersion:F,vertexShader:sd,fragmentShader:cd,side:0,uniforms:{uTime:{value:0},uSdfTex:{value:s.tex},uSdfMin:{value:s.min},uSdfInvSize:{value:s.invSize},uRockA:{value:new K(...t.rockA)},uRockB:{value:new K(...t.rockB)},uRockStrata:{value:new K(...t.rockStrata)},uOrgA:{value:new K(...t.orgA)},uOrgB:{value:new K(...t.orgB)},uTrim:{value:new K(...t.trim)},uWarmLight:{value:new K(...t.warmLight)},uFogColor:{value:new K(...t.fog)},uCamPos:{value:new K},uCamFwd:{value:new K(0,0,-1)},uEntryPos:{value:new K(...i.entryPos||[0,0,0])},uFlarePos:{value:new K(0,-999,0)},uFlareInt:{value:0},uOrganicMix:{value:t.organicPct/100},uEmberFloor:{value:t.emberFloor},uPulse:{value:t.pulse},uIsCheyenne:{value:+!!n},uEntryBlendMode:{value:+!!r},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:g},uLightCols:{value:_}}}),y=new zi({glslVersion:F,vertexShader:ld,fragmentShader:ud,side:2,uniforms:{uTime:{value:0},uSdfTex:{value:s.tex},uSdfMin:{value:s.min},uSdfInvSize:{value:s.invSize},uCamPos:{value:new K},uCamFwd:{value:new K(0,0,-1)},uFogColor:{value:new K(...t.fog)},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:g},uLightCols:{value:_}}}),b=null,x=null,S=new At,C=new Y(o,v);if(C.frustumCulled=!1,S.add(C),c.geo){let e=new Y(c.geo,y);e.frustumCulled=!1,S.add(e)}if(l){let e=new Y(l,y);e.frustumCulled=!1,S.add(e)}return c.volGeo&&(b=new zi({glslVersion:F,vertexShader:dd,fragmentShader:fd,transparent:!0,depthWrite:!1,depthTest:!0,side:2,blending:5,blendEquation:100,blendSrc:201,blendDst:201,blendEquationAlpha:100,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{uTime:{value:0},uCamPos:{value:new K},uHorizonBend:{value:0}}}),x=new Y(c.volGeo,b),x.frustumCulled=!1,x.renderOrder=12,S.add(x)),{group:S,volMesh:x,sdfField:a,graph:i,fixtures:u,baseFixtureCols:d,breachPos:p,setFixtureFlickerFn:h,bgColor:t.bg,hasCheyenneFloors:n||r,updateFrame:(e,t,n,r,i,a=0)=>{if(m)for(let e=0;e<u.length;e++){let t=m(e,n,u[e],d[e]);if(typeof t==`number`&&Number.isFinite(t)){let n=d[e];u[e].col[0]=n[0]*t,u[e].col[1]=n[1]*t,u[e].col[2]=n[2]*t}}let o=e[0],s=e[1],c=e[2],l=u.slice().sort((e,t)=>(e.pos[0]-o)**2+(e.pos[1]-s)**2+(e.pos[2]-c)**2-((t.pos[0]-o)**2+(t.pos[1]-s)**2+(t.pos[2]-c)**2)),f=Math.min(16,l.length);for(let e=0;e<16;e++){let t=l[e];t?(g[e].set(t.pos[0],t.pos[1],t.pos[2]),_[e].set(t.col[0],t.col[1],t.col[2])):(g[e].set(0,9999,0),_[e].set(0,0,0))}v.uniforms.uTime.value=n,v.uniforms.uCamPos.value.set(o,s,c),v.uniforms.uCamFwd.value.set(t[0],t[1],t[2]),v.uniforms.uFlarePos.value.set(r[0],r[1],r[2]),v.uniforms.uFlareInt.value=i,v.uniforms.uHorizonBend.value=a,v.uniforms.uLightCount.value=f,y.uniforms.uTime.value=n,y.uniforms.uCamPos.value.set(o,s,c),y.uniforms.uCamFwd.value.set(t[0],t[1],t[2]),y.uniforms.uHorizonBend.value=a,y.uniforms.uLightCount.value=f,b&&(b.uniforms.uTime.value=n,b.uniforms.uCamPos.value.set(o,s,c),b.uniforms.uHorizonBend.value=a)},dispose:()=>{o.dispose(),c.geo&&c.geo.dispose(),c.volGeo&&c.volGeo.dispose(),l&&l.dispose(),s.tex.dispose(),v.dispose(),y.dispose(),b&&b.dispose()}}}var md=`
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
}`;function hd({mode:e=0,baseColor:t=[.78,.76,.72],darkColor:n=[.34,.35,.39],emberStrength:r=0,peristalsis:i=0,warp:a=0,nerveStrength:o=0,side:s=0}={}){return new zi({side:s,uniforms:{uTime:{value:0},uMode:{value:e},uBaseColor:{value:new K(...t)},uDarkColor:{value:new K(...n)},uEmberStrength:{value:r},uPeristalsis:{value:i},uWarp:{value:a},uHorizonBend:{value:0},uNerveStrength:{value:o},uShipLightPos:{value:new K(0,0,-2)},uFlarePos:{value:new K(0,-999,0)},uFlareInt:{value:0},uHellLightPos:{value:new K(0,-18,-140)}},vertexShader:md,fragmentShader:`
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
}`})}function gd(){return new zi({side:2,uniforms:{uTime:{value:0}},vertexShader:md,fragmentShader:`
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
}`})}function _d(){return new zi({side:2,uniforms:{uTime:{value:0}},vertexShader:`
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
}`})}function vd(){return new zi({side:2,uniforms:{uTime:{value:0},uStabilized:{value:0}},vertexShader:`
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
}`})}function yd(){return new zi({uniforms:{uTime:{value:0},uMorph:{value:.7}},vertexShader:`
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
}`})}function bd(){return new zi({uniforms:{uTime:{value:0}},vertexShader:`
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
}`})}function xd(){let e=hd({mode:0,baseColor:[.82,.8,.76],darkColor:[.46,.48,.52],side:2}),t=hd({mode:0,baseColor:[.8,.78,.74],darkColor:[.42,.44,.48],side:1}),n=hd({mode:1,baseColor:[.62,.58,.54],darkColor:[.24,.23,.26],emberStrength:.55,peristalsis:.18,warp:.22,side:2}),r=hd({mode:1,baseColor:[.58,.54,.52],darkColor:[.22,.21,.24],emberStrength:.75,peristalsis:.22,warp:.28,side:1}),i=hd({mode:2,baseColor:[.64,.6,.56],darkColor:[.22,.2,.23],emberStrength:.5,peristalsis:.48,warp:.55,side:2}),a=hd({mode:2,baseColor:[.62,.58,.54],darkColor:[.2,.18,.22],emberStrength:.55,peristalsis:.58,warp:.68,side:1}),o=hd({mode:2,baseColor:[.58,.54,.5],darkColor:[.18,.16,.2],emberStrength:.28,peristalsis:.35,warp:.4,side:0}),s=hd({mode:3,baseColor:[.78,.3,.38],darkColor:[.36,.06,.15],peristalsis:1.05,warp:1.15,nerveStrength:1.35,side:2}),c=hd({mode:3,baseColor:[.8,.32,.4],darkColor:[.34,.05,.14],peristalsis:1.12,warp:1.22,nerveStrength:1.45,side:1}),l=hd({mode:3,baseColor:[.86,.26,.44],darkColor:[.28,.04,.18],emberStrength:.4,peristalsis:1.45,warp:1.55,nerveStrength:1.75,side:2}),u=hd({mode:3,baseColor:[.88,.28,.46],darkColor:[.26,.04,.16],emberStrength:.45,peristalsis:1.52,warp:1.62,nerveStrength:1.85,side:1}),d=gd(),f=_d(),p=vd(),m=yd(),h=bd(),g=Ou(0xf4fcff,2536703,1.85),_=Ou(0xfff4d0,0xff6e14,1.8),v=Ou(0xd4fff2,1108136,1.85),y=Ou(0xffe0c8,0xff2808,1.75),b=new Gn({color:131845}),x=[e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v,y],S=[e,t,n,r,i,a,o,s,c,l,u];return{apron:new Vi({color:0xded9cd,roughness:.85,metalness:.08}),concrete:new Vi({color:0xc8c3b8,roughness:.82,metalness:.12}),concreteIn:new Vi({color:0xc0bbb0,roughness:.82,metalness:.12,side:1}),concreteDbl:new Vi({color:0xc0bbb0,roughness:.82,metalness:.12,side:2}),darkSteel:new Vi({color:6450300,roughness:.34,metalness:.72}),obsidian:new Vi({color:3093570,roughness:.24,metalness:.82}),wroughtIron:new Vi({color:2631214,roughness:.42,metalness:.68}),jetHull:new Vi({color:0xd0d6df,roughness:.36,metalness:.54}),beacon:new Gn({color:65416}),enemyEye:new Gn({color:2293674}),hellEmber:new Gn({color:0xff2205}),lanceBoltMat:g,prismBoltMat:_,orbRingMat:v,enemyPlasmaMat:y,blackHoleMat:b,industrial:e,industrialIn:t,basalt:n,basaltIn:r,gothicStone:i,gothicStoneIn:a,gothicStoneSolid:o,vascular:s,vascularIn:c,livingCore:l,livingCoreIn:u,magma:d,hellfireFlame:f,hellPortal:p,wallEye:m,tendril:h,animatedMaterials:x,surfaceMaterials:S}}function Sd(e,t=1){let n=new At,r=new Y(new Jr(.62,3.6,6),e.jetHull);r.rotation.x=-Math.PI/2,r.position.set(0,.2,-3.4),n.add(r);let i=new Y(new X(2.3,.72,4.6),e.jetHull);i.position.set(0,.15,.2),n.add(i);for(let t of[-.95,.95]){let r=new Y(new qr(.46,.52,4.2,8),e.darkSteel);r.rotation.x=Math.PI/2,r.position.set(t,.05,1.1),n.add(r);let i=new Y(new X(.14,1.45,1.55),e.jetHull);i.position.set(t*1.05,.95,2.25),i.rotation.z=t>0?-.18:.18,n.add(i)}for(let t of[-1,1]){let r=new Y(new X(3.8,.14,1.45),e.jetHull);r.position.set(t*2.5,.22,.45),r.rotation.y=t*-.46,n.add(r);let i=new Y(new X(1.7,.1,.9),e.jetHull);i.position.set(t*1.75,.05,2.55),i.rotation.y=t*-.35,n.add(i)}let a=new Y(new Oi(.55,8,6),e.obsidian);return a.scale.set(.85,.65,2.4),a.position.set(0,.65,-1.45),n.add(a),n.scale.setScalar(t),n}function Cd(e,t,n,r,i,a,o){let s=new At;for(let o of[-1,1]){let c=Math.max(1,t),l=new Y(new X(i,c,r),a);l.position.set(o*e,c*.5,0),s.add(l);for(let c=0;c<7;c++){let l=c/7,u=(c+1)/7,d=o*e*Math.cos(l*Math.PI*.5),f=t+(n-t)*Math.sin(l*Math.PI*.5)**.78,p=o*e*Math.cos(u*Math.PI*.5),m=t+(n-t)*Math.sin(u*Math.PI*.5)**.78,h=new Y(new X(Math.hypot(p-d,m-f)+.18,i*.88,r*.92),a);h.position.set((d+p)*.5,(f+m)*.5,0),h.rotation.z=Math.atan2(m-f,p-d),s.add(h)}}let c=new Y(new Ti(i*.85,0),o);return c.position.set(0,n-.15,0),s.add(c),s}function wd(e,t,n,r){let i=new At,a=new Y(new qr(e*.92,e,t-2.4,8),n);i.add(a);let o=new Y(new X(e*2.5,1.4,e*2.5),n);o.position.y=-t*.5+.7,i.add(o);let s=new Y(new X(e*2.7,1.3,e*2.7),n);s.position.y=t*.5-.65,i.add(s);let c=new Y(new ki(e*1.06,.14,6,8),r);return c.rotation.x=Math.PI/2,c.position.y=t*.25,i.add(c),i}function Td(e,t,n){let r=new At,i=Math.max(3,Math.floor(e/1.1));for(let n=0;n<i;n++){let a=new Y(new ki(.22,.055,5,8),t);a.position.y=-n*(e/i),a.rotation.y=n%2*(Math.PI/2),r.add(a)}let a=-e,o=new Y(new qr(1.25,.55,.95,6),t);o.position.y=a,r.add(o);for(let e=0;e<6;e++){let n=e/6*Math.PI*2,i=new Y(new Jr(.11,.85,4),t);i.position.set(Math.cos(n)*1.15,a+.65,Math.sin(n)*1.15),r.add(i)}let s=new Y(new Jr(.88,2.35,7,4),n);return s.position.y=a+1.35,r.add(s),r}function Ed(e,t){let n=new At;if(e===2){let e=new Y(new Ti(1.45,0),t.wroughtIron);n.add(e);let r=new Y(new ki(2.15,.16,6,12),t.obsidian);n.add(r);for(let e of[-1,1]){let r=new Y(new Jr(.32,2.3,5),t.wroughtIron);r.position.set(e*1.15,1.35,.15),r.rotation.z=e*-.58,n.add(r);let i=new Y(new X(.28,2.8,.85),t.obsidian);i.position.set(e*2.1,-.1,-.35),i.rotation.z=e*.32,n.add(i)}let i=new Y(new Ti(.58,0),t.hellEmber);i.position.set(0,0,1.15),n.add(i)}else{let r=new Y(new Ti(1.42,0),t.obsidian),i=new Y(new X(.55,.48,1.85),t.darkSteel);i.position.set(-1.35,0,0);let a=new Y(new X(.55,.48,1.85),t.darkSteel);a.position.set(1.35,0,0);let o=new Y(new Oi(.45,8,6),t.enemyEye);if(o.position.set(0,0,1.05),n.add(r,i,a,o),e===1){let e=new Y(new X(.22,1.9,1.1),t.darkSteel);e.position.set(0,1.1,-.2),n.add(e)}}return n}function Dd(e){let t=new Rt;t.background=new J(0xdad5c8),t.add(new fa(0xfffdf6,6052966,2.2));let n=new ka(0xffffff,2.8);n.position.set(22,34,18),t.add(n);let r=new Y(new Ei(240,240),e.apron);r.rotation.x=-Math.PI/2,t.add(r);for(let n=18;n>=-26;n-=4.5){let r=new Y(new X(.45,.04,2.2),e.darkSteel);r.position.set(0,.02,n),t.add(r)}for(let n of[-1,1])for(let r=0;r<5;r++){let i=new Y(new Jr(16+r*3,14+r%2*8,5),e.concrete);i.position.set(n*(34+r*6),6,10-r*18),i.rotation.y=r*.7,t.add(i)}let i=Sd(e,1.35);i.position.set(-7.8,1.45,2.2),i.rotation.y=-.32,t.add(i);let a=new Y(new X(36,1.6,38),e.concrete);a.position.set(0,20.5,-30),t.add(a);let o=new Y(new X(36,21,1.6),e.concrete);o.position.set(0,10.5,-48.5),t.add(o);for(let n of[-1,1]){let r=new Y(new X(1.8,21,38),e.concrete);r.position.set(n*17.5,10.5,-30),t.add(r);let i=new Y(new X(4.2,21,2.4),e.darkSteel);i.position.set(n*15.8,10.5,-12),t.add(i)}for(let n=-15;n>=-45;n-=6){for(let r of[-1,1]){let i=new Y(new X(1.4,20.5,1.1),e.darkSteel);i.position.set(r*16,10.2,n),t.add(i)}let r=new Y(new X(32,1.1,.9),e.darkSteel);r.position.set(0,19.2,n),t.add(r)}let s=new Y(new X(28.5,15,1),e.darkSteel);s.position.set(0,7.5,-12.2),t.add(s);let c=new Y(new ki(7.6,.28,8,36),e.beacon);c.rotation.x=Math.PI/2,c.position.set(0,.18,-28),t.add(c);let l=Tu({environment:`cheyenne`});l.root.scale.setScalar(2.15),l.root.position.set(0,3.6,-28),t.add(l.root);let u={group:l.root,ampGroup:l.hullGroup,saucer:l},d=new Ea(0xe8fff0,2.6,56,0);return d.position.set(0,12,-28),t.add(d),{scene:t,shutter:s,s4:u}}function Od(e){let t=new Rt;t.background=new J(0xeae5d9),t.add(new fa(0xfffdf4,6053994,2.1));let n=new ka(0xffffff,2.5);n.position.set(14,48,22),t.add(n);let r=(n,r,i,a,o,s,c)=>{let l=new Y(new Ei(n,r),e.concreteDbl);l.position.set(i,a,o),l.rotation.set(s,c,0),t.add(l)};r(10.8,58,0,0,-25,-Math.PI/2,0),r(10.8,58,0,9.2,-25,Math.PI/2,0),r(58,9.2,-5.4,4.6,-25,0,Math.PI/2),r(58,9.2,5.4,4.6,-25,0,-Math.PI/2),r(10.8,9.2,0,4.6,4,0,Math.PI);for(let n=-2;n>=-52;n-=7.5){for(let r of[-1,1]){let i=new Y(new X(1.1,9.2,1.3),e.darkSteel);i.position.set(r*4.85,4.6,n),t.add(i)}let r=new Y(new X(10.8,.95,.9),e.darkSteel);r.position.set(0,8.75,n),t.add(r)}let i=new Y(new X(.24,.06,86),e.beacon);i.position.set(0,.03,-44),t.add(i);let a=new Y(new X(140,56,2.4),e.concrete);a.position.set(0,37.2,-54),t.add(a);for(let n of[-1,1]){let r=new Y(new X(64,10,2.4),e.concrete);r.position.set(n*36.4,4.6,-54),t.add(r)}let o=new Y(new qr(74,74,82,28,1,!0),e.concreteIn);o.position.set(0,22,-122),t.add(o);let s=new Y(new Kr(75,28),e.concrete);s.rotation.x=Math.PI/2,s.position.set(0,62,-122),t.add(s);let c=new Y(new Kr(75,28),e.magma);c.rotation.x=-Math.PI/2,c.position.set(0,-18,-122),t.add(c);let l=new Y(new X(8.4,.9,36),e.concrete);l.position.set(0,-.45,-71),t.add(l);for(let n of[-4.05,4.05]){let r=new Y(new X(.3,1.05,35.5),e.darkSteel);r.position.set(n,.52,-71),t.add(r)}let u=new At;u.position.set(0,25,-126);let d=new At,f=new Y(new X(14.8,1.6,70),e.darkSteel);f.position.set(0,2.8,0),d.add(f);let p=new Y(new X(12.2,1.5,44),e.darkSteel);p.position.set(-5.2,2.78,-4),p.rotation.y=.16,d.add(p);let m=new Y(new X(10.6,8.8,58),e.jetHull);m.position.set(0,-2.4,0),d.add(m);let h=new Y(new Jr(7.2,16,4),e.jetHull);h.rotation.x=Math.PI/2,h.rotation.z=Math.PI/4,h.position.set(0,-2,36),d.add(h);let g=new Y(new X(4.6,8.8,9.2),e.obsidian);g.position.set(5.8,7.6,-3),d.add(g);let _=new Y(new X(5.2,2.2,6.2),e.jetHull);_.position.set(5.8,12.6,-3),d.add(_);let v=new Y(new qr(.32,.72,7.5,6),e.obsidian);v.position.set(5.8,17.2,-3),d.add(v);for(let[t,n,r,i]of[[2.6,15,26,0],[-1.8,14,25,0],[-6.6,-6,22,.16],[-3.2,-9,21,.16]]){let a=new Y(new X(.45,.25,r),e.beacon);a.position.set(t,3.68,n),a.rotation.y=i,d.add(a)}for(let[t,n,r]of[[4.4,24,.3],[4.2,12,.2],[-6.8,14,-.4],[4,-20,.5]]){let i=Sd(e,.55);i.position.set(t,4.1,n),i.rotation.y=r,d.add(i)}d.rotation.z=Math.PI,d.rotation.y=.42,u.add(d);let y=new Y(new ki(28.5,.58,10,48),e.beacon);u.add(y),t.add(u);let b=new Ea(0xd8ffee,2.6,130,0);return b.position.set(0,18,-104),t.add(b),{scene:t,cvnGroup:u,shipModel:d,haloRing:y}}function kd(e){let t=new At,n=new Y(new Ti(3.3,0),e.hellEmber);t.add(n);let r=new Y(new Ti(4.2,0),e.wroughtIron);r.scale.set(.95,1.35,.95),t.add(r);for(let n of[-1,1]){let r=new Y(new Jr(.85,5.2,6),e.obsidian);r.position.set(n*3.1,4.2,.4),r.rotation.z=n*-.55,t.add(r);let i=new Y(new Jr(.42,4,5),e.wroughtIron);i.position.set(n*5,6.8,.7),i.rotation.z=n*-.18,t.add(i)}let i=new At;for(let t=0;t<4;t++){let n=t<2?-1:1,r=t%2==0?1:-1,a=new Y(new X(7.2,1.35,.55),e.obsidian);a.position.set(n*6.8,r*2.5,-1.2),a.rotation.z=n*r*.42,i.add(a);let o=new Y(new X(6.4,.28,.75),e.hellEmber);o.position.set(n*6.8,r*2.5,-.85),o.rotation.z=n*r*.42,i.add(o)}t.add(i);let a=new At;a.add(new Y(new ki(6.8,.42,6,16),e.wroughtIron));for(let t=0;t<8;t++){let n=t/8*Math.PI*2,r=new Y(new Jr(.38,1.85,4),e.obsidian);r.position.set(Math.cos(n)*7.6,Math.sin(n)*7.6,0),r.rotation.z=n-Math.PI*.5,a.add(r)}t.add(a);let o=new Y(new ki(8.5,.34,6,18),e.obsidian);t.add(o);let s=new Y(new Oi(1.15,8,6),e.hellEmber);return s.position.set(0,.2,3.6),t.add(s),{group:t,core:n,wingGroup:i,ringA:a,ringB:o}}function Ad(e,t){let n=new Rt,r=e.floor>=4,i=e.floor>=3;n.background=new J(r?1837076:i?1971222:2894640),n.add(new fa(r?0xf6c8dc:i?0xf6dcd0:0xf4f2ea,r?3871272:i?3875360:4934998,1.78));let a=new ka(0xffffff,1.45);a.position.set(14,34,16),n.add(a);let o=e.theme.surfaceKind,s=o===`industrial`?t.industrial:o===`basalt`?t.basalt:o===`vascular`?t.vascular:o===`living_core`?t.livingCore:t.gothicStone,c=o===`industrial`?t.industrialIn:o===`basalt`?t.basaltIn:o===`vascular`?t.vascularIn:o===`living_core`?t.livingCoreIn:t.gothicStoneIn,l=r?t.tendril:i?t.wroughtIron:t.darkSteel;t.wallEye&&t.wallEye.uniforms&&t.wallEye.uniforms.uMorph&&(t.wallEye.uniforms.uMorph.value=e.theme.morph||0);let u=[],d=[],f=[],p=[],m=e.floor>=4?7:e.floor>=3?4:1,h=e=>{let[a,o,c]=e.pos,[u,f,p]=e.half,h=(e,t,r,i,a,o,c)=>{let l=new Y(new Ei(e,t,m,m),s);return l.position.set(r,i,a),l.rotation.set(o,c,0),n.add(l),l},g=(e,t,n)=>{let r=Math.max(.1,f-n*.5),i=Math.max(.1,f-n*.5),s=Math.max(.1,u-t*.5);h(u*2,r,a,o+f-r*.5,e,0,0),h(u*2,i,a,o-f+i*.5,e,0,0),h(s,n,a-u+s*.5,o,e,0,0),h(s,n,a+u-s*.5,o,e,0,0)},_=(e,t,n,r)=>{let i=Math.max(.1,f-n*.5),a=Math.max(.1,f-n*.5),s=Math.max(.1,p-t*.5);h(p*2,i,e,o+f-i*.5,c,0,r),h(p*2,a,e,o-f+a*.5,c,0,r),h(s,n,e,o,c-p+s*.5,0,r),h(s,n,e,o,c+p-s*.5,0,r)},v=(e,t,n)=>{let r=Math.max(.1,u-t*.5),i=Math.max(.1,p-n*.5);h(u*2,i,a,e,c-p+i*.5,Math.PI/2,0),h(u*2,i,a,e,c+p-i*.5,Math.PI/2,0),h(r,n,a-u+r*.5,e,c,Math.PI/2,0),h(r,n,a+u-r*.5,e,c,Math.PI/2,0)},y=e.role===`boss`?12.6:10.6,b=11.6;e.portals.nx?_(a-u,y,y,Math.PI/2):h(p*2,f*2,a-u,o,c,0,Math.PI/2),e.portals.px?_(a+u,y,y,-Math.PI/2):h(p*2,f*2,a+u,o,c,0,-Math.PI/2),e.portals.py?v(o+f,b,b):h(u*2,p*2,a,o+f,c,Math.PI/2,0),e.portals.ny?v(o-f,b,b):e.hasLavaFloor||h(u*2,p*2,a,o-f,c,-Math.PI/2,0);let x=null;if(e.portals.pz?g(c+p,y,y):x=h(u*2,f*2,a,o,c+p,0,Math.PI),e.portals.nz?g(c-p,y,y):h(u*2,f*2,a,o,c-p,0,0),e.hasLavaFloor&&!e.portals.ny){let e=new Y(new Ei(u*2.04,p*2.04),t.magma);e.rotation.x=-Math.PI/2,e.position.set(a,o-f+.08,c),n.add(e)}if(e.portals.ny){let e=new Y(new ki(6,r?.52:.34,8,r?22:16),r?t.tendril:i?t.hellEmber:t.beacon);e.rotation.x=Math.PI/2,e.position.set(a,o-f+.16,c),n.add(e)}if(e.hasPillars&&e.role!==`boss`){let e=u*.68,s=p*.68;for(let l of[-1,1])for(let u of[-1,1]){let d=r?new Y(new qr(.95,1.35,f*1.98,10,6),t.tendril):i?wd(.85,f*1.98,t.gothicStoneSolid,t.wroughtIron):new Y(new X(1.4,f*1.98,1.4),t.darkSteel);d.position.set(a+l*e,o,c+u*s),n.add(d)}}if(i&&e.role!==`boss`){let e=Cd(u*.94,f*.95,f*1.94,1.1,.95,r?t.vascular:t.gothicStoneSolid,l);e.position.set(a,o-f,c),n.add(e)}if(e.hasBraziers){let r=e.role===`boss`?[[-18,-12],[18,-12],[-18,12],[18,12]]:[[-u*.55,0],[u*.55,0]];for(let[i,s]of r){let r=Td(e.role===`boss`?8.5:5.2,t.wroughtIron,t.hellfireFlame);r.position.set(a+i,o+f-.15,c+s),n.add(r),d.push({mesh:r,phase:a*.13+c*.17+i})}}return{plusZWall:x}},g=new Set(e.anomaly&&e.anomaly.type===`klein_corridor`&&Array.isArray(e.anomaly.segmentRoomIds)?e.anomaly.segmentRoomIds:[]),_=null;if(!e.isBossFloor)_=pd(e),n.add(_.group),n.background=new J(..._.bgColor);else for(let t of e.rooms)g.has(t.id)||h(t);let v=e.floor>=4?18:e.floor>=3?12:8,y=e.floor>=4?12:e.floor>=3?6:1,b=e.floor>=4?20:e.floor>=3?12:8,x=(e,i=n)=>{let a=e.halfLen*2,o=new Y(new qr(e.radius*1.08,e.radius*1.08,a,v,y,!0),c);o.position.set(e.pos[0],e.pos[1],e.pos[2]),e.axis===`z`?(o.rotation.x=Math.PI/2,o.rotation.y=Math.PI/8):(e.axis===`x`&&(o.rotation.z=Math.PI/2),o.rotation.y=Math.PI/8),i.add(o);for(let t=-e.halfLen*.55;t<=e.halfLen*.55;t+=5.8){let n=new Y(new ki(e.radius*1.01,r?.44:.3,8,b),l);e.axis===`z`?(n.position.set(e.pos[0],e.pos[1],e.pos[2]+t),n.rotation.z=Math.PI/8):e.axis===`x`?(n.position.set(e.pos[0]+t,e.pos[1],e.pos[2]),n.rotation.y=Math.PI/2):(n.position.set(e.pos[0],e.pos[1]+t,e.pos[2]),n.rotation.x=Math.PI/2),i.add(n)}if(e.hasTurbine){let n=new At;n.position.set(e.pos[0],e.pos[1],e.pos[2]);let r=new Y(new ki(e.radius*.94,.25,6,14),t.obsidian);r.rotation.x=Math.PI/2,n.add(r);for(let r=0;r<4;r++){let i=r/4*Math.PI*2,a=new Y(new X(2.2,.22,.65),t.obsidian);a.position.set(Math.cos(i)*(e.radius*.68),0,Math.sin(i)*(e.radius*.68)),a.rotation.y=-i,n.add(a)}i.add(n),u.push(n)}};if(e.isBossFloor)for(let t of e.tunnels)g.has(t.fromId)||g.has(t.toId)||x(t,n);if(Array.isArray(e.wallEyes))for(let r of e.wallEyes){let e=new At;e.position.set(r.pos[0],r.pos[1],r.pos[2]);let i=new Y(new Oi(r.radius,16,12),t.wallEye),a=new Y(new ki(r.radius*1.04,r.radius*.22,8,16),t.tendril);e.add(i,a),n.add(e),f.push({group:e,baseScale:1,phase:r.phase})}if(Array.isArray(e.tendrils))for(let r of e.tendrils){let e=new Y(new Ai(new ai([new K(...r.start),new K(...r.mid),new K(...r.end)]),14,r.radius,7,!1),t.tendril);n.add(e),p.push({mesh:e,phase:r.phase,baseX:e.position.x})}let S=(e,t=`#f59e0b`,n=`AREA 51 // SUBLEVEL`)=>{if(typeof document>`u`)return new Gn({color:t,side:2});let r=document.createElement(`canvas`);r.width=256,r.height=128;let i=r.getContext(`2d`);i.fillStyle=`#181a1d`,i.fillRect(0,0,256,128),i.fillStyle=t,i.fillRect(0,0,256,14),i.fillRect(0,114,256,14),i.fillStyle=`#111315`;for(let e=-20;e<280;e+=26)i.beginPath(),i.moveTo(e,0),i.lineTo(e+12,0),i.lineTo(e+4,14),i.lineTo(e-8,14),i.fill(),i.beginPath(),i.moveTo(e,114),i.lineTo(e+12,114),i.lineTo(e+4,128),i.lineTo(e-8,128),i.fill();i.strokeStyle=t,i.lineWidth=3,i.strokeRect(8,20,240,88),i.fillStyle=`#f3eee2`,i.font=`bold 46px ui-monospace, Menlo, monospace`,i.textAlign=`center`,i.textBaseline=`middle`,i.fillText(e,128,56),i.fillStyle=t,i.font=`bold 14px ui-monospace, Menlo, monospace`,i.fillText(n,128,92);let a=new Hr(r);return a.needsUpdate=!0,new Gn({map:a,side:2})},C=()=>new zi({side:0,uniforms:{uPortalTex:{value:null},uRes:{value:new G(1280,720)},uTime:{value:0},uActive:{value:1}},vertexShader:`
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
    `}),w={type:e.anomaly?e.anomaly.type:`none`},T=e.anomaly;if(T&&T.type===`five_corner`){if(!_&&(T.closingTunnel&&x(T.closingTunnel,n),T.bay5Tunnel&&x(T.bay5Tunnel,n),T.bay5Room)){let e=T.bay5Room;h({id:99,pos:e.pos,half:e.half,role:`seal`,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!1,[e.oppKey]:!0},hasPillars:!1,hasLavaFloor:!0,hasBraziers:!0})}let r=(e,n=4.2,r=0)=>{let i=new zi({uniforms:{uTime:{value:0},uCol:{value:new K(...e)},uSpeed:{value:n},uPhase:{value:r}},vertexShader:`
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
        `});return t.animatedMaterials.push(i),i},i=(e,r,i,a,o)=>{let s=new At;s.position.set(a[0],a[1],a[2]),s.lookAt(o[0],a[1],o[2]);let c=new Gn({color:i,side:2}),l=S(e,i,r),u=new Y(new X(8.6,.42,.48),t.darkSteel);u.position.set(0,2.05,-.15),s.add(u);for(let e of[-3.4,3.4]){let n=new Y(new qr(.11,.11,2.6,6),t.wroughtIron);n.position.set(e,3.35,-.15),s.add(n)}let d=new Y(new X(7.3,3.7,.28),t.wroughtIron);d.position.set(0,0,-.18),s.add(d);for(let e of[-1.88,1.88]){let t=new Y(new X(7.2,.14,.16),c);t.position.set(0,e,.04),s.add(t)}let f=new Y(new Ei(6.9,3.45),l);return f.position.set(0,0,.02),s.add(f),n.add(s),s},a=(e,r)=>{let i=new At;i.position.set(e[0],e[1],e[2]);let a=new Y(new Di(5.05,5.65,24),t.darkSteel);a.rotation.x=-Math.PI/2;let o=new Y(new Di(4.1,4.92,24),r);o.rotation.x=-Math.PI/2,o.position.y=.03;let s=new Y(new Di(3.48,3.7,24),r);s.rotation.x=-Math.PI/2,s.position.y=.03,i.add(a,o,s);for(let e=0;e<4;e++){let n=e/4*Math.PI*2+Math.PI*.25,a=new Y(new X(.62,.16,.62),t.wroughtIron);a.position.set(Math.cos(n)*5.35,.08,Math.sin(n)*5.35),a.rotation.y=n;let o=new Y(new X(.32,.08,.32),r);o.position.set(Math.cos(n)*5.35,.18,Math.sin(n)*5.35),o.rotation.y=n,i.add(a,o)}n.add(i)},o=[{label:`BAY 01`,sub:`SECTOR NORTH`,hex:`#f59e0b`},{label:`BAY 02`,sub:`CORE DRILL`,hex:`#38bdf8`},{label:`BAY 03`,sub:`SEISMIC BAY`,hex:`#a855f7`},{label:`BAY 04`,sub:`BLAST LOCK`,hex:`#ef4444`}],s=o.map(e=>new Gn({color:e.hex,side:2}));for(let e=0;e<T.corners.length;e++){let t=T.corners[e],n=o[e%o.length];i(n.label,n.sub,n.hex,[t.pos[0],t.pos[1]+5.75,t.pos[2]],T.ringCenter),a([t.pos[0],t.pos[1]-8.2,t.pos[2]],s[e%s.length])}let c=e.rooms.find(e=>e.id===T.bay5HostRoomId);if(T.bay5Room){let e=new Gn({color:`#34d399`,side:2}),t=T.bay5Room.pos;i(`BAY 05`,`ANOMALY BREACH`,`#34d399`,[t[0],t[1]+5.85,t[2]],c?c.pos:T.ringCenter),a([t[0],t[1]-8.4,t[2]],e)}let l=Math.sign(T.drillCornerPos[0]-T.ringCenter[0])||1,u=Math.sign(T.drillCornerPos[2]-T.ringCenter[2])||-1,d=new At;d.position.set(T.drillCornerPos[0]+l*4.4,T.drillCornerPos[1]-6.6,T.drillCornerPos[2]+u*4.4),d.rotation.y=Math.atan2(l,u);let f=new Gn({color:0xf59e0b}),p=new Y(new X(3.2,1.35,4.6),t.darkSteel);p.position.set(0,.35,0),d.add(p);for(let e of[-1.72,1.72]){let n=new Y(new X(.65,.95,4.9),t.wroughtIron);n.position.set(e,-.35,0);let r=new Y(new X(.14,.24,4.2),f);r.position.set(e*1.16,.45,0),d.add(n,r)}for(let e of[-1,1])for(let n of[-1,1]){let r=new Y(new qr(.16,.2,2.3,6),t.wroughtIron);r.position.set(e*2.15,-.68,n*1.95),r.rotation.z=e*.52,r.rotation.x=n*-.28;let i=new Y(new X(.95,.22,.95),t.darkSteel);i.position.set(e*2.72,-1.52,n*2.25),d.add(r,i)}let m=new Y(new X(2.6,1.55,2.5),t.obsidian);m.position.set(0,1.65,-.95);let g=new Y(new Ti(.42,0),r([1,.62,.1],3.8,.1));g.position.set(0,2.75,-1.15),d.add(m,g);let v=new Y(new qr(.88,1.02,.9,10),t.wroughtIron);v.position.set(0,1.35,1.15);let y=new Y(new X(.92,.85,2.9),t.darkSteel);y.position.set(0,1.85,2.35),y.rotation.x=-.22;let b=new Y(new X(.76,.72,2.2),t.obsidian);b.position.set(0,2.15,3.85),d.add(v,y,b);for(let e of[-.62,.62]){let n=new Y(new qr(.11,.13,2.4,6),t.jetHull);n.position.set(e,1.25,2.25),n.rotation.x=1.05,d.add(n)}let C=new At;C.position.set(0,2.12,4.95),C.rotation.x=Math.PI/2;let E=new At,D=new Y(new Jr(1.32,3.8,8),t.wroughtIron);D.position.set(0,1.45,0);let O=new Y(new ki(1.22,.16,6,12),t.darkSteel);O.rotation.x=Math.PI/2,O.position.set(0,-.25,0),E.add(D,O);for(let e=0;e<4;e++){let n=e/4*Math.PI*2,r=new Y(new X(.22,3.1,.52),t.darkSteel);r.position.set(Math.cos(n)*.78,1.05,Math.sin(n)*.78),r.rotation.y=-n,r.rotation.z=.34,E.add(r)}C.add(E);let k=new Y(new Ti(.36,0),t.lanceBoltMat);k.position.set(0,3.42,0);let A=new Gn({color:3718648,transparent:!0,opacity:.46,depthWrite:!1,blending:5,blendEquation:100,blendSrc:204,blendDst:201,blendEquationAlpha:100,blendSrcAlpha:200,blendDstAlpha:201}),j=new Y(new qr(.06,.18,2.8,8),A);j.position.set(0,4.85,0),C.add(k,j),d.add(C),n.add(d);let M=(e,i,a)=>{let o=Math.sign(e[0]-T.ringCenter[0])||1,s=Math.sign(e[2]-T.ringCenter[2])||1,c=new At;c.position.set(e[0]+o*4.8,e[1]-8.2,e[2]+s*4.8),c.lookAt(T.ringCenter[0],e[1]-8.2,T.ringCenter[2]);for(let e=0;e<3;e++){let n=e/3*Math.PI*2+.35,r=new Y(new qr(.06,.08,2.95,6),t.darkSteel);r.position.set(Math.cos(n)*.56,1.32,Math.sin(n)*.56),r.rotation.z=Math.cos(n)*.38,r.rotation.x=-Math.sin(n)*.38,c.add(r)}let l=new Y(new qr(.36,.42,.28,8),f);l.position.set(0,2.65,0);let u=new Y(new X(.62,.72,.54),t.obsidian);u.position.set(0,3.12,0);let d=new Y(new qr(.14,.16,.58,8),t.darkSteel);d.rotation.x=Math.PI/2,d.position.set(0,3.14,.36);let p=new Y(new qr(.045,.045,.55,6),t.jetHull);p.position.set(0,3.7,0);let m=r(i,5.2,a),h=new Y(new Ti(.32,0),m);h.position.set(0,4.1,0);let g=new Y(new ki(.42,.035,6,12),t.darkSteel);g.position.set(0,4.1,0),c.add(l,u,d,p,h,g),n.add(c)};T.corners[1]&&M(T.corners[1].pos,[.18,.94,1],0),T.corners[2]&&M(T.corners[2].pos,[1,.18,.24],.45);let N=new At;if(c&&T.bay5DirKey){let e=T.bay5DirKey,r=e===`px`?c.half[0]-.3:e===`nx`?-c.half[0]+.3:0,i=e===`pz`?c.half[2]-.3:e===`nz`?-c.half[2]+.3:0;N.position.set(c.pos[0]+r,c.pos[1],c.pos[2]+i),(e===`px`||e===`nx`)&&(N.rotation.y=Math.PI/2);let a=new Y(new X(11.2,11.2,1.2),t.darkSteel),o=e===`nz`||e===`nx`?1:-1;for(let e of[-3.4,3.4]){let n=new Y(new X(10.8,.72,.35),t.wroughtIron);n.position.set(0,e,o*.62),N.add(n)}let s=new Y(new Ei(6.8,3.4),S(`BAY 05`,`#34d399`,`ANOMALY BREACH`));s.position.set(0,.8,o*.68),(e===`pz`||e===`px`)&&(s.rotation.y=Math.PI),N.add(a,s),n.add(N)}let P=[...T.corners.map(e=>new K(e.pos[0],e.pos[1]-7.4,e.pos[2])),new K(T.corners[0].pos[0],T.corners[0].pos[1]-7.4,T.corners[0].pos[2])],F=new Gn({color:3462041,transparent:!0,opacity:.16}),I=new Y(new Ai(new ai(P,!0),48,.24,6,!0),F);n.add(I),w.drillBit=E,w.bulkheadGroup=N,w.bulkheadBaseY=N.position.y,w.guideCableMat=F}else if(T&&T.type===`monolith_portal`){let e=C();t.animatedMaterials.push(e);let r=(r,i=1)=>{let a=new At;a.position.set(r[0],r[1],r[2]);let o=T.doorHalf[0],s=T.doorHalf[1],c=T.doorHalfThick*2,l=2.1,u=new Y(new X(l,s*2+l,c),t.obsidian);u.position.set(-(o+l*.5),0,0);let d=new Y(new X(l,s*2+l,c),t.obsidian);d.position.set(o+l*.5,0,0);let f=new Y(new X((o+l)*2+1.4,l*1.15,c*1.12),t.obsidian);f.position.set(0,s+l*.55,0);let p=new Y(new ki(o+.85,.34,6,18,Math.PI),t.gothicStoneSolid);p.position.set(0,s-1.2,c*.52*i);let m=new Y(new Ei(o*2.02,s*2.02),t.obsidian);m.position.set(0,0,-i*.32),i>0&&(m.rotation.y=Math.PI);let h=new Y(new Ei(o*2,s*2),e);h.position.set(0,0,i*.12),i<0&&(h.rotation.y=Math.PI);let g=new Ea(0xff7a42,4.2,24,1.4);return g.position.set(0,s*.45,i*3.8),a.add(u,d,f,p,m,h,g),n.add(a),{grp:a,quad:h}},i=r(T.doorPos,1),a=r(T.returnDoorPos,-1),o=T.vaultPos,s=T.vaultHalf,c=h({id:199,pos:o,half:s,role:`seal`,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!1},hasPillars:!0,hasLavaFloor:!0,hasBraziers:!0});for(let e of[-16,-4,8]){let r=Cd(s[0]*.94,s[1]*.92,s[1]*1.94,1.8,1.5,t.gothicStoneSolid,t.wroughtIron);r.position.set(o[0],o[1]-s[1],o[2]+e),n.add(r)}let l=new Ea(0xff8844,3.4,90,0);l.position.set(o[0],o[1]+8,o[2]-4),n.add(l);let u=new Gn({color:3462041,transparent:!0,opacity:.16}),d=new Y(new Ai(new ai([new K(T.doorPos[0],T.doorPos[1]-7.5,T.doorPos[2]+14),new K(T.doorPos[0],T.doorPos[1]-5.2,T.doorPos[2]+6),new K(T.doorPos[0],T.doorPos[1]-3,T.doorPos[2]+.5)]),18,.24,6,!1),u);n.add(d),w.portalMat=e,w.outerDoorGrp=i.grp,w.innerDoorGrp=a.grp,w.outerDoorQuad=i.quad,w.innerDoorQuad=a.quad,w.vaultPlusZWall=c.plusZWall,w.guideCableMat=u}else if(T&&T.type===`klein_corridor`){let[e,r]=T.centerXY,i=(T.zStart+T.zEnd)*.5,a=T.length,o=T.corridorRadius||6.2,s=new At;s.position.set(e,r,i),n.add(s);let l=new Gn({color:0xfacc15,side:2}),u=S(`SECTOR 18`,`#facc15`,`KLEIN TRANSIT // INVERT`),d=(e,n,r,i=!1)=>{let a=new At;a.position.set(0,0,r),i&&(a.rotation.z=Math.PI);let s=new Y(new qr(o*1.12,o*1.12,n,18,12,!0),c);s.rotation.x=Math.PI/2,a.add(s);let d=new Y(new X(o*1.48,.35,n),t.darkSteel);d.position.set(0,-o*.84,0),a.add(d);for(let e of[-1,1]){let t=new Y(new X(.45,.38,n),l);t.position.set(e*o*.68,-o*.8,0),a.add(t)}for(let e=-n*.5+6;e<=n*.5-6;e+=12){let n=new Y(new ki(o*.96,.52,8,16,Math.PI),t.tendril);if(n.position.set(0,.4,e),a.add(n),Math.abs(e)%24<12)for(let t of[-1,1]){let n=new Y(new Ei(4.4,2.2),u);n.position.set(o*.88*t,-o*.36,e),n.rotation.y=t>0?-Math.PI/2:Math.PI/2,a.add(n)}}let f=new At;f.position.set(1.6,-o*.78,0);for(let e of[-1.05,1.05]){let n=new Y(new X(.18,2.6,3.2),t.jetHull);n.position.set(e,1.15,0),n.rotation.z=e>0?-.14:.14,f.add(n)}let p=new Y(new X(3.2,.55,4.2),t.darkSteel);p.position.set(0,.18,.2),f.add(p),a.add(f),e.add(a)};d(s,a,0,!1),d(s,32,-(a*.5+16),!0),d(s,32,+(a*.5+16),!0);let f=new Gn({color:3462041,transparent:!0,opacity:.18}),p=new Y(new qr(.22,.22,a,6),f);p.rotation.x=Math.PI/2,p.position.set(0,-o*.72,0),s.add(p),w.corridorGroup=s,w.guideCableMat=f}if(e.isBossFloor){let e=T&&T.center?T.center:[0,0,-70],r=T&&T.half?T.half[0]:55,[i,a,o]=e,s=new Gn({color:0xfacc15,side:2}),c=S(`CATAPULT 01`,`#facc15`,`CVN-65 INVERTED DECK`),l=S(`HANGAR 18`,`#38bdf8`,`GROOM LAKE // SEALED`),u=new At;u.position.set(i,a+r-.8,o),u.rotation.x=Math.PI;for(let e of[-14,14]){let n=new Y(new X(2.6,.65,86),t.darkSteel);n.position.set(e,.35,0);let r=new Y(new X(.55,.72,84),s);r.position.set(e,.38,0);let i=new Y(new X(10.5,4.2,.75),t.wroughtIron);i.position.set(e,2.2,34),i.rotation.x=.42,u.add(n,r,i)}let d=new Y(new Ei(18,9),c);d.rotation.x=-Math.PI/2,d.position.set(0,.6,-24),u.add(d),n.add(u);let f=new At;f.position.set(i-r+1,a,o),f.rotation.z=-Math.PI/2;for(let e=-3;e<=3;e++){let n=new Y(new X(44,1.4,5.2),e%2==0?t.darkSteel:t.obsidian);n.position.set(0,.7,e*7.2),f.add(n)}let m=new Y(new Ei(18,9),l);m.rotation.x=-Math.PI/2,m.position.set(0,1.5,0),f.add(m),n.add(f);let h=new At;h.position.set(i+r-1,a,o),h.rotation.z=Math.PI/2;let g=new Y(new X(18,12,34),t.darkSteel);g.position.set(0,6,0);let _=new Y(new X(14,10,16),t.obsidian);_.position.set(0,16,-2);let v=new Y(new qr(.65,1.4,16,6),t.wroughtIron);v.position.set(0,26,-2);let y=new Y(new Ti(1.4,0),t.hellEmber);y.position.set(0,34.5,-2),h.add(g,_,v,y),n.add(h);for(let e of[-24,0,24]){let s=new Y(new X(92,.85,6.2),t.darkSteel);s.position.set(i,a-r+1.4,o+e),n.add(s)}for(let e of[o+r-1.5,o-r+1.5])for(let r of[-36,-18,18,36]){let o=new Y(new X(2.6,98,2.8),t.wroughtIron);o.position.set(i+r,a,e),n.add(o)}for(let[e,r,i]of[[-50,32,-66],[50,32,-66],[0,50,-76]]){let a=new Y(new Ai(new ai([new K(e,r,i),new K(e*.45,r*.4+4,-68),new K(0,2,-68)]),16,.85,8,!1),t.tendril);n.add(a),p.push({mesh:a,phase:e*.17+r*.11,baseX:0})}let b=Sd(t,1.45);b.position.set(-46,-6,-56),b.rotation.set(.45,.92,-.68),n.add(b)}let E=null,D=null,O=null,k=null;e.sealPos&&(E=new At,E.position.set(e.sealPos[0],e.sealPos[1],e.sealPos[2]),D=new Y(new Ti(3.1,0),r?t.tendril:i?t.hellEmber:t.beacon),O=new Y(new ki(5.2,.34,6,20),r?t.hellEmber:t.obsidian),k=new Y(new ki(6.4,.28,6,20),l),E.add(D,O,k),n.add(E));let A=new At;A.position.set(e.portalPos[0],e.portalPos[1],e.portalPos[2]);let j=e.isBossFloor?15:6.8,M=new Y(new Kr(j,32),t.hellPortal),N=new Y(new ki(j+.45,e.isBossFloor?1.15:.62,8,24),r?t.tendril:t.wroughtIron),P=new Y(new ki(j-.55,.3,6,28),t.hellEmber);A.add(M,N,P);let F=e.isBossFloor?12:8;for(let n=0;n<F;n++){let r=n/F*Math.PI*2,i=new Y(new Jr(e.isBossFloor?.95:.55,e.isBossFloor?3.8:2.1,5),t.obsidian);i.position.set(Math.cos(r)*(j+1.8),Math.sin(r)*(j+1.8),0),i.rotation.z=r-Math.PI*.5,A.add(i)}n.add(A);let I=new Ea(r?0xff22aa:i?0xff4411:6750122,2.8,72,0);I.position.set(e.portalPos[0],e.portalPos[1],e.portalPos[2]+6),n.add(I);let L=e.pickups.map(e=>{let r=new At;r.position.set(e.pos[0],e.pos[1],e.pos[2]),r.add(new Y(new Ti(1.35,0),t.beacon));let i=new Y(new ki(2.1,.14,6,14),t.darkSteel);return r.add(i),n.add(r),r}),R=null;e.boss&&(R=kd(t),R.group.position.set(e.boss.pos[0],e.boss.pos[1],e.boss.pos[2]),n.add(R.group));let ee=new Ea(0xffffff,2.35,50,0);n.add(ee);let te=new Ea(8978380,0,42,0);n.add(te);let z=new Y(new Ti(.45,0),t.beacon);z.visible=!1,n.add(z);let ne=e.enemies.map(e=>{let r=Ed(e.type,t);return r.position.set(e.pos[0],e.pos[1],e.pos[2]),n.add(r),r}),re=ku(8),B=new Ti(.42,0);B.scale(.65,.65,1.85);let V=new Oi(.55,12,10),ie=new ki(.95,.11,6,16),ae=new Ti(.52,0),oe=[];for(let e=0;e<28;e++){let e=new At,r=new Y(re,t.lanceBoltMat);r.scale.set(.95,.95,1.35);let i=new Y(B,t.prismBoltMat),a=new At;a.add(new Y(V,t.blackHoleMat));let o=new Y(ie,t.orbRingMat);o.rotation.set(1.15,.25,0);let s=new Y(ie,t.lanceBoltMat);s.scale.setScalar(1.18),s.rotation.set(-.95,.65,0),a.add(o,s);let c=new Y(ae,t.enemyPlasmaMat);e.add(r,i,a,c),e.userData={lanceMesh:r,prismMesh:i,orbGroup:a,ringA:o,ringB:s,enemyMesh:c},e.visible=!1,n.add(e),oe.push(e)}let se=[],ce=new Ti(.45,0);for(let e=0;e<36;e++){let e=new Y(ce,t.obsidian);e.visible=!1,n.add(e),se.push({mesh:e,vel:[0,0,0],life:0})}return{scene:n,turbines:u,braziers:d,wallEyeMeshes:f,tendrilMeshes:p,sealGroup:E,sealCore:D,sealRing1:O,sealRing2:k,portalGroup:A,portalInnerRing:P,portalLight:I,pickupMeshes:L,bossRig:R,anomalyRig:w,carvedRig:_,shipLight:ee,flareLight:te,flareMesh:z,droneMeshes:ne,boltMeshes:oe,debrisPool:se}}function jd(e){let t=new Rt;t.background=new J(2236452),t.add(new fa(0xf6f3ea,3881026,1.9));let n=new ka(0xffffff,1.9);n.position.set(8,28,16),t.add(n);let r=new Y(new qr(22,22,28,16,1,!0),e.industrialIn);r.position.set(0,12,-4),t.add(r);let i=new Y(new Kr(22.5,16),e.concrete);i.rotation.x=Math.PI/2,i.position.set(0,26,-4),t.add(i);let a=new Y(new Kr(22.5,16),e.concrete);a.rotation.x=-Math.PI/2,a.position.set(0,0,-4),t.add(a);for(let n=0;n<8;n++){let r=n/8*Math.PI*2,i=new Y(new X(1.1,26,1.4),e.darkSteel);i.position.set(Math.cos(r)*21.1,13,-4+Math.sin(r)*21.1),i.rotation.y=-r,t.add(i)}for(let n of[-1.05,1.05]){let r=new Y(new X(.18,.08,18),e.darkSteel);r.position.set(n,.04,1.5),t.add(r)}let o=new At;o.position.set(0,14.5,-6);for(let t=0;t<3;t++){let n=new Y(new ki(4.2+t*2.1,.45,6,18),e.darkSteel);n.rotation.x=Math.PI/2,n.position.y=t*2.6,o.add(n)}let s=new Y(new Jr(2.8,5.5,8),e.obsidian);s.rotation.x=Math.PI,s.position.y=-3.8,o.add(s),t.add(o);let c=new Y(new ki(3.4,.32,8,24),e.beacon);c.rotation.x=Math.PI/2,c.position.set(0,.18,-6),t.add(c);let l=new Y(new qr(.85,.85,16,12,1,!0),e.beacon);l.position.set(0,8,-6),t.add(l);let u=new At;u.position.set(0,0,5.5);let d=new Y(new X(2.1,.24,2.5),e.darkSteel);d.position.y=.88,u.add(d);for(let t of[-.95,.95]){let n=new Y(new X(.14,1.35,.14),e.obsidian);n.position.set(t,1.45,1.12),u.add(n)}let f=new Y(new X(2.05,.14,.14),e.jetHull);f.position.set(0,2.05,1.12),u.add(f);for(let t of[-1.02,1.02])for(let n of[-.85,.85]){let r=new Y(new qr(.32,.32,.16,10),e.obsidian);r.rotation.z=Math.PI/2,r.position.set(t,.34,n),u.add(r)}let p=new Y(new qr(.65,.85,.42,8),e.obsidian);p.position.y=1.18,u.add(p);let m=new Y(new Ti(.58,0),e.beacon);m.position.y=1.92,u.add(m),t.add(u);let h=new At;h.position.set(0,8.2,-21.5);let g=new Y(new Kr(9.6,32),e.hellPortal),_=new Y(new ki(10,.85,8,24),e.wroughtIron),v=new Y(new ki(9.2,.32,6,28),e.hellEmber);h.add(g,_,v),t.add(h);let y=[];for(let n=0;n<10;n++){let r=new Y(new qr(.14,.14,14,5),n%2==0?e.beacon:e.hellEmber);r.visible=!1,t.add(r),y.push(r)}let b=new Ea(8978380,2.8,42,0);return b.position.set(0,5,-6),t.add(b),{scene:t,rotorGroup:o,beamMesh:l,cartGroup:u,sampleCrystal:m,hellGateGroup:h,arcPool:y,beamLight:b}}function Md(e){let t=e.sampleRate,n=Math.floor(t*1.5),r=e.createBuffer(1,n,t),i=e.createBuffer(1,n,t),a=e.createBuffer(1,n,t),o=r.getChannelData(0),s=i.getChannelData(0),c=a.getChannelData(0),l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=1;for(let e=0;e<n;e++){let t=Math.random()*2-1;o[e]=t,l=.99886*l+t*.0555179,u=.99332*u+t*.0750759,d=.969*d+t*.153852,f=.8665*f+t*.3104856,p=.55*p+t*.5329522,m=-.7616*m-t*.016898,s[e]=(l+u+d+f+p+m+h+t*.5362)*.11,h=t*.115926,Math.random()<.0085&&(g=.55+Math.random()*.45,_=Math.random()<.5?-1:1),g*=.86,c[e]=_*g+t*.045}return{white:r,pink:i,crackle:a}}function Nd(e=2){let t=new Float32Array(256),n=Math.tanh(e);for(let r=0;r<256;r++){let i=r*2/256-1;t[r]=Math.tanh(i*e)/n}return t}function Pd(){let e=null,t=null,n=null,r=null,i=null,a=null,o=null;function s(){if(e)return e.state===`suspended`&&e.resume().catch(()=>{}),!0;try{let s=typeof window<`u`&&(window.AudioContext||window.webkitAudioContext);if(!s)return!1;e=new s,t=e.createGain(),t.gain.value=.85;let c=e.createWaveShaper();c.curve=Nd(2),c.oversample=`2x`;let l=e.createDynamicsCompressor();l.threshold.value=-12,l.knee.value=14,l.ratio.value=5,l.attack.value=.003,l.release.value=.12,n=e.createGain(),n.gain.value=.46,t.connect(c).connect(l).connect(n).connect(e.destination),r=Md(e),o=e.createGain(),o.gain.value=.13;let u=e.createBiquadFilter();return u.type=`lowpass`,u.frequency.value=210,i=e.createOscillator(),i.type=`sine`,i.frequency.value=38,a=e.createOscillator(),a.type=`triangle`,a.frequency.value=57,i.connect(u),a.connect(u),u.connect(o).connect(t),i.start(),a.start(),!0}catch{return!1}}function c(n=0){if(!e||!t)return null;if(typeof e.createStereoPanner==`function`&&Math.abs(n)>.01){let r=e.createStereoPanner();return r.pan.value=Math.max(-.9,Math.min(.9,n)),r.connect(t),r}return t}function l(n,{when:i=0,dur:a=.12,vol:o=.2,filterType:s=`bandpass`,f0:l=1800,f1:u=900,q:d=1.6,pan:f=0,attack:p=.003}={}){if(e&&t&&r&&r[n])try{let t=r[n],m=e.currentTime+i,h=e.createBufferSource();h.buffer=t,h.loop=!0;let g=Math.random()*Math.max(.05,t.duration-.1),_=e.createBiquadFilter();_.type=s,_.frequency.setValueAtTime(Math.max(40,l),m),_.frequency.exponentialRampToValueAtTime(Math.max(40,u),m+a),_.Q.value=d;let v=e.createGain();v.gain.setValueAtTime(1e-4,m),v.gain.linearRampToValueAtTime(o,m+p),v.gain.exponentialRampToValueAtTime(8e-4,m+a),h.connect(_).connect(v).connect(c(f)),h.start(m,g),h.stop(m+a+.02)}catch{}}function u(n,{when:r=0,f0:i=440,f1:a=220,dur:o=.1,vol:s=.2,pan:l=0,attack:u=.002,fmFreq:d=0,fmDepth:f=0}={}){if(e&&t)try{let t=e.currentTime+r,p=e.createOscillator();if(p.type=n,p.frequency.setValueAtTime(Math.max(20,i),t),p.frequency.exponentialRampToValueAtTime(Math.max(20,a),t+o),d>0&&f>0){let n=e.createOscillator(),r=e.createGain();n.type=`sine`,n.frequency.setValueAtTime(d,t),r.gain.setValueAtTime(f,t),r.gain.exponentialRampToValueAtTime(Math.max(1,f*.08),t+o),n.connect(r).connect(p.frequency),n.start(t),n.stop(t+o+.02)}let m=e.createGain();m.gain.setValueAtTime(1e-4,t),m.gain.linearRampToValueAtTime(s,t+u),m.gain.exponentialRampToValueAtTime(8e-4,t+o+.01),p.connect(m).connect(c(l)),p.start(t),p.stop(t+o+.025)}catch{}}function d({baseHz:t=40,harmRatio:n=1.5,level:r=.13}={}){if(!e||!i||!a||!o)return;let s=e.currentTime;i.frequency.setTargetAtTime(Math.max(24,t),s,.12),a.frequency.setTargetAtTime(Math.max(32,t*n),s,.12),o.gain.setTargetAtTime(Math.max(.01,r),s,.15)}function f(t=1){if(e&&i&&a)try{let n=e.currentTime,r=Math.max(.25,Math.min(1.5,Number(t)||1)),o=(16+Math.random()*9)*r,s=Math.random()<.5?-1:1;i.detune&&typeof i.detune.setValueAtTime==`function`&&(i.detune.cancelScheduledValues(n),i.detune.setValueAtTime(s*o,n),i.detune.setTargetAtTime(0,n+.04,.14)),a.detune&&typeof a.detune.setValueAtTime==`function`&&(a.detune.cancelScheduledValues(n),a.detune.setValueAtTime(-s*o*1.15,n),a.detune.setTargetAtTime(0,n+.04,.16)),u(`sine`,{f0:210*(1+s*.04),f1:112,dur:.28,vol:.09*r,pan:s*.28})}catch{}}return{ensureAudio:s,updateAmbient:d,pulseRealityShift:f,playTone(e,t,n,r,i=.22){u(e,{f0:t,f1:n,dur:r,vol:i})},playLanceFire(t=-1){if(!e)return;let n=t*.3,r=(t<0?790:865)+Math.random()*55;u(`triangle`,{f0:190,f1:42,dur:.085,vol:.28,pan:n,attack:.0015}),l(`white`,{dur:.022,vol:.24,filterType:`bandpass`,f0:1950,f1:720,q:1.8,pan:n,attack:.001}),u(`sawtooth`,{f0:r,f1:185,dur:.115,vol:.17,pan:n,fmFreq:r*2.27,fmDepth:620}),l(`crackle`,{dur:.075,vol:.22,filterType:`highpass`,f0:3200,f1:1900,q:1.1,pan:n})},playElectricCrawlHit(){if(!e)return;let t=(Math.random()-.5)*.25;u(`triangle`,{f0:155,f1:44,dur:.075,vol:.24,pan:t}),l(`crackle`,{dur:.26,vol:.34,filterType:`bandpass`,f0:4400+Math.random()*700,f1:1350,q:2.2,pan:t}),u(`sawtooth`,{f0:1320+Math.random()*320,f1:260,dur:.13,vol:.11,pan:t,fmFreq:95,fmDepth:420})},playWallFizzle(){if(!e)return;let t=(Math.random()-.5)*.45;u(`sine`,{f0:2150+Math.random()*380,f1:1180,dur:.032,vol:.055,pan:t}),l(`crackle`,{dur:.24,vol:.13,filterType:`bandpass`,f0:3900,f1:1700,q:2.6,pan:t,attack:.004})},playPhaseArc(){if(!e)return;let t=(Math.random()-.5)*.32;u(`sawtooth`,{f0:120,f1:116,dur:.12,vol:.16,pan:t,fmFreq:240,fmDepth:110}),u(`sawtooth`,{f0:760+Math.random()*220,f1:310,dur:.095,vol:.12,pan:t,fmFreq:180,fmDepth:360}),l(`crackle`,{dur:.13,vol:.3,filterType:`bandpass`,f0:3600,f1:1800,q:1.8,pan:t})},playPrismFire(){e&&(u(`triangle`,{f0:150,f1:38,dur:.14,vol:.32}),l(`pink`,{dur:.17,vol:.3,filterType:`lowpass`,f0:1300,f1:210,q:1.4}),u(`triangle`,{f0:660,f1:420,dur:.16,vol:.14,pan:-.24}),u(`triangle`,{f0:990,f1:630,dur:.15,vol:.12,pan:.24}),u(`sine`,{f0:1485,f1:980,dur:.12,vol:.09,pan:0}))},playPrismBounce(){if(!e)return;let t=(Math.random()-.5)*.65,n=1380+Math.random()*440;u(`sine`,{f0:n,f1:n*.66,dur:.068,vol:.11,pan:t,fmFreq:n*1.41,fmDepth:160})},playOrbFire(){e&&(u(`sawtooth`,{f0:78,f1:30,dur:.42,vol:.24,pan:-.18}),u(`sawtooth`,{f0:81.5,f1:31.5,dur:.42,vol:.24,pan:.18}),u(`sine`,{f0:420,f1:145,dur:.34,vol:.15,fmFreq:62,fmDepth:180}),l(`pink`,{dur:.36,vol:.22,filterType:`bandpass`,f0:640,f1:95,q:4.2}))},playOrbImpact(){e&&(u(`sine`,{f0:112,f1:24,dur:.62,vol:.42}),u(`sawtooth`,{f0:88,f1:26,dur:.48,vol:.22,fmFreq:44,fmDepth:90}),l(`pink`,{dur:.55,vol:.36,filterType:`lowpass`,f0:950,f1:85,q:1.5}),l(`crackle`,{dur:.28,vol:.22,filterType:`highpass`,f0:2200,f1:900,q:1}))},playMorphStart(t=.28){if(!e)return;u(`sine`,{f0:1680,f1:520,dur:.055,vol:.15,fmFreq:420,fmDepth:140}),l(`white`,{dur:.025,vol:.18,filterType:`bandpass`,f0:2600,f1:1200,q:2.5});let n=t>.5?10:6,r=Math.min(.85,t*.7);for(let e=0;e<n;e++){let t=.02+e/n*r*(.78+Math.random()*.35),i=1150+Math.random()*2350,a=(Math.random()-.5)*.9;u(`triangle`,{when:t,f0:i,f1:i*(.75+Math.random()*.45),dur:.036,vol:.075,pan:a,fmFreq:i*1.62,fmDepth:280})}l(`crackle`,{when:.03,dur:r,vol:.14,filterType:`bandpass`,f0:2800,f1:4200,q:2.2})},playMorphLock(){e&&(u(`triangle`,{f0:175,f1:42,dur:.085,vol:.3,attack:.001}),l(`white`,{dur:.032,vol:.28,filterType:`bandpass`,f0:1850,f1:680,q:2.4,attack:.001}),u(`sine`,{when:.012,f0:1180,f1:1220,dur:.085,vol:.1,pan:-.18}),u(`sine`,{when:.024,f0:1770,f1:1810,dur:.095,vol:.085,pan:.18}))},playHit(t=!1){e&&(t?this.playOrbImpact():(u(`triangle`,{f0:230,f1:68,dur:.085,vol:.22}),l(`white`,{dur:.045,vol:.18,filterType:`bandpass`,f0:1600,f1:620,q:1.6})))},playKill(t=!1){e&&(u(`sine`,{f0:120,f1:22,dur:.75,vol:.42}),u(`sawtooth`,{f0:t?165:98,f1:24,dur:.65,vol:.24,fmFreq:t?34:58,fmDepth:120}),l(`pink`,{dur:.72,vol:.38,filterType:`lowpass`,f0:t?1400:1100,f1:90,q:1.2}),l(`crackle`,{dur:.42,vol:.24,filterType:`bandpass`,f0:2600,f1:800,q:1.4}))},playBossPhase(t=2){if(!e)return;let n=t>=3?68:88;u(`sawtooth`,{f0:n,f1:24,dur:.85,vol:.3,pan:-.22,fmFreq:22,fmDepth:48}),u(`sawtooth`,{f0:n*1.03,f1:25,dur:.85,vol:.3,pan:.22}),l(`pink`,{dur:.78,vol:.34,filterType:`lowpass`,f0:760,f1:80,q:1.8})},playEnemyFire(t=!1){e&&(t?(u(`sawtooth`,{f0:240,f1:68,dur:.26,vol:.2,fmFreq:42,fmDepth:190}),l(`pink`,{dur:.24,vol:.22,filterType:`bandpass`,f0:980,f1:240,q:3.4})):(u(`sawtooth`,{f0:420,f1:88,dur:.24,vol:.2,fmFreq:160,fmDepth:220}),l(`white`,{dur:.14,vol:.16,filterType:`bandpass`,f0:1800,f1:420,q:1.5})))},playWarpPortal(){e&&(u(`sine`,{f0:160,f1:520,dur:.55,vol:.24,pan:-.2}),u(`triangle`,{f0:240,f1:780,dur:.5,vol:.18,pan:.2}),l(`pink`,{dur:.48,vol:.22,filterType:`bandpass`,f0:420,f1:1800,q:2.2}))},playPickup(){e&&(u(`sine`,{f0:440,f1:880,dur:.22,vol:.2,pan:-.15}),u(`triangle`,{when:.05,f0:660,f1:1320,dur:.24,vol:.16,pan:.15}))},playHullThud(t=1){if(!e)return;let n=Math.min(1,Math.max(.25,t));u(`triangle`,{f0:125,f1:36,dur:.12,vol:.28*n}),l(`pink`,{dur:.09,vol:.24*n,filterType:`lowpass`,f0:540,f1:120,q:1.2})},playFlare(){e&&(u(`sine`,{f0:580,f1:240,dur:.18,vol:.15}),l(`white`,{dur:.16,vol:.16,filterType:`bandpass`,f0:2400,f1:950,q:2}))},playHeartbeat(t=!1,n=1){e&&u(`sine`,{f0:t?64:78,f1:t?24:28,dur:t?.18:.22,vol:(t?.14:.2)*n})},playCartClick(){e&&(u(`square`,{f0:145,f1:72,dur:.05,vol:.12}),l(`white`,{dur:.025,vol:.14,filterType:`bandpass`,f0:1600,f1:800,q:2}))},playCascade(t=!1){e&&(t?(u(`sine`,{f0:440,f1:42,dur:.95,vol:.3}),l(`pink`,{dur:.85,vol:.28,filterType:`lowpass`,f0:1600,f1:120,q:1.5})):(u(`sawtooth`,{f0:92,f1:420,dur:1.4,vol:.32,fmFreq:46,fmDepth:110}),l(`crackle`,{dur:1.3,vol:.3,filterType:`bandpass`,f0:1400,f1:4200,q:1.8})))},playFootstep(){e&&(u(`triangle`,{f0:105,f1:34,dur:.08,vol:.12}),l(`pink`,{dur:.04,vol:.09,filterType:`lowpass`,f0:450,f1:180,q:1}))},close(){try{e?.close()}catch{}e=null,t=null,n=null,r=null,i=null,a=null,o=null}}}function Fd(e,t,n,r,i,a){let o=Math.abs(e)-r,s=Math.abs(t)-i,c=Math.abs(n)-a;return Math.hypot(Math.max(o,0),Math.max(s,0),Math.max(c,0))+Math.min(Math.max(o,Math.max(s,c)),0)}function Id(e,t,n,r,i,a){let o,s,c;r===`x`?(o=Math.abs(t),s=Math.abs(n),c=Math.abs(e)-a):r===`y`?(o=Math.abs(e),s=Math.abs(n),c=Math.abs(t)-a):(o=Math.abs(e),s=Math.abs(t),c=Math.abs(n)-a);let l=Math.max(o,Math.max(s,(o+s)*.70710678))-i;return Math.hypot(Math.max(l,0),Math.max(c,0))+Math.min(Math.max(l,c),0)}function Ld(e){return{type:(e||{type:`none`}).type||`none`,turnCount:0,sectorPhase:0,unlockedBay5:!1,lastCornerIdx:-1,inVault:!1,portalCooldown:0,parity:0,enteredKlein:!1,portalRevealed:!1,invertedUnlocked:!1,horizonBend:0,loopCount:0,hintActive:!1,hintText:``,seamFlash:0,seamCrossCount:0}}function Rd(e,t,n=null){let r=e&&e.anomaly;if(!r||r.type===`none`)return-1e9;let i=t[0],a=t[1],o=t[2],s=1e9;if(r.type===`five_corner`){if(r.closingTunnel){let e=r.closingTunnel,t=Id(i-e.pos[0],a-e.pos[1],o-e.pos[2],e.axis,e.radius,e.halfLen);t<s&&(s=t)}if((!n||n.unlockedBay5||n.sectorPhase===4)&&r.bay5Room){let e=r.bay5Room,t=Fd(i-e.pos[0],a-e.pos[1],o-e.pos[2],e.half[0],e.half[1],e.half[2]);if(t<s&&(s=t),r.bay5Tunnel){let e=r.bay5Tunnel,t=Id(i-e.pos[0],a-e.pos[1],o-e.pos[2],e.axis,e.radius,e.halfLen);t<s&&(s=t)}}return-s}if(r.type===`monolith_portal`){if(r.vaultPos&&r.vaultHalf){let e=Fd(i-r.vaultPos[0],a-r.vaultPos[1],o-r.vaultPos[2],r.vaultHalf[0],r.vaultHalf[1],r.vaultHalf[2]);e<s&&(s=e)}return-s}if(r.type===`klein_corridor`){if(r.corridorPos&&r.corridorHalfLen){let e=Id(i-r.corridorPos[0],a-r.corridorPos[1],o-r.corridorPos[2],`z`,r.corridorRadius||6.2,r.corridorHalfLen+14);e<s&&(s=e)}return-s}if(r.type===`escher_cube`){if(r.center&&r.half){let e=Fd(i-r.center[0],a-r.center[1],o-r.center[2],r.half[0],r.half[1],r.half[2]);e<s&&(s=e)}return-s}return-1e9}function zd(e,t){let n=e&&e.anomaly;if(!n||n.type!==`monolith_portal`||!n.doorPos)return 1e9;let r=e=>{let r=t[0]-e[0],i=t[1]-e[1],a=t[2]-e[2],o=n.doorHalf?n.doorHalf[0]:4.2,s=n.doorHalf?n.doorHalf[1]:5.4,c=n.doorHalfThick||1.05,l=1.25,u=Fd(r+(o+l),i,a,l,s+l,c),d=Fd(r-(o+l),i,a,l,s+l,c),f=Fd(r,i-(s+l),a,o+l*2,l,c);return Math.min(u,Math.min(d,f))},i=r(n.doorPos);return n.returnDoorPos&&(i=Math.min(i,r(n.returnDoorPos))),i}function Bd(e,t,n=null,r=null){let i=-1e9;if(typeof r==`function`)i=r(e,t);else{let n=t[0],r=t[1],a=t[2],o=1e9;for(let t=0;t<e.rooms.length;t++){let i=e.rooms[t],s=Fd(n-i.pos[0],r-i.pos[1],a-i.pos[2],i.half[0],i.half[1],i.half[2]);s<o&&(o=s)}for(let t=0;t<e.tunnels.length;t++){let i=e.tunnels[t],s=Id(n-i.pos[0],r-i.pos[1],a-i.pos[2],i.axis,i.radius,i.halfLen);s<o&&(o=s)}i=-o}let a=Rd(e,t,n),o=Math.max(i,a),s=zd(e,t);return s<o&&(o=s),o}function Vd(e,t,n=null,r=null){let i=.08,a=Bd(e,[t[0]+i,t[1],t[2]],n,r)-Bd(e,[t[0]-i,t[1],t[2]],n,r),o=Bd(e,[t[0],t[1]+i,t[2]],n,r)-Bd(e,[t[0],t[1]-i,t[2]],n,r),s=Bd(e,[t[0],t[1],t[2]+i],n,r)-Bd(e,[t[0],t[1],t[2]-i],n,r),c=Math.hypot(a,o,s)||1;return[a/c,o/c,s/c]}function Hd(e,t,n,r,i=1.45,a=null,o=null){let s=[t[0]+n[0]*r,t[1]+n[1]*r,t[2]+n[2]*r],c=Bd(e,s,a,o);if(c>=i)return{pos:s,vel:n,hitWall:!1,impactSpeed:0};let l=Vd(e,s,a,o),u=i-c,d=[s[0]+l[0]*(u+.02),s[1]+l[1]*(u+.02),s[2]+l[2]*(u+.02)],f=n[0]*l[0]+n[1]*l[1]+n[2]*l[2],p=n,m=0;return f<0&&(m=Math.abs(f),p=[n[0]-l[0]*f*1.35,n[1]-l[1]*f*1.35,n[2]-l[2]*f*1.35]),{pos:d,vel:p,hitWall:!0,impactSpeed:m}}function Ud(e,t,n){if(!e||e.type!==`five_corner`||!Array.isArray(e.corners)||e.corners.length!==4)return{seamCrossed:!1,intensity:0};let r=-1,i=13.5;for(let t=0;t<4;t++){let a=e.corners[t].pos,o=Math.hypot(n[0]-a[0],n[1]-a[1],n[2]-a[2]);o<i&&(i=o,r=t)}if(r===-1)return{seamCrossed:!1,intensity:0};if(t.lastCornerIdx===-1)return t.lastCornerIdx=r,{seamCrossed:!1,intensity:0};if(r===t.lastCornerIdx)return{seamCrossed:!1,intensity:0};let a=(r-t.lastCornerIdx+4)%4;if(t.lastCornerIdx=r,a!==1&&a!==3)return{seamCrossed:!1,intensity:0};let o=a===1?1:-1;t.turnCount+=o,t.sectorPhase=((t.sectorPhase+o)%5+5)%5,t.loopCount=Math.floor(Math.abs(t.turnCount)/4);let s=.65;return t.sectorPhase===4&&!t.unlockedBay5&&(t.unlockedBay5=!0,s=1),t.loopCount>=2&&!t.unlockedBay5?(t.hintActive=!0,t.hintText=`ANOMALY HINT // MAKE 4 CONTINUOUS TURNS AROUND THE RING TO BREACH BAY 05`):t.unlockedBay5&&(t.hintActive=!1,t.hintText=`BAY 05 BREACH OPEN // SHATTER FLOOR 2 SEAL`),t.seamFlash=1,t.seamCrossCount++,{seamCrossed:!0,intensity:s}}function Wd(e,t,n,r,i=[],a=.016){if(!e||e.type!==`monolith_portal`||!e.doorPos)return{pos:r,seamCrossed:!1,intensity:0};if(t.portalCooldown>0)return t.portalCooldown=Math.max(0,t.portalCooldown-a),{pos:r,seamCrossed:!1,intensity:0};let o=e.doorHalf?e.doorHalf[0]:4.2,s=e.doorHalf?e.doorHalf[1]:5.4,c=e.portalOffset||[5e3,0,0],l=(e,t)=>{let i=(n[2]-e[2])*t,a=(r[2]-e[2])*t;if(i>0&&a<=0){let t=i/Math.max(1e-6,i-a),c=n[0]+(r[0]-n[0])*t,l=n[1]+(r[1]-n[1])*t;if(Math.abs(c-e[0])<=o&&Math.abs(l-e[1])<=s)return!0}return!1};if(!t.inVault){if(l(e.doorPos,1)){let n=[r[0]+c[0],r[1]+c[1],r[2]+c[2]+(e.returnDoorPos[2]-e.doorPos[2])-.6],a=n[2]-r[2];for(let e=0;e<i.length;e++){let t=i[e];t&&t.pos&&(t.pos=[t.pos[0]+c[0],t.pos[1]+c[1],t.pos[2]+a])}return t.inVault=!0,t.portalCooldown=.25,t.seamFlash=1,t.seamCrossCount++,t.hintText=`OSSUARY VAULT INTERIOR // SHATTER SEAL & EXIT THROUGH MONOLITH`,{pos:n,seamCrossed:!0,intensity:1}}}else if(e.returnDoorPos&&l(e.returnDoorPos,-1)){let n=[r[0]-c[0],r[1]-c[1],e.doorPos[2]+.8],a=n[2]-r[2];for(let e=0;e<i.length;e++){let t=i[e];t&&t.pos&&(t.pos=[t.pos[0]-c[0],t.pos[1]-c[1],t.pos[2]+a])}return t.inVault=!1,t.portalCooldown=.25,t.loopCount++,t.seamFlash=1,t.seamCrossCount++,t.loopCount>=2&&(t.hintActive=!0,t.hintText=`ANOMALY HINT // FLY THROUGH THE FRONT FACE OF THE MONOLITH`),{pos:n,seamCrossed:!0,intensity:.9}}return{pos:r,seamCrossed:!1,intensity:0}}function Gd(e,t,n,r,i=[],a=!0){if(!e||e.type!==`klein_corridor`)return{pos:n,seamCrossed:!1,intensity:0,portalReady:!a};let[o,s]=e.centerXY,c=e.zStart,l=e.zEnd,u=e.length||96,d=(e.corridorRadius||6.2)+2.5,f=Math.hypot(n[0]-o,n[1]-s)<=d;f&&n[2]<c-4&&n[2]>l+4&&(t.enteredKlein=!0);let p=!!(r&&r.up&&r.up[1]<-.75);t.parity===1&&p&&(t.invertedUnlocked=!0),t.loopCount>=2&&!t.invertedUnlocked?(t.hintActive=!0,t.hintText=`ANOMALY HINT // ROLL 180° INVERTED [Q/E] IN THE KLEIN CORRIDOR TO ALIGN PORTAL`):t.parity===1&&!t.invertedUnlocked?t.hintText=`KLEIN PARITY INVERTED // ROLL 180° [Q/E] TO LOCK FLOOR 4 PORTAL`:t.invertedUnlocked&&(t.hintActive=!1,t.hintText=`KLEIN ORIENTATION MATCHED // WARP PORTAL MATERIALIZED`),t.portalRevealed=t.parity===1&&(t.invertedUnlocked||t.loopCount>=3);let m=!a&&t.portalRevealed,h=n,g=!1,_=0;if(f&&n[2]<l&&!m){h=[n[0],n[1],n[2]+u],t.parity^=1,t.loopCount++,t.seamFlash=1,t.seamCrossCount++,g=!0,_=.95;for(let e=0;e<i.length;e++){let t=i[e];if(t&&t.pos&&Math.hypot(t.pos[0]-o,t.pos[1]-s)<=d+4&&t.pos[2]<=c+8&&t.pos[2]>=l-8){let e=t.pos[0]-o,n=t.pos[1]-s,r=t.pos[2]+u;r>c&&(r-=u),t.pos=[o-e,s-n,r],t.vel&&=[-t.vel[0],-t.vel[1],t.vel[2]]}}}return{pos:h,seamCrossed:g,intensity:_,portalReady:m}}function Kd(e,t=1,n=!0,r=.016){let i=0;n&&(i=t>=3?.0016:t===2?8e-4:0);let a=n?2.2:6;return e.horizonBend+=(i-e.horizonBend)*Math.min(1,r*a),!n&&Math.abs(e.horizonBend)<1e-5&&(e.horizonBend=0),e.horizonBend}function qd({maze:e,anomalyState:t,prevPos:n,pos:r,basis:i,bolts:a=[],sealAlive:o=!0,bossPhase:s=1,bossAlive:c=!0,dt:l=.016}){if(!e||!e.anomaly||!t||e.anomaly.type===`none`)return{pos:r,seamCrossed:!1,intensity:0,portalReady:!o,horizonBend:0};t.seamFlash>0&&(t.seamFlash=Math.max(0,t.seamFlash-l/.35));let u=e.anomaly;if(u.type===`five_corner`){let e=Ud(u,t,r);return{pos:r,seamCrossed:e.seamCrossed,intensity:e.intensity,portalReady:!o,horizonBend:0}}if(u.type===`monolith_portal`){let e=Wd(u,t,n,r,a,l);return{pos:e.pos,seamCrossed:e.seamCrossed,intensity:e.intensity,portalReady:!o,horizonBend:0}}if(u.type===`klein_corridor`){let e=Gd(u,t,r,i,a,o);return{pos:e.pos,seamCrossed:e.seamCrossed,intensity:e.intensity,portalReady:e.portalReady,horizonBend:0}}if(u.type===`escher_cube`){let e=Kd(t,s,c,l);return{pos:r,seamCrossed:!1,intensity:0,portalReady:!c,horizonBend:e}}return{pos:r,seamCrossed:!1,intensity:0,portalReady:!o,horizonBend:0}}var Jd=1/1.61803398875,Yd=.3819660112501453,Xd=Object.freeze({MACRO_DIST:45,MESO_DIST:14,MICRO_FADE_START:18,MICRO_FADE_FULL:11}),Zd=Object.freeze({0:Object.freeze([`buttress`,`cable_tray`,`anchor_plate`,`duct_trunk`]),1:Object.freeze([`pipe_manifold`,`louver_fan`,`breaker_cabinet`,`drain_grate`,`service_ladder`]),2:Object.freeze([`rivet_cluster`,`valve_wheel`,`pipe_clamp`,`pressure_gauge`,`stencil_plaque`,`floodlight_cage`,`tie_ring`,`mineral_crystal`])}),Qd=Object.freeze([{top:`SECTOR S-4`,sub:`GROOM LAKE // LVL 01`,accent:`#d8a632`,bg:`#262b24`},{top:`BLAST ZONE`,sub:`STAND CLEAR OF DOORS`,accent:`#e08b22`,bg:`#2c221b`},{top:`HIGH VOLTAGE`,sub:`480V 3-PHASE BUS`,accent:`#e8b62c`,bg:`#242528`},{top:`AIRLOCK 04`,sub:`SEAL PRESSURE 14.7 PSI`,accent:`#58b8c8`,bg:`#1e272b`},{top:`BAY 01`,sub:`HANGAR APRON NORTH`,accent:`#d6a434`,bg:`#252a25`},{top:`BAY 02`,sub:`ORDNANCE TRANSFER`,accent:`#d6a434`,bg:`#252a25`},{top:`BAY 03`,sub:`EXCAVATION SHAFT C`,accent:`#d88c28`,bg:`#28231e`},{top:`BAY 04`,sub:`SEISMIC SHORING RING`,accent:`#d88c28`,bg:`#28231e`},{top:`BAY 05`,sub:`BREACH SEAL ACCESS`,accent:`#44d0e0`,bg:`#1c2429`}]);function $d(e){let t=e^0x9e3779b9;return t=Math.imul(t^t>>>16,0x85ebca6b),t=Math.imul(t^t>>>13,0xc2b2ae35),(t^t>>>16)>>>0}function ef(e,t=0,n=0){let r=$d((e|0)^Math.imul(t|0,668265261));return r=$d(r^Math.imul(n|0,374761393)),r}function tf(e){return(e>>>0)/4294967296}function nf(e){let t=String(e||`cheyenne`),n=0x811c9dc5;for(let e=0;e<t.length;e++)n^=t.charCodeAt(e),n=Math.imul(n,16777619);return n>>>0}function rf(e,t,n){if(Math.abs(t-e)<1e-8)return+(n>=t);let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)}function af(e,t,n){return e<t?t:e>n?n:e}function of(e,t,n,r,i){let a=tf(ef(t,71,e+1)),o=n===`basalt`||n===`stratum2`,s=n===`hybrid`,c=r/Math.max(.01,i);if(e===0){if(c>1.75&&a<.55)return a<.28?`cable_tray`:`duct_trunk`;if(c<.65&&a<.55)return`buttress`;let e=Zd[0];return e[Math.floor(a*e.length)%e.length]}if(e===1){if(c<.58&&a<.45)return`service_ladder`;if(c>1.65&&a<.42)return a<.22?`pipe_manifold`:`drain_grate`;let e=Zd[1];return e[Math.floor(a*e.length)%e.length]}if(o){if(a<.34)return`mineral_crystal`;let e=[`stencil_plaque`,`floodlight_cage`,`rivet_cluster`,`tie_ring`,`valve_wheel`,`pipe_clamp`,`pressure_gauge`];return e[Math.floor((a-.34)/.66*e.length)%e.length]}if(s&&a<.16)return`mineral_crystal`;let l=[`rivet_cluster`,`valve_wheel`,`pipe_clamp`,`pressure_gauge`,`stencil_plaque`,`floodlight_cage`,`tie_ring`];return l[Math.floor(a*l.length)%l.length]}function sf(e,t=2,n=1986,r=`cheyenne`){let i=Number(e?.u0??0),a=Number(e?.u1??4),o=Number(e?.v0??0),s=Number(e?.v1??3),c=Math.min(i,a),l=Math.max(i,a),u=Math.min(o,s),d=Math.max(o,s),f=af(Math.floor(Number(t)||0),0,3),p=ef(Number(n)|0,nf(r),1337),m=[];function h(e,t,n,i,a,o,s){let c=t-e,l=i-n;if(a>=f){let u=f===0?0:Math.min(2,o),d=of(u,s,r,c,l);m.push({u0:e,u1:t,v0:n,v1:i,width:c,height:l,depth:a,tier:u,kind:d,seed:s>>>0});return}let u=tf(ef(s,a+1,11)),d=tf(ef(s,a+1,23)),p=tf(ef(s,a+1,37)),g=c/Math.max(1e-5,l),_;_=g>1.28?!0:g<.78125?!1:u<.5;let v=(p-.5)*.09,y=d<.5,b=af((y?Yd:Jd)+v,.31,.69),x=ef(s,a*3+1,101),S=ef(s,a*3+2,211),C=o+ +!!y,w=o+ +!y;if(_){let r=e+c*b;h(e,r,n,i,a+1,C,x),h(r,t,n,i,a+1,w,S)}else{let r=n+l*b;h(e,t,n,r,a+1,C,x),h(e,t,r,i,a+1,w,S)}}return h(c,l,u,d,0,0,p),m}function cf(e,t=1){let n=Math.max(0,Number(e)||0),r=Math.max(.1,Number(t)||1),i=Xd.MICRO_FADE_START*r,a=Xd.MICRO_FADE_FULL*r,o=48*r,s=34*r,c=1-rf(a,i,n);return{macro:1,meso:1-rf(s,o,n),micro:c}}function lf(e){return Array.isArray(e)?[e[0]||0,e[1]||0,e[2]||0]:[e?.x||0,e?.y||0,e?.z||0]}function uf(e){return typeof e==`number`?Math.max(0,e):Array.isArray(e)?Math.hypot(e[0]||0,e[1]||0,e[2]||0):e&&typeof e==`object`?Math.hypot(e.x||0,e.y||0,e.z||0):0}function df(e,t,n){let r=n[0]-t[0],i=n[1]-t[1],a=n[2]-t[2],o=r*r+i*i+a*a;if(o<1e-8)return Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]);let s=af(((e[0]-t[0])*r+(e[1]-t[1])*i+(e[2]-t[2])*a)/o,0,1),c=t[0]+r*s,l=t[1]+i*s,u=t[2]+a*s;return Math.hypot(e[0]-c,e[1]-l,e[2]-u)}function ff(e,t,n,r=1.45,i=.75){if(!n)return!0;let a=lf(e),o=uf(t),s=Math.max(0,Number(r)||0)+Math.max(0,Number(i)||0);if(Array.isArray(n.rooms)&&Array.isArray(n.edges)){for(let e=0;e<n.rooms.length;e++)if(!ff(a,o,n.rooms[e],r,i))return!1;for(let e=0;e<n.edges.length;e++)if(!ff(a,o,n.edges[e],r,i))return!1;return!0}if(Array.isArray(n.curvePts)&&n.curvePts.length>=2){let e=n.curvePts,t=1/0;for(let n=0;n<e.length-1;n++){let r=df(a,e[n],e[n+1]);r<t&&(t=r)}return t-o>=s}if(n.pos){let e=lf(n.pos);return Math.hypot(a[0]-e[0],a[1]-e[1],a[2]-e[2])-o>=s}return!0}function pf(){let e=[],t=[],n=[],r=[],i=[],a=[],o=0,s=(a,s,c,l,u,d,f,p,m,h,g,_)=>(e.push(a,s,c),t.push(l,u,d),n.push(f,p),r.push(m[0],m[1],m[2]),i.push(h,g,_),o++);return{addBox(e,t,n,r,i,c,l,u=.52,d=.65,f=0,p=0,m=0){let h=r*.5,g=i*.5,_=c*.5,v=Math.cos(p),y=Math.sin(p),b=Math.cos(m),x=Math.sin(m),S=(e,t,n)=>{let r=t*b-n*x,i=t*x+n*b;return[e*v-r*y,e*y+r*v,i]},C=[[[0,0,1],[[-h,-g,_,0,0],[h,-g,_,1,0],[h,g,_,1,1],[-h,g,_,0,1]]],[[0,0,-1],[[h,-g,-_,0,0],[-h,-g,-_,1,0],[-h,g,-_,1,1],[h,g,-_,0,1]]],[[1,0,0],[[h,-g,_,0,0],[h,-g,-_,1,0],[h,g,-_,1,1],[h,g,_,0,1]]],[[-1,0,0],[[-h,-g,-_,0,0],[-h,-g,_,1,0],[-h,g,_,1,1],[-h,g,-_,0,1]]],[[0,1,0],[[-h,g,_,0,0],[h,g,_,1,0],[h,g,-_,1,1],[-h,g,-_,0,1]]],[[0,-1,0],[[-h,-g,-_,0,0],[h,-g,-_,1,0],[h,-g,_,1,1],[-h,-g,_,0,1]]]];for(let[r,i]of C){let[c,p,m]=S(r[0],r[1],r[2]),h=o;for(let r of i){let[i,a,o]=S(r[0],r[1],r[2]);s(e+i,t+a,n+o,c,p,m,r[3],r[4],l,u,d,f)}a.push(h,h+1,h+2,h,h+2,h+3)}},addCylinder(e,t,n,r,i,c,l,u,d,f=.45,p=.72,m=0,h=!0){let g=c*.5,_=(r,i,a)=>u===`x`?[e+a,t+r,n+i]:u===`y`?[e+r,t+a,n+i]:[e+r,t+i,n+a],v=(e,t,n)=>{let r=Math.hypot(e,t,n)||1,i=e/r,a=t/r,o=n/r;return u===`x`?[o,i,a]:u===`y`?[i,o,a]:[i,a,o]},y=(r-i)/Math.max(1e-4,c),b=o;for(let e=0;e<=l;e++){let t=e/l,n=t*Math.PI*2,a=Math.cos(n),o=Math.sin(n),c=_(a*r,o*r,-g),u=_(a*i,o*i,g),h=v(a,o,y);s(c[0],c[1],c[2],h[0],h[1],h[2],t,0,d,f,p,m),s(u[0],u[1],u[2],h[0],h[1],h[2],t,1,d,f,p,m)}for(let e=0;e<l;e++){let t=b+e*2,n=t+1,r=t+3,i=t+2;u===`y`?a.push(t,i,r,t,r,n):a.push(t,n,r,t,r,i)}if(h)for(let e of[-1,1]){let t=e<0?r:i;if(t<1e-4)continue;let n=v(0,0,e),c=_(0,0,e*g),h=s(c[0],c[1],c[2],n[0],n[1],n[2],.5,.5,d,f,p,m),y=o;for(let r=0;r<=l;r++){let i=r/l*Math.PI*2,a=Math.cos(i),o=Math.sin(i),c=_(a*t,o*t,e*g);s(c[0],c[1],c[2],n[0],n[1],n[2],.5+a*.5,.5+o*.5,d,f,p,m)}for(let t=0;t<l;t++)e>0==(u===`y`)?a.push(h,y+t+1,y+t):a.push(h,y+t,y+t+1)}},addTorusXY(e,t,n,r,i,c,l,u,d=.42,f=.68,p=0,m=Math.PI*2,h=0){let g=o;for(let a=0;a<=c;a++){let o=a/c,g=h+o*m,_=Math.cos(g),v=Math.sin(g);for(let a=0;a<=l;a++){let c=a/l,m=c*Math.PI*2,h=Math.cos(m),g=Math.sin(m),y=r+h*i,b=e+_*y,x=t+v*y,S=n+g*i,C=_*h,w=v*h;s(b,x,S,C,w,g,o,c,u,d,f,p)}}let _=l+1;for(let e=0;e<c;e++)for(let t=0;t<l;t++){let n=g+e*_+t,r=g+(e+1)*_+t,i=g+(e+1)*_+t+1,o=g+e*_+t+1;a.push(n,r,i,n,i,o)}},addCrystalSpire(e,t,n,r,i,c,l,u,d,f=3){let p=Math.hypot(r,i,c)||1,m=r/p,h=i/p,g=c/p,_=Math.abs(h)>.9?[1,0,0]:[0,1,0],v=h*_[2]-g*_[1],y=g*_[0]-m*_[2],b=m*_[1]-h*_[0],x=Math.hypot(v,y,b)||1;v/=x,y/=x,b/=x;let S=y*g-b*h,C=b*m-v*g,w=v*h-y*m,T=u*.72,E=e+m*u,D=t+h*u,O=n+g*u,k=[d[0]*.45,d[1]*.45,d[2]*.48],A=[Math.min(1,d[0]*1.25),Math.min(1,d[1]*1.25),Math.min(1,d[2]*1.25)];for(let r=0;r<6;r++){let i=r/6*Math.PI*2,c=(r+1)/6*Math.PI*2,u=(i+c)*.5,p=Math.cos(i),_=Math.sin(i),x=Math.cos(c),j=Math.sin(c),M=Math.cos(u),N=Math.sin(u),P=l*.86,F=[e+(v*p+S*_)*l,t+(y*p+C*_)*l,n+(b*p+w*_)*l],I=[e+(v*x+S*j)*l,t+(y*x+C*j)*l,n+(b*x+w*j)*l],L=[e+m*T+(v*x+S*j)*P,t+h*T+(y*x+C*j)*P,n+g*T+(b*x+w*j)*P],R=[e+m*T+(v*p+S*_)*P,t+h*T+(y*p+C*_)*P,n+g*T+(b*p+w*_)*P],ee=v*M+S*N,te=y*M+C*N,z=b*M+w*N,ne=o;s(F[0],F[1],F[2],ee,te,z,0,0,k,.22,.15,f*.45),s(I[0],I[1],I[2],ee,te,z,1,0,k,.22,.15,f*.45),s(L[0],L[1],L[2],ee,te,z,1,.72,d,.16,.18,f),s(R[0],R[1],R[2],ee,te,z,0,.72,d,.16,.18,f),a.push(ne,ne+1,ne+2,ne,ne+2,ne+3);let re=ee*.78+m*.62,B=te*.78+h*.62,V=z*.78+g*.62,ie=Math.hypot(re,B,V)||1,ae=o;s(R[0],R[1],R[2],re/ie,B/ie,V/ie,0,.72,d,.12,.2,f),s(L[0],L[1],L[2],re/ie,B/ie,V/ie,1,.72,d,.12,.2,f),s(E,D,O,re/ie,B/ie,V/ie,.5,1,A,.1,.22,f),a.push(ae,ae+1,ae+2)}},toGeometry(){let o=new Nn;return o.setAttribute(`position`,new vn(new Float32Array(e),3)),o.setAttribute(`normal`,new vn(new Float32Array(t),3)),o.setAttribute(`uv`,new vn(new Float32Array(n),2)),o.setAttribute(`aMatColor`,new vn(new Float32Array(r),3)),o.setAttribute(`aMatProps`,new vn(new Float32Array(i),3)),o.setIndex(new vn(new Uint32Array(a),1)),o.computeBoundingSphere(),o}}}var $={gunmetal:[.24,.27,.31],darkIron:[.16,.18,.2],olive:[.24,.31,.22],rust:[.34,.21,.14],steelLight:[.46,.5,.54],concrete:[.39,.38,.35],hazardYel:[.8,.58,.14],cableBlk:[.08,.085,.095],copper:[.64,.38,.24],brass:[.74,.6,.28],valveRed:[.74,.16,.12],dialFace:[.88,.85,.76],warmGlow:[1,.78,.42],coolGlow:[.74,.92,1],ledGreen:[.2,.98,.46],ledAmber:[1,.66,.16],basalt:[.18,.17,.19],crystalCyan:[.24,.86,.98],crystalAmber:[1,.64,.22]};function mf(){let e={};{let t=pf();t.addBox(0,0,.04,.82,.94,.08,$.darkIron,.62,.65,0),t.addBox(0,0,.19,.18,.88,.3,$.olive,.54,.58,0),t.addBox(0,.04,.32,.38,.84,.07,$.gunmetal,.42,.74,0),t.addBox(0,-.38,.22,.54,.16,.34,$.hazardYel,.6,.2,4),t.addBox(0,.38,.2,.48,.14,.28,$.rust,.68,.45,0);for(let e of[-.28,.28])for(let n of[-.3,0,.3])t.addCylinder(e,n,.095,.032,.032,.04,6,`z`,$.steelLight,.34,.82,0);e.buttress=t.toGeometry()}{let t=pf();t.addBox(0,.34,.12,.96,.07,.22,$.gunmetal,.46,.74,0),t.addBox(0,-.34,.12,.96,.07,.22,$.gunmetal,.46,.74,0);for(let e=-3;e<=3;e++)t.addBox(e*.135,0,.06,.04,.66,.04,$.darkIron,.55,.7,0);t.addCylinder(0,.16,.15,.068,.068,.98,8,`x`,$.cableBlk,.52,.18,0),t.addCylinder(0,0,.16,.078,.078,.98,8,`x`,$.cableBlk,.48,.2,0),t.addCylinder(0,-.17,.14,.056,.056,.98,8,`x`,$.rust,.58,.48,0);for(let e of[-.36,.36])t.addBox(e,0,.19,.06,.74,.05,$.steelLight,.38,.8,0);e.cable_tray=t.toGeometry()}{let t=pf();t.addBox(0,0,.045,.88,.88,.09,$.gunmetal,.5,.72,0),t.addBox(0,0,.11,.64,.64,.06,$.olive,.58,.46,0),t.addBox(0,0,.13,.78,.1,.06,$.rust,.66,.42,0),t.addBox(0,0,.13,.1,.78,.06,$.rust,.66,.42,0),t.addCylinder(0,0,.17,.16,.13,.14,8,`z`,$.darkIron,.44,.78,0),t.addCylinder(0,0,.24,.07,.07,.07,6,`z`,$.steelLight,.3,.88,0);for(let e of[-.32,.32])for(let n of[-.32,.32])t.addCylinder(e,n,.11,.055,.055,.07,6,`z`,$.steelLight,.32,.85,0);e.anchor_plate=t.toGeometry()}{let t=pf();t.addBox(0,0,.19,.94,.64,.34,$.steelLight,.42,.76,0);for(let e of[-.42,0,.42])t.addBox(e,0,.2,.08,.72,.4,$.gunmetal,.48,.78,0);t.addBox(0,0,.37,.32,.36,.04,$.olive,.54,.52,0),t.addBox(.11,0,.39,.04,.14,.04,$.darkIron,.4,.82,0),e.duct_trunk=t.toGeometry()}{let t=pf();t.addBox(0,0,.03,.92,.84,.06,$.darkIron,.6,.62,0);let n=[-.24,0,.24],r=[$.olive,$.copper,$.gunmetal],i=[.082,.095,.072];for(let e=0;e<3;e++){t.addCylinder(0,n[e],.17,i[e],i[e],.96,10,`x`,r[e],.36,.78,0);for(let r of[-.28,.28])t.addCylinder(r,n[e],.17,i[e]*1.32,i[e]*1.32,.07,10,`x`,$.darkIron,.44,.8,0)}t.addBox(0,0,.17,.14,.68,.18,$.rust,.58,.6,0),e.pipe_manifold=t.toGeometry()}{let t=pf();t.addBox(0,0,.04,.78,.78,.04,$.warmGlow,.4,.1,1),t.addBox(0,.41,.14,.94,.12,.24,$.gunmetal,.46,.74,0),t.addBox(0,-.41,.14,.94,.12,.24,$.gunmetal,.46,.74,0),t.addBox(-.41,0,.14,.12,.74,.24,$.gunmetal,.46,.74,0),t.addBox(.41,0,.14,.12,.74,.24,$.gunmetal,.46,.74,0),t.addTorusXY(0,0,.16,.35,.04,16,6,$.darkIron,.44,.78,0);for(let e of[-.26,-.09,.09,.26])t.addBox(0,e,.255,.76,.036,.06,$.steelLight,.38,.82,0,0,.45);e.louver_fan=t.toGeometry()}{let t=pf();t.addCylinder(0,0,.14,.085,.075,.08,10,`z`,$.darkIron,.38,.82,0);for(let e=0;e<5;e++){let n=e/5*Math.PI*2,r=Math.cos(n)*.18,i=Math.sin(n)*.18;t.addBox(r,i,.14,.26,.095,.025,$.steelLight,.34,.85,0,n,.32)}e.louver_fan_rotor=t.toGeometry()}{let t=pf();t.addBox(0,0,.13,.84,.92,.26,$.olive,.5,.56,0),t.addBox(0,0,.265,.74,.8,.04,$.gunmetal,.44,.7,0),t.addBox(0,-.32,.285,.7,.11,.025,$.hazardYel,.55,.2,4),t.addBox(.28,0,.3,.06,.22,.06,$.steelLight,.32,.86,0),t.addBox(-.37,.24,.27,.05,.12,.06,$.darkIron,.48,.78,0),t.addBox(-.37,-.24,.27,.05,.12,.06,$.darkIron,.48,.78,0),t.addCylinder(-.18,.48,.12,.045,.045,.14,8,`y`,$.darkIron,.44,.8,0),t.addCylinder(.18,.48,.12,.045,.045,.14,8,`y`,$.darkIron,.44,.8,0),t.addCylinder(-.18,.26,.295,.042,.042,.035,8,`z`,$.ledGreen,.15,.1,2),t.addCylinder(-.04,.26,.295,.042,.042,.035,8,`z`,$.ledAmber,.15,.1,2.2),t.addBox(.14,.24,.29,.2,.12,.02,$.dialFace,.25,.12,.85),e.breaker_cabinet=t.toGeometry()}{let t=pf();t.addBox(0,0,.02,.86,.84,.03,[.05,.055,.06],.9,.1,0),t.addBox(0,.41,.06,.94,.1,.11,$.darkIron,.56,.74,0),t.addBox(0,-.41,.06,.94,.1,.11,$.darkIron,.56,.74,0),t.addBox(-.42,0,.06,.1,.74,.11,$.darkIron,.56,.74,0),t.addBox(.42,0,.06,.1,.74,.11,$.darkIron,.56,.74,0);for(let e=-3;e<=3;e++)t.addBox(e*.11,0,.075,.045,.74,.08,$.rust,.64,.62,0);t.addBox(0,0,.085,.78,.05,.05,$.gunmetal,.5,.72,0),e.drain_grate=t.toGeometry()}{let t=pf();t.addCylinder(-.28,0,.18,.036,.036,.96,8,`y`,$.hazardYel,.52,.42,0),t.addCylinder(.28,0,.18,.036,.036,.96,8,`y`,$.hazardYel,.52,.42,0);for(let e=0;e<5;e++){let n=-.38+e*.19;t.addCylinder(0,n,.18,.025,.025,.56,8,`x`,$.steelLight,.36,.82,0)}for(let e of[-.28,.28])for(let n of[-.34,.34])t.addBox(e,n,.09,.06,.08,.18,$.darkIron,.54,.74,0),t.addBox(e,n,.02,.14,.16,.04,$.gunmetal,.5,.74,0);e.service_ladder=t.toGeometry()}{let t=pf();t.addBox(0,0,.035,.9,.84,.07,$.gunmetal,.46,.74,0),t.addBox(0,0,.075,.78,.12,.04,$.rust,.62,.55,0);for(let e of[-.3,0,.3])for(let n of[-.26,0,.26])t.addCylinder(e,n,.095,.062,.052,.065,6,`z`,$.steelLight,.3,.88,0);e.rivet_cluster=t.toGeometry()}{let t=pf();t.addCylinder(0,0,.05,.22,.2,.1,10,`z`,$.darkIron,.5,.76,0),t.addCylinder(0,0,.18,.068,.062,.22,10,`z`,$.brass,.32,.86,0),t.addTorusXY(0,0,.3,.34,.052,18,8,$.valveRed,.42,.46,0);for(let e=0;e<5;e++){let n=e/5*Math.PI*2;t.addBox(Math.cos(n)*.17,Math.sin(n)*.17,.3,.32,.045,.042,$.valveRed,.44,.46,0,n,0)}t.addCylinder(0,0,.33,.075,.065,.07,6,`z`,$.steelLight,.3,.88,0),e.valve_wheel=t.toGeometry()}{let t=pf();t.addBox(0,0,.03,.92,.44,.06,$.darkIron,.56,.7,0),t.addCylinder(0,.1,.16,.085,.085,.96,10,`x`,$.copper,.34,.82,0),t.addCylinder(0,-.1,.15,.068,.068,.96,10,`x`,$.olive,.44,.62,0);for(let e of[-.26,.26])t.addBox(e,0,.16,.09,.48,.22,$.steelLight,.36,.84,0),t.addCylinder(e,.2,.28,.035,.035,.05,6,`z`,$.brass,.32,.86,0),t.addCylinder(e,-.2,.28,.035,.035,.05,6,`z`,$.brass,.32,.86,0);e.pipe_clamp=t.toGeometry()}{let t=pf();t.addBox(0,-.22,.06,.32,.28,.12,$.darkIron,.52,.74,0),t.addCylinder(0,-.06,.11,.055,.055,.24,8,`y`,$.brass,.32,.86,0),t.addCylinder(0,.14,.15,.28,.28,.16,16,`z`,$.brass,.34,.84,0),t.addTorusXY(0,.14,.23,.26,.032,16,6,$.steelLight,.28,.88,0),t.addCylinder(0,.14,.225,.23,.23,.02,16,`z`,$.dialFace,.25,.08,.9),t.addBox(.11,.22,.24,.11,.045,.015,$.valveRed,.4,.1,.85,-.65,0),t.addBox(.05,.18,.25,.2,.028,.018,$.cableBlk,.3,.2,0,.55,0),t.addCylinder(0,.14,.255,.035,.035,.03,8,`z`,$.darkIron,.35,.85,0),e.pressure_gauge=t.toGeometry()}{let t=pf();t.addBox(0,0,.04,.92,.56,.06,$.steelLight,.46,.55,0),e.stencil_plaque=t.toGeometry()}{let t=pf();t.addBox(0,0,.04,.48,.62,.08,$.darkIron,.52,.74,0),t.addCylinder(0,0,.12,.2,.18,.1,12,`z`,$.gunmetal,.44,.78,0),t.addCylinder(0,0,.23,.13,.09,.18,12,`z`,$.warmGlow,.12,.05,1),t.addTorusXY(0,0,.24,.19,.022,14,6,$.steelLight,.36,.84,0),t.addTorusXY(0,0,.33,.14,.02,14,6,$.steelLight,.36,.84,0);for(let e=0;e<4;e++){let n=e/4*Math.PI*2+Math.PI*.25;t.addCylinder(Math.cos(n)*.18,Math.sin(n)*.18,.22,.018,.018,.24,6,`z`,$.steelLight,.36,.84,0)}e.floodlight_cage=t.toGeometry()}{let t=pf();t.addCylinder(0,0,.04,.32,.3,.08,12,`z`,$.gunmetal,.48,.76,0),t.addBox(0,.08,.11,.24,.14,.12,$.darkIron,.46,.78,0),t.addTorusXY(0,-.06,.18,.21,.048,16,8,$.steelLight,.34,.86,0);for(let e=0;e<4;e++){let n=e/4*Math.PI*2+Math.PI*.25;t.addCylinder(Math.cos(n)*.21,Math.sin(n)*.21,.09,.036,.036,.04,6,`z`,$.rust,.56,.65,0)}e.tie_ring=t.toGeometry()}{let t=pf();t.addCylinder(0,0,.05,.38,.28,.1,7,`z`,$.basalt,.88,.08,0),t.addCrystalSpire(0,0,.06,.1,.14,.98,.11,.72,$.crystalCyan,3),t.addCrystalSpire(-.14,.09,.06,-.44,.3,.85,.085,.54,$.crystalCyan,3),t.addCrystalSpire(.16,-.08,.06,.48,-.26,.84,.082,.5,$.crystalAmber,3.2),t.addCrystalSpire(-.08,-.15,.06,-.25,-.48,.84,.072,.44,$.crystalCyan,3),t.addCrystalSpire(.11,.16,.06,.32,.42,.85,.068,.4,$.crystalAmber,3.2),e.mineral_crystal=t.toGeometry()}return e}function hf(){if(typeof document>`u`){let e=new ar(new Uint8Array([180,150,90,255]),1,1,m);return e.needsUpdate=!0,{texture:e,cols:3,rows:3}}let e=document.createElement(`canvas`);e.width=1152,e.height=672;let n=e.getContext(`2d`);for(let e=0;e<Qd.length;e++){let t=e%3,r=Math.floor(e/3),i=t*384,a=r*224,o=Qd[e];n.fillStyle=o.bg,n.fillRect(i,a,384,224);for(let t=0;t<224;t+=3){let r=.03+.04*tf(ef(e*97+t,3,7));n.fillStyle=t%6==0?`rgba(255,255,255,${r})`:`rgba(0,0,0,${r*1.4})`,n.fillRect(i,a+t,384,2)}n.save(),n.beginPath(),n.rect(i+10,a+10,364,26),n.rect(i+10,a+224-10-26,364,26),n.clip(),n.fillStyle=o.accent,n.fillRect(i,a,384,224),n.fillStyle=`#141618`;for(let e=-224;e<608;e+=34)n.beginPath(),n.moveTo(i+e,a),n.lineTo(i+e+17,a),n.lineTo(i+e-40,a+224),n.lineTo(i+e-57,a+224),n.closePath(),n.fill();n.restore(),n.strokeStyle=o.accent,n.lineWidth=4,n.strokeRect(i+14,a+42,356,140);for(let e of[i+22,i+384-22])for(let t of[a+22,a+224-22])n.fillStyle=`#6c747a`,n.beginPath(),n.arc(e,t,7,0,Math.PI*2),n.fill(),n.strokeStyle=`#1b1f22`,n.lineWidth=2,n.stroke();n.fillStyle=`#ece9dc`,n.textAlign=`center`,n.textBaseline=`middle`,n.font=`bold 46px monospace`,n.fillText(o.top,i+192,a+100.8),n.fillStyle=o.accent,n.font=`bold 20px monospace`,n.fillText(o.sub,i+192,a+150.08),n.fillStyle=`rgba(20,18,16,0.22)`;for(let t=0;t<18;t++){let r=i+tf(ef(e,t,19))*384,o=a+tf(ef(e,t,29))*224,s=6+tf(ef(e,t,43))*22;n.fillRect(r,o,s,2)}}let r=new Hr(e);return r.colorSpace=k,r.wrapS=t,r.wrapT=t,r.anisotropy=4,r.needsUpdate=!0,{texture:r,cols:3,rows:3}}var gf=`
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
`,_f=`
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
`,vf=`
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
`,yf=`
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
`;function bf(e,t,n=-.08){if(!t||typeof t.evalFullSDF!=`function`)return e.slice();let r=e.slice();for(let e=0;e<5;e++){let e=t.evalFullSDF(r[0],r[1],r[2])-n;if(Math.abs(e)<.12)break;let[i,a,o]=t.evalGrad(r[0],r[1],r[2]);r[0]+=i*e*.65,r[1]+=a*e*.65,r[2]+=o*e*.65}return r}function xf(e){let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]}function Sf(e,t){return[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]]}function Cf(e,t=null){let n=xf(e),r;if(t){let e=t[0]*n[0]+t[1]*n[1]+t[2]*n[2],i=[t[0]-n[0]*e,t[1]-n[1]*e,t[2]-n[2]*e];Math.hypot(i[0],i[1],i[2])>.15&&(r=xf(i))}r||=xf(Sf(Math.abs(n[1])>.9?[1,0,0]:[0,1,0],n));let i=xf(Sf(n,r));return{xAxis:r,yAxis:i,zAxis:n}}function wf(e,t=1.65){let{width:n,height:r,kind:i,tier:a}=e;if(i===`stencil_plaque`){let e=af(n*.72,.55,1.35);return[e,af(e*.62,.34,.84),.55]}if(i===`valve_wheel`||i===`pressure_gauge`||i===`floodlight_cage`||i===`tie_ring`){let e=af(Math.min(n,r)*.52,.32,.72);return[e,e,e]}if(i===`mineral_crystal`){let e=af(Math.min(n,r)*.72,.45,1.15);return[e,e,e*1.18]}if(i===`louver_fan`||i===`breaker_cabinet`){let e=af(n*.76,.62,1.42),t=af(r*.78,.68,1.55);return[e,t,af((e+t)*.45,.65,1.15)]}if(i===`service_ladder`)return[af(n*.68,.58,.92),af(r*.88,1.1,2.2),.85];if(a===0){let e=af(n*.82,.85,t),i=af(r*.82,.85,t);return[e,i,af(Math.min(e,i)*.55,.55,.95)]}let o=af(n*.78,.42,1.35),s=af(r*.78,.42,1.35);return[o,s,af(Math.min(o,s)*.55,.38,.85)]}function Tf(e,t,n,r={}){let i=typeof n==`number`?n:n?.id??1;i===1||e?.hasCheyenneGeom;let a=af(r.depth??2,0,3),o=(r.seed??1986)|0,s=r.shipRadius??1.45,c=r.margin??.75,l=[];if(!e||!Array.isArray(e.rooms)||!Array.isArray(e.edges))return l;let u=0,d=(n,r,i,o,d,f,p,m,h,g=-1,_=!0)=>{let v=sf({u0:-d*.5,u1:d*.5,v0:-f*.5,v1:f*.5},a,p,m);for(let a=0;a<v.length;a++){let d=v[a],f=(d.u0+d.u1)*.5,p=(d.v0+d.v1)*.5,y=[n[0]+r[0]*f+i[0]*p,n[1]+r[1]*f+i[1]*p,n[2]+r[2]*f+i[2]*p];if(t&&typeof t.evalBaseSDF==`function`){let e=t.evalBaseSDF(y[0]+o[0]*.45,y[1]+o[1]*.45,y[2]+o[2]*.45);if(t.evalBaseSDF(y[0]-o[0]*.85,y[1]-o[1]*.85,y[2]-o[2]*.85)<-.95||e>.95)continue}let b=o;if(_&&t&&typeof t.evalFullSDF==`function`){y=bf(y,t,-.06);let e=t.evalGrad(y[0],y[1],y[2]);e[0]*o[0]+e[1]*o[1]+e[2]*o[2]>.35&&(b=e)}let x=wf(d,h?.curvePts?1.32:1.75),S=[x[0]*.5,x[1]*.5,x[2]*.45];if(!ff(y,S,e,s,c)||!ff([y[0]+b[0]*(x[2]*.35),y[1]+b[1]*(x[2]*.35),y[2]+b[2]*(x[2]*.35)],Math.max(S[0],S[1])*.6,e,s,c))continue;let C=g>=0?g%Qd.length:ef(d.seed,u,91)%Qd.length;l.push({...d,worldPos:y,normal:b,tangentU:r,scale:x,halfExtent:S,theme:m,plaqueIdx:C,hostType:h?.curvePts?`edge`:`room`,hostId:h?.id??0})}u++};for(let t of e.edges){if(t.isStub)continue;let n=e.rooms[t.a],r=e.rooms[t.b];if(n&&r){if(t.isArched){let e=r.pos[0]-n.pos[0],i=r.pos[1]-n.pos[1],a=r.pos[2]-n.pos[2],s=Math.max(1,Math.hypot(e,a)),c=e/s,l=a/s,u=-l,f=c,p=e=>{let t=Math.cos(e.rotY||0),n=Math.sin(e.rotY||0);return Math.abs(c*t-l*n)*(e.halfW||10)+Math.abs(c*n+l*t)*(e.halfL||10)},m=p(n)+2.2,h=s-(p(r)+2.2);if(h<=m+3)continue;let g=h-m,_=Math.max(1,Math.min(4,Math.floor(g/5.4))),v=Math.min(4.6,g/_*.86);for(let r=0;r<_;r++){let p=(m+(r+.5)/_*g)/s,h=n.pos[0]+e*p,y=n.pos[1]+i*p,b=n.pos[2]+a*p;for(let e of[-1,1]){let n=e*(t.tunnelHalfW-.14),i=[-u*e,0,-f*e],a=[c*e,0,l*e];d([h+u*n,y-1.85,b+f*n],a,[0,1,0],i,v,4.4,ef(o,t.id*31+r,e>0?1:2),`cheyenne`,t,-1,!0);let s=e*(t.tunnelHalfW*.72),p=xf([-u*e*.72,-.69,-f*e*.72]),m=xf(Sf(p,a));d([h+u*s,y+3.15,b+f*s],a,m,p,v*.85,2.2,ef(o,t.id*43+r,e>0?3:4),`cheyenne`,t,-1,!0)}}}else{let e=t.curvePts;if(!e||e.length<2)continue;let n=e[0],r=e[e.length-1],a=[r[0]-n[0],r[1]-n[1],r[2]-n[2]],s=Math.hypot(a[0],a[1],a[2]);if(s<6)continue;let c=[a[0]/s,a[1]/s,a[2]/s],{xAxis:l,yAxis:u}=Cf(c),f=(t.tunnelR||5.4)-.12,p=Math.max(1,Math.min(3,Math.floor(s/11))),m=i>=2?`basalt`:`cheyenne`;for(let e=0;e<p;e++){let r=.28+(e+.5)/p*.44,i=[n[0]+a[0]*r,n[1]+a[1]*r,n[2]+a[2]*r],s=t.axis===`y`?4:3;for(let n=0;n<s;n++){let r=t.axis===`y`?n/s*Math.PI*2+.4:-.15+n/(s-1)*Math.PI*1.15,a=Math.cos(r),p=Math.sin(r),h=[l[0]*a+u[0]*p,l[1]*a+u[1]*p,l[2]*a+u[2]*p],g=[i[0]+h[0]*f,i[1]+h[1]*f,i[2]+h[2]*f],_=[-h[0],-h[1],-h[2]];d(g,c,xf(Sf(_,c)),_,3.6,2.8,ef(o,t.id*59+e*7+n,17),m,t,-1,!0)}}}}}let f=0;for(let t of e.rooms){let e=t.shape&&t.shape.startsWith(`cheyenne`),n=!e&&i===2&&(t.role===`entry`||t.role===`start`),r=e?`cheyenne`:n?`hybrid`:i>=2?`basalt`:`cheyenne`;if(e||t.isBoxCavern){let n=t.rotY||0,i=Math.cos(n),a=Math.sin(n),s=(e,n,r)=>[t.pos[0]+e*i+r*a,t.pos[1]+n,t.pos[2]-e*a+r*i],c=(e,t,n)=>[e*i+n*a,t,-e*a+n*i],l=t.halfW||10,u=t.halfL||10,p=-t.floorH*.28+.8,m=e?5.2:4.8,h=t.mazeRoomId===-5?8:t.isBoxCavern?4+f++%4:-1,g=l>=14?[-.52,0,.52]:[-.42,.42];for(let e of[-1,1])for(let n=0;n<g.length;n++){let i=g[n]*u*1.15;if(t.shape===`cheyenne_hangar`&&i<-u+11.5)continue;let a=s(e*(l-.16),p,i),f=c(-e,0,0);d(a,c(0,0,e),[0,1,0],f,4.8,m,ef(o,t.id*97+n*13,e>0?11:19),r,t,h,!0)}let _=u>=14?[-.48,.48]:[0];for(let e of[-1,1])if((t.shape!==`cheyenne_hangar`||t.role!==`entry`&&t.role!==`start`||e!==1)&&(t.shape!==`cheyenne_cmd`||e!==-1))for(let n=0;n<_.length;n++){let i=s(_[n]*l*1.15,p,e*(u-.16)),a=c(0,0,-e);d(i,c(e,0,0),[0,1,0],a,4.6,m,ef(o,t.id*113+n*17,e>0?29:37),r,t,h,!0)}if(e){let e=(t.archTop||9)-2.4;for(let n of[-1,1]){let r=l*.64*n,i=xf(c(-n*.58,-.81,0)),a=c(0,0,n),u=xf(Sf(i,a));d(s(r,e,0),a,u,i,5.2,2.4,ef(o,t.id*131,n>0?41:47),`cheyenne`,t,-1,!0)}}}else{let e=Math.max(6,(t.radius||10.5)-.35);for(let n=0;n<6;n++){let i=n/6*Math.PI*2+t.id*.37,a=Math.cos(i),s=Math.sin(i),c=n%2==0?-.6:1.1,l=[t.pos[0]+a*e,t.pos[1]+c,t.pos[2]+s*e],u=[-a,0,-s];d(l,[-s,0,a],[0,1,0],u,4.2,3.8,ef(o,t.id*149+n*23,53),r,t,-1,!0)}}}return l}function Ef(e,t,n,r={}){let i=typeof n==`object`&&n?n:{id:Number(n)||1,fog:[.043,.07,.11],warmLight:[1,.78,.46]},a=i.id??1,o=Array.isArray(r.prebuiltCells)?r.prebuiltCells:Tf(e,t,i,r),s=mf(),c=hf(),l=[];if(Array.isArray(r.fixtures)&&r.fixtures.length>0)for(let e of r.fixtures)l.push(e);else if(e&&Array.isArray(e.rooms)){let t=i.warmLight||[1,.78,.46];for(let n of e.rooms)l.push({pos:[n.pos[0],n.pos[1]+Math.min(4,(n.archTop||6)*.55),n.pos[2]],col:[t[0]*1.25,t[1]*1.25,t[2]*1.25]})}let u=Array.from({length:16},()=>new K(0,9999,0)),d=Array.from({length:16},()=>new K(0,0,0)),f=i.fog||[.043,.07,.11],p=new zi({glslVersion:F,vertexShader:gf,fragmentShader:_f,side:0,uniforms:{uTime:{value:0},uCamPos:{value:new K},uCamFwd:{value:new K(0,0,-1)},uFogColor:{value:new K(f[0],f[1],f[2])},uStratumBlend:{value:a>=2?.65:0},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:u},uLightCols:{value:d}}}),m=new zi({glslVersion:F,vertexShader:vf,fragmentShader:yf,side:0,uniforms:{uAtlasTex:{value:c.texture},uTileScale:{value:new G(1/c.cols,1/c.rows)},uCamPos:{value:new K},uCamFwd:{value:new K(0,0,-1)},uFogColor:{value:new K(f[0],f[1],f[2])},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:u},uLightCols:{value:d}}}),h=new Map,g=0,_=0,v=0;for(let e of o){e.tier===0?g++:e.tier===1?_++:v++;let t=h.get(e.kind);t||(t=[],h.set(e.kind,t)),t.push(e)}let y=new At;y.name=`Area51FractalGreebles`;let b=[],x=[],S=new K;new Ne;let C=new K,w=new nt,T=new nt,E=new Ne,D=new K(0,0,1),O=new Ne;for(let[e,t]of h.entries()){let n=s[e];if(!n||t.length===0)continue;let r=e===`stencil_plaque`,i=r?n.clone():n,a=new mr(i,r?m:p,t.length);a.frustumCulled=!1,a.name=`greeble_${e}`;let o=null;r&&(o=new Float32Array(t.length*2));let l=[];for(let e=0;e<t.length;e++){let n=t[e],{xAxis:i,yAxis:s,zAxis:u}=Cf(n.normal,n.tangentU);T.makeBasis(new K(i[0],i[1],i[2]),new K(s[0],s[1],s[2]),new K(u[0],u[1],u[2]));let d=new Ne().setFromRotationMatrix(T),f=n.worldPos,p=n.scale;if(S.set(f[0],f[1],f[2]),C.set(p[0],p[1],p[2]),w.compose(S,d,C),a.setMatrixAt(e,w),r&&o){let t=n.plaqueIdx%Qd.length,r=t%c.cols,i=Math.floor(t/c.cols);o[e*2]=r/c.cols,o[e*2+1]=1-(i+1)/c.rows}l.push({index:e,tier:n.tier,pos:f,quat:d,scale:p,lastWeight:1})}if(r&&o&&i.setAttribute(`aTileUv`,new or(o,2)),a.instanceMatrix.needsUpdate=!0,y.add(a),b.push({kind:e,mesh:a,geo:r?i:null,records:l}),e===`louver_fan`&&s.louver_fan_rotor){let e=new mr(s.louver_fan_rotor,p,t.length);e.frustumCulled=!1,e.name=`greeble_louver_fan_rotor`;let n=l.map((e,n)=>({...e,rpmSpeed:4.2+tf(ef(t[n].seed,n,77))*3.6,phase:tf(ef(t[n].seed,n,88))*Math.PI*2}));for(let t=0;t<n.length;t++){let r=n[t];S.set(r.pos[0],r.pos[1],r.pos[2]),C.set(r.scale[0],r.scale[1],r.scale[2]),w.compose(S,r.quat,C),e.setMatrixAt(t,w)}e.instanceMatrix.needsUpdate=!0,y.add(e),x.push({mesh:e,records:n})}}return{group:y,stats:{macroCount:g,mesoCount:_,microCount:v,totalInstances:g+_+v},cells:o,update:(e,t=0,n={})=>{let r=lf(e),i=n.lodRadiusScale??1,a=n.maxTier??2,o=n.showMacro??!0,s=n.showMeso??!0,c=n.showMicro??!0,f=n.camFwd?lf(n.camFwd):[0,0,-1],h=n.horizonBend??0,g=Array.isArray(n.fixtures)&&n.fixtures.length>0?n.fixtures:l;if(g.length>0){let e=g.slice().sort((e,t)=>(e.pos[0]-r[0])**2+(e.pos[1]-r[1])**2+(e.pos[2]-r[2])**2-((t.pos[0]-r[0])**2+(t.pos[1]-r[1])**2+(t.pos[2]-r[2])**2)),t=Math.min(16,e.length);for(let t=0;t<16;t++){let n=e[t];n?(u[t].set(n.pos[0],n.pos[1],n.pos[2]),d[t].set(n.col[0],n.col[1],n.col[2])):(u[t].set(0,9999,0),d[t].set(0,0,0))}p.uniforms.uLightCount.value=t,m.uniforms.uLightCount.value=t}p.uniforms.uTime.value=t,p.uniforms.uCamPos.value.set(r[0],r[1],r[2]),p.uniforms.uCamFwd.value.set(f[0],f[1],f[2]),p.uniforms.uHorizonBend.value=h,typeof n.stratumBlend==`number`&&(p.uniforms.uStratumBlend.value=n.stratumBlend),m.uniforms.uCamPos.value.set(r[0],r[1],r[2]),m.uniforms.uCamFwd.value.set(f[0],f[1],f[2]),m.uniforms.uHorizonBend.value=h;let _=0,v=0,y=0;for(let e=0;e<b.length;e++){let t=b[e],n=!1;for(let e=0;e<t.records.length;e++){let l=t.records[e],u=l.pos[0]-r[0],d=l.pos[1]-r[1],f=l.pos[2]-r[2],p=cf(Math.hypot(u,d,f),i),m=0;if(m=l.tier===0?o&&a>=0?p.macro:0:l.tier===1?s&&a>=1?p.meso:0:c&&a>=2?p.micro:0,m>.02&&(l.tier===0?_++:l.tier===1?v++:y++),Math.abs(m-l.lastWeight)>.0025){l.lastWeight=m;let e=m<.003?0:m;S.set(l.pos[0],l.pos[1],l.pos[2]),C.set(l.scale[0]*e,l.scale[1]*e,l.scale[2]*e),w.compose(S,l.quat,C),t.mesh.setMatrixAt(l.index,w),n=!0}}n&&(t.mesh.instanceMatrix.needsUpdate=!0)}for(let e=0;e<x.length;e++){let n=x[e];for(let e=0;e<n.records.length;e++){let o=n.records[e],c=o.pos[0]-r[0],l=o.pos[1]-r[1],u=o.pos[2]-r[2],d=cf(Math.hypot(c,l,u),i),f=s&&a>=1&&d.meso>.003?d.meso:0;E.setFromAxisAngle(D,t*o.rpmSpeed+o.phase),O.copy(o.quat).multiply(E),S.set(o.pos[0],o.pos[1],o.pos[2]),C.set(o.scale[0]*f,o.scale[1]*f,o.scale[2]*f),w.compose(S,O,C),n.mesh.setMatrixAt(o.index,w)}n.mesh.instanceMatrix.needsUpdate=!0}return{activeMacro:_,activeMeso:v,activeMicro:y}},dispose:()=>{for(let e of Object.values(s))e.dispose();for(let e of b)e.geo&&e.geo.dispose(),e.mesh.dispose();for(let e of x)e.mesh.dispose();c.texture.dispose(),p.dispose(),m.dispose()}}}var Df=Math.PI*2,Of=34,kf=Of*.5,Af=260;function jf(e,t,n){return e<t?t:e>n?n:e}function Mf(e,t,n){let r=t-e;if(Math.abs(r)<1e-8)return n<e?0:1;let i=jf((n-e)/r,0,1);return i*i*(3-2*i)}function Nf(e){return e-Math.floor(e)}function Pf(e){return Nf(Math.sin(e*127.1+311.7)*43758.5453123)}function Ff(e){let t=e>>>0||1986;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}function If(e,t=0,n=0,r=0){return e?Array.isArray(e)||ArrayBuffer.isView(e)?[Number.isFinite(e[0])?e[0]:t,Number.isFinite(e[1])?e[1]:n,Number.isFinite(e[2])?e[2]:r]:[Number.isFinite(e.x)?e.x:t,Number.isFinite(e.y)?e.y:n,Number.isFinite(e.z)?e.z:r]:[t,n,r]}function Lf(e,t,n){let r=Math.abs(t)<.9?0:1,i=+(Math.abs(t)<.9),a=i*n-0*t,o=0*e-r*n,s=r*t-i*e,c=Math.hypot(a,o,s)||1;a/=c,o/=c,s/=c;let l=t*s-n*o,u=n*a-e*s,d=e*o-t*a;return[a,o,s,l,u,d]}function Rf(e,t=0){let n=Number.isFinite(e)?e:0,r=Number.isFinite(t)?t:0,i=Pf(r*12.9898+1.2345),a=Pf(r*78.233+9.173),o=2.6+i*1.4,s=n+a*o,c=Math.floor(s/o),l=s-c*o,u=Pf(c*37.719+r*113.17+4.31),d=Pf(c*91.13+r*47.29+11.7),f=Pf(c*53.47+r*19.83+23.9),p=Pf(c*71.91+r*61.37+31.4),m=Math.sin(n*120*Math.PI+r*6.2831853)*.008;if(!(u<.72||!(c&1)&&u<.96))return jf(1+m,.15,1.15);let h=.28+f*.46,g=l-(.22+d*Math.max(.2,o-h-.44));if(g<0||g>h)return jf(1+m,.15,1.15);let _=g/h,v=Math.sin(_*Math.PI),y=u<.34;if(y&&_>.24&&_<.48)return .15;if(y&&_>=.48&&_<.56)return jf(1+.14*Math.sin((_-.48)/.08*Math.PI),.15,1.15);let b=12+p*18,x=Math.floor(g*b),S=Nf(g*b),C=Pf(x*17.31+c*101.7+r*29.13),w=.72+.28*Math.abs(Math.sin(n*60*Math.PI+r*3.1)),T=1;if(C<.2)T=.15;else if(C<.68){let e=.18+C/.68*.5,t=S<.62?0:Mf(.62,1,S);T=e+(1-e)*t*.45}else T=C>.9?1.04+(C-.9):.86+C*.14;return jf(1+(T*w-1)*Mf(0,.16,v),.15,1.15)}function zf(e,t,n,r=.5,i=11){if(!Number.isFinite(i)||i<=0)return[0,0,0];let a=If(e,0,0,0),o=If(t,0,0,0),s=If(n,0,1,0),c=Math.hypot(s[0],s[1],s[2]),l,u,d;c>1e-6?(l=s[0]/c,u=s[1]/c,d=s[2]/c):(l=0,u=1,d=0);let f=a[0]-o[0],p=a[1]-o[1],m=a[2]-o[2],h=f*f+p*p+m*m,g=Math.sqrt(h);if(!Number.isFinite(g)||g>=i)return[0,0,0];let _=g/i,v=(1-_)*(1-_),y=1.6,b=v/(1+h/(y*y)*.42),x=f*l+p*u+m*d,S=f-l*x,C=p-u*x,w=m-d*x,T=Math.hypot(S,C,w),E=0,D=0,O=0;T>1e-5&&(E=S/T,D=C/T,O=w/T);let k=u*O-d*D,A=d*E-l*O,j=l*D-u*E,M=Mf(1.8,-1.6,x),N=.42+1.18*M,P=(.2+1.45*jf(Number.isFinite(r)?r:.5,0,2.5))*13.5*b*N,F=Mf(0,.75,T),I=P*(.85+.4*M)*F,L=P*.46*Mf(0,2,T),R=-P*.58*(1-Mf(1.6,5.2,T))+P*.24*Mf(3.4,7.5,T)*M,ee=E*I+k*L+l*R,te=D*I+A*L+u*R,z=O*I+j*L+d*R;return[Number.isFinite(ee)?ee:0,Number.isFinite(te)?te:0,Number.isFinite(z)?z:0]}function Bf(e=96,t=1986){let n=Math.max(1,Math.floor(Number.isFinite(e)?e:96)),r=Ff(t+4099),i=new Uint8Array(n),a=new Uint8Array(n),o=new Float32Array(n*3),s=new Float32Array(n*3),c=new Float32Array(n*3),l=new Float32Array(n*3),u=new Float32Array(n),d=new Float32Array(n),f=new Float32Array(n),p=new Float32Array(n),m=0,h=0;function g(){for(let e=0;e<n;e++){let t=(m+e)%n;if(i[t]===0)return m=(t+1)%n,t}let e=m,t=-1;for(let r=0;r<n;r++){let n=d[r]>1e-4?u[r]/d[r]:1;n>t&&(t=n,e=r)}return m=(e+1)%n,e}function _(e,t=[0,-1,0],m=1){let _=If(e,0,0,0),v=If(t,0,-1,0),y=Math.hypot(v[0],v[1],v[2]),b=y>1e-6?v[0]/y:0,x=y>1e-6?v[1]/y:-1,S=y>1e-6?v[2]/y:0,C=jf(Number.isFinite(m)?m:1,.15,3),w=jf(Math.round(8+C*14),4,n),[T,E,D,O,k,A]=Lf(b,x,S);for(let e=0;e<w;e++){let t=g(),n=t*3,m=+(e%9<5),v=r()*Df,y=(.15+r()*.95)*(.65+C*.35),w=Math.cos(v),j=Math.sin(v),M=.12+r()*.36;o[n]=_[0]+b*M+(T*w+O*j)*y,o[n+1]=_[1]+x*M+(E*w+k*j)*y,o[n+2]=_[2]+S*M+(D*w+A*j)*y;let N=(m?1.4+r()*4.4:.7+r()*2.4)*(.6+C*.5),P=(m?.8+r()*3.1:.6+r()*2.1)*(.6+C*.45);s[n]=b*N+(T*w+O*j)*P,s[n+1]=x*N+(E*w+k*j)*P-(m?.6+r()*1.4:.25+r()*.55),s[n+2]=S*N+(D*w+A*j)*P,c[n]=r()*Df,c[n+1]=r()*Df,c[n+2]=r()*Df;let F=m?7.5:1.4;l[n]=(r()-.5)*F,l[n+1]=(r()-.5)*F,l[n+2]=(r()-.5)*F,u[t]=0,d[t]=m?.75+r()*.85:1.05+r()*1.15,f[t]=m?(.07+r()*.13)*(.85+C*.15):(.42+r()*.68)*(.8+C*.25),a[t]=m,p[t]=r(),i[t]===0&&(i[t]=1,h++)}return w}function v(e){if(!Number.isFinite(e)||e<=0)return h;let t=Math.min(e,10),r=Math.max(1,Math.ceil(t/.05)),f=t/r,p=Math.exp(-.55*f),m=Math.exp(-2.45*f);for(let e=0;e<r;e++){let e=0;for(let t=0;t<n;t++){if(i[t]===0)continue;let n=u[t]+f;if(n>=d[t]){i[t]=0,u[t]=d[t];continue}u[t]=n,e++;let r=t*3,h=a[t]===1,g=h?-12.5:-2.2,_=h?p:m;s[r]*=_,s[r+1]=s[r+1]*_+g*f,s[r+2]*=_,o[r]+=s[r]*f,o[r+1]+=s[r+1]*f,o[r+2]+=s[r+2]*f,c[r]+=l[r]*f,c[r+1]+=l[r+1]*f,c[r+2]+=l[r+2]*f}if(h=e,h===0)break}return h}function y(){i.fill(0),u.fill(0),h=0,m=0}function b(e){if(e<0||e>=n)return null;let t=e*3;return{active:i[e]===1,kind:a[e],pos:[o[t],o[t+1],o[t+2]],vel:[s[t],s[t+1],s[t+2]],rot:[c[t],c[t+1],c[t+2]],age:u[e],life:d[e],size:f[e],seed:p[e]}}return{maxParticles:n,get activeCount(){return h},getActiveCount:()=>h,active:i,kind:a,pos:o,vel:s,rot:c,rotVel:l,age:u,life:d,size:f,seed:p,triggerBurst:_,step:v,reset:y,getParticle:b}}function Vf(e){return e.transparent=!0,e.depthWrite=!1,e.blending=5,e.blendEquation=100,e.blendSrc=204,e.blendDst=201,e.blendEquationAlpha=100,e.blendSrcAlpha=200,e.blendDstAlpha=201,e}var Hf=`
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
`,Uf=`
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
`,Wf=`
  uniform float uHorizonBend;
  out vec2 vUv;
  void main() {
    vUv = uv;
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`,Gf=`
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
`,Kf=`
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
`,qf=`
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
`,Jf=`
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
`,Yf=`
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
`,Xf=`
  uniform float uHorizonBend;
  out vec3 vWorldNorm;

  void main() {
    vec4 worldPos = modelMatrix * vec4(position, 1.0);
    vWorldNorm = normalize(mat3(modelMatrix) * normal);
    vec4 mv = viewMatrix * worldPos;
    mv.y -= uHorizonBend * (mv.z * mv.z) * 0.0018;
    gl_Position = projectionMatrix * mv;
  }
`,Zf=`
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
`,Qf=`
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
`,$f=`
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
`,ep=`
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
`,tp=`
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
`;function np(e){return e===1?{moteA:new J(`#ffe8c4`),moteB:new J(`#cbe8ff`),exciteTint:new J(`#e8f7ff`),pebbleRock:new J(`#7a7772`),pebbleLight:new J(`#ffe8c4`),puffColor:new J(`#d6cbb8`),driftY:-.14}:e===2?{moteA:new J(`#ff9c42`),moteB:new J(`#38e8ff`),exciteTint:new J(`#ffd38c`),pebbleRock:new J(`#5a4b44`),pebbleLight:new J(`#ff9c42`),puffColor:new J(`#c9946b`),driftY:.28}:e===3?{moteA:new J(`#e8d8b0`),moteB:new J(`#52f0d8`),exciteTint:new J(`#a4fff0`),pebbleRock:new J(`#665f56`),pebbleLight:new J(`#80f0dc`),puffColor:new J(`#9fb5ae`),driftY:.08}:{moteA:new J(`#ff7a6b`),moteB:new J(`#42e8ff`),exciteTint:new J(`#ffc499`),pebbleRock:new J(`#524046`),pebbleLight:new J(`#ff7a6b`),puffColor:new J(`#b5858a`),driftY:.16}}function rp(e,t){let n=new Map,r=(Array.isArray(e)?e:[]).length;if(r===0)return n;let i=Math.max(1,Math.round(r*.18)),a=[];for(let e=0;e<r;e++)a.push({idx:e,score:Pf(e*19.31+t*.731+2.71)});a.sort((e,t)=>e.score-t.score);for(let e=0;e<Math.min(i,r);e++){let r=a[e].idx,i=17+r*31.7+t%997*.37;n.set(r,i)}return n}function ip(e,t){let n=[],r=e&&Array.isArray(e.rooms)?e.rooms:[],i=(e,t,r,i)=>{for(let t=0;t<n.length;t++){let r=n[t].pos;if(Math.hypot(r[0]-e[0],r[1]-e[1],r[2]-e[2])<10)return}n.push({pos:[e[0],e[1]+t,e[2]],phase:r,beamLength:jf(i*1.15,10.5,16.5)})};if(r.length>0){let e=r[0],t=Math.max(4.5,(e.archTop||(e.height?e.height*.46:7.5))-1.3);i(e.pos,t,.35,e.radius||12)}if(t&&t.type===`five_corner`){let e=r.find(e=>e.mazeRoomId===t.bay5HostRoomId);if(e){let t=Math.max(4.5,(e.archTop||(e.height?e.height*.46:7.5))-1.2);i(e.pos,t,2.25,e.radius||12)}else t.outerHintPos&&i(t.outerHintPos,6.4,2.25,12);if(t.drillCornerPos){let e=r.find(e=>Math.hypot(e.pos[0]-t.drillCornerPos[0],e.pos[2]-t.drillCornerPos[2])<5),n=e?Math.max(4.5,(e.archTop||(e.height?e.height*.46:7.5))-1.2):6.4;i(t.drillCornerPos,n,4.4,e?e.radius:12)}}if(n.length<2&&r.length>1){let e=r[Math.floor(r.length/2)],t=Math.max(4.5,(e.archTop||7.2)-1.2);i(e.pos,t,2.4,e.radius||12)}if(n.length<3&&r.length>2){let e=r[r.length-1],t=Math.max(4.5,(e.archTop||7.2)-1.2);i(e.pos,t,4.6,e.radius||12)}return n.length===0&&(i([0,0,0],6.8,.35,12),i([0,0,-34],6.8,2.45,12)),n.slice(0,3)}function ap(e,t){let n=[],r=e&&Array.isArray(e.rooms)?e.rooms:[],i=e&&Array.isArray(e.edges)?e.edges:[],a=new Set(t&&t.type===`five_corner`&&Array.isArray(t.corners)?t.corners.map(e=>e.roomId):[]),o=i.map((e,t)=>{let n=r[e.a],i=r[e.b];if(!n||!i)return null;let o=i.pos[0]-n.pos[0],s=i.pos[1]-n.pos[1],c=i.pos[2]-n.pos[2],l=Math.hypot(o,s,c);if(l<4)return null;let u=a.has(n.mazeRoomId)||a.has(i.mazeRoomId),d=0;return u&&(d+=3),e.axis===`y`&&(d+=2),(e.a===0||e.b===0)&&(d+=1.5),{e,ra:n,rb:i,dx:o,dy:s,dz:c,len:l,prio:d,idx:t}}).filter(Boolean);o.sort((e,t)=>t.prio-e.prio||e.idx-t.idx);let s=[];for(let e=0;e<o.length&&n.length<4;e++){let t=o[e],r=[(t.ra.pos[0]+t.rb.pos[0])*.5,(t.ra.pos[1]+t.rb.pos[1])*.5,(t.ra.pos[2]+t.rb.pos[2])*.5],i=!1;for(let e of s)if(Math.hypot(e[0]-r[0],e[1]-r[1],e[2]-r[2])<14){i=!0;break}if(i)continue;s.push(r);let a=t.e.tunnelR||6,c=n.length%2==0,l=Math.atan2(t.dx,t.dz);n.push({pos:r,yaw:l,axis:t.e.axis,spanW:jf(a*1.95,9,14.5),spanH:jf(a*1.95,9,14.5),tiltZ:(n.length%2==0?1:-1)*(.56+n.length%3*.08),tiltX:t.e.axis===`y`?.65:.22,colorHex:c?`#22f5b8`:`#ff4858`,phase:n.length*1.73+.4,speed:.58+n.length%3*.14})}if(n.length<3){let e=[[0,1.5,-18],[14,1.5,-36],[-14,1.5,-36]];for(let t=n.length;t<3;t++){let i=r[t]?[r[t].pos[0],r[t].pos[1]+1,r[t].pos[2]]:e[t];n.push({pos:i,yaw:t*.9,axis:`z`,spanW:11.5,spanH:11.5,tiltZ:(t%2==0?1:-1)*.62,tiltX:.22,colorHex:t%2==0?`#22f5b8`:`#ff4858`,phase:t*1.73+.4,speed:.62+t*.1})}}return n}function op({graph:e=null,floorNum:t=1,fixtures:n=[],anomaly:r=null,sdfField:i=null,seed:a=1986}={}){let o=Ff((a>>>0)+t*7919),s=np(t),c=new At;c.name=`Area51AtmosphereFx_Floor${t}`;let l=[],u=[],d=[],f=e=>(l.push(e),e),p=(e,t=!0)=>(u.push(e),t&&e.uniforms&&e.uniforms.uHorizonBend&&d.push(e),e),m=new Float32Array(Af*3),h=new Float32Array(Af*3),g=new Float32Array(Af*3),_=new Float32Array(Af),v=new Float32Array(Af),y=new Float32Array(Af),b=e&&Array.isArray(e.rooms)&&e.rooms.length>0?e.rooms[0].pos:[0,0,0],x=i&&typeof i.evalBaseSDF==`function`?(e,t,n)=>i.evalBaseSDF(e,t,n):null,S=i&&typeof i.evalGrad==`function`?(e,t,n)=>i.evalGrad(e,t,n):null,C=new J;for(let e=0;e<Af;e++){let t=e*3,n=b[0]+(o()-.5)*Of,r=b[1]+(o()-.5)*Of,i=b[2]+(o()-.5)*Of;if(x)for(let e=0;e<6&&!(x(n,r,i)<-.5);e++)n=b[0]+(o()-.5)*Of,r=b[1]+(o()-.5)*Of,i=b[2]+(o()-.5)*Of;m[t]=n,m[t+1]=r,m[t+2]=i,h[t]=(o()-.5)*.25,h[t+1]=s.driftY*(.5+o()),h[t+2]=(o()-.5)*.25;let a=o();C.copy(s.moteA).lerp(s.moteB,a<.58?a*.25:.72+(a-.58)*.65),g[t]=C.r,g[t+1]=C.g,g[t+2]=C.b,_[e]=1.15+o()*2.35,v[e]=o()*10,y[e]=0}let w=f(new Nn),T=new vn(m,3);T.setUsage(P);let E=new vn(y,1);E.setUsage(P),w.setAttribute(`position`,T),w.setAttribute(`aColor`,new vn(g,3)),w.setAttribute(`aSize`,new vn(_,1)),w.setAttribute(`aPhase`,new vn(v,1)),w.setAttribute(`aExcite`,E);let D=p(Vf(new zi({glslVersion:F,vertexShader:Hf,fragmentShader:Uf,uniforms:{uTime:{value:0},uPointScale:{value:115},uHorizonBend:{value:0},uCamPos:{value:new K(b[0],b[1],b[2])},uExciteTint:{value:s.exciteTint.clone()}}}))),O=new zr(w,D);O.frustumCulled=!1,O.renderOrder=14,c.add(O);let k=rp(n,a),A=Array.from(k.keys()).sort((e,t)=>e-t);function j(e,t){let n=Math.floor(Number.isFinite(e)?e:-1);if(n<0)return 1;if(k.size>0){let e=k.get(n);return e===void 0?1:Rf(t,e)}return Pf(n*19.31+a*.731+2.71)>=.18?1:Rf(t,17+n*31.7+a%997*.37)}let M=[];if(t===1&&Array.isArray(n)&&A.length>0){let e=f(new Ei(3.8,3.8));for(let t=0;t<A.length;t++){let r=A[t],i=n[r];if(!i||!i.pos)continue;let a=p(Vf(new zi({glslVersion:F,vertexShader:Wf,fragmentShader:Gf,side:2,uniforms:{uHorizonBend:{value:0},uColor:{value:new J(`#d8eeff`)},uOpacity:{value:.24}}}))),o=new Y(e,a);o.position.set(i.pos[0],i.pos[1]-.18,i.pos[2]),o.rotation.x=Math.PI*.5,o.frustumCulled=!1,o.renderOrder=12,c.add(o),M.push({fixtureIndex:r,mat:a})}}let N=[];if(t===2){let t=ip(e,r),n=f(new qr(.46,.58,.42,12)),i=f(new Ti(.44,1)),a=p(new zi({glslVersion:F,vertexShader:Xf,fragmentShader:Zf,uniforms:{uHorizonBend:{value:0},uBaseColor:{value:new J(`#2a2826`)},uEmissive:{value:new J(`#1a0c02`)}}})),o=p(Vf(new zi({glslVersion:F,vertexShader:Wf,fragmentShader:`
            precision highp float;
            uniform vec3 uColor;
            uniform float uOpacity;
            in vec2 vUv;
            out vec4 outColor;
            void main() {
              outColor = vec4(uColor, clamp(uOpacity, 0.0, 0.92));
            }
          `,uniforms:{uHorizonBend:{value:0},uColor:{value:new J(`#ffb13b`)},uOpacity:{value:.85}}})));for(let e=0;e<t.length;e++){let r=t[e],s=new At;s.position.set(r.pos[0],r.pos[1],r.pos[2]);let l=new Y(n,a);l.position.y=.22,s.add(l);let u=new Y(i,o);u.position.y=-.14,s.add(u);let d=new At;d.position.y=-.16,d.rotation.y=r.phase;let m=r.beamLength,h=f(new Jr(m*.27,m,20,1,!0));h.translate(0,-m*.5,0);let g=p(Vf(new zi({glslVersion:F,vertexShader:Kf,fragmentShader:qf,side:2,uniforms:{uTime:{value:0},uHorizonBend:{value:0},uCamPos:{value:new K},uColor:{value:new J(`#ff9624`)},uIntensity:{value:.34}}}))),_=new Y(h,g);_.rotation.set(-Math.PI*.5+.14,0,0),_.frustumCulled=!1,_.renderOrder=15;let v=new Y(h,g);v.rotation.set(-Math.PI*.5+.14,Math.PI,0),v.frustumCulled=!1,v.renderOrder=15,d.add(_,v),s.add(d),c.add(s),N.push({root:s,pivot:d,coneMat:g,basePhase:r.phase,angularSpeed:1.45})}}let I=[];if(t===2){let t=ap(e,r),n=f(new X(.45,.32,.45)),i=p(new zi({glslVersion:F,vertexShader:Xf,fragmentShader:Zf,uniforms:{uHorizonBend:{value:0},uBaseColor:{value:new J(`#22262b`)},uEmissive:{value:new J(`#0c1c18`)}}}));for(let e=0;e<t.length;e++){let r=t[e],a=new At;a.position.set(r.pos[0],r.pos[1],r.pos[2]),a.rotation.y=r.yaw;let o=new At;o.rotation.set(r.tiltX,0,r.tiltZ);let s=f(new Ei(r.spanW,r.spanH,1,1)),l=p(Vf(new zi({glslVersion:F,vertexShader:Jf,fragmentShader:Yf,side:2,uniforms:{uTime:{value:0},uPhase:{value:r.phase},uHorizonBend:{value:0},uColor:{value:new J(r.colorHex)},uCamPos:{value:new K}}}))),u=new Y(s,l);u.frustumCulled=!1,u.renderOrder=13;let d=new Y(n,i);d.position.set(0,r.spanH*.5,0),o.add(u,d),a.add(o),c.add(a),I.push({holder:a,pivot:o,mat:l,baseTiltX:r.tiltX,baseTiltZ:r.tiltZ,phase:r.phase,speed:r.speed})}}let L=Bf(96,a+t*313),R=L.maxParticles,ee=f(new Ci(1,0)),te=new Float32Array(R),z=new or(te,1);z.setUsage(P),ee.setAttribute(`aShade`,z);let ne=new mr(ee,p(new zi({glslVersion:F,vertexShader:Qf,fragmentShader:$f,uniforms:{uHorizonBend:{value:0},uRockTint:{value:s.pebbleRock.clone()},uLightTint:{value:s.pebbleLight.clone()}}})),R);ne.count=0,ne.frustumCulled=!1,ne.renderOrder=11,c.add(ne);let re=f(new Ei(2,2)),B=new Float32Array(R),V=new or(B,1);V.setUsage(P),re.setAttribute(`aLifeFrac`,V);let ie=new mr(re,p(Vf(new zi({glslVersion:F,vertexShader:ep,fragmentShader:tp,side:2,uniforms:{uHorizonBend:{value:0},uPuffColor:{value:s.puffColor.clone()}}}))),R);ie.count=0,ie.frustumCulled=!1,ie.renderOrder=15,c.add(ie);let ae=new nt,oe=new K,se=new Ne,ce=new ft,le=new K;function ue(){let e=0,t=0;if(L.activeCount>0)for(let n=0;n<R;n++){if(L.active[n]===0)continue;let r=n*3,i=L.life[n]>1e-4?jf(L.age[n]/L.life[n],0,1):1;if(L.kind[n]===1){let t=L.size[n]*(1-Mf(.72,1,i)*.75);oe.set(L.pos[r],L.pos[r+1],L.pos[r+2]),ce.set(L.rot[r],L.rot[r+1],L.rot[r+2]),se.setFromEuler(ce);let a=.65+L.seed[n]*.7;le.set(t*a,t*.72,t*(1.35-a*.45)),ae.compose(oe,se,le),ne.setMatrixAt(e,ae),te[e]=.72+L.seed[n]*.48,e++}else{let e=1+i*1.45,a=L.size[n]*e;oe.set(L.pos[r],L.pos[r+1],L.pos[r+2]),se.identity(),le.set(a,a,a),ae.compose(oe,se,le),ie.setMatrixAt(t,ae),B[t]=i,t++}}ne.count=e,ie.count=t,e>0&&(ne.instanceMatrix.needsUpdate=!0,z.needsUpdate=!0),t>0&&(ie.instanceMatrix.needsUpdate=!0,V.needsUpdate=!0)}function de(e,t=[0,-1,0],n=1){let r=L.triggerBurst(e,t,n);return ue(),r}let fe=[0,0,0];function H(e,t,n=null,r=null,i=null){let a=Number.isFinite(e)&&e>0?Math.min(e,.1):0,o=Number.isFinite(t)?t:0,c=!!(n&&n.pos),l=c?If(n.pos,0,0,0):null,u=c?If(n.basis&&n.basis.up||n.up,0,1,0):[0,1,0],f=.5;c&&(Number.isFinite(n.throttle)?f=n.throttle:Number.isFinite(n.thrust)||Number.isFinite(n.boost)?f=jf(Math.abs(n.thrust||0)*.65+(n.boost||0)*.55+.25,0,1.5):Number.isFinite(n.speed)&&(f=jf(.25+n.speed/24,.25,1.4)));let p=r?If(r,0,0,0):l||[b[0],b[1],b[2]],g=i&&Number.isFinite(i.horizonBend)?i.horizonBend:0;for(let e=0;e<d.length;e++)d[e].uniforms.uHorizonBend.value=g;let _=Math.exp(-2.15*a),C=o*.45;for(let e=0;e<Af;e++){let t=e*3,n=v[e],r=m[t],i=m[t+1],o=m[t+2],c=h[t],d=h[t+1],g=h[t+2],b=Math.sin(C+n*1.9+i*.14)*.42,w=s.driftY+Math.cos(C*.8+n*2.3+r*.12)*.22,T=Math.cos(C*.9+n*1.7+o*.14)*.42;c=c*_+b*(1-_),d=d*_+w*(1-_),g=g*_+T*(1-_);let E=0;if(l&&a>0){fe[0]=r,fe[1]=i,fe[2]=o;let e=zf(fe,l,u,f,11),t=Math.hypot(e[0],e[1],e[2]);t>1e-4&&(c+=e[0]*a*1.85,d+=e[1]*a*1.85,g+=e[2]*a*1.85,E=jf(t/10.5,0,1))}let D=Math.hypot(c,d,g);if(D>18){let e=18/D;c*=e,d*=e,g*=e}if(r+=c*a,i+=d*a,o+=g*a,x&&S){let e=x(r,i,o);if(e>-.22&&e<3.5){let t=S(r,i,o),n=e+.28;r+=t[0]*n,i+=t[1]*n,o+=t[2]*n;let a=c*t[0]+d*t[1]+g*t[2];a<0&&(c-=t[0]*a*1.25,d-=t[1]*a*1.25,g-=t[2]*a*1.25)}}let O=!1,k=r-p[0],A=i-p[1],j=o-p[2];(k>kf||k<-17)&&(r=p[0]+((k+kf)%Of+Of)%Of-kf,O=!0),(A>kf||A<-17)&&(i=p[1]+((A+kf)%Of+Of)%Of-kf,O=!0),(j>kf||j<-17)&&(o=p[2]+((j+kf)%Of+Of)%Of-kf,O=!0),O&&(c*=.25,d=s.driftY,g*=.25,x&&x(r,i,o)>-.3&&(r=p[0]+(r-p[0])*.45,i=p[1]+(i-p[1])*.45,o=p[2]+(o-p[2])*.45)),m[t]=r,m[t+1]=i,m[t+2]=o,h[t]=c,h[t+1]=d,h[t+2]=g,y[e]+=(E-y[e])*Math.min(1,a*6.5)}if(T.needsUpdate=!0,E.needsUpdate=!0,D.uniforms.uTime.value=o,D.uniforms.uCamPos.value.set(p[0],p[1],p[2]),i&&Number.isFinite(i.viewportHeight)){let e=Number.isFinite(i.pixelRatio)?i.pixelRatio:1;D.uniforms.uPointScale.value=i.viewportHeight*e*.13}for(let e=0;e<M.length;e++){let t=M[e],n=j(t.fixtureIndex,o);t.mat.uniforms.uOpacity.value=.24*n}for(let e=0;e<N.length;e++){let t=N[e];t.pivot.rotation.y=t.basePhase+o*t.angularSpeed,t.coneMat.uniforms.uTime.value=o,t.coneMat.uniforms.uCamPos.value.set(p[0],p[1],p[2])}for(let e=0;e<I.length;e++){let t=I[e];t.pivot.rotation.x=t.baseTiltX+Math.sin(o*t.speed+t.phase)*.22,t.pivot.rotation.z=t.baseTiltZ+Math.cos(o*t.speed*.7+t.phase)*.08,t.mat.uniforms.uTime.value=o,t.mat.uniforms.uCamPos.value.set(p[0],p[1],p[2])}L.activeCount>0&&(L.step(a),ue())}function pe(){for(let e=0;e<l.length;e++)l[e].dispose();for(let e=0;e<u.length;e++)u[e].dispose();L.reset()}return{group:c,getFixtureFlickerScale:j,triggerImpactDust:de,update:H,dispose:pe,dustPool:L,agingFixtureIndices:A,beaconCount:N.length,laserCount:I.length}}var sp=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,cp=`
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
}`,lp=`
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
}`,up=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
void main() {
  vec3 sum = texture2D(uTex, vUv).rgb * 0.227027;
  sum += (texture2D(uTex, vUv + uDir * 1.384615).rgb + texture2D(uTex, vUv - uDir * 1.384615).rgb) * 0.316216;
  sum += (texture2D(uTex, vUv + uDir * 3.230769).rgb + texture2D(uTex, vUv - uDir * 3.230769).rgb) * 0.070270;
  gl_FragColor = vec4(sum, 1.0);
}`,dp=`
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
}`;function fp(e){let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)}function pp(e,t,n,r,i,a,o,s=1.35,c=1){let l=Math.max(2,Math.min(14,Math.floor(Math.hypot(r-t,i-n)/42)));for(let u=0;u<c;u++){e.beginPath();for(let c=0;c<=l;c++){let d=c/l,f=(fp(a*17.3+o+u*31.1+c*7.7)-.5)*2*s,p=(fp(a*23.1+o+u*47.9+c*11.3)-.5)*2*s,m=t+(r-t)*d+f,h=n+(i-n)*d+p;c===0?e.moveTo(m,h):e.lineTo(m,h)}e.stroke()}}function mp(e,t,n,r,i,a,o,s,c,l=1.35,u=2){for(let d=0;d<u;d++){e.beginPath();for(let u=0;u<=24;u++){let f=u/24,p=a+(o-a)*f,m=(fp(s*19.1+c+d*29.7+u*5.3)-.5)*2*l,h=(fp(s*27.3+c+d*41.3+u*9.1)-.5)*2*l,g=t+Math.cos(p)*r+m,_=n+Math.sin(p)*i+h;u===0?e.moveTo(g,_):e.lineTo(g,_)}e.stroke()}}function hp(e,t,n,r,i,a,o,s){let c=(fp(o*13.7+s)-.5)*.9,l=(fp(o*29.3+s)-.5)*.9;e.save(),e.translate(t+c,n+l),e.rotate(r);let u=i;switch(e.beginPath(),a%8){case 0:e.arc(0,-u*.15,u*.52,Math.PI*.15,Math.PI*.85),e.moveTo(0,-u*.72),e.lineTo(0,u*.65),e.stroke(),e.beginPath(),e.arc(0,-u*.32,u*.13,0,Math.PI*2),e.fill();break;case 1:e.moveTo(-u*.38,-u*.68),e.lineTo(-u*.38,-u*.05),e.quadraticCurveTo(0,u*.25,u*.38,-u*.05),e.lineTo(u*.38,-u*.68),e.moveTo(0,u*.12),e.lineTo(0,u*.72),e.moveTo(-u*.42,u*.42),e.lineTo(u*.42,u*.42),e.stroke();break;case 2:e.arc(0,0,u*.56,-.4,Math.PI*1.25),e.stroke(),e.beginPath(),e.arc(0,0,u*.26,Math.PI*.5,Math.PI*1.9),e.stroke(),e.beginPath(),e.arc(u*.52,-u*.34,u*.11,0,Math.PI*2),e.fill();break;case 3:e.moveTo(-u*.48,-u*.52),e.lineTo(0,u*.18),e.lineTo(u*.48,-u*.52),e.moveTo(-u*.3,-u*.05),e.lineTo(0,u*.58),e.lineTo(u*.3,-u*.05),e.moveTo(-u*.44,-u*.68),e.lineTo(u*.44,-u*.68),e.stroke();break;case 4:e.arc(-u*.24,0,u*.45,-Math.PI*.42,Math.PI*.42),e.stroke(),e.beginPath(),e.arc(u*.24,0,u*.45,Math.PI*.58,Math.PI*1.42),e.stroke(),e.beginPath(),e.moveTo(-u*.48,u*.55),e.lineTo(u*.48,-u*.55),e.stroke();break;case 5:e.moveTo(-u*.35,-u*.66),e.lineTo(-u*.35,u*.48),e.quadraticCurveTo(-u*.35,u*.72,u*.26,u*.52),e.moveTo(-u*.35,-u*.12),e.lineTo(u*.32,-u*.44),e.stroke();for(let t of[-.45,0,.45])e.beginPath(),e.arc(u*.44,t*u,u*.09,0,Math.PI*2),e.fill();break;case 6:e.moveTo(0,-u*.68),e.lineTo(u*.48,0),e.lineTo(0,u*.68),e.lineTo(-u*.48,0),e.closePath(),e.moveTo(-u*.62,0),e.lineTo(u*.62,0),e.stroke();break;default:for(let t=0;t<3;t++){let n=t/3*Math.PI*2;e.beginPath(),e.arc(Math.cos(n)*u*.34,Math.sin(n)*u*.34,u*.22,n-1,n+1),e.stroke()}e.beginPath(),e.arc(0,0,u*.11,0,Math.PI*2),e.fill()}e.restore()}function gp(e,t,n){let r=Q.sub(n,t),i=Q.sub(e,t),a=Q.dot(r,r);if(a<1e-6)return Q.len(i);let o=Math.max(0,Math.min(1,Q.dot(i,r)/a));return Q.len(Q.sub(e,Q.add(t,Q.scale(r,o))))}function _p({aircraftName:e=`F-14A TOMCAT`,pilotCallsign:t=`COWBOY`,startPhase:n=`boarding`,seed:r=null,onComplete:a=()=>{},onAbort:s=()=>{}}={}){let l=r===null?(Date.now()^Math.floor(Math.random()*99999))&65535||1986:Number(r)>>>0,d=document.createElement(`div`);d.id=`area51Fp3dRoot`,d.style.cssText=`position:fixed;inset:0;z-index:9500;background:#141312;color:#e8e1d1;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;user-select:none;overflow:hidden;`,d.innerHTML=`
    <canvas id="a51GlCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;cursor:crosshair;"></canvas>
    <canvas id="a51HudCanvas" style="position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none;"></canvas>
    <div id="a51TopBar" style="position:fixed;top:10px;left:10px;right:10px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;padding:7px 12px;background:rgba(16,15,14,0.86);border:1px solid rgba(232,225,209,0.24);border-radius:6px;backdrop-filter:blur(8px);z-index:20;">
      <div style="display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:0.12em;font-weight:700;color:#f4eee0;text-transform:uppercase;">
        <span id="a51StatusDot" style="width:8px;height:8px;border-radius:50%;background:#6ee7b7;box-shadow:0 0 10px #6ee7b7;"></span>
        <span id="a51TopTitle">LEVEL 3 // S-4 ABYSS • FLOOR 1/5</span>
        <span style="color:#9a9282;font-weight:500;">${t} • SEED #${l}</span>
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
        <div id="a51Narrative" style="font-size:11px;line-height:1.4;color:#f0e9d8;">Touchdown complete. Stepping out of ${e} to board the S-4 Lenticular gravity craft.</div>
      </div>
      <div id="a51ControlsHint" style="background:rgba(16,15,14,0.80);border:1px solid rgba(232,225,209,0.18);border-radius:5px;padding:6px 10px;font-size:10px;line-height:1.48;color:#bdb5a4;text-align:right;backdrop-filter:blur(6px);">
        <div>1-4 Weapons | Hold LMB Fire | W/S/A/D/Q/E 6-DOF | [C] Cam | [V] Style</div>
        <div>Look: Tethered Virtual Stick | I Invert Y | O Options</div>
      </div>
    </div>
  `,document.body.appendChild(d);let f=d.querySelector(`#a51GlCanvas`),p=d.querySelector(`#a51HudCanvas`),m=p.getContext(`2d`),h=new al({canvas:f,antialias:!1,powerPreference:`high-performance`});h.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),h.autoClear=!0;let g=new wa(74,window.innerWidth/Math.max(1,window.innerHeight),.25,360),_=new Hi({side:2}),v=xd(),y=Nu(),b=Tu({environment:`cheyenne`});b.root.visible=!1;let x=Pu(960),S=Dd(v),C=jd(v),w=Od(v),T=null,E=null,D=null,O=h.capabilities.isWebGL2&&(h.extensions.has(`EXT_color_buffer_float`)||h.extensions.has(`EXT_color_buffer_half_float`))?u:o,k=null,A=null,j=null,M=null,N=null,P=null,F=null,I=null,L=g.clone(),R=new vr,ee=new nt,te=new Tn,z=1,ne=1,re={uColorTex:{value:null},uNormTex:{value:null},uDepthTex:{value:null},uSsrTex:{value:null},uBloomHalf:{value:null},uBloomQuarter:{value:null},uRes:{value:new G(1280,720)},uTime:{value:0},uNear:{value:g.near},uFar:{value:g.far},uRenderMode:{value:0},uMedium:{value:0},uHellBlend:{value:0},uMorph:{value:0},uTopo:{value:0},uChroma:{value:0},uTrip:{value:0},uBloom:{value:.22},uBoilHz:{value:12},uHatchDensity:{value:.95},uInkWeight:{value:1.15},uWobble:{value:1.05},uFogAmt:{value:.78},uTransition:{value:.85},uHitFlash:{value:0},uSeamFlash:{value:0},uCarvedHdr:{value:0},uSsrOn:{value:0}},B=new Ei(2,2),V=new Da(-1,1,1,-1,0,1),ie=new Rt,ae=new zi({vertexShader:sp,fragmentShader:dp,uniforms:re,depthTest:!1,depthWrite:!1});ie.add(new Y(B,ae));let oe={uSceneTex:{value:null},uNormTex:{value:null},uDepthTex:{value:null},uProj:{value:new nt},uInvProj:{value:new nt},uInvRes:{value:new G(1/1280,1/720)}},se=new Rt;se.add(new Y(B,new zi({vertexShader:sp,fragmentShader:cp,uniforms:oe,depthTest:!1,depthWrite:!1})));let ce={uTex:{value:null}},le=new Rt;le.add(new Y(B,new zi({vertexShader:sp,fragmentShader:lp,uniforms:ce,depthTest:!1,depthWrite:!1})));let ue={uTex:{value:null},uDir:{value:new G(1,0)}},de=new Rt;de.add(new Y(B,new zi({vertexShader:sp,fragmentShader:up,uniforms:ue,depthTest:!1,depthWrite:!1})));function fe(){let e=Math.min(window.devicePixelRatio||1,1.5),t=Math.max(320,window.innerWidth),n=Math.max(240,window.innerHeight);h.setSize(t,n,!1),z=Math.floor(t*e),ne=Math.floor(n*e),p.width=z,p.height=ne,g.aspect=t/n,g.updateProjectionMatrix(),L.aspect=g.aspect,L.updateProjectionMatrix(),k&&k.dispose(),A&&A.dispose(),j&&j.dispose(),M&&M.dispose(),N&&N.dispose(),P&&P.dispose(),F&&F.dispose(),I&&I.dispose();let r=new Ur(z,ne,c);k=new $e(z,ne,{minFilter:i,magFilter:i,type:O,depthBuffer:!0,depthTexture:r}),A=new $e(z,ne,{minFilter:i,magFilter:i,depthBuffer:!0});let a=Math.max(2,z>>1),o=Math.max(2,ne>>1),s=Math.max(2,z>>2),l=Math.max(2,ne>>2);j=new $e(a,o,{minFilter:i,magFilter:i,type:O,depthBuffer:!0});let u=(e,t)=>new $e(e,t,{minFilter:i,magFilter:i,type:O,depthBuffer:!1});M=u(a,o),N=u(a,o),P=u(a,o),F=u(s,l),I=u(s,l),re.uColorTex.value=k.texture,re.uNormTex.value=A.texture,re.uDepthTex.value=k.depthTexture,re.uSsrTex.value=M.texture,re.uBloomHalf.value=N.texture,re.uBloomQuarter.value=F.texture,re.uRes.value.set(z,ne),oe.uSceneTex.value=k.texture,oe.uNormTex.value=A.texture,oe.uDepthTex.value=k.depthTexture,oe.uInvRes.value.set(1/z,1/ne)}fe();let H=Pd();function pe(){H.ensureAudio()}let me=kl(),U={phase:n,runSeed:l,currentFloor:1,floorsCleared:0,maze:null,anomalyState:Ld(null),radarTrail:[],time:0,boardingTime:0,shutterOpen:0,s4Hover:0,canopySeal:0,archClear:1,archShimmer:0,hellBlend:0,morph:0,shaderFx:{peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:.22},lastBeatIdx:-1,lastBeatDub:-1,paused:!1,renderMode:0,medium:me.medium,autoLevel:me.autoLevel,lookMode:me.lookMode,invertY:me.invertY,sensitivity:me.sensitivity,cameraMode:me.cameraMode||Il.FIRST_PERSON,chaseDist:me.chaseDist??7.2,chaseHeight:me.chaseHeight??1.85,camStiffness:me.camStiffness??11.5,camFov:me.camFov??74,camRollLock:!!me.camRollLock,speedFovKick:me.speedFovKick!==!1,optionsOpen:!1,pos:[0,2.3,14],vel:[0,0,0],basis:sl([0,0,-1],[0,1,0]),angVel:[0,0,0],camState:Gl([0,2.3,14],sl([0,0,-1],[0,1,0])),camFrame:null,aimPoint:[0,2.3,-46],aimHitKind:`horizon`,lastFlight:{thrust:0,strafe:0,vert:0,yawRate:0,pitchRate:0,speed:0,boost:0,damageHeat:0},orbitDrag:{active:!1,lastX:0,lastY:0,dYaw:0,dPitch:0,dZoom:0},shield:ol.maxShield,flux:ol.maxFlux,orbs:ol.startingOrbs,score:0,dronesDestroyed:0,bossDefeated:!1,weapon:`lance`,recoil:0,recoilL:0,recoilR:0,arcActiveT:0,arcTargetPos:null,hitFlash:0,screenShake:0,gunSide:1,fireCooldown:0,orbCooldown:0,wallArcs:[],sealHp:0,sealMaxHp:0,sealAlive:!0,portalUnlocked:!1,flarePos:[0,-999,0],flareAge:99,drones:[],pickups:[],boss:null,bolts:[],walkPos:[0,2.2,13.5],walkYaw:0,walkPitch:.02,walkBob:0,lastStepSign:1,cartZ:5.5,cascadeTriggered:!1,cascadeTimer:0,portalScale:1,lastCartClickZ:5.5,cutsceneIdx:0,cutsceneT:0,creditsScroll:0,keys:{},pointerLocked:!1,mouseX:0,mouseY:0,mouseActive:!1,mouseDownLeft:!1,gamepadConnected:!1,gamepadId:``,prevPadBtns:{confirm:!1,fireOrb:!1,flare:!1,cycleMedium:!1,toggleAutoLevel:!1,toggleInvertY:!1,toggleOptions:!1},transitionFlash:.85,statusMsg:``,statusTimer:0,destroyed:!1},he=d.querySelector(`#a51TopTitle`),ge=d.querySelector(`#a51SkipBtn`),_e=d.querySelector(`#a51CamBtn`),ve=d.querySelector(`#a51RenderBtn`),ye=d.querySelector(`#a51OptCamFpBtn`),be=d.querySelector(`#a51OptCamChaseBtn`),xe=d.querySelector(`#a51OptCamWideBtn`),Se=d.querySelector(`#a51OptCamOrbitBtn`),Ce=d.querySelector(`#a51OptChaseDistRange`),we=d.querySelector(`#a51OptChaseDistVal`),Te=d.querySelector(`#a51OptChaseHeightRange`),Ee=d.querySelector(`#a51OptChaseHeightVal`),De=d.querySelector(`#a51OptCamStiffRange`),Oe=d.querySelector(`#a51OptCamStiffVal`),ke=d.querySelector(`#a51OptCamFovRange`),Ae=d.querySelector(`#a51OptCamFovVal`),je=d.querySelector(`#a51OptRollLockBtn`),Me=d.querySelector(`#a51OptSpeedFovBtn`),W=d.querySelector(`#a51OptPbrBtn`),Ne=d.querySelector(`#a51OptSketchBtn`),Pe=d.querySelector(`#a51MediumBtn`),q=d.querySelector(`#a51FlightBtn`),Fe=d.querySelector(`#a51LookBtn`),Ie=d.querySelector(`#a51InvertBtn`),Le=d.querySelector(`#a51OptsBtn`),Re=d.querySelector(`#a51OptsDrawer`),ze=d.querySelector(`#a51OptsCloseBtn`),Be=d.querySelector(`#a51OptTetherBtn`),Ve=d.querySelector(`#a51OptLockBtn`),He=d.querySelector(`#a51OptInvertBtn`),Ue=d.querySelector(`#a51OptSensRange`),We=d.querySelector(`#a51OptSensVal`),Ge=d.querySelector(`#a51OptAutoLvlBtn`),Ke=d.querySelector(`#a51OptPadStatus`),qe=d.querySelector(`#a51PadBadge`),Je=d.querySelector(`#a51StatusDot`),Ye=d.querySelector(`#a51ControlsHint`),Xe=d.querySelector(`#a51BottomBar`),Ze=d.querySelector(`#a51AbortBtn`),Qe=d.querySelector(`#a51SectorLbl`),et=d.querySelector(`#a51Narrative`);function tt(){return{cameraMode:U.cameraMode,chaseDist:U.chaseDist,chaseHeight:U.chaseHeight,camStiffness:U.camStiffness,camFov:U.camFov,camRollLock:U.camRollLock,speedFovKick:U.speedFovKick}}function rt(){return U.phase===`mine`&&U.cameraMode!==Il.FIRST_PERSON}function it(){Al({lookMode:U.lookMode,invertY:U.invertY,sensitivity:U.sensitivity,autoLevel:U.autoLevel,medium:Math.min(4,U.medium),...tt()})}function at(e,t=2.6){U.statusMsg=e,U.statusTimer=t}function ot(){T&&(rt()?(b.root.visible=!0,b.root.parent!==T.scene&&T.scene.add(b.root),y.setMountMode(`third_person`,b.chinMount)):(b.root.visible=!1,y.setMountMode(`first_person`,T.scene)))}function st(){if(!U.maze)return null;let e=U.currentFloor===1&&T&&T.carvedRig&&T.carvedRig.sdfField?(e,t)=>-T.carvedRig.sdfField.evalFullSDF(t[0],t[1],t[2]):_l;return t=>Bd(U.maze,t,U.anomalyState,e)}function ct(e,t=!0){let n=Object.values(Il).includes(e)?e:Il.FIRST_PERSON,r=U.cameraMode!==Il.FIRST_PERSON;U.cameraMode=n,!r&&n!==Il.FIRST_PERSON&&(U.camState.initialized=!1,U.camState.orbitYaw=.45,U.camState.orbitPitch=.22),ot(),U.phase===`mine`&&T&&(b.syncToShip(U.pos,U.basis),U.camFrame=Yl({camState:U.camState,shipPos:U.pos,shipVel:U.vel,shipBasis:U.basis,prefs:tt(),dt:.016,sdfFn:st()})),it(),t&&at(`CAMERA VIEW: ${(bl[n]||`1st Person`).toUpperCase()}`,1.8),bt()}function lt(e,t=!0){U.lookMode=e===`locked`?`locked`:`tethered`,it(),U.lookMode===`tethered`?(document.pointerLockElement===f&&document.exitPointerLock?.(),at(`LOOK MODE: TETHERED (VIRTUAL STICK)`,1.8)):(U.mouseActive=!1,t&&!U.optionsOpen&&f.requestPointerLock?.(),at(`LOOK MODE: LOCKED (POINTER LOCK)`,1.8)),bt()}function ut(){U.invertY=!U.invertY,it(),at(U.invertY?`PITCH Y-AXIS: INVERTED (FLIGHT STICK)`:`PITCH Y-AXIS: STANDARD (FPS)`,1.8),bt()}function dt(e){U.optionsOpen=!!e,Re&&(Re.style.display=U.optionsOpen?`block`:`none`),U.optionsOpen&&document.pointerLockElement===f&&document.exitPointerLock?.(),bt()}function ft(e,t=10){if(!T)return;let n=0;for(let r of T.debrisPool)if(r.life<=0&&(r.mesh.position.set(e[0],e[1],e[2]),r.mesh.visible=!0,r.vel=[(Math.random()-.5)*24,(Math.random()-.5)*24,(Math.random()-.5)*24],r.life=1.2+Math.random()*.6,n++,n>=t))break}function pt(e){if(!U.maze)return[0,1,0];let t=.28,n=Bd(U.maze,[e[0]+t,e[1],e[2]],U.anomalyState,_l)-Bd(U.maze,[e[0]-t,e[1],e[2]],U.anomalyState,_l),r=Bd(U.maze,[e[0],e[1]+t,e[2]],U.anomalyState,_l)-Bd(U.maze,[e[0],e[1]-t,e[2]],U.anomalyState,_l),i=Bd(U.maze,[e[0],e[1],e[2]+t],U.anomalyState,_l)-Bd(U.maze,[e[0],e[1],e[2]-t],U.anomalyState,_l),a=Math.hypot(n,r,i);return a<1e-4?[0,1,0]:[n/a,r/a,i/a]}function mt(e){let t=pt(e);U.wallArcs.push({pos:[e[0]+t[0]*.18,e[1]+t[1]*.18,e[2]+t[2]*.18],norm:t,age:0,life:.48+Math.random()*.14,seed:Math.random()*100}),U.wallArcs.length>14&&U.wallArcs.shift(),D&&D.triggerImpactDust(e,t,.95),H.playWallFizzle()}function ht(e){U.renderMode=+(e===1),at(U.renderMode===0?`RENDER STYLE: CINEMATIC PBR REALISM`:`RENDER STYLE: SKETCHBOOK INK`,1.8),bt()}function gt(e,t=!1){if(!Du[e])return;let n=U.weapon;U.weapon=e,!t&&n&&n!==e?(pe(),y.startMorph(n,e,.28),H.playMorphStart(.28),at(`WEAPON MORPH // [${Du[e].key}] ${Du[e].label}`,1.5)):t&&y.startMorph(e,e,.01),bt()}function _t(e){E&&=(E.dispose(),null),D&&=(D.dispose(),null),T&&T.carvedRig&&T.carvedRig.dispose();let t=pl(e,U.runSeed);U.currentFloor=t.floor,U.maze=t,U.anomalyState=Ld(t.anomaly),U.radarTrail=[[...t.startPos]];for(let e of v.surfaceMaterials)e.uniforms&&e.uniforms.uHorizonBend&&(e.uniforms.uHorizonBend.value=0);if(T=Ad(t,v),T.scene.add(b.root),T.scene.add(x.group),T.carvedRig&&(t.floor===1||t.floor===2)){let e=T.carvedRig;E=Ef(e.graph,e.sdfField,qu[t.floor]||qu[1],{seed:U.runSeed,maxDepth:2}),T.scene.add(E.group),D=op({graph:e.graph,floorNum:t.floor,fixtures:e.fixtures,anomaly:t.anomaly,sdfField:e.sdfField,seed:U.runSeed}),T.scene.add(D.group),typeof e.setFixtureFlickerFn==`function`&&e.setFixtureFlickerFn(D.getFixtureFlickerScale)}b.setEnvironment({1:`cheyenne`,2:`volcanic`,3:`ossuary`,4:`livingCore`,5:`livingCore`}[t.floor]||`cheyenne`),U.pos=[...t.startPos],U.vel=[0,0,0],U.angVel=[0,0,0],U.basis=sl(t.startFwd,[0,1,0]),U.camState=Gl(U.pos,U.basis),ot(),b.syncToShip(U.pos,U.basis),U.camFrame=Yl({camState:U.camState,shipPos:U.pos,shipVel:U.vel,shipBasis:U.basis,prefs:tt(),dt:.016,sdfFn:st()}),U.aimPoint=Q.add(U.pos,Q.scale(U.basis.fwd,60)),U.aimHitKind=`horizon`,U.drones=t.enemies.map(e=>({...e,pos:[...e.pos],home:[...e.home],shockCrawl:0})),U.pickups=t.pickups.map(e=>({...e,pos:[...e.pos]})),U.boss=t.boss?{...t.boss,pos:[...t.boss.pos],home:[...t.boss.home],shockCrawl:0}:null,U.bolts=[],U.wallArcs=[],U.arcActiveT=0,U.sealMaxHp=t.sealMaxHp,U.sealHp=t.sealMaxHp,U.sealAlive=!!t.sealPos,U.portalUnlocked=!U.sealAlive&&!U.boss,U.hellBlend=t.theme.hellBlend,U.morph=t.theme.morph??0,U.shaderFx={peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:.22,...t.theme.shaderFx||{}},U.flareAge=99,U.transitionFlash=.88,U.archShimmer=.85,e===1?U.archClear=.08:U.archClear=1,U.shield=Math.min(ol.maxShield,Math.max(U.shield,75)+20),U.orbs=Math.min(12,Math.max(U.orbs,6)+2),g.fov=U.camFov||74,g.updateProjectionMatrix(),at(t.isBossFloor?`FLOOR 5/5 // LIVING CORE: ESCHER CUBE & ARCHON MALAKOR!`:`FLOOR ${t.floor}/5 // SHATTER THE SEAL TO OPEN THE WARP PORTAL`,3.8),H.playWarpPortal(),bt()}function vt(e=.22){U.morph=0,U.shaderFx={peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:e}}function yt(e){U.phase=e,U.transitionFlash=.88,U.bolts=[],U.wallArcs=[],Xe&&(Xe.style.display=e===`credits`?`none`:`flex`),e===`boarding`?(U.boardingTime=0,U.shutterOpen=0,U.canopySeal=0,U.archClear=0,U.hellBlend=0,vt(.18),U.pos=[0,2.3,14],U.basis=sl([0,.02,-1],[0,1,0]),g.fov=66,g.updateProjectionMatrix(),ge.style.display=`inline-block`,ge.textContent=`Skip Boarding [Space]`):e===`mine`?(ge.style.display=`none`,_t(1)):e===`cascade`?(ge.style.display=`none`,U.walkPos=[0,2.25,13.5],U.walkYaw=0,U.walkPitch=.04,U.cartZ=5.5,U.lastCartClickZ=5.5,U.cascadeTriggered=!1,U.cascadeTimer=0,U.portalScale=1,U.hellBlend=.35,vt(.42),U.pos=[...U.walkPos],U.basis=sl([0,.04,-1],[0,1,0]),g.fov=68,g.updateProjectionMatrix(),at(`LANDED AT GRAVITON CHAMBER // PUSH SAMPLE CART INTO BEAM`,4.2)):e===`cutscene`?(ge.style.display=`inline-block`,ge.textContent=`Next Scene [Space]`,U.cutsceneIdx=0,U.cutsceneT=0,U.hellBlend=.12,vt(.26),g.fov=65,g.updateProjectionMatrix()):e===`credits`&&(ge.style.display=`inline-block`,ge.textContent=`Claim S-4 & Return [Space]`,U.creditsScroll=0,U.hellBlend=.18,vt(.32),g.fov=66,g.updateProjectionMatrix()),bt()}function bt(){if(Pe.textContent=[`Ink: Auto (Stratum)`,`Ink: Warm Vellum`,`Ink: Obsidian`,`Ink: Hellfire`,`Ink: Bio-Alien`][U.medium%5],Pe.style.opacity=U.renderMode===1?`1.0`:`0.58`,q.textContent=U.autoLevel?`Flight: Auto-Level`:`Flight: 6-DOF Zero-G`,_e){let e=bl[U.cameraMode]||`1st Person`,t=U.cameraMode!==Il.FIRST_PERSON;_e.textContent=`Cam: ${e} [C]`,_e.style.background=t?`rgba(16,62,48,0.94)`:`rgba(26,42,40,0.92)`,_e.style.color=t?`#6ee7b7`:`#a7f3d0`,_e.style.borderColor=t?`rgba(52,211,153,0.82)`:`rgba(110,231,183,0.45)`}if(ve&&(ve.textContent=U.renderMode===0?`Style: PBR Realism [V]`:`Style: Sketchbook [V]`,ve.style.background=U.renderMode===0?`rgba(16,44,62,0.92)`:`rgba(58,48,34,0.92)`,ve.style.color=U.renderMode===0?`#7dd3fc`:`#fde68a`,ve.style.borderColor=U.renderMode===0?`rgba(56,189,248,0.55)`:`rgba(253,230,138,0.55)`),he&&(U.phase===`mine`?he.textContent=`LEVEL 3 // S-4 ABYSS • FLOOR ${U.currentFloor}/5`:U.phase===`cascade`?he.textContent=`LEVEL 3 // GRAVITON TEST CHAMBER`:U.phase===`cutscene`?he.textContent=`LEVEL 3 // EPILOGUE ${U.cutsceneIdx+1}/3`:U.phase===`credits`?he.textContent=`CORONADO COWBOYS // CREDITS`:he.textContent=`LEVEL 3 // AREA 51: HANGAR 18`),Je){let e=U.phase===`mine`&&U.morph>=.72,t=U.phase===`mine`&&U.hellBlend>.55;Je.style.background=e?`#f472b6`:t?`#fb7185`:`#6ee7b7`,Je.style.boxShadow=e?`0 0 12px #ec4899`:t?`0 0 10px #f43f5e`:`0 0 10px #6ee7b7`}U.lookMode===`locked`?(Fe.textContent=U.pointerLocked?`Look: Locked (ESC)`:`Look: Locked (Click)`,Fe.style.borderColor=U.pointerLocked?`rgba(110,231,183,0.85)`:`rgba(253,230,138,0.65)`,Fe.style.color=U.pointerLocked?`#6ee7b7`:`#fde68a`):(Fe.textContent=`Look: Tethered`,Fe.style.borderColor=`rgba(110,231,183,0.45)`,Fe.style.color=`#a7f3d0`),Ie&&(Ie.textContent=U.invertY?`Invert Y: ON`:`Invert Y: OFF`,Ie.style.borderColor=U.invertY?`rgba(110,231,183,0.75)`:`rgba(232,225,209,0.24)`,Ie.style.color=U.invertY?`#6ee7b7`:`#d7cfbe`),qe&&(qe.style.display=U.gamepadConnected?`inline-block`:`none`);let t=`background:#6ee7b7;color:#141312;border:1px solid #a7f3d0;`,n=`background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);`,r=[[ye,Il.FIRST_PERSON],[be,Il.CHASE],[xe,Il.WIDE],[Se,Il.ORBIT]];for(let[e,i]of r)e&&(e.style.cssText=`padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;${U.cameraMode===i?t:n}`);if(Ce&&(Ce.value=String(U.chaseDist)),we&&(we.textContent=`${U.chaseDist.toFixed(1)}m`),Te&&(Te.value=String(U.chaseHeight)),Ee&&(Ee.textContent=`${U.chaseHeight.toFixed(2)}m`),De&&(De.value=String(U.camStiffness)),Oe&&(Oe.textContent=`${U.camStiffness.toFixed(1)}`),ke&&(ke.value=String(U.camFov)),Ae&&(Ae.textContent=`${Math.round(U.camFov)} deg`),je&&(je.textContent=U.camRollLock?`Horizon Lock`:`6-DOF Follow`,je.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${U.camRollLock?t:n}`),Me&&(Me.textContent=U.speedFovKick?`ON`:`OFF`,Me.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${U.speedFovKick?t:n}`),W&&Ne&&(W.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${U.renderMode===0?t:n}`,Ne.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${U.renderMode===1?t:n}`),Be&&Ve&&(Be.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${U.lookMode===`tethered`?t:n}`,Ve.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${U.lookMode===`locked`?t:n}`),He&&(He.textContent=U.invertY?`ON (Flight Stick)`:`OFF (FPS)`,He.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${U.invertY?t:n}`),Ue&&(Ue.value=String(U.sensitivity)),We&&(We.textContent=`${U.sensitivity.toFixed(2)}x`),Ge&&(Ge.textContent=U.autoLevel?`Auto-Level ON`:`6-DOF Zero-G`,Ge.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${U.autoLevel?t:n}`),Ke&&(Ke.textContent=U.gamepadConnected?`GAMEPAD ACTIVE: ${U.gamepadId}`:`GAMEPAD: Plug in or press any button to activate`,Ke.style.color=U.gamepadConnected?`#6ee7b7`:`#9a9282`),Ye){if(U.phase===`cascade`)Ye.innerHTML=`
          <div>W/S/A/D or L-Stick: Walk &amp; Push Test Cart into Beam</div>
          <div>Mouse / R-Stick: Look Around | V Style | I Invert Y | O Options</div>
        `;else{let e=U.gamepadConnected?`Gamepad: L-Stick Move | R-Stick Aim | LB/RB Roll | RT/LT Fire | A/B Up/Down`:U.lookMode===`locked`?`Look: Locked Pointer (Click Canvas to Lock, ESC Unlocks) | I Invert Y | O Options`:`Look: Tethered Virtual Stick (Move from Center to Turn) | I Invert Y | O Options`;Ye.innerHTML=`
          <div>1-4 / Scroll Weapons | Hold LMB Fire | W/S/A/D/Q/E 6-DOF | [C] Cam | [V] Style</div>
          <div>${e}</div>
        `}}U.phase===`boarding`?(Qe.style.color=`#6ee7b7`,U.boardingTime<3.4?(Qe.textContent=`GROOM DRY LAKE // TOUCHDOWN COMPLETE`,et.textContent=`Parked ${e} outside Hangar 18. Blast shutters grinding open into Sector S-4.`):U.boardingTime<7.4?(Qe.textContent=`HANGAR 18 // S-4 "LENTICULAR" TEST ARTICLE`,et.textContent=`Walking past your parked jet toward the hovering Element-115 lenticular disc. Three gravity cones hum beneath its hull.`):(Qe.textContent=`S-4 ARCHED DOME SEALED // LAUNCH CHUTE OPENING`,et.textContent=`Dark curved arches begin phasing transparent as alien symbols ignite along their rims. Dropping into Floor 1.`)):U.phase===`mine`&&U.maze?(Qe.textContent=U.maze.theme.name,Qe.style.color=U.morph>=.72?`#f472b6`:U.hellBlend>.55?`#fb923c`:`#6ee7b7`,U.maze.isBossFloor?et.textContent=U.boss&&U.boss.alive?`BOSS FIGHT: Destroy ARCHON MALAKOR guarding the Portal to Hell! Grab side Element-115 crystals to recharge Shields & Orbs.`:`ARCHON MALAKOR DESTROYED! Fly straight into the stabilized emerald Portal to land at the Graviton Containment Chamber.`:et.textContent=U.sealAlive?`${U.maze.theme.subtitle} Follow the waypoint chevron to the Seal Lock.`:`FLOOR ${U.currentFloor} WARP PORTAL OPEN! Follow the emerald waypoint chevron and fly straight through the swirling portal.`):U.phase===`cascade`?(Qe.style.color=U.cascadeTriggered?`#fb923c`:`#6ee7b7`,U.cascadeTriggered?(Qe.textContent=`WARNING // DIMENSIONAL CASCADE IN PROGRESS`,et.textContent=`Element-115 sample locked into the Graviton Containment Beam! Dimensional feedback collapsing the Portal to Hell...`):(Qe.textContent=`GRAVITON SPECTROMETER // TEST CHAMBER C-33/A`,et.textContent=`S-4 docked. Walk behind the Element-115 Sample Cart on the steel rails and push it forward (W) into the vertical beam to seal the Hell Portal.`)):U.phase===`cutscene`&&(Qe.style.color=`#6ee7b7`,U.cutsceneIdx===0?(Qe.textContent=`EPILOGUE I // VAULT 18: DIMENSIONAL EQUILIBRIUM`,et.textContent=`With the Hell Portal sealed, the inverted USS Enterprise (CVN-65) drifts silently above the cooling abyss.`):U.cutsceneIdx===1?(Qe.textContent=`EPILOGUE II // GROOM DRY LAKE, 04:18 LOCAL`,et.textContent=`Hangar 18 blast shutters grind shut behind your parked ${e}. Nevada desert stillness returns.`):(Qe.textContent=`EPILOGUE III // SECTOR S-4 EYES-ONLY ARCHIVE`,et.textContent=`INCIDENT 115-B CLOSED. Press SPACE, A, or Click to roll credits.`))}function xt(e,t,n,r=!1){if(t===`seal`&&U.sealAlive)U.sealHp=Math.max(0,U.sealHp-n),U.screenShake=.42,r?H.playElectricCrawlHit():H.playHit(!1),U.sealHp<=0?(U.sealAlive=!1,U.portalUnlocked=!0,U.transitionFlash=.65,U.score+=2500,ft(U.maze.sealPos,20),H.playKill(!1),at(`FLOOR ${U.currentFloor} SEAL SHATTERED! ENTER THE EMERALD WARP PORTAL!`,4.8)):at(`FLOOR ${U.currentFloor} SEAL INTEGRITY: ${Math.round(U.sealHp/U.sealMaxHp*100)}%`,1.4);else if(t===`boss`&&U.boss&&U.boss.alive){let e=U.boss.phase;U.boss.hp=Math.max(0,U.boss.hp-n),U.boss.hitT=1,r&&(U.boss.shockCrawl=1),U.screenShake=.48;let t=U.boss.hp/U.boss.maxHp<=.32?3:U.boss.hp/U.boss.maxHp<=.66?2:1;t>e?(U.boss.phase=t,H.playBossPhase(t)):r?H.playElectricCrawlHit():H.playHit(!1),U.boss.hp<=0&&(U.boss.alive=!1,U.bossDefeated=!0,U.portalUnlocked=!0,U.transitionFlash=.92,U.score+=1e4,ft(U.boss.pos,32),H.playKill(!0),at(`ARCHON MALAKOR BANISHED! FLY INTO THE EMERALD PORTAL TO LAND!`,6))}else t===`drone`&&e&&e.alive&&(e.hp-=n,e.hitT=1,r&&(e.shockCrawl=1),e.hp<=0?(e.alive=!1,U.dronesDestroyed++,U.score+=e.type===2?1e3:600,U.screenShake=.45,ft(e.pos,10),H.playKill(e.type===2||U.morph>.5),at(e.type===2?`ABYSSAL SENTINEL BANISHED`:`S-4 SECURITY DRONE DESTROYED`,1.6)):r?H.playElectricCrawlHit():H.playHit(!1))}function St(e=null){if(U.phase!==`mine`)return;let t=e||U.weapon,n=Du[t]||Du.lance;if(t===`orb`){Ct();return}if(U.fireCooldown>0||U.flux<1.5)return;pe(),U.fireCooldown=n.cooldown,U.flux=Math.max(0,U.flux-(t===`prism`?3:1.2)),U.gunSide*=-1;let r=U.gunSide;r<0?U.recoilL=1:U.recoilR=1,U.recoil=t===`prism`?1.15:.65;let i=e=>{if(rt()&&U.aimPoint){let t=Q.sub(U.aimPoint,e);if(Q.len(t)>2)return Q.norm(t)}return U.basis.fwd};if(t===`lance`){let e=y.getMuzzleWorld(r,U.pos,U.basis,`lance`),t=i(e);U.bolts.length>=26&&U.bolts.shift(),U.bolts.push({pos:e,vel:Q.scale(t,n.speed),kind:`lance`,side:r,r:.44,dmg:n.dmg,life:2,age:0,seed:Math.random()*100}),H.playLanceFire(r)}else if(t===`arc`){U.arcActiveT=.22;let e=null,t=null,r=999,i=(n,i,a,o=46)=>{let s=Q.sub(n,U.pos),c=Q.len(s);if(c<1.5||c>o)return;let l=Q.dot(Q.scale(s,1/c),U.basis.fwd);if(l>.8){let o=c*(1.25-l);o<r&&(r=o,e={pos:n,obj:i},t=a)}};for(let e of U.drones)e.alive&&i(e.pos,e,`drone`);if(U.boss&&U.boss.alive&&i(U.boss.pos,U.boss,`boss`,65),U.sealAlive&&U.maze?.sealPos&&i(U.maze.sealPos,null,`seal`,52),e)U.arcTargetPos=[...e.pos],xt(e.obj,t,n.dmg,!0);else{let e=st(),t=[...U.pos];for(let n=0;n<34;n++)if(t=Q.add(t,Q.scale(U.basis.fwd,1.1)),e&&e(t)<.25){mt(t);break}U.arcTargetPos=t}H.playPhaseArc()}else if(t===`prism`){let e=y.getMuzzleWorld(0,U.pos,U.basis,`prism`),t=i(e);for(let[r,i]of[[0,0],[.16,.05],[-.16,.05],[.1,-.12],[-.1,-.12]]){let a=Q.norm(Q.add(Q.add(t,Q.scale(U.basis.right,r)),Q.scale(U.basis.up,i)));U.bolts.length>=26&&U.bolts.shift(),U.bolts.push({pos:[...e],vel:Q.scale(a,n.speed),kind:`prism`,r:.38,dmg:n.dmg,bounces:2,life:2.2,age:0,seed:Math.random()*100})}H.playPrismFire()}}function Ct(){if(U.phase!==`mine`||U.orbCooldown>0||U.orbs<=0)return;pe(),U.orbCooldown=Du.orb.cooldown,U.orbs--,U.recoil=1.35;let e=y.getMuzzleWorld(0,U.pos,U.basis,`orb`),t=U.basis.fwd;if(rt()&&U.aimPoint){let n=Q.sub(U.aimPoint,e);Q.len(n)>2&&(t=Q.norm(n))}U.bolts.length>=26&&U.bolts.shift(),U.bolts.push({pos:e,vel:Q.scale(t,Du.orb.speed),kind:`orb`,r:.68,dmg:Du.orb.dmg,life:3.1,age:0,seed:Math.random()*100}),H.playOrbFire()}function wt(){U.phase===`mine`&&(pe(),U.flarePos=Q.add(U.pos,Q.scale(U.basis.fwd,3)),U.flareAge=0,at(`CHALK PHASE FLARE DEPLOYED`,1.6),H.playFlare())}function Tt(){U.phase===`cutscene`?U.cutsceneIdx<2?(U.cutsceneIdx++,U.cutsceneT=0,U.transitionFlash=.75,bt()):yt(`credits`):U.phase===`credits`&&Et()}function Et(){if(U.destroyed)return;let e={score:U.score+18e3,dronesDestroyed:U.dronesDestroyed,elapsedSec:Math.round(U.time),seed:U.runSeed,revealId:`resonance_cascade_complete`};Jt(),a(e)}function Dt(e,t,n,r,i,a){e.moveTo(t-r,n),e.lineTo(t-r,n-a),e.bezierCurveTo(t-r,n-i*.88,t-r*.34,n-i*1.03,t,n-i),e.bezierCurveTo(t+r*.34,n-i*1.03,t+r,n-i*.88,t+r,n-a),e.lineTo(t+r,n),e.quadraticCurveTo(t,n-i*.035,t-r,n),e.closePath()}function Ot(e,t,n,r,i,a){if(a<.22){let r=a/.22;return{x:e-n,y:t-i*r,ang:-Math.PI*.5}}if(a>.78){let r=(a-.78)/.22;return{x:e+n,y:t-i*(1-r),ang:Math.PI*.5}}let o=(a-.22)/.56,s=Math.PI*(1-o),c=e+Math.cos(s)*n,l=r-i,u=Math.sin(s),d=t-i-Math.max(0,u)**.82*l,f=Math.sin(s)*n,p=-.82*Math.max(.02,u)**-.18*Math.cos(s)*l;return{x:c,y:d,ang:Math.atan2(p,f)}}function kt(){let n=p.width,r=p.height;m.clearRect(0,0,n,r);let i=Math.floor(U.time*12),a=1.25,o=U.time*.72%1,s=Math.exp(-(((o-.14)*14)**2))+.68*Math.exp(-(((o-.31)*16)**2)),c=U.medium===0?U.hellBlend:+(U.medium===3||U.medium===4),l=U.medium===0?Math.max(0,Math.min(1,(U.morph-.45)/.55)):+(U.medium===4),u=U.renderMode===0||U.medium===2||c>.52||l>.35,d=u?`rgba(235, 224, 206, 0.90)`:`rgba(20, 19, 22, 0.92)`,f=u?`rgba(235, 224, 206, 0.34)`:`rgba(20, 19, 22, 0.34)`,h=l>.25?`rgba(${Math.round(14+l*14)}, ${Math.round(13-l*5)}, ${Math.round(16+l*18)}, 0.92)`:u?`rgba(12, 16, 22, 0.88)`:`rgba(26, 25, 29, 0.90)`,_=u?`rgba(10, 14, 20, 0.84)`:`rgba(234, 227, 210, 0.90)`,v=92+c*158,y=235-c*90,b=188-c*122,x=.5+.5*Math.sin(U.time*2.2+s*1.4),S=244*(1-x*.72)+x*.72*48,C=66*(1-x*.72)+x*.72*245,w=168*(1-x*.72)+x*.72*216,T=Math.round(v*(1-l)+S*l),E=Math.round(y*(1-l)+C*l),D=Math.round(b*(1-l)+w*l),O=`rgba(${T}, ${E}, ${D}, ${Math.min(1,.9+s*.1*l).toFixed(2)})`,k=`rgba(${T}, ${E}, ${D}, ${(.34+s*.28*l).toFixed(2)})`,A=u?O:`rgba(22, 21, 24, 0.82)`,j=n*.5,M=r*.5;if(U.phase===`boarding`){if(U.canopySeal>.01){m.save(),m.globalAlpha=U.canopySeal,m.strokeStyle=d,m.lineWidth=Math.max(2.2,n*.0028),m.beginPath(),Dt(m,j,r*.86,n*.29,r*.77,r*.25),m.stroke(),m.strokeStyle=O,m.fillStyle=O,m.lineWidth=1.4;for(let e=0;e<11;e++){let t=Ot(j,r*.86,n*.298,r*.78,r*.25,.14+e/10*.72);hp(m,t.x,t.y,t.ang,Math.max(6,n*.0068),e,i,300+e*17)}m.restore()}}else if(U.phase===`mine`&&U.maze){let e=rt(),t=e?(Math.random()-.5)*U.screenShake*8:-Q.dot(U.vel,U.basis.right)*.85+(Math.random()-.5)*U.screenShake*10,o=e?(Math.random()-.5)*U.screenShake*8:Q.dot(U.vel,U.basis.up)*.85+U.recoil*4.5+(Math.random()-.5)*U.screenShake*10;if(m.save(),m.translate(t,o),!e){let e=r*.84,t=[{ax:j,by:e,hw:n*.295,hh:r*.77,sh:r*.22,glyphs:13,seedBase:100},{ax:j-n*.445,by:e+r*.04,hw:n*.115,hh:r*.64,sh:r*.18,glyphs:7,seedBase:200},{ax:j+n*.445,by:e+r*.04,hw:n*.115,hh:r*.64,sh:r*.18,glyphs:7,seedBase:300}];m.save(),m.fillStyle=h,m.beginPath(),m.rect(-60,-60,n+120,r+120);for(let e of t)Dt(m,e.ax,e.by,e.hw,e.hh,e.sh);if(m.fill(`evenodd`),l>.05){let e=m.createLinearGradient(j-n*.36,r*.8,j+n*.36,r);e.addColorStop(0,`rgba(244, 63, 142, ${(.12*l).toFixed(3)})`),e.addColorStop(.35,`rgba(139, 92, 246, ${(.14*l*(.7+.3*s)).toFixed(3)})`),e.addColorStop(.68,`rgba(34, 245, 208, ${(.14*l*(.7+.3*s)).toFixed(3)})`),e.addColorStop(1,`rgba(244, 63, 142, ${(.12*l).toFixed(3)})`),m.fillStyle=e,m.fillRect(0,r*.81,n,r*.22)}m.strokeStyle=u?`rgba(235, 224, 206, 0.14)`:`rgba(235, 228, 212, 0.18)`,m.lineWidth=1;for(let e of[-1,1]){let t=j+e*n*.312;for(let e=r*.18;e<r*.82;e+=18)pp(m,t-8,e,t+8,e+8,i,40+Math.floor(e),a*.4,1)}m.restore();let o=Math.max(0,1-U.archClear)+U.archShimmer*.26;if(o>.015){m.save();for(let e of t){m.save(),m.beginPath(),Dt(m,e.ax,e.by,e.hw,e.hh,e.sh),m.clip();let t=e.by-e.hh+U.archClear*e.hh;U.archClear<.99&&(m.fillStyle=h,m.globalAlpha=Math.min(.92,(1-U.archClear)*1.15),m.fillRect(e.ax-e.hw-10,t,e.hw*2+20,e.by-t+20)),m.globalAlpha=Math.min(.85,o*1.2),m.strokeStyle=O,m.lineWidth=2.2,pp(m,e.ax-e.hw,t,e.ax+e.hw,t,i,e.seedBase+9,a*1.4,2),m.restore()}m.restore()}let c=Math.max(6.5,Math.min(11.5,n*.0074));for(let e of t){m.strokeStyle=k,m.lineWidth=Math.max(4.5,n*(.0042+.0022*s*l)),m.beginPath(),Dt(m,e.ax,e.by,e.hw+2,e.hh+2,e.sh),m.stroke(),m.strokeStyle=d,m.lineWidth=Math.max(1.8,n*.002),m.beginPath(),Dt(m,e.ax,e.by,e.hw,e.hh,e.sh),m.stroke(),m.lineWidth=Math.max(1.25,n*.0012);for(let t=0;t<e.glyphs;t++){let n=.08+t/Math.max(1,e.glyphs-1)*.84,r=Ot(e.ax,e.by,e.hw+c*1.45,e.hh+c*1.45,e.sh,n);if(l>.05){let n=.5+.5*Math.sin(U.time*3.1+t*.72+e.seedBase*.03),r=`rgb(${Math.round(T*(1-n*.55)+n*.55*42)},${Math.round(E*(1-n*.55)+n*.55*250)},${Math.round(D*(1-n*.55)+n*.55*224)})`;m.strokeStyle=r,m.fillStyle=r}else m.strokeStyle=O,m.fillStyle=O;m.globalAlpha=Math.min(1,.72+.28*Math.sin(U.time*2.8+t*.9+e.seedBase)+s*.22*l),hp(m,r.x,r.y,r.ang,c*(1+s*.09*l),t+e.seedBase,i,e.seedBase+t*19)}m.globalAlpha=1}}let c=r*.815,p=Math.min(n,r)*.062,v=c+p*1.15;if(e){m.fillStyle=`rgba(12, 16, 20, 0.56)`,m.strokeStyle=`rgba(110, 231, 183, 0.24)`,m.lineWidth=1;let e=p*6.4,t=p*2.15;m.beginPath(),m.roundRect?.(j-e*.5,v-t*.5,e,t,10)||m.rect(j-e*.5,v-t*.5,e,t),m.fill(),m.stroke()}else{m.strokeStyle=O,m.lineWidth=1.5+s*.8*l,mp(m,j,r*1.18,n*.33,r*.38,Math.PI*1.24,Math.PI*1.76,i,53,a*.7,1);let e=Math.min(1,Q.len(U.vel)/18);for(let t=-1;t<=1;t++){let r=j+t*n*.185,i=c+Math.abs(t)*24+22;m.strokeStyle=O,m.lineWidth=1.4,m.beginPath(),m.arc(r,i,6.5+e*2.2,0,Math.PI*2),m.stroke(),(e>.12||Math.sin(U.time*4+t)>0)&&(m.fillStyle=O,m.beginPath(),m.arc(r,i,3+e*1.5,0,Math.PI*2),m.fill())}}if(m.strokeStyle=O,m.lineWidth=1.5,m.beginPath(),m.arc(j,v,p,0,Math.PI*2),m.stroke(),m.strokeStyle=k,m.lineWidth=1,pp(m,j-p,v,j+p,v,i,141,a*.4,1),pp(m,j,v-p,j,v+p,i,147,a*.4,1),U.radarTrail&&U.radarTrail.length>1){m.save(),m.beginPath(),m.arc(j,v,p*.92,0,Math.PI*2),m.clip();let e=.014;m.strokeStyle=`rgba(110, 231, 183, 0.52)`,m.lineWidth=1.25,m.beginPath();let t=!1;for(let n=0;n<U.radarTrail.length;n++){let r=U.radarTrail[n],i=n>0?U.radarTrail[n-1]:null;i&&Q.len(Q.sub(r,i))>40&&(t=!1);let a=Q.sub(r,U.pos),o=Q.dot(a,U.basis.right),s=Q.dot(a,U.basis.fwd),c=j+o*p*e,l=v-s*p*e;t?m.lineTo(c,l):(m.moveTo(c,l),t=!0)}m.stroke(),m.restore()}let y=(e,t,n)=>{let r=Q.sub(e,U.pos),i=Q.dot(r,U.basis.right),a=Q.dot(r,U.basis.up),o=Q.dot(r,U.basis.fwd),s=.014,c=j+Math.max(-p*.85,Math.min(p*.85,i*p*s)),l=v-Math.max(-p*.85,Math.min(p*.85,a*p*s));m.fillStyle=t,m.globalAlpha=o>=0?.95:.42,m.beginPath(),m.arc(c,l,n,0,Math.PI*2),m.fill(),m.globalAlpha=1};for(let e of U.drones)e.alive&&y(e.pos,e.type===2?`#fb7185`:`#e8e1d1`,2.9);for(let e of U.pickups)e.collected||y(e.pos,`#38bdf8`,2.8);U.sealAlive&&U.maze.sealPos&&y(U.maze.sealPos,`#f97316`,4.5),U.boss&&U.boss.alive&&y(U.boss.pos,`#ef4444`,5.2),y(U.maze.portalPos,U.portalUnlocked?`#34d399`:`#a855f7`,4.6),m.fillStyle=`#f0e9d8`,m.font=`700 ${Math.max(10,Math.floor(n*.0104))}px ui-monospace, Menlo, monospace`,m.textAlign=`right`,m.fillText(`SHLD ${Math.round(U.shield)}`,j-p-14,v-9),m.fillText(`E115 ${Math.round(U.flux)}`,j-p-14,v+11),m.textAlign=`left`;let b=U.drones.filter(e=>e.alive).length;m.fillText(`ORBS ${U.orbs}  HOST ${b}`,j+p+14,v-9),m.fillStyle=U.portalUnlocked?`#6ee7b7`:l>.35?`#f472b6`:`#fb923c`,m.fillText(`FLOOR ${U.currentFloor}/5`,j+p+14,v+11);let x=Math.max(9,Math.floor(n*.0086));m.font=`700 ${x}px ui-monospace, Menlo, monospace`,m.textAlign=`center`;let S=Math.max(66,Math.floor(n*.062)),C=j-(S*4+18)*.5,w=c-22;Eu.forEach((e,t)=>{let n=Du[e],r=U.weapon===e,i=C+t*(S+6);m.fillStyle=r?`rgba(18, 36, 48, 0.92)`:`rgba(10, 14, 20, 0.65)`,m.fillRect(i,w,S,18),m.strokeStyle=r?n.col:`rgba(200, 215, 230, 0.25)`,m.lineWidth=r?1.6:1,m.strokeRect(i,w,S,18),m.fillStyle=r?n.col:`rgba(200, 215, 230, 0.58)`,m.fillText(`[${n.key}] ${n.short}`,i+S*.5,w+12.5)});let N=U.maze.anomaly,P=U.anomalyState,F=U.boss&&U.boss.alive?U.boss.pos:U.sealAlive&&U.maze.sealPos?U.maze.sealPos:U.maze.portalPos,I=U.boss&&U.boss.alive?`ARCHON MALAKOR`:U.sealAlive?`SHOOT SEAL LOCK`:U.maze.isBossFloor?`LAND AT CHAMBER`:`FLOOR ${U.currentFloor} WARP PORTAL`;if(N&&P&&!(U.boss&&U.boss.alive)&&(N.type===`five_corner`&&U.sealAlive&&!P.unlockedBay5?(F=N.outerHintPos||(N.corners&&N.corners[0]?N.corners[0].pos:F),I=P.hintActive&&P.hintText?P.hintText:`5-CORNER RING // ROUND CORNERS (${P.sectorPhase+1}/5)`):N.type===`monolith_portal`?U.sealAlive&&!P.inVault?(F=N.doorPos,I=P.hintActive&&P.hintText?P.hintText:`ENTER MONOLITH FRONT FACE`):!U.sealAlive&&P.inVault&&(F=N.returnDoorPos,I=`EXIT MONOLITH VAULT`):N.type===`klein_corridor`&&!U.sealAlive&&!P.portalRevealed&&(F=U.maze.portalPos,I=P.hintText||(P.parity===1?`KLEIN INVERTED // ROLL 180° [Q/E]`:`FLY THROUGH KLEIN CORRIDOR`))),F){let e=Q.sub(F,U.pos),t=Math.round(Q.len(e)),i=Q.dot(e,U.basis.right),a=Q.dot(e,U.basis.up),o=Q.dot(e,U.basis.fwd),s=Math.atan2(-a,i),c=Math.min(n,r)*.145,l=j+Math.cos(s)*c,u=M+Math.sin(s)*c,d=U.portalUnlocked?`#34d399`:`#fb923c`;(o<0||Math.hypot(i,a)>Math.max(4,o*.32))&&(m.save(),m.translate(l,u),m.rotate(s),m.strokeStyle=d,m.fillStyle=d,m.lineWidth=2,m.beginPath(),m.moveTo(9,0),m.lineTo(-6,-6),m.lineTo(-3,0),m.lineTo(-6,6),m.closePath(),m.fill(),m.restore());let f=Math.max(10,Math.floor(n*.0098));m.font=`700 ${f}px ui-monospace, Menlo, monospace`;let p=`${I} // ${t}M`,h=m.measureText(p).width,g=r*.12;m.fillStyle=_,m.fillRect(j-h*.5-12,g-f,h+24,f+11),m.strokeStyle=d,m.lineWidth=1.4,m.strokeRect(j-h*.5-12,g-f,h+24,f+11),m.fillStyle=d,m.textAlign=`center`,m.fillText(p,j,g+1)}if(U.boss&&U.boss.alive){let e=Math.min(420,n*.38),t=j-e*.5,i=r*.155,a=Math.max(0,U.boss.hp/U.boss.maxHp);m.fillStyle=`rgba(14,12,14,0.90)`,m.fillRect(t-4,i-4,e+8,22),m.fillStyle=U.boss.phase===3?`#f43f5e`:U.boss.phase===2?`#f97316`:`#fb923c`,m.fillRect(t,i,e*a,14),m.strokeStyle=`#f0e9d8`,m.lineWidth=1.4,m.strokeRect(t-4,i-4,e+8,22),m.fillStyle=`#f0e9d8`,m.font=`700 ${Math.max(10,Math.floor(n*.0095))}px ui-monospace, Menlo, monospace`,m.textAlign=`center`,m.fillText(`ARCHON MALAKOR (PHASE ${U.boss.phase}) • ${Math.ceil(U.boss.hp)}/${U.boss.maxHp}`,j,i+14+16)}let L=j,R=M,ee=!0;e&&U.aimPoint&&(Ft.set(U.aimPoint[0],U.aimPoint[1],U.aimPoint[2]),Ft.project(g),Ft.z<1?(L=(Ft.x*.5+.5)*n,R=(-Ft.y*.5+.5)*r,L=Math.max(n*.08,Math.min(n*.92,L)),R=Math.max(r*.12,Math.min(r*.86,R))):ee=!1);let te=Math.min(n,r)*.026;if(ee){let t=e&&U.aimHitKind===`target`;m.strokeStyle=t?`#fb923c`:A,m.lineWidth=t?2.1:1.65,mp(m,L,R,te*1.15,te*1.15,-.5,.5,i,201,a*.4,1),mp(m,L,R,te*1.15,te*1.15,Math.PI-.5,Math.PI+.5,i,207,a*.4,1),m.beginPath(),m.arc(L,R,te*.28,0,Math.PI*2),m.stroke(),e&&(m.fillStyle=t?`#fb923c`:`#6ee7b7`,m.beginPath(),m.arc(L,R,2.2,0,Math.PI*2),m.fill());let n=Q.dot([0,1,0],U.basis.right),r=Q.dot([0,1,0],U.basis.up),o=Math.atan2(-r,n);pp(m,L+te*1.5*Math.cos(o),R+te*1.5*Math.sin(o),L+te*2.1*Math.cos(o),R+te*2.1*Math.sin(o),i,221,a*.4,1)}if(U.lookMode===`tethered`&&!U.pointerLocked&&!U.optionsOpen&&U.cameraMode!==Il.ORBIT){let e=Math.min(n,r)*.085;if(m.save(),m.strokeStyle=f,m.lineWidth=1.1,m.setLineDash([4,5]),m.beginPath(),m.arc(j,M,e,0,Math.PI*2),m.stroke(),m.setLineDash([]),U.mouseActive){let e=jl(U.mouseX,U.mouseY,{invertY:U.invertY,sensitivity:U.sensitivity});if(e.deflected){let t=j+e.clampedX*(n*.44),o=M+e.clampedY*(r*.44);m.strokeStyle=O,m.lineWidth=1.45,pp(m,j,M,t,o,i,239,a*.55,1),m.beginPath(),m.arc(t,o,5.2,0,Math.PI*2),m.stroke()}}m.restore()}else if(U.lookMode===`locked`&&!U.pointerLocked&&!U.optionsOpen&&!U.gamepadConnected){let e=`CLICK CANVAS TO LOCK CURSOR [ESC UNLOCKS]`,t=Math.max(10,Math.floor(n*.0102));m.font=`700 ${t}px ui-monospace, Menlo, monospace`;let r=m.measureText(e).width,i=M-te*2.9;m.fillStyle=_,m.fillRect(j-r*.5-10,i-t+1,r+20,t+9),m.strokeStyle=d,m.lineWidth=1.1,m.strokeRect(j-r*.5-10,i-t+1,r+20,t+9),m.fillStyle=d,m.textAlign=`center`,m.fillText(e,j,i+2)}if(U.statusTimer>0){let e=Math.max(12,Math.floor(n*.0122));m.font=`700 ${e}px ui-monospace, Menlo, monospace`;let t=m.measureText(U.statusMsg).width,i=U.boss&&U.boss.alive?r*.265:r*.21;m.fillStyle=_,m.fillRect(j-t*.5-16,i-e,t+32,e+14),m.strokeStyle=d,m.lineWidth=1.4,m.strokeRect(j-t*.5-16,i-e,t+32,e+14),m.fillStyle=d,m.textAlign=`center`,m.fillText(U.statusMsg,j,i+2)}m.restore()}else if(U.phase===`cascade`){m.save(),m.strokeStyle=A,m.lineWidth=1.5,pp(m,j-8,M,j-2,M,i,401,a*.4,1),pp(m,j+2,M,j+8,M,i,405,a*.4,1),pp(m,j,M-8,j,M-2,i,409,a*.4,1),pp(m,j,M+2,j,M+8,i,413,a*.4,1);let e=Math.max(0,Math.min(1,(5.5-U.cartZ)/10.7)),t=U.cascadeTriggered?U.cascadeTimer<3.6?`DIMENSIONAL CASCADE // PORTAL IMPLODING!`:`PORTAL SEALED // CONTAINMENT RESTORED`:`PUSH TEST CART INTO BEAM (WALK FORWARD [W]) • ${Math.round(e*100)}%`,o=Math.max(12,Math.floor(n*.0135));m.font=`700 ${o}px ui-monospace, Menlo, monospace`;let s=m.measureText(t).width,c=r*.14;m.fillStyle=_,m.fillRect(j-s*.5-18,c-o,s+36,o+16),m.strokeStyle=U.cascadeTriggered?`#fb923c`:`#34d399`,m.lineWidth=1.6,m.strokeRect(j-s*.5-18,c-o,s+36,o+16),m.fillStyle=d,m.textAlign=`center`,m.fillText(t,j,c+2),m.restore()}else if(U.phase===`cutscene`){m.save();let t=r*.11;m.fillStyle=`rgba(12, 11, 12, 0.94)`,m.fillRect(0,0,n,t),m.fillRect(0,r-t,n,t);let i=[{head:`VAULT 18 // USS ENTERPRISE (CVN-65?)`,lines:[`The dimensional cascade sealed the rift below Nevada.`,`Above the cooling mist, your own carrier hangs upside down in impossible silence.`]},{head:`GROOM DRY LAKE // 04:18 LOCAL`,lines:[`Hangar 18 blast shutters lock closed behind your parked ${e}.`,`The alkali flats return to stillness before sunrise.`]},{head:`EYES ONLY // SECTOR S-4 INCIDENT 115-B`,lines:[`PORTAL STATUS: SEALED. ELEMENT-115 LENTICULAR CRAFT RETAINED FOR EVALUATION.`,`OFFICIAL PUBLIC BRIEFING: HIGH-ALTITUDE WEATHER BALLOON.`]}],a=i[U.cutsceneIdx]||i[0],o=Math.max(14,Math.floor(n*.017)),s=Math.max(11,Math.floor(n*.0112));m.font=`700 ${o}px ui-monospace, Menlo, monospace`;let c=m.measureText(a.head).width;m.font=`600 ${s}px ui-monospace, Menlo, monospace`;let l=a.lines.reduce((e,t)=>Math.max(e,m.measureText(t).width),0),u=Math.min(n*.88,Math.max(c,l)+56),d=U.cutsceneIdx===2?114:94,f=U.cutsceneIdx===2?M-d*.5:t+16;m.fillStyle=`rgba(234, 227, 210, 0.94)`,m.fillRect(j-u*.5,f,u,d),m.strokeStyle=`#141312`,m.lineWidth=2,m.strokeRect(j-u*.5,f,u,d),m.fillStyle=`#141312`,m.textAlign=`center`,m.font=`700 ${o}px ui-monospace, Menlo, monospace`,m.fillText(a.head,j,f+32),m.font=`600 ${s}px ui-monospace, Menlo, monospace`,a.lines.forEach((e,t)=>{m.fillText(e,j,f+58+t*20)}),m.restore()}else if(U.phase===`credits`){m.save(),m.fillStyle=`rgba(12, 11, 13, 0.68)`,m.fillRect(0,0,n,r);let e=[{txt:`CORONADO COWBOYS`,big:!0,col:`#fde68a`},{txt:`LEVEL 3: SECTOR S-4 ABYSS // COMPLETE`,col:`#6ee7b7`},{txt:``},{txt:`PILOT CALLSIGN: ${t}`,col:`#f4eee0`},{txt:`LABYRINTH SEED: #${U.runSeed}`,col:`#f4eee0`},{txt:`FLOORS CLEARED: 5 / 5 (GEOMETRY TO LIVING CORE)`,col:`#f4eee0`},{txt:`BREACH WARDEN ARCHON MALAKOR: BANISHED`,col:`#fb923c`},{txt:`DIMENSIONAL CASCADE: HELL PORTAL SEALED`,col:`#6ee7b7`},{txt:`HOSTILES DESTROYED: ${U.dronesDestroyed}  •  SCORE: ${(U.score+18e3).toLocaleString()}`,col:`#fde68a`},{txt:``},{txt:`// 100% PROCEDURAL THREE.JS & GLSL ENGINE //`,col:`#a7f3d0`},{txt:`ZERO PREBAKED TEXTURES • ZERO SPRITES`,col:`#bdb5a4`},{txt:`S-4 TRANSPARENT ARCHED COCKPIT`,col:`#bdb5a4`},{txt:`PROCEDURAL 6-DOF 3D TREE-MAZE GENERATOR`,col:`#bdb5a4`},{txt:`GOTHIC CATACOMBS & PORTAL TO THE ABYSS`,col:`#bdb5a4`},{txt:`GRAVITON SPECTROMETER CONTAINMENT FINALE`,col:`#bdb5a4`},{txt:``},{txt:`NEW AIRCRAFT UNLOCKED: S-4 "LENTICULAR"`,col:`#6ee7b7`},{txt:`[ PRESS SPACE, A, OR CLICK TO RETURN TO HANGAR ]`,col:`#fde68a`}],i=r*.88-U.creditsScroll*44;m.textAlign=`center`,e.forEach((e,t)=>{let a=i+t*34;a<64||a>r-32||(m.font=e.big?`900 ${Math.max(24,Math.floor(n*.032))}px ui-monospace, Menlo, monospace`:`700 ${Math.max(12,Math.floor(n*.0125))}px ui-monospace, Menlo, monospace`,m.fillStyle=e.col||`#f0e9d8`,m.fillText(e.txt,j,a))}),m.restore()}}function At(e){U.time+=e,U.transitionFlash=Math.max(0,U.transitionFlash-e*1.15),U.hitFlash=Math.max(0,U.hitFlash-e*2.5),U.screenShake=Math.max(0,U.screenShake-e*3),U.recoil=Math.max(0,U.recoil-e*6.5),U.recoilL=Math.max(0,U.recoilL-e*5.2),U.recoilR=Math.max(0,U.recoilR-e*5.2),U.arcActiveT=Math.max(0,U.arcActiveT-e),U.archShimmer=Math.max(0,U.archShimmer-e*1.6),U.fireCooldown=Math.max(0,U.fireCooldown-e),U.orbCooldown=Math.max(0,U.orbCooldown-e),U.statusTimer=Math.max(0,U.statusTimer-e),U.flareAge+=e;for(let t=U.wallArcs.length-1;t>=0;t--)U.wallArcs[t].age+=e,U.wallArcs[t].age>=U.wallArcs[t].life&&U.wallArcs.splice(t,1);let t=Fl(typeof navigator<`u`&&navigator.getGamepads?navigator.getGamepads():null,{invertY:U.invertY,sensitivity:U.sensitivity}),n=e=>!(!t[e]||U.prevPadBtns[e]);if((t.connected!==U.gamepadConnected||t.id!==U.gamepadId)&&(U.gamepadConnected=t.connected,U.gamepadId=t.id,t.connected&&at(`GAMEPAD LINKED: ${t.id}`,2.2),bt()),t.connected&&(n(`toggleOptions`)&&dt(!U.optionsOpen),n(`toggleInvertY`)&&ut(),n(`toggleAutoLevel`)&&(U.autoLevel=!U.autoLevel,it(),at(U.autoLevel?`FLIGHT: AUTO-LEVEL ON`:`FLIGHT: 6-DOF ZERO-G`,1.8),bt()),n(`cycleMedium`)&&(U.renderMode===0?ht(1):(U.medium=(U.medium+1)%5,it(),bt())),n(`confirm`))){if(U.phase===`boarding`){U.prevPadBtns.confirm=!0,yt(`mine`);return}if(U.phase===`cutscene`||U.phase===`credits`){U.prevPadBtns.confirm=!0,Tt();return}}let r=()=>{U.prevPadBtns.confirm=t.confirm,U.prevPadBtns.fireOrb=t.fireOrb,U.prevPadBtns.flare=t.flare,U.prevPadBtns.cycleMedium=t.cycleMedium,U.prevPadBtns.toggleAutoLevel=t.toggleAutoLevel,U.prevPadBtns.toggleInvertY=t.toggleInvertY,U.prevPadBtns.toggleOptions=t.toggleOptions};if(U.phase===`boarding`){r(),U.boardingTime+=e,U.hellBlend=0;let t=U.boardingTime;if(U.shutterOpen=Math.max(0,Math.min(1,(t-.4)/3)),U.s4Hover=Math.sin(t*2.4)*.25+Math.max(0,(t-7.6)*.2),t<3.4){let e=t/3.4;U.pos=[Math.sin(t*.7)*.35,2.35,14-e*11.5],U.basis=sl([-.08*(1-e),.04,-1],[0,1,0])}else if(t<7.6){let e=(t-3.4)/4.2;U.pos=[Math.sin(e*Math.PI)*1.5,2.2+Math.sin(t*7.4)*.07,2.5-e*20.5],U.basis=sl(Q.norm(Q.sub([0,3.6,-28],U.pos)),[0,1,0])}else if(t<11.2){let e=(t-7.6)/3.6;U.canopySeal=Math.min(1,e*1.6),U.pos=[0,2.2+e*2.1,-18-e*8.5],U.basis=sl([0,-.05-e*.22,-1],[0,1,0]),H.updateAmbient({baseHz:38+e*34,harmRatio:1.5,level:.14})}else{yt(`mine`);return}bt();return}let i=U.keys;if(U.phase===`mine`&&U.maze){U.flux=Math.min(ol.maxFlux,U.flux+e*ol.fluxRegen),U.archClear=Math.min(1,U.archClear+e*.55),y.update(e,U.time,{recoilL:U.recoilL,recoilR:U.recoilR,recoil:U.recoil,onMorphLock:()=>H.playMorphLock()});let a=U.invertY?-1:1,o=(+!!i.ArrowUp-!!i.ArrowDown)*a,s=+!!i.ArrowLeft-!!i.ArrowRight,c=+!!i.KeyQ-!!i.KeyE;if(U.lookMode===`tethered`&&!U.pointerLocked&&U.mouseActive&&!U.optionsOpen&&U.cameraMode!==Il.ORBIT){let e=jl(U.mouseX,U.mouseY,{invertY:U.invertY,sensitivity:U.sensitivity});s+=e.yawRate,o+=e.pitchRate}if(t.connected&&(s+=t.yaw,o+=t.pitch,c+=t.roll),U.angVel[0]+=(o*ol.pitchRate-U.angVel[0])*Math.min(1,e*8.5),U.angVel[1]+=(s*ol.yawRate-U.angVel[1])*Math.min(1,e*8.5),U.angVel[2]+=(c*ol.rollRate-U.angVel[2])*Math.min(1,e*7.5),U.basis=cl(U.basis,U.angVel[0]*e,U.angVel[1]*e,U.angVel[2]*e),U.autoLevel){let t=Q.dot([0,1,0],U.basis.right);U.basis=cl(U.basis,0,0,-t*e*2.4)}let l=Math.max(-1,Math.min(1,+!!i.KeyW-!!i.KeyS+(t.connected?t.thrust:0))),u=Math.max(-1,Math.min(1,+!!i.KeyD-!!i.KeyA+(t.connected?t.strafe:0))),d=Math.max(-1,Math.min(1,(i.Space||i.KeyR?1:0)-(i.ShiftLeft||i.ShiftRight||i.ControlLeft?1:0)+(t.connected?t.vert:0))),f=Q.add(Q.add(Q.scale(U.basis.fwd,l),Q.scale(U.basis.right,u)),Q.scale(U.basis.up,d));U.vel=Q.scale(Q.add(U.vel,Q.scale(f,ol.accel*e)),Math.exp(-e*ol.damping));let p=[...U.pos],m=U.currentFloor===1&&T&&T.carvedRig&&T.carvedRig.sdfField?(e,t)=>-T.carvedRig.sdfField.evalFullSDF(t[0],t[1],t[2]):_l,h=Hd(U.maze,U.pos,U.vel,e,ol.shipRadius,U.anomalyState,m);U.pos=h.pos,U.vel=h.vel,h.hitWall&&h.impactSpeed>5&&(U.screenShake=Math.min(1,h.impactSpeed*.06),U.archShimmer=Math.min(1,U.archShimmer+.45),b.triggerShieldHit([0,.15,-1],Math.min(1.1,h.impactSpeed*.08)),D&&D.triggerImpactDust(U.pos,[0,-1,0],Math.min(1.2,h.impactSpeed*.1)),H.playHullThud(h.impactSpeed*.08));let g=qd({maze:U.maze,anomalyState:U.anomalyState,prevPos:p,pos:U.pos,basis:U.basis,bolts:U.bolts,sealAlive:U.sealAlive,bossPhase:U.boss?U.boss.phase:1,bossAlive:!!(U.boss&&U.boss.alive),dt:e}),_=[...U.pos];if(U.pos=g.pos,g.seamCrossed){let e=U.pos[0]-_[0],t=U.pos[1]-_[1],n=U.pos[2]-_[2];U.maze.anomaly&&U.maze.anomaly.type===`monolith_portal`&&Math.hypot(e,t,n)>25?Xl(U.camState,e,t,n):U.maze.anomaly&&U.maze.anomaly.type===`klein_corridor`&&Math.abs(n)>12&&Zl(U.camState,_,U.pos,n,!0),H.pulseRealityShift(g.intensity),U.archShimmer=Math.max(U.archShimmer,.55*g.intensity),U.anomalyState&&U.anomalyState.hintText&&at(U.anomalyState.hintText,3.2)}let v=Q.len(U.vel);U.lastFlight={thrust:l,strafe:u,vert:d,yawRate:U.angVel[1],pitchRate:U.angVel[0],speed:v,boost:Math.max(0,Math.min(1,(v-14)/14)),damageHeat:Math.max(0,Math.min(1,(ol.maxShield-U.shield)/ol.maxShield))},b.update(e,U.time,U.lastFlight),b.syncToShip(U.pos,U.basis);let x=e=>Bd(U.maze,e,U.anomalyState,m),S=U.orbitDrag.dYaw||U.orbitDrag.dPitch||U.orbitDrag.dZoom?{dYaw:U.orbitDrag.dYaw,dPitch:U.orbitDrag.dPitch,dZoom:U.orbitDrag.dZoom}:null;if(U.orbitDrag.dYaw=0,U.orbitDrag.dPitch=0,U.orbitDrag.dZoom=0,U.camFrame=Yl({camState:U.camState,shipPos:U.pos,shipVel:U.vel,shipBasis:U.basis,prefs:tt(),dt:e,sdfFn:x,orbitDelta:S}),D){let t=rt()&&U.camFrame?U.camFrame.pos:U.pos,n=Math.min(1.5,.35+Math.abs(l)*.55+Math.abs(d)*.45+U.lastFlight.boost*.65);D.update(e,U.time,{pos:U.pos,vel:U.vel,basis:U.basis,throttle:n},t)}let C=[];for(let e of U.drones)e.alive&&C.push({pos:e.pos,radius:e.r+1.2});U.boss&&U.boss.alive&&C.push({pos:U.boss.pos,radius:U.boss.r+1.8}),U.sealAlive&&U.maze.sealPos&&C.push({pos:U.maze.sealPos,radius:5.2});let w=Ql({shipPos:U.pos,shipBasis:U.basis,maxDist:95,sdfFn:x,targets:C});if(U.aimPoint=w.point,U.aimHitKind=w.hitKind,U.radarTrail){let e=U.radarTrail[U.radarTrail.length-1];(!e||Q.len(Q.sub(U.pos,e))>=2.6)&&(U.radarTrail.push([...U.pos]),U.radarTrail.length>180&&U.radarTrail.shift())}(U.mouseDownLeft||t.connected&&t.firePrimary)&&St(),t.connected&&n(`fireOrb`)&&Ct(),t.connected&&n(`flare`)&&wt(),r();for(let e of U.pickups)!e.collected&&Q.len(Q.sub(U.pos,e.pos))<4.5&&(e.collected=!0,U.shield=Math.min(ol.maxShield,U.shield+e.shieldRestore),U.orbs=Math.min(14,U.orbs+e.orbsGrant),U.score+=500,H.playPickup(),at(`E-115 CACHE ABSORBED // +${e.shieldRestore} SHLD • +${e.orbsGrant} ORBS`,2.2));let E=U.maze.isBossFloor?16.5:8.5;if(U.portalUnlocked&&g.portalReady&&Q.len(Q.sub(U.pos,U.maze.portalPos))<E){U.floorsCleared=Math.max(U.floorsCleared,U.currentFloor),U.currentFloor<5?_t(U.currentFloor+1):yt(`cascade`);return}if(U.boss&&U.boss.alive){let t=U.boss;t.hitT=Math.max(0,t.hitT-e*4),t.shockCrawl=Math.max(0,(t.shockCrawl||0)-e*1.15);let n=t.hp/t.maxHp;t.phase=n<=.32?3:n<=.66?2:1;let r=t.phase===3?1.05:t.phase===2?.72:.48;t.orbitAng+=e*r;let i=Math.sin(t.orbitAng)*18.5,a=1.5+Math.cos(t.orbitAng*1.4)*8.5,o=-68+Math.cos(t.orbitAng*.8)*14;if(t.pos[0]+=(i-t.pos[0])*Math.min(1,e*1.9),t.pos[1]+=(a-t.pos[1])*Math.min(1,e*1.9),t.pos[2]+=(o-t.pos[2])*Math.min(1,e*1.9),t.fireT-=e,t.fireT<=0){t.fireT=t.phase===3?1.15:t.phase===2?1.55:2;let e=Q.norm(Q.sub(U.pos,t.pos));U.bolts.length>=26&&U.bolts.shift(),U.bolts.push({pos:Q.add(t.pos,Q.scale(e,6.2)),vel:Q.scale(e,30),kind:`enemy`,hell:!0,r:.75,dmg:12,life:3.4,age:0})}if(t.phase>=2&&(t.novaT-=e,t.novaT<=0)){t.novaT=t.phase===3?3.2:4.6;let e=Q.norm(Q.sub(U.pos,t.pos)),n=Q.norm(Q.cross(e,[0,1,0]));for(let r of[-.28,0,.28]){let i=Q.norm(Q.add(e,Q.scale(n,r)));U.bolts.length>=26&&U.bolts.shift(),U.bolts.push({pos:Q.add(t.pos,Q.scale(i,6)),vel:Q.scale(i,26),kind:`enemy`,hell:!0,r:.65,dmg:10,life:3.2,age:0})}H.playEnemyFire(!0)}}for(let t of U.drones){if(!t.alive)continue;t.hitT=Math.max(0,t.hitT-e*4),t.shockCrawl=Math.max(0,(t.shockCrawl||0)-e*1.15);let n=t.home[0]+Math.sin(U.time*.9+t.phase)*3,r=t.home[1]+Math.cos(U.time*1.2+t.phase)*1.8,i=t.home[2]+Math.cos(U.time*.7+t.phase)*2.6;t.pos[0]+=(n-t.pos[0])*Math.min(1,e*1.8),t.pos[1]+=(r-t.pos[1])*Math.min(1,e*1.8),t.pos[2]+=(i-t.pos[2])*Math.min(1,e*1.8);let a=Q.sub(U.pos,t.pos),o=Q.len(a);if(o<36&&o>5&&(t.fireT-=e,t.fireT<=0)){t.fireT=(t.type===2?2:2.5)+Math.random()*1.4;let e=Q.norm(a);U.bolts.length>=26&&U.bolts.shift(),U.bolts.push({pos:Q.add(t.pos,Q.scale(e,t.r+.6)),vel:Q.scale(e,25),kind:`enemy`,hell:t.type===2,r:.46,dmg:8,life:2.8,age:0})}}for(let t=U.bolts.length-1;t>=0;t--){let n=U.bolts[t];n.life-=e,n.age=(n.age||0)+e;let r=n.pos;if(n.pos=Q.add(n.pos,Q.scale(n.vel,e)),n.kind===`enemy`){if(gp(U.pos,r,n.pos)<1.9+n.r*.5){U.shield=Math.max(10,U.shield-n.dmg),U.hitFlash=.85,U.screenShake=.65,U.archShimmer=.95;let e=Q.sub(n.pos,U.pos),r=[Q.dot(e,U.basis.right),Q.dot(e,U.basis.up),-Q.dot(e,U.basis.fwd)];b.triggerShieldHit(r,1.25),H.playHullThud(.85),U.bolts.splice(t,1);continue}}else{let e=n.kind===`lance`||n.kind===`laser`,i=n.kind===`orb`||n.kind===`missile`;if(U.sealAlive&&U.maze.sealPos&&gp(U.maze.sealPos,r,n.pos)<5.2+n.r){i&&(H.playOrbImpact(),U.screenShake=.72),xt(null,`seal`,n.dmg,e),U.bolts.splice(t,1);continue}if(U.boss&&U.boss.alive&&gp(U.boss.pos,r,n.pos)<U.boss.r+n.r+.8){i&&(H.playOrbImpact(),U.screenShake=.75),xt(U.boss,`boss`,n.dmg,e),U.bolts.splice(t,1);continue}let a=!1;for(let t of U.drones)if(t.alive&&gp(t.pos,r,n.pos)<t.r+n.r+.75){a=!0,i&&(H.playOrbImpact(),U.screenShake=.72),xt(t,`drone`,n.dmg,e);break}if(a){U.bolts.splice(t,1);continue}}if(Bd(U.maze,n.pos,U.anomalyState,_l)<.25){if(n.kind===`prism`&&(n.bounces||0)>0){let e=pt(n.pos),t=Q.dot(n.vel,e);t<0&&(n.vel=Q.sub(n.vel,Q.scale(e,2*t))),n.pos=Q.add(r,Q.scale(e,.35)),n.bounces--,H.playPrismBounce();continue}n.kind===`lance`||n.kind===`laser`?mt(n.pos):(n.kind===`orb`||n.kind===`missile`)&&(H.playOrbImpact(),U.screenShake=.55,ft(n.pos,10)),U.bolts.splice(t,1)}else n.life<=0&&U.bolts.splice(t,1)}if(T)for(let t of T.debrisPool)t.life>0&&(t.life-=e,t.mesh.position.x+=t.vel[0]*e,t.mesh.position.y+=t.vel[1]*e,t.mesh.position.z+=t.vel[2]*e,t.mesh.rotation.x+=e*4.2,t.mesh.rotation.y+=e*3.1,t.mesh.scale.setScalar(Math.max(.01,t.life)),t.life<=0&&(t.mesh.visible=!1));let O=42-U.hellBlend*11+Q.len(U.vel)*1,k=1.5-U.hellBlend*.086;if(H.updateAmbient({baseHz:O,harmRatio:k,level:.13}),U.morph>.32){let e=U.time*.72,t=Math.floor(e),n=e-t,r=Math.min(1,(U.morph-.32)/.68);n>=.12&&U.lastBeatIdx!==t&&(U.lastBeatIdx=t,H.playHeartbeat(!1,r)),n>=.29&&U.lastBeatDub!==t&&(U.lastBeatDub=t,H.playHeartbeat(!0,r))}bt()}else if(U.phase===`cascade`){r();let n=Math.max(-1,Math.min(1,(i.KeyW||i.ArrowUp?1:0)-(i.KeyS||i.ArrowDown?1:0)+(t.connected?t.thrust:0))),a=Math.max(-1,Math.min(1,(i.KeyD||i.ArrowRight?1:0)-(i.KeyA||i.ArrowLeft?1:0)+(t.connected?t.strafe:0)));if(t.connected&&(Math.abs(t.yaw)>.001||Math.abs(t.pitch)>.001))U.walkYaw-=t.yaw*1.45*e,U.walkPitch=Math.max(-.72,Math.min(.82,U.walkPitch+t.pitch*1.25*e));else if(U.lookMode===`tethered`&&!U.pointerLocked&&!U.optionsOpen){let t=U.invertY?1:-1,n=U.mouseActive?U.mouseX*.72*U.sensitivity:0,r=U.mouseActive?Math.max(-.68,Math.min(.75,U.mouseY*t*.45*U.sensitivity+.04)):.04;U.walkYaw+=(n-U.walkYaw)*Math.min(1,e*4.5),U.walkPitch+=(r-U.walkPitch)*Math.min(1,e*4)}let o=Math.sin(U.walkYaw),s=Math.cos(U.walkYaw),c=o,l=-s,u=s,d=o,f=6.2,p=U.walkPos[0]+(c*n+u*a)*f*e,m=U.walkPos[2]+(l*n+d*a)*f*e,h=p,g=m+4,_=Math.hypot(h,g);if(_>18.8&&(p=h/_*18.8,m=-4+g/_*18.8),!U.cascadeTriggered){let e=Math.abs(p)<1.95,t=m>U.cartZ+.8&&m<U.cartZ+3.2;if(e&&t&&m<U.cartZ+2.55){let e=U.cartZ+2.55-m;U.cartZ=Math.max(-5.3,U.cartZ-e*.72),m=U.cartZ+2.55,Math.abs(U.cartZ-U.lastCartClickZ)>.75&&(U.lastCartClickZ=U.cartZ,H.playCartClick()),U.cartZ<=-5.15&&(U.cascadeTriggered=!0,U.cascadeTimer=0,U.transitionFlash=.65,U.screenShake=1,H.playCascade(!1),at(`DIMENSIONAL CASCADE INITIATED // SEALING PORTAL TO HELL!`,5))}}else if(U.cascadeTimer+=e,U.screenShake=U.cascadeTimer<3.8?Math.min(1,.45+Math.sin(U.time*18)*.35):Math.max(0,1-(U.cascadeTimer-3.8)),U.portalScale=Math.max(.001,1-Math.min(1,U.cascadeTimer/3.8)**2.2),U.cascadeTimer>3.6&&U.cascadeTimer<4.1&&(U.transitionFlash=Math.min(1,(U.cascadeTimer-3.6)*2.2),H.playCascade(!0)),U.cascadeTimer>=5.2){yt(`cutscene`);return}let v=Math.hypot(p-U.walkPos[0],m-U.walkPos[2]);if(v>.003){U.walkBob+=e*7.8;let t=Math.sin(U.walkBob)>=0?1:-1;t!==U.lastStepSign&&t>0&&H.playFootstep(),U.lastStepSign=t}U.walkPos=[p,2.25+Math.sin(U.walkBob)*.08*(v>.003?1:.1),m],U.pos=[...U.walkPos];let y=Math.cos(U.walkPitch),b=Math.sin(U.walkPitch);U.basis=sl([o*y,b,-s*y],[0,1,0]),bt()}else if(U.phase===`cutscene`){if(r(),U.cutsceneT+=e,U.cutsceneIdx===0){let e=Math.min(1,U.cutsceneT/5.5);U.pos=[Math.sin(e*1.4)*1.8,2.25,-52-e*26],U.basis=sl([0,.24+e*.06,-.96],[0,1,0])}else if(U.cutsceneIdx===1){let e=Math.min(1,U.cutsceneT/5.5);U.shutterOpen=Math.max(0,.72*(1-e)),U.pos=[2.5-e*4,2.8,12.5+e*3.5],U.basis=sl(Q.norm(Q.sub([-3.5,4,-10],U.pos)),[0,1,0])}else U.pos=[0,3,-76],U.basis=sl([0,.26,-.96],[0,1,0]);U.cutsceneT>=6&&Tt(),bt()}else if(U.phase===`credits`){r(),U.creditsScroll+=e;let t=U.time*.14;U.pos=[Math.sin(t)*18,8+Math.sin(t*.6)*3,-82+Math.cos(t)*8],U.basis=sl(Q.norm(Q.sub([0,25,-126],U.pos)),[0,1,0])}}let jt=new nt,Mt=new K,Nt=new K,Pt=new K,Ft=new K;function It(){let e=rt()&&!!(U.camFrame&&U.camFrame.isThirdPerson),t=e?U.camFrame.pos:U.pos,n=e?U.camFrame.right:U.basis.right,r=e?U.camFrame.up:U.basis.up,i=e?U.camFrame.fwd:U.basis.fwd;Mt.set(n[0],n[1],n[2]),Nt.set(r[0],r[1],r[2]),Pt.set(-i[0],-i[1],-i[2]),jt.makeBasis(Mt,Nt,Pt),g.quaternion.setFromRotationMatrix(jt),g.position.set(t[0],t[1],t[2]),g.updateMatrixWorld();let a=U.flareAge<12?Math.max(0,1-U.flareAge/12):0,o=U.phase===`mine`&&U.anomalyState?U.anomalyState.horizonBend:0;for(let e of v.animatedMaterials)e.uniforms.uTime.value=U.time;for(let e of v.surfaceMaterials)e.uniforms.uShipLightPos.value.copy(g.position),e.uniforms.uFlarePos.value.set(U.flarePos[0],U.flarePos[1],U.flarePos[2]),e.uniforms.uFlareInt.value=a,e.uniforms.uHorizonBend&&(e.uniforms.uHorizonBend.value=o);let s;if(U.phase===`boarding`||U.phase===`cutscene`&&U.cutsceneIdx===1)s=S.scene,S.shutter.position.y=7.5+U.shutterOpen*12,S.s4.group.position.y=3.55+U.s4Hover,S.s4.saucer?(S.s4.saucer.update(.016,U.time,{thrust:0,strafe:0,vert:.28,speed:0,boost:.18}),S.s4.group.rotation.y=U.time*.22):S.s4.ampGroup.rotation.y=U.time*.85;else if(U.phase===`mine`&&T){s=T.scene,v.hellPortal.uniforms.uStabilized.value=+!!U.portalUnlocked,T.shipLight.position.set(U.pos[0],U.pos[1],U.pos[2]);let e=U.time*.72%1,t=Math.exp(-(((e-.14)*14)**2))+.68*Math.exp(-(((e-.31)*16)**2)),n=(U.camFrame&&Number.isFinite(U.camFrame.fov)?U.camFrame.fov:U.camFov||74)+(U.shaderFx.trip>.05?t*2.6*U.shaderFx.trip:0);Math.abs(g.fov-n)>.04&&(g.fov=n,g.updateProjectionMatrix());for(let e of T.turbines)e.rotation.y=U.time*1.15;for(let e of T.braziers)e.mesh.rotation.z=Math.sin(U.time*1.1+e.phase)*.05,e.mesh.rotation.x=Math.cos(U.time*.85+e.phase)*.04;if(T.wallEyeMeshes)for(let e of T.wallEyeMeshes){e.group.lookAt(g.position);let n=e.baseScale*(1+t*.12*U.shaderFx.peristalsis+Math.sin(U.time*2.1+e.phase)*.04);e.group.scale.setScalar(n)}if(T.tendrilMeshes)for(let e of T.tendrilMeshes)e.mesh.position.x=e.baseX+Math.sin(U.time*1.6+e.phase)*.28;T.sealGroup&&(T.sealGroup.visible=U.sealAlive,U.sealAlive&&(T.sealCore.rotation.set(U.time*.9,U.time*1.3,0),T.sealRing1.rotation.set(.7,U.time*.8,0),T.sealRing2.rotation.set(-U.time*.65,.5,0))),T.portalGroup.rotation.z=U.time*.22,T.portalInnerRing.material=U.portalUnlocked?v.beacon:v.hellEmber;let r=U.maze?U.maze.anomaly:null,i=U.anomalyState,o=T.anomalyRig;if(r&&i&&o){if(r.type===`five_corner`){if(o.drillBit&&(o.drillBit.rotation.y=U.time*4.5),o.bulkheadGroup){let e=(o.bulkheadBaseY||0)+(i.unlockedBay5?12.5:0);o.bulkheadGroup.position.y+=(e-o.bulkheadGroup.position.y)*.14,o.bulkheadGroup.visible=!i.unlockedBay5||Math.abs(e-o.bulkheadGroup.position.y)>.25}o.guideCableMat&&(o.guideCableMat.opacity=i.hintActive?.58+.36*Math.sin(U.time*6):.16)}else if(r.type===`monolith_portal`)o.guideCableMat&&(o.guideCableMat.opacity=i.hintActive?.58+.36*Math.sin(U.time*6):.16);else if(r.type===`klein_corridor`&&(o.corridorGroup&&(o.corridorGroup.rotation.z=i.parity*Math.PI),T.portalGroup.visible=!!i.portalRevealed,o.guideCableMat)){let e=i.hintActive||i.parity===1&&!i.portalRevealed;o.guideCableMat.opacity=e?.55+.38*Math.sin(U.time*6.5):.18}}else T.portalGroup.visible=!0;for(let e=0;e<T.pickupMeshes.length;e++){let t=U.pickups[e],n=T.pickupMeshes[e];n.visible=!(!t||t.collected),n.visible&&(n.rotation.y=U.time*1.6+e,n.position.y=t.pos[1]+Math.sin(U.time*2.5+e)*.45)}if(T.bossRig&&U.boss&&(T.bossRig.group.visible=U.boss.alive,U.boss.alive)){T.bossRig.group.position.set(U.boss.pos[0],U.boss.pos[1],U.boss.pos[2]),T.bossRig.group.lookAt(g.position);let e=U.boss.phase===3?2.4:U.boss.phase===2?1.4:.75;T.bossRig.ringA.rotation.z=U.time*e,T.bossRig.ringB.rotation.set(U.time*e*.7,U.time*.9,0),T.bossRig.wingGroup.rotation.z=Math.sin(U.time*2.4)*.22}T.flareLight.intensity=a*3,T.flareLight.position.set(U.flarePos[0],U.flarePos[1],U.flarePos[2]),T.flareMesh.visible=a>.02,T.flareMesh.position.copy(T.flareLight.position);for(let e=0;e<T.droneMeshes.length;e++){let t=U.drones[e],n=T.droneMeshes[e];n.visible=!!(t&&t.alive),n.visible&&(n.position.set(t.pos[0],t.pos[1],t.pos[2]),n.lookAt(g.position),n.scale.setScalar(t.type===2?1.18:t.type===1?1.1:.96))}y.syncToCamera(U.pos,U.basis);let c=[];for(let e=0;e<T.boltMeshes.length;e++){let t=U.bolts[e],n=T.boltMeshes[e];if(n.visible=!!t,t){let e=n.userData;n.position.set(t.pos[0],t.pos[1],t.pos[2]);let r=t.kind===`lance`||t.kind===`laser`,i=t.kind===`prism`,a=t.kind===`orb`||t.kind===`missile`,o=t.kind===`enemy`;e&&(e.lanceMesh.visible=r,e.prismMesh.visible=i,e.orbGroup.visible=a,e.enemyMesh.visible=o,r?(n.lookAt(t.pos[0]+t.vel[0],t.pos[1]+t.vel[1],t.pos[2]+t.vel[2]),n.scale.setScalar(1),c.push(t)):i?(n.lookAt(t.pos[0]+t.vel[0],t.pos[1]+t.vel[1],t.pos[2]+t.vel[2]),e.prismMesh.rotation.z=U.time*12+(t.seed||0),n.scale.setScalar(1)):a?(n.rotation.set(0,0,0),n.scale.setScalar(1.05),e.ringA.rotation.set(1.15+U.time*3.8,.25+U.time*4.5,0),e.ringB.rotation.set(-.95-U.time*4.2,.65-U.time*3.1,0)):(n.rotation.set(U.time*5,U.time*3.8,0),n.scale.setScalar(t.r/.42)))}}x.beginFrame();let l=11.5;for(let e=0;e<c.length;e++){let t=c[e],n=y.getMuzzleWorld(t.side||1,U.pos,U.basis,`lance`),r=Q.len(Q.sub(t.pos,n));if(r<8.5&&r>.4){let e=1-r/8.5;x.addPlasmaTendril(n,t.pos,.24*e+.08,(t.seed||1)+3.1,U.time,6),x.addCrispLightning(n,t.pos,.22*e+.06,(t.seed||1)+7.4,U.time,6,!0)}for(let n=e+1;n<c.length;n++){let r=c[n],i=Q.len(Q.sub(t.pos,r.pos));if(i<l){let a=.28+.34*(1-i/l);x.addPlasmaTendril(t.pos,r.pos,a*1.15,(t.seed||e)+n*4.3,U.time,8),x.addCrispLightning(t.pos,r.pos,a,(t.seed||e)*1.7+n*9.1,U.time,7,!0)}}for(let e of U.drones)e.alive&&Q.len(Q.sub(t.pos,e.pos))<9.5&&(x.addPlasmaTendril(t.pos,e.pos,.42,(t.seed||1)+e.phase,U.time,7),x.addCrispLightning(t.pos,e.pos,.36,(t.seed||1)*2.1+e.phase,U.time,6,!0));U.boss&&U.boss.alive&&Q.len(Q.sub(t.pos,U.boss.pos))<13.5&&(x.addPlasmaTendril(t.pos,U.boss.pos,.58,(t.seed||1)+19.2,U.time,8),x.addCrispLightning(t.pos,U.boss.pos,.48,(t.seed||1)+31.7,U.time,7,!0))}for(let e of U.drones)e.alive&&(e.shockCrawl||0)>.04&&x.addEnemySkinCrawl(e.pos,e.r*1.15,e.shockCrawl,e.phase*13.7,U.time);U.boss&&U.boss.alive&&(U.boss.shockCrawl||0)>.04&&x.addEnemySkinCrawl(U.boss.pos,U.boss.r*.92,U.boss.shockCrawl*1.35,77.3,U.time);for(let e of U.wallArcs)x.addWallFizzle(e,U.time);if(U.arcActiveT>0&&U.arcTargetPos){let e=y.getMuzzleWorld(0,U.pos,U.basis,`arc`);x.addPlasmaTendril(e,U.arcTargetPos,.62,11.4,U.time,10),x.addPlasmaTendril(e,U.arcTargetPos,.5,27.9,U.time,10),x.addCrispLightning(e,U.arcTargetPos,.55,41.2,U.time,9,!0),x.addCrispLightning(e,U.arcTargetPos,.35,63.8,U.time,8,!0)}x.commitFrame()}else if(U.phase===`cascade`){s=C.scene,v.hellPortal.uniforms.uStabilized.value=U.cascadeTriggered?Math.min(1,U.cascadeTimer/2.2):0;let e=U.cascadeTriggered?6.5:1.1;C.rotorGroup.rotation.y=U.time*e,C.cartGroup.position.z=U.cartZ,C.sampleCrystal.rotation.y=U.time*2.2,C.sampleCrystal.position.y=1.92+Math.sin(U.time*3.5)*.14;let t=U.cascadeTriggered?1.6+Math.sin(U.time*28)*.65:.95+Math.sin(U.time*5)*.12;C.beamMesh.scale.set(t,1,t),C.hellGateGroup.rotation.z=U.time*(U.cascadeTriggered?2.4:.25),C.hellGateGroup.scale.setScalar(U.portalScale);for(let e=0;e<C.arcPool.length;e++){let t=C.arcPool[e];if(t.visible=U.cascadeTriggered&&U.cascadeTimer<4,t.visible){let n=e/C.arcPool.length*Math.PI*2+U.time*3.5;t.position.set(Math.cos(n)*4.5,4+e%4*3.2,-10-e%3*3.5),t.rotation.set(Math.sin(U.time*14+e)*1.2,n,Math.cos(U.time*11+e)*1.4)}}}else s=w.scene,w.shipModel.position.y=Math.sin(U.time*.48)*1.15,w.shipModel.rotation.y=.42+Math.sin(U.time*.16)*.07,w.shipModel.rotation.z=Math.PI+Math.sin(U.time*.28)*.035,w.haloRing.rotation.z=U.time*.14;let c=!!(U.phase===`mine`&&T&&T.carvedRig);if(c&&(T.carvedRig.updateFrame(t,i,U.time,U.flarePos,a,o),E&&E.update(t,U.time,{lodRadiusScale:1,maxTier:2})),U.phase===`mine`&&T&&U.maze&&U.maze.anomaly&&U.maze.anomaly.type===`monolith_portal`&&j&&T.anomalyRig&&T.anomalyRig.portalMat){let e=U.maze.anomaly,n=U.anomalyState,r=T.anomalyRig,a=n.inVault?e.returnDoorPos:e.doorPos,o=n.inVault?-1:1,c=(t[2]-a[2])*o>-1;if(g.updateMatrixWorld(),ee.multiplyMatrices(g.projectionMatrix,g.matrixWorldInverse),R.setFromProjectionMatrix(ee),te.center.set(a[0],a[1],a[2]),te.radius=Math.hypot(e.doorHalf[0],e.doorHalf[1])+2.5,c&&R.intersectsSphere(te)){let o=e.portalOffset||[5e3,0,0],c=e.returnDoorPos[2]-e.doorPos[2],l=n.inVault?-o[0]:o[0],u=n.inVault?-o[1]:o[1],d=n.inVault?-(o[2]+c):o[2]+c;L.quaternion.copy(g.quaternion),L.fov=g.fov,L.aspect=g.aspect,L.far=g.far,L.position.set(g.position.x+l,g.position.y+u,g.position.z+d);let f=e.doorHalf[0],p=e.doorHalf[1],m=999;for(let e of[-1,1])for(let n of[-1,1]){let r=(a[0]+e*f-t[0])*i[0]+(a[1]+n*p-t[1])*i[1]+(a[2]-t[2])*i[2];r<m&&(m=r)}L.near=Math.max(.25,Math.min(28,m-.35)),L.updateProjectionMatrix();let _=!r.outerDoorGrp||r.outerDoorGrp.visible,S=!r.innerDoorGrp||r.innerDoorGrp.visible,C=y.root.visible,w=b.root.visible,E=!r.vaultPlusZWall||r.vaultPlusZWall.visible;r.outerDoorGrp&&(r.outerDoorGrp.visible=!1),r.innerDoorGrp&&(r.innerDoorGrp.visible=!1),!n.inVault&&r.vaultPlusZWall&&(r.vaultPlusZWall.visible=!1),y.root.visible=!1,b.root.visible=!1,x.group.visible=!1;for(let e of v.surfaceMaterials)e.uniforms.uShipLightPos.value.copy(L.position);T.shipLight.position.copy(L.position),s.overrideMaterial=null,h.setRenderTarget(j),h.render(s,L),r.outerDoorGrp&&(r.outerDoorGrp.visible=_),r.innerDoorGrp&&(r.innerDoorGrp.visible=S),r.vaultPlusZWall&&(r.vaultPlusZWall.visible=E),y.root.visible=C,b.root.visible=w;for(let e of v.surfaceMaterials)e.uniforms.uShipLightPos.value.copy(g.position);T.shipLight.position.set(U.pos[0],U.pos[1],U.pos[2]),r.portalMat.uniforms.uPortalTex.value=j.texture,r.portalMat.uniforms.uRes.value.set(z,ne)}}x.group.visible=!0,s.overrideMaterial=null,h.setRenderTarget(k),h.render(s,g);let l=D?D.group.visible:!1,u=T&&T.carvedRig?T.carvedRig.volMesh:null,d=u?u.visible:!1;x.group.visible=!1,D&&(D.group.visible=!1),u&&(u.visible=!1),s.overrideMaterial=_,h.setRenderTarget(A),h.render(s,g),s.overrideMaterial=null,x.group.visible=!0,D&&(D.group.visible=l),u&&(u.visible=d);let f=!!(c&&U.renderMode===0&&T.carvedRig.hasCheyenneFloors&&M);if(c&&U.renderMode===0&&N&&P&&F&&I){f&&(oe.uProj.value.copy(g.projectionMatrix),oe.uInvProj.value.copy(g.projectionMatrixInverse),h.setRenderTarget(M),h.render(se,V)),ce.uTex.value=k.texture,h.setRenderTarget(N),h.render(le,V);let e=Math.max(2,z>>1),t=Math.max(2,ne>>1),n=Math.max(2,z>>2),r=Math.max(2,ne>>2);ue.uTex.value=N.texture,ue.uDir.value.set(1/e,0),h.setRenderTarget(P),h.render(de,V),ue.uTex.value=P.texture,ue.uDir.value.set(0,1/t),h.setRenderTarget(N),h.render(de,V),ue.uTex.value=N.texture,ue.uDir.value.set(1/n,0),h.setRenderTarget(I),h.render(de,V),ue.uTex.value=I.texture,ue.uDir.value.set(0,1/r),h.setRenderTarget(F),h.render(de,V)}let p=U.phase===`mine`&&U.anomalyState?U.anomalyState.seamFlash:0;re.uTime.value=U.time,re.uRenderMode.value=U.renderMode,re.uMedium.value=U.medium,re.uHellBlend.value=U.hellBlend,re.uMorph.value=U.morph,re.uTopo.value=U.shaderFx.topo,re.uChroma.value=U.shaderFx.chroma,re.uTrip.value=U.shaderFx.trip,re.uBloom.value=U.shaderFx.bloom,re.uBoilHz.value=12+p*22,re.uTransition.value=U.transitionFlash,re.uHitFlash.value=U.hitFlash,re.uSeamFlash.value=p,re.uCarvedHdr.value=+!!c,re.uSsrOn.value=+!!f,h.setRenderTarget(null),h.render(ie,V),kt()}let J=0,Lt=performance.now();function zt(e){if(U.destroyed)return;let t=Math.min(.05,Math.max(.001,(e-Lt)/1e3));Lt=e,U.paused||(At(t),It()),J=requestAnimationFrame(zt)}let Bt=e=>{if(!U.destroyed){if(pe(),U.keys[e.code]=!0,e.code===`KeyI`&&!e.repeat)ut();else if(e.code===`KeyO`&&!e.repeat)dt(!U.optionsOpen);else if(e.code===`KeyV`&&!e.repeat)ht(+(U.renderMode===0));else if(e.code===`KeyC`&&!e.repeat&&U.phase===`mine`)ct(Dl(U.cameraMode));else if(e.code===`Escape`&&U.optionsOpen)dt(!1);else{if(!e.repeat&&U.phase===`mine`){if(e.code===`Digit1`){gt(`lance`);return}if(e.code===`Digit2`){gt(`arc`);return}if(e.code===`Digit3`){gt(`prism`);return}if(e.code===`Digit4`){gt(`orb`);return}}if(e.code===`Space`){if(e.preventDefault(),U.phase===`boarding`){yt(`mine`);return}if(U.phase===`cutscene`||U.phase===`credits`){Tt();return}}if(e.code===`Enter`){if(U.phase===`boarding`){yt(`mine`);return}if(U.phase===`cutscene`||U.phase===`credits`){Tt();return}}e.code===`KeyX`&&Ct(),e.code===`KeyF`&&wt()}}},Vt=e=>{U.keys[e.code]=!1},Ht=e=>{U.destroyed||U.phase!==`mine`||U.optionsOpen||(U.cameraMode===Il.ORBIT?U.orbitDrag.dZoom+=Math.sign(e.deltaY)*.65:gt(Eu[(Eu.indexOf(U.weapon)+(e.deltaY>0?1:-1)+Eu.length)%Eu.length]))},Ut=()=>{U.pointerLocked=document.pointerLockElement===f,U.pointerLocked&&(U.lookMode=`locked`),bt()},Wt=e=>{if(!U.destroyed){if(U.phase===`mine`&&U.cameraMode===Il.ORBIT&&U.orbitDrag.active){let t=e.clientX-U.orbitDrag.lastX,n=e.clientY-U.orbitDrag.lastY;U.orbitDrag.lastX=e.clientX,U.orbitDrag.lastY=e.clientY,U.orbitDrag.dYaw-=t*.008,U.orbitDrag.dPitch+=n*.006}else if(U.pointerLocked){let t=Ml(e.movementX,e.movementY,{invertY:U.invertY,sensitivity:U.sensitivity,baseScale:U.phase===`cascade`?.0022:.0024});U.phase===`mine`?U.basis=cl(U.basis,t.dPitch,t.dYaw,0):U.phase===`cascade`&&(U.walkYaw+=t.walkYawDelta,U.walkPitch=Math.max(-.72,Math.min(.82,U.walkPitch+t.walkPitchDelta)))}else U.lookMode===`tethered`&&(U.mouseActive=!0,U.mouseX=e.clientX/window.innerWidth*2-1,U.mouseY=e.clientY/window.innerHeight*2-1)}},Gt=e=>{U.destroyed||e.target!==f||(pe(),U.optionsOpen?dt(!1):U.phase===`cutscene`||U.phase===`credits`?Tt():U.phase===`mine`&&U.cameraMode===Il.ORBIT&&e.button===0?(U.orbitDrag.active=!0,U.orbitDrag.lastX=e.clientX,U.orbitDrag.lastY=e.clientY):U.lookMode===`locked`&&!U.pointerLocked?f.requestPointerLock?.():e.button===2?Ct():(U.mouseDownLeft=!0,St()))},Kt=()=>{U.mouseDownLeft=!1,U.orbitDrag.active=!1},qt=e=>e.preventDefault();window.addEventListener(`resize`,fe),window.addEventListener(`keydown`,Bt),window.addEventListener(`keyup`,Vt),window.addEventListener(`mouseup`,Kt),window.addEventListener(`wheel`,Ht,{passive:!0}),document.addEventListener(`pointerlockchange`,Ut),f.addEventListener(`mousemove`,Wt),f.addEventListener(`mousedown`,Gt),f.addEventListener(`contextmenu`,qt),ge.onclick=()=>{pe(),U.phase===`boarding`?yt(`mine`):Tt()},_e&&(_e.onclick=()=>{pe(),ct(Dl(U.cameraMode))}),ye&&(ye.onclick=()=>{pe(),ct(Il.FIRST_PERSON)}),be&&(be.onclick=()=>{pe(),ct(Il.CHASE)}),xe&&(xe.onclick=()=>{pe(),ct(Il.WIDE)}),Se&&(Se.onclick=()=>{pe(),ct(Il.ORBIT)}),Ce&&Ce.addEventListener(`input`,e=>{U.chaseDist=Cl(e.target.value),it(),bt()}),Te&&Te.addEventListener(`input`,e=>{U.chaseHeight=wl(e.target.value),it(),bt()}),De&&De.addEventListener(`input`,e=>{U.camStiffness=Tl(e.target.value),it(),bt()}),ke&&ke.addEventListener(`input`,e=>{U.camFov=El(e.target.value),g.fov=U.camFov,g.updateProjectionMatrix(),it(),bt()}),je&&(je.onclick=()=>{U.camRollLock=!U.camRollLock,it(),bt()}),Me&&(Me.onclick=()=>{U.speedFovKick=!U.speedFovKick,it(),bt()}),ve&&(ve.onclick=()=>{pe(),ht(+(U.renderMode===0))}),W&&(W.onclick=()=>{pe(),ht(0)}),Ne&&(Ne.onclick=()=>{pe(),ht(1)}),Pe.onclick=()=>{U.renderMode===0?ht(1):(U.medium=(U.medium+1)%5,it(),bt())},q.onclick=()=>{U.autoLevel=!U.autoLevel,it(),bt()},Fe.onclick=()=>{pe(),U.lookMode===`tethered`?lt(`locked`,!0):lt(`tethered`,!1)},Ie&&(Ie.onclick=()=>{pe(),ut()}),Le&&(Le.onclick=()=>{pe(),dt(!U.optionsOpen)}),ze&&(ze.onclick=()=>dt(!1)),Be&&(Be.onclick=()=>lt(`tethered`,!1)),Ve&&(Ve.onclick=()=>lt(`locked`,!1)),He&&(He.onclick=()=>ut()),Ge&&(Ge.onclick=()=>{U.autoLevel=!U.autoLevel,it(),bt()}),Ue&&Ue.addEventListener(`input`,e=>{U.sensitivity=Sl(e.target.value),it(),bt()}),Ze.onclick=()=>{Jt(),s()};function Jt(){U.destroyed||(U.destroyed=!0,cancelAnimationFrame(J),document.pointerLockElement===f&&document.exitPointerLock?.(),window.removeEventListener(`resize`,fe),window.removeEventListener(`keydown`,Bt),window.removeEventListener(`keyup`,Vt),window.removeEventListener(`mouseup`,Kt),window.removeEventListener(`wheel`,Ht),document.removeEventListener(`pointerlockchange`,Ut),f.removeEventListener(`mousemove`,Wt),f.removeEventListener(`mousedown`,Gt),f.removeEventListener(`contextmenu`,qt),H.close(),b.dispose(),S?.s4?.saucer?.dispose(),E?.dispose(),E=null,D?.dispose(),D=null,T?.carvedRig?.dispose(),k?.dispose(),A?.dispose(),j?.dispose(),M?.dispose(),N?.dispose(),P?.dispose(),F?.dispose(),I?.dispose(),h.dispose(),d.remove())}return yt(n),J=requestAnimationFrame(zt),{unmount:Jt,selectWeapon:gt,setRenderMode:ht,setCameraMode:ct,setOptionsOpen:dt,fireActiveWeapon:St,setSaucerStyle:e=>b.setStyle(e),triggerShieldHit:(e,t)=>b.triggerShieldHit(e,t),getGreebleStats:()=>E?.stats||null,triggerImpactDust:(e,t=[0,-1,0],n=1)=>D?.triggerImpactDust(e,t,n),getCameraState:()=>({mode:U.cameraMode,camState:U.camState,camFrame:U.camFrame,aimPoint:U.aimPoint,aimHitKind:U.aimHitKind}),jumpPhase(e){yt(e),It()},jumpToFloor(e=1){U.phase=`mine`,ge.style.display=`none`,Xe&&(Xe.style.display=`flex`),_t(e),U.archClear=1,U.archShimmer=0,U.transitionFlash=0,It()},teleport(e,t=null,n=[0,1,0]){Array.isArray(e)&&e.length===3&&(U.pos=[e[0],e[1],e[2]],U.vel=[0,0,0]),Array.isArray(t)&&t.length===3&&(U.basis=sl(t,n)),U.camState.initialized=!1,b.syncToShip(U.pos,U.basis),U.phase===`mine`&&T&&(U.camFrame=Yl({camState:U.camState,shipPos:U.pos,shipVel:U.vel,shipBasis:U.basis,prefs:tt(),dt:.016,sdfFn:st()})),It()},getAnomalyState:()=>U.anomalyState,jumpToCascade(e=!1){yt(`cascade`),U.transitionFlash=0,e&&(U.cartZ=-5.2,U.walkPos=[0,2.25,-2],U.pos=[...U.walkPos],U.cascadeTriggered=!0,U.cascadeTimer=1.6,U.portalScale=.72),bt(),It()},jumpToCutscene(e=0){yt(`cutscene`),U.cutsceneIdx=e,U.cutsceneT=2,U.transitionFlash=0,At(.016),It()},jumpToCredits(){yt(`credits`),U.creditsScroll=4.2,U.transitionFlash=0,At(.016),It()},stepSim:At,renderOnce:It,getState:()=>U}}export{_p as mountArea51Descent};