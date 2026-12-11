var e=1e3,t=1001,n=1002,r=1003,i=1006,a=1008,o=1009,s=1012,c=1014,l=1015,u=1016,d=1017,f=1018,p=1020,m=1023,h=1026,g=1027,_=1028,v=1029,y=1030,b=1031,x=1033,S=2300,C=2301,w=2302,T=2303,E=2400,D=2401,O=2402,k=`srgb`,A=`srgb-linear`,j=`linear`,M=`srgb`,N=7680,P=`300 es`,F=2e3;function ee(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}function I(e){return ArrayBuffer.isView(e)&&!(e instanceof DataView)}function L(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}function te(){let e=L(`canvas`);return e.style.display=`block`,e}var ne={};function R(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function z(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function B(...e){e=z(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function V(...e){e=z(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function re(...e){let t=e.join(` `);t in ne||(ne[t]=!0,B(...e))}function ie(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}var ae={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},oe=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},se=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),ce=1234567,le=Math.PI/180,ue=180/Math.PI;function H(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(se[e&255]+se[e>>8&255]+se[e>>16&255]+se[e>>24&255]+`-`+se[t&255]+se[t>>8&255]+`-`+se[t>>16&15|64]+se[t>>24&255]+`-`+se[n&63|128]+se[n>>8&255]+`-`+se[n>>16&255]+se[n>>24&255]+se[r&255]+se[r>>8&255]+se[r>>16&255]+se[r>>24&255]).toLowerCase()}function U(e,t,n){return Math.max(t,Math.min(n,e))}function de(e,t){return(e%t+t)%t}function W(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)}function fe(e,t,n){return e===t?0:(n-e)/(t-e)}function pe(e,t,n){return(1-n)*e+n*t}function me(e,t,n,r){return pe(e,t,1-Math.exp(-n*r))}function he(e,t=1){return t-Math.abs(de(e,t*2)-t)}function ge(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*(3-2*e))}function _e(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t),e*e*e*(e*(e*6-15)+10))}function ve(e,t){return e+Math.floor(Math.random()*(t-e+1))}function ye(e,t){return e+Math.random()*(t-e)}function be(e){return e*(.5-Math.random())}function xe(e){e!==void 0&&(ce=e);let t=ce+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),t^=t+Math.imul(t^t>>>7,t|61),((t^t>>>14)>>>0)/4294967296}function Se(e){return e*le}function Ce(e){return e*ue}function we(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e}function Te(e){return 2**Math.ceil(Math.log(e)/Math.LN2)}function Ee(e){return 2**Math.floor(Math.log(e)/Math.LN2)}function De(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:B(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}}function Oe(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function ke(e,t){if(t.constructor===Float32Array)return e;let n=Oe(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function Ae(e,t){if(t.constructor===Float32Array)return e;let n=Oe(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var je={DEG2RAD:le,RAD2DEG:ue,generateUUID:H,clamp:U,euclideanModulo:de,mapLinear:W,inverseLerp:fe,lerp:pe,damp:me,pingpong:he,smoothstep:ge,smootherstep:_e,randInt:ve,randFloat:ye,randFloatSpread:be,seededRandom:xe,degToRad:Se,radToDeg:Ce,isPowerOfTwo:we,ceilPowerOfTwo:Te,floorPowerOfTwo:Ee,setQuaternionFromProperEuler:De,normalize:Ae,denormalize:ke},G=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(U(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Me=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:B(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0,this._w=n):(this._x=0,this._y=-e.z,this._z=e.y,this._w=n)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x,this._w=n),this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(U(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},K=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(Pe.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(Pe.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this.z=U(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this.z=U(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return Ne.copy(this).projectOnVector(e),this.sub(Ne)}reflect(e){return this.sub(Ne.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(U(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ne=new K,Pe=new Me,q=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return re(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(Fe.makeScale(e,t)),this}rotate(e){return re(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(Fe.makeRotation(-e)),this}translate(e,t){return re(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(Fe.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},Fe=new q,Ie=new q().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Le=new q().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function Re(){let e={enabled:!0,workingColorSpace:A,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=Be(e.r),e.g=Be(e.g),e.b=Be(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=Ve(e.r),e.g=Ve(e.g),e.b=Ve(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?j:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[A]:{primaries:t,whitePoint:r,transfer:j,toXYZ:Ie,fromXYZ:Le,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:k},outputColorSpaceConfig:{drawingBufferColorSpace:k}},[k]:{primaries:t,whitePoint:r,transfer:M,toXYZ:Ie,fromXYZ:Le,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:k}}}),e}var ze=Re();function Be(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function Ve(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var He,Ue=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{He===void 0&&(He=L(`canvas`)),He.width=e.width,He.height=e.height;let t=He.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=He}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=L(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=Be(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(Be(t[e]/255)*255):t[e]=Be(t[e]);return{data:t,width:e.width,height:e.height}}return B(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},We=0,Ge=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:We++}),this.uuid=H(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(Ke(r[t].image)):e.push(Ke(r[t]))}else e=Ke(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function Ke(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Ue.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(B(`Texture: Unable to serialize Texture.`),{})}var qe=0,Je=new K,Ye=class r extends oe{constructor(e=r.DEFAULT_IMAGE,n=r.DEFAULT_MAPPING,s=t,c=t,l=i,u=a,d=m,f=o,p=r.DEFAULT_ANISOTROPY,h=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:qe++}),this.uuid=H(),this.name=``,this.source=new Ge(e),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=s,this.wrapT=c,this.magFilter=l,this.minFilter=u,this.anisotropy=p,this.format=d,this.internalFormat=null,this.type=f,this.offset=new G(0,0),this.repeat=new G(1,1),this.center=new G(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new q,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(e&&e.depth&&e.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Je).x}get height(){return this.source.getSize(Je).y}get depth(){return this.source.getSize(Je).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){B(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(r){if(this.mapping!==300)return r;if(r.applyMatrix3(this.matrix),r.x<0||r.x>1)switch(this.wrapS){case e:r.x-=Math.floor(r.x);break;case t:r.x=r.x<0?0:1;break;case n:Math.abs(Math.floor(r.x)%2)===1?r.x=Math.ceil(r.x)-r.x:r.x-=Math.floor(r.x)}if(r.y<0||r.y>1)switch(this.wrapT){case e:r.y-=Math.floor(r.y);break;case t:r.y=r.y<0?0:1;break;case n:Math.abs(Math.floor(r.y)%2)===1?r.y=Math.ceil(r.y)-r.y:r.y-=Math.floor(r.y)}return this.flipY&&(r.y=1-r.y),r}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};Ye.DEFAULT_IMAGE=null,Ye.DEFAULT_MAPPING=300,Ye.DEFAULT_ANISOTROPY=1;var Xe=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){this.w=2*Math.acos(e.w);let t=Math.sqrt(1-e.w*e.w);return t<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/t,this.y=e.y/t,this.z=e.z/t),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=.01,o=.1,s=e.elements,c=s[0],l=s[4],u=s[8],d=s[1],f=s[5],p=s[9],m=s[2],h=s[6],g=s[10];if(Math.abs(l-d)<a&&Math.abs(u-m)<a&&Math.abs(p-h)<a){if(Math.abs(l+d)<o&&Math.abs(u+m)<o&&Math.abs(p+h)<o&&Math.abs(c+f+g-3)<o)return this.set(1,0,0,0),this;t=Math.PI;let e=(c+1)/2,s=(f+1)/2,_=(g+1)/2,v=(l+d)/4,y=(u+m)/4,b=(p+h)/4;return e>s&&e>_?e<a?(n=0,r=.707106781,i=.707106781):(n=Math.sqrt(e),r=v/n,i=y/n):s>_?s<a?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(s),n=v/r,i=b/r):_<a?(n=.707106781,r=.707106781,i=0):(i=Math.sqrt(_),n=y/i,r=b/i),this.set(n,r,i,t),this}let _=Math.sqrt((h-p)*(h-p)+(u-m)*(u-m)+(d-l)*(d-l));return Math.abs(_)<.001&&(_=1),this.x=(h-p)/_,this.y=(u-m)/_,this.z=(d-l)/_,this.w=Math.acos((c+f+g-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=U(this.x,e.x,t.x),this.y=U(this.y,e.y,t.y),this.z=U(this.z,e.z,t.z),this.w=U(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=U(this.x,e,t),this.y=U(this.y,e,t),this.z=U(this.z,e,t),this.w=U(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(U(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},Ze=class extends oe{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:i,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new Xe(0,0,e,t),this.scissorTest=!1,this.viewport=new Xe(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new Ye({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:i,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++)this.textures[r].image.width=e,this.textures[r].image.height=t,this.textures[r].image.depth=n,this.textures[r].isData3DTexture!==!0&&(this.textures[r].isArrayTexture=this.textures[r].image.depth>1);this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Ge(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},Qe=class extends Ze{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},$e=class extends Ye{constructor(e=null,n=1,i=1,a=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},et=class extends Ye{constructor(e=null,n=1,i=1,a=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:n,height:i,depth:a},this.magFilter=r,this.minFilter=r,this.wrapR=t,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},tt=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1),this):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/nt.setFromMatrixColumn(e,0).length(),i=1/nt.setFromMatrixColumn(e,1).length(),a=1/nt.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(it,e,at)}lookAt(e,t,n){let r=this.elements;return ct.subVectors(e,t),ct.lengthSq()===0&&(ct.z=1),ct.normalize(),ot.crossVectors(n,ct),ot.lengthSq()===0&&(Math.abs(n.z)===1?ct.x+=1e-4:ct.z+=1e-4,ct.normalize(),ot.crossVectors(n,ct)),ot.normalize(),st.crossVectors(ct,ot),r[0]=ot.x,r[4]=st.x,r[8]=ct.x,r[1]=ot.y,r[5]=st.y,r[9]=ct.y,r[2]=ot.z,r[6]=st.z,r[10]=ct.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],O=r[13],k=r[2],A=r[6],j=r[10],M=r[14],N=r[3],P=r[7],F=r[11],ee=r[15];return i[0]=a*x+o*T+s*k+c*N,i[4]=a*S+o*E+s*A+c*P,i[8]=a*C+o*D+s*j+c*F,i[12]=a*w+o*O+s*M+c*ee,i[1]=l*x+u*T+d*k+f*N,i[5]=l*S+u*E+d*A+f*P,i[9]=l*C+u*D+d*j+f*F,i[13]=l*w+u*O+d*M+f*ee,i[2]=p*x+m*T+h*k+g*N,i[6]=p*S+m*E+h*A+g*P,i[10]=p*C+m*D+h*j+g*F,i[14]=p*w+m*O+h*M+g*ee,i[3]=_*x+v*T+y*k+b*N,i[7]=_*S+v*E+y*A+b*P,i[11]=_*C+v*D+y*j+b*F,i[15]=_*w+v*O+y*M+b*ee,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,O=d*g-f*h,k=_*O-v*D+y*E+b*T-x*w+S*C;if(k===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let A=1/k;return e[0]=(o*O-s*D+c*E)*A,e[1]=(r*D-n*O-i*E)*A,e[2]=(m*S-h*x+g*b)*A,e[3]=(d*x-u*S-f*b)*A,e[4]=(s*T-a*O-c*w)*A,e[5]=(t*O-r*T+i*w)*A,e[6]=(h*y-p*S-g*v)*A,e[7]=(l*S-d*y+f*v)*A,e[8]=(a*D-o*T+c*C)*A,e[9]=(n*T-t*D-i*C)*A,e[10]=(p*x-m*y+g*_)*A,e[11]=(u*y-l*x-f*_)*A,e[12]=(o*w-a*E-s*C)*A,e[13]=(t*E-n*w+r*C)*A,e[14]=(m*v-p*b-h*_)*A,e[15]=(l*b-u*v+d*_)*A,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=nt.set(r[0],r[1],r[2]).length(),o=nt.set(r[4],r[5],r[6]).length(),s=nt.set(r[8],r[9],r[10]).length();i<0&&(a=-a),rt.copy(this);let c=1/a,l=1/o,u=1/s;return rt.elements[0]*=c,rt.elements[1]*=c,rt.elements[2]*=c,rt.elements[4]*=l,rt.elements[5]*=l,rt.elements[6]*=l,rt.elements[8]*=u,rt.elements[9]*=u,rt.elements[10]*=u,t.setFromRotationMatrix(rt),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=F,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=F,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},nt=new K,rt=new tt,it=new K(0,0,0),at=new K(1,1,1),ot=new K,st=new K,ct=new K,lt=new tt,ut=new Me,dt=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(U(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-U(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(U(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-U(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(U(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-U(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:B(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return lt.makeRotationFromQuaternion(e),this.setFromRotationMatrix(lt,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return ut.setFromEuler(this),this.setFromQuaternion(ut,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};dt.DEFAULT_ORDER=`XYZ`;var ft=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},pt=0,mt=new K,ht=new Me,gt=new tt,_t=new K,vt=new K,yt=new K,bt=new Me,xt=new K(1,0,0),St=new K(0,1,0),Ct=new K(0,0,1),wt={type:`added`},Tt={type:`removed`},Et={type:`childadded`,child:null},Dt={type:`childremoved`,child:null},Ot=class e extends oe{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:pt++}),this.uuid=H(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new K,n=new dt,r=new Me,i=new K(1,1,1);function a(){r.setFromEuler(n,!1)}function o(){n.setFromQuaternion(r,void 0,!1)}n._onChange(a),r._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new tt},normalMatrix:{value:new q}}),this.matrix=new tt,this.matrixWorld=new tt,this.matrixAutoUpdate=e.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=e.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ft,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return ht.setFromAxisAngle(e,t),this.quaternion.multiply(ht),this}rotateOnWorldAxis(e,t){return ht.setFromAxisAngle(e,t),this.quaternion.premultiply(ht),this}rotateX(e){return this.rotateOnAxis(xt,e)}rotateY(e){return this.rotateOnAxis(St,e)}rotateZ(e){return this.rotateOnAxis(Ct,e)}translateOnAxis(e,t){return mt.copy(e).applyQuaternion(this.quaternion),this.position.add(mt.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(xt,e)}translateY(e){return this.translateOnAxis(St,e)}translateZ(e){return this.translateOnAxis(Ct,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(gt.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?_t.copy(e):_t.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),vt.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?gt.lookAt(vt,_t,this.up):gt.lookAt(_t,vt,this.up),this.quaternion.setFromRotationMatrix(gt),r&&(gt.extractRotation(r.matrixWorld),ht.setFromRotationMatrix(gt),this.quaternion.premultiply(ht.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?(V(`Object3D.add: object can't be added as a child of itself.`,e),this):(e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(wt),Et.child=e,this.dispatchEvent(Et),Et.child=null):V(`Object3D.add: object not an instance of THREE.Object3D.`,e),this)}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(Tt),Dt.child=e,this.dispatchEvent(Dt),Dt.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),gt.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),gt.multiply(e.parent.matrixWorld)),e.applyMatrix4(gt),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(wt),Et.child=e,this.dispatchEvent(Et),Et.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vt,e,yt),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(vt,bt,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.count=this.count,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}};Ot.DEFAULT_UP=new K(0,1,0),Ot.DEFAULT_MATRIX_AUTO_UPDATE=!0,Ot.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var J=class extends Ot{constructor(){super(),this.isGroup=!0,this.type=`Group`}},kt={type:`move`},At=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new J,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new J,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new K,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new K),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new J,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new K,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new K,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n),i!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this})));o!==null&&(r=t.getPose(e.targetRaySpace,n),r===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(kt)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new J;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},jt={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},Mt={h:0,s:0,l:0},Nt={h:0,s:0,l:0};function Pt(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var Y=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){if(t===void 0&&n===void 0){let t=e;t&&t.isColor?this.copy(t):typeof t==`number`?this.setHex(t):typeof t==`string`&&this.setStyle(t)}else this.setRGB(e,t,n);return this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=k){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,ze.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=ze.workingColorSpace){return this.r=e,this.g=t,this.b=n,ze.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=ze.workingColorSpace){if(e=de(e,1),t=U(t,0,1),n=U(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=Pt(i,r,e+1/3),this.g=Pt(i,r,e),this.b=Pt(i,r,e-1/3)}return ze.colorSpaceToWorking(this,r),this}setStyle(e,t=k){function n(t){t!==void 0&&parseFloat(t)<1&&B(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:B(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);B(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=k){let n=jt[e.toLowerCase()];return n===void 0?B(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=Be(e.r),this.g=Be(e.g),this.b=Be(e.b),this}copyLinearToSRGB(e){return this.r=Ve(e.r),this.g=Ve(e.g),this.b=Ve(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=k){return ze.workingToColorSpace(Ft.copy(this),e),Math.round(U(Ft.r*255,0,255))*65536+Math.round(U(Ft.g*255,0,255))*256+Math.round(U(Ft.b*255,0,255))}getHexString(e=k){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=ze.workingColorSpace){ze.workingToColorSpace(Ft.copy(this),t);let n=Ft.r,r=Ft.g,i=Ft.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)s=0,c=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=ze.workingColorSpace){return ze.workingToColorSpace(Ft.copy(this),t),e.r=Ft.r,e.g=Ft.g,e.b=Ft.b,e}getStyle(e=k){ze.workingToColorSpace(Ft.copy(this),e);let t=Ft.r,n=Ft.g,r=Ft.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(Mt),this.setHSL(Mt.h+e,Mt.s+t,Mt.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(Mt),e.getHSL(Nt);let n=pe(Mt.h,Nt.h,t),r=pe(Mt.s,Nt.s,t),i=pe(Mt.l,Nt.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},Ft=new Y;Y.NAMES=jt;var It=class extends Ot{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new dt,this.environmentIntensity=1,this.environmentRotation=new dt,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},Lt=new K,Rt=new K,zt=new K,Bt=new K,Vt=new K,Ht=new K,Ut=new K,Wt=new K,Gt=new K,Kt=new K,qt=new Xe,Jt=new Xe,Yt=new Xe,Xt=class e{constructor(e=new K,t=new K,n=new K){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),Lt.subVectors(e,t),r.cross(Lt);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){Lt.subVectors(r,t),Rt.subVectors(n,t),zt.subVectors(e,t);let a=Lt.dot(Lt),o=Lt.dot(Rt),s=Lt.dot(zt),c=Rt.dot(Rt),l=Rt.dot(zt),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Bt)!==null&&Bt.x>=0&&Bt.y>=0&&Bt.x+Bt.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Bt)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Bt.x),s.addScaledVector(a,Bt.y),s.addScaledVector(o,Bt.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return qt.setScalar(0),Jt.setScalar(0),Yt.setScalar(0),qt.fromBufferAttribute(e,t),Jt.fromBufferAttribute(e,n),Yt.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(qt,i.x),a.addScaledVector(Jt,i.y),a.addScaledVector(Yt,i.z),a}static isFrontFacing(e,t,n,r){return Lt.subVectors(n,t),Rt.subVectors(e,t),Lt.cross(Rt).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return Lt.subVectors(this.c,this.b),Rt.subVectors(this.a,this.b),Lt.cross(Rt).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;Vt.subVectors(r,n),Ht.subVectors(i,n),Wt.subVectors(e,n);let s=Vt.dot(Wt),c=Ht.dot(Wt);if(s<=0&&c<=0)return t.copy(n);Gt.subVectors(e,r);let l=Vt.dot(Gt),u=Ht.dot(Gt);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(Vt,a);Kt.subVectors(e,i);let f=Vt.dot(Kt),p=Ht.dot(Kt);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Ht,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Ut.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Ut,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(Vt,a).addScaledVector(Ht,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},Zt=class{constructor(e=new K(1/0,1/0,1/0),t=new K(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint($t.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint($t.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=$t.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,$t):$t.fromBufferAttribute(r,t),$t.applyMatrix4(e.matrixWorld),this.expandByPoint($t);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),en.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),en.copy(e.boundingBox)),en.applyMatrix4(e.matrixWorld),this.union(en)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return this.clampPoint(e.center,$t),$t.distanceToSquared(e.center)<=e.radius*e.radius}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty())return!1;this.getCenter(cn),ln.subVectors(this.max,cn),tn.subVectors(e.a,cn),nn.subVectors(e.b,cn),rn.subVectors(e.c,cn),an.subVectors(nn,tn),on.subVectors(rn,nn),sn.subVectors(tn,rn);let t=[0,-an.z,an.y,0,-on.z,on.y,0,-sn.z,sn.y,an.z,0,-an.x,on.z,0,-on.x,sn.z,0,-sn.x,-an.y,an.x,0,-on.y,on.x,0,-sn.y,sn.x,0];return!fn(t,tn,nn,rn,ln)||(t=[1,0,0,0,1,0,0,0,1],!fn(t,tn,nn,rn,ln))?!1:(un.crossVectors(an,on),t=[un.x,un.y,un.z],fn(t,tn,nn,rn,ln))}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,$t).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize($t).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(Qt[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),Qt[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),Qt[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),Qt[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),Qt[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),Qt[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),Qt[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),Qt[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(Qt)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},Qt=[new K,new K,new K,new K,new K,new K,new K,new K],$t=new K,en=new Zt,tn=new K,nn=new K,rn=new K,an=new K,on=new K,sn=new K,cn=new K,ln=new K,un=new K,dn=new K;function fn(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){dn.fromArray(e,a);let o=i.x*Math.abs(dn.x)+i.y*Math.abs(dn.y)+i.z*Math.abs(dn.z),s=t.dot(dn),c=n.dot(dn),l=r.dot(dn);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var pn=new K,mn=new G,hn=0,gn=class extends oe{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:hn++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=35044,this.updateRanges=[],this.gpuType=l,this.version=0,this._normalizationScale=e===void 0?void 0:Oe(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)mn.fromBufferAttribute(this,t),mn.applyMatrix3(e),this.setXY(t,mn.x,mn.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)pn.fromBufferAttribute(this,t),pn.applyMatrix3(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)pn.fromBufferAttribute(this,t),pn.applyMatrix4(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)pn.fromBufferAttribute(this,t),pn.applyNormalMatrix(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)pn.fromBufferAttribute(this,t),pn.transformDirection(e),this.setXYZ(t,pn.x,pn.y,pn.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?ke(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?Ae(e,this.array):Math.round(e*t)}},_n=class extends gn{constructor(e,t,n){super(new Uint16Array(e),t,n)}},vn=class extends gn{constructor(e,t,n){super(new Uint32Array(e),t,n)}},yn=class extends gn{constructor(e,t,n){super(new Float32Array(e),t,n)}},bn=new Zt,xn=new K,Sn=new K,Cn=class{constructor(e=new K,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?bn.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?(e.makeEmpty(),e):(e.set(this.center,this.center),e.expandByScalar(this.radius),e)}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;xn.subVectors(e,this.center);let t=xn.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(xn,n/e),this.radius+=n}return this}union(e){return e.isEmpty()?this:this.isEmpty()?(this.copy(e),this):(this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(Sn.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(xn.copy(e.center).add(Sn)),this.expandByPoint(xn.copy(e.center).sub(Sn))),this)}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},wn=0,Tn=new tt,En=new Ot,Dn=new K,On=new Zt,kn=new Zt,An=new K,jn=class e extends oe{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:wn++}),this.uuid=H(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(ee(e)?vn:_n)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new q().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return Tn.makeRotationFromQuaternion(e),this.applyMatrix4(Tn),this}rotateX(e){return Tn.makeRotationX(e),this.applyMatrix4(Tn),this}rotateY(e){return Tn.makeRotationY(e),this.applyMatrix4(Tn),this}rotateZ(e){return Tn.makeRotationZ(e),this.applyMatrix4(Tn),this}translate(e,t,n){return Tn.makeTranslation(e,t,n),this.applyMatrix4(Tn),this}scale(e,t,n){return Tn.makeScale(e,t,n),this.applyMatrix4(Tn),this}lookAt(e){return En.lookAt(e),En.updateMatrix(),this.applyMatrix4(En.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Dn).negate(),this.translate(Dn.x,Dn.y,Dn.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new yn(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&B(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Zt);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new K(-1/0,-1/0,-1/0),new K(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];On.setFromBufferAttribute(n),this.morphTargetsRelative?(An.addVectors(this.boundingBox.min,On.min),this.boundingBox.expandByPoint(An),An.addVectors(this.boundingBox.max,On.max),this.boundingBox.expandByPoint(An)):(this.boundingBox.expandByPoint(On.min),this.boundingBox.expandByPoint(On.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&V(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Cn);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)V(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new K,1/0);else if(e){let n=this.boundingSphere.center;if(On.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];kn.setFromBufferAttribute(n),this.morphTargetsRelative?(An.addVectors(On.min,kn.min),On.expandByPoint(An),An.addVectors(On.max,kn.max),On.expandByPoint(An)):(On.expandByPoint(kn.min),On.expandByPoint(kn.max))}On.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)An.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(An));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)An.fromBufferAttribute(a,t),o&&(Dn.fromBufferAttribute(e,t),An.add(Dn)),r=Math.max(r,n.distanceToSquared(An))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&V(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){V(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new gn(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new K,s[e]=new K;let l=new K,u=new K,d=new K,f=new G,p=new G,m=new G,h=new K,g=new K;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=r+i;t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new K,b=new K,x=new K,S=new K;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new gn(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new K,i=new K,a=new K,o=new K,s=new K,c=new K,l=new K,u=new K;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)An.fromBufferAttribute(e,t),An.normalize(),e.setXYZ(t,An.x,An.y,An.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new gn(a,r,i)}if(this.index===null)return B(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},Mn=new K,Nn=new K,Pn=new q,Fn=class{constructor(e=new K(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=Mn.subVectors(n,t).cross(Nn.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(Mn),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Pn.getNormalMatrix(e),r=this.coplanarPoint(Mn).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},In=0,Ln=class extends oe{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:In++}),this.uuid=H(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Y(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=N,this.stencilZFail=N,this.stencilZPass=N,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){B(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?B(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new Y().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new Fn().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new G().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new G().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},Rn=new K,zn=new K,Bn=new K,Vn=new K,Hn=class{constructor(e=new K,t=new K(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,Rn)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=Rn.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(Rn.copy(this.origin).addScaledVector(this.direction,t),Rn.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){zn.copy(e).add(t).multiplyScalar(.5),Bn.copy(t).sub(e).normalize(),Vn.copy(this.origin).sub(zn);let i=e.distanceTo(t)*.5,a=-this.direction.dot(Bn),o=Vn.dot(this.direction),s=-Vn.dot(Bn),c=Vn.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(zn).addScaledVector(Bn,d),f}intersectSphere(e,t){if(e.radius<0)return null;Rn.subVectors(e.center,this.origin);let n=Rn.dot(this.direction),r=Rn.dot(Rn)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,Rn)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,O,k,A,j,M,N;if(y>=b&&y>=x?(w=s,D=u,A=p,N=g,s>=0?(S=c,C=l,T=d,E=f,O=m,k=h,j=_,M=v):(S=l,C=c,T=f,E=d,O=h,k=m,j=v,M=_)):b>=x?(w=c,D=d,A=m,N=_,c>=0?(S=l,C=s,T=f,E=u,O=h,k=p,j=v,M=g):(S=s,C=l,T=u,E=f,O=p,k=h,j=g,M=v)):(w=l,D=f,A=h,N=v,l>=0?(S=s,C=c,T=u,E=d,O=p,k=m,j=g,M=_):(S=c,C=s,T=d,E=u,O=m,k=p,j=_,M=g)),w===0)return null;let P=S/w,F=C/w,ee=1/w,I=T-P*D,L=E-F*D,te=O-P*A,ne=k-F*A,R=j-P*N,z=M-F*N,B=R*ne-z*te,V=I*z-L*R,re=te*L-ne*I;if(r){if(B<0||V<0||re<0)return null}else if((B<0||V<0||re<0)&&(B>0||V>0||re>0))return null;let ie=B+V+re;if(ie===0)return null;let ae=ee*(B*D+V*A+re*N);return(ie>0?ae<0:ae>0)?null:this.at(ae/ie,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},Un=class extends Ln{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new Y(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dt,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},Wn=new tt,Gn=new Hn,Kn=new Cn,qn=new K,Jn=new K,Yn=new K,Xn=new K,Zn=new K,Qn=new K,$n=new K,er=new K,X=class extends Ot{constructor(e=new jn,t=new Un){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){let n=this.geometry,r=n.attributes.position,i=n.morphAttributes.position,a=n.morphTargetsRelative;t.fromBufferAttribute(r,e);let o=this.morphTargetInfluences;if(i&&o){Qn.set(0,0,0);for(let n=0,r=i.length;n<r;n++){let r=o[n],s=i[n];r!==0&&(Zn.fromBufferAttribute(s,e),a?Qn.addScaledVector(Zn,r):Qn.addScaledVector(Zn.sub(t),r))}t.add(Qn)}return t}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Kn.copy(n.boundingSphere),Kn.applyMatrix4(i),Gn.copy(e.ray).recast(e.near),Kn.containsPoint(Gn.origin)===!1&&(Gn.intersectSphere(Kn,qn)===null||Gn.origin.distanceToSquared(qn)>(e.far-e.near)**2)||(Wn.copy(i).invert(),Gn.copy(e.ray).applyMatrix4(Wn),(n.boundingBox===null||Gn.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,Gn)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);r=nr(this,p,e,n,c,l,u,a,d,f),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);r=nr(this,a,e,n,c,l,u,i,s,f),r&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;r=nr(this,p,e,n,c,l,u,a,s,d),r&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;r=nr(this,a,e,n,c,l,u,i,o,d),r&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function tr(e,t,n,r,i,a,o,s){let c;if(c=t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s),c===null)return null;er.copy(s),er.applyMatrix4(e.matrixWorld);let l=n.ray.origin.distanceTo(er);return l<n.near||l>n.far?null:{distance:l,point:er.clone(),object:e}}function nr(e,t,n,r,i,a,o,s,c,l){e.getVertexPosition(s,Jn),e.getVertexPosition(c,Yn),e.getVertexPosition(l,Xn);let u=tr(e,t,n,r,Jn,Yn,Xn,$n);if(u){let e=new K;Xt.getBarycoord($n,Jn,Yn,Xn,e),i&&(u.uv=Xt.getInterpolatedAttribute(i,s,c,l,e,new G)),a&&(u.uv1=Xt.getInterpolatedAttribute(a,s,c,l,e,new G)),o&&(u.normal=Xt.getInterpolatedAttribute(o,s,c,l,e,new K),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let t={a:s,b:c,c:l,normal:new K,materialIndex:0};Xt.getNormal(Jn,Yn,Xn,t.normal),u.face=t,u.barycoord=e}return u}var rr=class extends Ye{constructor(e=null,t=1,n=1,i,a,o,s,c,l=r,u=r,d,f){super(null,o,s,c,l,u,i,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},ir=new Cn,ar=new G(.5,.5),or=new K,sr=class{constructor(e=new Fn,t=new Fn,n=new Fn,r=new Fn,i=new Fn,a=new Fn){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=F,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),ir.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),ir.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(ir)}intersectsSprite(e){return ir.center.set(0,0,0),ir.radius=.7071067811865476+ar.distanceTo(e.center),ir.applyMatrix4(e.matrixWorld),this.intersectsSphere(ir)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(or.x=r.normal.x>0?e.max.x:e.min.x,or.y=r.normal.y>0?e.max.y:e.min.y,or.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(or)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},cr=new tt,lr=class e{constructor(){this.coordinateSystem=F,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];cr.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new sr),n[e].setFromProjectionMatrix(cr,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new sr),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},ur=class extends Ln{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new Y(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},dr=new K,fr=new K,pr=new tt,mr=new Hn,hr=new Cn,gr=new K,_r=new K,vr=class extends Ot{constructor(e=new jn,t=new ur){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)dr.fromBufferAttribute(t,e-1),fr.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=dr.distanceTo(fr);e.setAttribute(`lineDistance`,new yn(n,1))}else B(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),hr.copy(n.boundingSphere),hr.applyMatrix4(r),hr.radius+=i,e.ray.intersectsSphere(hr)===!1)return;pr.copy(r).invert(),mr.copy(e.ray).applyMatrix4(pr);let o=i/((this.scale.x+this.scale.y+this.scale.z)/3),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=yr(this,e,mr,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=yr(this,e,mr,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=yr(this,e,mr,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=yr(this,e,mr,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function yr(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(dr.fromBufferAttribute(s,i),fr.fromBufferAttribute(s,a),n.distanceSqToSegment(dr,fr,gr,_r)>r)return;gr.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(gr);if(!(c<t.near||c>t.far))return{distance:c,point:_r.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var br=new K,xr=new K,Sr=class extends vr{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)br.fromBufferAttribute(t,e),xr.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+br.distanceTo(xr);e.setAttribute(`lineDistance`,new yn(n,1))}else B(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},Cr=class extends Ye{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},wr=class extends Ye{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},Tr=class extends Ye{constructor(e,t,n=c,i,a,o,s=r,l=r,u,d=h,f=1){if(d!==1026&&d!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:f},i,a,o,s,l,d,n,u),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Ge(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},Er=class extends Tr{constructor(e,t=c,n=301,i,a,o=r,s=r,l,u=h){let d={width:e,height:e,depth:1},f=[d,d,d,d,d,d];super(e,e,t,n,i,a,o,s,l,u),this.image=f,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},Dr=class extends Ye{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},Z=class e extends jn{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new yn(c,3)),this.setAttribute(`normal`,new yn(l,3)),this.setAttribute(`uv`,new yn(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new K;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},Or=class e extends jn{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new K,l=new G;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new yn(a,3)),this.setAttribute(`normal`,new yn(o,3)),this.setAttribute(`uv`,new yn(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},kr=class e extends jn{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;_(),a===!1&&(e>0&&v(!0),t>0&&v(!1)),this.setIndex(l),this.setAttribute(`position`,new yn(u,3)),this.setAttribute(`normal`,new yn(d,3)),this.setAttribute(`uv`,new yn(f,2));function _(){let a=new K,_=new K,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v}function v(n){let i=p,a=new G,m=new K,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Ar=class e extends kr{constructor(e=1,t=1,n=32,r=1,i=!1,a=0,o=Math.PI*2){super(0,e,t,n,r,i,a,o),this.type=`ConeGeometry`,this.parameters={radius:e,height:t,radialSegments:n,heightSegments:r,openEnded:i,thetaStart:a,thetaLength:o}}static fromJSON(t){return new e(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},jr=class e extends jn{constructor(e=[],t=[],n=1,r=0){super(),this.type=`PolyhedronGeometry`,this.parameters={vertices:e,indices:t,radius:n,detail:r};let i=[],a=[];o(r),c(n),l(),this.setAttribute(`position`,new yn(i,3)),this.setAttribute(`normal`,new yn(i.slice(),3)),this.setAttribute(`uv`,new yn(a,2)),r===0?this.computeVertexNormals():this.normalizeNormals();function o(e){let n=new K,r=new K,i=new K;for(let a=0;a<t.length;a+=3)f(t[a+0],n),f(t[a+1],r),f(t[a+2],i),s(n,r,i,e)}function s(e,t,n,r){let i=r+1,a=[];for(let r=0;r<=i;r++){a[r]=[];let o=e.clone().lerp(n,r/i),s=t.clone().lerp(n,r/i),c=i-r;for(let e=0;e<=c;e++)e===0&&r===i?a[r][e]=o:a[r][e]=o.clone().lerp(s,e/c)}for(let e=0;e<i;e++)for(let t=0;t<2*(i-e)-1;t++){let n=Math.floor(t/2);t%2==0?(d(a[e][n+1]),d(a[e+1][n]),d(a[e][n])):(d(a[e][n+1]),d(a[e+1][n+1]),d(a[e+1][n]))}}function c(e){let t=new K;for(let n=0;n<i.length;n+=3)t.x=i[n+0],t.y=i[n+1],t.z=i[n+2],t.normalize().multiplyScalar(e),i[n+0]=t.x,i[n+1]=t.y,i[n+2]=t.z}function l(){let e=new K;for(let t=0;t<i.length;t+=3){e.x=i[t+0],e.y=i[t+1],e.z=i[t+2];let n=h(e)/2/Math.PI+.5,r=g(e)/Math.PI+.5;a.push(n,1-r)}p(),u()}function u(){for(let e=0;e<a.length;e+=6){let t=a[e+0],n=a[e+2],r=a[e+4];Math.max(t,n,r)>.9&&Math.min(t,n,r)<.1&&(t<.2&&(a[e+0]+=1),n<.2&&(a[e+2]+=1),r<.2&&(a[e+4]+=1))}}function d(e){i.push(e.x,e.y,e.z)}function f(t,n){let r=t*3;n.x=e[r+0],n.y=e[r+1],n.z=e[r+2]}function p(){let e=new K,t=new K,n=new K,r=new K,o=new G,s=new G,c=new G;for(let l=0,u=0;l<i.length;l+=9,u+=6){e.set(i[l+0],i[l+1],i[l+2]),t.set(i[l+3],i[l+4],i[l+5]),n.set(i[l+6],i[l+7],i[l+8]),o.set(a[u+0],a[u+1]),s.set(a[u+2],a[u+3]),c.set(a[u+4],a[u+5]),r.copy(e).add(t).add(n).divideScalar(3);let d=h(r);m(o,u+0,e,d),m(s,u+2,t,d),m(c,u+4,n,d)}}function m(e,t,n,r){r<0&&e.x===1&&(a[t]=e.x-1),n.x===0&&n.z===0&&(a[t]=r/2/Math.PI+.5)}function h(e){return Math.atan2(e.z,-e.x)}function g(e){return Math.atan2(-e.y,Math.sqrt(e.x*e.x+e.z*e.z))}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.vertices,t.indices,t.radius,t.detail)}},Mr=class{constructor(){this.type=`Curve`,this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){B(`Curve: .getPoint() not implemented.`)}getPointAt(e,t){let n=this.getUtoTmapping(e);return this.getPoint(n,t)}getPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPoint(n/e));return t}getSpacedPoints(e=5){let t=[];for(let n=0;n<=e;n++)t.push(this.getPointAt(n/e));return t}getLength(){let e=this.getLengths();return e[e.length-1]}getLengths(e=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===e+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let t=[],n,r=this.getPoint(0),i=0;t.push(0);for(let a=1;a<=e;a++)n=this.getPoint(a/e),i+=n.distanceTo(r),t.push(i),r=n;return this.cacheArcLengths=t,t}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(e,t=null){let n=this.getLengths(),r=0,i=n.length,a;a=t||e*n[i-1];let o=0,s=i-1,c;for(;o<=s;)if(r=Math.floor(o+(s-o)/2),c=n[r]-a,c<0)o=r+1;else if(c>0)s=r-1;else{s=r;break}if(r=s,n[r]===a)return r/(i-1);let l=n[r],u=n[r+1]-l,d=(a-l)/u;return(r+d)/(i-1)}getTangent(e,t){let n=1e-4,r=e-n,i=e+n;r<0&&(r=0),i>1&&(i=1);let a=this.getPoint(r),o=this.getPoint(i),s=t||(a.isVector2?new G:new K);return s.copy(o).sub(a).normalize(),s}getTangentAt(e,t){let n=this.getUtoTmapping(e);return this.getTangent(n,t)}computeFrenetFrames(e,t=!1){let n=new K,r=[],i=[],a=[],o=new K,s=new tt;for(let t=0;t<=e;t++){let n=t/e;r[t]=this.getTangentAt(n,new K)}i[0]=new K,a[0]=new K;let c=Number.MAX_VALUE,l=Math.abs(r[0].x),u=Math.abs(r[0].y),d=Math.abs(r[0].z);l<=c&&(c=l,n.set(1,0,0)),u<=c&&(c=u,n.set(0,1,0)),d<=c&&n.set(0,0,1),o.crossVectors(r[0],n).normalize(),i[0].crossVectors(r[0],o),a[0].crossVectors(r[0],i[0]);for(let t=1;t<=e;t++){if(i[t]=i[t-1].clone(),a[t]=a[t-1].clone(),o.crossVectors(r[t-1],r[t]),o.length()>2**-52){o.normalize();let e=Math.acos(U(r[t-1].dot(r[t]),-1,1));i[t].applyMatrix4(s.makeRotationAxis(o,e))}a[t].crossVectors(r[t],i[t])}if(t===!0){let t=Math.acos(U(i[0].dot(i[e]),-1,1));t/=e,r[0].dot(o.crossVectors(i[0],i[e]))>0&&(t=-t);for(let n=1;n<=e;n++)i[n].applyMatrix4(s.makeRotationAxis(r[n],t*n)),a[n].crossVectors(r[n],i[n])}return{tangents:r,normals:i,binormals:a}}clone(){return new this.constructor().copy(this)}copy(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let e={metadata:{version:4.7,type:`Curve`,generator:`Curve.toJSON`}};return e.arcLengthDivisions=this.arcLengthDivisions,e.type=this.type,e}fromJSON(e){return this.arcLengthDivisions=e.arcLengthDivisions,this.cacheArcLengths=null,this}},Nr=class extends Mr{constructor(e=0,t=0,n=1,r=1,i=0,a=Math.PI*2,o=!1,s=0){super(),this.isEllipseCurve=!0,this.type=`EllipseCurve`,this.aX=e,this.aY=t,this.xRadius=n,this.yRadius=r,this.aStartAngle=i,this.aEndAngle=a,this.aClockwise=o,this.aRotation=s}getPoint(e,t=new G){let n=t,r=Math.PI*2,i=this.aEndAngle-this.aStartAngle,a=Math.abs(i)<2**-52;for(;i<0;)i+=r;for(;i>r;)i-=r;i<2**-52&&(i=a?0:r),this.aClockwise===!0&&!a&&(i===r?i=-r:i-=r);let o=this.aStartAngle+e*i,s=this.aX+this.xRadius*Math.cos(o),c=this.aY+this.yRadius*Math.sin(o);if(this.aRotation!==0){let e=Math.cos(this.aRotation),t=Math.sin(this.aRotation),n=s-this.aX,r=c-this.aY;s=n*e-r*t+this.aX,c=n*t+r*e+this.aY}return n.set(s,c)}copy(e){return super.copy(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}toJSON(){let e=super.toJSON();return e.aX=this.aX,e.aY=this.aY,e.xRadius=this.xRadius,e.yRadius=this.yRadius,e.aStartAngle=this.aStartAngle,e.aEndAngle=this.aEndAngle,e.aClockwise=this.aClockwise,e.aRotation=this.aRotation,e}fromJSON(e){return super.fromJSON(e),this.aX=e.aX,this.aY=e.aY,this.xRadius=e.xRadius,this.yRadius=e.yRadius,this.aStartAngle=e.aStartAngle,this.aEndAngle=e.aEndAngle,this.aClockwise=e.aClockwise,this.aRotation=e.aRotation,this}},Pr=class extends Nr{constructor(e,t,n,r,i,a){super(e,t,n,n,r,i,a),this.isArcCurve=!0,this.type=`ArcCurve`}};function Fr(){let e=0,t=0,n=0,r=0;function i(i,a,o,s){e=i,t=o,n=-3*i+3*a-2*o-s,r=2*i-2*a+o+s}return{initCatmullRom:function(e,t,n,r,a){i(t,n,a*(n-e),a*(r-t))},initNonuniformCatmullRom:function(e,t,n,r,a,o,s){let c=(t-e)/a-(n-e)/(a+o)+(n-t)/o,l=(n-t)/o-(r-t)/(o+s)+(r-n)/s;c*=o,l*=o,i(t,n,c,l)},calc:function(i){let a=i*i,o=a*i;return e+t*i+n*a+r*o}}}var Ir=new K,Lr=new K,Rr=new Fr,zr=new Fr,Br=new Fr,Vr=class extends Mr{constructor(e=[],t=!1,n=`centripetal`,r=.5){super(),this.isCatmullRomCurve3=!0,this.type=`CatmullRomCurve3`,this.points=e,this.closed=t,this.curveType=n,this.tension=r}getPoint(e,t=new K){let n=t,r=this.points,i=r.length,a=(i-+!this.closed)*e,o=Math.floor(a),s=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/i)+1)*i:s===0&&o===i-1&&(o=i-2,s=1);let c,l;this.closed||o>0?c=r[(o-1)%i]:(Lr.subVectors(r[0],r[1]).add(r[0]),c=Lr);let u=r[o%i],d=r[(o+1)%i];if(this.closed||o+2<i?l=r[(o+2)%i]:(Ir.subVectors(r[i-1],r[i-2]).add(r[i-1]),l=Ir),this.curveType===`centripetal`||this.curveType===`chordal`){let e=this.curveType===`chordal`?.5:.25,t=c.distanceToSquared(u)**+e,n=u.distanceToSquared(d)**+e,r=d.distanceToSquared(l)**+e;n<1e-4&&(n=1),t<1e-4&&(t=n),r<1e-4&&(r=n),Rr.initNonuniformCatmullRom(c.x,u.x,d.x,l.x,t,n,r),zr.initNonuniformCatmullRom(c.y,u.y,d.y,l.y,t,n,r),Br.initNonuniformCatmullRom(c.z,u.z,d.z,l.z,t,n,r)}else this.curveType===`catmullrom`&&(Rr.initCatmullRom(c.x,u.x,d.x,l.x,this.tension),zr.initCatmullRom(c.y,u.y,d.y,l.y,this.tension),Br.initCatmullRom(c.z,u.z,d.z,l.z,this.tension));return n.set(Rr.calc(s),zr.calc(s),Br.calc(s)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e.closed=this.closed,e.curveType=this.curveType,e.tension=this.tension,e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new K().fromArray(n))}return this.closed=e.closed,this.curveType=e.curveType,this.tension=e.tension,this}};function Hr(e,t,n,r,i){let a=(r-t)*.5,o=(i-n)*.5,s=e*e,c=e*s;return(2*n-2*r+a+o)*c+(-3*n+3*r-2*a-o)*s+a*e+n}function Ur(e,t){let n=1-e;return n*n*t}function Wr(e,t){return 2*(1-e)*e*t}function Gr(e,t){return e*e*t}function Kr(e,t,n,r){return Ur(e,t)+Wr(e,n)+Gr(e,r)}function qr(e,t){let n=1-e;return n*n*n*t}function Jr(e,t){let n=1-e;return 3*n*n*e*t}function Yr(e,t){return 3*(1-e)*e*e*t}function Xr(e,t){return e*e*e*t}function Zr(e,t,n,r,i){return qr(e,t)+Jr(e,n)+Yr(e,r)+Xr(e,i)}var Qr=class extends Mr{constructor(e=new G,t=new G,n=new G,r=new G){super(),this.isCubicBezierCurve=!0,this.type=`CubicBezierCurve`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Zr(e,r.x,i.x,a.x,o.x),Zr(e,r.y,i.y,a.y,o.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},$r=class extends Mr{constructor(e=new K,t=new K,n=new K,r=new K){super(),this.isCubicBezierCurve3=!0,this.type=`CubicBezierCurve3`,this.v0=e,this.v1=t,this.v2=n,this.v3=r}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2,o=this.v3;return n.set(Zr(e,r.x,i.x,a.x,o.x),Zr(e,r.y,i.y,a.y,o.y),Zr(e,r.z,i.z,a.z,o.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this.v3.copy(e.v3),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e.v3=this.v3.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this.v3.fromArray(e.v3),this}},ei=class extends Mr{constructor(e=new G,t=new G){super(),this.isLineCurve=!0,this.type=`LineCurve`,this.v1=e,this.v2=t}getPoint(e,t=new G){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new G){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ti=class extends Mr{constructor(e=new K,t=new K){super(),this.isLineCurve3=!0,this.type=`LineCurve3`,this.v1=e,this.v2=t}getPoint(e,t=new K){let n=t;return e===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(e).add(this.v1)),n}getPointAt(e,t){return this.getPoint(e,t)}getTangent(e,t=new K){return t.subVectors(this.v2,this.v1).normalize()}getTangentAt(e,t){return this.getTangent(e,t)}copy(e){return super.copy(e),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ni=class extends Mr{constructor(e=new G,t=new G,n=new G){super(),this.isQuadraticBezierCurve=!0,this.type=`QuadraticBezierCurve`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new G){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Kr(e,r.x,i.x,a.x),Kr(e,r.y,i.y,a.y)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ri=class extends Mr{constructor(e=new K,t=new K,n=new K){super(),this.isQuadraticBezierCurve3=!0,this.type=`QuadraticBezierCurve3`,this.v0=e,this.v1=t,this.v2=n}getPoint(e,t=new K){let n=t,r=this.v0,i=this.v1,a=this.v2;return n.set(Kr(e,r.x,i.x,a.x),Kr(e,r.y,i.y,a.y),Kr(e,r.z,i.z,a.z)),n}copy(e){return super.copy(e),this.v0.copy(e.v0),this.v1.copy(e.v1),this.v2.copy(e.v2),this}toJSON(){let e=super.toJSON();return e.v0=this.v0.toArray(),e.v1=this.v1.toArray(),e.v2=this.v2.toArray(),e}fromJSON(e){return super.fromJSON(e),this.v0.fromArray(e.v0),this.v1.fromArray(e.v1),this.v2.fromArray(e.v2),this}},ii=Object.freeze({__proto__:null,ArcCurve:Pr,CatmullRomCurve3:Vr,CubicBezierCurve:Qr,CubicBezierCurve3:$r,EllipseCurve:Nr,LineCurve:ei,LineCurve3:ti,QuadraticBezierCurve:ni,QuadraticBezierCurve3:ri,SplineCurve:class extends Mr{constructor(e=[]){super(),this.isSplineCurve=!0,this.type=`SplineCurve`,this.points=e}getPoint(e,t=new G){let n=t,r=this.points,i=(r.length-1)*e,a=Math.floor(i),o=i-a,s=r[a===0?a:a-1],c=r[a],l=r[a>r.length-2?r.length-1:a+1],u=r[a>r.length-3?r.length-1:a+2];return n.set(Hr(o,s.x,c.x,l.x,u.x),Hr(o,s.y,c.y,l.y,u.y)),n}copy(e){super.copy(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(n.clone())}return this}toJSON(){let e=super.toJSON();e.points=[];for(let t=0,n=this.points.length;t<n;t++){let n=this.points[t];e.points.push(n.toArray())}return e}fromJSON(e){super.fromJSON(e),this.points=[];for(let t=0,n=e.points.length;t<n;t++){let n=e.points[t];this.points.push(new G().fromArray(n))}return this}}}),ai=class e extends jn{constructor(e=[new G(0,-.5),new G(.5,0),new G(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=U(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new K,d=new G,f=new K,p=new K,m=new K,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r,o=r+e.length,s=r+e.length+1,c=r+1;i.push(a,o,c),i.push(s,c,o)}this.setIndex(i),this.setAttribute(`position`,new yn(a,3)),this.setAttribute(`uv`,new yn(o,2)),this.setAttribute(`normal`,new yn(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},oi=class e extends jr{constructor(e=1,t=0){super([1,0,0,-1,0,0,0,1,0,0,-1,0,0,0,1,0,0,-1],[0,2,4,0,4,3,0,3,5,0,5,2,1,2,5,1,5,3,1,3,4,1,4,2],e,t),this.type=`OctahedronGeometry`,this.parameters={radius:e,detail:t}}static fromJSON(t){return new e(t.radius,t.detail)}},si=class e extends jn{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new yn(p,3)),this.setAttribute(`normal`,new yn(m,3)),this.setAttribute(`uv`,new yn(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},ci=class e extends jn{constructor(e=.5,t=1,n=32,r=1,i=0,a=Math.PI*2){super(),this.type=`RingGeometry`,this.parameters={innerRadius:e,outerRadius:t,thetaSegments:n,phiSegments:r,thetaStart:i,thetaLength:a},n=Math.max(3,n),r=Math.max(1,r);let o=[],s=[],c=[],l=[],u=e,d=(t-e)/r,f=new K,p=new G;for(let e=0;e<=r;e++){for(let e=0;e<=n;e++){let r=i+e/n*a;f.x=u*Math.cos(r),f.y=u*Math.sin(r),s.push(f.x,f.y,f.z),c.push(0,0,1),p.x=(f.x/t+1)/2,p.y=(f.y/t+1)/2,l.push(p.x,p.y)}u+=d}for(let e=0;e<r;e++){let t=e*(n+1);for(let e=0;e<n;e++){let r=e+t,i=r,a=r+n+1,s=r+n+2,c=r+1;o.push(i,a,c),o.push(a,s,c)}}this.setIndex(o),this.setAttribute(`position`,new yn(s,3)),this.setAttribute(`normal`,new yn(c,3)),this.setAttribute(`uv`,new yn(l,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.innerRadius,t.outerRadius,t.thetaSegments,t.phiSegments,t.thetaStart,t.thetaLength)}},li=class e extends jn{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new K,d=new K,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new yn(p,3)),this.setAttribute(`normal`,new yn(m,3)),this.setAttribute(`uv`,new yn(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}},ui=class e extends jn{constructor(e=1,t=.4,n=12,r=48,i=Math.PI*2,a=0,o=Math.PI*2){super(),this.type=`TorusGeometry`,this.parameters={radius:e,tube:t,radialSegments:n,tubularSegments:r,arc:i,thetaStart:a,thetaLength:o},n=Math.floor(n),r=Math.floor(r);let s=[],c=[],l=[],u=[],d=new K,f=new K,p=new K;for(let s=0;s<=n;s++){let m=a+s/n*o;for(let a=0;a<=r;a++){let o=a/r*i;f.x=(e+t*Math.cos(m))*Math.cos(o),f.y=(e+t*Math.cos(m))*Math.sin(o),f.z=t*Math.sin(m),c.push(f.x,f.y,f.z),d.x=e*Math.cos(o),d.y=e*Math.sin(o),p.subVectors(f,d).normalize(),l.push(p.x,p.y,p.z),u.push(a/r),u.push(s/n)}}for(let e=1;e<=n;e++)for(let t=1;t<=r;t++){let n=(r+1)*e+t-1,i=(r+1)*(e-1)+t-1,a=(r+1)*(e-1)+t,o=(r+1)*e+t;s.push(n,i,o),s.push(i,a,o)}this.setIndex(s),this.setAttribute(`position`,new yn(c,3)),this.setAttribute(`normal`,new yn(l,3)),this.setAttribute(`uv`,new yn(u,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc,t.thetaStart,t.thetaLength)}},di=class e extends jn{constructor(e=new ri(new K(-1,-1,0),new K(-1,1,0),new K(1,1,0)),t=64,n=1,r=8,i=!1){super(),this.type=`TubeGeometry`,this.parameters={path:e,tubularSegments:t,radius:n,radialSegments:r,closed:i};let a=e.computeFrenetFrames(t,i);this.tangents=a.tangents,this.normals=a.normals,this.binormals=a.binormals;let o=new K,s=new K,c=new G,l=new K,u=[],d=[],f=[],p=[];m(),this.setIndex(p),this.setAttribute(`position`,new yn(u,3)),this.setAttribute(`normal`,new yn(d,3)),this.setAttribute(`uv`,new yn(f,2));function m(){for(let e=0;e<t;e++)h(e);h(i===!1?t:0),_(),g()}function h(i){l=e.getPointAt(i/t,l);let c=a.normals[i],f=a.binormals[i];for(let e=0;e<=r;e++){let t=e/r*Math.PI*2,i=Math.sin(t),a=-Math.cos(t);s.x=a*c.x+i*f.x,s.y=a*c.y+i*f.y,s.z=a*c.z+i*f.z,s.normalize(),d.push(s.x,s.y,s.z),o.x=l.x+n*s.x,o.y=l.y+n*s.y,o.z=l.z+n*s.z,u.push(o.x,o.y,o.z)}}function g(){for(let e=1;e<=t;e++)for(let t=1;t<=r;t++){let n=(r+1)*(e-1)+(t-1),i=(r+1)*e+(t-1),a=(r+1)*e+t,o=(r+1)*(e-1)+t;p.push(n,i,o),p.push(i,a,o)}}function _(){for(let e=0;e<=t;e++)for(let n=0;n<=r;n++)c.x=e/t,c.y=n/r,f.push(c.x,c.y)}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}toJSON(){let e=super.toJSON();return e.path=this.parameters.path.toJSON(),e}static fromJSON(t){return new e(new ii[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};function fi(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(mi(i))i.isRenderTargetTexture?(B(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(mi(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function pi(e){let t={};for(let n=0;n<e.length;n++){let r=fi(e[n]);for(let e in r)t[e]=r[e]}return t}function mi(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function hi(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}function gi(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:ze.workingColorSpace}var _i={clone:fi,merge:pi},vi=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,yi=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,bi=class extends Ln{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=vi,this.fragmentShader=yi,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=fi(e.uniforms),this.uniformsGroups=hi(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new Y().setHex(r.value);break;case`v2`:this.uniforms[n].value=new G().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new K().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new Xe().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new q().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new tt().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},xi=class extends bi{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},Si=class extends Ln{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new Y(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Y(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new G(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new dt,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},Ci=class extends Ln{constructor(e){super(),this.isMeshNormalMaterial=!0,this.type=`MeshNormalMaterial`,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new G(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.flatShading=!1,this.setValues(e)}copy(e){return super.copy(e),this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.flatShading=e.flatShading,this}},wi=class extends Ln{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=3200,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},Ti=class extends Ln{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Ei(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Di(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}var Oi=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],i=t[n-1],i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},ki=class extends Oi{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:E,endingEnd:E}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case D:i=e,o=2*t-n;break;case O:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case D:a=e,s=2*n-t;break;case O:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},Ai=class extends Oi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},ji=class extends Oi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},Mi=class extends Oi{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=Fi(n,t,g,y,r);i[p]=Ni(x,o,_,b,m)}return i}};function Ni(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function Pi(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function Fi(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=Ni(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=Pi(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var Ii=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Ei(t,this.TimeBufferType),this.values=Ei(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Ei(e.times,Array),values:Ei(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Di(e.settings)&&(n.settings={inTangents:Ei(e.settings.inTangents,Array),outTangents:Ei(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new ji(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new Ai(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ki(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new Mi(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case S:t=this.InterpolantFactoryMethodDiscrete;break;case C:t=this.InterpolantFactoryMethodLinear;break;case w:t=this.InterpolantFactoryMethodSmooth;break;case T:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return B(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return S;case this.InterpolantFactoryMethodLinear:return C;case this.InterpolantFactoryMethodSmooth:return w;case this.InterpolantFactoryMethodBezier:return T}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Di(this.settings)&&(Li(this.settings.inTangents,e),Li(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Di(this.settings)&&(Ri(this.settings.inTangents,e),Ri(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(V(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(V(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){V(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){V(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&I(r))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){V(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===w,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,Di(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function Li(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function Ri(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}Ii.prototype.ValueTypeName=``,Ii.prototype.TimeBufferType=Float32Array,Ii.prototype.ValueBufferType=Float32Array,Ii.prototype.DefaultInterpolation=C;var zi=class extends Ii{constructor(e,t,n){super(e,t,n)}};zi.prototype.ValueTypeName=`bool`,zi.prototype.ValueBufferType=Array,zi.prototype.DefaultInterpolation=S,zi.prototype.InterpolantFactoryMethodLinear=void 0,zi.prototype.InterpolantFactoryMethodSmooth=void 0;var Bi=class extends Ii{constructor(e,t,n,r){super(e,t,n,r)}};Bi.prototype.ValueTypeName=`color`;var Vi=class extends Ii{constructor(e,t,n,r){super(e,t,n,r)}};Vi.prototype.ValueTypeName=`number`;var Hi=class extends Oi{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)Me.slerpFlat(i,0,a,c-o,a,c,s);return i}},Ui=class extends Ii{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new Hi(this.times,this.values,this.getValueSize(),e)}};Ui.prototype.ValueTypeName=`quaternion`,Ui.prototype.InterpolantFactoryMethodSmooth=void 0;var Wi=class extends Ii{constructor(e,t,n){super(e,t,n)}};Wi.prototype.ValueTypeName=`string`,Wi.prototype.ValueBufferType=Array,Wi.prototype.DefaultInterpolation=S,Wi.prototype.InterpolantFactoryMethodLinear=void 0,Wi.prototype.InterpolantFactoryMethodSmooth=void 0;var Gi=class extends Ii{constructor(e,t,n,r){super(e,t,n,r)}};Gi.prototype.ValueTypeName=`vector`;var Ki=class extends Ot{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new Y(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},qi=class extends Ki{constructor(e,t,n){super(e,n),this.isHemisphereLight=!0,this.type=`HemisphereLight`,this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Y(t)}copy(e,t){return super.copy(e,t),this.groundColor.copy(e.groundColor),this}toJSON(e){let t=super.toJSON(e);return t.object.groundColor=this.groundColor.getHex(),t}},Ji=new tt,Yi=new K,Xi=new K,Zi=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new G(512,512),this.mapType=o,this.map=null,this.mapPass=null,this.matrix=new tt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new sr,this._frameExtents=new G(1,1),this._viewportCount=1,this._viewports=[new Xe(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;Yi.setFromMatrixPosition(e.matrixWorld),t.position.copy(Yi),Xi.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(Xi),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){Ji.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(Ji,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(Ji)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},Qi=new K,$i=new Me,ea=new K,ta=class extends Ot{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new tt,this.projectionMatrix=new tt,this.projectionMatrixInverse=new tt,this.coordinateSystem=F,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(Qi,$i,ea),ea.x===1&&ea.y===1&&ea.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Qi,$i,ea.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){super.updateWorldMatrix(e,t,n),this.matrixWorld.decompose(Qi,$i,ea),ea.x===1&&ea.y===1&&ea.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(Qi,$i,ea.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},na=new K,ra=new G,ia=new G,aa=class extends ta{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=ue*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(le*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return ue*2*Math.atan(Math.tan(le*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){na.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(na.x,na.y).multiplyScalar(-e/na.z),na.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(na.x,na.y).multiplyScalar(-e/na.z)}getViewSize(e,t){return this.getViewBounds(e,ra,ia),t.subVectors(ia,ra)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(le*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},oa=class extends Zi{constructor(){super(new aa(90,1,.5,500)),this.isPointLightShadow=!0}},sa=class extends Ki{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new oa}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},ca=class extends ta{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},la=class extends Zi{constructor(){super(new ca(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},ua=class extends Ki{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(Ot.DEFAULT_UP),this.updateMatrix(),this.target=new Ot,this.shadow=new la}dispose(){super.dispose(),this.shadow.dispose()}copy(e){return super.copy(e),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},da=-90,fa=1,pa=class extends Ot{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new aa(da,fa,e,t);r.layers=this.layers,this.add(r);let i=new aa(da,fa,e,t);i.layers=this.layers,this.add(i);let a=new aa(da,fa,e,t);a.layers=this.layers,this.add(a);let o=new aa(da,fa,e,t);o.layers=this.layers,this.add(o);let s=new aa(da,fa,e,t);s.layers=this.layers,this.add(s);let c=new aa(da,fa,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},ma=class extends aa{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},ha=`\\[\\]\\.:\\/`,ga=RegExp(`[\\[\\]\\.:\\/]`,`g`),_a=`[^\\[\\]\\.:\\/]`,va=`[^`+ha.replace(`\\.`,``)+`]`,ya=`((?:WC+[\\/:])*)`.replace(`WC`,_a),ba=`(WCOD+)?`.replace(`WCOD`,va),xa=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,_a),Sa=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,_a),Ca=RegExp(`^`+ya+ba+xa+Sa+`$`),wa=[`material`,`materials`,`bones`,`map`],Ta=class{constructor(e,t,n){let r=n||Ea.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},Ea=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(ga,``)}static parseTrackName(e){let t=Ca.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);wa.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){B(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){V(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){V(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){V(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){V(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){V(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){V(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){V(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){V(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ea.Composite=Ta,Ea.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},Ea.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},Ea.prototype.GetterByBindingType=[Ea.prototype._getValue_direct,Ea.prototype._getValue_array,Ea.prototype._getValue_arrayElement,Ea.prototype._getValue_toArray],Ea.prototype.SetterByBindingTypeAndVersioning=[[Ea.prototype._setValue_direct,Ea.prototype._setValue_direct_setNeedsUpdate,Ea.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ea.prototype._setValue_array,Ea.prototype._setValue_array_setNeedsUpdate,Ea.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ea.prototype._setValue_arrayElement,Ea.prototype._setValue_arrayElement_setNeedsUpdate,Ea.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ea.prototype._setValue_fromArray,Ea.prototype._setValue_fromArray_setNeedsUpdate,Ea.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};function Da(e,t,n,r){let i=Oa(r);switch(n){case 1021:return e*t;case _:case v:return e*t/i.components*i.byteLength;case y:case b:return e*t*2/i.components*i.byteLength;case 1022:return e*t*3/i.components*i.byteLength;case m:case x:return e*t*4/i.components*i.byteLength;case 33776:case 33777:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 33778:case 33779:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 35841:case 35843:return Math.max(e,16)*Math.max(t,8)/4;case 35840:case 35842:return Math.max(e,8)*Math.max(t,8)/2;case 36196:case 37492:case 37488:case 37489:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case 37496:case 37490:case 37491:case 37808:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case 37809:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case 37810:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case 37811:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case 37812:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case 37813:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case 37814:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case 37815:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case 37816:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case 37817:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case 37818:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case 37819:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case 37820:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case 37821:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case 36492:case 36494:case 36495:return Math.ceil(e/4)*Math.ceil(t/4)*16;case 36283:case 36284:return Math.ceil(e/4)*Math.ceil(t/4)*8;case 36285:case 36286:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}function Oa(e){switch(e){case o:case 1010:return{byteLength:1,components:1};case s:case 1011:case u:return{byteLength:2,components:1};case d:case f:return{byteLength:2,components:4};case c:case 1013:case l:return{byteLength:4,components:1};case 35902:case 35899:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`187`}})),typeof window<`u`&&(window.__THREE__?B(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`187`);function ka(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function Aa(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer();e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback();let s;if(r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=t.isFloat16BufferAttribute?e.HALF_FLOAT:e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let i=n.array,a=n.updateRanges;if(e.bindBuffer(r,t),a.length===0)e.bufferSubData(r,0,i);else{a.sort((e,t)=>e.start-t.start);let t=0;for(let e=1;e<a.length;e++){let n=a[t],r=a[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,a[t]=r)}a.length=t+1;for(let t=0,n=a.length;t<n;t++){let n=a[t];e.bufferSubData(r,n.start*i.BYTES_PER_ELEMENT,i,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)}function a(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))}function o(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}return{get:i,remove:a,update:o}}var ja={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
}`},Q={common:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new q}},envmap:{envMap:{value:null},envMapRotation:{value:new q},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new q}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new q}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new q},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new q},normalScale:{value:new G(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new q},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new q}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new q}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new q}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Y(0xffffff)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0},uvTransform:{value:new q}},sprite:{diffuse:{value:new Y(0xffffff)},opacity:{value:1},center:{value:new G(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new q},alphaMap:{value:null},alphaMapTransform:{value:new q},alphaTest:{value:0}}},Ma={basic:{uniforms:pi([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.fog]),vertexShader:ja.meshbasic_vert,fragmentShader:ja.meshbasic_frag},lambert:{uniforms:pi([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new Y(0)},envMapIntensity:{value:1}}]),vertexShader:ja.meshlambert_vert,fragmentShader:ja.meshlambert_frag},phong:{uniforms:pi([Q.common,Q.specularmap,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,Q.lights,{emissive:{value:new Y(0)},specular:{value:new Y(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:ja.meshphong_vert,fragmentShader:ja.meshphong_frag},standard:{uniforms:pi([Q.common,Q.envmap,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.roughnessmap,Q.metalnessmap,Q.fog,Q.lights,{emissive:{value:new Y(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ja.meshphysical_vert,fragmentShader:ja.meshphysical_frag},toon:{uniforms:pi([Q.common,Q.aomap,Q.lightmap,Q.emissivemap,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.gradientmap,Q.fog,Q.lights,{emissive:{value:new Y(0)}}]),vertexShader:ja.meshtoon_vert,fragmentShader:ja.meshtoon_frag},matcap:{uniforms:pi([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,Q.fog,{matcap:{value:null}}]),vertexShader:ja.meshmatcap_vert,fragmentShader:ja.meshmatcap_frag},points:{uniforms:pi([Q.points,Q.fog]),vertexShader:ja.points_vert,fragmentShader:ja.points_frag},dashed:{uniforms:pi([Q.common,Q.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ja.linedashed_vert,fragmentShader:ja.linedashed_frag},depth:{uniforms:pi([Q.common,Q.displacementmap]),vertexShader:ja.depth_vert,fragmentShader:ja.depth_frag},normal:{uniforms:pi([Q.common,Q.bumpmap,Q.normalmap,Q.displacementmap,{opacity:{value:1}}]),vertexShader:ja.meshnormal_vert,fragmentShader:ja.meshnormal_frag},sprite:{uniforms:pi([Q.sprite,Q.fog]),vertexShader:ja.sprite_vert,fragmentShader:ja.sprite_frag},background:{uniforms:{uvTransform:{value:new q},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ja.background_vert,fragmentShader:ja.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new q}},vertexShader:ja.backgroundCube_vert,fragmentShader:ja.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ja.cube_vert,fragmentShader:ja.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ja.equirect_vert,fragmentShader:ja.equirect_frag},distance:{uniforms:pi([Q.common,Q.displacementmap,{referencePosition:{value:new K},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ja.distance_vert,fragmentShader:ja.distance_frag},shadow:{uniforms:pi([Q.lights,Q.fog,{color:{value:new Y(0)},opacity:{value:1}}]),vertexShader:ja.shadow_vert,fragmentShader:ja.shadow_frag}};Ma.physical={uniforms:pi([Ma.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new q},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new q},clearcoatNormalScale:{value:new G(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new q},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new q},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new q},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new q},sheen:{value:0},sheenColor:{value:new Y(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new q},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new q},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new q},transmissionSamplerSize:{value:new G},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new q},attenuationDistance:{value:0},attenuationColor:{value:new Y(0)},specularColor:{value:new Y(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new q},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new q},anisotropyVector:{value:new G},anisotropyMap:{value:null},anisotropyMapTransform:{value:new q}}]),vertexShader:ja.meshphysical_vert,fragmentShader:ja.meshphysical_frag};var Na={r:0,b:0,g:0},Pa=new tt,Fa=new q;Fa.set(-1,0,0,0,1,0,0,0,1);function Ia(e,t,n,r,i,a){let o=new Y(0),s=i===!0?0:1,c,l,u=null,d=0,f=null;function p(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=e.backgroundBlurriness>0;n=t.get(n,r)}return n}function m(t){let r=!1,i=p(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))}function h(t,n){let i=p(n);i&&i.isCubeTexture?(l===void 0&&(l=new X(new Z(1,1,1),new bi({name:`BackgroundCubeMaterial`,uniforms:fi(Ma.backgroundCube.uniforms),vertexShader:Ma.backgroundCube.vertexShader,fragmentShader:Ma.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(Pa.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Fa),l.material.toneMapped=ze.getTransfer(i.colorSpace)!==M,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new X(new si(2,2),new bi({name:`BackgroundMaterial`,uniforms:fi(Ma.background.uniforms),vertexShader:Ma.background.vertexShader,fragmentShader:Ma.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=ze.getTransfer(i.colorSpace)!==M,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))}function g(t,r){t.getRGB(Na,gi(e)),n.buffers.color.setClear(Na.r,Na.g,Na.b,r,a)}function _(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:m,addToRenderList:h,dispose:_}}function La(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=f(null),a=i,o=!1;function s(n,r,i,s,c){let u=!1,f=d(n,s,i,r);a!==f&&(a=f,l(a.object)),u=p(n,s,i,c),u&&m(n,s,i,c),c!==null&&t.update(c,e.ELEMENT_ARRAY_BUFFER),(u||o)&&(o=!1,b(n,r,i,s),c!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(c).buffer))}function c(){return e.createVertexArray()}function l(t){return e.bindVertexArray(t)}function u(t){return e.deleteVertexArray(t)}function d(e,t,n,i){let a=i.wireframe===!0,o=r[t.id];o===void 0&&(o={},r[t.id]=o);let s=e.isInstancedMesh===!0?e.id:0,l=o[s];l===void 0&&(l={},o[s]=l);let u=l[n.id];u===void 0&&(u={},l[n.id]=u);let d=u[a];return d===void 0&&(d=f(c()),u[a]=d),d}function f(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function p(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function m(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function h(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function g(e){_(e,0)}function _(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function v(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function y(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function b(n,r,i,a){h();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)_(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)g(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)y(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}v()}function x(){T();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e]}}function S(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)u(t[e].object),delete t[e];delete n[e]}}delete r[e.id]}function C(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)u(i[e].object),delete i[e];delete r[e.id]}}}function w(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)u(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}}function T(){E(),o=!0,a!==i&&(a=i,l(a.object))}function E(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:s,reset:T,resetDefaultState:E,dispose:x,releaseStatesOfGeometry:S,releaseStatesOfObject:w,releaseStatesOfProgram:C,initAttributes:h,enableAttribute:g,disableUnusedAttributes:v}}function Ra(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function za(e,t,n,r){let i;function a(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i}function o(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)}function s(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))}function c(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let l=n.precision===void 0?`highp`:n.precision,u=c(l);u!==l&&(B(`WebGLRenderer:`,l,`not supported, using`,u,`instead.`),l=u);let d=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),f=n.logarithmicDepthBuffer===!0&&d===!1;n.reversedDepthBuffer===!0&&d===!1&&B(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&d===!0&&B(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let p=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),m=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),h=e.getParameter(e.MAX_TEXTURE_SIZE),g=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),_=e.getParameter(e.MAX_VERTEX_ATTRIBS),v=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),y=e.getParameter(e.MAX_VARYING_VECTORS),b=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),x=e.getParameter(e.MAX_SAMPLES),S=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:a,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:s,precision:l,logarithmicDepthBuffer:f,reversedDepthBuffer:d,maxTextures:p,maxVertexTextures:m,maxTextureSize:h,maxCubemapSize:g,maxAttributes:_,maxVertexUniforms:v,maxVaryings:y,maxFragmentUniforms:b,maxSamples:x,samples:S}}function Ba(e){let t=this,n=null,r=0,i=!1,a=!1,o=new Fn,s=new q,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,u(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=u(e,t,0)},this.setState=function(t,o,s){let d=t.clippingPlanes,f=t.clipIntersection,p=t.clipShadows,m=e.get(t);if(!i||d===null||d.length===0||a&&!p)a?u(null):l();else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=u(d,o,t,s);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(){c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0}function u(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var Va=class extends Qe{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Cr(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new Z(5,5,5),a=new bi({name:`CubemapFromEquirect`,uniforms:fi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});a.uniforms.tEquirect.value=t;let o=new X(r,a),s=t.minFilter;return t.minFilter===1008&&(t.minFilter=i),new pa(1,10,this).update(e,o),t.minFilter=s,o.geometry.dispose(),o.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},Ha=256,Ua=3,Wa=20,Ga=256,Ka=16,qa=3,Ja=new K,Ya=new Y,Xa=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new pa(1,10,null),this._boxMesh=new X(new Z(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=Ja}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(Ya));let h=new pa(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ro(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=no(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(Ha,Ee(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?Ha:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._textureToCubemap(e),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=Za(e,!1,!1),n=Math.log2(e)-Ua;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=Za(t,!0,e)),this._sourceTarget}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}_textureToCubemap(e){let t;e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=ro()),t=this._cubemapMaterial,t.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=no()),t=this._equirectMaterial),t.uniforms.envMap.value=e,this._renderCube(this._getSourceTarget(),0,t)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=$a(),this._integrationMaterial=eo());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/Ka);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-qa)a.roughness.value=s,this._renderCube(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(Ga*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._renderCube(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=to());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._renderCube(e,0,n),r.envMap.value=e.texture,this._renderCube(i,0,n)}};function Za(e,t,n){return new Va(e,{minFilter:a,generateMipmaps:t,type:u,colorSpace:A,depthBuffer:n})}function Qa(e,t,n){return new bi({name:e,uniforms:t,vertexShader:ja.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function $a(){return Qa(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Ga}u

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
	`)}function eo(){return Qa(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Ka}},`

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
	`)}function to(){return Qa(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Wa}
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
	`)}function no(){return Qa(`PMREMEquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function ro(){return Qa(`PMREMCubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function io(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t=!1){return e==null?null:t?o(e):a(e)}function a(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return s(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new Va(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,l),s(i.texture,n.mapping)}return null}}}return n}function o(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),s=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==s)return r===null&&(r=new Xa(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let s=t.image;return a&&s&&s.height>0||o&&s&&c(s)?(r===null&&(r=new Xa(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,u),i.texture):null}}}return t}function s(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function c(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function l(e){let n=e.target;n.removeEventListener(`dispose`,l);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function u(e){let t=e.target;t.removeEventListener(`dispose`,u);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}function d(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}return{get:i,dispose:d}}function ao(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&re(`WebGLRenderer: `+e+` extension not supported.`),t}}}function oo(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t}function u(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)}function d(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.array.length/3-1:n.array.length,s=new(r.count>=65535?vn:_n)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}function f(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&d(e)}else d(e);return a.get(e)}function p(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}return{get:l,update:u,getWireframeAttribute:f,dispose:p}}function so(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function co(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};function r(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:V(`WebGLInfo: Unknown draw mode:`,r)}}function i(){n.calls=0,n.triangles=0,n.points=0,n.lines=0}return{memory:t,render:n,programs:null,autoReset:!0,reset:i,update:r}}function lo(e,t,n){let r=new WeakMap,i=new Xe;function a(a,o,s){let c=a.morphTargetInfluences,u=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,d=u===void 0?0:u.length,f=r.get(o);if(f===void 0||f.count!==d){f!==void 0&&f.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],u=o.morphAttributes.color||[],p=0;e===!0&&(p=1),n===!0&&(p=2),a===!0&&(p=3);let m=o.attributes.position.count*p,h=1;m>t.maxTextureSize&&(h=Math.ceil(m/t.maxTextureSize),m=t.maxTextureSize);let g=new Float32Array(m*h*4*d),_=new $e(g,m,h,d);_.type=l,_.needsUpdate=!0;let v=p*4;for(let t=0;t<d;t++){let r=s[t],o=c[t],l=u[t],d=m*h*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),g[d+s+0]=i.x,g[d+s+1]=i.y,g[d+s+2]=i.z,g[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),g[d+s+4]=i.x,g[d+s+5]=i.y,g[d+s+6]=i.z,g[d+s+7]=0),a===!0&&(i.fromBufferAttribute(l,t),g[d+s+8]=i.x,g[d+s+9]=i.y,g[d+s+10]=i.z,g[d+s+11]=l.itemSize===4?i.w:1)}}f={count:d,texture:_,size:new G(m,h)},r.set(o,f);function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,f.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,f.size)}return{update:a}}function uo(e,t,n,r,i){let a=new WeakMap;function o(r){let o=i.render.frame,s=r.geometry,l=t.get(r,s);if(a.get(l)!==o&&(t.update(l),a.set(l,o)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,c)===!1&&r.addEventListener(`dispose`,c),a.get(r)!==o&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,o))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==o&&(e.update(),a.set(e,o))}return l}function s(){a=new WeakMap}function c(e){let t=e.target;t.removeEventListener(`dispose`,c),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:o,dispose:s}}var fo={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function po(e,t,n,r,i,a){let o=new Qe(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,d=new jn;d.setAttribute(`position`,new yn([-1,3,0,-1,-1,0,3,-1,0],3)),d.setAttribute(`uv`,new yn([0,2,0,0,2,0],2));let f=new xi({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),m=new X(d,f),h=new ca(-1,1,1,-1,0,1),_=null,v=null,y=!1,b,x=null,S=[],C=!1;this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<S.length;n++){let r=S[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){S=e,C=S.length>0&&S[0].isRenderPass===!0;let t=o.width,n=o.height;S.length>0&&s===null&&(s=new Qe(t,n,{type:u,depthBuffer:!1,stencilBuffer:!1}),c=new Qe(t,n,{type:u,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&S.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new Tr(t,n),a===!0&&(l.format=g,l.type=p)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<S.length;e++){let i=S[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(y||e.toneMapping===0&&S.length===0)return!1;if(x=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return C===!1&&e.setRenderTarget(o),b=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return C},this.end=function(e,t){e.toneMapping=b,y=!0;let n=o,r=s;for(let i=0;i<S.length;i++){let a=S[i];a.enabled!==!1&&(a.render(e,r,n,t),a.needsSwap!==!1&&(n=r,r=r===s?c:s))}if(_!==e.outputColorSpace||v!==e.toneMapping){_=e.outputColorSpace,v=e.toneMapping,f.defines={},ze.getTransfer(_)===`srgb`&&(f.defines.SRGB_TRANSFER=``);let t=fo[v];t&&(f.defines[t]=``),f.needsUpdate=!0}f.uniforms.tDiffuse.value=n.texture,e.setRenderTarget(x),e.render(m,h),x=null,y=!1},this.isCompositing=function(){return y},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),d.dispose(),f.dispose()}}var mo=new Ye,ho=new Tr(1,1),go=new Er(1),_o=new $e,vo=new et,yo=new Cr,bo=[],xo=[],So=new Float32Array(16),Co=new Float32Array(9),wo=new Float32Array(4);function To(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=bo[i];if(a===void 0&&(a=new Float32Array(i),bo[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function Eo(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function Do(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function Oo(e,t){let n=xo[t];n===void 0&&(n=new Int32Array(t),xo[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function ko(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function Ao(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Eo(n,t))return;e.uniform2fv(this.addr,t),Do(n,t)}}function jo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(Eo(n,t))return;e.uniform3fv(this.addr,t),Do(n,t)}}function Mo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Eo(n,t))return;e.uniform4fv(this.addr,t),Do(n,t)}}function No(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Eo(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),Do(n,t)}else{if(Eo(n,r))return;wo.set(r),e.uniformMatrix2fv(this.addr,!1,wo),Do(n,r)}}function Po(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Eo(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),Do(n,t)}else{if(Eo(n,r))return;Co.set(r),e.uniformMatrix3fv(this.addr,!1,Co),Do(n,r)}}function Fo(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(Eo(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),Do(n,t)}else{if(Eo(n,r))return;So.set(r),e.uniformMatrix4fv(this.addr,!1,So),Do(n,r)}}function Io(e,t){let n=this.cache;n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function Lo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Eo(n,t))return;e.uniform2iv(this.addr,t),Do(n,t)}}function Ro(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Eo(n,t))return;e.uniform3iv(this.addr,t),Do(n,t)}}function zo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Eo(n,t))return;e.uniform4iv(this.addr,t),Do(n,t)}}function Bo(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function Vo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(Eo(n,t))return;e.uniform2uiv(this.addr,t),Do(n,t)}}function Ho(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(Eo(n,t))return;e.uniform3uiv(this.addr,t),Do(n,t)}}function Uo(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(Eo(n,t))return;e.uniform4uiv(this.addr,t),Do(n,t)}}function Wo(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function Go(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_2D_SHADOW?Wo(ho):mo,n.setTexture2D(t||a,i)}function Ko(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||vo,i)}function qo(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i);let a;a=this.type===e.SAMPLER_CUBE_SHADOW?Wo(go):yo,n.setTextureCube(t||a,i)}function Jo(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||_o,i)}function Yo(e){switch(e){case 5126:return ko;case 35664:return Ao;case 35665:return jo;case 35666:return Mo;case 35674:return No;case 35675:return Po;case 35676:return Fo;case 5124:case 35670:return Io;case 35667:case 35671:return Lo;case 35668:case 35672:return Ro;case 35669:case 35673:return zo;case 5125:return Bo;case 36294:return Vo;case 36295:return Ho;case 36296:return Uo;case 35678:case 36198:case 36298:case 36306:case 35682:return Go;case 35679:case 36299:case 36307:return Ko;case 35680:case 36300:case 36308:case 36293:return qo;case 36289:case 36303:case 36311:case 36292:return Jo}}function Xo(e,t){e.uniform1fv(this.addr,t)}function Zo(e,t){let n=To(t,this.size,2);e.uniform2fv(this.addr,n)}function Qo(e,t){let n=To(t,this.size,3);e.uniform3fv(this.addr,n)}function $o(e,t){let n=To(t,this.size,4);e.uniform4fv(this.addr,n)}function es(e,t){let n=To(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ts(e,t){let n=To(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function ns(e,t){let n=To(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function rs(e,t){e.uniform1iv(this.addr,t)}function is(e,t){e.uniform2iv(this.addr,t)}function as(e,t){e.uniform3iv(this.addr,t)}function os(e,t){e.uniform4iv(this.addr,t)}function ss(e,t){e.uniform1uiv(this.addr,t)}function cs(e,t){e.uniform2uiv(this.addr,t)}function ls(e,t){e.uniform3uiv(this.addr,t)}function us(e,t){e.uniform4uiv(this.addr,t)}function ds(e,t,n){let r=this.cache,i=t.length,a=Oo(n,i);Eo(r,a)||(e.uniform1iv(this.addr,a),Do(r,a));let o;o=this.type===e.SAMPLER_2D_SHADOW?Wo(ho):mo;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function fs(e,t,n){let r=this.cache,i=t.length,a=Oo(n,i);Eo(r,a)||(e.uniform1iv(this.addr,a),Do(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||vo,a[e])}function ps(e,t,n){let r=this.cache,i=t.length,a=Oo(n,i);Eo(r,a)||(e.uniform1iv(this.addr,a),Do(r,a));let o;o=this.type===e.SAMPLER_CUBE_SHADOW?Wo(go):yo;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function ms(e,t,n){let r=this.cache,i=t.length,a=Oo(n,i);Eo(r,a)||(e.uniform1iv(this.addr,a),Do(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||_o,a[e])}function hs(e){switch(e){case 5126:return Xo;case 35664:return Zo;case 35665:return Qo;case 35666:return $o;case 35674:return es;case 35675:return ts;case 35676:return ns;case 5124:case 35670:return rs;case 35667:case 35671:return is;case 35668:case 35672:return as;case 35669:case 35673:return os;case 5125:return ss;case 36294:return cs;case 36295:return ls;case 36296:return us;case 35678:case 36198:case 36298:case 36306:case 35682:return ds;case 35679:case 36299:case 36307:return fs;case 35680:case 36300:case 36308:case 36293:return ps;case 36289:case 36303:case 36311:case 36292:return ms}}var gs=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=Yo(t.type)}},_s=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=hs(t.type)}},vs=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},ys=/(\w+)(\])?(\[|\.)?/g;function bs(e,t){e.seq.push(t),e.map[t.id]=t}function xs(e,t,n){let r=e.name,i=r.length;for(ys.lastIndex=0;;){let a=ys.exec(r),o=ys.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){bs(n,l===void 0?new gs(s,e,t):new _s(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new vs(s),bs(n,e)),n=e}}}var Ss=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);xs(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function Cs(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var ws=37297,Ts=0;function Es(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var Ds=new q;function Os(e){ze._getMatrix(Ds,ze.workingColorSpace,e);let t=`mat3( ${Ds.elements.map(e=>e.toFixed(4))} )`;switch(ze.getTransfer(e)){case j:return[t,`LinearTransferOETF`];case M:return[t,`sRGBTransferOETF`];default:return B(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function ks(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+Es(e.getShaderSource(t),r)}return i}function As(e,t){let n=Os(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}var js={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`};function Ms(e,t){let n=js[t];return n===void 0?(B(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 `+e+`( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 `+e+`( vec3 color ) { return `+n+`ToneMapping( color ); }`}var Ns=new K;function Ps(){return ze.getLuminanceCoefficients(Ns),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${Ns.x.toFixed(4)}, ${Ns.y.toFixed(4)}, ${Ns.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)}function Fs(e){return[e.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,e.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(Rs).join(`
`)}function Is(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function Ls(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function Rs(e){return e!==``}function zs(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Bs(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Vs=/^[ \t]*#include +<([\w\d./]+)>/gm;function Hs(e){return e.replace(Vs,Us)}function Us(e,t){let n=ja[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return Hs(n)}var Ws=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Gs(e){return e.replace(Ws,Ks)}function Ks(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function qs(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var Js={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`};function Ys(e){return Js[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}var Xs={302:`ENVMAP_MODE_REFRACTION`};function Zs(e){return e.envMap===!1?`ENVMAP_MODE_REFLECTION`:Xs[e.envMapMode]||`ENVMAP_MODE_REFLECTION`}var Qs={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function $s(e){return e.envMap===!1?`ENVMAP_BLENDING_NONE`:Qs[e.combine]||`ENVMAP_BLENDING_NONE`}function ec(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=Ys(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=Zs(n),d=$s(n),f=Fs(n),p=Is(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?(h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Rs).join(`
`),h.length>0&&(h+=`
`),g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(Rs).join(`
`),g.length>0&&(g+=`
`)):(h=[qs(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(Rs).join(`
`),g=[qs(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.numLightProbes>0?`#define USE_LIGHT_PROBES`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:ja.tonemapping_pars_fragment,n.toneMapping===0?``:Ms(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,ja.colorspace_pars_fragment,As(`linearToOutputTexel`,n.outputColorSpace),Ps(),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(Rs).join(`
`)),o=Hs(o),o=zs(o,n),o=Bs(o,n),s=Hs(s),s=zs(s,n),s=Bs(s,n),o=Gs(o),s=Gs(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=Cs(i,i.VERTEX_SHADER,v),x=Cs(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=ks(i,b,`vertex`),n=ks(i,x,`fragment`);V(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):B(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new Ss(i,m),w=Ls(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,ws)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=Ts++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var tc=0,nc=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new rc(e),t.set(e,n)),n}},rc=class{constructor(e){this.id=tc++,this.code=e,this.usedTimes=0}};function ic(e){return e===1030||e===37490||e===36285}function ac(e,t,n,r,i,a){let o=new ft,s=new nc,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}function m(i,o,l,u,m,h){let g=u.fog,_=m.geometry,v=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,b=t.get(i.envMap||v,y),x=f[i.type],S=r.precision;i.precision!==null&&(S=r.getMaxPrecision(i.precision),S!==i.precision&&B(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,S,`instead.`));let C=_.morphAttributes.position||_.morphAttributes.normal||_.morphAttributes.color,w=C===void 0?0:C.length,T=0;_.morphAttributes.position!==void 0&&(T=1),_.morphAttributes.normal!==void 0&&(T=2),_.morphAttributes.color!==void 0&&(T=3);let E,D,O,k;if(x){let e=Ma[x];E=e.vertexShader,D=e.fragmentShader}else{E=i.vertexShader,D=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),j=e.state.buffers.depth.getReversed(),M=m.isInstancedMesh===!0,N=m.isBatchedMesh===!0,P=!!i.map,F=!!i.matcap,ee=!!b,I=ee&&b.isPMREMTexture===!0,L=!!i.aoMap,te=!!i.lightMap,ne=!!i.bumpMap&&i.wireframe===!1,R=!!i.normalMap,z=!!i.displacementMap,V=!!i.emissiveMap,re=!!i.metalnessMap,ie=!!i.roughnessMap,ae=i.anisotropy>0,oe=i.clearcoat>0,se=i.diffuseRoughness>0,ce=i.dispersion>0,le=i.retroreflectivity>0,ue=i.iridescence>0,H=i.sheen>0,U=i.transmission>0,de=ae&&!!i.anisotropyMap,W=oe&&!!i.clearcoatMap,fe=oe&&!!i.clearcoatNormalMap,pe=oe&&!!i.clearcoatRoughnessMap,me=se&&!!i.diffuseRoughnessMap,he=ue&&!!i.iridescenceMap,ge=ue&&!!i.iridescenceThicknessMap,_e=H&&!!i.sheenColorMap,ve=H&&!!i.sheenRoughnessMap,ye=!!i.specularMap,be=!!i.specularColorMap,xe=!!i.specularIntensityMap,Se=U&&!!i.transmissionMap,Ce=U&&!!i.thicknessMap,we=!!i.gradientMap,Te=!!i.alphaMap,Ee=i.alphaTest>0,De=!!i.alphaHash,Oe=!!i.extensions,ke=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(ke=e.toneMapping);let Ae=I?b.isCompressedCubeTexture?b.image[0].mipmaps:b.mipmaps:null,je={shaderID:x,shaderType:i.type,shaderName:i.name,vertexShader:E,fragmentShader:D,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:S,batching:N,batchingColor:N&&m._colorsTexture!==null,instancing:M,instancingColor:M&&m.instanceColor!==null,instancingMorph:M&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:ze.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:P,matcap:F,envMap:ee,envMapMode:ee&&b.mapping,envMapPMREM:I,envMapMaxLod:I?Ae.length-1:null,envMapSize:I?Ae[0].width:null,aoMap:L,lightMap:te,bumpMap:ne,normalMap:R,displacementMap:z,emissiveMap:V,normalMapObjectSpace:R&&i.normalMapType===1,normalMapTangentSpace:R&&i.normalMapType===0,packedNormalMap:R&&i.normalMapType===0&&ic(i.normalMap.format),metalnessMap:re,roughnessMap:ie,anisotropy:ae,anisotropyMap:de,clearcoat:oe,clearcoatMap:W,clearcoatNormalMap:fe,clearcoatRoughnessMap:pe,diffuseRoughness:se,diffuseRoughnessMap:me,dispersion:ce,retroreflection:le,iridescence:ue,iridescenceMap:he,iridescenceThicknessMap:ge,sheen:H,sheenColorMap:_e,sheenRoughnessMap:ve,specularMap:ye,specularColorMap:be,specularIntensityMap:xe,transmission:U,transmissionMap:Se,thicknessMap:Ce,gradientMap:we,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:Te,alphaTest:Ee,alphaHash:De,combine:i.combine,mapUv:P&&p(i.map.channel),aoMapUv:L&&p(i.aoMap.channel),lightMapUv:te&&p(i.lightMap.channel),bumpMapUv:ne&&p(i.bumpMap.channel),normalMapUv:R&&p(i.normalMap.channel),displacementMapUv:z&&p(i.displacementMap.channel),emissiveMapUv:V&&p(i.emissiveMap.channel),metalnessMapUv:re&&p(i.metalnessMap.channel),roughnessMapUv:ie&&p(i.roughnessMap.channel),anisotropyMapUv:de&&p(i.anisotropyMap.channel),clearcoatMapUv:W&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:fe&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:pe&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:me&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:he&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:ge&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:_e&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:ve&&p(i.sheenRoughnessMap.channel),specularMapUv:ye&&p(i.specularMap.channel),specularColorMapUv:be&&p(i.specularColorMap.channel),specularIntensityMapUv:xe&&p(i.specularIntensityMap.channel),transmissionMapUv:Se&&p(i.transmissionMap.channel),thicknessMapUv:Ce&&p(i.thicknessMap.channel),alphaMapUv:Te&&p(i.alphaMap.channel),vertexTangents:!!_.attributes.tangent&&(R||ae),vertexNormals:!!_.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!_.attributes.color&&_.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!_.attributes.uv&&(P||Te),fog:!!g,useFog:i.fog===!0,fogExp2:!!g&&g.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||_.attributes.normal===void 0&&R===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:j,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:_.attributes.position!==void 0,morphTargets:_.morphAttributes.position!==void 0,morphNormals:_.morphAttributes.normal!==void 0,morphColors:_.morphAttributes.color!==void 0,morphTargetsCount:w,morphTextureStride:T,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbes:o.numLightProbes,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ke,decodeVideoTexture:P&&i.map.isVideoTexture===!0&&ze.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:V&&i.emissiveMap.isVideoTexture===!0&&ze.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:Oe&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(Oe&&i.extensions.multiDraw===!0||N)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return je.vertexUv1s=c.has(1),je.vertexUv2s=c.has(2),je.vertexUv3s=c.has(3),c.clear(),je}function h(t){let n=[];if(t.shaderID?n.push(t.shaderID):(n.push(t.customVertexShaderID),n.push(t.customFragmentShaderID)),t.defines!==void 0)for(let e in t.defines)n.push(e),n.push(t.defines[e]);return t.isRawShaderMaterial===!1&&(g(n,t),_(n,t),n.push(e.outputColorSpace)),n.push(t.customProgramCacheKey),n.join()}function g(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbes),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function _(e,t){o.disableAll(),t.instancing&&o.enable(0),t.instancingColor&&o.enable(1),t.instancingMorph&&o.enable(2),t.matcap&&o.enable(3),t.envMap&&o.enable(4),t.normalMapObjectSpace&&o.enable(5),t.normalMapTangentSpace&&o.enable(6),t.clearcoat&&o.enable(7),t.iridescence&&o.enable(8),t.alphaTest&&o.enable(9),t.vertexColors&&o.enable(10),t.vertexAlphas&&o.enable(11),t.vertexUv1s&&o.enable(12),t.vertexUv2s&&o.enable(13),t.vertexUv3s&&o.enable(14),t.vertexTangents&&o.enable(15),t.anisotropy&&o.enable(16),t.alphaHash&&o.enable(17),t.batching&&o.enable(18),t.dispersion&&o.enable(19),t.retroreflection&&o.enable(24),t.diffuseRoughness&&o.enable(25),t.batchingColor&&o.enable(20),t.gradientMap&&o.enable(21),t.packedNormalMap&&o.enable(22),t.vertexNormals&&o.enable(23),e.push(o.mask),o.disableAll(),t.fog&&o.enable(0),t.useFog&&o.enable(1),t.flatShading&&o.enable(2),t.logarithmicDepthBuffer&&o.enable(3),t.reversedDepthBuffer&&o.enable(4),t.skinning&&o.enable(5),t.morphTargets&&o.enable(6),t.morphNormals&&o.enable(7),t.morphColors&&o.enable(8),t.premultipliedAlpha&&o.enable(9),t.shadowMapEnabled&&o.enable(10),t.doubleSided&&o.enable(11),t.flipSided&&o.enable(12),t.useDepthPacking&&o.enable(13),t.dithering&&o.enable(14),t.transmission&&o.enable(15),t.sheen&&o.enable(16),t.opaque&&o.enable(17),t.pointsUvs&&o.enable(18),t.decodeVideoTexture&&o.enable(19),t.decodeVideoTextureEmissive&&o.enable(20),t.alphaToCoverage&&o.enable(21),t.numLightProbeGrids>0&&o.enable(22),t.hasPositionAttribute&&o.enable(23),e.push(o.mask)}function v(e){let t=f[e.type],n;if(t){let e=Ma[t];n=_i.clone(e.uniforms)}else n=e.uniforms;return n}function y(t,n){let r=u.get(n);return r===void 0?(r=new ec(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r}function b(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}}function x(e){s.remove(e)}function S(){s.dispose()}return{getParameters:m,getProgramCacheKey:h,getUniforms:v,acquireProgram:y,releaseProgram:b,releaseShaderCache:x,programs:l,dispose:S}}function oc(){let e=new WeakMap;function t(t){return e.has(t)}function n(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n}function r(t){e.delete(t)}function i(t,n,r){e.get(t)[n]=r}function a(){e=new WeakMap}return{has:t,get:n,remove:r,update:i,dispose:a}}function sc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function cc(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function lc(){let e=[],t=0,n=[],r=[],i=[];function a(){t=0,n.length=0,r.length=0,i.length=0}function o(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function s(n,r,i,a,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:o(n),groupOrder:a,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=o(n),l.groupOrder=a,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}function c(e,t,a,o,c,l,u){u.reversedDepth===!0&&(c=-c);let d=s(e,t,a,o,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)}function l(e,t,a,o,c,l){let u=s(e,t,a,o,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)}function u(e,t){n.length>1&&n.sort(e||sc),r.length>1&&r.sort(t||cc),i.length>1&&i.sort(t||cc)}function d(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}}return{opaque:n,transmissive:r,transparent:i,init:a,push:c,unshift:l,finish:d,sort:u}}function uc(){let e=new WeakMap;function t(t,n){let r=e.get(t),i;return r===void 0?(i=new lc,e.set(t,[i])):n>=r.length?(i=new lc,r.push(i)):i=r[n],i}function n(){e=new WeakMap}return{get:t,dispose:n}}function dc(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new K,color:new Y};break;case`SpotLight`:n={position:new K,direction:new K,color:new Y,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new K,color:new Y,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new K,skyColor:new Y,groundColor:new Y};break;case`RectAreaLight`:n={color:new Y,position:new K,halfWidth:new K,halfHeight:new K}}return e[t.id]=n,n}}}function fc(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new G,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var pc=0;function mc(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function hc(e){let t=new dc,n=fc(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let e=0;e<9;e++)r.probe.push(new K);let i=new K,a=new tt,o=new tt;function s(i){let a=0,o=0,s=0;for(let e=0;e<9;e++)r.probe[e].set(0,0,0);let c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0,x=0;i.sort(mc);for(let e=0,S=i.length;e<S;e++){let S=i[e],C=S.color,w=S.intensity,T=S.distance,E=null;if(S.shadow&&S.shadow.map&&(E=S.shadow.map.texture.format===1030?S.shadow.map.texture:S.shadow.map.depthTexture||S.shadow.map.texture),S.isAmbientLight)a+=C.r*w,o+=C.g*w,s+=C.b*w;else if(S.isLightProbe){for(let e=0;e<9;e++)r.probe[e].addScaledVector(S.sh.coefficients[e],w);x++}else if(S.isSunLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=E;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(S.isDirectionalLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=E,r.directionalShadowMatrix[d]=S.shadow.matrix,g++}r.directional[d]=e,d++}else if(S.isSpotLight){let e=t.get(S);e.position.setFromMatrixPosition(S.matrixWorld),e.color.copy(C).multiplyScalar(w),e.distance=T,e.coneCos=Math.cos(S.angle),e.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),e.decay=S.decay,r.spot[p]=e;let i=S.shadow;if(S.map&&(r.spotLightMap[y]=S.map,y++,i.updateMatrices(S),S.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,S.castShadow){let e=n.get(S);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=E,v++}p++}else if(S.isRectAreaLight){let e=t.get(S);e.color.copy(C).multiplyScalar(w),e.halfWidth.set(S.width*.5,0,0),e.halfHeight.set(0,S.height*.5,0),r.rectArea[m]=e,m++}else if(S.isPointLight){let e=t.get(S);if(e.color.copy(S.color).multiplyScalar(S.intensity),e.distance=S.distance,e.decay=S.decay,S.castShadow){let e=S.shadow,t=n.get(S);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=E,r.pointShadowMatrix[f]=S.shadow.matrix,_++}r.point[f]=e,f++}else if(S.isHemisphereLight){let e=t.get(S);e.skyColor.copy(S.color).multiplyScalar(w),e.groundColor.copy(S.groundColor).multiplyScalar(w),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Q.LTC_FLOAT_1,r.rectAreaLTC2=Q.LTC_FLOAT_2):(r.rectAreaLTC1=Q.LTC_HALF_1,r.rectAreaLTC2=Q.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let S=r.hash;(S.sunLength!==c||S.directionalLength!==d||S.pointLength!==f||S.spotLength!==p||S.rectAreaLength!==m||S.hemiLength!==h||S.numSunShadows!==l||S.numDirectionalShadows!==g||S.numPointShadows!==_||S.numSpotShadows!==v||S.numSpotMaps!==y||S.numLightProbes!==x)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,r.numLightProbes=x,S.sunLength=c,S.directionalLength=d,S.pointLength=f,S.spotLength=p,S.rectAreaLength=m,S.hemiLength=h,S.numSunShadows=l,S.numDirectionalShadows=g,S.numPointShadows=_,S.numSpotShadows=v,S.numSpotMaps=y,S.numLightProbes=x,r.version=pc++)}function c(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}}return{setup:s,setupView:c,state:r}}function gc(e){let t=new hc(e),n=[],r=[],i=[];function a(e){u.camera=e,n.length=0,r.length=0,i.length=0}function o(e){e.isLightProbeGrid?i.push(e):n.push(e)}function s(e){r.push(e)}function c(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)}function l(e){t.setupView(n,e)}let u={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:a,state:u,setupLights:c,setupLightsView:l,pushLight:o,pushShadow:s}}function _c(e){let t=new WeakMap;function n(n,r=0){let i=t.get(n),a;return i===void 0?(a=new gc(e),t.set(n,[a])):r>=i.length?(a=new gc(e),i.push(a)):a=i[r],a}function r(){t=new WeakMap}return{get:n,dispose:r}}var vc=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,yc=`uniform sampler2D shadow_pass;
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
}`,bc=[new K(1,0,0),new K(-1,0,0),new K(0,1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1)],xc=[new K(0,-1,0),new K(0,-1,0),new K(0,0,1),new K(0,0,-1),new K(0,-1,0),new K(0,-1,0)],Sc=new tt,Cc=new K,wc=new K;function Tc(e,t,n){let a=new sr,o=new G,s=new G,d=new Xe,f=new wi,p=new Ti,m={},g=n.maxTextureSize,_={0:1,1:0,2:2},v=new bi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new G},radius:{value:4}},vertexShader:vc,fragmentShader:yc}),b=v.clone();b.defines.HORIZONTAL_PASS=1;let x=new jn;x.setAttribute(`position`,new gn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let S=new X(x,v),C=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let w=this.type;this.render=function(t,n,f){if(C.enabled===!1||C.autoUpdate===!1&&C.needsUpdate===!1||t.length===0)return;this.type===2&&(B(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let p=e.getRenderTarget(),m=e.getActiveCubeFace(),_=e.getActiveMipmapLevel(),v=e.state;v.setBlending(0),v.buffers.depth.getReversed()===!0?v.buffers.color.setClear(0,0,0,0):v.buffers.color.setClear(1,1,1,1),v.buffers.depth.setTest(!0),v.setScissorTest(!1);let b=w!==this.type;b&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let p=0,m=t.length;p<m;p++){let m=t[p],_=m.shadow;if(_===void 0){B(`WebGLShadowMap:`,m,`has no shadow.`);continue}if(_.autoUpdate===!1&&_.needsUpdate===!1)continue;o.copy(_.mapSize);let x=_.getFrameExtents();o.multiply(x),s.copy(_.mapSize),(o.x>g||o.y>g)&&(o.x>g&&(s.x=Math.floor(g/x.x),o.x=s.x*x.x,_.mapSize.x=s.x),o.y>g&&(s.y=Math.floor(g/x.y),o.y=s.y*x.y,_.mapSize.y=s.y));let S=e.state.buffers.depth.getReversed();if(_.camera._reversedDepth=S,_.map===null||b===!0){if(_.map!==null&&(_.map.depthTexture!==null&&(_.map.depthTexture.dispose(),_.map.depthTexture=null),_.map.dispose()),this.type===3){if(m.isPointLight){B(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}_.map=new Qe(o.x,o.y,{format:y,type:u,minFilter:i,magFilter:i,generateMipmaps:!1}),_.map.texture.name=m.name+`.shadowMap`,_.map.depthTexture=new Tr(o.x,o.y,l),_.map.depthTexture.name=m.name+`.shadowMapDepth`,_.map.depthTexture.format=h,_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=r,_.map.depthTexture.magFilter=r}else m.isPointLight?(_.map=new Va(o.x),_.map.depthTexture=new Er(o.x,c)):(_.map=new Qe(o.x,o.y),_.map.depthTexture=new Tr(o.x,o.y,c)),_.map.depthTexture.name=m.name+`.shadowMap`,_.map.depthTexture.format=h,this.type===1?(_.map.depthTexture.compareFunction=S?518:515,_.map.depthTexture.minFilter=i,_.map.depthTexture.magFilter=i):(_.map.depthTexture.compareFunction=null,_.map.depthTexture.minFilter=r,_.map.depthTexture.magFilter=r);_.camera.updateProjectionMatrix()}_.map.isWebGLCubeRenderTarget!==!0&&(_.map.width!==o.x||_.map.height!==o.y)&&_.map.setSize(o.x,o.y);let C=_.map.isWebGLCubeRenderTarget?6:_.getViewportCount();m.isPointLight!==!0&&_.updateMatrices(m,f);let w=_.camera.layers.mask&0xfffffffe?_.camera.layers:f.layers;for(let t=0;t<C;t++){let r=_.getCamera(t);if(m.isPointLight){let e=_.camera,n=_.matrix,r=m.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),Cc.setFromMatrixPosition(m.matrixWorld),e.position.copy(Cc),wc.copy(e.position),wc.add(bc[t]),e.up.copy(xc[t]),e.lookAt(wc),e.updateMatrixWorld(),n.makeTranslation(-Cc.x,-Cc.y,-Cc.z),Sc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),_._frustum.setFromProjectionMatrix(Sc,e.coordinateSystem,e.reversedDepth)}if(_.map.isWebGLCubeRenderTarget)e.setRenderTarget(_.map,t),e.clear();else{t===0&&(e.setRenderTarget(_.map),e.clear());let n=_.getViewport(t);d.set(s.x*n.x,s.y*n.y,s.x*n.z,s.y*n.w),v.viewport(d)}a=_.getFrustum(t),D(n,f,r,m,w,this.type)}_.isPointLightShadow!==!0&&this.type===3&&T(_,f),_.needsUpdate=!1}w=this.type,C.needsUpdate=!1,e.setRenderTarget(p,m,_)};function T(n,r){let i=t.update(S);v.defines.VSM_SAMPLES!==n.blurSamples&&(v.defines.VSM_SAMPLES=n.blurSamples,b.defines.VSM_SAMPLES=n.blurSamples,v.needsUpdate=!0,b.needsUpdate=!0),n.mapPass===null?n.mapPass=new Qe(o.x,o.y,{format:y,type:u}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),v.uniforms.shadow_pass.value=n.map.depthTexture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,v,S,null),b.uniforms.shadow_pass.value=n.mapPass.texture,b.uniforms.resolution.value.set(n.map.width,n.map.height),b.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,b,S,null)}function E(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?p:f,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=m[e];r===void 0&&(r={},m[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,O)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?_[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function D(n,r,i,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(a))){n.modelViewMatrix.multiplyMatrices(i.matrixWorldInverse,n.matrixWorld);let a=t.update(n),s=n.material;if(Array.isArray(s)){let t=a.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=E(n,d,o,c);n.onBeforeShadow(e,n,r,i,a,t,u),e.renderBufferDirect(i,null,a,t,n,u),n.onAfterShadow(e,n,r,i,a,t,u)}}}else if(s.visible){let t=E(n,s,o,c);n.onBeforeShadow(e,n,r,i,a,t,null),e.renderBufferDirect(i,null,a,t,n,null),n.onAfterShadow(e,n,r,i,a,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)D(l[e],r,i,o,s,c)}function O(e){e.target.removeEventListener(`dispose`,O);for(let t in m){let n=m[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function Ec(e,t){function n(){let t=!1,n=new Xe,r=null,i=new Xe(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}}function r(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?re(e.DEPTH_TEST):ie(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=ae[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}}function i(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?re(e.STENCIL_TEST):ie(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}}let a=new n,o=new r,s=new i,c={},l=new WeakMap,u={},d={},f={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Y(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,M=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),N=!1,P=0,F=e.getParameter(e.VERSION);F.indexOf(`WebGL`)===-1?F.indexOf(`OpenGL ES`)!==-1&&(P=parseFloat(/^OpenGL ES (\d)/.exec(F)[1]),N=P>=2):(P=parseFloat(/^WebGL (\d)/.exec(F)[1]),N=P>=1);let ee=null,I={},L=e.getParameter(e.SCISSOR_BOX),te=e.getParameter(e.VIEWPORT),ne=new Xe().fromArray(L),R=new Xe().fromArray(te);function z(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let B={};B[e.TEXTURE_2D]=z(e.TEXTURE_2D,e.TEXTURE_2D,1),B[e.TEXTURE_CUBE_MAP]=z(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),B[e.TEXTURE_2D_ARRAY]=z(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),B[e.TEXTURE_3D]=z(e.TEXTURE_3D,e.TEXTURE_3D,1,1),a.setClear(0,0,0,1),o.setClear(1),s.setClear(0),re(e.DEPTH_TEST),o.setFunc(3),de(!1),W(1),re(e.CULL_FACE),H(0);function re(t){u[t]!==!0&&(e.enable(t),u[t]=!0)}function ie(t){u[t]!==!1&&(e.disable(t),u[t]=!1)}function oe(t,n){return f[t]!==n&&(e.bindFramebuffer(t,n),f[t]=n,t===e.DRAW_FRAMEBUFFER&&(f[e.FRAMEBUFFER]=n),t===e.FRAMEBUFFER&&(f[e.DRAW_FRAMEBUFFER]=n),!0)}function se(t,n){let r=m,i=!1;if(t){r=p.get(n),r===void 0&&(r=[],p.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)}function ce(t){return h!==t&&(e.useProgram(t),h=t,!0)}let le={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};le[103]=e.MIN,le[104]=e.MAX;let ue={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function H(t,n,r,i,a,o,s,c,l,u){if(t===0)g===!0&&(ie(e.BLEND),g=!1);else if(g===!1&&(re(e.BLEND),g=!0),t!==5){if(t!==_||u!==E){if((v!==100||x!==100)&&(e.blendEquation(e.FUNC_ADD),v=100,x=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:V(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:V(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:V(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:V(`WebGLState: Invalid blending: `,t)}y=null,b=null,S=null,C=null,w.set(0,0,0),T=0,_=t,E=u}}else a||=n,o||=r,s||=i,(n!==v||a!==x)&&(e.blendEquationSeparate(le[n],le[a]),v=n,x=a),(r!==y||i!==b||o!==S||s!==C)&&(e.blendFuncSeparate(ue[r],ue[i],ue[o],ue[s]),y=r,b=i,S=o,C=s),(c.equals(w)===!1||l!==T)&&(e.blendColor(c.r,c.g,c.b,l),w.copy(c),T=l),_=t,E=!1}function U(t,n){t.side===2?ie(e.CULL_FACE):re(e.CULL_FACE);let r=t.side===1;n&&(r=!r),de(r),t.blending===1&&t.transparent===!1?H(0):H(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),o.setFunc(t.depthFunc),o.setTest(t.depthTest),o.setMask(t.depthWrite),a.setMask(t.colorWrite);let i=t.stencilWrite;s.setTest(i),i&&(s.setMask(t.stencilWriteMask),s.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),s.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),pe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?re(e.SAMPLE_ALPHA_TO_COVERAGE):ie(e.SAMPLE_ALPHA_TO_COVERAGE)}function de(t){D!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),D=t)}function W(t){t===0?ie(e.CULL_FACE):(re(e.CULL_FACE),t!==O&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),O=t}function fe(t){t!==k&&(N&&e.lineWidth(t),k=t)}function pe(t,n,r){t?(re(e.POLYGON_OFFSET_FILL),(A!==n||j!==r)&&(A=n,j=r,o.getReversed()&&(n=-n,r=-r),e.polygonOffset(n,r))):ie(e.POLYGON_OFFSET_FILL)}function me(t){t?re(e.SCISSOR_TEST):ie(e.SCISSOR_TEST)}function he(t){t===void 0&&(t=e.TEXTURE0+M-1),ee!==t&&(e.activeTexture(t),ee=t)}function ge(t,n,r){r===void 0&&(r=ee===null?e.TEXTURE0+M-1:ee);let i=I[r];i===void 0&&(i={type:void 0,texture:void 0},I[r]=i),(i.type!==t||i.texture!==n)&&(ee!==r&&(e.activeTexture(r),ee=r),e.bindTexture(t,n||B[t]),i.type=t,i.texture=n)}function _e(){let t=I[ee];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)}function ve(){try{e.compressedTexImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function ye(){try{e.compressedTexImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function be(){try{e.texSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function xe(){try{e.texSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Se(){try{e.compressedTexSubImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ce(){try{e.compressedTexSubImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function we(){try{e.texStorage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Te(){try{e.texStorage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Ee(){try{e.texImage2D(...arguments)}catch(e){V(`WebGLState:`,e)}}function De(){try{e.texImage3D(...arguments)}catch(e){V(`WebGLState:`,e)}}function Oe(t){return d[t]===void 0?e.getParameter(t):d[t]}function ke(t,n){d[t]!==n&&(e.pixelStorei(t,n),d[t]=n)}function Ae(t){ne.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),ne.copy(t))}function je(t){R.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),R.copy(t))}function G(t,n){let r=l.get(n);r===void 0&&(r=new WeakMap,l.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))}function Me(t,n,r){let i=l.get(n).get(t);c[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),c[i]=r)}function K(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),o.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),u={},d={},ee=null,I={},f={},c={},p=new WeakMap,m=[],h=null,g=!1,_=null,v=null,y=null,b=null,x=null,S=null,C=null,w=new Y(0,0,0),T=0,E=!1,D=null,O=null,k=null,A=null,j=null,ne.set(0,0,e.canvas.width,e.canvas.height),R.set(0,0,e.canvas.width,e.canvas.height),a.reset(),o.reset(),s.reset()}return{buffers:{color:a,depth:o,stencil:s},enable:re,disable:ie,bindFramebuffer:oe,drawBuffers:se,useProgram:ce,setBlending:H,setMaterial:U,setFlipSided:de,setCullFace:W,setLineWidth:fe,setPolygonOffset:pe,setScissorTest:me,activeTexture:he,bindTexture:ge,unbindTexture:_e,compressedTexImage2D:ve,compressedTexImage3D:ye,texImage2D:Ee,texImage3D:De,pixelStorei:ke,getParameter:Oe,updateUBOMapping:G,uniformBlockBinding:Me,texStorage2D:we,texStorage3D:Te,texSubImage2D:be,texSubImage3D:xe,compressedTexSubImage2D:Se,compressedTexSubImage3D:Ce,scissor:Ae,viewport:je,reset:K}}function Dc(o,s,c,l,u,d,f){let p=s.has(`WEBGL_multisampled_render_to_texture`)?s.get(`WEBGL_multisampled_render_to_texture`):null,m=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),h=new G,_=new WeakMap,v=new Set,y,b=new WeakMap,x=new Set,S=new FinalizationRegistry(e=>x.delete(e)),C=!1;try{C=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function w(e,t){return C?new OffscreenCanvas(e,t):L(`canvas`)}function T(e,t,n){let r=1,i=Se(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);y===void 0&&(y=w(n,a));let o=t?w(n,a):y;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),B(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&B(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function E(e){return e.generateMipmaps}function D(e){o.generateMipmap(e)}function O(e){return e.isWebGLCubeRenderTarget?o.TEXTURE_CUBE_MAP:e.isWebGL3DRenderTarget?o.TEXTURE_3D:e.isWebGLArrayRenderTarget||e.isCompressedArrayTexture?o.TEXTURE_2D_ARRAY:o.TEXTURE_2D}function k(e,t,n,r,i,a=!1){if(e!==null){if(o[e]!==void 0)return o[e];B(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+e+`'`)}let c;r&&(c=s.get(`EXT_texture_norm16`),c||B(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=t;if(t===o.RED&&(n===o.FLOAT&&(l=o.R32F),n===o.HALF_FLOAT&&(l=o.R16F),n===o.UNSIGNED_BYTE&&(l=o.R8),n===o.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),n===o.SHORT&&c&&(l=c.R16_SNORM_EXT)),t===o.RED_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.R8UI),n===o.UNSIGNED_SHORT&&(l=o.R16UI),n===o.UNSIGNED_INT&&(l=o.R32UI),n===o.BYTE&&(l=o.R8I),n===o.SHORT&&(l=o.R16I),n===o.INT&&(l=o.R32I)),t===o.RG&&(n===o.FLOAT&&(l=o.RG32F),n===o.HALF_FLOAT&&(l=o.RG16F),n===o.UNSIGNED_BYTE&&(l=o.RG8),n===o.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),n===o.SHORT&&c&&(l=c.RG16_SNORM_EXT)),t===o.RG_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RG8UI),n===o.UNSIGNED_SHORT&&(l=o.RG16UI),n===o.UNSIGNED_INT&&(l=o.RG32UI),n===o.BYTE&&(l=o.RG8I),n===o.SHORT&&(l=o.RG16I),n===o.INT&&(l=o.RG32I)),t===o.RGB_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RGB8UI),n===o.UNSIGNED_SHORT&&(l=o.RGB16UI),n===o.UNSIGNED_INT&&(l=o.RGB32UI),n===o.BYTE&&(l=o.RGB8I),n===o.SHORT&&(l=o.RGB16I),n===o.INT&&(l=o.RGB32I)),t===o.RGBA_INTEGER&&(n===o.UNSIGNED_BYTE&&(l=o.RGBA8UI),n===o.UNSIGNED_SHORT&&(l=o.RGBA16UI),n===o.UNSIGNED_INT&&(l=o.RGBA32UI),n===o.BYTE&&(l=o.RGBA8I),n===o.SHORT&&(l=o.RGBA16I),n===o.INT&&(l=o.RGBA32I)),t===o.RGB&&(n===o.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),n===o.SHORT&&c&&(l=c.RGB16_SNORM_EXT),n===o.UNSIGNED_INT_5_9_9_9_REV&&(l=o.RGB9_E5),n===o.UNSIGNED_INT_10F_11F_11F_REV&&(l=o.R11F_G11F_B10F)),t===o.RGBA){let e=a?j:ze.getTransfer(i);n===o.FLOAT&&(l=o.RGBA32F),n===o.HALF_FLOAT&&(l=o.RGBA16F),n===o.UNSIGNED_BYTE&&(l=e===`srgb`?o.SRGB8_ALPHA8:o.RGBA8),n===o.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),n===o.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),n===o.UNSIGNED_SHORT_4_4_4_4&&(l=o.RGBA4),n===o.UNSIGNED_SHORT_5_5_5_1&&(l=o.RGB5_A1)}return(l===o.R16F||l===o.R32F||l===o.RG16F||l===o.RG32F||l===o.RGBA16F||l===o.RGBA32F)&&s.get(`EXT_color_buffer_float`),l}function A(e,t){let n;return e?t===null||t===1014||t===1020?n=o.DEPTH24_STENCIL8:t===1015?n=o.DEPTH32F_STENCIL8:t===1012&&(n=o.DEPTH24_STENCIL8,B(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):t===null||t===1014||t===1020?n=o.DEPTH_COMPONENT24:t===1015?n=o.DEPTH_COMPONENT32F:t===1012&&(n=o.DEPTH_COMPONENT16),n}function M(e,t){return E(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function N(e){let t=new WeakRef(e);l.get(e).__ref=t,x.add(t),S.register(e,t,t)}function P(e){let t=l.get(e).__ref;t!==void 0&&(x.delete(t),S.unregister(t))}function F(e){I(e.target)}function ee(e){te(e.target)}function I(e){e.removeEventListener(`dispose`,F),P(e),ne(e),e.isVideoTexture&&_.delete(e),e.isHTMLTexture&&v.delete(e)}function te(e){e.removeEventListener(`dispose`,ee),P(e),z(e)}function ne(e){let t=l.get(e);if(t.__webglInit===void 0)return;let n=e.source,r=b.get(n);if(r){let i=r[t.__cacheKey];i.usedTimes--,i.usedTimes===0&&R(e),Object.keys(r).length===0&&b.delete(n)}l.remove(e)}function R(e){let t=l.get(e);o.deleteTexture(t.__webglTexture);let n=e.source,r=b.get(n);delete r[t.__cacheKey],f.memory.textures--}function z(e){let t=l.get(e);t.__depthDisposeCallback&&t.__depthDisposeCallback();let n=e.depthTexture;if(n&&n.renderTarget===e&&I(n),e.isWebGLCubeRenderTarget)for(let e=0;e<6;e++){if(Array.isArray(t.__webglFramebuffer[e]))for(let n=0;n<t.__webglFramebuffer[e].length;n++)o.deleteFramebuffer(t.__webglFramebuffer[e][n]);else o.deleteFramebuffer(t.__webglFramebuffer[e]);t.__webglDepthbuffer&&o.deleteRenderbuffer(t.__webglDepthbuffer[e])}else{if(Array.isArray(t.__webglFramebuffer))for(let e=0;e<t.__webglFramebuffer.length;e++)o.deleteFramebuffer(t.__webglFramebuffer[e]);else o.deleteFramebuffer(t.__webglFramebuffer);if(t.__webglDepthbuffer&&o.deleteRenderbuffer(t.__webglDepthbuffer),t.__webglMultisampledFramebuffer&&o.deleteFramebuffer(t.__webglMultisampledFramebuffer),t.__webglColorRenderbuffer)for(let e=0;e<t.__webglColorRenderbuffer.length;e++)t.__webglColorRenderbuffer[e]&&o.deleteRenderbuffer(t.__webglColorRenderbuffer[e]);t.__webglDepthRenderbuffer&&o.deleteRenderbuffer(t.__webglDepthRenderbuffer)}let r=e.textures;for(let e=0,t=r.length;e<t;e++){let t=l.get(r[e]);t.__webglTexture&&(o.deleteTexture(t.__webglTexture),f.memory.textures--),l.remove(r[e])}l.remove(e)}let re=0;function ie(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ae(e,t){let n=l.get(e);if(e.isVideoTexture&&be(e),e.isRenderTargetTexture===!1&&e.isExternalTexture!==!0&&e.version>0&&n.__version!==e.version){let r=e.image;if(r===null)B(`WebGLRenderer: Texture marked for update but no image data found.`);else if(r.complete===!1)B(`WebGLRenderer: Texture marked for update but image is incomplete`);else{W(n,e,t);return}}else e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null);c.bindTexture(o.TEXTURE_2D,n.__webglTexture,o.TEXTURE0+t)}function oe(e,t){let n=l.get(e);e.version>0&&n.__version!==e.version?fe(n,e,t):c.bindTexture(o.TEXTURE_CUBE_MAP,n.__webglTexture,o.TEXTURE0+t)}let se={[e]:o.REPEAT,[t]:o.CLAMP_TO_EDGE,[n]:o.MIRRORED_REPEAT},ce={[r]:o.NEAREST,1004:o.NEAREST_MIPMAP_NEAREST,1005:o.NEAREST_MIPMAP_LINEAR,[i]:o.LINEAR,1007:o.LINEAR_MIPMAP_NEAREST,[a]:o.LINEAR_MIPMAP_LINEAR},le={512:o.NEVER,519:o.ALWAYS,513:o.LESS,515:o.LEQUAL,514:o.EQUAL,518:o.GEQUAL,516:o.GREATER,517:o.NOTEQUAL};function ue(e,t){if(t.type===1015&&s.has(`OES_texture_float_linear`)===!1&&(t.magFilter===1006||t.magFilter===1007||t.magFilter===1005||t.magFilter===1008||t.minFilter===1006||t.minFilter===1007||t.minFilter===1005||t.minFilter===1008)&&B(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device.`),o.texParameteri(e,o.TEXTURE_WRAP_S,se[t.wrapS]),o.texParameteri(e,o.TEXTURE_WRAP_T,se[t.wrapT]),(e===o.TEXTURE_3D||e===o.TEXTURE_2D_ARRAY)&&o.texParameteri(e,o.TEXTURE_WRAP_R,se[t.wrapR]),o.texParameteri(e,o.TEXTURE_MAG_FILTER,ce[t.magFilter]),o.texParameteri(e,o.TEXTURE_MIN_FILTER,ce[t.minFilter]),t.compareFunction&&(o.texParameteri(e,o.TEXTURE_COMPARE_MODE,o.COMPARE_REF_TO_TEXTURE),o.texParameteri(e,o.TEXTURE_COMPARE_FUNC,le[t.compareFunction])),s.has(`EXT_texture_filter_anisotropic`)===!0){if(t.magFilter===1003||t.minFilter!==1005&&t.minFilter!==1008||t.type===1015&&s.has(`OES_texture_float_linear`)===!1)return;if(t.anisotropy>1||l.get(t).__currentAnisotropy){let n=s.get(`EXT_texture_filter_anisotropic`);o.texParameterf(e,n.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(t.anisotropy,u.getMaxAnisotropy())),l.get(t).__currentAnisotropy=t.anisotropy}}}function H(e,t){let n=!1;e.__webglInit===void 0&&(e.__webglInit=!0,t.addEventListener(`dispose`,F),N(t));let r=t.source,i=b.get(r);i===void 0&&(i={},b.set(r,i));let a=ie(t);if(a!==e.__cacheKey){i[a]===void 0&&(i[a]={texture:o.createTexture(),usedTimes:0},f.memory.textures++,n=!0),i[a].usedTimes++;let r=i[e.__cacheKey];r!==void 0&&(i[e.__cacheKey].usedTimes--,r.usedTimes===0&&R(t)),e.__cacheKey=a,e.__webglTexture=i[a].texture}return n}function U(e,t,n){return Math.floor(Math.floor(e/n)/t)}function de(e,t,n,r){let i=e.updateRanges;if(i.length===0)c.texSubImage2D(o.TEXTURE_2D,0,0,0,t.width,t.height,n,r,t.data);else{i.sort((e,t)=>e.start-t.start);let a=0;for(let e=1;e<i.length;e++){let n=i[a],r=i[e],o=n.start+n.count,s=U(r.start,t.width,4),c=U(n.start,t.width,4);r.start<=o+1&&s===c&&U(r.start+r.count-1,t.width,4)===s?n.count=Math.max(n.count,r.start+r.count-n.start):(++a,i[a]=r)}i.length=a+1;let s=c.getParameter(o.UNPACK_ROW_LENGTH),l=c.getParameter(o.UNPACK_SKIP_PIXELS),u=c.getParameter(o.UNPACK_SKIP_ROWS);c.pixelStorei(o.UNPACK_ROW_LENGTH,t.width);for(let e=0,a=i.length;e<a;e++){let a=i[e],s=Math.floor(a.start/4),l=Math.ceil(a.count/4),u=s%t.width,d=Math.floor(s/t.width),f=l;c.pixelStorei(o.UNPACK_SKIP_PIXELS,u),c.pixelStorei(o.UNPACK_SKIP_ROWS,d),c.texSubImage2D(o.TEXTURE_2D,0,u,d,f,1,n,r,t.data)}e.clearUpdateRanges(),c.pixelStorei(o.UNPACK_ROW_LENGTH,s),c.pixelStorei(o.UNPACK_SKIP_PIXELS,l),c.pixelStorei(o.UNPACK_SKIP_ROWS,u)}}function W(e,t,n){let r=o.TEXTURE_2D;(t.isDataArrayTexture||t.isCompressedArrayTexture)&&(r=o.TEXTURE_2D_ARRAY),t.isData3DTexture&&(r=o.TEXTURE_3D);let i=H(e,t),a=t.source;c.bindTexture(r,e.__webglTexture,o.TEXTURE0+n);let s=l.get(a);if(a.version!==s.__version||i===!0){if(c.activeTexture(o.TEXTURE0+n),!(typeof ImageBitmap<`u`&&t.image instanceof ImageBitmap)){let e=ze.getPrimaries(ze.workingColorSpace),n=t.colorSpace===``?null:ze.getPrimaries(t.colorSpace),r=t.colorSpace===``||e===n?o.NONE:o.BROWSER_DEFAULT_WEBGL;c.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,t.flipY),c.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),c.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,r)}c.pixelStorei(o.UNPACK_ALIGNMENT,t.unpackAlignment);let e=T(t.image,!1,u.maxTextureSize);e=xe(t,e);let l=d.convert(t.format,t.colorSpace),f=d.convert(t.type),p=k(t.internalFormat,l,f,t.normalized,t.colorSpace,t.isVideoTexture);ue(r,t);let m,h=t.mipmaps,_=t.isVideoTexture!==!0,y=s.__version===void 0||i===!0,b=a.dataReady,x=M(t,e);if(t.isDepthTexture)p=A(t.format===g,t.type),y&&(_?c.texStorage2D(o.TEXTURE_2D,1,p,e.width,e.height):c.texImage2D(o.TEXTURE_2D,0,p,e.width,e.height,0,l,f,null));else if(t.isDataTexture){if(h.length>0){_&&y&&c.texStorage2D(o.TEXTURE_2D,x,p,h[0].width,h[0].height);for(let e=0,t=h.length;e<t;e++)m=h[e],_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,f,m.data):c.texImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,l,f,m.data);t.generateMipmaps=!1}else _?(y&&c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height),b&&de(t,e,l,f)):c.texImage2D(o.TEXTURE_2D,0,p,e.width,e.height,0,l,f,e.data)}else if(t.isCompressedTexture){if(t.isCompressedArrayTexture){_&&y&&c.texStorage3D(o.TEXTURE_2D_ARRAY,x,p,h[0].width,h[0].height,e.depth);for(let n=0,r=h.length;n<r;n++)if(m=h[n],t.format!==1023){if(l!==null){if(_){if(b){if(t.layerUpdates.size>0){let e=Da(m.width,m.height,t.format,t.type);for(let r of t.layerUpdates){let t=m.data.subarray(r*e/m.data.BYTES_PER_ELEMENT,(r+1)*e/m.data.BYTES_PER_ELEMENT);c.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,r,m.width,m.height,1,l,t)}}else c.compressedTexSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,0,m.width,m.height,e.depth,l,m.data)}}else c.compressedTexImage3D(o.TEXTURE_2D_ARRAY,n,p,m.width,m.height,e.depth,0,m.data,0,0)}else B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else _?b&&c.texSubImage3D(o.TEXTURE_2D_ARRAY,n,0,0,0,m.width,m.height,e.depth,l,f,m.data):c.texImage3D(o.TEXTURE_2D_ARRAY,n,p,m.width,m.height,e.depth,0,l,f,m.data);t.layerUpdates.size>0&&t.clearLayerUpdates()}else{_&&y&&c.texStorage2D(o.TEXTURE_2D,x,p,h[0].width,h[0].height);for(let e=0,n=h.length;e<n;e++)m=h[e],t.format===1023?_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,f,m.data):c.texImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,l,f,m.data):l===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):_?b&&c.compressedTexSubImage2D(o.TEXTURE_2D,e,0,0,m.width,m.height,l,m.data):c.compressedTexImage2D(o.TEXTURE_2D,e,p,m.width,m.height,0,m.data)}}else if(t.isDataArrayTexture){if(_){if(y&&c.texStorage3D(o.TEXTURE_2D_ARRAY,x,p,e.width,e.height,e.depth),b){if(t.layerUpdates.size>0){let n=Da(e.width,e.height,t.format,t.type);for(let r of t.layerUpdates){let t=e.data.subarray(r*n/e.data.BYTES_PER_ELEMENT,(r+1)*n/e.data.BYTES_PER_ELEMENT);c.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,r,e.width,e.height,1,l,f,t)}t.clearLayerUpdates()}else c.texSubImage3D(o.TEXTURE_2D_ARRAY,0,0,0,0,e.width,e.height,e.depth,l,f,e.data)}}else c.texImage3D(o.TEXTURE_2D_ARRAY,0,p,e.width,e.height,e.depth,0,l,f,e.data)}else if(t.isData3DTexture)_?(y&&c.texStorage3D(o.TEXTURE_3D,x,p,e.width,e.height,e.depth),b&&c.texSubImage3D(o.TEXTURE_3D,0,0,0,0,e.width,e.height,e.depth,l,f,e.data)):c.texImage3D(o.TEXTURE_3D,0,p,e.width,e.height,e.depth,0,l,f,e.data);else if(t.isFramebufferTexture){if(y){if(_)c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height);else{let t=e.width,n=e.height;for(let e=0;e<x;e++)c.texImage2D(o.TEXTURE_2D,e,p,t,n,0,l,f,null),t>>=1,n>>=1}}}else if(t.isHTMLTexture){if(`texElementImage2D`in o){let n=o.canvas;if(n.hasAttribute(`layoutsubtree`)||n.setAttribute(`layoutsubtree`,`true`),e.parentNode!==n){n.appendChild(e),v.add(t),n.onpaint=e=>{let t=e.changedElements;for(let e of v)t.includes(e.image)&&(e.needsUpdate=!0)},n.requestPaint();return}if(o.texElementImage2D.length===3)o.texElementImage2D(o.TEXTURE_2D,o.RGBA8,e);else{let t=o.RGBA,n=o.RGBA,r=o.UNSIGNED_BYTE;o.texElementImage2D(o.TEXTURE_2D,0,t,n,r,e)}o.texParameteri(o.TEXTURE_2D,o.TEXTURE_MIN_FILTER,o.LINEAR),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_S,o.CLAMP_TO_EDGE),o.texParameteri(o.TEXTURE_2D,o.TEXTURE_WRAP_T,o.CLAMP_TO_EDGE)}}else if(h.length>0){if(_&&y){let e=Se(h[0]);c.texStorage2D(o.TEXTURE_2D,x,p,e.width,e.height)}for(let e=0,t=h.length;e<t;e++)m=h[e],_?b&&c.texSubImage2D(o.TEXTURE_2D,e,0,0,l,f,m):c.texImage2D(o.TEXTURE_2D,e,p,l,f,m);t.generateMipmaps=!1}else if(_){if(y){let t=Se(e);c.texStorage2D(o.TEXTURE_2D,x,p,t.width,t.height)}b&&c.texSubImage2D(o.TEXTURE_2D,0,0,0,l,f,e)}else c.texImage2D(o.TEXTURE_2D,0,p,l,f,e);E(t)&&t.mipmapsAutoUpdate===!0&&D(r),s.__version=a.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function fe(e,t,n){if(t.image.length!==6)return;let r=H(e,t),i=t.source;c.bindTexture(o.TEXTURE_CUBE_MAP,e.__webglTexture,o.TEXTURE0+n);let a=l.get(i);if(i.version!==a.__version||r===!0){c.activeTexture(o.TEXTURE0+n);let e=ze.getPrimaries(ze.workingColorSpace),s=t.colorSpace===``?null:ze.getPrimaries(t.colorSpace),l=t.colorSpace===``||e===s?o.NONE:o.BROWSER_DEFAULT_WEBGL;c.pixelStorei(o.UNPACK_FLIP_Y_WEBGL,t.flipY),c.pixelStorei(o.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),c.pixelStorei(o.UNPACK_ALIGNMENT,t.unpackAlignment),c.pixelStorei(o.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let f=t.isCompressedTexture||t.image[0].isCompressedTexture,p=t.image[0]&&t.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=T(t.image[e],!0,u.maxCubemapSize):m[e]=p?t.image[e].image:t.image[e],m[e]=xe(t,m[e]);let h=m[0],_=d.convert(t.format,t.colorSpace),v=d.convert(t.type),y=k(t.internalFormat,_,v,t.normalized,t.colorSpace),b=t.isVideoTexture!==!0,x=a.__version===void 0||r===!0,S=i.dataReady,C=M(t,h);ue(o.TEXTURE_CUBE_MAP,t);let w;if(t.isDepthTexture){if(y=A(t.format===g,t.type),x){if(b)c.texStorage2D(o.TEXTURE_CUBE_MAP,1,y,h.width,h.height);else for(let e=0;e<6;e++)c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,h.width,h.height,0,_,v,null)}}else if(f){b&&x&&c.texStorage2D(o.TEXTURE_CUBE_MAP,C,y,h.width,h.height);for(let e=0;e<6;e++){w=m[e].mipmaps;for(let n=0;n<w.length;n++){let r=w[n];t.format===1023?b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,_,v,r.data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,y,r.width,r.height,0,_,v,r.data):_===null?B(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):b?S&&c.compressedTexSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,0,0,r.width,r.height,_,r.data):c.compressedTexImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,n,y,r.width,r.height,0,r.data)}}}else{if(w=t.mipmaps,b&&x){w.length>0&&C++;let e=Se(m[0]);c.texStorage2D(o.TEXTURE_CUBE_MAP,C,y,e.width,e.height)}for(let e=0;e<6;e++)if(p){b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,m[e].width,m[e].height,_,v,m[e].data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,m[e].width,m[e].height,0,_,v,m[e].data);for(let t=0;t<w.length;t++){let n=w[t].image[e].image;b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,n.width,n.height,_,v,n.data):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,y,n.width,n.height,0,_,v,n.data)}}else{b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,0,0,_,v,m[e]):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,0,y,_,v,m[e]);for(let t=0;t<w.length;t++){let n=w[t];b?S&&c.texSubImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,0,0,_,v,n.image[e]):c.texImage2D(o.TEXTURE_CUBE_MAP_POSITIVE_X+e,t+1,y,_,v,n.image[e])}}}E(t)&&t.mipmapsAutoUpdate===!0&&D(o.TEXTURE_CUBE_MAP),a.__version=i.version,t.onUpdate&&t.onUpdate(t)}e.__version=t.version}function pe(e,t,n,r,i,a){let s=d.convert(n.format,n.colorSpace),u=d.convert(n.type),f=k(n.internalFormat,s,u,n.normalized,n.colorSpace),m=l.get(t),h=l.get(n);if(h.__renderTarget=t,!m.__hasExternalTextures){let e=Math.max(1,t.width>>a),n=Math.max(1,t.height>>a);i===o.TEXTURE_3D||i===o.TEXTURE_2D_ARRAY?c.texImage3D(i,a,f,e,n,t.depth,0,s,u,null):c.texImage2D(i,a,f,e,n,0,s,u,null)}c.bindFramebuffer(o.FRAMEBUFFER,e),ye(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,r,i,h.__webglTexture,0,ve(t)):(i===o.TEXTURE_2D||i>=o.TEXTURE_CUBE_MAP_POSITIVE_X&&i<=o.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&o.framebufferTexture2D(o.FRAMEBUFFER,r,i,h.__webglTexture,a),c.bindFramebuffer(o.FRAMEBUFFER,null)}function me(e,t,n){if(o.bindRenderbuffer(o.RENDERBUFFER,e),t.depthBuffer){let r=t.depthTexture,i=r&&r.isDepthTexture?r.type:null,a=A(t.stencilBuffer,i),s=t.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;ye(t)?p.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,ve(t),a,t.width,t.height):n?o.renderbufferStorageMultisample(o.RENDERBUFFER,ve(t),a,t.width,t.height):o.renderbufferStorage(o.RENDERBUFFER,a,t.width,t.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,s,o.RENDERBUFFER,e)}else{let e=t.textures;for(let r=0;r<e.length;r++){let i=e[r],a=d.convert(i.format,i.colorSpace),s=d.convert(i.type),c=k(i.internalFormat,a,s,i.normalized,i.colorSpace);ye(t)?p.renderbufferStorageMultisampleEXT(o.RENDERBUFFER,ve(t),c,t.width,t.height):n?o.renderbufferStorageMultisample(o.RENDERBUFFER,ve(t),c,t.width,t.height):o.renderbufferStorage(o.RENDERBUFFER,c,t.width,t.height)}}o.bindRenderbuffer(o.RENDERBUFFER,null)}function he(e,t,n){let r=t.isWebGLCubeRenderTarget===!0;if(c.bindFramebuffer(o.FRAMEBUFFER,e),!(t.depthTexture&&t.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let i=l.get(t.depthTexture);i.__renderTarget=t;let a=r?t.depthTexture.image[0]:t.depthTexture.image;i.__webglTexture&&a.width===t.width&&a.height===t.height||(a.width=t.width,a.height=t.height,t.depthTexture.needsUpdate=!0),r?oe(t.depthTexture,0):ae(t.depthTexture,0);let s=i.__webglTexture,u=ve(t),d=r?o.TEXTURE_CUBE_MAP_POSITIVE_X+n:o.TEXTURE_2D,f=t.depthTexture.format===1027?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;if(t.depthTexture.format===1026)ye(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,f,d,s,0,u):o.framebufferTexture2D(o.FRAMEBUFFER,f,d,s,0);else if(t.depthTexture.format===1027)ye(t)?p.framebufferTexture2DMultisampleEXT(o.FRAMEBUFFER,f,d,s,0,u):o.framebufferTexture2D(o.FRAMEBUFFER,f,d,s,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ge(e){let t=l.get(e),n=e.isWebGLCubeRenderTarget===!0;if(t.__boundDepthTexture!==e.depthTexture){let n=e.depthTexture;if(t.__depthDisposeCallback&&t.__depthDisposeCallback(),n){let e=()=>{delete t.__boundDepthTexture,delete t.__depthDisposeCallback,n.removeEventListener(`dispose`,e)};n.addEventListener(`dispose`,e),t.__depthDisposeCallback=e}t.__boundDepthTexture=n}if(e.depthTexture&&!t.__autoAllocateDepthBuffer){if(n)for(let n=0;n<6;n++)he(t.__webglFramebuffer[n],e,n);else e.texture.mipmaps.length>0?he(t.__webglFramebuffer[0],e,0):he(t.__webglFramebuffer,e,0)}else if(n){t.__webglDepthbuffer=[];for(let n=0;n<6;n++)if(c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer[n]),t.__webglDepthbuffer[n]===void 0)t.__webglDepthbuffer[n]=o.createRenderbuffer(),me(t.__webglDepthbuffer[n],e,!1);else{let r=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,i=t.__webglDepthbuffer[n];o.bindRenderbuffer(o.RENDERBUFFER,i),o.framebufferRenderbuffer(o.FRAMEBUFFER,r,o.RENDERBUFFER,i)}}else if(e.texture.mipmaps.length>0?c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer[0]):c.bindFramebuffer(o.FRAMEBUFFER,t.__webglFramebuffer),t.__webglDepthbuffer===void 0)t.__webglDepthbuffer=o.createRenderbuffer(),me(t.__webglDepthbuffer,e,!1);else{let n=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,r=t.__webglDepthbuffer;o.bindRenderbuffer(o.RENDERBUFFER,r),o.framebufferRenderbuffer(o.FRAMEBUFFER,n,o.RENDERBUFFER,r)}c.bindFramebuffer(o.FRAMEBUFFER,null)}let _e=[];function ve(e){return Math.min(u.maxSamples,e.samples)}function ye(e){let t=l.get(e);return e.samples>0&&s.has(`WEBGL_multisampled_render_to_texture`)===!0&&t.__useRenderToTexture!==!1}function be(e){let t=f.render.frame;_.get(e)!==t&&(_.set(e,t),e.update())}function xe(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(ze.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&B(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):V(`WebGLTextures: Unsupported texture color space:`,n)),t}function Se(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(h.width=e.naturalWidth||e.width,h.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(h.width=e.displayWidth,h.height=e.displayHeight):(h.width=e.width,h.height=e.height),h}this.allocateTextureUnit=function(){let e=re;return e>=u.maxTextures&&B(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+u.maxTextures),re+=1,e},this.resetTextureUnits=function(){re=0},this.getTextureUnits=function(){return re},this.setTextureUnits=function(e){re=e},this.setTexture2D=ae,this.setTexture2DArray=function(e,t){let n=l.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?W(n,e,t):(e.isExternalTexture&&(n.__webglTexture=e.sourceTexture?e.sourceTexture:null),c.bindTexture(o.TEXTURE_2D_ARRAY,n.__webglTexture,o.TEXTURE0+t))},this.setTexture3D=function(e,t){let n=l.get(e);e.isRenderTargetTexture===!1&&e.version>0&&n.__version!==e.version?W(n,e,t):c.bindTexture(o.TEXTURE_3D,n.__webglTexture,o.TEXTURE0+t)},this.setTextureCube=oe,this.rebindTextures=function(e,t,n){let r=l.get(e);t!==void 0&&pe(r.__webglFramebuffer,e,e.texture,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,0),n!==void 0&&ge(e)},this.setupRenderTarget=function(e){let t=e.texture,n=l.get(e),r=l.get(t);e.addEventListener(`dispose`,ee),N(e);let i=e.textures,a=e.isWebGLCubeRenderTarget===!0,s=i.length>1;if(s||(r.__webglTexture===void 0&&(r.__webglTexture=o.createTexture()),r.__version=t.version,f.memory.textures++),a){n.__webglFramebuffer=[];for(let e=0;e<6;e++)if(t.mipmaps.length>0){n.__webglFramebuffer[e]=[];for(let r=0;r<t.mipmaps.length;r++)n.__webglFramebuffer[e][r]=o.createFramebuffer()}else n.__webglFramebuffer[e]=o.createFramebuffer()}else{if(t.mipmaps.length>0){n.__webglFramebuffer=[];for(let e=0;e<t.mipmaps.length;e++)n.__webglFramebuffer[e]=o.createFramebuffer()}else n.__webglFramebuffer=o.createFramebuffer();if(s)for(let e=0,t=i.length;e<t;e++){let t=l.get(i[e]);t.__webglTexture===void 0&&(t.__webglTexture=o.createTexture(),f.memory.textures++)}if(e.samples>0&&ye(e)===!1){n.__webglMultisampledFramebuffer=o.createFramebuffer(),n.__webglColorRenderbuffer=[],c.bindFramebuffer(o.FRAMEBUFFER,n.__webglMultisampledFramebuffer);for(let t=0;t<i.length;t++){let r=i[t];n.__webglColorRenderbuffer[t]=o.createRenderbuffer(),o.bindRenderbuffer(o.RENDERBUFFER,n.__webglColorRenderbuffer[t]);let a=d.convert(r.format,r.colorSpace),s=d.convert(r.type),c=k(r.internalFormat,a,s,r.normalized,r.colorSpace,e.isXRRenderTarget===!0),l=ve(e);o.renderbufferStorageMultisample(o.RENDERBUFFER,l,c,e.width,e.height),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+t,o.RENDERBUFFER,n.__webglColorRenderbuffer[t])}o.bindRenderbuffer(o.RENDERBUFFER,null),e.depthBuffer&&(n.__webglDepthRenderbuffer=o.createRenderbuffer(),me(n.__webglDepthRenderbuffer,e,!0)),c.bindFramebuffer(o.FRAMEBUFFER,null)}}if(a){c.bindTexture(o.TEXTURE_CUBE_MAP,r.__webglTexture),ue(o.TEXTURE_CUBE_MAP,t);for(let r=0;r<6;r++)if(t.mipmaps.length>0)for(let i=0;i<t.mipmaps.length;i++)pe(n.__webglFramebuffer[r][i],e,t,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+r,i);else pe(n.__webglFramebuffer[r],e,t,o.COLOR_ATTACHMENT0,o.TEXTURE_CUBE_MAP_POSITIVE_X+r,0);E(t)?D(o.TEXTURE_CUBE_MAP):t.mipmaps.length>0&&o.texParameteri(o.TEXTURE_CUBE_MAP,o.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),c.unbindTexture()}else if(s){for(let t=0,r=i.length;t<r;t++){let r=i[t],a=l.get(r),s=o.TEXTURE_2D;(e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(s=e.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),c.bindTexture(s,a.__webglTexture),ue(s,r),pe(n.__webglFramebuffer,e,r,o.COLOR_ATTACHMENT0+t,s,0),E(r)&&D(s)}c.unbindTexture()}else{let i=o.TEXTURE_2D;if((e.isWebGL3DRenderTarget||e.isWebGLArrayRenderTarget)&&(i=e.isWebGL3DRenderTarget?o.TEXTURE_3D:o.TEXTURE_2D_ARRAY),c.bindTexture(i,r.__webglTexture),ue(i,t),t.mipmaps.length>0)for(let r=0;r<t.mipmaps.length;r++)pe(n.__webglFramebuffer[r],e,t,o.COLOR_ATTACHMENT0,i,r);else pe(n.__webglFramebuffer,e,t,o.COLOR_ATTACHMENT0,i,0);E(t)?D(i):t.mipmaps.length>0&&o.texParameteri(i,o.TEXTURE_MAX_LEVEL,t.mipmaps.length-1),c.unbindTexture()}e.depthBuffer&&ge(e)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let n=0,r=t.length;n<r;n++){let r=t[n];if(E(r)&&r.mipmapsAutoUpdate===!0){let t=O(e),n=l.get(r).__webglTexture;c.bindTexture(t,n),D(t),c.unbindTexture()}}},this.updateMultisampleRenderTarget=function(e){if(e.samples>0){if(ye(e)===!1){let t=e.textures,n=e.width,r=e.height,i=o.COLOR_BUFFER_BIT,a=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT,s=l.get(e),u=t.length>1;if(u)for(let e=0;e<t.length;e++)c.bindFramebuffer(o.FRAMEBUFFER,s.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.RENDERBUFFER,null),c.bindFramebuffer(o.FRAMEBUFFER,s.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.TEXTURE_2D,null,0);c.bindFramebuffer(o.READ_FRAMEBUFFER,s.__webglMultisampledFramebuffer),e.texture.mipmaps.length>0?c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglFramebuffer[0]):c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglFramebuffer);for(let c=0;c<t.length;c++){if(e.resolveDepthBuffer&&(e.depthBuffer&&(i|=o.DEPTH_BUFFER_BIT),e.stencilBuffer&&e.resolveStencilBuffer&&(i|=o.STENCIL_BUFFER_BIT)),u){o.framebufferRenderbuffer(o.READ_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.RENDERBUFFER,s.__webglColorRenderbuffer[c]);let e=l.get(t[c]).__webglTexture;o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0,o.TEXTURE_2D,e,0)}o.blitFramebuffer(0,0,n,r,0,0,n,r,i,o.NEAREST),m===!0&&(_e.length=0,_e.push(o.COLOR_ATTACHMENT0+c),e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&_e.push(a),o.invalidateFramebuffer(o.READ_FRAMEBUFFER,_e))}if(c.bindFramebuffer(o.READ_FRAMEBUFFER,null),c.bindFramebuffer(o.DRAW_FRAMEBUFFER,null),u)for(let e=0;e<t.length;e++){c.bindFramebuffer(o.FRAMEBUFFER,s.__webglMultisampledFramebuffer),o.framebufferRenderbuffer(o.FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.RENDERBUFFER,s.__webglColorRenderbuffer[e]);let n=l.get(t[e]).__webglTexture;c.bindFramebuffer(o.FRAMEBUFFER,s.__webglFramebuffer),o.framebufferTexture2D(o.DRAW_FRAMEBUFFER,o.COLOR_ATTACHMENT0+e,o.TEXTURE_2D,n,0)}c.bindFramebuffer(o.DRAW_FRAMEBUFFER,s.__webglMultisampledFramebuffer)}else if(e.depthBuffer&&e.storeMultisampledDepthBuffer===!1&&m){let t=e.stencilBuffer?o.DEPTH_STENCIL_ATTACHMENT:o.DEPTH_ATTACHMENT;o.invalidateFramebuffer(o.DRAW_FRAMEBUFFER,[t])}}},this.setupDepthRenderbuffer=ge,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=ye,this.dispose=function(){for(let e of x){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?te(t):I(t))}x.clear(),v.clear()}}function Oc(e,t){function n(n,r=``){let i,a=ze.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if(i=t.get(`WEBGL_compressed_texture_s3tc_srgb`),i!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if(i=t.get(`WEBGL_compressed_texture_s3tc`),i!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if(i=t.get(`WEBGL_compressed_texture_pvrtc`),i!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if(i=t.get(`WEBGL_compressed_texture_etc`),i!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if(i=t.get(`WEBGL_compressed_texture_astc`),i!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if(i=t.get(`EXT_texture_compression_bptc`),i!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if(i=t.get(`EXT_texture_compression_rgtc`),i!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}return{convert:n}}var kc=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Ac=`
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

}`,jc=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new Dr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new bi({vertexShader:kc,fragmentShader:Ac,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new X(new si(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Mc=class extends oe{constructor(e,t){super();let n=this,r=null,i=1,a=null,s=`local-floor`,l=1,u=null,d=null,f=null,_=null,v=null,y=null,b=typeof XRWebGLBinding<`u`,x=new jc,S={},C=t.getContextAttributes(),w=null,T=null,E=[],D=[],O=new G,k=null,A=null,j=new aa;j.viewport=new Xe;let M=new aa;M.viewport=new Xe;let N=[j,M],P=new ma,F=null,ee=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=E[e];return t===void 0&&(t=new At,E[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=E[e];return t===void 0&&(t=new At,E[e]=t),t.getGripSpace()},this.getHand=function(e){let t=E[e];return t===void 0&&(t=new At,E[e]=t),t.getHandSpace()};function I(e){let t=D.indexOf(e.inputSource);if(t===-1)return;let n=E[t];n!==void 0&&(n.update(e.inputSource,e.frame,u||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function L(){r.removeEventListener(`select`,I),r.removeEventListener(`selectstart`,I),r.removeEventListener(`selectend`,I),r.removeEventListener(`squeeze`,I),r.removeEventListener(`squeezestart`,I),r.removeEventListener(`squeezeend`,I),r.removeEventListener(`end`,L),r.removeEventListener(`inputsourceschange`,te);for(let e=0;e<E.length;e++){let t=D[e];t!==null&&(D[e]=null,E[e].disconnect(t))}F=null,ee=null,x.reset();for(let e in S)delete S[e];if(e.setRenderTarget(w),v=null,_=null,f=null,r=null,T=null,re.stop(),n.isPresenting=!1,e.setPixelRatio(k),e.setSize(O.width,O.height,!1),A!==null){let e=A.camera;e.fov=A.fov,e.zoom=A.zoom,e.updateProjectionMatrix(),A=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){s=e,n.isPresenting===!0&&B(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return u||a},this.setReferenceSpace=function(e){u=e},this.getBaseLayer=function(){return _===null?v:_},this.getBinding=function(){return f===null&&b&&(f=new XRWebGLBinding(r,t)),f},this.getFrame=function(){return y},this.getSession=function(){return r},this.setSession=async function(d){if(r=d,r!==null){if(w=e.getRenderTarget(),r.addEventListener(`select`,I),r.addEventListener(`selectstart`,I),r.addEventListener(`selectend`,I),r.addEventListener(`squeeze`,I),r.addEventListener(`squeezestart`,I),r.addEventListener(`squeezeend`,I),r.addEventListener(`end`,L),r.addEventListener(`inputsourceschange`,te),C.xrCompatible!==!0&&await t.makeXRCompatible(),k=e.getPixelRatio(),e.getSize(O),b&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,s=null;C.depth&&(s=C.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=C.stencil?g:h,a=C.stencil?p:c);let l={colorFormat:t.RGBA8,depthFormat:s,scaleFactor:i};f=this.getBinding(),_=f.createProjectionLayer(l),r.updateRenderState({layers:[_]}),e.setPixelRatio(1),e.setSize(_.textureWidth,_.textureHeight,!1),T=new Qe(_.textureWidth,_.textureHeight,{format:m,type:o,depthTexture:new Tr(_.textureWidth,_.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:C.stencil,colorSpace:e.outputColorSpace,samples:C.antialias?4:0,resolveDepthBuffer:_.ignoreDepthValues===!1,resolveStencilBuffer:_.ignoreDepthValues===!1,storeMultisampledDepthBuffer:_.ignoreDepthValues===!1,storeMultisampledStencilBuffer:_.ignoreDepthValues===!1})}else{let n={antialias:C.antialias,alpha:!0,depth:C.depth,stencil:C.stencil,framebufferScaleFactor:i};v=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:v}),e.setPixelRatio(1),e.setSize(v.framebufferWidth,v.framebufferHeight,!1),T=new Qe(v.framebufferWidth,v.framebufferHeight,{format:m,type:o,colorSpace:e.outputColorSpace,stencilBuffer:C.stencil,resolveDepthBuffer:v.ignoreDepthValues===!1,resolveStencilBuffer:v.ignoreDepthValues===!1,storeMultisampledDepthBuffer:v.ignoreDepthValues===!1,storeMultisampledStencilBuffer:v.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(l),u=null,a=await r.requestReferenceSpace(s),re.setContext(r),re.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function te(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=D.indexOf(n);r>=0&&(D[r]=null,E[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=D.indexOf(n);if(r===-1){for(let e=0;e<E.length;e++)if(e>=D.length){D.push(n),r=e;break}else if(D[e]===null){D[e]=n,r=e;break}if(r===-1)break}let i=E[r];i&&i.connect(n)}}function ne(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;x.texture!==null&&(x.depthNear>0&&(t=x.depthNear),x.depthFar>0&&(n=x.depthFar)),P.near=M.near=j.near=t,P.far=M.far=j.far=n,(F!==P.near||ee!==P.far)&&(r.updateRenderState({depthNear:P.near,depthFar:P.far}),F=P.near,ee=P.far),P.layers.mask=e.layers.mask|6,j.layers.mask=P.layers.mask&-5,M.layers.mask=P.layers.mask&-3;let i=e.parent,a=P.cameras;ne(P,i);for(let e=0;e<a.length;e++)ne(a[e],i);P.projectionMatrix.copy(j.projectionMatrix),P.projectionMatrixInverse.copy(j.projectionMatrixInverse),A===null&&e.isPerspectiveCamera&&(A={camera:e,fov:e.fov,zoom:e.zoom}),R(e,P,i)};function R(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=ue*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return P},this.getFoveation=function(){if(_!==null||v!==null)return l},this.setFoveation=function(e){l=e,_!==null&&(_.fixedFoveation=e),v!==null&&v.fixedFoveation!==void 0&&(v.fixedFoveation=e)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(P)},this.getCameraTexture=function(e){return S[e]};let z=null;function V(t,i){if(d=i.getViewerPose(u||a),y=i,d!==null){let t=d.views;v!==null&&(e.setRenderTargetFramebuffer(T,v.framebuffer),e.setRenderTarget(T));let i=!1;t.length!==P.cameras.length&&(P.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(v!==null)a=v.getViewport(r);else{let t=f.getViewSubImage(_,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(T,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(T))}let o=N[n];o===void 0&&(o=new aa,o.layers.enable(n),o.viewport=new Xe,N[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(P.matrix.copy(o.matrix),P.matrix.decompose(P.position,P.quaternion,P.scale)),i===!0&&P.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&b){f=n.getBinding();let e=f.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&x.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&b){e.state.unbindTexture(),f=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=S[n];e||(e=new Dr,S[n]=e);let t=f.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<E.length;e++){let t=D[e],n=E[e];t!==null&&n!==void 0&&n.update(t,i,u||a)}z&&z(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),y=null}let re=new ka;re.setAnimationLoop(V),this.setAnimationLoop=function(e){z=e},this.dispose=function(){}}},Nc=new tt,Pc=new q;Pc.set(-1,0,0,0,1,0,0,0,1);function Fc(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(t,n){n.color.getRGB(t.fogColor.value,gi(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)}function i(e,t,n,r,i){t.isNodeMaterial?t.uniformsNeedUpdate=!1:t.isMeshBasicMaterial?a(e,t):t.isMeshLambertMaterial?(a(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshToonMaterial?(a(e,t),d(e,t)):t.isMeshPhongMaterial?(a(e,t),u(e,t),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)):t.isMeshStandardMaterial?(a(e,t),f(e,t),t.isMeshPhysicalMaterial&&p(e,t,i)):t.isMeshMatcapMaterial?(a(e,t),m(e,t)):t.isMeshDepthMaterial?a(e,t):t.isMeshDistanceMaterial?(a(e,t),h(e,t)):t.isMeshNormalMaterial?a(e,t):t.isLineBasicMaterial?(o(e,t),t.isLineDashedMaterial&&s(e,t)):t.isPointsMaterial?c(e,t,n,r):t.isSpriteMaterial?l(e,t):t.isShadowMaterial?(e.color.value.copy(t.color),e.opacity.value=t.opacity):t.isShaderMaterial&&(t.uniformsNeedUpdate=!1)}function a(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(Nc.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(Pc),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function o(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}function s(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}function c(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function l(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function u(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}function d(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}function f(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function p(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}function m(e,t){t.matcap&&(e.matcap.value=t.matcap)}function h(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}return{refreshFogUniforms:r,refreshMaterialUniforms:i}}function Ic(e,t,n,r){let i={},a={};function o(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])}function s(e,n){let o=i[e.id];o===void 0&&(m(e),o=c(e),i[e.id]=o,e.addEventListener(`dispose`,g));let s=n.program;r.updateUBOMapping(e,s);let u=t.render.frame;a[e.id]!==u&&(l(e),a[e.id]=u)}function c(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}function l(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)u(t[n],e,n,a);else u(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function u(t,n,r,i){if(f(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=h(i,!0);d(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else d(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function d(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function f(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)p(i[n],e,n)===!0&&(t=!0);return t}return p(i,r,a)}function p(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function m(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=h(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function h(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?B(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):B(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function g(t){let n=t.target;n.removeEventListener(`dispose`,g),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}function _(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}return{bind:o,update:s,dispose:_}}var Lc=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),Rc=null;function zc(){return Rc===null&&(Rc=new rr(Lc,16,16,y,u),Rc.name=`DFG_LUT`,Rc.minFilter=i,Rc.magFilter=i,Rc.wrapS=t,Rc.wrapT=t,Rc.generateMipmaps=!1,Rc.needsUpdate=!0),Rc}var Bc=class{constructor(e={}){let{canvas:t=te(),context:n=null,depth:r=!0,stencil:i=!1,alpha:l=!1,antialias:m=!1,premultipliedAlpha:h=!0,preserveDrawingBuffer:g=!1,powerPreference:_=`default`,failIfMajorPerformanceCaveat:y=!1,reversedDepthBuffer:S=!1,outputBufferType:C=o}=e;this.isWebGLRenderer=!0;let w;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);w=n.getContextAttributes().alpha}else w=l;let T=C,E=new Set([x,b,v]),D=new Set([o,c,s,p,d,f]),O=new Uint32Array(4),A=new Int32Array(4),j={textures:[],min:[],max:[],resolution:[]},M=null,N=null,P=[],ee=[],I=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let L=this,ne=!1,z=null,re=null,ae=null,oe=null;this._outputColorSpace=k;let se=0,ce=0,le=null,ue=-1,H=null,U=new Xe,de=new Xe,W=null,fe=new Y(0),pe=0,me=t.width,he=t.height,ge=1,_e=null,ve=null,ye=new Xe(0,0,me,he),be=new Xe(0,0,me,he),xe=!1,Se=new sr,Ce=new lr,we=!1,Te=!1,Ee=new tt,De=new K,Oe=new Xe,ke={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Ae=!1;function je(){return le===null?ge:1}let G=n;function Me(e,n){return t.getContext(e,n)}let Ne,Pe,q,Fe,Ie,Le,Re,Be,Ve,He,Ue,We,Ge,Ke,qe,Je,Ye,Ze,$e,et,nt,rt,it;try{let e={alpha:!0,depth:r,stencil:i,antialias:m,premultipliedAlpha:h,preserveDrawingBuffer:g,powerPreference:_,failIfMajorPerformanceCaveat:y};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r187`),t.addEventListener(`webglcontextlost`,st,!1),t.addEventListener(`webglcontextrestored`,ct,!1),t.addEventListener(`webglcontextcreationerror`,lt,!1),G===null){let t=`webgl2`;if(G=Me(t,e),G===null)throw Me(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}at()}catch(e){throw t.removeEventListener(`webglcontextlost`,st,!1),t.removeEventListener(`webglcontextrestored`,ct,!1),t.removeEventListener(`webglcontextcreationerror`,lt,!1),V(`WebGLRenderer: `+e.message),e}function at(){Ne=new ao(G),Ne.init(),nt=new Oc(G,Ne),Pe=new za(G,Ne,e,nt),q=new Ec(G,Ne),Pe.reversedDepthBuffer&&S&&q.buffers.depth.setReversed(!0),re=G.createFramebuffer(),ae=G.createFramebuffer(),oe=G.createFramebuffer(),Fe=new co(G),Ie=new oc,Le=new Dc(G,Ne,q,Ie,Pe,nt,Fe),Re=new io(L),Be=new Aa(G),rt=new La(G,Be),Ve=new oo(G,Be,Fe,rt),He=new uo(G,Ve,Be,rt,Fe),Ze=new lo(G,Pe,Le),qe=new Ba(Ie),Ue=new ac(L,Re,Ne,Pe,rt,qe),We=new Fc(L,Ie),Ge=new uc,Ke=new _c(Ne),Ye=new Ia(L,Re,q,He,w,h),Je=new Tc(L,He,Pe),it=new Ic(G,Fe,Pe,q),$e=new Ra(G,Ne,Fe),et=new so(G,Ne,Fe),Fe.programs=Ue.programs,L.capabilities=Pe,L.extensions=Ne,L.properties=Ie,L.renderLists=Ge,L.shadowMap=Je,L.state=q,L.info=Fe}T!==1009&&(I=new po(T,t.width,t.height,m,r,i));let ot=new Mc(L,G);this.xr=ot,this.getContext=function(){return G},this.getContextAttributes=function(){return G.getContextAttributes()},this.forceContextLoss=function(){let e=Ne.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=Ne.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return ge},this.setPixelRatio=function(e){e!==void 0&&(ge=e,this.setSize(me,he,!1))},this.getSize=function(e){return e.set(me,he)},this.setSize=function(e,n,r=!0){ot.isPresenting?B(`WebGLRenderer: Can't change size while VR device is presenting.`):(me=e,he=n,t.width=Math.floor(e*ge),t.height=Math.floor(n*ge),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),I!==null&&I.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(me*ge,he*ge).floor()},this.setDrawingBufferSize=function(e,n,r){me=e,he=n,ge=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(T===1009)V(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){B(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}I.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(U)},this.getViewport=function(e){return e.copy(ye)},this.setViewport=function(e,t,n,r){e.isVector4?ye.set(e.x,e.y,e.z,e.w):ye.set(e,t,n,r),q.viewport(U.copy(ye).multiplyScalar(je()).round())},this.getScissor=function(e){return e.copy(be)},this.setScissor=function(e,t,n,r){e.isVector4?be.set(e.x,e.y,e.z,e.w):be.set(e,t,n,r),q.scissor(de.copy(be).multiplyScalar(je()).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(e){q.setScissorTest(xe=e)},this.setOpaqueSort=function(e){_e=e},this.setTransparentSort=function(e){ve=e},this.getClearColor=function(e){return e.copy(Ye.getClearColor())},this.setClearColor=function(){Ye.setClearColor(...arguments)},this.getClearAlpha=function(){return Ye.getClearAlpha()},this.setClearAlpha=function(){Ye.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(le!==null){let t=le.texture.format;e=E.has(t)}if(e){let e=le.texture.type,t=D.has(e),n=Ye.getClearColor(),r=Ye.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(O[0]=i,O[1]=a,O[2]=o,O[3]=r,G.clearBufferuiv(G.COLOR,0,O)):(A[0]=i,A[1]=a,A[2]=o,A[3]=r,G.clearBufferiv(G.COLOR,0,A))}else r|=G.COLOR_BUFFER_BIT}t&&(r|=G.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=G.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&G.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),z=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,st,!1),t.removeEventListener(`webglcontextrestored`,ct,!1),t.removeEventListener(`webglcontextcreationerror`,lt,!1),Ye.dispose(),Ge.dispose(),Ke.dispose(),Le.dispose(),Ie.dispose(),Re.dispose(),He.dispose(),Ve.dispose(),rt.dispose(),it.dispose(),Ue.dispose(),ot.dispose(),ot.removeEventListener(`sessionstart`,gt),ot.removeEventListener(`sessionend`,_t),vt.stop()};function st(e){e.preventDefault(),R(`WebGLRenderer: Context Lost.`),ne=!0}function ct(){R(`WebGLRenderer: Context Restored.`),ne=!1;let e=Fe.autoReset,t=Je.enabled,n=Je.autoUpdate,r=Je.needsUpdate,i=Je.type;at(),Fe.autoReset=e,Je.enabled=t,Je.autoUpdate=n,Je.needsUpdate=r,Je.type=i}function lt(e){V(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function ut(e){let t=e.target;t.removeEventListener(`dispose`,ut),dt(t)}function dt(e){ft(e),Ie.remove(e)}function ft(e){let t=Ie.get(e).programs;t!==void 0&&(t.forEach(function(e){Ue.releaseProgram(e)}),e.isShaderMaterial&&Ue.releaseShaderCache(e))}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ke);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=J(e,t,n,r,i);q.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if(c=Ve.getWireframeAttribute(n),c===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;rt.setup(i,r,s,n,c);let h,g=$e;if(c!==null&&(h=Be.get(c),g=et,g.setIndex(h)),i.isMesh)r.wireframe===!0?(q.setLineWidth(r.wireframeLinewidth*je()),g.setMode(G.LINES)):g.setMode(G.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),q.setLineWidth(e*je()),i.isLineSegments?g.setMode(G.LINES):i.isLineLoop?g.setMode(G.LINE_LOOP):g.setMode(G.LINE_STRIP)}else i.isPoints?g.setMode(G.POINTS):i.isSprite&&g.setMode(G.TRIANGLES);if(i.isBatchedMesh){if(Ne.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?Be.get(c).bytesPerElement:1,o=Ie.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(G,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function pt(e,t,n,r){z!==null&&e.isNodeMaterial&&z.setObject(r,e),we===!0&&qe.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,Tt(e,t,r),e.side=0,e.needsUpdate=!0,Tt(e,t,r),e.side=2):Tt(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),z!==null&&z.renderStart(e,t,n),N=Ke.get(n),N.init(t),ee.push(N),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(N.pushLight(e),e.castShadow&&N.pushShadow(e))}),N.setupLights(),z!==null&&z.updateLights(N.state.lightsArray),Te=this.localClippingEnabled,we=qe.init(this.clippingPlanes,Te),we===!0&&qe.setGlobalState(this.clippingPlanes,t),z!==null&&Je.render(N.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];pt(o,n,t,e),r.add(o)}else pt(i,n,t,e),r.add(i)}}),N=ee.pop(),z!==null&&z.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=Ie.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}Ne.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let mt=null;function ht(e){mt&&mt(e)}function gt(){vt.stop()}function _t(){vt.start()}let vt=new ka;vt.setAnimationLoop(ht),typeof self<`u`&&vt.setContext(self),this.setAnimationLoop=function(e){mt=e,ot.setAnimationLoop(e),e===null?vt.stop():vt.start()},ot.addEventListener(`sessionstart`,gt),ot.addEventListener(`sessionend`,_t),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){V(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ne===!0)return;z!==null&&z.renderStart(e,t);let n=ot.enabled===!0&&ot.isPresenting===!0,r=I!==null&&(le===null||n)&&I.begin(L,le);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ot.enabled===!0&&ot.isPresenting===!0&&(I===null||I.isCompositing()===!1)&&(ot.cameraAutoUpdate===!0&&ot.updateCamera(t),t=ot.getCamera()),e.isScene===!0&&e.onBeforeRender(L,e,t,le),N=Ke.get(e,ee.length),N.init(t),N.state.textureUnits=Le.getTextureUnits(),ee.push(N),Ee.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?Ce.setFromArrayCamera(t):Se.setFromProjectionMatrix(Ee,F,t.reversedDepth),Te=this.localClippingEnabled,we=qe.init(this.clippingPlanes,Te),M=Ge.get(e,P.length),M.init(),P.push(M),this.info.render.frame++,ot.enabled===!0&&ot.isPresenting===!0){let e=L.xr.getDepthSensingMesh();e!==null&&yt(e,t,-1/0,L.sortObjects)}yt(e,t,0,L.sortObjects),M.finish(),z!==null&&z.updateLights(N.state.lightsArray),L.sortObjects===!0&&M.sort(_e,ve),Ae=ot.enabled===!1||ot.isPresenting===!1||ot.hasDepthSensing()===!1,Ae&&Ye.addToRenderList(M,e),this.info.autoReset===!0&&this.info.reset(),we===!0&&qe.beginShadows();let i=N.state.shadowsArray;if(Je.render(i,e,t),we===!0&&qe.endShadows(),(r&&I.hasRenderPass())===!1){let n=M.opaque,r=M.transmissive;if(N.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)xt(n,r,e,i[t]);Ae&&Ye.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];bt(M,e,n,n.viewport)}}else r.length>0&&xt(n,r,e,t),Ae&&Ye.render(e),bt(M,e,t)}le!==null&&ce===0&&(Le.updateMultisampleRenderTarget(le),Le.updateRenderTargetMipmap(le)),r&&I.end(L),e.isScene===!0&&e.onAfterRender(L,e,t),rt.resetDefaultState(),ue=-1,H=null,ee.pop(),ee.length>0?(N=ee[ee.length-1],Le.setTextureUnits(N.state.textureUnits),we===!0&&qe.setGlobalState(L.clippingPlanes,N.state.camera)):N=null,P.pop(),M=P.length>0?P[P.length-1]:null,z!==null&&z.renderEnd()};function yt(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)N.pushLight(e),e.castShadow&&N.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?Ce:Se;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&Oe.setFromMatrixPosition(e.matrixWorld).applyMatrix4(Ee);let i=He.update(e),a=e.material;a.visible&&M.push(e,i,a,n,Oe.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?Ce:Se;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=He.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),Oe.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),Oe.copy(e.boundingSphere.center)),Oe.applyMatrix4(e.matrixWorld).applyMatrix4(Ee)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&M.push(e,i,c,n,Oe.z,s,t)}}else a.visible&&M.push(e,i,a,n,Oe.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)yt(i[e],t,n,r)}function bt(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;N.setupLightsView(n),we===!0&&qe.setGlobalState(L.clippingPlanes,n),r&&q.viewport(U.copy(r)),i.length>0&&St(i,t,n),a.length>0&&St(a,t,n),o.length>0&&St(o,t,n),q.buffers.depth.setTest(!0),q.buffers.depth.setMask(!0),q.buffers.color.setMask(!0),q.setPolygonOffset(!1)}function xt(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(N.state.transmissionRenderTarget[r.id]===void 0){let e=Ne.has(`EXT_color_buffer_half_float`)||Ne.has(`EXT_color_buffer_float`);N.state.transmissionRenderTarget[r.id]=new Qe(1,1,{generateMipmaps:!0,type:e?u:o,minFilter:a,samples:Math.max(4,Pe.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:ze.workingColorSpace})}let s=N.state.transmissionRenderTarget[r.id],c=r.viewport||U;s.setSize(c.z*L.transmissionResolutionScale,c.w*L.transmissionResolutionScale);let l=L.getRenderTarget(),d=L.getActiveCubeFace(),f=L.getActiveMipmapLevel();L.setRenderTarget(s),L.getClearColor(fe),pe=L.getClearAlpha(),pe<1&&L.setClearColor(0xffffff,.5),L.clear(),Ae&&Ye.render(n);let p=L.toneMapping;L.toneMapping=0;let m=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),N.setupLightsView(r),we===!0&&qe.setGlobalState(L.clippingPlanes,r),St(e,n,r),Le.updateMultisampleRenderTarget(s),Le.updateRenderTargetMipmap(s),Ne.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Ct(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(Le.updateMultisampleRenderTarget(s),Le.updateRenderTargetMipmap(s))}L.setRenderTarget(l,d,f),L.setClearColor(fe,pe),m!==void 0&&(r.viewport=m),L.toneMapping=p}function St(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Ct(o,t,n,s,l,c)}}function Ct(e,t,n,r,i,a){z!==null&&i.isNodeMaterial&&z.setObject(e,i),e.onBeforeRender(L,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(L,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,L.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,L.renderBufferDirect(n,t,r,i,e,a),i.side=2):L.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(L,t,n,r,i,a)}function wt(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function Tt(e,t,n){t.isScene!==!0&&(t=ke);let r=Ie.get(e),i=N.state.lights,a=N.state.shadowsArray,o=i.state.version,s=Ue.getParameters(e,i.state,a,t,n,N.state.lightProbeGridArray),c=Ue.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=Re.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,ut),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return Ot(e,s),d}else s.uniforms=Ue.getUniforms(e),z!==null&&e.isNodeMaterial&&z.build(e,n,s),e.onBeforeCompile(s,L),d=Ue.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=qe.uniform),Ot(e,s),r.needsLights=At(e),r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.lightProbe.value=i.state.probe,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=wt(N.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Et(e,t,n,r,i){let a=Ie.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=Tt(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function Dt(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=Ss.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function Ot(e,t){let n=Ie.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function J(e,t,n,r,i){t.isScene!==!0&&(t=ke),Le.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,s=le===null?L.outputColorSpace:le.isXRRenderTarget===!0?le.texture.colorSpace:ze.workingColorSpace,c=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,l=Re.get(r.envMap||o,c),u=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,d=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),f=!!n.morphAttributes.position,p=!!n.morphAttributes.normal,m=!!n.morphAttributes.color,h=0;r.toneMapped&&(le===null||le.isXRRenderTarget===!0)&&(h=L.toneMapping);let g=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,_=g===void 0?0:g.length,v=Ie.get(r),y=N.state.lights;if(we===!0&&(Te===!0||e!==H)){let t=e===H&&r.id===ue;qe.setState(r,e,t)}let b=!1,x=!1;r.version===v.__version?v.needsLights&&v.lightsStateVersion!==y.state.version||i.isBatchedMesh&&v.batching===!1||!i.isBatchedMesh&&v.batching===!0||i.isBatchedMesh&&v.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&v.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&v.instancing===!1||!i.isInstancedMesh&&v.instancing===!0||i.isSkinnedMesh&&v.skinning===!1||!i.isSkinnedMesh&&v.skinning===!0||i.isInstancedMesh&&v.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&v.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&v.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&v.instancingMorph===!1&&i.morphTexture!==null?b=!0:v.envMap===l?r.fog===!0&&v.fog!==a||v.numClippingPlanes!==void 0&&(v.numClippingPlanes!==qe.numPlanes||v.numIntersection!==qe.numIntersection)?b=!0:v.vertexAlphas===u&&v.vertexTangents===d&&v.morphTargets===f&&v.morphNormals===p&&v.morphColors===m&&v.morphTargetsCount===_&&v.numLightProbeGrids===wt(N.state.lightProbeGridArray)?(v.outputColorSpace!==s||v.toneMapping!==h)&&(x=!0):b=!0:b=!0:(b=!0,v.__version=r.version);let S=v.currentProgram;(b===!0||x===!0)&&(S=x===!0?Et(r,t,i,s,h):Tt(r,t,i),z&&r.isNodeMaterial&&z.onUpdateProgram(r,S,v));let C=!1,w=!1,T=!1,E=S.getUniforms(),D=v.uniforms;if(q.useProgram(S.program)&&(C=!0,w=!0,T=!0),r.id!==ue&&(ue=r.id,w=!0),C||H!==e){q.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),E.setValue(G,`projectionMatrix`,e.projectionMatrix),E.setValue(G,`viewMatrix`,e.matrixWorldInverse);let t=E.map.cameraPosition;t!==void 0&&t.setValue(G,De.setFromMatrixPosition(e.matrixWorld)),Pe.logarithmicDepthBuffer&&E.setValue(G,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&E.setValue(G,`isOrthographic`,e.isOrthographicCamera===!0),H!==e&&(H=e,w=!0,T=!0)}if(v.needsLights&&(y.state.sunShadowMap.length>0&&E.setValue(G,`sunShadowMap`,y.state.sunShadowMap,Le),y.state.directionalShadowMap.length>0&&E.setValue(G,`directionalShadowMap`,y.state.directionalShadowMap,Le),y.state.spotShadowMap.length>0&&E.setValue(G,`spotShadowMap`,y.state.spotShadowMap,Le),y.state.pointShadowMap.length>0&&E.setValue(G,`pointShadowMap`,y.state.pointShadowMap,Le)),i.isSkinnedMesh){E.setOptional(G,i,`bindMatrix`),E.setOptional(G,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),E.setValue(G,`boneTexture`,e.boneTexture,Le))}i.isBatchedMesh&&(E.setOptional(G,i,`batchingTexture`),E.setValue(G,`batchingTexture`,i._matricesTexture,Le),E.setOptional(G,i,`batchingIdTexture`),E.setValue(G,`batchingIdTexture`,i._indirectTexture,Le),E.setOptional(G,i,`batchingColorTexture`),i._colorsTexture!==null&&E.setValue(G,`batchingColorTexture`,i._colorsTexture,Le));let O=n.morphAttributes;if((O.position!==void 0||O.normal!==void 0||O.color!==void 0)&&Ze.update(i,n,S),(w||v.receiveShadow!==i.receiveShadow)&&(v.receiveShadow=i.receiveShadow,E.setValue(G,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(D.envMapIntensity.value=t.environmentIntensity),D.dfgLUT!==void 0&&(D.dfgLUT.value=zc()),w){if(E.setValue(G,`toneMappingExposure`,L.toneMappingExposure),v.needsLights&&kt(D,T),a&&r.fog===!0&&We.refreshFogUniforms(D,a),We.refreshMaterialUniforms(D,r,ge,he,N.state.transmissionRenderTarget[e.id]),v.needsLights&&v.numLightProbeGrids>0){let e=j,t=0;for(let n of N.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,t++);for(let n in e)e[n].length=t;D.probesSH.value=e.textures,D.probesMin.value=e.min,D.probesMax.value=e.max,D.probesResolution.value=e.resolution}Ss.upload(G,Dt(v),D,Le)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(Ss.upload(G,Dt(v),D,Le),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&E.setValue(G,`center`,i.center),E.setValue(G,`modelViewMatrix`,i.modelViewMatrix),E.setValue(G,`normalMatrix`,i.normalMatrix),E.setValue(G,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];it.update(n,S),it.bind(n,S)}}return S}function kt(e,t){e.ambientLightColor.needsUpdate=t,e.lightProbe.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}function At(e){return e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0}this.getActiveCubeFace=function(){return se},this.getActiveMipmapLevel=function(){return ce},this.getRenderTarget=function(){return le},this.setRenderTargetTextures=function(e,t,n){let r=Ie.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),Ie.get(e.texture).__webglTexture=t,Ie.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=Ie.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){le=e,se=t,ce=n;let r=null,i=!1,a=!1;if(e){let o=Ie.get(e);if(o.__useDefaultFramebuffer!==void 0){q.bindFramebuffer(G.FRAMEBUFFER,o.__webglFramebuffer),U.copy(e.viewport),de.copy(e.scissor),W=e.scissorTest,q.viewport(U),q.scissor(de),q.setScissorTest(W),ue=-1;return}if(o.__webglFramebuffer===void 0)Le.setupRenderTarget(e);else if(o.__hasExternalTextures)Le.rebindTextures(e,Ie.get(e.texture).__webglTexture,Ie.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&Ie.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);Le.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=Ie.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&Le.useMultisampledRTT(e)===!1?Ie.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,U.copy(e.viewport),de.copy(e.scissor),W=e.scissorTest}else U.copy(ye).multiplyScalar(ge).floor(),de.copy(be).multiplyScalar(ge).floor(),W=xe;if(n!==0&&(r=re),q.bindFramebuffer(G.FRAMEBUFFER,r)&&q.drawBuffers(e,r),q.viewport(U),q.scissor(de),q.setScissorTest(W),i){let r=Ie.get(e.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=Ie.get(e.textures[t]);G.framebufferTextureLayer(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=Ie.get(e.texture);G.framebufferTexture2D(G.FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,t.__webglTexture,n)}ue=-1};function jt(e){let t=Ie.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=Pe.textureFormatReadable(e.format),t.__typeReadable=Pe.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=Ie.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){q.bindFramebuffer(G.FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+s);let u=jt(o);if(u.__formatReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){V(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&G.readPixels(t,n,r,i,nt.convert(c),nt.convert(l),a)}finally{let e=le===null?null:Ie.get(le).__webglFramebuffer;q.bindFramebuffer(G.FRAMEBUFFER,e)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=Ie.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o],Array.isArray(c)&&(c=c[0])),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){q.bindFramebuffer(G.FRAMEBUFFER,c);let o=e.textures[s],l=o.format,u=o.type;e.textures.length>1&&G.readBuffer(G.COLOR_ATTACHMENT0+s);let d=jt(o);if(d.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(d.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let f=G.createBuffer();G.bindBuffer(G.PIXEL_PACK_BUFFER,f),G.bufferData(G.PIXEL_PACK_BUFFER,a.byteLength,G.STREAM_READ),G.readPixels(t,n,r,i,nt.convert(l),nt.convert(u),0),G.bindBuffer(G.PIXEL_PACK_BUFFER,null);let p=le===null?null:Ie.get(le).__webglFramebuffer;q.bindFramebuffer(G.FRAMEBUFFER,p);let m=G.fenceSync(G.SYNC_GPU_COMMANDS_COMPLETE,0);return G.flush(),await ie(G,m,4),G.bindBuffer(G.PIXEL_PACK_BUFFER,f),G.getBufferSubData(G.PIXEL_PACK_BUFFER,0,a),G.bindBuffer(G.PIXEL_PACK_BUFFER,null),G.deleteBuffer(f),G.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;Le.setTexture2D(e,0),G.copyTexSubImage2D(G.TEXTURE_2D,n,0,0,o,s,i,a),q.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(h.width*t),s=Math.floor(h.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,l=0,u=0,d=0}r===null?(f=0,p=0,m=0):(f=r.x,p=r.y,m=r.z);let g=nt.convert(t.format),_=nt.convert(t.type),v;t.isData3DTexture?(Le.setTexture3D(t,0),v=G.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(Le.setTexture2DArray(t,0),v=G.TEXTURE_2D_ARRAY):(Le.setTexture2D(t,0),v=G.TEXTURE_2D),q.activeTexture(G.TEXTURE0),q.pixelStorei(G.UNPACK_FLIP_Y_WEBGL,t.flipY),q.pixelStorei(G.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),q.pixelStorei(G.UNPACK_ALIGNMENT,t.unpackAlignment);let y=q.getParameter(G.UNPACK_ROW_LENGTH),b=q.getParameter(G.UNPACK_IMAGE_HEIGHT),x=q.getParameter(G.UNPACK_SKIP_PIXELS),S=q.getParameter(G.UNPACK_SKIP_ROWS),C=q.getParameter(G.UNPACK_SKIP_IMAGES);q.pixelStorei(G.UNPACK_ROW_LENGTH,h.width),q.pixelStorei(G.UNPACK_IMAGE_HEIGHT,h.height),q.pixelStorei(G.UNPACK_SKIP_PIXELS,l),q.pixelStorei(G.UNPACK_SKIP_ROWS,u),q.pixelStorei(G.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=Ie.get(e),r=Ie.get(t),h=Ie.get(n.__renderTarget),g=Ie.get(r.__renderTarget);q.bindFramebuffer(G.READ_FRAMEBUFFER,h.__webglFramebuffer),q.bindFramebuffer(G.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Ie.get(e).__webglTexture,i,d+n),G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,Ie.get(t).__webglTexture,a,m+n)),G.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,G.DEPTH_BUFFER_BIT,G.NEAREST);q.bindFramebuffer(G.READ_FRAMEBUFFER,null),q.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||Ie.has(e)){let n=Ie.get(e),r=Ie.get(t);q.bindFramebuffer(G.READ_FRAMEBUFFER,ae),q.bindFramebuffer(G.DRAW_FRAMEBUFFER,oe);for(let e=0;e<c;e++)w?G.framebufferTextureLayer(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):G.framebufferTexture2D(G.READ_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,n.__webglTexture,i),T?G.framebufferTextureLayer(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):G.framebufferTexture2D(G.DRAW_FRAMEBUFFER,G.COLOR_ATTACHMENT0,G.TEXTURE_2D,r.__webglTexture,a),i===0?T?G.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):G.copyTexSubImage2D(v,a,f,p,l,u,o,s):G.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,G.COLOR_BUFFER_BIT,G.NEAREST);q.bindFramebuffer(G.READ_FRAMEBUFFER,null),q.bindFramebuffer(G.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?G.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?G.compressedTexSubImage3D(v,a,f,p,m,o,s,c,g,h.data):G.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?G.texSubImage2D(G.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?G.compressedTexSubImage2D(G.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):G.texSubImage2D(G.TEXTURE_2D,a,f,p,o,s,g,_,h);q.pixelStorei(G.UNPACK_ROW_LENGTH,y),q.pixelStorei(G.UNPACK_IMAGE_HEIGHT,b),q.pixelStorei(G.UNPACK_SKIP_PIXELS,x),q.pixelStorei(G.UNPACK_SKIP_ROWS,S),q.pixelStorei(G.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&G.generateMipmap(v),q.unbindTexture()},this.initRenderTarget=function(e){Ie.get(e).__webglFramebuffer===void 0&&Le.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?Le.setTextureCube(e,0):e.isData3DTexture?Le.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?Le.setTexture2DArray(e,0):Le.setTexture2D(e,0),q.unbindTexture()},this.resetState=function(){se=0,ce=0,le=null,q.reset(),rt.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return F}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=ze._getDrawingBufferColorSpace(e),t.unpackColorSpace=ze._getUnpackColorSpace()}},Vc=Object.freeze({shipRadius:1.45,accel:38,damping:2.35,pitchRate:1.72,yawRate:1.82,rollRate:2.25,maxShield:100,maxFlux:100,fluxRegen:5.8,laserCooldown:.13,laserSpeed:74,laserDamage:18,orbCooldown:.55,orbSpeed:48,orbDamage:58,startingOrbs:10}),$={add:(e,t)=>[e[0]+t[0],e[1]+t[1],e[2]+t[2]],sub:(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],scale:(e,t)=>[e[0]*t,e[1]*t,e[2]*t],dot:(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],cross:(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],len:e=>Math.hypot(e[0],e[1],e[2]),norm:e=>{let t=Math.hypot(e[0],e[1],e[2])||1;return[e[0]/t,e[1]/t,e[2]/t]},rotAxis:(e,t,n)=>{let r=Math.cos(n),i=Math.sin(n),a=$.norm(t),o=$.dot(a,e),s=$.cross(a,e);return[e[0]*r+s[0]*i+a[0]*o*(1-r),e[1]*r+s[1]*i+a[1]*o*(1-r),e[2]*r+s[2]*i+a[2]*o*(1-r)]}};function Hc(e=[0,0,-1],t=[0,1,0]){let n=$.norm(e),r=$.norm($.cross(n,t));return{fwd:n,right:r,up:$.norm($.cross(r,n))}}function Uc(e,t,n,r){let{fwd:i,right:a,up:o}=e;return Math.abs(t)>1e-6&&(i=$.rotAxis(i,a,t),o=$.rotAxis(o,a,t)),Math.abs(n)>1e-6&&(i=$.rotAxis(i,o,n),a=$.rotAxis(a,o,n)),Math.abs(r)>1e-6&&(o=$.rotAxis(o,i,-r),a=$.rotAxis(a,i,-r)),i=$.norm(i),a=$.norm($.cross(i,o)),o=$.norm($.cross(a,i)),{fwd:i,right:a,up:o}}var Wc=Object.freeze([{floor:1,id:`cold_storage`,name:`STRATUM I // CHEYENNE COMPLEX (GROOM LAKE)`,subtitle:`Granite-carved subterranean aircraft hangars, steel shoring, and blast tunnels. Shatter the Security Seal to ignite the Floor 1 Warp Portal.`,hellBlend:0,morph:0,shaderFx:Object.freeze({peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:.22}),surfaceKind:`industrial`,roomCount:7,targetDrops:1,enemyCount:5,hasLava:!1,hasBraziers:!1,isBossFloor:!1},{floor:2,id:`breached_excavation`,name:`STRATUM II // THE FRACTURED EXCAVATION`,subtitle:`Titanium bulkheads split open into volcanic basalt and glowing mineral veins. Break the Breach Seal.`,hellBlend:.3,morph:.28,shaderFx:Object.freeze({peristalsis:.22,warp:.28,eyes:.08,nerves:.35,topo:.24,chroma:.18,trip:.12,bloom:.5}),surfaceKind:`basalt`,roomCount:8,targetDrops:2,enemyCount:6,hasLava:!0,hasBraziers:!1,isBossFloor:!1},{floor:3,id:`calcified_ossuary`,name:`STRATUM III // CALCIFIED OSSUARY`,subtitle:`Steel ribs bend into vaulted bone arches as crimson tendons and watching eyes breach the catacombs.`,hellBlend:.62,morph:.55,shaderFx:Object.freeze({peristalsis:.58,warp:.68,eyes:.38,nerves:.85,topo:.65,chroma:.45,trip:.38,bloom:.9}),surfaceKind:`ossuary`,roomCount:8,targetDrops:2,enemyCount:6,hasLava:!0,hasBraziers:!0,isBossFloor:!1},{floor:4,id:`vascular_labyrinth`,name:`STRATUM IV // THE VASCULAR LABYRINTH`,subtitle:`Zero straight edges remain. Peristaltic living walls breathe around you; shatter the Neural Seal to reach the Core.`,hellBlend:.86,morph:.8,shaderFx:Object.freeze({peristalsis:1.05,warp:1.18,eyes:.85,nerves:1.35,topo:1.15,chroma:.95,trip:.85,bloom:1.45}),surfaceKind:`vascular`,roomCount:9,targetDrops:2,enemyCount:7,hasLava:!0,hasBraziers:!1,isBossFloor:!1},{floor:5,id:`living_core`,name:`STRATUM V // GROUND ZERO: THE LIVING CORE`,subtitle:`Inside a colossal beating alien organism! Destroy ARCHON MALAKOR guarding the Abyssal Portal to reach Containment.`,hellBlend:1,morph:1,shaderFx:Object.freeze({peristalsis:1.45,warp:1.55,eyes:1.25,nerves:1.75,topo:1.65,chroma:1.55,trip:1.45,bloom:1.95}),surfaceKind:`living_core`,roomCount:2,targetDrops:0,enemyCount:3,hasLava:!0,hasBraziers:!0,isBossFloor:!0}]);function Gc(e){let t=Math.floor(Number(e))>>>0||19860516;return()=>{t=t+0x6d2b79f5>>>0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Kc=[{key:`px`,opp:`nx`,dx:1,dy:0,dz:0,axis:`x`},{key:`nx`,opp:`px`,dx:-1,dy:0,dz:0,axis:`x`},{key:`py`,opp:`ny`,dx:0,dy:1,dz:0,axis:`y`},{key:`ny`,opp:`py`,dx:0,dy:-1,dz:0,axis:`y`},{key:`pz`,opp:`nz`,dx:0,dy:0,dz:1,axis:`z`},{key:`nz`,opp:`pz`,dx:0,dy:0,dz:-1,axis:`z`}];function qc(e,t,n){return`${e},${t},${n}`}function Jc(e=1,t=1986){let n=Wc[Math.max(0,Math.min(Wc.length-1,e-1))],r=(Math.floor(t)>>>0^Math.imul(e,0x9e3779b1))>>>0,i=Gc(r);if(n.isBossFloor)return Yc(n,r,i);let a=new Map,o=[],s=[],c=n.floor===1,l=c?64:32,u=c?34:32,d=(e,t,r,s=`normal`,d=0,f=-1)=>{let p=o.length,m=s===`portal`,h=s===`seal`,g=s===`start`,_,v,y,b=null,x=0,S=6.5,C=10.5;c?g?(b=`cheyenne_hangar`,_=17.5,v=6.5,y=21,S=6.5,C=12.2,x=0):p===1?(b=`cheyenne_jct`,_=10.5,v=6.5,y=10.5,S=6.5,C=8.6,x=0):m||h?(b=`cheyenne_cmd`,_=14.5,v=6.5,y=14.5,S=6.5,C=11.2,x=0):(b=(Math.abs(e)+Math.abs(r))%2==1?`cheyenne_jct`:i()<.56?`cheyenne_hangar`:`cheyenne_cmd`,b===`cheyenne_hangar`?(_=15.5,v=6.5,y=18.5,S=6.5,C=12.2,x=Math.abs(e+r)%2==0?0:Math.PI*.5):b===`cheyenne_cmd`?(_=14.5,v=6.5,y=14.5,S=6.5,C=11.2,x=0):(_=10.5,v=6.5,y=10.5,S=6.5,C=8.6,x=0)):(_=m?12:h?11.2:g?9.5:9.2+i()*2.2,v=m?10.5:h?9.6:g?7.8:8+i()*2,y=m?12:h?11.2:g?9.5:9.2+i()*2.2);let w={id:p,gx:e,gy:t,gz:r,pos:[e*l,t*u,r*l],half:[_,v,y],role:s,depth:d,parentId:f,cheyenneShape:b,rotY:x,floorH:S,archTop:C,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!1},hasPillars:!c&&!g&&(n.floor>=2||i()<.55),hasLavaFloor:n.hasLava&&!g&&(m||h||i()<.65),hasBraziers:n.hasBraziers||n.floor===2&&(m||h)};return o.push(w),a.set(qc(e,t,r),p),w},f=(e,t,r)=>{e.portals[r.key]=!0,t.portals[r.opp]=!0;let a=c?r.axis===`y`?6:5.7:r.axis===`y`?5.6:5.1,o=[(e.pos[0]+t.pos[0])*.5,(e.pos[1]+t.pos[1])*.5,(e.pos[2]+t.pos[2])*.5],d=r.axis===`y`?u:l;s.push({id:s.length,fromId:e.id,toId:t.id,axis:r.axis,dirKey:r.key,pos:o,radius:a,halfLen:d*.5,hasTurbine:r.axis===`y`&&n.floor<=2&&i()<.65})},p=d(0,0,0,`start`,0,-1),m=d(0,0,-1,`normal`,1,p.id);f(p,m,Kc.find(e=>e.key===`nz`));let h=Math.max(4,n.roomCount-2),g=m,_=0;for(let e=2;e<h;e++){let t=Kc.filter(t=>{if(t.key===`pz`&&e<3||t.key===`py`&&_<n.targetDrops)return!1;let r=g.gx+t.dx,i=g.gy+t.dy,o=g.gz+t.dz;return!a.has(qc(r,i,o))});if(t.length===0)break;let r=[];for(let e of t){let t=2;e.key===`ny`?t=_<n.targetDrops?9:2:e.key===`nz`?t=4:e.key===`px`||e.key===`nx`?t=3:e.key===`py`&&(t=1);for(let n=0;n<t;n++)r.push(e)}let o=r[Math.floor(i()*r.length)];o.key===`ny`&&_++;let s=e===h-1?`portal`:`normal`,c=d(g.gx+o.dx,g.gy+o.dy,g.gz+o.dz,s,g.depth+1,g.id);f(g,c,o),g=c}g.role=`portal`,c?(g.cheyenneShape=`cheyenne_cmd`,g.half=[14.5,6.5,14.5],g.floorH=6.5,g.archTop=11.2,g.rotY=0):g.half=[12,10.5,12];let v=g,y=Math.max(2,n.roomCount-o.length),b=[];for(let e=0;e<y+2&&b.length<y;e++){let e=o.filter(e=>e.id>0&&e.role!==`portal`),t=e[Math.floor(i()*e.length)];if(!t)break;let n=Kc.filter(e=>!a.has(qc(t.gx+e.dx,t.gy+e.dy,t.gz+e.dz)));if(n.length===0)continue;let r=n[Math.floor(i()*n.length)],s=b.length===0?`seal`:`cache`,c=d(t.gx+r.dx,t.gy+r.dy,t.gz+r.dz,s,t.depth+1,t.id);f(t,c,r),b.push(c)}let x=o.find(e=>e.role===`seal`);x||(x=o[Math.max(1,Math.floor(o.length/2))],x.role=`seal`,c?(x.cheyenneShape=`cheyenne_cmd`,x.half=[14.5,6.5,14.5],x.floorH=6.5,x.archTop=11.2,x.rotY=0):x.half=[11.2,9.6,11.2]);let S=o.filter(e=>e.role===`cache`),C={type:`none`},w=[x.pos[0],x.pos[1],x.pos[2]];if(n.floor===2){let e=(e,t)=>Kc.find(n=>n.dx===e&&n.dy===0&&n.dz===t),t=[x,...o.filter(e=>e.id!==p.id&&e.role!==`portal`&&e.id!==x.id)],n=null,r=[[1,1],[1,-1],[-1,1],[-1,-1]];for(let i of t){for(let[t,o]of r){let r=[i.gx+t,i.gy,i.gz],s=[i.gx+t,i.gy,i.gz+o],c=[i.gx,i.gy,i.gz+o];if(!a.has(qc(...r))&&!a.has(qc(...s))&&!a.has(qc(...c))){let l=a.has(qc(s[0]+t,s[1],s[2]))?a.has(qc(s[0],s[1],s[2]+o))?null:e(0,o):e(t,0);if(!l)continue;let u=i,p=d(r[0],r[1],r[2],`normal`,u.depth+1,u.id),m=d(s[0],s[1],s[2],`normal`,p.depth+1,p.id),h=d(c[0],c[1],c[2],`normal`,m.depth+1,m.id);for(let e of[p,m,h])e.half=[9.8,8.6,9.8],e.hasPillars=!1;f(u,p,e(t,0)),f(p,m,e(0,o)),f(m,h,e(-t,0));let g=e(0,-o);h.portals[g.key]=!0,u.portals[g.opp]=!0;let _={id:-1,fromId:h.id,toId:u.id,axis:g.axis,dirKey:g.key,pos:[(h.pos[0]+u.pos[0])*.5,u.pos[1],(h.pos[2]+u.pos[2])*.5],radius:5.1,halfLen:16},v=[m.pos[0]+l.dx*32,m.pos[1],m.pos[2]+l.dz*32],y={gx:m.gx+l.dx,gy:m.gy,gz:m.gz+l.dz,pos:v,half:[10.6,9.2,10.6],dirKey:l.key,oppKey:l.opp},b={axis:l.axis,dirKey:l.key,pos:[(m.pos[0]+v[0])*.5,m.pos[1],(m.pos[2]+v[2])*.5],radius:5.1,halfLen:16};m.portals[l.key]=!0;let x=[(u.pos[0]+m.pos[0])*.5,u.pos[1],(u.pos[2]+m.pos[2])*.5],S=[u,p,m,h].map(e=>({roomId:e.id,pos:[...e.pos],ang:Math.atan2(e.pos[2]-x[2],e.pos[0]-x[0])})).sort((e,t)=>e.ang-t.ang).map((e,t)=>({idx:t,roomId:e.roomId,pos:e.pos,bayLabel:`BAY 0${t+1}`}));w=[...v],n={type:`five_corner`,ringCenter:x,corners:S,closingTunnel:_,bay5HostRoomId:m.id,bay5DirKey:l.key,bay5Room:y,bay5Tunnel:b,drillCornerPos:[...S[0].pos],outerHintPos:[...m.pos],turnCount:0,sectorPhase:0,unlockedBay5:!1};break}}if(n)break}n&&(C=n)}else if(n.floor===3){x.half=[16,12.5,16],x.hasPillars=!1;let e=[x.pos[0],x.pos[1],x.pos[2]],t=[5e3,0,0],n=[e[0]+t[0],e[1],e[2]],r=[24,18,28],i=[n[0],n[1],n[2]+18];w=[n[0],n[1],n[2]-10],C={type:`monolith_portal`,roomId:x.id,doorPos:e,doorNormal:[0,0,1],doorHalf:[4.2,5.4],doorHalfThick:1.05,portalOffset:t,vaultPos:n,vaultHalf:r,returnDoorPos:i,outerHintPos:[e[0],e[1],e[2]+5.5]}}else if(n.floor===4){v.role=`normal`;let e=o[1];for(let t of o)t.id>0&&t.gz<e.gz&&(e=t);let t=Kc.find(e=>e.key===`nz`),n=d(e.gx,e.gy,e.gz-1,`normal`,e.depth+1,e.id),r=d(e.gx,e.gy,e.gz-2,`normal`,n.depth+1,n.id),i=d(e.gx,e.gy,e.gz-3,`portal`,r.depth+1,r.id);for(let e of[n,r])e.half=[7.2,7.2,16],e.hasPillars=!1,e.hasLavaFloor=!1,e.isKleinSegment=!0;i.half=[12,10.5,12],f(e,n,t),f(n,r,t),f(r,i,t),v=i;let a=e.pos[2],s=i.pos[2];C={type:`klein_corridor`,entryRoomId:e.id,portalRoomId:i.id,segmentRoomIds:[n.id,r.id],centerXY:[e.pos[0],e.pos[1]],zStart:a,zEnd:s,length:Math.abs(a-s),corridorPos:[e.pos[0],e.pos[1],(a+s)*.5],corridorHalfLen:Math.abs(a-s)*.5,corridorRadius:6.2}}let T=[],E=o.filter(e=>e.id!==p.id&&!e.isKleinSegment);for(let e=0;e<n.enemyCount;e++){let t=E[e%E.length],r=i()*Math.PI*2,a=2.6+i()*2.2,o=t.pos[0]+Math.cos(r)*a,s=t.pos[1]+(i()-.5)*3,c=t.pos[2]+Math.sin(r)*a,l=0;l=n.floor===1?+(e%3==0):n.floor===2?e>=n.enemyCount-2?2:e%2:e===0?1:2;let u=l===2?78:l===1?56:42;T.push({id:e,pos:[o,s,c],home:[o,s,c],hp:u,maxHp:u,type:l,r:l===2?2:l===1?1.85:1.55,alive:!0,fireT:1.6+i()*1.8,hitT:0,phase:i()*Math.PI*2})}let D=S.map((e,t)=>({id:t,pos:[e.pos[0],e.pos[1],e.pos[2]],collected:!1,shieldRestore:40,orbsGrant:4})),O=[],k=[];if(n.floor>=3){let e=n.floor>=4?2:1;for(let t of o){if(t.isKleinSegment)continue;let[r,a,o]=t.pos,[s,c,l]=t.half,u=[];t.portals.nx||u.push([r-s+.9,a+(i()-.5)*c*.7,o+(i()-.5)*l*.6]),t.portals.px||u.push([r+s-.9,a+(i()-.5)*c*.7,o+(i()-.5)*l*.6]),t.portals.nz||u.push([r+(i()-.5)*s*.6,a+(i()-.5)*c*.7,o-l+.9]),t.portals.pz||u.push([r+(i()-.5)*s*.6,a+(i()-.5)*c*.7,o+l-.9]);for(let t=0;t<Math.min(e,u.length);t++){let e=Math.floor(i()*u.length),t=u.splice(e,1)[0];O.push({pos:t,radius:(n.floor>=4?1.55:1.15)+i()*.4,phase:i()*Math.PI*2})}let d=i()<.5?-1:1,f=i()<.5?-1:1;k.push({start:[r+d*s*.88,a+c*.86,o+f*l*.45],mid:[r+d*s*.62,a+(i()-.3)*c*.45,o+f*l*.64],end:[r+d*s*.86,a-c*.75,o+f*l*.82],radius:.28+(n.floor>=4?.14:0),phase:i()*Math.PI*2})}}let A=[v.pos[0],v.pos[1],v.pos[2]];return{floor:n.floor,seed:r,theme:n,isBossFloor:!1,anomaly:C,rooms:o,tunnels:s,startPos:c?[p.pos[0],p.pos[1]-1.2,p.pos[2]+11.5]:[p.pos[0],p.pos[1],p.pos[2]+3],startFwd:[0,0,-1],sealRoomId:x.id,sealPos:w,sealMaxHp:75+n.floor*20,portalRoomId:v.id,portalPos:A,enemies:T,pickups:D,wallEyes:O,tendrils:k,boss:null}}function Yc(e,t,n){let r={id:0,gx:0,gy:0,gz:0,pos:[0,0,0],half:[10,9.5,10],role:`start`,depth:0,parentId:-1,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!0},hasPillars:!1,hasLavaFloor:!1,hasBraziers:!0},i={id:1,gx:0,gy:0,gz:-2,pos:[0,0,-70],half:[55,55,55],role:`boss`,depth:1,parentId:0,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!0,nz:!1},hasPillars:!1,hasLavaFloor:!0,hasBraziers:!0},a={id:0,fromId:0,toId:1,axis:`z`,dirKey:`nz`,pos:[0,0,-12.5],radius:6.4,halfLen:6.5,hasTurbine:!1},o=[{id:0,pos:[-20,6,-54],home:[-20,6,-54],hp:80,maxHp:80,type:2,r:2,alive:!0,fireT:2.2,hitT:0,phase:.7},{id:1,pos:[20,-6,-56],home:[20,-6,-56],hp:80,maxHp:80,type:2,r:2,alive:!0,fireT:2.8,hitT:0,phase:2.3},{id:2,pos:[0,14,-44],home:[0,14,-44],hp:80,maxHp:80,type:2,r:2,alive:!0,fireT:3.1,hitT:0,phase:4.1}],s=[{id:0,pos:[-26,-8,-42],collected:!1,shieldRestore:50,orbsGrant:5},{id:1,pos:[26,-8,-42],collected:!1,shieldRestore:50,orbsGrant:5}],c=[{pos:[-53,12,-52],radius:3.2,phase:.4},{pos:[53,12,-52],radius:3.2,phase:1.9},{pos:[-53,-10,-84],radius:3.6,phase:3.2},{pos:[53,-10,-84],radius:3.6,phase:4.7},{pos:[-16,52.5,-70],radius:3.4,phase:2.6},{pos:[16,52.5,-70],radius:3.4,phase:5.1}],l=[{start:[-52,42,-46],mid:[-34,16,-56],end:[-52,-32,-62],radius:.72,phase:.2},{start:[52,42,-46],mid:[34,16,-56],end:[52,-32,-62],radius:.72,phase:1.7},{start:[-52,38,-94],mid:[-34,8,-86],end:[-52,-36,-82],radius:.78,phase:3.1},{start:[52,38,-94],mid:[34,8,-86],end:[52,-36,-82],radius:.78,phase:4.6}],u={name:`ARCHON MALAKOR // LIVING CORE WARDEN`,pos:[0,2,-68],home:[0,2,-68],hp:420,maxHp:420,r:5.8,alive:!0,phase:1,fireT:1.5,novaT:4.2,hitT:0,orbitAng:n()*Math.PI*2};return{floor:e.floor,seed:t,theme:e,isBossFloor:!0,anomaly:{type:`escher_cube`,center:[0,0,-70],half:[55,55,55],cubeSize:110},rooms:[r,i],tunnels:[a],startPos:[0,0,3],startFwd:[0,0,-1],sealRoomId:-1,sealPos:null,sealMaxHp:0,portalRoomId:1,portalPos:[0,0,-116],enemies:o,pickups:s,wallEyes:c,tendrils:l,boss:u}}function Xc(e,t,n,r,i,a){let o=Math.abs(e)-r,s=Math.abs(t)-i,c=Math.abs(n)-a;return Math.hypot(Math.max(o,0),Math.max(s,0),Math.max(c,0))+Math.min(Math.max(o,Math.max(s,c)),0)}function Zc(e,t,n,r,i,a){let o,s,c;r===`x`?(o=Math.abs(t),s=Math.abs(n),c=Math.abs(e)-a):r===`y`?(o=Math.abs(e),s=Math.abs(n),c=Math.abs(t)-a):(o=Math.abs(e),s=Math.abs(t),c=Math.abs(n)-a);let l=Math.max(o,Math.max(s,(o+s)*.70710678))-i;return Math.hypot(Math.max(l,0),Math.max(c,0))+Math.min(Math.max(l,c),0)}function Qc(e,t){let n=t[0],r=t[1],i=t[2],a=1e9;for(let t=0;t<e.rooms.length;t++){let o=e.rooms[t],s=Xc(n-o.pos[0],r-o.pos[1],i-o.pos[2],o.half[0],o.half[1],o.half[2]);s<a&&(a=s)}for(let t=0;t<e.tunnels.length;t++){let o=e.tunnels[t],s=Zc(n-o.pos[0],r-o.pos[1],i-o.pos[2],o.axis,o.radius,o.halfLen);s<a&&(a=s)}let o=e.anomaly;if(o&&o.type!==`none`){if(o.type===`five_corner`){if(o.closingTunnel){let e=o.closingTunnel,t=Zc(n-e.pos[0],r-e.pos[1],i-e.pos[2],e.axis,e.radius,e.halfLen);t<a&&(a=t)}if(o.bay5Room){let e=o.bay5Room,t=Xc(n-e.pos[0],r-e.pos[1],i-e.pos[2],e.half[0],e.half[1],e.half[2]);t<a&&(a=t)}if(o.bay5Tunnel){let e=o.bay5Tunnel,t=Zc(n-e.pos[0],r-e.pos[1],i-e.pos[2],e.axis,e.radius,e.halfLen);t<a&&(a=t)}}else if(o.type===`monolith_portal`&&o.vaultPos&&o.vaultHalf){let e=Xc(n-o.vaultPos[0],r-o.vaultPos[1],i-o.vaultPos[2],o.vaultHalf[0],o.vaultHalf[1],o.vaultHalf[2]);e<a&&(a=e)}else if(o.type===`klein_corridor`&&o.corridorPos){let e=Zc(n-o.corridorPos[0],r-o.corridorPos[1],i-o.corridorPos[2],`z`,o.corridorRadius||6.2,(o.corridorHalfLen||48)+14);e<a&&(a=e)}}return-a}var $c=`cc_a51_controls_v1`,el=Object.freeze([`first_person`,`third_person_chase`,`third_person_wide`,`third_person_orbit`]),tl=Object.freeze({first_person:`1ST PERSON COCKPIT`,third_person_chase:`3RD PERSON CHASE`,third_person_wide:`3RD PERSON WIDE`,third_person_orbit:`3RD PERSON ORBIT`}),nl=Object.freeze({lookMode:`tethered`,invertY:!1,sensitivity:1,autoLevel:!1,medium:0,cameraMode:`first_person`,chaseDist:7.2,chaseHeight:1.85,camStiffness:11.5,camFov:74,camRollLock:!1,speedFovKick:!0});function rl(e){if(e==null||e===``)return 1;let t=Number(e);return Number.isFinite(t)?Math.max(.4,Math.min(2,Math.round(t*20)/20)):1}function il(e){if(e==null||e===``)return nl.chaseDist;let t=Number(e);return Number.isFinite(t)?Math.max(4,Math.min(14,Math.round(t*100)/100)):nl.chaseDist}function al(e){if(e==null||e===``)return nl.chaseHeight;let t=Number(e);return Number.isFinite(t)?Math.max(.6,Math.min(4.5,Math.round(t*100)/100)):nl.chaseHeight}function ol(e){if(e==null||e===``)return nl.camStiffness;let t=Number(e);return Number.isFinite(t)?Math.max(4,Math.min(22,Math.round(t*100)/100)):nl.camStiffness}function sl(e){if(e==null||e===``)return nl.camFov;let t=Number(e);return Number.isFinite(t)?Math.max(60,Math.min(100,Math.round(t))):nl.camFov}function cl(e){let t=el.indexOf(e);return t<0?el[0]:el[(t+1)%el.length]}function ll(e){let t=e&&typeof e==`object`?e:{};return{lookMode:t.lookMode===`locked`?`locked`:`tethered`,invertY:!!t.invertY,sensitivity:rl(t.sensitivity??nl.sensitivity),autoLevel:!!t.autoLevel,medium:Number.isInteger(t.medium)&&t.medium>=0&&t.medium<=4?t.medium:0,cameraMode:el.includes(t.cameraMode)?t.cameraMode:nl.cameraMode,chaseDist:il(t.chaseDist??nl.chaseDist),chaseHeight:al(t.chaseHeight??nl.chaseHeight),camStiffness:ol(t.camStiffness??nl.camStiffness),camFov:sl(t.camFov??nl.camFov),camRollLock:t.camRollLock===void 0?nl.camRollLock:!!t.camRollLock,speedFovKick:t.speedFovKick===void 0?nl.speedFovKick:!!t.speedFovKick}}function ul(e=typeof localStorage<`u`?localStorage:null){try{if(!e||typeof e.getItem!=`function`)return{...nl};let t=e.getItem($c);return t?ll(JSON.parse(t)):{...nl}}catch{return{...nl}}}function dl(e,t=typeof localStorage<`u`?localStorage:null){let n=ll(e);try{t&&typeof t.setItem==`function`&&t.setItem($c,JSON.stringify(n))}catch{}return n}function fl(e,t,{invertY:n=!1,sensitivity:r=1,deadzone:i=.085,maxRadius:a=.88}={}){let o=Math.hypot(e,t);if(o<=i)return{yawRate:0,pitchRate:0,deflected:!1,clampedX:e,clampedY:t,mag:0};let s=Math.min(o,a),c=e/o,l=t/o,u=Math.max(0,Math.min(1,(s-i)/Math.max(.01,a-i))),d=u*(.42+.58*u)*rl(r),f=n?1:-1;return{yawRate:-c*d*1.15,pitchRate:l*f*d*1.05,deflected:!0,clampedX:c*s,clampedY:l*s,mag:u}}function pl(e,t,{invertY:n=!1,sensitivity:r=1,baseScale:i=.0024}={}){let a=rl(r)*i,o=n?1:-1;return{dPitch:t*o*a,dYaw:-e*a,walkYawDelta:e*a,walkPitchDelta:t*o*a}}function ml(e,t,n=.15){let r=Number.isFinite(e)?e:0,i=Number.isFinite(t)?t:0,a=Math.hypot(r,i);if(a<=n)return{x:0,y:0,mag:0};let o=Math.min(1,(a-n)/(1-n)),s=o*(.45+.55*o);return{x:r/a*s,y:i/a*s,mag:o}}function hl(e,t,n=.25){if(!e||!e.buttons||!e.buttons[t])return!1;let r=e.buttons[t];return!!(r.pressed||typeof r.value==`number`&&r.value>n)}function gl(e,{invertY:t=!1,sensitivity:n=1}={}){let r=null;if(e)for(let t=0;t<e.length;t++){let n=e[t];if(n&&n.connected){r=n;break}}if(!r)return{connected:!1,id:``,thrust:0,strafe:0,vert:0,yaw:0,pitch:0,roll:0,firePrimary:!1,fireOrb:!1,flare:!1,cycleMedium:!1,toggleAutoLevel:!1,toggleInvertY:!1,toggleOptions:!1,confirm:!1};let i=r.axes||[],a=ml(i[0]||0,i[1]||0,.15),o=ml(i[2]||0,i[3]||0,.14),s=rl(n),c=t?1:-1,l=hl(r,0),u=hl(r,1),d=hl(r,2),f=hl(r,3),p=hl(r,4),m=hl(r,5),h=hl(r,6,.22),g=hl(r,7,.22),_=hl(r,9),v=hl(r,12),y=hl(r,13);return{connected:!0,id:String(r.id||`GAMEPAD`).slice(0,32),thrust:-a.y,strafe:a.x,vert:!!l-+!!u,yaw:-o.x*1.15*s,pitch:o.y*c*1.08*s,roll:!!p-+!!m,firePrimary:g,fireOrb:h,flare:f,cycleMedium:d,toggleAutoLevel:v,toggleInvertY:y,toggleOptions:_,confirm:l}}var _l=Object.freeze({FIRST_PERSON:`first_person`,CHASE:`third_person_chase`,WIDE:`third_person_wide`,ORBIT:`third_person_orbit`}),vl=Object.freeze({[_l.FIRST_PERSON]:Object.freeze({distScale:0,heightScale:0,lookAheadDist:16,lookAheadUp:0,fovOffset:0,velLagScale:0,stiffnessScale:1}),[_l.CHASE]:Object.freeze({distScale:1,heightScale:1,lookAheadDist:14,lookAheadUp:.35,fovOffset:0,velLagScale:.055,stiffnessScale:1}),[_l.WIDE]:Object.freeze({distScale:1.38,heightScale:1.22,lookAheadDist:16.5,lookAheadUp:.45,fovOffset:4,velLagScale:.07,stiffnessScale:.88}),[_l.ORBIT]:Object.freeze({distScale:1.15,heightScale:.35,lookAheadDist:0,lookAheadUp:0,fovOffset:0,velLagScale:0,stiffnessScale:1,idleYawSpeed:.32,minDist:3.5,maxDist:18,minPitch:-1.15,maxPitch:1.15})});function yl(e,t,n){return e<t?t:e>n?n:e}function bl(e,t,n){return[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n]}function xl(e,t){return!Array.isArray(e)||e.length<3?[t[0],t[1],t[2]]:[Number.isFinite(e[0])?e[0]:t[0],Number.isFinite(e[1])?e[1]:t[1],Number.isFinite(e[2])?e[2]:t[2]]}function Sl(e,t){let n=xl(e,t),r=Math.hypot(n[0],n[1],n[2]);return r<1e-6?[t[0],t[1],t[2]]:[n[0]/r,n[1]/r,n[2]/r]}function Cl(e){let t=Sl(e?.fwd,[0,0,-1]),n=Sl(e?.up,[0,1,0]),r=$.cross(t,n);if($.len(r)<1e-5){let e=Math.abs(t[1])<.9?[0,1,0]:[1,0,0];r=$.cross(t,e)}r=$.norm(r);let i=$.norm($.cross(r,t));return{fwd:t,right:r,up:i}}function wl(e,t,n=[0,1,0]){let r=Sl(e,[0,0,-1]),i=$.cross(r,t);if($.len(i)<1e-5&&(i=$.cross(r,n)),$.len(i)<1e-5){let e=Math.abs(r[1])<.9?[0,1,0]:[1,0,0];i=$.cross(r,e)}i=$.norm(i);let a=$.norm($.cross(i,r));return{fwd:r,right:i,up:a}}function Tl(e,t){let n=$.len(e);if(n<=t||n<1e-6)return[e[0],e[1],e[2]];let r=t/n;return[e[0]*r,e[1]*r,e[2]*r]}function El(e=[0,0,0],t=null){let n=xl(e,[0,0,0]),r=Cl(t);return{pos:n,lookAt:$.add(n,$.scale(r.fwd,14)),up:[...r.up],right:[...r.right],fwd:[...r.fwd],currentDist:nl.chaseDist,currentFov:nl.camFov,orbitYaw:0,orbitPitch:.22,orbitZoomOffset:0,velLag:[0,0,0],initialized:!1,_wallLimit:1/0}}function Dl(e,t,n,r=.85,i=20){let a=xl(e,[0,0,0]),o=xl(t,a);if(typeof n!=`function`)return{pos:o,clampedFrac:1,hitWall:!1};let s=$.sub(o,a);if($.len(s)<1e-5)return{pos:o,clampedFrac:1,hitWall:!1};let c=Math.max(4,Math.floor(Number.isFinite(i)?i:20)),l=Number.isFinite(r)?Math.max(.05,r):.85,u=e=>[a[0]+s[0]*e,a[1]+s[1]*e,a[2]+s[2]*e],d=0;for(let e=1;e<=c;e++){let t=e/c,r=n(u(t));if(!Number.isFinite(r)||r<l){let e=d,r=t;for(let t=0;t<4;t++){let t=.5*(e+r),i=n(u(t));Number.isFinite(i)&&i>=l?e=t:r=t}return{pos:u(e),clampedFrac:e,hitWall:!0}}d=t}return{pos:o,clampedFrac:1,hitWall:!1}}function Ol(e,t,n){let r=$.dot(t.up,e),i=$.sub(t.up,$.scale(e,r)),a=$.len(i)>1e-5?$.norm(i):wl(e,t.up).up;if(!n)return a;let o=yl((Math.max(Math.abs(e[1]),Math.abs(t.fwd[1]))-.72)/(.92-.72),0,1),s=1-o*o*(3-2*o);if(s<=1e-4)return a;let c=[-e[0]*e[1],1-e[1]*e[1],-e[2]*e[1]],l=$.len(c);if(l<1e-4)return a;let u=$.scale(c,1/l);if(s>=.999)return u;let d=[a[0]*(1-s)+u[0]*s,a[1]*(1-s)+u[1]*s,a[2]*(1-s)+u[2]*s];return $.len(d)<1e-4?a:$.norm(d)}function kl(e,t,n,r,i,a,o){if((typeof e._wallLimit!=`number`||Number.isNaN(e._wallLimit))&&(e._wallLimit=1/0),!i)return e._wallLimit=t?n:1/0,Math.min(n,e._wallLimit);if(t){if(n<e._wallLimit)e._wallLimit=n;else{let t=Math.max(4.5,Math.min(a*.72,9)),r=1-Math.exp(-t*o);e._wallLimit+=(n-e._wallLimit)*r}}else if(Number.isFinite(e._wallLimit)){let t=Math.max(n,r),i=Math.max(4.5,Math.min(a*.72,9)),s=1-Math.exp(-i*o);e._wallLimit+=(t-e._wallLimit)*s,Math.abs(t-e._wallLimit)<.02&&(e._wallLimit=1/0)}return Math.min(n,e._wallLimit)}function Al({camState:e,shipPos:t,shipVel:n=[0,0,0],shipBasis:r,prefs:i=nl,dt:a=.016,sdfFn:o=null,orbitDelta:s=null}={}){let c=e||El(t,r),l=xl(t,[0,0,0]),u=xl(n,[0,0,0]),d=Cl(r),f=ll(i),p=Number.isFinite(a)?yl(a,0,.1):.016,m=f.cameraMode,h=vl[m]||vl[_l.CHASE],g=sl(f.camFov),_=yl(Math.max(0,$.dot(u,d.fwd))/18,0,1),v=f.speedFovKick?8.5*_**1.2:0,y=g+h.fovOffset+v,b=c.initialized?1-Math.exp(-8*p):1;if(c.currentFov=c.initialized?c.currentFov+(y-c.currentFov)*b:y,m===_l.FIRST_PERSON){let e=$.add(l,$.scale(d.fwd,h.lookAheadDist));return c.pos=[...l],c.lookAt=[...e],c.fwd=[...d.fwd],c.right=[...d.right],c.up=[...d.up],c.currentDist=0,c.velLag=[0,0,0],c._wallLimit=1/0,c.initialized=!0,{pos:[...l],lookAt:[...e],up:[...d.up],right:[...d.right],fwd:[...d.fwd],fov:c.currentFov,wallPullFrac:1,isThirdPerson:!1}}let x=il(f.chaseDist),S=al(f.chaseHeight),C=ol(f.camStiffness)*h.stiffnessScale,w=!!c.initialized,T=.9;if(m===_l.ORBIT){let e=s&&Number.isFinite(s.dYaw)?s.dYaw:0,t=s&&Number.isFinite(s.dPitch)?s.dPitch:0,n=s&&Number.isFinite(s.dZoom)?s.dZoom:0;Math.abs(e)>1e-6?c.orbitYaw+=e:c.orbitYaw+=h.idleYawSpeed*p,c.orbitPitch=yl(c.orbitPitch+t,h.minPitch,h.maxPitch),Number.isFinite(c.orbitZoomOffset)||(c.orbitZoomOffset=0);let r=yl(x*h.distScale+c.orbitZoomOffset+n,h.minDist,h.maxDist);c.orbitZoomOffset=r-x*h.distScale;let i=Math.cos(c.orbitPitch),a=Math.sin(c.orbitPitch),u=Math.sin(c.orbitYaw),f=Math.cos(c.orbitYaw),m=[l[0]+u*i*r,l[1]+a*r,l[2]+f*i*r],g=w?1-Math.exp(-C*p):1,_=w?bl(c.pos,m,g):m,v=$.sub(_,l),y=$.len(v),b=y>1e-5?$.scale(v,1/y):[u*i,a,f*i],S=Dl(l,_,o,T,20),E=y*S.clampedFrac,D=kl(c,S.hitWall,E,r,w,C,p),O=y>1e-5?$.add(l,$.scale(b,D)):[...l];if(typeof o==`function`&&D>1e-4){let e=o(O);(!Number.isFinite(e)||e<T)&&(O=Dl(l,O,o,T,8).pos,D=$.len($.sub(O,l)),c._wallLimit=Math.min(c._wallLimit,D))}let k=[...l],A=$.sub(k,O),j=wl($.len(A)>1e-5?$.norm(A):[...d.fwd],[0,1,0],d.up),M=y>1e-5?yl(D/y,0,1):1;return c.pos=[...O],c.lookAt=[...k],c.fwd=[...j.fwd],c.right=[...j.right],c.up=[...j.up],c.currentDist=D,c.velLag=[0,0,0],c.initialized=!0,{pos:[...O],lookAt:[...k],up:[...j.up],right:[...j.right],fwd:[...j.fwd],fov:c.currentFov,wallPullFrac:M,isThirdPerson:!0}}let E=x*h.distScale,D=S*h.heightScale,O=E*.24,k=Tl($.scale(u,h.velLagScale),O),A=Math.max(3.5,Math.min(C*.55,7.5)),j=w?1-Math.exp(-A*p):1;c.velLag=w?bl(xl(c.velLag,[0,0,0]),k,j):k;let M=[l[0]-d.fwd[0]*E+d.up[0]*D-c.velLag[0],l[1]-d.fwd[1]*E+d.up[1]*D-c.velLag[1],l[2]-d.fwd[2]*E+d.up[2]*D-c.velLag[2]],N=$.len($.sub(M,l)),P=w?1-Math.exp(-C*p):1,F=w?bl(c.pos,M,P):M,ee=$.sub(F,l),I=$.len(ee),L=I>1e-5?$.scale(ee,1/I):$.scale(d.fwd,-1),te=Dl(l,F,o,T,20),ne=I*te.clampedFrac,R=kl(c,te.hitWall,ne,N,w,C,p),z=I>1e-5?$.add(l,$.scale(L,R)):[...l];if(typeof o==`function`&&R>1e-4){let e=o(z);(!Number.isFinite(e)||e<T)&&(z=Dl(l,z,o,T,8).pos,R=$.len($.sub(z,l)),c._wallLimit=Math.min(c._wallLimit,R))}let B=[l[0]+d.fwd[0]*h.lookAheadDist+d.up[0]*h.lookAheadUp,l[1]+d.fwd[1]*h.lookAheadDist+d.up[1]*h.lookAheadUp,l[2]+d.fwd[2]*h.lookAheadDist+d.up[2]*h.lookAheadUp],V=$.sub(B,z),re=$.len(V)>1e-5?$.norm(V):[...d.fwd],ie=Ol(re,d,f.camRollLock),ae;if(!w)ae=ie;else{let e=Sl(c.up,ie);$.dot(e,ie)<-.98&&(e=Sl($.add(e,$.scale(d.right,.2)),ie));let t=1-Math.exp(-C*p);ae=Sl(bl(e,ie,t),ie)}let oe=wl(re,ae,d.up),se=I>1e-5?yl(R/I,0,1):1;return c.pos=[...z],c.lookAt=[...B],c.fwd=[...oe.fwd],c.right=[...oe.right],c.up=[...oe.up],c.currentDist=R,c.initialized=!0,{pos:[...z],lookAt:[...B],up:[...oe.up],right:[...oe.right],fwd:[...oe.fwd],fov:c.currentFov,wallPullFrac:se,isThirdPerson:!0}}function jl(e,t,n,r){if(!e)return e;let i=Number.isFinite(t)?t:0,a=Number.isFinite(n)?n:0,o=Number.isFinite(r)?r:0;return Array.isArray(e.pos)&&(e.pos=[e.pos[0]+i,e.pos[1]+a,e.pos[2]+o]),Array.isArray(e.lookAt)&&(e.lookAt=[e.lookAt[0]+i,e.lookAt[1]+a,e.lookAt[2]+o]),e}function Ml(e,t,n,r,i=!1){if(!e)return e;let a=Number.isFinite(r)?r:Array.isArray(t)&&Array.isArray(n)?n[2]-t[2]:0,o=Array.isArray(t)&&Array.isArray(n)?n[0]-t[0]:0,s=Array.isArray(t)&&Array.isArray(n)?n[1]-t[1]:0;return Array.isArray(e.pos)&&(e.pos=[e.pos[0]+o,e.pos[1]+s,e.pos[2]+a]),Array.isArray(e.lookAt)&&(e.lookAt=[e.lookAt[0]+o,e.lookAt[1]+s,e.lookAt[2]+a]),e}function Nl({shipPos:e,shipBasis:t,maxDist:n=90,sdfFn:r=null,targets:i=[]}={}){let a=xl(e,[0,0,0]),o=Sl(t?.fwd,[0,0,-1]),s=Math.max(1,Number.isFinite(n)?n:90),c=!1,l=s;if(typeof r==`function`){let e=.35,t=0,n=Math.min(.5,s);for(let i=0;i<96;i++){let i=r($.add(a,$.scale(o,n)));if(!Number.isFinite(i))break;if(i<=e){let i=t,s=n;for(let t=0;t<4;t++){let t=.5*(i+s),n=r($.add(a,$.scale(o,t)));Number.isFinite(n)&&n>e?i=t:s=t}l=s,c=!0;break}if(n>=s)break;t=n;let u=Math.max(.25,Math.min((i-e)*.75,2.2));n=Math.min(s,n+u)}}let u=c?l:s,d=null,f=1/0,p=1/0;if(Array.isArray(i))for(let e=0;e<i.length;e++){let t=i[e];if(!t||t.alive===!1||t.active===!1)continue;let n=t.pos||t.center;if(!Array.isArray(n)||n.length<3||!Number.isFinite(n[0])||!Number.isFinite(n[1])||!Number.isFinite(n[2]))continue;let r=[n[0],n[1],n[2]],s=$.sub(r,a),c=$.dot(s,o);if(c<=.5||c>u+4)continue;let l=(Number.isFinite(t.radius)?Math.max(.25,t.radius):1.8)+Math.min(1.6,.45+c*.015),m=$.dot(s,s),h=Math.max(0,m-c*c);if(h>l*l)continue;let g=Math.sqrt(Math.max(0,l*l-h)),_=Math.max(.5,c-g);_<=u&&_<f&&(f=_,p=Math.sqrt(m),d=[r[0],r[1],r[2]])}return d?{point:d,dist:p,hitKind:`target`}:c?{point:$.add(a,$.scale(o,l)),dist:l,hitKind:`wall`}:{point:$.add(a,$.scale(o,s)),dist:s,hitKind:`horizon`}}var Pl=Object.freeze({hullMetallic:.86,hullRoughness:.28,hullWear:.32,cupolaOpacity:.72,ampGlow:1,bankSpring:1}),Fl=Object.freeze({cheyenne:{keyDir:[.35,.9,.28],keyCol:[1.35,1.42,1.52],fillDir:[-.65,.42,-.62],fillCol:[.46,.62,.82],bounceCol:[.3,.38,.48],envTop:[.76,.84,.96],envHorizon:[.22,.28,.36],envBottom:[.14,.17,.21],accentCol:[.26,.88,1]},volcanic:{keyDir:[.25,.86,.44],keyCol:[.95,.78,.64],fillDir:[-.6,-.35,-.7],fillCol:[1.25,.42,.16],bounceCol:[1.15,.36,.12],envTop:[.34,.36,.44],envHorizon:[.42,.2,.14],envBottom:[.85,.26,.08],accentCol:[.34,.86,1]},ossuary:{keyDir:[.45,.82,.35],keyCol:[1.38,1.02,.62],fillDir:[-.72,.25,-.64],fillCol:[.68,.48,.32],bounceCol:[.58,.36,.2],envTop:[.66,.54,.38],envHorizon:[.34,.24,.18],envBottom:[.26,.16,.12],accentCol:[.38,.92,.86]},livingCore:{keyDir:[.3,.88,.36],keyCol:[1.28,.56,.88],fillDir:[-.68,.22,-.7],fillCol:[.26,.94,.78],bounceCol:[.82,.22,.54],envTop:[.52,.24,.58],envHorizon:[.28,.14,.32],envBottom:[.46,.14,.36],accentCol:[.2,.98,.78]}}),Il=`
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
`,Ll=`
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
`,Rl=`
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
`,zl=`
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
`,Bl=`
varying vec3 vLocalPos;
varying vec2 vUv;
void main() {
  vLocalPos = position;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,Vl=`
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
`,Hl=`
varying vec3 vLocalPos;
varying vec2 vUv;
void main() {
  vLocalPos = position;
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,Ul=`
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
`,Wl=`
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
`,Gl=`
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
`,Kl=`
varying vec2 vUv;
varying vec3 vLocalPos;
void main() {
  vUv = uv;
  vLocalPos = position;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`,ql=`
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
`,Jl=`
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
`,Yl=`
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
`;function Xl(){let e=new ai([new G(1.482,.016),new G(1.524,.017),new G(1.55,.025),new G(1.546,.043),new G(1.512,.064),new G(1.43,.09),new G(1.31,.122),new G(1.17,.16),new G(1.03,.2),new G(.972,.222),new G(.95,.244),new G(.895,.286),new G(.844,.324),new G(.816,.346),new G(.774,.344),new G(.754,.312)],96);return e.computeVertexNormals(),e}function Zl(){let e=new ai([new G(0,-.314),new G(.32,-.31),new G(.46,-.296),new G(.68,-.274),new G(.88,-.248),new G(1.06,-.204),new G(1.24,-.148),new G(1.395,-.092),new G(1.508,-.056),new G(1.546,-.039),new G(1.55,-.024),new G(1.522,-.017),new G(1.482,-.016)],96);return e.computeVertexNormals(),e}function Ql(){let e=new ai([new G(1.484,-.019),new G(1.504,-.015),new G(1.514,0),new G(1.504,.015),new G(1.484,.019)],96);return e.computeVertexNormals(),e}function $l(){let e=[];for(let t=0;t<=26;t++){let n=t/26*Math.PI*.5,r=t===26?0:.778*Math.cos(n)**.93,i=.334+.386*Math.sin(n)**.88;e.push(new G(r,i))}let t=new ai(e,72);return t.computeVertexNormals(),t}function eu(){let e=new ai([new G(.848,.32),new G(.824,.344),new G(.79,.354)],96);return e.computeVertexNormals(),e}function tu(){let e=new ai([new G(0,-.44),new G(.66,-.37),new G(1.26,-.22),new G(1.615,-.025),new G(1.615,.03),new G(1.35,.165),new G(.98,.32),new G(.76,.52),new G(.42,.7),new G(0,.765)],64);return e.computeVertexNormals(),e}function nu(){let e=new ai([new G(.118,-.236),new G(.156,-.264),new G(.184,-.26),new G(.19,-.232),new G(.166,-.185),new G(.15,-.145),new G(.162,-.125),new G(.132,-.095),new G(.112,-.045),new G(.098,.02),new G(0,.032)],32);return e.computeVertexNormals(),e}function ru(e,t,n){let r=[];for(let n=0;n<=22;n++){let i=n/22,a=(i-.5)*e,o=Math.sin(i*Math.PI)*Math.PI*.41,s=.778*t*Math.cos(o)**.93,c=.332+.386*t*Math.sin(o)**.88;r.push(new K(Math.sin(a)*s,c,-Math.cos(a)*s))}return new di(new Vr(r),24,n,8,!1)}function iu(e,t=!1){e.transparent=!0,e.depthWrite=!1,e.blending=5,e.blendEquation=100,e.blendSrc=204,e.blendDst=t?201:205,e.blendEquationAlpha=100,e.blendSrcAlpha=200,e.blendDstAlpha=201}function au(e,t){return e?Array.isArray(e)||ArrayBuffer.isView(e)?t.set(e[0]||0,e[1]||0,e[2]||0):t.set(e.x||0,e.y||0,e.z||0):t}function ou(e={}){let t={...Pl,...e.style||{}},n=Fl[e.environment||`cheyenne`]||Fl.cheyenne,r={geos:[],mats:[]},i=e=>(r.geos.push(e),e),a=e=>(r.mats.push(e),e),o={uTime:{value:0},uMetallic:{value:t.hullMetallic},uRoughness:{value:t.hullRoughness},uWear:{value:t.hullWear},uCupolaOpacity:{value:t.cupolaOpacity},uAmpGlow:{value:t.ampGlow},uBoost:{value:0},uSpeed:{value:0},uDamageHeat:{value:0},uKeyLightDir:{value:new K(...n.keyDir).normalize()},uKeyLightCol:{value:new K(...n.keyCol)},uFillLightDir:{value:new K(...n.fillDir).normalize()},uFillLightCol:{value:new K(...n.fillCol)},uBounceCol:{value:new K(...n.bounceCol)},uEnvTopCol:{value:new K(...n.envTop)},uEnvHorizonCol:{value:new K(...n.envHorizon)},uEnvBottomCol:{value:new K(...n.envBottom)},uAccentCol:{value:new K(...n.accentCol)},uShieldHitDir:{value:new K(0,.25,-1).normalize()},uShieldHitTime:{value:-1},uShieldHitStrength:{value:0}};function s(e,t){let n=new Y(t);return a(new bi({vertexShader:Il,fragmentShader:Ll,side:0,uniforms:{...o,uMaterialKind:{value:e},uBaseTint:{value:new K(n.r,n.g,n.b)}}}))}let c=s(0,7305090),l=s(1,2501942),u=s(1,4937059),d=s(2,0xa86f46),f=a(new bi({vertexShader:Rl,fragmentShader:zl,side:0,uniforms:{...o}}));iu(f,!1);let p=a(new bi({vertexShader:Bl,fragmentShader:Vl,side:0,uniforms:{...o}})),m=a(new bi({vertexShader:Hl,fragmentShader:Ul,side:0,uniforms:{...o}})),h=a(new bi({vertexShader:Jl,fragmentShader:Yl,side:0,uniforms:{...o}}));iu(h,!0);let g=a(new bi({vertexShader:Wl,fragmentShader:Gl,side:0,uniforms:{uTime:o.uTime,uThrottle:{value:.35},uAmpGlow:o.uAmpGlow,uAccentCol:o.uAccentCol}})),_=new J;_.name=`S4_SportModel_Root`;let v=new J;v.name=`S4_SportModel_HullGroup`,_.add(v);let y=new X(i(Xl()),c);y.name=`S4_UpperHull`,v.add(y);let b=new X(i(Zl()),c);b.name=`S4_LowerHull`,v.add(b);let x=new X(i(Ql()),m);x.name=`S4_EquatorialPlasmaRim`,v.add(x);let S=i(new Z(.055,.044,.068));for(let e=0;e<12;e++){let t=e/12*Math.PI*2+Math.PI/12,n=new X(S,l);n.position.set(Math.sin(t)*1.505,0,-Math.cos(t)*1.505),n.rotation.y=-t,v.add(n)}let C=new X(i(new Z(.22,.036,.13)),l);C.position.set(0,.088,-1.405),C.rotation.x=-.25,v.add(C);let w=new X(i(new Z(.14,.015,.045)),g);w.position.set(0,.078,-1.462),w.rotation.x=-.25,v.add(w);let T=[Math.PI,Math.PI/3,-Math.PI/3],E=i(new Z(.165,.034,.38)),D=i(new Z(.095,.016,.31)),O=i(new Z(.128,.012,.022));for(let e=0;e<3;e++){let t=T[e],n=new J;n.position.set(Math.sin(t)*1.155,.156,-Math.cos(t)*1.155),n.rotation.y=-t,n.rotation.x=-.262;let r=new X(E,l);n.add(r);let i=new X(D,g);i.position.y=.013,n.add(i);for(let e=-2;e<=2;e++){let t=new X(O,u);t.position.set(0,.022,e*.058),n.add(t)}v.add(n)}let k=new X(i(eu()),p);k.name=`S4_AlienGlyphCollar`,v.add(k);let A=new J;A.name=`S4_CupolaInterior`,v.add(A);let j=new X(i(new kr(.752,.72,.04,48)),l);j.position.y=.312,A.add(j);for(let e of[{yaw:0,span:1.48,inset:.87},{yaw:2.02,span:1.12,inset:.86},{yaw:-2.02,span:1.12,inset:.86}]){let t=new J;t.rotation.y=e.yaw;let n=new X(i(ru(e.span,e.inset,.022)),l),r=new X(i(ru(e.span*.96,e.inset-.035,.008)),g);t.add(n,r),A.add(t)}let M=new X(i(new kr(.16,.22,.1,24)),u);M.position.y=.375,A.add(M);let N=new X(i(new oi(.095,1)),g);N.position.y=.485,A.add(N);let P=new X(i(new ui(.145,.014,10,32)),d);P.position.y=.485,P.rotation.x=Math.PI*.42,A.add(P);let F=new X(i($l()),f);F.name=`S4_CupolaDome`,F.renderOrder=4,v.add(F);let ee=new X(i(new kr(.36,.39,.036,36)),l);ee.position.y=-.312,v.add(ee);let I=new X(i(new ui(.24,.016,10,36)),d);I.position.y=-.326,I.rotation.x=Math.PI*.5,v.add(I);let L=new J,te=new X(i(new kr(.14,.24,.18,16)),l);te.scale.set(.85,1,1.85),te.position.set(0,-.255,-1.04),L.add(te);let ne=new X(i(new kr(.125,.165,.14,18)),u);ne.position.set(0,-.37,-1.14),L.add(ne);let R=new X(i(new ui(.145,.018,10,24)),d);R.rotation.x=Math.PI*.5,R.position.set(0,-.405,-1.14),L.add(R);let z=new X(i(new kr(.022,.028,.3,10)),u);z.position.set(-.145,-.295,-1.06),z.rotation.set(.45,0,-.32);let B=z.clone();B.position.x=.145,B.rotation.z=.32,L.add(z,B),v.add(L);let V=new J;V.name=`S4_ChinWeaponMount`,V.position.set(0,-.44,-1.18),typeof e.chinWeaponScale==`number`&&V.scale.setScalar(e.chinWeaponScale),v.add(V);let re=[{x:0,y:-.262,z:.72,yaw:0},{x:-.6235,y:-.262,z:-.36,yaw:2*Math.PI/3},{x:.6235,y:-.262,z:-.36,yaw:-(2*Math.PI)/3}],ie=i(new kr(.245,.268,.068,32,1,!0)),ae=i(new ui(.242,.022,10,32)),oe=i(new kr(.23,.23,.04,24)),se=i(new ui(.198,.018,10,28)),ce=i(new kr(.02,.02,.46,10)),le=i(nu()),ue=i(new ui(.162,.014,10,28)),H=i(new ui(.128,.018,12,28)),U=i(new li(.088,20,14)),de=i(new si(.56,.56)),W=i(new kr(.145,.275,.34,24,1,!0)),fe=[];for(let e=0;e<3;e++){let t=re[e],n=new J;n.name=`S4_GravityAmp_${e}`,n.position.set(t.x,t.y,t.z),v.add(n);let r=new X(ie,l);r.position.y=-.01;let i=new X(ae,u);i.rotation.x=Math.PI*.5,i.position.y=-.042;let s=new X(oe,l);s.position.y=.02,n.add(r,i,s);let f=new J;f.position.y=-.025,n.add(f);let p=new X(se,u);p.rotation.x=Math.PI*.5,p.position.y=-.04;let m=new X(ce,d);m.rotation.z=Math.PI*.5,m.position.y=-.04,f.add(p,m);let h=new J;f.add(h);let g=new X(le,c);h.add(g);let _=new X(ue,d);_.rotation.x=Math.PI*.5,_.position.y=-.132;let y=new X(ue,l);y.rotation.x=Math.PI*.5,y.scale.set(1.06,1.06,1),y.position.y=-.205,h.add(_,y);let b=a(new bi({vertexShader:Wl,fragmentShader:Gl,side:0,uniforms:{uTime:o.uTime,uThrottle:{value:.25},uAmpGlow:o.uAmpGlow,uAccentCol:o.uAccentCol}})),x=new X(H,b);x.rotation.x=Math.PI*.5,x.position.y=-.252;let S=new X(U,b);S.scale.set(1,.52,1),S.position.y=-.218,h.add(x,S);let C=a(new bi({vertexShader:Kl,fragmentShader:ql,side:2,uniforms:{uTime:o.uTime,uThrottle:{value:.25},uAmpGlow:o.uAmpGlow,uIsCone:{value:0}}}));iu(C,!0);let w=a(new bi({vertexShader:Kl,fragmentShader:ql,side:2,uniforms:{uTime:o.uTime,uThrottle:{value:.25},uAmpGlow:o.uAmpGlow,uIsCone:{value:1}}}));iu(w,!0);let T=new X(de,C);T.rotation.x=Math.PI*.5,T.position.y=-.288,T.renderOrder=6,h.add(T);let E=new X(W,w);E.position.y=-.43,E.renderOrder=5,h.add(E),fe.push({index:e,mountPos:new K(t.x,t.y,t.z),socketGroup:n,outerGimbal:f,innerGimbal:h,hornMesh:g,coreMat:b,plumeMat:C,plumeConeMat:w,plumeDisc:T,plumeCone:E,pitch:0,roll:0,throttle:.25})}let pe=new X(i(tu()),h);pe.name=`S4_ShieldEnergyShell`,pe.visible=!1,pe.renderOrder=8,v.add(pe);let me={roll:0,rollVel:0,pitch:0,pitchVel:0,bobY:0,bobYVel:0,surgeZ:0,surgeZVel:0},he=new tt,ge=new K,_e=new K,ve=new K,ye=new K;function be(e={}){return!e||typeof e!=`object`||(Number.isFinite(e.hullMetallic)&&(t.hullMetallic=Math.max(0,Math.min(1,e.hullMetallic))),Number.isFinite(e.hullRoughness)&&(t.hullRoughness=Math.max(.05,Math.min(.95,e.hullRoughness))),Number.isFinite(e.hullWear)&&(t.hullWear=Math.max(0,Math.min(1,e.hullWear))),Number.isFinite(e.cupolaOpacity)&&(t.cupolaOpacity=Math.max(.05,Math.min(1,e.cupolaOpacity))),Number.isFinite(e.ampGlow)&&(t.ampGlow=Math.max(0,Math.min(2.5,e.ampGlow))),Number.isFinite(e.bankSpring)&&(t.bankSpring=Math.max(0,Math.min(2.5,e.bankSpring))),o.uMetallic.value=t.hullMetallic,o.uRoughness.value=t.hullRoughness,o.uWear.value=t.hullWear,o.uCupolaOpacity.value=t.cupolaOpacity,o.uAmpGlow.value=t.ampGlow),{...t}}function xe(e){let t=typeof e==`string`?Fl[e]||Fl.cheyenne:e;t&&(t.keyDir&&au(t.keyDir,o.uKeyLightDir.value).normalize(),t.keyCol&&au(t.keyCol,o.uKeyLightCol.value),t.fillDir&&au(t.fillDir,o.uFillLightDir.value).normalize(),t.fillCol&&au(t.fillCol,o.uFillLightCol.value),t.bounceCol&&au(t.bounceCol,o.uBounceCol.value),t.envTop&&au(t.envTop,o.uEnvTopCol.value),t.envHorizon&&au(t.envHorizon,o.uEnvHorizonCol.value),t.envBottom&&au(t.envBottom,o.uEnvBottomCol.value),t.accentCol&&au(t.accentCol,o.uAccentCol.value))}function Se(e=[0,.25,-1],t=1){au(e,ye),ye.lengthSq()<1e-6&&ye.set(0,.25,-1),ye.normalize(),o.uShieldHitDir.value.copy(ye),o.uShieldHitTime.value=0,o.uShieldHitStrength.value=Math.max(.15,Math.min(1.6,Number(t)||1)),pe.visible=!0}function Ce(e=`lance`,t=0){let n=V.scale.x||1,r=V.position;return e===`lance`?new K(r.x+t*.26*n,r.y,r.z-1.18*n):e===`arc`?new K(r.x,r.y-.02*n,r.z-1.18*n):e===`prism`?new K(r.x+t*.14*n,r.y+.04*n,r.z-.78*n):e===`orb`?new K(r.x,r.y+.04*n,r.z-.7*n):new K(r.x,r.y,r.z-1.12*n)}function we(e,t,n,r,i,a){let o=t+((n-e)*r-t*i)*a;return[e+o*a,o]}function Te(e,n,r={}){let i=Math.max(0,Math.min(.05,Number(e)||.016));o.uTime.value=Number.isFinite(n)?n:o.uTime.value+i;let a=Math.max(-1.5,Math.min(1.5,Number(r.thrust)||0)),s=Math.max(-1.5,Math.min(1.5,Number(r.strafe)||0)),c=Math.max(-1.5,Math.min(1.5,Number(r.vert)||0)),l=Math.max(-3,Math.min(3,Number(r.yawRate)||0)),u=Math.max(-3,Math.min(3,Number(r.pitchRate)||0)),d=Math.max(0,Number(r.speed)||0),f=Math.max(0,Math.min(1.5,Number(r.boost)||0)),p=Math.max(0,Math.min(1.5,Number(r.damageHeat)||0));o.uBoost.value+=(f-o.uBoost.value)*Math.min(1,i*8),o.uSpeed.value+=(d-o.uSpeed.value)*Math.min(1,i*7),o.uDamageHeat.value+=(p-o.uDamageHeat.value)*Math.min(1,i*6),o.uShieldHitTime.value>=0&&(o.uShieldHitTime.value+=i,o.uShieldHitTime.value>1.38?(o.uShieldHitTime.value=-1,o.uShieldHitStrength.value=0,pe.visible=!1):pe.visible=!0);let m=t.bankSpring,h=36*(.45+.55*Math.max(.25,m)),_=9.2*(.55+.45*Math.max(.25,m)),y=je.clamp((-s*.24+l*.16)*m,-.44,.44),b=je.clamp((-a*.15-f*.08+u*.11+c*.06)*m,-.32,.32),x=1-Math.min(.65,d/30),S=((Math.sin(o.uTime.value*2.15)*.042+Math.cos(o.uTime.value*3.4)*.016)*x-c*.085)*Math.max(.2,m),C=(a*.055+f*.075)*Math.max(.2,m);[me.roll,me.rollVel]=we(me.roll,me.rollVel,y,h,_,i),[me.pitch,me.pitchVel]=we(me.pitch,me.pitchVel,b,h,_,i),[me.bobY,me.bobYVel]=we(me.bobY,me.bobYVel,S,28,7.6,i),[me.surgeZ,me.surgeZVel]=we(me.surgeZ,me.surgeZVel,C,30,8.2,i),v.rotation.set(me.pitch,0,me.roll),v.position.set(0,me.bobY,me.surgeZ),N.rotation.y=o.uTime.value*(1.2+o.uBoost.value*2.4),N.rotation.x=Math.sin(o.uTime.value*1.7)*.25,P.rotation.z=-o.uTime.value*(1.8+o.uBoost.value*3),g.uniforms.uThrottle.value=.28+o.uBoost.value*.72;let w=je.clamp(a*.44+f*.24,-.58,.62),T=je.clamp(s*.44,-.58,.58),E=je.clamp(.22+Math.abs(a)*.42+Math.abs(s)*.28+Math.max(0,c)*.48-Math.max(0,-c)*.12+f*.85,.08,1.65),D=Math.min(1,i*12);for(let e=0;e<fe.length;e++){let t=fe[e],n=-t.mountPos.z,r=t.mountPos.x*l*.14,i=-n*l*.14,c=Math.sin(o.uTime.value*6.5+e*2.1)*.022,u=Math.cos(o.uTime.value*5.8+e*2.4)*.022,d=je.clamp(w+r+c,-.62,.62),f=je.clamp(T+i+u,-.62,.62),p=Math.max(0,t.mountPos.x*-s*.25+t.mountPos.z*a*.2),m=je.clamp(E+p,.08,1.85);t.pitch+=(d-t.pitch)*D,t.roll+=(f-t.roll)*D,t.throttle+=(m-t.throttle)*D,t.outerGimbal.rotation.x=t.pitch,t.innerGimbal.rotation.z=t.roll,t.coreMat.uniforms.uThrottle.value=t.throttle,t.plumeMat.uniforms.uThrottle.value=t.throttle,t.plumeConeMat.uniforms.uThrottle.value=t.throttle;let h=.72+t.throttle*.56;t.plumeDisc.scale.set(h,h,1);let g=.55+t.throttle*.85,_=.82+t.throttle*.28;t.plumeCone.scale.set(_,g,_),t.plumeCone.position.y=-.26-.17*g}}function Ee(e,t){e&&(Array.isArray(e)||ArrayBuffer.isView(e)?_.position.set(e[0]||0,e[1]||0,e[2]||0):_.position.set(e.x||0,e.y||0,e.z||0)),t&&t.right&&t.up&&t.fwd&&(au(t.right,ge),au(t.up,_e),au(t.fwd,ve).multiplyScalar(-1),he.makeBasis(ge,_e,ve),_.quaternion.setFromRotationMatrix(he))}function De(){for(let e of r.geos)e.dispose();for(let e of r.mats)e.dispose();r.geos.length=0,r.mats.length=0}return{root:_,hullGroup:v,chinMount:V,gravityAmps:fe,uniforms:o,getChinMuzzleOffset:Ce,setStyle:be,setEnvironment:xe,triggerShieldHit:Se,update:Te,syncToShip:Ee,dispose:De}}var su=[`lance`,`arc`,`prism`,`orb`],cu=Object.freeze({lance:{id:`lance`,key:`1`,label:`TACHYON LANCE`,short:`LANCE`,cooldown:.125,speed:56,dmg:14,col:`#52d1ff`},arc:{id:`arc`,key:`2`,label:`PHASE ARC`,short:`ARC`,cooldown:.095,speed:90,dmg:10,col:`#5ef2ff`},prism:{id:`prism`,key:`3`,label:`SCATTER-PRISM`,short:`PRISM`,cooldown:.34,speed:48,dmg:14,col:`#ff9436`},orb:{id:`orb`,key:`4`,label:`SINGULARITY ORB`,short:`ORB`,cooldown:.56,speed:30,dmg:64,col:`#2ef5cc`}});function lu(e,t,n=1.65){let r=new Y(e),i=new Y(t);return new bi({uniforms:{uCoreCol:{value:r},uEdgeCol:{value:i},uBoost:{value:n},uTime:{value:0}},vertexShader:`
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
    `,transparent:!1,depthWrite:!0,side:2})}function uu(e=8){let t=[],n=[];t.push(0,0,1.08);for(let n=0;n<e;n++){let r=n/e*Math.PI*2;t.push(Math.cos(r)*.34,Math.sin(r)*.34,.28)}let r=1+e;for(let n=0;n<e;n++){let r=n/e*Math.PI*2;t.push(Math.cos(r)*.17,Math.sin(r)*.17,-.42)}let i=1+e*2;t.push(0,0,-1.42);for(let t=0;t<e;t++){let a=(t+1)%e;n.push(0,1+t,1+a),n.push(1+t,r+t,r+a),n.push(1+t,r+a,1+a),n.push(r+t,i,r+a)}let a=new jn;return a.setAttribute(`position`,new yn(t,3)),a.setIndex(n),a.computeVertexNormals(),a}function du(e,t=0x99ccff,n=.32){return new Si({color:e,metalness:.78,roughness:n,emissive:new Y(t),emissiveIntensity:.08})}function fu(e,t=e,n=2.4){return new Si({color:e,emissive:new Y(t),emissiveIntensity:n,roughness:.18,metalness:.2})}function pu(){let e=du(2634302,1451062,.34),t=du(5399672,3691632,.26),n=du(1448226,731686,.22),r=du(0x9a643c,4334608,.3),i=fu(0xc8f4ff,3718911,2.8),a=fu(0xe0b8ff,0x9c4dff,2.2),o=fu(0xffd28a,0xff7b1c,2.8),s=fu(0xa8ffea,1504696,2.8),c=new Un({color:197895}),l=new Z(1,1,1),u=new kr(.5,.5,1,10);u.rotateX(Math.PI*.5);let d=new oi(.5,0),f=new ui(.5,.11,6,16),p=new li(.5,14,10);function m(e,t,n,r,i=[0,0,0],a=``){let o=new X(e,t);return o.position.set(n[0],n[1],n[2]),o.scale.set(r[0],r[1],r[2]),o.rotation.set(i[0],i[1],i[2]),o.userData={restPos:new K(n[0],n[1],n[2]),restScale:new K(r[0],r[1],r[2]),restRot:new dt(i[0],i[1],i[2]),tag:a},o}let h=[m(l,e,[0,-.04,.35],[.76,.2,.56],[0,0,0],`yoke`),m(l,t,[0,.04,.22],[.46,.1,.32],[0,0,0],`bridge`),m(u,e,[-.26,0,.05],[.19,.19,.92],[0,0,0],`sleeveL`),m(u,e,[.26,0,.05],[.19,.19,.92],[0,0,0],`sleeveR`),m(u,t,[-.26,0,-.58],[.115,.115,1.25],[0,0,0],`barrelL`),m(u,t,[.26,0,-.58],[.115,.115,1.25],[0,0,0],`barrelR`),m(l,i,[-.26,.07,-.55],[.036,.032,.88],[0,0,0],`barrelL`),m(l,i,[.26,.07,-.55],[.036,.032,.88],[0,0,0],`barrelR`),m(f,i,[-.26,0,-1.16],[.135,.135,.135],[0,0,0],`barrelL`),m(f,i,[.26,0,-1.16],[.135,.135,.135],[0,0,0],`barrelR`),m(u,i,[0,.01,-.18],[.055,.055,.44],[0,0,0],`cap`)],g=[m(l,e,[0,-.06,.25],[.62,.22,.62],[0,0,0],`base`),m(u,r,[0,.02,-.15],[.28,.28,.36],[0,0,0],`dynamo`),m(f,i,[0,.02,-.18],[.34,.34,.34],[0,0,0],`spinRing`),m(d,a,[0,.02,-.22],[.22,.22,.28],[0,0,0],`core`),m(l,t,[-.3,.06,-.68],[.075,.085,.92],[0,.1,0],`prong`),m(l,t,[.3,.06,-.68],[.075,.085,.92],[0,-.1,0],`prong`),m(l,t,[0,-.18,-.72],[.085,.075,.95],[.08,0,0],`prong`),m(d,i,[-.25,.06,-1.14],[.11,.11,.18],[0,0,0],`tip`),m(d,i,[.25,.06,-1.14],[.11,.11,.18],[0,0,0],`tip`),m(d,i,[0,-.14,-1.18],[.11,.11,.18],[0,0,0],`tip`)],_=[m(l,e,[0,-.1,.22],[.84,.18,.6],[0,0,0],`chassis`),m(l,t,[-.52,-.02,-.24],[.1,.16,.86],[0,.26,-.22],`wing`),m(l,t,[.52,-.02,-.24],[.1,.16,.86],[0,-.26,.22],`wing`),m(u,e,[0,.05,-.34],[.12,.12,.72],[0,0,0],`choke`),m(u,e,[-.24,.06,-.3],[.11,.11,.68],[0,.18,0],`choke`),m(u,e,[.24,.06,-.3],[.11,.11,.68],[0,-.18,0],`choke`),m(u,e,[-.15,-.09,-.32],[.1,.1,.66],[-.08,.1,0],`choke`),m(u,e,[.15,-.09,-.32],[.1,.1,.66],[-.08,-.1,0],`choke`),m(d,o,[0,.06,-.76],[.14,.14,.26],[0,0,0],`crystal`),m(d,o,[-.3,.07,-.68],[.125,.125,.24],[0,.18,0],`crystal`),m(d,o,[.3,.07,-.68],[.125,.125,.24],[0,-.18,0],`crystal`),m(d,o,[-.18,-.09,-.69],[.12,.12,.22],[0,.1,0],`crystal`),m(d,o,[.18,-.09,-.69],[.12,.12,.22],[0,-.1,0],`crystal`)],v=[m(l,n,[0,-.08,.26],[.74,.22,.56],[0,0,0],`mount`),m(l,n,[-.42,.02,-.36],[.13,.22,.94],[0,.18,.12],`jaw`),m(l,n,[.42,.02,-.36],[.13,.22,.94],[0,-.18,-.12],`jaw`),m(l,s,[-.35,.02,-.46],[.032,.05,.72],[0,.18,.12],`jawRail`),m(l,s,[.35,.02,-.46],[.032,.05,.72],[0,-.18,-.12],`jawRail`),m(p,c,[0,.04,-.66],[.3,.3,.3],[0,0,0],`bhCore`),m(f,s,[0,.04,-.66],[.46,.46,.46],[1.15,.25,0],`accRingA`),m(f,i,[0,.04,-.66],[.54,.54,.54],[-.95,.55,0],`accRingB`)],y=[l,d,u],b=[e,t,i,o,s],x=[];for(let e=0;e<28;e++){let t=Math.random(),n=t<.46?.035+Math.random()*.035:t<.8?.07+Math.random()*.05:.11+Math.random()*.06,r=e%4==0,i=new X(y[e%3],r?b[2+e%3]:b[e%2]);i.visible=!1,x.push({mesh:i,baseScale:[n*(.7+Math.random()*.8),n*(.5+Math.random()*.8),n*(.9+Math.random()*1.4)],p0:new K,pMid:new K,p1:new K,spin:new K,delay:0})}return{weapons:{lance:h,arc:g,prism:_,orb:v},shards:x,glowMats:{cyan:i,amber:o,emerald:s,violet:a}}}function mu(){let e=new J,t=new J;t.position.set(0,-.78,-1.68),e.add(t);let n=pu(),r={};for(let e of su){let i=new J;for(let t of n.weapons[e])i.add(t);i.visible=e===`lance`,t.add(i),r[e]=i}let i=new J;for(let e of n.shards)i.add(e.mesh);t.add(i);let a=`lance`,o=null;function s(e){let t=[];for(let n=0;n<e;n++){let e=Math.random()*Math.PI*2,n=(Math.random()-.35)*1.4,r=.28+Math.random()*.72;t.push({kick:new K(Math.cos(e)*Math.cos(n)*r,Math.sin(n)*r*.65+.08,Math.sin(e)*Math.cos(n)*r*.55),drift:new K((Math.random()-.5)*.42,(Math.random()-.5)*.32,(Math.random()-.5)*.38),wobFreq:5.5+Math.random()*8.5,wobPhase:Math.random()*Math.PI*2,stagger:Math.random()*.2,spin:new K((Math.random()-.5)*16,(Math.random()-.5)*16,(Math.random()-.5)*16)})}return t}function c(e,t,i=.28){if(a=t,!e||e===t){o=null;for(let e of n.shards)e.mesh.visible=!1;for(let e of su){r[e].visible=e===t;for(let t of n.weapons[e])l(t)}return}let c=Math.max(n.weapons[e].length,n.weapons[t].length);for(let e of n.shards){let t=Math.random()*Math.PI*2,n=t+(Math.random()-.5)*2.5,r=.32+Math.random()*.88;e.p0.set((Math.random()-.5)*.72,(Math.random()-.5)*.28,(Math.random()-.5)*.9-.2),e.pMid.set(Math.cos(t)*r,(Math.random()-.28)*.62+.1,Math.sin(t)*r*.65-.3),e.p1.set(Math.cos(n)*.36,(Math.random()-.5)*.26,(Math.random()-.5)*.85-.3),e.spin.set((Math.random()-.5)*20,(Math.random()-.5)*20,(Math.random()-.5)*20),e.delay=Math.random()*.2}o={from:e,to:t,age:0,dur:i,lockPlayed:!1,seeds:s(c)}}function l(e){let t=e.userData;e.position.copy(t.restPos),e.rotation.copy(t.restRot),e.scale.copy(t.restScale)}function u(e,i,{recoilL:s=0,recoilR:c=0,recoil:u=0,onMorphLock:d=null}={}){if(t.position.set(Math.sin(i*2.1)*.012,-.78+Math.cos(i*2.7)*.01,-1.68+u*.09),o){o.age+=e;let t=Math.min(1,o.age/Math.max(.05,o.dur));t>=.84&&!o.lockPlayed&&(o.lockPlayed=!0,typeof d==`function`&&d());for(let e of su)r[e].visible=e===o.from&&t<.56||e===o.to&&t>.36;if(t<.56){let e=n.weapons[o.from];for(let n=0;n<e.length;n++){let r=e[n],a=r.userData,s=o.seeds[n%o.seeds.length],c=Math.max(0,Math.min(1,(t-s.stagger*.45)/.48)),l=c*c,u=Math.sin(i*s.wobFreq+s.wobPhase)*.06*l;r.position.set(a.restPos.x+s.kick.x*l+s.drift.x*l+u,a.restPos.y+s.kick.y*l+s.drift.y*l,a.restPos.z+s.kick.z*l+s.drift.z*l),r.rotation.set(a.restRot.x+s.spin.x*l*.25,a.restRot.y+s.spin.y*l*.25,a.restRot.z+s.spin.z*l*.25);let d=Math.max(.01,1-l*.92);r.scale.set(a.restScale.x*d,a.restScale.y*d,a.restScale.z*d)}}if(t>.36){let e=n.weapons[o.to];for(let n=0;n<e.length;n++){let r=e[n],i=r.userData,a=o.seeds[n%o.seeds.length],s=Math.max(0,Math.min(1,(t-.36-a.stagger*.42)/.56)),c=1-s,l=c*c*c,u=s>.85?Math.sin((s-.85)/.15*Math.PI)*.035:0;r.position.set(i.restPos.x+a.kick.x*l-a.drift.x*l*.6,i.restPos.y+a.kick.y*l-a.drift.y*l*.6,i.restPos.z+a.kick.z*l+u),r.rotation.set(i.restRot.x-a.spin.x*l*.22,i.restRot.y-a.spin.y*l*.22,i.restRot.z-a.spin.z*l*.22);let d=Math.min(1,.14+s*.86);r.scale.set(i.restScale.x*d,i.restScale.y*d,i.restScale.z*d)}}for(let e of n.shards){let n=Math.max(0,Math.min(1,(t-e.delay*.65)/.78));if(n<=.01||n>=.99){e.mesh.visible=!1;continue}e.mesh.visible=!0;let r=1-n,i=r*r*e.p0.x+2*r*n*e.pMid.x+n*n*e.p1.x,a=r*r*e.p0.y+2*r*n*e.pMid.y+n*n*e.p1.y,o=r*r*e.p0.z+2*r*n*e.pMid.z+n*n*e.p1.z;e.mesh.position.set(i,a,o),e.mesh.rotation.set(e.spin.x*n*.35,e.spin.y*n*.35,e.spin.z*n*.35);let s=Math.sin(n*Math.PI);e.mesh.scale.set(e.baseScale[0]*s,e.baseScale[1]*s,e.baseScale[2]*s)}if(o.age>=o.dur){o=null;for(let e of n.shards)e.mesh.visible=!1;for(let e of su){r[e].visible=e===a;for(let t of n.weapons[e])l(t)}}}else{for(let e of su)r[e].visible=e===a;if(a===`lance`){let e=Math.max(0,s)**1.35*.42,t=Math.max(0,c)**1.35*.42;for(let r of n.weapons.lance)l(r),r.userData.tag===`barrelL`&&(r.position.z+=e),r.userData.tag===`barrelR`&&(r.position.z+=t)}else if(a===`arc`)for(let e of n.weapons.arc)l(e),e.userData.tag===`spinRing`&&e.rotation.set(i*4.2,i*2.8,0),e.userData.tag===`core`&&e.rotation.set(-i*3.1,i*5.2,0);else if(a===`orb`)for(let e of n.weapons.orb)l(e),e.userData.tag===`accRingA`&&e.rotation.set(1.15+i*2.4,.25+i*3.2,0),e.userData.tag===`accRingB`&&e.rotation.set(-.95-i*2.9,.55-i*2.1,0)}}let d=`first_person`,f=new K;function p(n,r=null){d=n===`third_person`?`third_person`:`first_person`,r&&e.parent!==r&&r.add(e),d===`third_person`?(e.position.set(0,0,0),e.quaternion.identity(),t.position.set(0,0,0),t.scale.setScalar(.88)):(t.position.set(0,-.78,-1.68),t.scale.setScalar(1))}function m(t,n){if(d===`third_person`)return;e.position.set(t[0],t[1],t[2]);let r=new tt().makeBasis(new K(n.right[0],n.right[1],n.right[2]),new K(n.up[0],n.up[1],n.up[2]),new K(-n.fwd[0],-n.fwd[1],-n.fwd[2]));e.quaternion.setFromRotationMatrix(r)}function h(n,r,i,o=a){let s=o===`lance`?n*.26:o===`prism`?n*.14:0;if(d===`third_person`&&e.parent){let e=o===`lance`?-1.24:-.92;return t.updateWorldMatrix(!0,!1),f.set(s,.02,e),t.localToWorld(f),[f.x,f.y,f.z]}let c=-.76,l=o===`lance`?2.88:2.55;return[r[0]+i.right[0]*s+i.up[0]*c+i.fwd[0]*l,r[1]+i.right[1]*s+i.up[1]*c+i.fwd[1]*l,r[2]+i.right[2]*s+i.up[2]*c+i.fwd[2]*l]}return{root:e,mount:t,startMorph:c,update:u,setMountMode:p,syncToCamera:m,getMuzzleWorld:h,isMorphing:()=>!!o,getActiveWeapon:()=>a,getMountMode:()=>d}}function hu(e=900){let t=new J;function n(n,r){let i=new Float32Array(e*6),a=new jn;a.setAttribute(`position`,new gn(i,3)),a.setDrawRange(0,0);let o=new Sr(a,new ur({color:n,transparent:!0,opacity:r,blending:2,depthWrite:!1}));return o.frustumCulled=!1,t.add(o),{posArr:i,geo:a,lines:o,segCount:0}}let r=n(0xc072ff,.82),i=n(3588863,.85),a=n(0xeafaff,.98);function o(t,n,r,i,a,o,s){if(t.segCount>=e)return;let c=t.segCount*6;t.posArr[c]=n,t.posArr[c+1]=r,t.posArr[c+2]=i,t.posArr[c+3]=a,t.posArr[c+4]=o,t.posArr[c+5]=s,t.segCount++}function s(e){let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)}function c(e,t,n){let r=Math.abs(t)<.9?0:1,i=+(Math.abs(t)<.9),a=t*0-n*i,o=n*r-e*0,s=e*i-t*r,c=Math.hypot(a,o,s)||1;a/=c,o/=c,s/=c;let l=t*s-n*o,u=n*a-e*s,d=e*o-t*a;return[a,o,s,l,u,d]}function l(e,t,n,i,a,s=8){let l=t[0]-e[0],u=t[1]-e[1],d=t[2]-e[2],f=Math.hypot(l,u,d);if(f<.05)return;let[p,m,h,g,_,v]=c(l/f,u/f,d/f),y=e[0],b=e[1],x=e[2];for(let t=1;t<=s;t++){let c=t/s,f=Math.sin(c*Math.PI),S=Math.sin(c*7.2+a*11.5+i*3.1)*n*f,C=Math.cos(c*5.8-a*9.2+i*5.7)*n*f,w=e[0]+l*c+p*S+g*C,T=e[1]+u*c+m*S+_*C,E=e[2]+d*c+h*S+v*C;o(r,y,b,x,w,T,E),y=w,b=T,x=E}}function u(e,t,n,r,l,u=7,d=!0){let f=t[0]-e[0],p=t[1]-e[1],m=t[2]-e[2],h=Math.hypot(f,p,m);if(h<.05)return;let[g,_,v,y,b,x]=c(f/h,p/h,m/h),S=Math.floor(l*28),C=e[0],w=e[1],T=e[2];for(let t=1;t<=u;t++){let c=t/u,l=Math.sin(c*Math.PI),E=r*19.3+S*7.1+t*13.7,D=(s(E)-.5)*2*n*l,O=(s(E+43.1)-.5)*2*n*l,k=e[0]+f*c+g*D+y*O,A=e[1]+p*c+_*D+b*O,j=e[2]+m*c+v*D+x*O;if(o(a,C,w,T,k,A,j),o(i,C+g*.03,w+_*.03,T+v*.03,k+g*.03,A+_*.03,j+v*.03),d&&t>1&&t<u-1&&s(E+91.7)>.66){let e=h*(.22+s(E+12.4)*.24),t=s(E+66.2)*Math.PI*2,n=k+f/h*e*.45+(g*Math.cos(t)+y*Math.sin(t))*e*.72,r=A+p/h*e*.45+(_*Math.cos(t)+b*Math.sin(t))*e*.72,c=j+m/h*e*.45+(v*Math.cos(t)+x*Math.sin(t))*e*.72;o(a,k,A,j,n,r,c),o(i,k,A,j,n,r,c)}C=k,w=A,T=j}}function d(e,t,n,r,i){let a=Math.max(2,Math.round(5*n));for(let n=0;n<a;n++){let a=r+n*1.9+Math.floor(i*14)*.7,o=(s(a*3.1)-.5)*2.2,c=a+.95+s(a*5.7)*1.1,d=o+(s(a*9.3)-.5)*1.4,f=t*1.06,p=[e[0]+Math.cos(a)*Math.cos(o)*f,e[1]+Math.sin(o)*f,e[2]+Math.sin(a)*Math.cos(o)*f],m=[e[0]+Math.cos(c)*Math.cos(d)*f,e[1]+Math.sin(d)*f,e[2]+Math.sin(c)*Math.cos(d)*f];l(p,m,t*.28,r+n*7.3,i,6),u(p,m,t*.24,r+n*11.1,i,5,!0)}}function f(e,t){let n=Math.max(0,1-e.age/Math.max(.05,e.life));if(n<=.02)return;let[r,i,a,o,s,d]=c(e.norm[0],e.norm[1],e.norm[2]),f=(.65+.65*n)*(.75+.25*Math.sin(t*32+e.seed)),p=n>.45?3:2;for(let c=0;c<p;c++){let p=e.seed+c*2.15+Math.floor(t*18)*.35,m=[e.pos[0]+(r*Math.cos(p)+o*Math.sin(p))*f,e.pos[1]+(i*Math.cos(p)+s*Math.sin(p))*f,e.pos[2]+(a*Math.cos(p)+d*Math.sin(p))*f];l(e.pos,m,.14*n,e.seed+c*4.1,t,4),u(e.pos,m,.16*n,e.seed+c*9.2,t,4,!1)}}function p(){r.segCount=0,i.segCount=0,a.segCount=0}function m(){for(let e of[r,i,a])e.geo.attributes.position.needsUpdate=!0,e.geo.setDrawRange(0,e.segCount*2)}return{group:t,beginFrame:p,commitFrame:m,addPlasmaTendril:l,addCrispLightning:u,addEnemySkinCrawl:d,addWallFizzle:f}}var gu=(e,t)=>[e[0]-t[0],e[1]-t[1],e[2]-t[2]],_u=(e,t)=>[e[0]*t,e[1]*t,e[2]*t],vu=(e,t)=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2],yu=(e,t)=>[e[1]*t[2]-e[2]*t[1],e[2]*t[0]-e[0]*t[2],e[0]*t[1]-e[1]*t[0]],bu=e=>Math.hypot(e[0],e[1],e[2]),xu=(e,t)=>Math.hypot(e[0]-t[0],e[1]-t[1],e[2]-t[2]),Su=e=>{let t=bu(e)||1;return[e[0]/t,e[1]/t,e[2]/t]},Cu=(e,t,n)=>[e[0]+(t[0]-e[0])*n,e[1]+(t[1]-e[1])*n,e[2]+(t[2]-e[2])*n],wu=(e,t,n)=>{let r=Math.max(0,Math.min(1,(n-e)/(t-e)));return r*r*(3-2*r)};function Tu(e){let t=Su(e),n=Su(yu(t,Math.abs(t[1])>.92?[1,0,0]:[0,1,0]));return{fwd:t,right:n,up:Su(yu(n,t))}}function Eu(e,t){let n=e.length;if(n<2)return e[0]||[0,0,0];let r=Math.max(0,Math.min(n-1-1e-5,t*(n-1))),i=Math.floor(r),a=r-i,o=e[Math.max(0,i-1)],s=e[i],c=e[Math.min(n-1,i+1)],l=e[Math.min(n-1,i+2)],u=a*a,d=u*a,f=[0,0,0];for(let e=0;e<3;e++)f[e]=.5*(2*s[e]+(-o[e]+c[e])*a+(2*o[e]-5*s[e]+4*c[e]-l[e])*u+(-o[e]+3*s[e]-3*c[e]+l[e])*d);return f}function Du(e){let t=e>>>0;return()=>{t=t+0x6d2b79f5|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var Ou={1:{id:1,bg:[.028,.043,.068],fog:[.043,.07,.11],rockA:[.47,.49,.51],rockB:[.22,.24,.26],rockStrata:[.55,.56,.57],orgA:[.36,.14,.2],orgB:[.16,.05,.1],trim:[.38,.84,1],warmLight:[1,.78,.46],steel:[.45,.52,.6],darkSteel:[.3,.36,.43],emberFloor:0,pulse:0,blendK:1.5,cragPct:30,organicPct:0,tendrilsOn:!1},2:{id:2,bg:[.032,.052,.08],fog:[.044,.074,.114],rockA:[.41,.4,.4],rockB:[.17,.18,.2],rockStrata:[.49,.45,.41],orgA:[.42,.15,.22],orgB:[.18,.06,.12],trim:[.26,.8,1],warmLight:[1,.68,.3],steel:[.48,.55,.62],darkSteel:[.28,.35,.42],emberFloor:0,pulse:0,blendK:2.3,cragPct:45,organicPct:0,tendrilsOn:!1},3:{id:3,bg:[.068,.032,.032],fog:[.102,.044,.044],rockA:[.35,.26,.23],rockB:[.11,.08,.08],rockStrata:[.47,.29,.21],orgA:[.54,.12,.14],orgB:[.2,.04,.06],trim:[1,.42,.16],warmLight:[1,.48,.18],steel:[.44,.34,.3],darkSteel:[.28,.2,.18],emberFloor:.85,pulse:.25,blendK:2.9,cragPct:68,organicPct:6,tendrilsOn:!0},4:{id:4,bg:[.074,.024,.06],fog:[.11,.032,.086],rockA:[.3,.22,.24],rockB:[.11,.07,.1],rockStrata:[.42,.24,.28],orgA:[.56,.15,.28],orgB:[.22,.05,.14],trim:[.98,.3,.56],warmLight:[1,.36,.52],steel:[.56,.26,.38],darkSteel:[.34,.14,.22],emberFloor:.35,pulse:.72,blendK:3.3,cragPct:65,organicPct:50,tendrilsOn:!0},5:{id:5,bg:[.084,.028,.036],fog:[.13,.04,.052],rockA:[.28,.18,.16],rockB:[.11,.05,.07],rockStrata:[.42,.22,.18],orgA:[.6,.19,.16],orgB:[.24,.06,.11],trim:[1,.76,.24],warmLight:[1,.78,.26],steel:[.66,.34,.22],darkSteel:[.41,.17,.11],emberFloor:.2,pulse:1,blendK:3.8,cragPct:60,organicPct:90,tendrilsOn:!0}};function ku(e,t,n){let r=Math.imul(e,374761393)+Math.imul(t,668265263)+Math.imul(n,0x7fffffff);return r^=r>>>13,((Math.imul(r,0x4bf19f61)^r>>>16)>>>0)/0xffffffff}function Au(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=Math.floor(n),o=e-r,s=t-i,c=n-a,l=o*o*(3-2*o),u=s*s*(3-2*s),d=c*c*(3-2*c),f=ku(r,i,a),p=ku(r+1,i,a),m=ku(r,i+1,a),h=ku(r+1,i+1,a),g=ku(r,i,a+1),_=ku(r+1,i,a+1),v=ku(r,i+1,a+1),y=ku(r+1,i+1,a+1),b=f+(p-f)*l,x=m+(h-m)*l,S=g+(_-g)*l,C=v+(y-v)*l;return(b+(x-b)*u)*(1-d)+(S+(C-S)*u)*d}function ju(e,t,n){let r=Math.max(n-Math.abs(e-t),0)/n;return Math.min(e,t)-r*r*n*.25}function Mu(e){let t=e.floor===1,n=e.anomaly,r=new Set(n&&n.type===`klein_corridor`&&Array.isArray(n.segmentRoomIds)?n.segmentRoomIds:[]),i=[],a=new Map,o=-1/0,s=1/0;for(let c of e.rooms){if(r.has(c.id))continue;let e=i.length;a.set(c.id,e);let[l,u,d]=c.half,f,p=l,m=d,h=c.floorH||u,g=c.archTop||u,_=c.rotY||0;if(t)f=c.cheyenneShape||(c.id===0?`cheyenne_hangar`:c.role===`portal`||c.role===`seal`?`cheyenne_cmd`:`cheyenne_jct`),f===`cheyenne_hangar`?(p=c.id===0?17.5:15.5,m=c.id===0?21:18.5,h=6.5,g=12.2):f===`cheyenne_cmd`?(p=14.5,m=14.5,h=6.5,g=11.2,_=0):(p=10.5,m=10.5,h=6.5,g=8.6,_=0);else{let e=[`icosa_dome`,`hex_silo`,`crystal_vault`,`penta_nexus`];f=c.role===`portal`||c.role===`seal`?`hex_silo`:e[c.id%e.length],h=u+.8,g=u+1.2}let v=Math.max(l,d)+(t?.5:1.8),y=h+g;i.push({id:e,mazeRoomId:c.id,pos:[...c.pos],shape:f,role:c.role===`start`?`entry`:c.role,halfW:p,halfL:m,floorH:h,archTop:g,rotY:_,radius:v,height:y,isBoxCavern:!t&&(n&&n.type===`five_corner`&&n.corners&&n.corners.some(e=>e.roomId===c.id)||n&&n.type===`monolith_portal`&&n.roomId===c.id)}),c.pos[1]>o&&(o=c.pos[1]),c.pos[1]<s&&(s=c.pos[1])}let c=-1;if(n&&n.type===`five_corner`&&n.bay5Room){c=i.length;let e=n.bay5Room;i.push({id:c,mazeRoomId:-5,pos:[...e.pos],shape:`hex_silo`,role:`seal`,halfW:e.half[0],halfL:e.half[2],floorH:e.half[1]+.5,archTop:e.half[1]+.8,rotY:0,radius:Math.max(e.half[0],e.half[2])+1.4,height:e.half[1]*2+1.4,isBoxCavern:!0}),e.pos[1]>o&&(o=e.pos[1]),e.pos[1]<s&&(s=e.pos[1])}let l=[],u=(e,n,r,a,o=!1)=>{if(e===void 0||n===void 0||e<0||n<0)return;let s=i[e],c=i[n],u=t&&r!==`y`;l.push({id:l.length,a:e,b:n,axis:r,isLoop:o,isArched:u,tunnelR:a+(t?.2:.65),tunnelHalfW:5.7,tunnelFloorH:6.5,tunnelArchH:5.2,curvePts:[s.pos.slice(),Cu(s.pos,c.pos,.5),c.pos.slice()]})};for(let t of e.tunnels)r.has(t.fromId)||r.has(t.toId)||u(a.get(t.fromId),a.get(t.toId),t.axis,t.radius,!1);if(n&&n.type===`five_corner`&&(n.closingTunnel&&u(a.get(n.closingTunnel.fromId),a.get(n.closingTunnel.toId),n.closingTunnel.axis,n.closingTunnel.radius,!0),n.bay5Tunnel&&c>=0&&n.bay5HostRoomId!==void 0&&u(a.get(n.bay5HostRoomId),c,n.bay5Tunnel.axis,n.bay5Tunnel.radius,!1)),n&&n.type===`klein_corridor`&&n.entryRoomId!==void 0){let e=a.get(n.entryRoomId);if(e!==void 0){let t=i[e],r=[t.pos[0],t.pos[1],t.pos[2]-18];l.push({id:l.length,a:e,b:e,axis:`z`,isLoop:!1,isArched:!1,isStub:!0,tunnelR:(n.corridorRadius||6.2)+.5,tunnelHalfW:5.7,tunnelFloorH:6.5,tunnelArchH:5.2,curvePts:[t.pos.slice(),r]})}}return{rooms:i,edges:l,yTop:isFinite(o)?o+12:12,yBot:isFinite(s)?s-12:-40,hasCheyenneGeom:t}}function Nu(e,t,n){let r=[],i=n||!!e.hasCheyenneGeom,a=t.blendK,o=t.cragPct/100*(n?1.45:1.95),s=a+o+5;for(let t of e.rooms){let[e,n,i]=t.pos;if(t.shape.startsWith(`cheyenne`)){let a=Math.cos(-t.rotY),o=Math.sin(-t.rotY),c=Math.max(t.halfW,t.halfL)+s;r.push({kind:`arched_room`,cx:e,cy:n,cz:i,halfW:t.halfW,halfL:t.halfL,floorH:t.floorH,archTop:t.archTop,cosR:a,sinR:o,minX:e-c,maxX:e+c,minY:n-t.floorH-s,maxY:n+t.archTop+s,minZ:i-c,maxZ:i+c})}else if(t.isBoxCavern){let a=t.halfW+1.2,o=t.floorH+.8,c=t.halfL+1.2;r.push({kind:`box_room`,cx:e,cy:n,cz:i,hx:a,hy:o,hz:c,minX:e-a-s,maxX:e+a+s,minY:n-o-s,maxY:n+o+s,minZ:i-c-s,maxZ:i+c+s})}else if(t.shape===`hex_silo`||t.shape===`penta_nexus`){let a=t.height*.5,o=t.radius*1.12+s;r.push({kind:`cyl_room`,cx:e,cy:n,cz:i,rBot:t.radius,rTop:t.radius*.94,halfH:a,minX:e-o,maxX:e+o,minY:n-a-s,maxY:n+a+s,minZ:i-o,maxZ:i+o})}else{let a=t.radius;r.push({kind:`sphere_room`,cx:e,cy:n,cz:i,rad:a,minX:e-a-s,maxX:e+a+s,minY:n-a-s,maxY:n+a+s,minZ:i-a-s,maxZ:i+a+s})}}for(let t of e.edges){let e=t.curvePts;if(t.isArched&&e.length>=2){let n=[],i=!0;if(e.length>2){let t=e[0],n=gu(e[e.length-1],t),r=_u(n,1/(bu(n)||1));for(let n=1;n<e.length-1;n++){let a=gu(e[n],t);if(bu(gu(a,_u(r,vu(a,r))))>.25){i=!1;break}}}if(i)n.push([e[0],e[e.length-1]]);else for(let t=0;t<e.length-1;t++)n.push([e[t],e[t+1]]);for(let e=0;e<n.length;e++){let[i,a]=n[e],o=a[0]-i[0],c=a[1]-i[1],l=a[2]-i[2],u=o*o+c*c+l*l;if(u<.01)continue;let d=Math.sqrt(u),f=Math.hypot(o,l)||1,p=e>0?t.tunnelHalfW:0,m=e<n.length-1?t.tunnelHalfW:0,h=t.tunnelHalfW+s+Math.max(p,m);r.push({kind:`arched_tunnel`,ax:i[0],ay:i[1],az:i[2],dx:o,dy:c,dz:l,len:d,lenSq:u,dirX:o/d,dirY:c/d,dirZ:l/d,latX:-l/f,latZ:o/f,halfW:t.tunnelHalfW,floorH:t.tunnelFloorH,archH:t.tunnelArchH,extStart:p,extEnd:m,minX:Math.min(i[0],a[0])-h,maxX:Math.max(i[0],a[0])+h,minY:Math.min(i[1],a[1])-t.tunnelFloorH-s,maxY:Math.max(i[1],a[1])+t.tunnelArchH+s,minZ:Math.min(i[2],a[2])-h,maxZ:Math.max(i[2],a[2])+h})}}else for(let n=0;n<e.length-1;n++){let i=e[n],a=e[n+1],o=a[0]-i[0],c=a[1]-i[1],l=a[2]-i[2],u=o*o+c*c+l*l;if(u<.01)continue;let d=t.tunnelR,f=d+s;r.push({kind:`capsule`,ax:i[0],ay:i[1],az:i[2],dx:o,dy:c,dz:l,lenSq:u,rad:d,minX:Math.min(i[0],a[0])-f,maxX:Math.max(i[0],a[0])+f,minY:Math.min(i[1],a[1])-f,maxY:Math.max(i[1],a[1])+f,minZ:Math.min(i[2],a[2])-f,maxZ:Math.max(i[2],a[2])+f})}}let c=1/16,l=new Map,u=(e,t,n)=>((e+512)*1024+(t+512))*1024+(n+512);for(let e of r)for(let t=Math.floor(e.minZ*c);t<=Math.floor(e.maxZ*c);t++)for(let n=Math.floor(e.minY*c);n<=Math.floor(e.maxY*c);n++)for(let r=Math.floor(e.minX*c);r<=Math.floor(e.maxX*c);r++){let i=u(r,n,t),a=l.get(i);a||(a=[],l.set(i,a)),a.push(e)}function d(e,t,n,r){if(e.kind===`sphere_room`)return Math.hypot(t-e.cx,n-e.cy,r-e.cz)-e.rad;if(e.kind===`box_room`){let i=Math.abs(t-e.cx)-e.hx,a=Math.abs(n-e.cy)-e.hy,o=Math.abs(r-e.cz)-e.hz;return Math.min(Math.max(i,a,o),0)+Math.hypot(Math.max(i,0),Math.max(a,0),Math.max(o,0))}if(e.kind===`cyl_room`){let i=t-e.cx,a=n-e.cy,o=r-e.cz,s=Math.max(0,Math.min(1,(a+e.halfH)/(2*e.halfH))),c=Math.hypot(i,o)-(e.rBot+(e.rTop-e.rBot)*s),l=Math.abs(a)-e.halfH;return Math.min(Math.max(c,l),0)+Math.hypot(Math.max(c,0),Math.max(l,0))}if(e.kind===`capsule`){let i=t-e.ax,a=n-e.ay,o=r-e.az,s=Math.max(0,Math.min(1,(i*e.dx+a*e.dy+o*e.dz)/e.lenSq));return Math.hypot(i-e.dx*s,a-e.dy*s,o-e.dz*s)-e.rad}if(e.kind===`arched_room`){let i=t-e.cx,a=r-e.cz,o=i*e.cosR-a*e.sinR,s=i*e.sinR+a*e.cosR,c=n-e.cy,l=Math.abs(o)/e.halfW,u=2+(e.archTop-2)*Math.max(0,1-l*l*.68),d=Math.abs(o)-e.halfW,f=Math.abs(s)-e.halfL,p=Math.max(-e.floorH-c,c-u);return Math.min(Math.max(d,f,p),0)+Math.hypot(Math.max(d,0),Math.max(p,0),Math.max(f,0))}let i=t-e.ax,a=n-e.ay,o=r-e.az,s=i*e.dirX+a*e.dirY+o*e.dirZ,c=Math.max(0,Math.min(1,s/e.len)),l=e.ax+e.dx*c,u=e.ay+e.dy*c,d=e.az+e.dz*c,f=Math.abs((t-l)*e.latX+(r-d)*e.latZ),p=n-u,m=Math.max(-(s+(e.extStart||0)),s-(e.len+(e.extEnd||0))),h=f/e.halfW,g=.9+(e.archH-.9)*Math.max(0,1-h*h*.78),_=f-e.halfW,v=Math.max(-e.floorH-p,p-g);return Math.min(Math.max(_,m,v),0)+Math.hypot(Math.max(_,0),Math.max(v,0),Math.max(m,0))}function f(e,t,n){if(!i)return 10;let r=l.get(u(Math.floor(e*c),Math.floor(t*c),Math.floor(n*c)));if(!r)return 10;let a=10;for(let i=0;i<r.length;i++){let o=r[i];if(o.kind===`arched_room`){let r=e-o.cx,i=n-o.cz,s=r*o.cosR-i*o.sinR,c=r*o.sinR+i*o.cosR;if(Math.abs(s)<=o.halfW+3&&Math.abs(c)<=o.halfL+3){let e=t-o.cy+o.floorH;e<a&&(a=e)}}else if(o.kind===`arched_tunnel`){let r=e-o.ax,i=t-o.ay,s=n-o.az,c=r*o.dirX+i*o.dirY+s*o.dirZ;if(c>=-2.5&&c<=o.len+2.5){let r=Math.max(0,Math.min(1,c/o.len)),i=o.ax+o.dx*r,s=o.ay+o.dy*r,l=o.az+o.dz*r;if(Math.abs((e-i)*o.latX+(n-l)*o.latZ)<=o.halfW+3){let e=t-s+o.floorH;e<a&&(a=e)}}}}return a}function p(e,t,n){let r=l.get(u(Math.floor(e*c),Math.floor(t*c),Math.floor(n*c)));if(!r)return 24;let i=24;for(let o=0;o<r.length;o++){let s=d(r[o],e,t,n);i=i>20?s:ju(i,s,a)}return i}function m(e,t,n){let r=p(e,t,n);if(r>o+4.5||r<-(o+4.5)||o<.04)return r;let a=i?wu(.6,3,f(e,t,n)):1;if(a<.01)return r;let s=Au(e*.11,t*.13,n*.11),c=1-Math.abs(Au(e*.24+3.1,t*.28+1.7,n*.24+5.3)*2-1),l=Math.sin(t*.62+s*2.6)*.22;return r+((s-.5)*1.15+(c-.5)*.85+l)*o*a}function h(e,t,n){let r=.45,i=m(e+r,t,n)-m(e-r,t,n),a=m(e,t+r,n)-m(e,t-r,n),o=m(e,t,n+r)-m(e,t,n-r),s=Math.hypot(i,a,o)||1;return[-i/s,-a/s,-o/s]}return{prims:r,evalBaseSDF:p,evalFullSDF:m,evalGrad:h,evalFloorClearance:f,cragAmp:o,hasCheyenne:i}}var Pu=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];function Fu(e,t,n){let r=t,i=1/r,a=new Map,o=[],s=new Map,c=new Set,l=(e,t,n)=>((e+512)*1024+(t+512))*1024+(n+512),u=(t,n,i)=>{let o=l(t,n,i),s=a.get(o);return s===void 0&&(s=e.evalFullSDF(t*r,n*r,i*r),a.set(o,s)),s},d=e.cragAmp+r*3.6;for(let t of e.prims){let n=Math.floor(t.minX*i)-1,a=Math.ceil(t.maxX*i)+1,s=Math.floor(t.minY*i)-1,f=Math.ceil(t.maxY*i)+1,p=Math.floor(t.minZ*i)-1,m=Math.ceil(t.maxZ*i)+1;for(let t=p;t<=m;t++){let i=(t+.5)*r;for(let p=s;p<=f;p++){let s=(p+.5)*r;for(let f=n;f<=a;f++){let n=l(f,p,t);if(c.has(n)||(c.add(n),Math.abs(e.evalBaseSDF((f+.5)*r,s,i))>d))continue;let a=u(f,p,t),m=u(f+1,p,t),h=u(f,p+1,t),g=u(f+1,p+1,t),_=u(f,p,t+1),v=u(f+1,p,t+1),y=u(f,p+1,t+1),b=u(f+1,p+1,t+1),x=0;a<0&&(x|=1),m<0&&(x|=2),h<0&&(x|=4),g<0&&(x|=8),_<0&&(x|=16),v<0&&(x|=32),y<0&&(x|=64),b<0&&(x|=128),x!==0&&x!==255&&o.push({ix:f,iy:p,iz:t,ck:n,vals:[a,m,h,g,_,v,y,b]})}}}}let f=[],p=[],m=[];for(let t=0;t<o.length;t++){let i=o[t],a=i.vals,c=0,l=0,u=0,d=0;for(let e=0;e<12;e++){let t=Pu[e][0],n=Pu[e][1],r=a[t],i=a[n];if(r<0!=i<0){let e=r/(r-i);c+=(t&1)+((n&1)-(t&1))*e,l+=(t>>1&1)+((n>>1&1)-(t>>1&1))*e,u+=(t>>2&1)+((n>>2&1)-(t>>2&1))*e,d++}}let h=1/Math.max(1,d),g=(i.ix+c*h)*r,_=(i.iy+l*h)*r,v=(i.iz+u*h)*r,[y,b,x]=e.evalGrad(g,_,v);s.set(i.ck,t),f.push(g,_,v),p.push(y,b,x);let S=n&&b>.68&&e.evalFloorClearance(g,_,v)<1.35?1:0;m.push(S)}let h=[],g=(e,t,n,r,i,a,o)=>{if(e===void 0||t===void 0||n===void 0||r===void 0)return;let s=f[e*3],c=f[e*3+1],l=f[e*3+2],u=f[t*3]-s,d=f[t*3+1]-c,p=f[t*3+2]-l,m=f[n*3]-s,g=f[n*3+1]-c,_=f[n*3+2]-l;(d*_-p*g)*i+(p*m-u*_)*a+(u*g-d*m)*o>=0?h.push(e,t,n,e,n,r):h.push(e,r,n,e,n,t)};for(let e=0;e<o.length;e++){let{ix:t,iy:n,iz:r,vals:i}=o[e],a=i[0];a<0!=i[1]<0&&g(e,s.get(l(t,n-1,r)),s.get(l(t,n-1,r-1)),s.get(l(t,n,r-1)),a<0?-1:1,0,0),a<0!=i[2]<0&&g(e,s.get(l(t-1,n,r)),s.get(l(t-1,n,r-1)),s.get(l(t,n,r-1)),0,a<0?-1:1,0),a<0!=i[4]<0&&g(e,s.get(l(t-1,n,r)),s.get(l(t-1,n-1,r)),s.get(l(t,n-1,r)),0,0,a<0?-1:1)}let _=new jn;return _.setAttribute(`position`,new gn(new Float32Array(f),3)),_.setAttribute(`normal`,new gn(new Float32Array(p),3)),_.setAttribute(`aFloor`,new gn(new Float32Array(m),1)),_.setIndex(new gn(new Uint32Array(h),1)),_.computeBoundingSphere(),_}function Iu(){let e=[],t=[],n=[],r=[],i=[],a=0;return{addBox(o,s,c,l,u,d,f,p,m=0){let h=l*.5,g=u*.5,_=d*.5,v=Math.cos(f),y=Math.sin(f),b=[[[0,0,1],[[-h,-g,_],[h,-g,_],[h,g,_],[-h,g,_]]],[[0,0,-1],[[h,-g,-_],[-h,-g,-_],[-h,g,-_],[h,g,-_]]],[[1,0,0],[[h,-g,_],[h,-g,-_],[h,g,-_],[h,g,_]]],[[-1,0,0],[[-h,-g,-_],[-h,-g,_],[-h,g,_],[-h,g,-_]]],[[0,1,0],[[-h,g,_],[h,g,_],[h,g,-_],[-h,g,-_]]],[[0,-1,0],[[-h,-g,-_],[h,-g,-_],[h,-g,_],[-h,-g,_]]]];for(let[l,u]of b){let d=l[0]*v+l[2]*y,f=-l[0]*y+l[2]*v,h=a;for(let i of u){let u=i[0]*v+i[2]*y,h=-i[0]*y+i[2]*v;e.push(o+u,s+i[1],c+h),t.push(d,l[1],f),n.push(p[0],p[1],p[2]),r.push(m),a++}i.push(h,h+1,h+2,h,h+2,h+3)}},addTube(o,s,c,l,u,d=0){let f=o.length;if(f<2)return;let p=a,m=[];for(let e=0;e<f;e++){let t=o[Math.max(0,e-1)],{right:n,up:r}=Tu(Su(gu(o[Math.min(f-1,e+1)],t))),i=e/(f-1),a=s+(c-s)*i**.72;m.push({p:o[e],right:n,up:r,rad:a,u:i})}for(let i=0;i<f;i++){let{p:o,right:s,up:c,rad:f,u:p}=m[i];for(let i=0;i<=l;i++){let m=i/l*Math.PI*2,h=Math.cos(m),g=Math.sin(m),_=s[0]*h+c[0]*g,v=s[1]*h+c[1]*g,y=s[2]*h+c[2]*g;e.push(o[0]+_*f,o[1]+v*f,o[2]+y*f),t.push(_,v,y),n.push(u[0],u[1],u[2]),r.push(d>=2?d+p*.99:d),a++}}let h=l+1;for(let e=0;e<f-1;e++)for(let t=0;t<l;t++){let n=p+e*h+t,r=p+(e+1)*h+t,a=p+(e+1)*h+t+1,o=p+e*h+t+1;i.push(n,r,o,r,a,o)}},addRing(e,t,n,r,i,a,o=0){let{right:s,up:c}=Tu(t),l=[];for(let t=0;t<=i;t++){let r=t/i*Math.PI*2;l.push([e[0]+(s[0]*Math.cos(r)+c[0]*Math.sin(r))*n,e[1]+(s[1]*Math.cos(r)+c[1]*Math.sin(r))*n,e[2]+(s[2]*Math.cos(r)+c[2]*Math.sin(r))*n])}this.addTube(l,r,r,6,a,o)},addParabolicArch(e,t,n,r,i,a,o,s,c=0){let l=Math.cos(t),u=Math.sin(t),d=[];d.push([e[0]-n*l,e[1]-r,e[2]+n*u]);for(let t=0;t<=o;t++){let r=-n+t/o*2*n,a=r/n,s=1.1+(i-1.1)*Math.max(0,1-a*a*.78);d.push([e[0]+r*l,e[1]+s,e[2]-r*u])}d.push([e[0]+n*l,e[1]-r,e[2]-n*u]),this.addTube(d,a,a,6,s,c)},toGeometry(){if(!i.length)return null;let a=new jn;return a.setAttribute(`position`,new gn(new Float32Array(e),3)),a.setAttribute(`normal`,new gn(new Float32Array(t),3)),a.setAttribute(`aCol`,new gn(new Float32Array(n),3)),a.setAttribute(`aTag`,new gn(new Float32Array(r),1)),a.setIndex(new gn(new Uint32Array(i),1)),a.computeBoundingSphere(),a}}}function Lu(e,t){let n=Iu(),r=[],i=[.76,.56,.15],a=[.22,.29,.21],o=[.24,.2,.17],s=[.2,.23,.26],c=[.42,.41,.38],l=[.78,.79,.76],u=[.06,.065,.07],d=[.94,.98,1],f=[1,.88,.68],p=(e,t,n=1)=>{r.push({pos:e.slice(),col:[t[0]*n,t[1]*n,t[2]*n]})},m=(e,t,r,i,a)=>{let o=[];for(let n=0;n<=6;n++){let i=n/6,a=Cu(e,t,i);a[1]-=Math.sin(i*Math.PI)*r,o.push(a)}n.addTube(o,i,i,4,a,0)},h=(e,t,n=1)=>{if(t.shape.startsWith(`cheyenne`)){let r=e[0]-t.pos[0],i=e[2]-t.pos[2],a=Math.cos(-t.rotY),o=Math.sin(-t.rotY),s=r*a-i*o,c=r*o+i*a;return Math.abs(s)<t.halfW+n&&Math.abs(c)<t.halfL+n&&e[1]>t.pos[1]-t.floorH-n&&e[1]<t.pos[1]+t.archTop+n}return xu(e,t.pos)<t.radius+n},g=t.id===3?6:12;for(let r of e.edges){if(r.isStub)continue;let _=e.rooms[r.a],v=e.rooms[r.b];if(r.isArched){let e=gu(v.pos,_.pos),t=Math.max(1,Math.hypot(e[0],e[2])),r=e[0]/t,h=e[2]/t,g=Math.atan2(r,h),y=-h,b=r,x=e=>{let t=Math.cos(e.rotY),n=Math.sin(e.rotY);return Math.abs(r*t-h*n)*e.halfW+Math.abs(r*n+h*t)*e.halfL},S=x(_)+.35,C=t-(x(v)+.35);for(let e=0;e<2;e++){let a=Math.max(.02,Math.min(.98,(e===0?S:C)/t)),l=Cu(_.pos,v.pos,a),u=e===0?-1:1;n.addParabolicArch(l,g,6.24,6.5,5.44,.68,14,c,.2),n.addParabolicArch(l,g,5.92,6.5,5.12,.24,14,o,0);for(let t of[-1,1]){let a=l[0]+t*6.45*y,d=l[2]+t*6.45*b;if(n.addBox(a,l[1]-2.4,d,1.15,8,1.8,g,c,.2),n.addBox(l[0]+t*5.98*y,l[1]-5.75,l[2]+t*5.98*b,.3,1.45,1.55,g,i,.5),t===1){let t=g+(e===0?.3:-.3),i=l[0]+y*5.65+u*.92*r,a=l[2]+b*5.65+u*.92*h;n.addBox(i,l[1]-3.1,a,.4,6.2,2.65,t,s,0),n.addBox(i-y*.24,l[1]-2.9,a-b*.24,.16,.26,1.05,t,o,0)}let m=[l[0]+t*5.45*y,l[1]+2.35,l[2]+t*5.45*b];n.addBox(l[0]+t*5.78*y,l[1]+2.45,l[2]+t*5.78*b,.45,.2,.2,g,o,0),n.addBox(m[0],m[1],m[2],.24,.36,.24,g,f,1),t===-1&&p(m,f,.65)}n.addBox(l[0]+u*.45*r,l[1]+4.95,l[2]+u*.45*h,1.95,.72,.32,g,s,0)}if(C>S+6){let e=C-S,i=Math.max(3,Math.round(e/5.8)),c=Cu(_.pos,v.pos,S/t),x=Cu(_.pos,v.pos,C/t);for(let e of[-.82,-.46,0,.46,.82]){let t=e*5.3,r=1.05+3.87*Math.max(0,1-e*e*.78);n.addTube([[c[0]+y*t,c[1]+r,c[2]+b*t],[x[0]+y*t,x[1]+r,x[2]+b*t]],.18,.18,4,a,0)}n.addTube([[c[0],c[1]+4.3,c[2]],[x[0],x[1]+4.3,x[2]]],.54,.54,8,l,.7);let w=c;for(let c=1;c<=i;c++){let l=(S+c/i*e)/t,x=Cu(_.pos,v.pos,l);if(c<i){n.addParabolicArch(x,g,5.3,6.45,4.94,.34,14,c%2==0?a:o,0),n.addRing([x[0],x[1]+4.3,x[2]],[r,(v.pos[1]-_.pos[1])/t,h],.58,.07,8,s,0);for(let e of[-1,1]){let t=x[0]+e*2.3*y,r=x[2]+e*2.3*b,i=x[1]+3.4;n.addTube([[t,x[1]+4.55,r],[t,i+.12,r]],.035,.035,4,s,0),n.addBox(t,i+.08,r,.24,.14,2.85,g,s,0),n.addBox(t,i-.04,r,.15,.12,2.55,g,d,1)}let e=c%2==0;p([x[0],x[1]+3.2,x[2]],e?d:[.98,.92,.8],1.25);for(let e of[-1,1])n.addBox(x[0]+e*5.02*y,x[1]-6.38,x[2]+e*5.02*b,.24,.12,.55,g,f,1)}for(let e of[-1,1]){let t=e*5.08;m([w[0]+y*t,w[1]-2.1,w[2]+b*t],[x[0]+y*t,x[1]-2.1,x[2]+b*t],.62,.095,u),m([w[0]+y*t,w[1]-2.65,w[2]+b*t],[x[0]+y*t,x[1]-2.65,x[2]+b*t],.78,.075,u);let n=e*2.35;m([w[0]+y*n,w[1]+3.5,w[2]+b*n],[x[0]+y*n,x[1]+3.5,x[2]+b*n],.42,.04,u)}w=x}}}else{let e=r.curvePts,a=-1,o=-1;for(let t=0;t<=24;t++){let n=t/24,r=Eu(e,n);!h(r,_,.5)&&!h(r,v,.5)&&(a<0&&(a=n),o=n)}(a<0||o<=a+.05)&&(a=.25,o=.75);let s=Math.max(2,Math.min(6,Math.round(xu(_.pos,v.pos)/9.5))),c=r.tunnelR||5.4;for(let r=0;r<=s;r++){let l=a+r/s*(o-a),u=Eu(e,l),d=Su(gu(Eu(e,Math.min(1,l+.03)),u)),f=r===0||r===s,m=t.id<=2&&f;if(n.addRing(u,d,c+.15,f?.42:.3,g,m?i:t.darkSteel,m?.5:0),f||r%2==1){let e=r%2==1?t.trim:t.warmLight;n.addRing(u,d,c-.08,f?.11:.085,g,e,1),r%2==1&&p(u,e,1.05)}}}}for(let r of e.rooms)if(r.shape===`cheyenne_hangar`||r.shape===`cheyenne_cmd`){let h=Math.cos(r.rotY),g=Math.sin(r.rotY),_=(e,t,n)=>[r.pos[0]+e*h+n*g,r.pos[1]+t,r.pos[2]-e*g+n*h],v=(e,t,i,a,o,s,c,l=0)=>{let u=_(e,t,i);n.addBox(u[0],u[1],u[2],a,o,s,r.rotY,c,l)},y=r.shape===`cheyenne_hangar`?[-.82,-.46,.46,.82]:[-.7,.7];for(let e=0;e<y.length;e++){let t=y[e]*r.halfL,i=r.pos[0]+g*t,s=r.pos[2]+h*t;n.addParabolicArch([i,r.pos[1],s],r.rotY,r.halfW-.45,r.floorH,r.archTop-.45,.5,16,e%2==0?a:o,0)}for(let e of[-.74,-.4,0,.4,.74]){let t=e*(r.halfW-.5),i=1.1+(r.archTop-1.55)*Math.max(0,1-e*e*.78);n.addTube([_(t,i,-r.halfL*.9),_(t,i,r.halfL*.9)],.24,.24,4,a,0)}n.addTube([_(0,r.archTop-1.55,-r.halfL*.92),_(0,r.archTop-1.55,r.halfL*.92)],.88,.88,10,l,.7);for(let e of[-.65,-.22,.22,.65])n.addRing(_(0,r.archTop-1.55,e*r.halfL),[g,0,h],.93,.09,10,s,0);let b=r.shape===`cheyenne_hangar`?[-.64,-.22,.22,.64]:[-.55,0,.55],x=r.halfW*.34,S=r.archTop-2.65;for(let e=0;e<b.length;e++){let t=b[e]*r.halfL;for(let i of[-1,1]){let a=i*x;n.addTube([_(a,r.archTop-1.2,t),_(a,S+.14,t)],.045,.045,4,s,0),v(a,S+.12,t,.34,.18,4.4,s,0),v(a,S-.04,t,.22,.14,4.1,d,1),e>0&&m(_(a,S+.14,b[e-1]*r.halfL),_(a,S+.14,t),.55,.045,u)}p(_(0,S-.25,t),e%2==0?d:[.98,.92,.8],1.28)}if(r.shape===`cheyenne_hangar`){let t=r.archTop-4.1,l=[.56,.4,.12];v(0,t,-4.6,r.halfW*1.78,.82,.62,l,0),v(0,t,-6.4,r.halfW*1.78,.82,.62,l,0),v(0,t+.44,-5.5,r.halfW*1.65,.18,1.35,s,0),v(-(r.halfW-1),t-.62,0,.85,.6,r.halfL*1.75,o,0),v(+(r.halfW-1),t-.62,0,.85,.6,r.halfL*1.75,o,0),v(-4.2,t-.62,-5.5,2.7,1,2.3,s,0),v(-4.2,t-1.25,-5.5,1.1,.2,.45,f,1),n.addTube([_(-4.65,t-1.05,-5.5),_(-4.65,t-2.9,-5.5)],.055,.055,4,u,0),n.addTube([_(-3.75,t-1.05,-5.5),_(-3.75,t-2.9,-5.5)],.055,.055,4,u,0),v(-4.2,t-3.15,-5.5,1.8,.52,.82,i,.5);for(let e=0;e<4;e++){let n=-3+e*3.1,r=n+3.1;m(_(n,t-.45,-4.55),_(r,t-.45,-4.55),.78,.055,u)}let d=r.halfW-3.3,h=-r.halfL+6.8;v(d,-r.floorH+.34,h,4.9,.68,8.6,i,.5),v(d,-r.floorH+2.25,h,4.4,3.15,8,c,.2),v(d-2.24,-r.floorH+1.85,h+1.6,.18,2.25,1.45,s,0),v(d-2.3,-r.floorH+3.18,h+1.6,.16,.2,.48,f,1);for(let e=0;e<5;e++){let t=h-2.8+e*.32;n.addTube([_(d-2.28,-r.floorH+.6,t),_(d-2.28,-r.floorH+6.3,t)],.085,.085,5,a,0)}v(d-2.34,-r.floorH+2.1,h-.55,.34,1.15,.85,s,0),v(d-2.52,-r.floorH+2.45,h-.72,.06,.08,.08,[.22,.95,.45],1),v(d-2.52,-r.floorH+2.45,h-.54,.06,.08,.08,f,1);for(let e=0;e<4;e++){let t=h+3.35+e*.36;n.addTube([_(d-2.58,-r.floorH+.68,t),_(d-2.58,-r.floorH+2.28,t)],.14,.13,6,e%2==0?a:o,0)}v(d-2.58,-r.floorH+1.65,h+3.9,.38,.1,1.65,s,0),v(d-.25,-r.floorH+4.95,h,5.1,2.45,8.4,o,0),v(d-.35,-r.floorH+6.32,h,5.4,.35,8.8,s,0),v(d-2.82,-r.floorH+5,h,.18,1.18,6.6,[.68,.86,.92],1);for(let e of[-2.2,0,2.2])v(d-2.86,-r.floorH+5,h+e,.24,1.24,.18,s,0);v(d-2.82,-r.floorH+4.22,h,.22,.2,6.6,f,1),p(_(d-3.6,-r.floorH+4.8,h),f,.7),n.addTube([_(d,-r.floorH+6.5,h-1.5),_(d,-r.floorH+9.2,h-1.5)],.09,.045,5,s,0),v(d,-r.floorH+9.25,h-1.5,.26,.26,.26,[1,.22,.1],1);let g=-r.halfW+2.5,y=-r.halfL+6.8;v(g+1.35,-r.floorH+1.15,y,.55,2.3,8,c,.2),v(g,-r.floorH+4.2,y,3.2,.32,8.2,s,0),v(g+1.52,-r.floorH+4.95,y,.12,.12,8.2,l,0);for(let e of[-3.6,0,3.6])v(g+1.4,-r.floorH+2.1,y+e,.28,4.2,.28,o,0);if(m(_(g+1.68,-r.floorH+2,y-3.6),_(g+1.68,-r.floorH+2,y+3.6),.72,.11,u),m(_(g+1.68,-r.floorH+1.55,y-3.6),_(g+1.68,-r.floorH+1.55,y+3.6),.86,.08,u),v(g+3.4,-r.floorH+.22,y+2.8,2.6,.44,.55,c,.2),v(d-4.4,-r.floorH+.22,h+2.8,2.6,.44,.55,c,.2),v(g-.1,-r.floorH+.95,y-1.8,2.1,1.9,2.7,a,0),v(g+.1,-r.floorH+.7,y+1.8,1.75,1.4,2.3,l,0),v(g+1.05,-r.floorH+1.15,y+1.8,.16,.26,.45,f,1),(r.role===`entry`||r.role===`start`)&&!e.edges.some(t=>{if(t.a!==r.id&&t.b!==r.id)return!1;let n=e.rooms[t.a===r.id?t.b:t.a];return n&&n.pos[2]-r.pos[2]>8})){let e=r.halfL-1.35,t=12.6,u=-r.floorH+t*.5;v(-11.649999999999999,u+.35,e-.55,2.7,13.799999999999999,2.1,c,.2),v(11.649999999999999,u+.35,e-.55,2.7,13.799999999999999,2.1,c,.2),v(0,-r.floorH+t+1.05,e-.65,25.999999999999996,2.2,2.3,c,.2),v(-11.649999999999999,-r.floorH+.95,e-1.55,2.4,1.9,.32,i,.5),v(11.649999999999999,-r.floorH+.95,e-1.55,2.4,1.9,.32,i,.5),v(-11.249999999999998,-r.floorH+.65,e-2.35,.72,1.3,.72,i,.5),v(11.249999999999998,-r.floorH+.65,e-2.35,.72,1.3,.72,i,.5),v(0,-r.floorH+t+2.35,e-1.15,r.halfW*1.65,.65,1.15,s,0);for(let i of[-1,1])n.addTube([_(i*13.8,-r.floorH+t+2.35,e-1.55),_(i*2.2,-r.floorH+t+2.35,e-1.55)],.36,.3,8,o,0),v(i*7.8,-r.floorH+t+2.35,e-1.45,1.85,1.25,1.25,a,0);for(let n of[-1,1]){let c=n*5.319999999999999;v(c,u,e-.15,10.2,t,.95,s,0),v(c,u+.4,e-.52,9.1,10.399999999999999,.36,a,0);for(let t of[1.85,5.1,8.35,11.45])v(c,-r.floorH+t,e-.78,10.299999999999999,.58,.56,o,0);for(let t of[-3.4,0,3.4])v(c+t,u+.4,e-.76,.48,11.2,.52,s,0);v(c,-r.floorH+.75,e-.8,10.049999999999999,1.45,.42,i,.5),v(n*10.799999999999999,-r.floorH+t-1.2,e-1.75,.58,.58,.45,s,0),v(n*10.799999999999999,-r.floorH+t-1.2,e-2.02,.34,.44,.26,[1,.58,.14],1)}v(0,u,e-.72,.52,t,.78,[.14,.16,.18],0);for(let t of[2.6,5.8,9,11.1])v(0,-r.floorH+t,e-1.05,2.35,.52,.48,l,0),v(0,-r.floorH+t,e-1.28,.65,.68,.28,s,0);v(0,-r.floorH+.06,e-1.1,24.299999999999997,.14,.55,s,0);for(let n of[-6,6])v(n,-r.floorH+t+.35,e-1.85,1.8,.24,.55,s,0),v(n,-r.floorH+t+.18,e-1.85,1.5,.16,.36,f,1),p(_(n,-r.floorH+t-.5,e-2.6),f,.92)}}else if(r.shape===`cheyenne_cmd`){for(let e of[-1,1]){let c=e*10.3,l=-9.8;for(let e of[-1.7,1.7])for(let t of[-2.3,2.3])n.addTube([_(c+e,-r.floorH,l+t),_(c+e,-r.floorH+1.35,l+t)],.5,.42,6,o,0),n.addRing(_(c+e,-r.floorH+.65,l+t),[0,1,0],.54,.11,8,i,.5);v(c,-r.floorH+4.1,l,4.6,5.5,6.4,s,0),v(c,-r.floorH+7.1,l,4.9,.52,6.8,o,0),v(c,-r.floorH+7.8,l,2.6,.95,3.2,t.steel,0);for(let t=0;t<4;t++)n.addTube([_(c-e*2.36,-r.floorH+1.2,-8+t*.3),_(c-e*2.36,-r.floorH+7,-8+t*.3)],.08,.08,5,a,0);v(c-e*2.34,-r.floorH+3,-10.4,.16,.92,3.6,[.7,.86,.92],1),v(c-e*2.34,-r.floorH+5.2,-10.4,.16,.92,3.6,f,1);for(let t of[-1.2,0,1.2])v(c-e*2.38,-r.floorH+3,-10.4+t,.22,.98,.16,s,0),v(c-e*2.38,-r.floorH+5.2,-10.4+t,.22,.98,.16,s,0);p(_(c-e*3.2,-r.floorH+4,l),f,.72)}v(0,6.4,-9.8,16.4,2.2,3.2,s,0),v(0,6.4,-8.15,10.2,1.35,.18,[.56,.86,.96],1),v(0,7.22,-8.15,10.4,.2,.22,f,1),v(0,5.22,-9.8,16.8,.32,3.4,i,.5)}}else if(r.shape===`cheyenne_jct`){let e=r.pos[1]+5.95;n.addBox(r.pos[0],e,r.pos[2],14.5,.44,.82,0,o,0),n.addBox(r.pos[0],e,r.pos[2],.82,.44,14.5,0,o,0),n.addBox(r.pos[0],e-.34,r.pos[2],3.8,.32,3.8,0,s,0),n.addBox(r.pos[0],e-.54,r.pos[2],2.9,.14,2.9,0,d,1),p([r.pos[0],e-.75,r.pos[2]],d,1.55);for(let e of[-1,1])for(let t of[-1,1]){let a=r.pos[0]+e*7.8,o=r.pos[2]+t*7.8;n.addBox(a,r.pos[1]-r.floorH+.85,o,1.35,1.7,1.35,0,c,.2),n.addBox(a,r.pos[1]-r.floorH+1.82,o,1.25,.28,1.25,0,i,.5),n.addBox(a,r.pos[1]-r.floorH+2.12,o,.42,.32,.42,0,f,1)}}else r.isBoxCavern||(n.addRing([r.pos[0],r.pos[1]-r.floorH*.68,r.pos[2]],[0,1,0],r.radius*.56,.36,14,t.darkSteel,0),n.addRing([r.pos[0],r.pos[1]-r.floorH*.64,r.pos[2]],[0,1,0],r.radius*.53,.1,14,t.trim,1)),p([r.pos[0],r.pos[1]+2.8,r.pos[2]],t.warmLight,1.35);return{geo:n.toGeometry(),fixtures:r}}function Ru(e,t,n=-.55){let r=e.slice();for(let e=0;e<5;e++){let e=t.evalFullSDF(r[0],r[1],r[2])-n;if(Math.abs(e)<.25)break;let[i,a,o]=t.evalGrad(r[0],r[1],r[2]);r[0]+=i*e*.65,r[1]+=a*e*.65,r[2]+=o*e*.65}return r}function zu(e,t,n,r){let i=Du(r*97+n.id*419),a=Iu(),o=n.id>=4?[.96,.24,.38]:[1,.22,.08];for(let r of e.rooms){if(r.shape.startsWith(`cheyenne`)||r.isBoxCavern)continue;let e=r.radius,s=n.id>=4?4:3;for(let n=0;n<s;n++){let c=n/s*Math.PI*2+(i()-.5)*.45,l=(.48+i()*.45)*Math.PI*(i()>.5?1:-1),u=[];for(let i=0;i<=5;i++){let a=i/5,o=c+l*a+Math.sin(a*Math.PI*2.2+n)*.24,s=r.pos[1]-r.floorH*.9+a*(r.floorH+r.archTop*.72),d=e*(.92-(Math.abs(a-.5)*1.4)**2*.14);u.push(Ru([r.pos[0]+Math.cos(o)*d,s,r.pos[2]+Math.sin(o)*d],t,i===0?.45:i===5?-1.4:-.55))}let d=[];for(let e=0;e<=12;e++)d.push(Eu(u,e/12));let f=.78+i()*.34;a.addTube(d,f,.14,5,o,2)}}return a.toGeometry()}function Bu(e){let n=1/0,r=-1/0,a=1/0,s=-1/0,c=1/0,l=-1/0;for(let t of e.prims)t.minX<n&&(n=t.minX),t.maxX>r&&(r=t.maxX),t.minY<a&&(a=t.minY),t.maxY>s&&(s=t.maxY),t.minZ<c&&(c=t.minZ),t.maxZ>l&&(l=t.maxZ);n-=4,r+=4,a-=4,s+=4,c-=4,l+=4;let u=Math.max(8,r-n),d=Math.max(8,s-a),f=Math.max(8,l-c),p=Math.max(24,Math.min(92,Math.round(u/2.2))),m=Math.max(20,Math.min(52,Math.round(d/1.9))),h=Math.max(24,Math.min(92,Math.round(f/2.2))),g=new Uint8Array(p*m*h),v=u/p,y=d/m,b=f/h,x=0;for(let t=0;t<h;t++){let r=c+(t+.5)*b;for(let t=0;t<m;t++){let i=a+(t+.5)*y;for(let t=0;t<p;t++){let a=n+(t+.5)*v,o=-e.evalBaseSDF(a,i,r),s=Math.max(0,Math.min(1,o/18*.5+.5));g[x++]=s*255+.5|0}}}let S=new et(g,p,m,h);return S.format=_,S.type=o,S.minFilter=i,S.magFilter=i,S.wrapS=t,S.wrapT=t,S.wrapR=t,S.unpackAlignment=1,S.needsUpdate=!0,{tex:S,min:new K(n,a,c),invSize:new K(1/u,1/d,1/f)}}var Vu=`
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
`,Hu=`
  precision highp float;
  precision highp sampler3D;
  uniform float uTime;
  uniform sampler3D uSdfTex;
  uniform vec3 uSdfMin;
  uniform vec3 uSdfInvSize;
  uniform vec3 uRockA, uRockB, uRockStrata, uOrgA, uOrgB, uTrim, uWarmLight, uFogColor;
  uniform vec3 uCamPos, uCamFwd;
  uniform vec3 uFlarePos;
  uniform float uFlareInt;
  uniform float uOrganicMix, uEmberFloor, uPulse, uIsCheyenne;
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

    float floorMask = smoothstep(0.38, 0.86, vFloor) * uIsCheyenne;
    vec3 albedo = rockCol;
    vec3 N = N_rock;
    float roughness = mix(0.88, 0.74, strataBand);
    float metallic = 0.02;
    float ao = 1.0 - fissure * 0.36;
    float wetOrgMask = 0.0;

    // CHEYENNE MOUNTAIN BOARD-FORMED CONCRETE LINING + CHIPPED OLIVE DADO + ROCK BOLTS
    float cheyWall = uIsCheyenne * (1.0 - floorMask);
    if (cheyWall > 0.05) {
      float concreteMask = smoothstep(0.28, 0.68, nLow * 0.72 + (1.0 - abs(geomN.y)) * 0.22 + max(0.0, -geomN.y) * 0.35) * cheyWall;
      float plankCoord = (abs(geomN.x) > abs(geomN.z)) ? vWorldPos.z : vWorldPos.x;
      float plankY = vWorldPos.y * 2.85 + plankCoord * 0.015;
      float plankRow = floor(plankY);
      float plankSeg = floor(plankCoord * 0.26 + fract(plankRow * 0.37) * 3.0);
      float plankVar = hash31(vec3(plankRow, plankSeg, 13.7));
      float plankSeamH = smoothstep(0.455, 0.495, abs(fract(plankY) - 0.5));
      float plankSeamV = smoothstep(0.482, 0.498, abs(fract(plankCoord * 0.26 + fract(plankRow * 0.37) * 3.0) - 0.5));
      float plankSeam = max(plankSeamH, plankSeamV * 0.75);
      float woodGrain = noise3(vec3(plankCoord * 1.65, vWorldPos.y * 13.5, (vWorldPos.x + vWorldPos.z) * 0.35));
      vec2 tieGrid = vec2(plankCoord * 0.26, vWorldPos.y * 0.42);
      vec2 tieCell = floor(tieGrid);
      vec2 tieUv = fract(tieGrid) - 0.5;
      float tieOn = step(0.55, hash31(vec3(tieCell, 7.3)));
      float tieHole = tieOn * (1.0 - smoothstep(0.025, 0.048, length(tieUv)));
      float tieDrip = tieOn * (1.0 - smoothstep(0.0, 0.045, abs(tieUv.x))) * smoothstep(-0.38, -0.02, tieUv.y) * step(tieUv.y, 0.0);

      vec3 pouredBase = mix(vec3(0.24, 0.23, 0.20), vec3(0.32, 0.30, 0.26), plankVar);
      vec3 pouredWall = pouredBase * (0.86 + 0.24 * woodGrain) * (1.0 - plankSeam * 0.36) * (1.0 - tieHole * 0.52) * (1.0 - tieDrip * 0.26);
      float dadoBand = smoothstep(0.02, 0.22, vFloor) * (1.0 - smoothstep(0.38, 0.62, vFloor));
      float paintChip = smoothstep(0.36, 0.64, nMid * 0.65 + nHi * 0.35);
      pouredWall = mix(pouredWall, vec3(0.13, 0.23, 0.13) * (0.82 + 0.32 * fineGrit), dadoBand * paintChip * cheyWall * 0.80);

      float seepN = noise3(vec3(vWorldPos.x * 0.48, vWorldPos.y * 0.055, vWorldPos.z * 0.48));
      float wallSeep = smoothstep(0.52, 0.84, seepN) * (1.0 - abs(geomN.y)) * cheyWall;
      pouredWall *= (1.0 - wallSeep * 0.40);

      vec3 boltCell = abs(fract(vWorldPos * 0.285) - 0.5);
      float boltPlate = (1.0 - smoothstep(0.024, 0.040, max(boltCell.y, min(boltCell.x, boltCell.z)))) * (1.0 - abs(geomN.y)) * (1.0 - concreteMask * 0.85);

      albedo = mix(albedo, pouredWall, concreteMask * 0.86);
      albedo = mix(albedo, vec3(0.18, 0.16, 0.14), boltPlate * cheyWall * 0.72);
      vec3 N_conc = normalize(geomN + vec3(dNRock.x * 0.18, (plankSeam - 0.5) * 0.32 + (woodGrain - 0.5) * 0.16, dNRock.z * 0.18));
      N = normalize(mix(N, N_conc, concreteMask * 0.82));
      roughness = mix(roughness, mix(0.74, 0.22, wallSeep), concreteMask * 0.88);
      ao *= mix(1.0, 0.42, smoothstep(0.05, 0.38, vFloor) * (1.0 - floorMask));
    }

    // WORN SEALED INDUSTRIAL CONCRETE HANGAR FLOOR + TIRE TRACKS + SPECULAR AISLE POLISH
    float floorSpecBoost = 0.0;
    if (floorMask > 0.01) {
      vec2 fGrid = abs(fract(vWorldPos.xz * 0.125) - 0.5);
      float slabSeam = smoothstep(0.478, 0.498, max(fGrid.x, fGrid.y));
      float grime = smoothstep(0.32, 0.76, nLow * 0.58 + nMid * 0.42);
      float dampPatch = smoothstep(0.44, 0.78, nLow * 0.65 + nHi * 0.35) * (1.0 - slabSeam);
      float oilSpot = smoothstep(0.74, 0.88, noise3(vWorldPos * 0.24 + vec3(9.1, 0.0, 3.7)));

      vec3 concrete = vec3(0.24, 0.23, 0.20) * (0.84 + 0.28 * fineGrit) * (0.90 + 0.18 * microGrit);
      concrete *= (1.0 - slabSeam * 0.58) * (1.0 - grime * 0.30) * (1.0 - dampPatch * 0.24) * (1.0 - oilSpot * 0.42);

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
      float floorRough = clamp(0.44 - dampPatch * 0.24 - aislePolish * 0.18 - oilSpot * 0.14 + slabSeam * 0.36 + grime * 0.10, 0.13, 0.86);
      roughness = mix(roughness, floorRough, floorMask);
      floorSpecBoost = floorMask * (1.0 - floorRough);
      vec3 floorN = normalize(geomN + vec3(fineGrit - 0.5, 0.0, microGrit - 0.5) * mix(0.085, 0.018, clamp(dampPatch + aislePolish * 0.45, 0.0, 1.0)));
      N = normalize(mix(N, floorN, floorMask));
      ao *= mix(1.0, 0.52, smoothstep(0.86, 0.40, vFloor));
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
    col += uTrim * (bioEmissive * 0.95) + vec3(1.0, 0.32, 0.06) * (emberGlow * 2.4);

    float fogF = 1.0 - exp(-pow(vViewDepth * 0.0068, 1.52));
    col = mix(col, uFogColor * 0.42, clamp(fogF, 0.0, 0.90));

    float ssrWeight = floorMask * clamp((0.68 - roughness) * 1.65, 0.0, 0.92);
    outColor = vec4(col, ssrWeight);
  }
`,Uu=`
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
`,Wu=`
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
    vec3 N = normalize(vWorldNorm) * (gl_FrontFacing ? 1.0 : -1.0);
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
        float bolt = 1.0 - smoothstep(0.04, 0.075, length(fract(vWorldPos.xy * 1.3 + vWorldPos.zy * 1.3) - 0.5));
        float rustMask = smoothstep(0.46, 0.78, nA * 0.55 + nB * 0.45 + seam * 0.45);
        vec3 rustCol = mix(vec3(0.20, 0.09, 0.045), vec3(0.34, 0.16, 0.065), nMicro);
        base = mix(vCol * (0.84 + 0.22 * nB), rustCol, rustMask * 0.80);
        base = base * (1.0 - seam * 0.44) + vec3(0.06) * bolt;
        roughness = mix(0.34, 0.84, rustMask);
        metallic = mix(0.70, 0.14, rustMask);
        N = normalize(N + vec3(nB - 0.5, nMicro - 0.5, seam * 0.3) * 0.16);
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
`;function Gu(e){let t=Ou[e.floor]||Ou[1],n=e.floor===1,r=Mu(e),i=Nu(r,t,n),a=Fu(i,n?2.4:2.6,n),o=Bu(i),s=Lu(r,t),c=t.tendrilsOn?zu(r,i,t,e.seed||1986):null,l=s.fixtures.length?s.fixtures:r.rooms.map(e=>({pos:[e.pos[0],e.pos[1]+2.5,e.pos[2]],col:t.warmLight})),u=Array.from({length:16},()=>new K(0,9999,0)),d=Array.from({length:16},()=>new K(0,0,0)),f=new bi({glslVersion:P,vertexShader:Vu,fragmentShader:Hu,side:0,uniforms:{uTime:{value:0},uSdfTex:{value:o.tex},uSdfMin:{value:o.min},uSdfInvSize:{value:o.invSize},uRockA:{value:new K(...t.rockA)},uRockB:{value:new K(...t.rockB)},uRockStrata:{value:new K(...t.rockStrata)},uOrgA:{value:new K(...t.orgA)},uOrgB:{value:new K(...t.orgB)},uTrim:{value:new K(...t.trim)},uWarmLight:{value:new K(...t.warmLight)},uFogColor:{value:new K(...t.fog)},uCamPos:{value:new K},uCamFwd:{value:new K(0,0,-1)},uFlarePos:{value:new K(0,-999,0)},uFlareInt:{value:0},uOrganicMix:{value:t.organicPct/100},uEmberFloor:{value:t.emberFloor},uPulse:{value:t.pulse},uIsCheyenne:{value:+!!n},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:u},uLightCols:{value:d}}}),p=new bi({glslVersion:P,vertexShader:Uu,fragmentShader:Wu,side:2,uniforms:{uTime:{value:0},uSdfTex:{value:o.tex},uSdfMin:{value:o.min},uSdfInvSize:{value:o.invSize},uCamPos:{value:new K},uCamFwd:{value:new K(0,0,-1)},uFogColor:{value:new K(...t.fog)},uHorizonBend:{value:0},uLightCount:{value:0},uLights:{value:u},uLightCols:{value:d}}}),m=new J,h=new X(a,f);if(h.frustumCulled=!1,m.add(h),s.geo){let e=new X(s.geo,p);e.frustumCulled=!1,m.add(e)}if(c){let e=new X(c,p);e.frustumCulled=!1,m.add(e)}return{group:m,sdfField:i,bgColor:t.bg,hasCheyenneFloors:n,updateFrame:(e,t,n,r,i,a=0)=>{let o=e[0],s=e[1],c=e[2],m=l.slice().sort((e,t)=>(e.pos[0]-o)**2+(e.pos[1]-s)**2+(e.pos[2]-c)**2-((t.pos[0]-o)**2+(t.pos[1]-s)**2+(t.pos[2]-c)**2)),h=Math.min(16,m.length);for(let e=0;e<16;e++){let t=m[e];t?(u[e].set(t.pos[0],t.pos[1],t.pos[2]),d[e].set(t.col[0],t.col[1],t.col[2])):(u[e].set(0,9999,0),d[e].set(0,0,0))}f.uniforms.uTime.value=n,f.uniforms.uCamPos.value.set(o,s,c),f.uniforms.uCamFwd.value.set(t[0],t[1],t[2]),f.uniforms.uFlarePos.value.set(r[0],r[1],r[2]),f.uniforms.uFlareInt.value=i,f.uniforms.uHorizonBend.value=a,f.uniforms.uLightCount.value=h,p.uniforms.uTime.value=n,p.uniforms.uCamPos.value.set(o,s,c),p.uniforms.uCamFwd.value.set(t[0],t[1],t[2]),p.uniforms.uHorizonBend.value=a,p.uniforms.uLightCount.value=h},dispose:()=>{a.dispose(),s.geo&&s.geo.dispose(),c&&c.dispose(),o.tex.dispose(),f.dispose(),p.dispose()}}}var Ku=`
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
}`;function qu({mode:e=0,baseColor:t=[.78,.76,.72],darkColor:n=[.34,.35,.39],emberStrength:r=0,peristalsis:i=0,warp:a=0,nerveStrength:o=0,side:s=0}={}){return new bi({side:s,uniforms:{uTime:{value:0},uMode:{value:e},uBaseColor:{value:new K(...t)},uDarkColor:{value:new K(...n)},uEmberStrength:{value:r},uPeristalsis:{value:i},uWarp:{value:a},uHorizonBend:{value:0},uNerveStrength:{value:o},uShipLightPos:{value:new K(0,0,-2)},uFlarePos:{value:new K(0,-999,0)},uFlareInt:{value:0},uHellLightPos:{value:new K(0,-18,-140)}},vertexShader:Ku,fragmentShader:`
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
}`})}function Ju(){return new bi({side:2,uniforms:{uTime:{value:0}},vertexShader:Ku,fragmentShader:`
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
}`})}function Yu(){return new bi({side:2,uniforms:{uTime:{value:0}},vertexShader:`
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
}`})}function Xu(){return new bi({side:2,uniforms:{uTime:{value:0},uStabilized:{value:0}},vertexShader:`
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
}`})}function Zu(){return new bi({uniforms:{uTime:{value:0},uMorph:{value:.7}},vertexShader:`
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
}`})}function Qu(){return new bi({uniforms:{uTime:{value:0}},vertexShader:`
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
}`})}function $u(){let e=qu({mode:0,baseColor:[.82,.8,.76],darkColor:[.46,.48,.52],side:2}),t=qu({mode:0,baseColor:[.8,.78,.74],darkColor:[.42,.44,.48],side:1}),n=qu({mode:1,baseColor:[.62,.58,.54],darkColor:[.24,.23,.26],emberStrength:.55,peristalsis:.18,warp:.22,side:2}),r=qu({mode:1,baseColor:[.58,.54,.52],darkColor:[.22,.21,.24],emberStrength:.75,peristalsis:.22,warp:.28,side:1}),i=qu({mode:2,baseColor:[.64,.6,.56],darkColor:[.22,.2,.23],emberStrength:.5,peristalsis:.48,warp:.55,side:2}),a=qu({mode:2,baseColor:[.62,.58,.54],darkColor:[.2,.18,.22],emberStrength:.55,peristalsis:.58,warp:.68,side:1}),o=qu({mode:2,baseColor:[.58,.54,.5],darkColor:[.18,.16,.2],emberStrength:.28,peristalsis:.35,warp:.4,side:0}),s=qu({mode:3,baseColor:[.78,.3,.38],darkColor:[.36,.06,.15],peristalsis:1.05,warp:1.15,nerveStrength:1.35,side:2}),c=qu({mode:3,baseColor:[.8,.32,.4],darkColor:[.34,.05,.14],peristalsis:1.12,warp:1.22,nerveStrength:1.45,side:1}),l=qu({mode:3,baseColor:[.86,.26,.44],darkColor:[.28,.04,.18],emberStrength:.4,peristalsis:1.45,warp:1.55,nerveStrength:1.75,side:2}),u=qu({mode:3,baseColor:[.88,.28,.46],darkColor:[.26,.04,.16],emberStrength:.45,peristalsis:1.52,warp:1.62,nerveStrength:1.85,side:1}),d=Ju(),f=Yu(),p=Xu(),m=Zu(),h=Qu(),g=lu(0xf4fcff,2536703,1.85),_=lu(0xfff4d0,0xff6e14,1.8),v=lu(0xd4fff2,1108136,1.85),y=lu(0xffe0c8,0xff2808,1.75),b=new Un({color:131845}),x=[e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h,g,_,v,y],S=[e,t,n,r,i,a,o,s,c,l,u];return{apron:new Si({color:0xded9cd,roughness:.85,metalness:.08}),concrete:new Si({color:0xc8c3b8,roughness:.82,metalness:.12}),concreteIn:new Si({color:0xc0bbb0,roughness:.82,metalness:.12,side:1}),concreteDbl:new Si({color:0xc0bbb0,roughness:.82,metalness:.12,side:2}),darkSteel:new Si({color:6450300,roughness:.34,metalness:.72}),obsidian:new Si({color:3093570,roughness:.24,metalness:.82}),wroughtIron:new Si({color:2631214,roughness:.42,metalness:.68}),jetHull:new Si({color:0xd0d6df,roughness:.36,metalness:.54}),beacon:new Un({color:65416}),enemyEye:new Un({color:2293674}),hellEmber:new Un({color:0xff2205}),lanceBoltMat:g,prismBoltMat:_,orbRingMat:v,enemyPlasmaMat:y,blackHoleMat:b,industrial:e,industrialIn:t,basalt:n,basaltIn:r,gothicStone:i,gothicStoneIn:a,gothicStoneSolid:o,vascular:s,vascularIn:c,livingCore:l,livingCoreIn:u,magma:d,hellfireFlame:f,hellPortal:p,wallEye:m,tendril:h,animatedMaterials:x,surfaceMaterials:S}}function ed(e,t=1){let n=new J,r=new X(new Ar(.62,3.6,6),e.jetHull);r.rotation.x=-Math.PI/2,r.position.set(0,.2,-3.4),n.add(r);let i=new X(new Z(2.3,.72,4.6),e.jetHull);i.position.set(0,.15,.2),n.add(i);for(let t of[-.95,.95]){let r=new X(new kr(.46,.52,4.2,8),e.darkSteel);r.rotation.x=Math.PI/2,r.position.set(t,.05,1.1),n.add(r);let i=new X(new Z(.14,1.45,1.55),e.jetHull);i.position.set(t*1.05,.95,2.25),i.rotation.z=t>0?-.18:.18,n.add(i)}for(let t of[-1,1]){let r=new X(new Z(3.8,.14,1.45),e.jetHull);r.position.set(t*2.5,.22,.45),r.rotation.y=t*-.46,n.add(r);let i=new X(new Z(1.7,.1,.9),e.jetHull);i.position.set(t*1.75,.05,2.55),i.rotation.y=t*-.35,n.add(i)}let a=new X(new li(.55,8,6),e.obsidian);return a.scale.set(.85,.65,2.4),a.position.set(0,.65,-1.45),n.add(a),n.scale.setScalar(t),n}function td(e,t,n,r,i,a,o){let s=new J;for(let o of[-1,1]){let c=Math.max(1,t),l=new X(new Z(i,c,r),a);l.position.set(o*e,c*.5,0),s.add(l);for(let c=0;c<7;c++){let l=c/7,u=(c+1)/7,d=o*e*Math.cos(l*Math.PI*.5),f=t+(n-t)*Math.sin(l*Math.PI*.5)**.78,p=o*e*Math.cos(u*Math.PI*.5),m=t+(n-t)*Math.sin(u*Math.PI*.5)**.78,h=new X(new Z(Math.hypot(p-d,m-f)+.18,i*.88,r*.92),a);h.position.set((d+p)*.5,(f+m)*.5,0),h.rotation.z=Math.atan2(m-f,p-d),s.add(h)}}let c=new X(new oi(i*.85,0),o);return c.position.set(0,n-.15,0),s.add(c),s}function nd(e,t,n,r){let i=new J,a=new X(new kr(e*.92,e,t-2.4,8),n);i.add(a);let o=new X(new Z(e*2.5,1.4,e*2.5),n);o.position.y=-t*.5+.7,i.add(o);let s=new X(new Z(e*2.7,1.3,e*2.7),n);s.position.y=t*.5-.65,i.add(s);let c=new X(new ui(e*1.06,.14,6,8),r);return c.rotation.x=Math.PI/2,c.position.y=t*.25,i.add(c),i}function rd(e,t,n){let r=new J,i=Math.max(3,Math.floor(e/1.1));for(let n=0;n<i;n++){let a=new X(new ui(.22,.055,5,8),t);a.position.y=-n*(e/i),a.rotation.y=n%2*(Math.PI/2),r.add(a)}let a=-e,o=new X(new kr(1.25,.55,.95,6),t);o.position.y=a,r.add(o);for(let e=0;e<6;e++){let n=e/6*Math.PI*2,i=new X(new Ar(.11,.85,4),t);i.position.set(Math.cos(n)*1.15,a+.65,Math.sin(n)*1.15),r.add(i)}let s=new X(new Ar(.88,2.35,7,4),n);return s.position.y=a+1.35,r.add(s),r}function id(e,t){let n=new J;if(e===2){let e=new X(new oi(1.45,0),t.wroughtIron);n.add(e);let r=new X(new ui(2.15,.16,6,12),t.obsidian);n.add(r);for(let e of[-1,1]){let r=new X(new Ar(.32,2.3,5),t.wroughtIron);r.position.set(e*1.15,1.35,.15),r.rotation.z=e*-.58,n.add(r);let i=new X(new Z(.28,2.8,.85),t.obsidian);i.position.set(e*2.1,-.1,-.35),i.rotation.z=e*.32,n.add(i)}let i=new X(new oi(.58,0),t.hellEmber);i.position.set(0,0,1.15),n.add(i)}else{let r=new X(new oi(1.42,0),t.obsidian),i=new X(new Z(.55,.48,1.85),t.darkSteel);i.position.set(-1.35,0,0);let a=new X(new Z(.55,.48,1.85),t.darkSteel);a.position.set(1.35,0,0);let o=new X(new li(.45,8,6),t.enemyEye);if(o.position.set(0,0,1.05),n.add(r,i,a,o),e===1){let e=new X(new Z(.22,1.9,1.1),t.darkSteel);e.position.set(0,1.1,-.2),n.add(e)}}return n}function ad(e){let t=new It;t.background=new Y(0xdad5c8),t.add(new qi(0xfffdf6,6052966,2.2));let n=new ua(0xffffff,2.8);n.position.set(22,34,18),t.add(n);let r=new X(new si(240,240),e.apron);r.rotation.x=-Math.PI/2,t.add(r);for(let n=18;n>=-26;n-=4.5){let r=new X(new Z(.45,.04,2.2),e.darkSteel);r.position.set(0,.02,n),t.add(r)}for(let n of[-1,1])for(let r=0;r<5;r++){let i=new X(new Ar(16+r*3,14+r%2*8,5),e.concrete);i.position.set(n*(34+r*6),6,10-r*18),i.rotation.y=r*.7,t.add(i)}let i=ed(e,1.35);i.position.set(-7.8,1.45,2.2),i.rotation.y=-.32,t.add(i);let a=new X(new Z(36,1.6,38),e.concrete);a.position.set(0,20.5,-30),t.add(a);let o=new X(new Z(36,21,1.6),e.concrete);o.position.set(0,10.5,-48.5),t.add(o);for(let n of[-1,1]){let r=new X(new Z(1.8,21,38),e.concrete);r.position.set(n*17.5,10.5,-30),t.add(r);let i=new X(new Z(4.2,21,2.4),e.darkSteel);i.position.set(n*15.8,10.5,-12),t.add(i)}for(let n=-15;n>=-45;n-=6){for(let r of[-1,1]){let i=new X(new Z(1.4,20.5,1.1),e.darkSteel);i.position.set(r*16,10.2,n),t.add(i)}let r=new X(new Z(32,1.1,.9),e.darkSteel);r.position.set(0,19.2,n),t.add(r)}let s=new X(new Z(28.5,15,1),e.darkSteel);s.position.set(0,7.5,-12.2),t.add(s);let c=new X(new ui(7.6,.28,8,36),e.beacon);c.rotation.x=Math.PI/2,c.position.set(0,.18,-28),t.add(c);let l=ou({environment:`cheyenne`});l.root.scale.setScalar(2.15),l.root.position.set(0,3.6,-28),t.add(l.root);let u={group:l.root,ampGroup:l.hullGroup,saucer:l},d=new sa(0xe8fff0,2.6,56,0);return d.position.set(0,12,-28),t.add(d),{scene:t,shutter:s,s4:u}}function od(e){let t=new It;t.background=new Y(0xeae5d9),t.add(new qi(0xfffdf4,6053994,2.1));let n=new ua(0xffffff,2.5);n.position.set(14,48,22),t.add(n);let r=(n,r,i,a,o,s,c)=>{let l=new X(new si(n,r),e.concreteDbl);l.position.set(i,a,o),l.rotation.set(s,c,0),t.add(l)};r(10.8,58,0,0,-25,-Math.PI/2,0),r(10.8,58,0,9.2,-25,Math.PI/2,0),r(58,9.2,-5.4,4.6,-25,0,Math.PI/2),r(58,9.2,5.4,4.6,-25,0,-Math.PI/2),r(10.8,9.2,0,4.6,4,0,Math.PI);for(let n=-2;n>=-52;n-=7.5){for(let r of[-1,1]){let i=new X(new Z(1.1,9.2,1.3),e.darkSteel);i.position.set(r*4.85,4.6,n),t.add(i)}let r=new X(new Z(10.8,.95,.9),e.darkSteel);r.position.set(0,8.75,n),t.add(r)}let i=new X(new Z(.24,.06,86),e.beacon);i.position.set(0,.03,-44),t.add(i);let a=new X(new Z(140,56,2.4),e.concrete);a.position.set(0,37.2,-54),t.add(a);for(let n of[-1,1]){let r=new X(new Z(64,10,2.4),e.concrete);r.position.set(n*36.4,4.6,-54),t.add(r)}let o=new X(new kr(74,74,82,28,1,!0),e.concreteIn);o.position.set(0,22,-122),t.add(o);let s=new X(new Or(75,28),e.concrete);s.rotation.x=Math.PI/2,s.position.set(0,62,-122),t.add(s);let c=new X(new Or(75,28),e.magma);c.rotation.x=-Math.PI/2,c.position.set(0,-18,-122),t.add(c);let l=new X(new Z(8.4,.9,36),e.concrete);l.position.set(0,-.45,-71),t.add(l);for(let n of[-4.05,4.05]){let r=new X(new Z(.3,1.05,35.5),e.darkSteel);r.position.set(n,.52,-71),t.add(r)}let u=new J;u.position.set(0,25,-126);let d=new J,f=new X(new Z(14.8,1.6,70),e.darkSteel);f.position.set(0,2.8,0),d.add(f);let p=new X(new Z(12.2,1.5,44),e.darkSteel);p.position.set(-5.2,2.78,-4),p.rotation.y=.16,d.add(p);let m=new X(new Z(10.6,8.8,58),e.jetHull);m.position.set(0,-2.4,0),d.add(m);let h=new X(new Ar(7.2,16,4),e.jetHull);h.rotation.x=Math.PI/2,h.rotation.z=Math.PI/4,h.position.set(0,-2,36),d.add(h);let g=new X(new Z(4.6,8.8,9.2),e.obsidian);g.position.set(5.8,7.6,-3),d.add(g);let _=new X(new Z(5.2,2.2,6.2),e.jetHull);_.position.set(5.8,12.6,-3),d.add(_);let v=new X(new kr(.32,.72,7.5,6),e.obsidian);v.position.set(5.8,17.2,-3),d.add(v);for(let[t,n,r,i]of[[2.6,15,26,0],[-1.8,14,25,0],[-6.6,-6,22,.16],[-3.2,-9,21,.16]]){let a=new X(new Z(.45,.25,r),e.beacon);a.position.set(t,3.68,n),a.rotation.y=i,d.add(a)}for(let[t,n,r]of[[4.4,24,.3],[4.2,12,.2],[-6.8,14,-.4],[4,-20,.5]]){let i=ed(e,.55);i.position.set(t,4.1,n),i.rotation.y=r,d.add(i)}d.rotation.z=Math.PI,d.rotation.y=.42,u.add(d);let y=new X(new ui(28.5,.58,10,48),e.beacon);u.add(y),t.add(u);let b=new sa(0xd8ffee,2.6,130,0);return b.position.set(0,18,-104),t.add(b),{scene:t,cvnGroup:u,shipModel:d,haloRing:y}}function sd(e){let t=new J,n=new X(new oi(3.3,0),e.hellEmber);t.add(n);let r=new X(new oi(4.2,0),e.wroughtIron);r.scale.set(.95,1.35,.95),t.add(r);for(let n of[-1,1]){let r=new X(new Ar(.85,5.2,6),e.obsidian);r.position.set(n*3.1,4.2,.4),r.rotation.z=n*-.55,t.add(r);let i=new X(new Ar(.42,4,5),e.wroughtIron);i.position.set(n*5,6.8,.7),i.rotation.z=n*-.18,t.add(i)}let i=new J;for(let t=0;t<4;t++){let n=t<2?-1:1,r=t%2==0?1:-1,a=new X(new Z(7.2,1.35,.55),e.obsidian);a.position.set(n*6.8,r*2.5,-1.2),a.rotation.z=n*r*.42,i.add(a);let o=new X(new Z(6.4,.28,.75),e.hellEmber);o.position.set(n*6.8,r*2.5,-.85),o.rotation.z=n*r*.42,i.add(o)}t.add(i);let a=new J;a.add(new X(new ui(6.8,.42,6,16),e.wroughtIron));for(let t=0;t<8;t++){let n=t/8*Math.PI*2,r=new X(new Ar(.38,1.85,4),e.obsidian);r.position.set(Math.cos(n)*7.6,Math.sin(n)*7.6,0),r.rotation.z=n-Math.PI*.5,a.add(r)}t.add(a);let o=new X(new ui(8.5,.34,6,18),e.obsidian);t.add(o);let s=new X(new li(1.15,8,6),e.hellEmber);return s.position.set(0,.2,3.6),t.add(s),{group:t,core:n,wingGroup:i,ringA:a,ringB:o}}function cd(e,t){let n=new It,r=e.floor>=4,i=e.floor>=3;n.background=new Y(r?1837076:i?1971222:2894640),n.add(new qi(r?0xf6c8dc:i?0xf6dcd0:0xf4f2ea,r?3871272:i?3875360:4934998,1.78));let a=new ua(0xffffff,1.45);a.position.set(14,34,16),n.add(a);let o=e.theme.surfaceKind,s=o===`industrial`?t.industrial:o===`basalt`?t.basalt:o===`vascular`?t.vascular:o===`living_core`?t.livingCore:t.gothicStone,c=o===`industrial`?t.industrialIn:o===`basalt`?t.basaltIn:o===`vascular`?t.vascularIn:o===`living_core`?t.livingCoreIn:t.gothicStoneIn,l=r?t.tendril:i?t.wroughtIron:t.darkSteel;t.wallEye&&t.wallEye.uniforms&&t.wallEye.uniforms.uMorph&&(t.wallEye.uniforms.uMorph.value=e.theme.morph||0);let u=[],d=[],f=[],p=[],m=e.floor>=4?7:e.floor>=3?4:1,h=e=>{let[a,o,c]=e.pos,[u,f,p]=e.half,h=(e,t,r,i,a,o,c)=>{let l=new X(new si(e,t,m,m),s);return l.position.set(r,i,a),l.rotation.set(o,c,0),n.add(l),l},g=(e,t,n)=>{let r=Math.max(.1,f-n*.5),i=Math.max(.1,f-n*.5),s=Math.max(.1,u-t*.5);h(u*2,r,a,o+f-r*.5,e,0,0),h(u*2,i,a,o-f+i*.5,e,0,0),h(s,n,a-u+s*.5,o,e,0,0),h(s,n,a+u-s*.5,o,e,0,0)},_=(e,t,n,r)=>{let i=Math.max(.1,f-n*.5),a=Math.max(.1,f-n*.5),s=Math.max(.1,p-t*.5);h(p*2,i,e,o+f-i*.5,c,0,r),h(p*2,a,e,o-f+a*.5,c,0,r),h(s,n,e,o,c-p+s*.5,0,r),h(s,n,e,o,c+p-s*.5,0,r)},v=(e,t,n)=>{let r=Math.max(.1,u-t*.5),i=Math.max(.1,p-n*.5);h(u*2,i,a,e,c-p+i*.5,Math.PI/2,0),h(u*2,i,a,e,c+p-i*.5,Math.PI/2,0),h(r,n,a-u+r*.5,e,c,Math.PI/2,0),h(r,n,a+u-r*.5,e,c,Math.PI/2,0)},y=e.role===`boss`?12.6:10.6,b=11.6;e.portals.nx?_(a-u,y,y,Math.PI/2):h(p*2,f*2,a-u,o,c,0,Math.PI/2),e.portals.px?_(a+u,y,y,-Math.PI/2):h(p*2,f*2,a+u,o,c,0,-Math.PI/2),e.portals.py?v(o+f,b,b):h(u*2,p*2,a,o+f,c,Math.PI/2,0),e.portals.ny?v(o-f,b,b):e.hasLavaFloor||h(u*2,p*2,a,o-f,c,-Math.PI/2,0);let x=null;if(e.portals.pz?g(c+p,y,y):x=h(u*2,f*2,a,o,c+p,0,Math.PI),e.portals.nz?g(c-p,y,y):h(u*2,f*2,a,o,c-p,0,0),e.hasLavaFloor&&!e.portals.ny){let e=new X(new si(u*2.04,p*2.04),t.magma);e.rotation.x=-Math.PI/2,e.position.set(a,o-f+.08,c),n.add(e)}if(e.portals.ny){let e=new X(new ui(6,r?.52:.34,8,r?22:16),r?t.tendril:i?t.hellEmber:t.beacon);e.rotation.x=Math.PI/2,e.position.set(a,o-f+.16,c),n.add(e)}if(e.hasPillars&&e.role!==`boss`){let e=u*.68,s=p*.68;for(let l of[-1,1])for(let u of[-1,1]){let d=r?new X(new kr(.95,1.35,f*1.98,10,6),t.tendril):i?nd(.85,f*1.98,t.gothicStoneSolid,t.wroughtIron):new X(new Z(1.4,f*1.98,1.4),t.darkSteel);d.position.set(a+l*e,o,c+u*s),n.add(d)}}if(i&&e.role!==`boss`){let e=td(u*.94,f*.95,f*1.94,1.1,.95,r?t.vascular:t.gothicStoneSolid,l);e.position.set(a,o-f,c),n.add(e)}if(e.hasBraziers){let r=e.role===`boss`?[[-18,-12],[18,-12],[-18,12],[18,12]]:[[-u*.55,0],[u*.55,0]];for(let[i,s]of r){let r=rd(e.role===`boss`?8.5:5.2,t.wroughtIron,t.hellfireFlame);r.position.set(a+i,o+f-.15,c+s),n.add(r),d.push({mesh:r,phase:a*.13+c*.17+i})}}return{plusZWall:x}},g=new Set(e.anomaly&&e.anomaly.type===`klein_corridor`&&Array.isArray(e.anomaly.segmentRoomIds)?e.anomaly.segmentRoomIds:[]),_=null;if(!e.isBossFloor)_=Gu(e),n.add(_.group),n.background=new Y(..._.bgColor);else for(let t of e.rooms)g.has(t.id)||h(t);let v=e.floor>=4?18:e.floor>=3?12:8,y=e.floor>=4?12:e.floor>=3?6:1,b=e.floor>=4?20:e.floor>=3?12:8,x=(e,i=n)=>{let a=e.halfLen*2,o=new X(new kr(e.radius*1.08,e.radius*1.08,a,v,y,!0),c);o.position.set(e.pos[0],e.pos[1],e.pos[2]),e.axis===`z`?(o.rotation.x=Math.PI/2,o.rotation.y=Math.PI/8):(e.axis===`x`&&(o.rotation.z=Math.PI/2),o.rotation.y=Math.PI/8),i.add(o);for(let t=-e.halfLen*.55;t<=e.halfLen*.55;t+=5.8){let n=new X(new ui(e.radius*1.01,r?.44:.3,8,b),l);e.axis===`z`?(n.position.set(e.pos[0],e.pos[1],e.pos[2]+t),n.rotation.z=Math.PI/8):e.axis===`x`?(n.position.set(e.pos[0]+t,e.pos[1],e.pos[2]),n.rotation.y=Math.PI/2):(n.position.set(e.pos[0],e.pos[1]+t,e.pos[2]),n.rotation.x=Math.PI/2),i.add(n)}if(e.hasTurbine){let n=new J;n.position.set(e.pos[0],e.pos[1],e.pos[2]);let r=new X(new ui(e.radius*.94,.25,6,14),t.obsidian);r.rotation.x=Math.PI/2,n.add(r);for(let r=0;r<4;r++){let i=r/4*Math.PI*2,a=new X(new Z(2.2,.22,.65),t.obsidian);a.position.set(Math.cos(i)*(e.radius*.68),0,Math.sin(i)*(e.radius*.68)),a.rotation.y=-i,n.add(a)}i.add(n),u.push(n)}};if(e.isBossFloor)for(let t of e.tunnels)g.has(t.fromId)||g.has(t.toId)||x(t,n);if(Array.isArray(e.wallEyes))for(let r of e.wallEyes){let e=new J;e.position.set(r.pos[0],r.pos[1],r.pos[2]);let i=new X(new li(r.radius,16,12),t.wallEye),a=new X(new ui(r.radius*1.04,r.radius*.22,8,16),t.tendril);e.add(i,a),n.add(e),f.push({group:e,baseScale:1,phase:r.phase})}if(Array.isArray(e.tendrils))for(let r of e.tendrils){let e=new X(new di(new Vr([new K(...r.start),new K(...r.mid),new K(...r.end)]),14,r.radius,7,!1),t.tendril);n.add(e),p.push({mesh:e,phase:r.phase,baseX:e.position.x})}let S=(e,t=`#f59e0b`,n=`AREA 51 // SUBLEVEL`)=>{if(typeof document>`u`)return new Un({color:t,side:2});let r=document.createElement(`canvas`);r.width=256,r.height=128;let i=r.getContext(`2d`);i.fillStyle=`#181a1d`,i.fillRect(0,0,256,128),i.fillStyle=t,i.fillRect(0,0,256,14),i.fillRect(0,114,256,14),i.fillStyle=`#111315`;for(let e=-20;e<280;e+=26)i.beginPath(),i.moveTo(e,0),i.lineTo(e+12,0),i.lineTo(e+4,14),i.lineTo(e-8,14),i.fill(),i.beginPath(),i.moveTo(e,114),i.lineTo(e+12,114),i.lineTo(e+4,128),i.lineTo(e-8,128),i.fill();i.strokeStyle=t,i.lineWidth=3,i.strokeRect(8,20,240,88),i.fillStyle=`#f3eee2`,i.font=`bold 46px ui-monospace, Menlo, monospace`,i.textAlign=`center`,i.textBaseline=`middle`,i.fillText(e,128,56),i.fillStyle=t,i.font=`bold 14px ui-monospace, Menlo, monospace`,i.fillText(n,128,92);let a=new wr(r);return a.needsUpdate=!0,new Un({map:a,side:2})},C=()=>new bi({side:0,uniforms:{uPortalTex:{value:null},uRes:{value:new G(1280,720)},uTime:{value:0},uActive:{value:1}},vertexShader:`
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
    `}),w={type:e.anomaly?e.anomaly.type:`none`},T=e.anomaly;if(T&&T.type===`five_corner`){if(!_&&(T.closingTunnel&&x(T.closingTunnel,n),T.bay5Tunnel&&x(T.bay5Tunnel,n),T.bay5Room)){let e=T.bay5Room;h({id:99,pos:e.pos,half:e.half,role:`seal`,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!1,[e.oppKey]:!0},hasPillars:!1,hasLavaFloor:!0,hasBraziers:!0})}let r=[`#f59e0b`,`#38bdf8`,`#a855f7`,`#ef4444`],i=r.map(e=>new Un({color:e,side:2}));for(let e=0;e<T.corners.length;e++){let t=T.corners[e],a=S(`BAY 0${e+1}`,r[e],`EXCAVATION RING`),o=new X(new si(6.8,3.4),a);o.position.set(t.pos[0],t.pos[1]+4.8,t.pos[2]),o.lookAt(T.ringCenter[0],t.pos[1]+4.8,T.ringCenter[2]),n.add(o);let s=new X(new ci(4.2,5.2,16),i[e]);s.rotation.x=-Math.PI/2,s.position.set(t.pos[0],t.pos[1]-8.2,t.pos[2]),n.add(s)}let a=new J;a.position.set(T.drillCornerPos[0]+3.8,T.drillCornerPos[1]-4.2,T.drillCornerPos[2]-3.2);let o=new X(new Z(3.4,2.8,5.2),t.darkSteel),s=new X(new Ar(1.55,5.4,8),t.wroughtIron);s.rotation.x=Math.PI/2,s.position.set(0,.2,4.8);let c=new X(new oi(.55,0),t.beacon);c.position.set(0,2.1,-1.2),a.add(o,s,c),n.add(a);let l=e.rooms.find(e=>e.id===T.bay5HostRoomId),u=new J;if(l&&T.bay5DirKey){let e=T.bay5DirKey,r=e===`px`?l.half[0]-.3:e===`nx`?-l.half[0]+.3:0,i=e===`pz`?l.half[2]-.3:e===`nz`?-l.half[2]+.3:0;u.position.set(l.pos[0]+r,l.pos[1],l.pos[2]+i),(e===`px`||e===`nx`)&&(u.rotation.y=Math.PI/2);let a=new X(new Z(11.2,11.2,1.2),t.darkSteel),o=new X(new si(6.8,3.4),S(`BAY 05`,`#34d399`,`SEALED // 5TH ANGLE`));o.position.set(0,.8,e===`nz`||e===`nx`?.68:-.68),(e===`pz`||e===`px`)&&(o.rotation.y=Math.PI),u.add(a,o),n.add(u)}let d=[...T.corners.map(e=>new K(e.pos[0],e.pos[1]-7.4,e.pos[2])),new K(T.corners[0].pos[0],T.corners[0].pos[1]-7.4,T.corners[0].pos[2])],f=new Un({color:3462041,transparent:!0,opacity:.16}),p=new X(new di(new Vr(d,!0),48,.24,6,!0),f);n.add(p),w.drillBit=s,w.bulkheadGroup=u,w.bulkheadBaseY=u.position.y,w.guideCableMat=f}else if(T&&T.type===`monolith_portal`){let e=C();t.animatedMaterials.push(e);let r=(r,i=1)=>{let a=new J;a.position.set(r[0],r[1],r[2]);let o=T.doorHalf[0],s=T.doorHalf[1],c=T.doorHalfThick*2,l=2.1,u=new X(new Z(l,s*2+l,c),t.obsidian);u.position.set(-(o+l*.5),0,0);let d=new X(new Z(l,s*2+l,c),t.obsidian);d.position.set(o+l*.5,0,0);let f=new X(new Z((o+l)*2+1.4,l*1.15,c*1.12),t.obsidian);f.position.set(0,s+l*.55,0);let p=new X(new ui(o+.85,.34,6,18,Math.PI),t.gothicStoneSolid);p.position.set(0,s-1.2,c*.52*i);let m=new X(new si(o*2.02,s*2.02),t.obsidian);m.position.set(0,0,-i*.32),i>0&&(m.rotation.y=Math.PI);let h=new X(new si(o*2,s*2),e);h.position.set(0,0,i*.12),i<0&&(h.rotation.y=Math.PI);let g=new sa(0xff7a42,4.2,24,1.4);return g.position.set(0,s*.45,i*3.8),a.add(u,d,f,p,m,h,g),n.add(a),{grp:a,quad:h}},i=r(T.doorPos,1),a=r(T.returnDoorPos,-1),o=T.vaultPos,s=T.vaultHalf,c=h({id:199,pos:o,half:s,role:`seal`,portals:{px:!1,nx:!1,py:!1,ny:!1,pz:!1,nz:!1},hasPillars:!0,hasLavaFloor:!0,hasBraziers:!0});for(let e of[-16,-4,8]){let r=td(s[0]*.94,s[1]*.92,s[1]*1.94,1.8,1.5,t.gothicStoneSolid,t.wroughtIron);r.position.set(o[0],o[1]-s[1],o[2]+e),n.add(r)}let l=new sa(0xff8844,3.4,90,0);l.position.set(o[0],o[1]+8,o[2]-4),n.add(l);let u=new Un({color:3462041,transparent:!0,opacity:.16}),d=new X(new di(new Vr([new K(T.doorPos[0],T.doorPos[1]-7.5,T.doorPos[2]+14),new K(T.doorPos[0],T.doorPos[1]-5.2,T.doorPos[2]+6),new K(T.doorPos[0],T.doorPos[1]-3,T.doorPos[2]+.5)]),18,.24,6,!1),u);n.add(d),w.portalMat=e,w.outerDoorGrp=i.grp,w.innerDoorGrp=a.grp,w.outerDoorQuad=i.quad,w.innerDoorQuad=a.quad,w.vaultPlusZWall=c.plusZWall,w.guideCableMat=u}else if(T&&T.type===`klein_corridor`){let[e,r]=T.centerXY,i=(T.zStart+T.zEnd)*.5,a=T.length,o=T.corridorRadius||6.2,s=new J;s.position.set(e,r,i),n.add(s);let l=new Un({color:0xfacc15,side:2}),u=S(`SECTOR 18`,`#facc15`,`KLEIN TRANSIT // INVERT`),d=(e,n,r,i=!1)=>{let a=new J;a.position.set(0,0,r),i&&(a.rotation.z=Math.PI);let s=new X(new kr(o*1.12,o*1.12,n,18,12,!0),c);s.rotation.x=Math.PI/2,a.add(s);let d=new X(new Z(o*1.48,.35,n),t.darkSteel);d.position.set(0,-o*.84,0),a.add(d);for(let e of[-1,1]){let t=new X(new Z(.45,.38,n),l);t.position.set(e*o*.68,-o*.8,0),a.add(t)}for(let e=-n*.5+6;e<=n*.5-6;e+=12){let n=new X(new ui(o*.96,.52,8,16,Math.PI),t.tendril);if(n.position.set(0,.4,e),a.add(n),Math.abs(e)%24<12)for(let t of[-1,1]){let n=new X(new si(4.4,2.2),u);n.position.set(o*.88*t,-o*.36,e),n.rotation.y=t>0?-Math.PI/2:Math.PI/2,a.add(n)}}let f=new J;f.position.set(1.6,-o*.78,0);for(let e of[-1.05,1.05]){let n=new X(new Z(.18,2.6,3.2),t.jetHull);n.position.set(e,1.15,0),n.rotation.z=e>0?-.14:.14,f.add(n)}let p=new X(new Z(3.2,.55,4.2),t.darkSteel);p.position.set(0,.18,.2),f.add(p),a.add(f),e.add(a)};d(s,a,0,!1),d(s,32,-(a*.5+16),!0),d(s,32,+(a*.5+16),!0);let f=new Un({color:3462041,transparent:!0,opacity:.18}),p=new X(new kr(.22,.22,a,6),f);p.rotation.x=Math.PI/2,p.position.set(0,-o*.72,0),s.add(p),w.corridorGroup=s,w.guideCableMat=f}if(e.isBossFloor){let e=T&&T.center?T.center:[0,0,-70],r=T&&T.half?T.half[0]:55,[i,a,o]=e,s=new Un({color:0xfacc15,side:2}),c=S(`CATAPULT 01`,`#facc15`,`CVN-65 INVERTED DECK`),l=S(`HANGAR 18`,`#38bdf8`,`GROOM LAKE // SEALED`),u=new J;u.position.set(i,a+r-.8,o),u.rotation.x=Math.PI;for(let e of[-14,14]){let n=new X(new Z(2.6,.65,86),t.darkSteel);n.position.set(e,.35,0);let r=new X(new Z(.55,.72,84),s);r.position.set(e,.38,0);let i=new X(new Z(10.5,4.2,.75),t.wroughtIron);i.position.set(e,2.2,34),i.rotation.x=.42,u.add(n,r,i)}let d=new X(new si(18,9),c);d.rotation.x=-Math.PI/2,d.position.set(0,.6,-24),u.add(d),n.add(u);let f=new J;f.position.set(i-r+1,a,o),f.rotation.z=-Math.PI/2;for(let e=-3;e<=3;e++){let n=new X(new Z(44,1.4,5.2),e%2==0?t.darkSteel:t.obsidian);n.position.set(0,.7,e*7.2),f.add(n)}let m=new X(new si(18,9),l);m.rotation.x=-Math.PI/2,m.position.set(0,1.5,0),f.add(m),n.add(f);let h=new J;h.position.set(i+r-1,a,o),h.rotation.z=Math.PI/2;let g=new X(new Z(18,12,34),t.darkSteel);g.position.set(0,6,0);let _=new X(new Z(14,10,16),t.obsidian);_.position.set(0,16,-2);let v=new X(new kr(.65,1.4,16,6),t.wroughtIron);v.position.set(0,26,-2);let y=new X(new oi(1.4,0),t.hellEmber);y.position.set(0,34.5,-2),h.add(g,_,v,y),n.add(h);for(let e of[-24,0,24]){let s=new X(new Z(92,.85,6.2),t.darkSteel);s.position.set(i,a-r+1.4,o+e),n.add(s)}for(let e of[o+r-1.5,o-r+1.5])for(let r of[-36,-18,18,36]){let o=new X(new Z(2.6,98,2.8),t.wroughtIron);o.position.set(i+r,a,e),n.add(o)}for(let[e,r,i]of[[-50,32,-66],[50,32,-66],[0,50,-76]]){let a=new X(new di(new Vr([new K(e,r,i),new K(e*.45,r*.4+4,-68),new K(0,2,-68)]),16,.85,8,!1),t.tendril);n.add(a),p.push({mesh:a,phase:e*.17+r*.11,baseX:0})}let b=ed(t,1.45);b.position.set(-46,-6,-56),b.rotation.set(.45,.92,-.68),n.add(b)}let E=null,D=null,O=null,k=null;e.sealPos&&(E=new J,E.position.set(e.sealPos[0],e.sealPos[1],e.sealPos[2]),D=new X(new oi(3.1,0),r?t.tendril:i?t.hellEmber:t.beacon),O=new X(new ui(5.2,.34,6,20),r?t.hellEmber:t.obsidian),k=new X(new ui(6.4,.28,6,20),l),E.add(D,O,k),n.add(E));let A=new J;A.position.set(e.portalPos[0],e.portalPos[1],e.portalPos[2]);let j=e.isBossFloor?15:6.8,M=new X(new Or(j,32),t.hellPortal),N=new X(new ui(j+.45,e.isBossFloor?1.15:.62,8,24),r?t.tendril:t.wroughtIron),P=new X(new ui(j-.55,.3,6,28),t.hellEmber);A.add(M,N,P);let F=e.isBossFloor?12:8;for(let n=0;n<F;n++){let r=n/F*Math.PI*2,i=new X(new Ar(e.isBossFloor?.95:.55,e.isBossFloor?3.8:2.1,5),t.obsidian);i.position.set(Math.cos(r)*(j+1.8),Math.sin(r)*(j+1.8),0),i.rotation.z=r-Math.PI*.5,A.add(i)}n.add(A);let ee=new sa(r?0xff22aa:i?0xff4411:6750122,2.8,72,0);ee.position.set(e.portalPos[0],e.portalPos[1],e.portalPos[2]+6),n.add(ee);let I=e.pickups.map(e=>{let r=new J;r.position.set(e.pos[0],e.pos[1],e.pos[2]),r.add(new X(new oi(1.35,0),t.beacon));let i=new X(new ui(2.1,.14,6,14),t.darkSteel);return r.add(i),n.add(r),r}),L=null;e.boss&&(L=sd(t),L.group.position.set(e.boss.pos[0],e.boss.pos[1],e.boss.pos[2]),n.add(L.group));let te=new sa(0xffffff,2.35,50,0);n.add(te);let ne=new sa(8978380,0,42,0);n.add(ne);let R=new X(new oi(.45,0),t.beacon);R.visible=!1,n.add(R);let z=e.enemies.map(e=>{let r=id(e.type,t);return r.position.set(e.pos[0],e.pos[1],e.pos[2]),n.add(r),r}),B=uu(8),V=new oi(.42,0);V.scale(.65,.65,1.85);let re=new li(.55,12,10),ie=new ui(.95,.11,6,16),ae=new oi(.52,0),oe=[];for(let e=0;e<28;e++){let e=new J,r=new X(B,t.lanceBoltMat);r.scale.set(.95,.95,1.35);let i=new X(V,t.prismBoltMat),a=new J;a.add(new X(re,t.blackHoleMat));let o=new X(ie,t.orbRingMat);o.rotation.set(1.15,.25,0);let s=new X(ie,t.lanceBoltMat);s.scale.setScalar(1.18),s.rotation.set(-.95,.65,0),a.add(o,s);let c=new X(ae,t.enemyPlasmaMat);e.add(r,i,a,c),e.userData={lanceMesh:r,prismMesh:i,orbGroup:a,ringA:o,ringB:s,enemyMesh:c},e.visible=!1,n.add(e),oe.push(e)}let se=[],ce=new oi(.45,0);for(let e=0;e<36;e++){let e=new X(ce,t.obsidian);e.visible=!1,n.add(e),se.push({mesh:e,vel:[0,0,0],life:0})}return{scene:n,turbines:u,braziers:d,wallEyeMeshes:f,tendrilMeshes:p,sealGroup:E,sealCore:D,sealRing1:O,sealRing2:k,portalGroup:A,portalInnerRing:P,portalLight:ee,pickupMeshes:I,bossRig:L,anomalyRig:w,carvedRig:_,shipLight:te,flareLight:ne,flareMesh:R,droneMeshes:z,boltMeshes:oe,debrisPool:se}}function ld(e){let t=new It;t.background=new Y(2236452),t.add(new qi(0xf6f3ea,3881026,1.9));let n=new ua(0xffffff,1.9);n.position.set(8,28,16),t.add(n);let r=new X(new kr(22,22,28,16,1,!0),e.industrialIn);r.position.set(0,12,-4),t.add(r);let i=new X(new Or(22.5,16),e.concrete);i.rotation.x=Math.PI/2,i.position.set(0,26,-4),t.add(i);let a=new X(new Or(22.5,16),e.concrete);a.rotation.x=-Math.PI/2,a.position.set(0,0,-4),t.add(a);for(let n=0;n<8;n++){let r=n/8*Math.PI*2,i=new X(new Z(1.1,26,1.4),e.darkSteel);i.position.set(Math.cos(r)*21.1,13,-4+Math.sin(r)*21.1),i.rotation.y=-r,t.add(i)}for(let n of[-1.05,1.05]){let r=new X(new Z(.18,.08,18),e.darkSteel);r.position.set(n,.04,1.5),t.add(r)}let o=new J;o.position.set(0,14.5,-6);for(let t=0;t<3;t++){let n=new X(new ui(4.2+t*2.1,.45,6,18),e.darkSteel);n.rotation.x=Math.PI/2,n.position.y=t*2.6,o.add(n)}let s=new X(new Ar(2.8,5.5,8),e.obsidian);s.rotation.x=Math.PI,s.position.y=-3.8,o.add(s),t.add(o);let c=new X(new ui(3.4,.32,8,24),e.beacon);c.rotation.x=Math.PI/2,c.position.set(0,.18,-6),t.add(c);let l=new X(new kr(.85,.85,16,12,1,!0),e.beacon);l.position.set(0,8,-6),t.add(l);let u=new J;u.position.set(0,0,5.5);let d=new X(new Z(2.1,.24,2.5),e.darkSteel);d.position.y=.88,u.add(d);for(let t of[-.95,.95]){let n=new X(new Z(.14,1.35,.14),e.obsidian);n.position.set(t,1.45,1.12),u.add(n)}let f=new X(new Z(2.05,.14,.14),e.jetHull);f.position.set(0,2.05,1.12),u.add(f);for(let t of[-1.02,1.02])for(let n of[-.85,.85]){let r=new X(new kr(.32,.32,.16,10),e.obsidian);r.rotation.z=Math.PI/2,r.position.set(t,.34,n),u.add(r)}let p=new X(new kr(.65,.85,.42,8),e.obsidian);p.position.y=1.18,u.add(p);let m=new X(new oi(.58,0),e.beacon);m.position.y=1.92,u.add(m),t.add(u);let h=new J;h.position.set(0,8.2,-21.5);let g=new X(new Or(9.6,32),e.hellPortal),_=new X(new ui(10,.85,8,24),e.wroughtIron),v=new X(new ui(9.2,.32,6,28),e.hellEmber);h.add(g,_,v),t.add(h);let y=[];for(let n=0;n<10;n++){let r=new X(new kr(.14,.14,14,5),n%2==0?e.beacon:e.hellEmber);r.visible=!1,t.add(r),y.push(r)}let b=new sa(8978380,2.8,42,0);return b.position.set(0,5,-6),t.add(b),{scene:t,rotorGroup:o,beamMesh:l,cartGroup:u,sampleCrystal:m,hellGateGroup:h,arcPool:y,beamLight:b}}function ud(e){let t=e.sampleRate,n=Math.floor(t*1.5),r=e.createBuffer(1,n,t),i=e.createBuffer(1,n,t),a=e.createBuffer(1,n,t),o=r.getChannelData(0),s=i.getChannelData(0),c=a.getChannelData(0),l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=1;for(let e=0;e<n;e++){let t=Math.random()*2-1;o[e]=t,l=.99886*l+t*.0555179,u=.99332*u+t*.0750759,d=.969*d+t*.153852,f=.8665*f+t*.3104856,p=.55*p+t*.5329522,m=-.7616*m-t*.016898,s[e]=(l+u+d+f+p+m+h+t*.5362)*.11,h=t*.115926,Math.random()<.0085&&(g=.55+Math.random()*.45,_=Math.random()<.5?-1:1),g*=.86,c[e]=_*g+t*.045}return{white:r,pink:i,crackle:a}}function dd(e=2){let t=new Float32Array(256),n=Math.tanh(e);for(let r=0;r<256;r++){let i=r*2/256-1;t[r]=Math.tanh(i*e)/n}return t}function fd(){let e=null,t=null,n=null,r=null,i=null,a=null,o=null;function s(){if(e)return e.state===`suspended`&&e.resume().catch(()=>{}),!0;try{let s=typeof window<`u`&&(window.AudioContext||window.webkitAudioContext);if(!s)return!1;e=new s,t=e.createGain(),t.gain.value=.85;let c=e.createWaveShaper();c.curve=dd(2),c.oversample=`2x`;let l=e.createDynamicsCompressor();l.threshold.value=-12,l.knee.value=14,l.ratio.value=5,l.attack.value=.003,l.release.value=.12,n=e.createGain(),n.gain.value=.46,t.connect(c).connect(l).connect(n).connect(e.destination),r=ud(e),o=e.createGain(),o.gain.value=.13;let u=e.createBiquadFilter();return u.type=`lowpass`,u.frequency.value=210,i=e.createOscillator(),i.type=`sine`,i.frequency.value=38,a=e.createOscillator(),a.type=`triangle`,a.frequency.value=57,i.connect(u),a.connect(u),u.connect(o).connect(t),i.start(),a.start(),!0}catch{return!1}}function c(n=0){if(!e||!t)return null;if(typeof e.createStereoPanner==`function`&&Math.abs(n)>.01){let r=e.createStereoPanner();return r.pan.value=Math.max(-.9,Math.min(.9,n)),r.connect(t),r}return t}function l(n,{when:i=0,dur:a=.12,vol:o=.2,filterType:s=`bandpass`,f0:l=1800,f1:u=900,q:d=1.6,pan:f=0,attack:p=.003}={}){if(e&&t&&r&&r[n])try{let t=r[n],m=e.currentTime+i,h=e.createBufferSource();h.buffer=t,h.loop=!0;let g=Math.random()*Math.max(.05,t.duration-.1),_=e.createBiquadFilter();_.type=s,_.frequency.setValueAtTime(Math.max(40,l),m),_.frequency.exponentialRampToValueAtTime(Math.max(40,u),m+a),_.Q.value=d;let v=e.createGain();v.gain.setValueAtTime(1e-4,m),v.gain.linearRampToValueAtTime(o,m+p),v.gain.exponentialRampToValueAtTime(8e-4,m+a),h.connect(_).connect(v).connect(c(f)),h.start(m,g),h.stop(m+a+.02)}catch{}}function u(n,{when:r=0,f0:i=440,f1:a=220,dur:o=.1,vol:s=.2,pan:l=0,attack:u=.002,fmFreq:d=0,fmDepth:f=0}={}){if(e&&t)try{let t=e.currentTime+r,p=e.createOscillator();if(p.type=n,p.frequency.setValueAtTime(Math.max(20,i),t),p.frequency.exponentialRampToValueAtTime(Math.max(20,a),t+o),d>0&&f>0){let n=e.createOscillator(),r=e.createGain();n.type=`sine`,n.frequency.setValueAtTime(d,t),r.gain.setValueAtTime(f,t),r.gain.exponentialRampToValueAtTime(Math.max(1,f*.08),t+o),n.connect(r).connect(p.frequency),n.start(t),n.stop(t+o+.02)}let m=e.createGain();m.gain.setValueAtTime(1e-4,t),m.gain.linearRampToValueAtTime(s,t+u),m.gain.exponentialRampToValueAtTime(8e-4,t+o+.01),p.connect(m).connect(c(l)),p.start(t),p.stop(t+o+.025)}catch{}}function d({baseHz:t=40,harmRatio:n=1.5,level:r=.13}={}){if(!e||!i||!a||!o)return;let s=e.currentTime;i.frequency.setTargetAtTime(Math.max(24,t),s,.12),a.frequency.setTargetAtTime(Math.max(32,t*n),s,.12),o.gain.setTargetAtTime(Math.max(.01,r),s,.15)}function f(t=1){if(e&&i&&a)try{let n=e.currentTime,r=Math.max(.25,Math.min(1.5,Number(t)||1)),o=(16+Math.random()*9)*r,s=Math.random()<.5?-1:1;i.detune&&typeof i.detune.setValueAtTime==`function`&&(i.detune.cancelScheduledValues(n),i.detune.setValueAtTime(s*o,n),i.detune.setTargetAtTime(0,n+.04,.14)),a.detune&&typeof a.detune.setValueAtTime==`function`&&(a.detune.cancelScheduledValues(n),a.detune.setValueAtTime(-s*o*1.15,n),a.detune.setTargetAtTime(0,n+.04,.16)),u(`sine`,{f0:210*(1+s*.04),f1:112,dur:.28,vol:.09*r,pan:s*.28})}catch{}}return{ensureAudio:s,updateAmbient:d,pulseRealityShift:f,playTone(e,t,n,r,i=.22){u(e,{f0:t,f1:n,dur:r,vol:i})},playLanceFire(t=-1){if(!e)return;let n=t*.3,r=(t<0?790:865)+Math.random()*55;u(`triangle`,{f0:190,f1:42,dur:.085,vol:.28,pan:n,attack:.0015}),l(`white`,{dur:.022,vol:.24,filterType:`bandpass`,f0:1950,f1:720,q:1.8,pan:n,attack:.001}),u(`sawtooth`,{f0:r,f1:185,dur:.115,vol:.17,pan:n,fmFreq:r*2.27,fmDepth:620}),l(`crackle`,{dur:.075,vol:.22,filterType:`highpass`,f0:3200,f1:1900,q:1.1,pan:n})},playElectricCrawlHit(){if(!e)return;let t=(Math.random()-.5)*.25;u(`triangle`,{f0:155,f1:44,dur:.075,vol:.24,pan:t}),l(`crackle`,{dur:.26,vol:.34,filterType:`bandpass`,f0:4400+Math.random()*700,f1:1350,q:2.2,pan:t}),u(`sawtooth`,{f0:1320+Math.random()*320,f1:260,dur:.13,vol:.11,pan:t,fmFreq:95,fmDepth:420})},playWallFizzle(){if(!e)return;let t=(Math.random()-.5)*.45;u(`sine`,{f0:2150+Math.random()*380,f1:1180,dur:.032,vol:.055,pan:t}),l(`crackle`,{dur:.24,vol:.13,filterType:`bandpass`,f0:3900,f1:1700,q:2.6,pan:t,attack:.004})},playPhaseArc(){if(!e)return;let t=(Math.random()-.5)*.32;u(`sawtooth`,{f0:120,f1:116,dur:.12,vol:.16,pan:t,fmFreq:240,fmDepth:110}),u(`sawtooth`,{f0:760+Math.random()*220,f1:310,dur:.095,vol:.12,pan:t,fmFreq:180,fmDepth:360}),l(`crackle`,{dur:.13,vol:.3,filterType:`bandpass`,f0:3600,f1:1800,q:1.8,pan:t})},playPrismFire(){e&&(u(`triangle`,{f0:150,f1:38,dur:.14,vol:.32}),l(`pink`,{dur:.17,vol:.3,filterType:`lowpass`,f0:1300,f1:210,q:1.4}),u(`triangle`,{f0:660,f1:420,dur:.16,vol:.14,pan:-.24}),u(`triangle`,{f0:990,f1:630,dur:.15,vol:.12,pan:.24}),u(`sine`,{f0:1485,f1:980,dur:.12,vol:.09,pan:0}))},playPrismBounce(){if(!e)return;let t=(Math.random()-.5)*.65,n=1380+Math.random()*440;u(`sine`,{f0:n,f1:n*.66,dur:.068,vol:.11,pan:t,fmFreq:n*1.41,fmDepth:160})},playOrbFire(){e&&(u(`sawtooth`,{f0:78,f1:30,dur:.42,vol:.24,pan:-.18}),u(`sawtooth`,{f0:81.5,f1:31.5,dur:.42,vol:.24,pan:.18}),u(`sine`,{f0:420,f1:145,dur:.34,vol:.15,fmFreq:62,fmDepth:180}),l(`pink`,{dur:.36,vol:.22,filterType:`bandpass`,f0:640,f1:95,q:4.2}))},playOrbImpact(){e&&(u(`sine`,{f0:112,f1:24,dur:.62,vol:.42}),u(`sawtooth`,{f0:88,f1:26,dur:.48,vol:.22,fmFreq:44,fmDepth:90}),l(`pink`,{dur:.55,vol:.36,filterType:`lowpass`,f0:950,f1:85,q:1.5}),l(`crackle`,{dur:.28,vol:.22,filterType:`highpass`,f0:2200,f1:900,q:1}))},playMorphStart(t=.28){if(!e)return;u(`sine`,{f0:1680,f1:520,dur:.055,vol:.15,fmFreq:420,fmDepth:140}),l(`white`,{dur:.025,vol:.18,filterType:`bandpass`,f0:2600,f1:1200,q:2.5});let n=t>.5?10:6,r=Math.min(.85,t*.7);for(let e=0;e<n;e++){let t=.02+e/n*r*(.78+Math.random()*.35),i=1150+Math.random()*2350,a=(Math.random()-.5)*.9;u(`triangle`,{when:t,f0:i,f1:i*(.75+Math.random()*.45),dur:.036,vol:.075,pan:a,fmFreq:i*1.62,fmDepth:280})}l(`crackle`,{when:.03,dur:r,vol:.14,filterType:`bandpass`,f0:2800,f1:4200,q:2.2})},playMorphLock(){e&&(u(`triangle`,{f0:175,f1:42,dur:.085,vol:.3,attack:.001}),l(`white`,{dur:.032,vol:.28,filterType:`bandpass`,f0:1850,f1:680,q:2.4,attack:.001}),u(`sine`,{when:.012,f0:1180,f1:1220,dur:.085,vol:.1,pan:-.18}),u(`sine`,{when:.024,f0:1770,f1:1810,dur:.095,vol:.085,pan:.18}))},playHit(t=!1){e&&(t?this.playOrbImpact():(u(`triangle`,{f0:230,f1:68,dur:.085,vol:.22}),l(`white`,{dur:.045,vol:.18,filterType:`bandpass`,f0:1600,f1:620,q:1.6})))},playKill(t=!1){e&&(u(`sine`,{f0:120,f1:22,dur:.75,vol:.42}),u(`sawtooth`,{f0:t?165:98,f1:24,dur:.65,vol:.24,fmFreq:t?34:58,fmDepth:120}),l(`pink`,{dur:.72,vol:.38,filterType:`lowpass`,f0:t?1400:1100,f1:90,q:1.2}),l(`crackle`,{dur:.42,vol:.24,filterType:`bandpass`,f0:2600,f1:800,q:1.4}))},playBossPhase(t=2){if(!e)return;let n=t>=3?68:88;u(`sawtooth`,{f0:n,f1:24,dur:.85,vol:.3,pan:-.22,fmFreq:22,fmDepth:48}),u(`sawtooth`,{f0:n*1.03,f1:25,dur:.85,vol:.3,pan:.22}),l(`pink`,{dur:.78,vol:.34,filterType:`lowpass`,f0:760,f1:80,q:1.8})},playEnemyFire(t=!1){e&&(t?(u(`sawtooth`,{f0:240,f1:68,dur:.26,vol:.2,fmFreq:42,fmDepth:190}),l(`pink`,{dur:.24,vol:.22,filterType:`bandpass`,f0:980,f1:240,q:3.4})):(u(`sawtooth`,{f0:420,f1:88,dur:.24,vol:.2,fmFreq:160,fmDepth:220}),l(`white`,{dur:.14,vol:.16,filterType:`bandpass`,f0:1800,f1:420,q:1.5})))},playWarpPortal(){e&&(u(`sine`,{f0:160,f1:520,dur:.55,vol:.24,pan:-.2}),u(`triangle`,{f0:240,f1:780,dur:.5,vol:.18,pan:.2}),l(`pink`,{dur:.48,vol:.22,filterType:`bandpass`,f0:420,f1:1800,q:2.2}))},playPickup(){e&&(u(`sine`,{f0:440,f1:880,dur:.22,vol:.2,pan:-.15}),u(`triangle`,{when:.05,f0:660,f1:1320,dur:.24,vol:.16,pan:.15}))},playHullThud(t=1){if(!e)return;let n=Math.min(1,Math.max(.25,t));u(`triangle`,{f0:125,f1:36,dur:.12,vol:.28*n}),l(`pink`,{dur:.09,vol:.24*n,filterType:`lowpass`,f0:540,f1:120,q:1.2})},playFlare(){e&&(u(`sine`,{f0:580,f1:240,dur:.18,vol:.15}),l(`white`,{dur:.16,vol:.16,filterType:`bandpass`,f0:2400,f1:950,q:2}))},playHeartbeat(t=!1,n=1){e&&u(`sine`,{f0:t?64:78,f1:t?24:28,dur:t?.18:.22,vol:(t?.14:.2)*n})},playCartClick(){e&&(u(`square`,{f0:145,f1:72,dur:.05,vol:.12}),l(`white`,{dur:.025,vol:.14,filterType:`bandpass`,f0:1600,f1:800,q:2}))},playCascade(t=!1){e&&(t?(u(`sine`,{f0:440,f1:42,dur:.95,vol:.3}),l(`pink`,{dur:.85,vol:.28,filterType:`lowpass`,f0:1600,f1:120,q:1.5})):(u(`sawtooth`,{f0:92,f1:420,dur:1.4,vol:.32,fmFreq:46,fmDepth:110}),l(`crackle`,{dur:1.3,vol:.3,filterType:`bandpass`,f0:1400,f1:4200,q:1.8})))},playFootstep(){e&&(u(`triangle`,{f0:105,f1:34,dur:.08,vol:.12}),l(`pink`,{dur:.04,vol:.09,filterType:`lowpass`,f0:450,f1:180,q:1}))},close(){try{e?.close()}catch{}e=null,t=null,n=null,r=null,i=null,a=null,o=null}}}function pd(e,t,n,r,i,a){let o=Math.abs(e)-r,s=Math.abs(t)-i,c=Math.abs(n)-a;return Math.hypot(Math.max(o,0),Math.max(s,0),Math.max(c,0))+Math.min(Math.max(o,Math.max(s,c)),0)}function md(e,t,n,r,i,a){let o,s,c;r===`x`?(o=Math.abs(t),s=Math.abs(n),c=Math.abs(e)-a):r===`y`?(o=Math.abs(e),s=Math.abs(n),c=Math.abs(t)-a):(o=Math.abs(e),s=Math.abs(t),c=Math.abs(n)-a);let l=Math.max(o,Math.max(s,(o+s)*.70710678))-i;return Math.hypot(Math.max(l,0),Math.max(c,0))+Math.min(Math.max(l,c),0)}function hd(e){return{type:(e||{type:`none`}).type||`none`,turnCount:0,sectorPhase:0,unlockedBay5:!1,lastCornerIdx:-1,inVault:!1,portalCooldown:0,parity:0,enteredKlein:!1,portalRevealed:!1,invertedUnlocked:!1,horizonBend:0,loopCount:0,hintActive:!1,hintText:``,seamFlash:0,seamCrossCount:0}}function gd(e,t,n=null){let r=e&&e.anomaly;if(!r||r.type===`none`)return-1e9;let i=t[0],a=t[1],o=t[2],s=1e9;if(r.type===`five_corner`){if(r.closingTunnel){let e=r.closingTunnel,t=md(i-e.pos[0],a-e.pos[1],o-e.pos[2],e.axis,e.radius,e.halfLen);t<s&&(s=t)}if((!n||n.unlockedBay5||n.sectorPhase===4)&&r.bay5Room){let e=r.bay5Room,t=pd(i-e.pos[0],a-e.pos[1],o-e.pos[2],e.half[0],e.half[1],e.half[2]);if(t<s&&(s=t),r.bay5Tunnel){let e=r.bay5Tunnel,t=md(i-e.pos[0],a-e.pos[1],o-e.pos[2],e.axis,e.radius,e.halfLen);t<s&&(s=t)}}return-s}if(r.type===`monolith_portal`){if(r.vaultPos&&r.vaultHalf){let e=pd(i-r.vaultPos[0],a-r.vaultPos[1],o-r.vaultPos[2],r.vaultHalf[0],r.vaultHalf[1],r.vaultHalf[2]);e<s&&(s=e)}return-s}if(r.type===`klein_corridor`){if(r.corridorPos&&r.corridorHalfLen){let e=md(i-r.corridorPos[0],a-r.corridorPos[1],o-r.corridorPos[2],`z`,r.corridorRadius||6.2,r.corridorHalfLen+14);e<s&&(s=e)}return-s}if(r.type===`escher_cube`){if(r.center&&r.half){let e=pd(i-r.center[0],a-r.center[1],o-r.center[2],r.half[0],r.half[1],r.half[2]);e<s&&(s=e)}return-s}return-1e9}function _d(e,t){let n=e&&e.anomaly;if(!n||n.type!==`monolith_portal`||!n.doorPos)return 1e9;let r=e=>{let r=t[0]-e[0],i=t[1]-e[1],a=t[2]-e[2],o=n.doorHalf?n.doorHalf[0]:4.2,s=n.doorHalf?n.doorHalf[1]:5.4,c=n.doorHalfThick||1.05,l=1.25,u=pd(r+(o+l),i,a,l,s+l,c),d=pd(r-(o+l),i,a,l,s+l,c),f=pd(r,i-(s+l),a,o+l*2,l,c);return Math.min(u,Math.min(d,f))},i=r(n.doorPos);return n.returnDoorPos&&(i=Math.min(i,r(n.returnDoorPos))),i}function vd(e,t,n=null,r=null){let i=-1e9;if(typeof r==`function`)i=r(e,t);else{let n=t[0],r=t[1],a=t[2],o=1e9;for(let t=0;t<e.rooms.length;t++){let i=e.rooms[t],s=pd(n-i.pos[0],r-i.pos[1],a-i.pos[2],i.half[0],i.half[1],i.half[2]);s<o&&(o=s)}for(let t=0;t<e.tunnels.length;t++){let i=e.tunnels[t],s=md(n-i.pos[0],r-i.pos[1],a-i.pos[2],i.axis,i.radius,i.halfLen);s<o&&(o=s)}i=-o}let a=gd(e,t,n),o=Math.max(i,a),s=_d(e,t);return s<o&&(o=s),o}function yd(e,t,n=null,r=null){let i=.08,a=vd(e,[t[0]+i,t[1],t[2]],n,r)-vd(e,[t[0]-i,t[1],t[2]],n,r),o=vd(e,[t[0],t[1]+i,t[2]],n,r)-vd(e,[t[0],t[1]-i,t[2]],n,r),s=vd(e,[t[0],t[1],t[2]+i],n,r)-vd(e,[t[0],t[1],t[2]-i],n,r),c=Math.hypot(a,o,s)||1;return[a/c,o/c,s/c]}function bd(e,t,n,r,i=1.45,a=null,o=null){let s=[t[0]+n[0]*r,t[1]+n[1]*r,t[2]+n[2]*r],c=vd(e,s,a,o);if(c>=i)return{pos:s,vel:n,hitWall:!1,impactSpeed:0};let l=yd(e,s,a,o),u=i-c,d=[s[0]+l[0]*(u+.02),s[1]+l[1]*(u+.02),s[2]+l[2]*(u+.02)],f=n[0]*l[0]+n[1]*l[1]+n[2]*l[2],p=n,m=0;return f<0&&(m=Math.abs(f),p=[n[0]-l[0]*f*1.35,n[1]-l[1]*f*1.35,n[2]-l[2]*f*1.35]),{pos:d,vel:p,hitWall:!0,impactSpeed:m}}function xd(e,t,n){if(!e||e.type!==`five_corner`||!Array.isArray(e.corners)||e.corners.length!==4)return{seamCrossed:!1,intensity:0};let r=-1,i=13.5;for(let t=0;t<4;t++){let a=e.corners[t].pos,o=Math.hypot(n[0]-a[0],n[1]-a[1],n[2]-a[2]);o<i&&(i=o,r=t)}if(r===-1)return{seamCrossed:!1,intensity:0};if(t.lastCornerIdx===-1)return t.lastCornerIdx=r,{seamCrossed:!1,intensity:0};if(r===t.lastCornerIdx)return{seamCrossed:!1,intensity:0};let a=(r-t.lastCornerIdx+4)%4;if(t.lastCornerIdx=r,a!==1&&a!==3)return{seamCrossed:!1,intensity:0};let o=a===1?1:-1;t.turnCount+=o,t.sectorPhase=((t.sectorPhase+o)%5+5)%5,t.loopCount=Math.floor(Math.abs(t.turnCount)/4);let s=.65;return t.sectorPhase===4&&!t.unlockedBay5&&(t.unlockedBay5=!0,s=1),t.loopCount>=2&&!t.unlockedBay5?(t.hintActive=!0,t.hintText=`ANOMALY HINT // MAKE 4 CONTINUOUS TURNS AROUND THE RING TO BREACH BAY 05`):t.unlockedBay5&&(t.hintActive=!1,t.hintText=`BAY 05 BREACH OPEN // SHATTER FLOOR 2 SEAL`),t.seamFlash=1,t.seamCrossCount++,{seamCrossed:!0,intensity:s}}function Sd(e,t,n,r,i=[],a=.016){if(!e||e.type!==`monolith_portal`||!e.doorPos)return{pos:r,seamCrossed:!1,intensity:0};if(t.portalCooldown>0)return t.portalCooldown=Math.max(0,t.portalCooldown-a),{pos:r,seamCrossed:!1,intensity:0};let o=e.doorHalf?e.doorHalf[0]:4.2,s=e.doorHalf?e.doorHalf[1]:5.4,c=e.portalOffset||[5e3,0,0],l=(e,t)=>{let i=(n[2]-e[2])*t,a=(r[2]-e[2])*t;if(i>0&&a<=0){let t=i/Math.max(1e-6,i-a),c=n[0]+(r[0]-n[0])*t,l=n[1]+(r[1]-n[1])*t;if(Math.abs(c-e[0])<=o&&Math.abs(l-e[1])<=s)return!0}return!1};if(!t.inVault){if(l(e.doorPos,1)){let n=[r[0]+c[0],r[1]+c[1],r[2]+c[2]+(e.returnDoorPos[2]-e.doorPos[2])-.6],a=n[2]-r[2];for(let e=0;e<i.length;e++){let t=i[e];t&&t.pos&&(t.pos=[t.pos[0]+c[0],t.pos[1]+c[1],t.pos[2]+a])}return t.inVault=!0,t.portalCooldown=.25,t.seamFlash=1,t.seamCrossCount++,t.hintText=`OSSUARY VAULT INTERIOR // SHATTER SEAL & EXIT THROUGH MONOLITH`,{pos:n,seamCrossed:!0,intensity:1}}}else if(e.returnDoorPos&&l(e.returnDoorPos,-1)){let n=[r[0]-c[0],r[1]-c[1],e.doorPos[2]+.8],a=n[2]-r[2];for(let e=0;e<i.length;e++){let t=i[e];t&&t.pos&&(t.pos=[t.pos[0]-c[0],t.pos[1]-c[1],t.pos[2]+a])}return t.inVault=!1,t.portalCooldown=.25,t.loopCount++,t.seamFlash=1,t.seamCrossCount++,t.loopCount>=2&&(t.hintActive=!0,t.hintText=`ANOMALY HINT // FLY THROUGH THE FRONT FACE OF THE MONOLITH`),{pos:n,seamCrossed:!0,intensity:.9}}return{pos:r,seamCrossed:!1,intensity:0}}function Cd(e,t,n,r,i=[],a=!0){if(!e||e.type!==`klein_corridor`)return{pos:n,seamCrossed:!1,intensity:0,portalReady:!a};let[o,s]=e.centerXY,c=e.zStart,l=e.zEnd,u=e.length||96,d=(e.corridorRadius||6.2)+2.5,f=Math.hypot(n[0]-o,n[1]-s)<=d;f&&n[2]<c-4&&n[2]>l+4&&(t.enteredKlein=!0);let p=!!(r&&r.up&&r.up[1]<-.75);t.parity===1&&p&&(t.invertedUnlocked=!0),t.loopCount>=2&&!t.invertedUnlocked?(t.hintActive=!0,t.hintText=`ANOMALY HINT // ROLL 180° INVERTED [Q/E] IN THE KLEIN CORRIDOR TO ALIGN PORTAL`):t.parity===1&&!t.invertedUnlocked?t.hintText=`KLEIN PARITY INVERTED // ROLL 180° [Q/E] TO LOCK FLOOR 4 PORTAL`:t.invertedUnlocked&&(t.hintActive=!1,t.hintText=`KLEIN ORIENTATION MATCHED // WARP PORTAL MATERIALIZED`),t.portalRevealed=t.parity===1&&(t.invertedUnlocked||t.loopCount>=3);let m=!a&&t.portalRevealed,h=n,g=!1,_=0;if(f&&n[2]<l&&!m){h=[n[0],n[1],n[2]+u],t.parity^=1,t.loopCount++,t.seamFlash=1,t.seamCrossCount++,g=!0,_=.95;for(let e=0;e<i.length;e++){let t=i[e];if(t&&t.pos&&Math.hypot(t.pos[0]-o,t.pos[1]-s)<=d+4&&t.pos[2]<=c+8&&t.pos[2]>=l-8){let e=t.pos[0]-o,n=t.pos[1]-s,r=t.pos[2]+u;r>c&&(r-=u),t.pos=[o-e,s-n,r],t.vel&&=[-t.vel[0],-t.vel[1],t.vel[2]]}}}return{pos:h,seamCrossed:g,intensity:_,portalReady:m}}function wd(e,t=1,n=!0,r=.016){let i=0;n&&(i=t>=3?.0016:t===2?8e-4:0);let a=n?2.2:6;return e.horizonBend+=(i-e.horizonBend)*Math.min(1,r*a),!n&&Math.abs(e.horizonBend)<1e-5&&(e.horizonBend=0),e.horizonBend}function Td({maze:e,anomalyState:t,prevPos:n,pos:r,basis:i,bolts:a=[],sealAlive:o=!0,bossPhase:s=1,bossAlive:c=!0,dt:l=.016}){if(!e||!e.anomaly||!t||e.anomaly.type===`none`)return{pos:r,seamCrossed:!1,intensity:0,portalReady:!o,horizonBend:0};t.seamFlash>0&&(t.seamFlash=Math.max(0,t.seamFlash-l/.35));let u=e.anomaly;if(u.type===`five_corner`){let e=xd(u,t,r);return{pos:r,seamCrossed:e.seamCrossed,intensity:e.intensity,portalReady:!o,horizonBend:0}}if(u.type===`monolith_portal`){let e=Sd(u,t,n,r,a,l);return{pos:e.pos,seamCrossed:e.seamCrossed,intensity:e.intensity,portalReady:!o,horizonBend:0}}if(u.type===`klein_corridor`){let e=Cd(u,t,r,i,a,o);return{pos:e.pos,seamCrossed:e.seamCrossed,intensity:e.intensity,portalReady:e.portalReady,horizonBend:0}}if(u.type===`escher_cube`){let e=wd(t,s,c,l);return{pos:r,seamCrossed:!1,intensity:0,portalReady:!c,horizonBend:e}}return{pos:r,seamCrossed:!1,intensity:0,portalReady:!o,horizonBend:0}}var Ed=`
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`,Dd=`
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
}`,Od=`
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
}`,kd=`
precision highp float;
varying vec2 vUv;
uniform sampler2D uTex;
uniform vec2 uDir;
void main() {
  vec3 sum = texture2D(uTex, vUv).rgb * 0.227027;
  sum += (texture2D(uTex, vUv + uDir * 1.384615).rgb + texture2D(uTex, vUv - uDir * 1.384615).rgb) * 0.316216;
  sum += (texture2D(uTex, vUv + uDir * 3.230769).rgb + texture2D(uTex, vUv - uDir * 3.230769).rgb) * 0.070270;
  gl_FragColor = vec4(sum, 1.0);
}`,Ad=`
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
}`;function jd(e){let t=Math.sin(e*127.1+311.7)*43758.5453;return t-Math.floor(t)}function Md(e,t,n,r,i,a,o,s=1.35,c=1){let l=Math.max(2,Math.min(14,Math.floor(Math.hypot(r-t,i-n)/42)));for(let u=0;u<c;u++){e.beginPath();for(let c=0;c<=l;c++){let d=c/l,f=(jd(a*17.3+o+u*31.1+c*7.7)-.5)*2*s,p=(jd(a*23.1+o+u*47.9+c*11.3)-.5)*2*s,m=t+(r-t)*d+f,h=n+(i-n)*d+p;c===0?e.moveTo(m,h):e.lineTo(m,h)}e.stroke()}}function Nd(e,t,n,r,i,a,o,s,c,l=1.35,u=2){for(let d=0;d<u;d++){e.beginPath();for(let u=0;u<=24;u++){let f=u/24,p=a+(o-a)*f,m=(jd(s*19.1+c+d*29.7+u*5.3)-.5)*2*l,h=(jd(s*27.3+c+d*41.3+u*9.1)-.5)*2*l,g=t+Math.cos(p)*r+m,_=n+Math.sin(p)*i+h;u===0?e.moveTo(g,_):e.lineTo(g,_)}e.stroke()}}function Pd(e,t,n,r,i,a,o,s){let c=(jd(o*13.7+s)-.5)*.9,l=(jd(o*29.3+s)-.5)*.9;e.save(),e.translate(t+c,n+l),e.rotate(r);let u=i;switch(e.beginPath(),a%8){case 0:e.arc(0,-u*.15,u*.52,Math.PI*.15,Math.PI*.85),e.moveTo(0,-u*.72),e.lineTo(0,u*.65),e.stroke(),e.beginPath(),e.arc(0,-u*.32,u*.13,0,Math.PI*2),e.fill();break;case 1:e.moveTo(-u*.38,-u*.68),e.lineTo(-u*.38,-u*.05),e.quadraticCurveTo(0,u*.25,u*.38,-u*.05),e.lineTo(u*.38,-u*.68),e.moveTo(0,u*.12),e.lineTo(0,u*.72),e.moveTo(-u*.42,u*.42),e.lineTo(u*.42,u*.42),e.stroke();break;case 2:e.arc(0,0,u*.56,-.4,Math.PI*1.25),e.stroke(),e.beginPath(),e.arc(0,0,u*.26,Math.PI*.5,Math.PI*1.9),e.stroke(),e.beginPath(),e.arc(u*.52,-u*.34,u*.11,0,Math.PI*2),e.fill();break;case 3:e.moveTo(-u*.48,-u*.52),e.lineTo(0,u*.18),e.lineTo(u*.48,-u*.52),e.moveTo(-u*.3,-u*.05),e.lineTo(0,u*.58),e.lineTo(u*.3,-u*.05),e.moveTo(-u*.44,-u*.68),e.lineTo(u*.44,-u*.68),e.stroke();break;case 4:e.arc(-u*.24,0,u*.45,-Math.PI*.42,Math.PI*.42),e.stroke(),e.beginPath(),e.arc(u*.24,0,u*.45,Math.PI*.58,Math.PI*1.42),e.stroke(),e.beginPath(),e.moveTo(-u*.48,u*.55),e.lineTo(u*.48,-u*.55),e.stroke();break;case 5:e.moveTo(-u*.35,-u*.66),e.lineTo(-u*.35,u*.48),e.quadraticCurveTo(-u*.35,u*.72,u*.26,u*.52),e.moveTo(-u*.35,-u*.12),e.lineTo(u*.32,-u*.44),e.stroke();for(let t of[-.45,0,.45])e.beginPath(),e.arc(u*.44,t*u,u*.09,0,Math.PI*2),e.fill();break;case 6:e.moveTo(0,-u*.68),e.lineTo(u*.48,0),e.lineTo(0,u*.68),e.lineTo(-u*.48,0),e.closePath(),e.moveTo(-u*.62,0),e.lineTo(u*.62,0),e.stroke();break;default:for(let t=0;t<3;t++){let n=t/3*Math.PI*2;e.beginPath(),e.arc(Math.cos(n)*u*.34,Math.sin(n)*u*.34,u*.22,n-1,n+1),e.stroke()}e.beginPath(),e.arc(0,0,u*.11,0,Math.PI*2),e.fill()}e.restore()}function Fd(e,t,n){let r=$.sub(n,t),i=$.sub(e,t),a=$.dot(r,r);if(a<1e-6)return $.len(i);let o=Math.max(0,Math.min(1,$.dot(i,r)/a));return $.len($.sub(e,$.add(t,$.scale(r,o))))}function Id({aircraftName:e=`F-14A TOMCAT`,pilotCallsign:t=`COWBOY`,startPhase:n=`boarding`,seed:r=null,onComplete:a=()=>{},onAbort:s=()=>{}}={}){let l=r===null?(Date.now()^Math.floor(Math.random()*99999))&65535||1986:Number(r)>>>0,d=document.createElement(`div`);d.id=`area51Fp3dRoot`,d.style.cssText=`position:fixed;inset:0;z-index:9500;background:#141312;color:#e8e1d1;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;user-select:none;overflow:hidden;`,d.innerHTML=`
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
  `,document.body.appendChild(d);let f=d.querySelector(`#a51GlCanvas`),p=d.querySelector(`#a51HudCanvas`),m=p.getContext(`2d`),h=new Bc({canvas:f,antialias:!1,powerPreference:`high-performance`});h.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5)),h.autoClear=!0;let g=new aa(74,window.innerWidth/Math.max(1,window.innerHeight),.25,360),_=new Ci({side:2}),v=$u(),y=mu(),b=ou({environment:`cheyenne`});b.root.visible=!1;let x=hu(960),S=ad(v),C=ld(v),w=od(v),T=null,E=h.capabilities.isWebGL2&&(h.extensions.has(`EXT_color_buffer_float`)||h.extensions.has(`EXT_color_buffer_half_float`))?u:o,D=null,O=null,k=null,A=null,j=null,M=null,N=null,P=null,F=g.clone(),ee=new sr,I=new tt,L=new Cn,te=1,ne=1,R={uColorTex:{value:null},uNormTex:{value:null},uDepthTex:{value:null},uSsrTex:{value:null},uBloomHalf:{value:null},uBloomQuarter:{value:null},uRes:{value:new G(1280,720)},uTime:{value:0},uNear:{value:g.near},uFar:{value:g.far},uRenderMode:{value:0},uMedium:{value:0},uHellBlend:{value:0},uMorph:{value:0},uTopo:{value:0},uChroma:{value:0},uTrip:{value:0},uBloom:{value:.22},uBoilHz:{value:12},uHatchDensity:{value:.95},uInkWeight:{value:1.15},uWobble:{value:1.05},uFogAmt:{value:.78},uTransition:{value:.85},uHitFlash:{value:0},uSeamFlash:{value:0},uCarvedHdr:{value:0},uSsrOn:{value:0}},z=new si(2,2),B=new ca(-1,1,1,-1,0,1),V=new It,re=new bi({vertexShader:Ed,fragmentShader:Ad,uniforms:R,depthTest:!1,depthWrite:!1});V.add(new X(z,re));let ie={uSceneTex:{value:null},uNormTex:{value:null},uDepthTex:{value:null},uProj:{value:new tt},uInvProj:{value:new tt},uInvRes:{value:new G(1/1280,1/720)}},ae=new It;ae.add(new X(z,new bi({vertexShader:Ed,fragmentShader:Dd,uniforms:ie,depthTest:!1,depthWrite:!1})));let oe={uTex:{value:null}},se=new It;se.add(new X(z,new bi({vertexShader:Ed,fragmentShader:Od,uniforms:oe,depthTest:!1,depthWrite:!1})));let ce={uTex:{value:null},uDir:{value:new G(1,0)}},le=new It;le.add(new X(z,new bi({vertexShader:Ed,fragmentShader:kd,uniforms:ce,depthTest:!1,depthWrite:!1})));function ue(){let e=Math.min(window.devicePixelRatio||1,1.5),t=Math.max(320,window.innerWidth),n=Math.max(240,window.innerHeight);h.setSize(t,n,!1),te=Math.floor(t*e),ne=Math.floor(n*e),p.width=te,p.height=ne,g.aspect=t/n,g.updateProjectionMatrix(),F.aspect=g.aspect,F.updateProjectionMatrix(),D&&D.dispose(),O&&O.dispose(),k&&k.dispose(),A&&A.dispose(),j&&j.dispose(),M&&M.dispose(),N&&N.dispose(),P&&P.dispose();let r=new Tr(te,ne,c);D=new Qe(te,ne,{minFilter:i,magFilter:i,type:E,depthBuffer:!0,depthTexture:r}),O=new Qe(te,ne,{minFilter:i,magFilter:i,depthBuffer:!0});let a=Math.max(2,te>>1),o=Math.max(2,ne>>1),s=Math.max(2,te>>2),l=Math.max(2,ne>>2);k=new Qe(a,o,{minFilter:i,magFilter:i,type:E,depthBuffer:!0});let u=(e,t)=>new Qe(e,t,{minFilter:i,magFilter:i,type:E,depthBuffer:!1});A=u(a,o),j=u(a,o),M=u(a,o),N=u(s,l),P=u(s,l),R.uColorTex.value=D.texture,R.uNormTex.value=O.texture,R.uDepthTex.value=D.depthTexture,R.uSsrTex.value=A.texture,R.uBloomHalf.value=j.texture,R.uBloomQuarter.value=N.texture,R.uRes.value.set(te,ne),ie.uSceneTex.value=D.texture,ie.uNormTex.value=O.texture,ie.uDepthTex.value=D.depthTexture,ie.uInvRes.value.set(1/te,1/ne)}ue();let H=fd();function U(){H.ensureAudio()}let de=ul(),W={phase:n,runSeed:l,currentFloor:1,floorsCleared:0,maze:null,anomalyState:hd(null),radarTrail:[],time:0,boardingTime:0,shutterOpen:0,s4Hover:0,canopySeal:0,archClear:1,archShimmer:0,hellBlend:0,morph:0,shaderFx:{peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:.22},lastBeatIdx:-1,lastBeatDub:-1,paused:!1,renderMode:0,medium:de.medium,autoLevel:de.autoLevel,lookMode:de.lookMode,invertY:de.invertY,sensitivity:de.sensitivity,cameraMode:de.cameraMode||_l.FIRST_PERSON,chaseDist:de.chaseDist??7.2,chaseHeight:de.chaseHeight??1.85,camStiffness:de.camStiffness??11.5,camFov:de.camFov??74,camRollLock:!!de.camRollLock,speedFovKick:de.speedFovKick!==!1,optionsOpen:!1,pos:[0,2.3,14],vel:[0,0,0],basis:Hc([0,0,-1],[0,1,0]),angVel:[0,0,0],camState:El([0,2.3,14],Hc([0,0,-1],[0,1,0])),camFrame:null,aimPoint:[0,2.3,-46],aimHitKind:`horizon`,lastFlight:{thrust:0,strafe:0,vert:0,yawRate:0,pitchRate:0,speed:0,boost:0,damageHeat:0},orbitDrag:{active:!1,lastX:0,lastY:0,dYaw:0,dPitch:0,dZoom:0},shield:Vc.maxShield,flux:Vc.maxFlux,orbs:Vc.startingOrbs,score:0,dronesDestroyed:0,bossDefeated:!1,weapon:`lance`,recoil:0,recoilL:0,recoilR:0,arcActiveT:0,arcTargetPos:null,hitFlash:0,screenShake:0,gunSide:1,fireCooldown:0,orbCooldown:0,wallArcs:[],sealHp:0,sealMaxHp:0,sealAlive:!0,portalUnlocked:!1,flarePos:[0,-999,0],flareAge:99,drones:[],pickups:[],boss:null,bolts:[],walkPos:[0,2.2,13.5],walkYaw:0,walkPitch:.02,walkBob:0,lastStepSign:1,cartZ:5.5,cascadeTriggered:!1,cascadeTimer:0,portalScale:1,lastCartClickZ:5.5,cutsceneIdx:0,cutsceneT:0,creditsScroll:0,keys:{},pointerLocked:!1,mouseX:0,mouseY:0,mouseActive:!1,mouseDownLeft:!1,gamepadConnected:!1,gamepadId:``,prevPadBtns:{confirm:!1,fireOrb:!1,flare:!1,cycleMedium:!1,toggleAutoLevel:!1,toggleInvertY:!1,toggleOptions:!1},transitionFlash:.85,statusMsg:``,statusTimer:0,destroyed:!1},fe=d.querySelector(`#a51TopTitle`),pe=d.querySelector(`#a51SkipBtn`),me=d.querySelector(`#a51CamBtn`),he=d.querySelector(`#a51RenderBtn`),ge=d.querySelector(`#a51OptCamFpBtn`),_e=d.querySelector(`#a51OptCamChaseBtn`),ve=d.querySelector(`#a51OptCamWideBtn`),ye=d.querySelector(`#a51OptCamOrbitBtn`),be=d.querySelector(`#a51OptChaseDistRange`),xe=d.querySelector(`#a51OptChaseDistVal`),Se=d.querySelector(`#a51OptChaseHeightRange`),Ce=d.querySelector(`#a51OptChaseHeightVal`),we=d.querySelector(`#a51OptCamStiffRange`),Te=d.querySelector(`#a51OptCamStiffVal`),Ee=d.querySelector(`#a51OptCamFovRange`),De=d.querySelector(`#a51OptCamFovVal`),Oe=d.querySelector(`#a51OptRollLockBtn`),ke=d.querySelector(`#a51OptSpeedFovBtn`),Ae=d.querySelector(`#a51OptPbrBtn`),je=d.querySelector(`#a51OptSketchBtn`),Me=d.querySelector(`#a51MediumBtn`),Ne=d.querySelector(`#a51FlightBtn`),Pe=d.querySelector(`#a51LookBtn`),q=d.querySelector(`#a51InvertBtn`),Fe=d.querySelector(`#a51OptsBtn`),Ie=d.querySelector(`#a51OptsDrawer`),Le=d.querySelector(`#a51OptsCloseBtn`),Re=d.querySelector(`#a51OptTetherBtn`),ze=d.querySelector(`#a51OptLockBtn`),Be=d.querySelector(`#a51OptInvertBtn`),Ve=d.querySelector(`#a51OptSensRange`),He=d.querySelector(`#a51OptSensVal`),Ue=d.querySelector(`#a51OptAutoLvlBtn`),We=d.querySelector(`#a51OptPadStatus`),Ge=d.querySelector(`#a51PadBadge`),Ke=d.querySelector(`#a51StatusDot`),qe=d.querySelector(`#a51ControlsHint`),Je=d.querySelector(`#a51BottomBar`),Ye=d.querySelector(`#a51AbortBtn`),Xe=d.querySelector(`#a51SectorLbl`),Ze=d.querySelector(`#a51Narrative`);function $e(){return{cameraMode:W.cameraMode,chaseDist:W.chaseDist,chaseHeight:W.chaseHeight,camStiffness:W.camStiffness,camFov:W.camFov,camRollLock:W.camRollLock,speedFovKick:W.speedFovKick}}function et(){return W.phase===`mine`&&W.cameraMode!==_l.FIRST_PERSON}function nt(){dl({lookMode:W.lookMode,invertY:W.invertY,sensitivity:W.sensitivity,autoLevel:W.autoLevel,medium:Math.min(4,W.medium),...$e()})}function rt(e,t=2.6){W.statusMsg=e,W.statusTimer=t}function it(){T&&(et()?(b.root.visible=!0,b.root.parent!==T.scene&&T.scene.add(b.root),y.setMountMode(`third_person`,b.chinMount)):(b.root.visible=!1,y.setMountMode(`first_person`,T.scene)))}function at(){if(!W.maze)return null;let e=W.currentFloor===1&&T&&T.carvedRig&&T.carvedRig.sdfField?(e,t)=>-T.carvedRig.sdfField.evalFullSDF(t[0],t[1],t[2]):Qc;return t=>vd(W.maze,t,W.anomalyState,e)}function ot(e,t=!0){let n=Object.values(_l).includes(e)?e:_l.FIRST_PERSON,r=W.cameraMode!==_l.FIRST_PERSON;W.cameraMode=n,!r&&n!==_l.FIRST_PERSON&&(W.camState.initialized=!1,W.camState.orbitYaw=.45,W.camState.orbitPitch=.22),it(),W.phase===`mine`&&T&&(b.syncToShip(W.pos,W.basis),W.camFrame=Al({camState:W.camState,shipPos:W.pos,shipVel:W.vel,shipBasis:W.basis,prefs:$e(),dt:.016,sdfFn:at()})),nt(),t&&rt(`CAMERA VIEW: ${(tl[n]||`1st Person`).toUpperCase()}`,1.8),vt()}function st(e,t=!0){W.lookMode=e===`locked`?`locked`:`tethered`,nt(),W.lookMode===`tethered`?(document.pointerLockElement===f&&document.exitPointerLock?.(),rt(`LOOK MODE: TETHERED (VIRTUAL STICK)`,1.8)):(W.mouseActive=!1,t&&!W.optionsOpen&&f.requestPointerLock?.(),rt(`LOOK MODE: LOCKED (POINTER LOCK)`,1.8)),vt()}function ct(){W.invertY=!W.invertY,nt(),rt(W.invertY?`PITCH Y-AXIS: INVERTED (FLIGHT STICK)`:`PITCH Y-AXIS: STANDARD (FPS)`,1.8),vt()}function lt(e){W.optionsOpen=!!e,Ie&&(Ie.style.display=W.optionsOpen?`block`:`none`),W.optionsOpen&&document.pointerLockElement===f&&document.exitPointerLock?.(),vt()}function ut(e,t=10){if(!T)return;let n=0;for(let r of T.debrisPool)if(r.life<=0&&(r.mesh.position.set(e[0],e[1],e[2]),r.mesh.visible=!0,r.vel=[(Math.random()-.5)*24,(Math.random()-.5)*24,(Math.random()-.5)*24],r.life=1.2+Math.random()*.6,n++,n>=t))break}function dt(e){if(!W.maze)return[0,1,0];let t=.28,n=vd(W.maze,[e[0]+t,e[1],e[2]],W.anomalyState,Qc)-vd(W.maze,[e[0]-t,e[1],e[2]],W.anomalyState,Qc),r=vd(W.maze,[e[0],e[1]+t,e[2]],W.anomalyState,Qc)-vd(W.maze,[e[0],e[1]-t,e[2]],W.anomalyState,Qc),i=vd(W.maze,[e[0],e[1],e[2]+t],W.anomalyState,Qc)-vd(W.maze,[e[0],e[1],e[2]-t],W.anomalyState,Qc),a=Math.hypot(n,r,i);return a<1e-4?[0,1,0]:[n/a,r/a,i/a]}function ft(e){let t=dt(e);W.wallArcs.push({pos:[e[0]+t[0]*.18,e[1]+t[1]*.18,e[2]+t[2]*.18],norm:t,age:0,life:.48+Math.random()*.14,seed:Math.random()*100}),W.wallArcs.length>14&&W.wallArcs.shift(),H.playWallFizzle()}function pt(e){W.renderMode=+(e===1),rt(W.renderMode===0?`RENDER STYLE: CINEMATIC PBR REALISM`:`RENDER STYLE: SKETCHBOOK INK`,1.8),vt()}function mt(e,t=!1){if(!cu[e])return;let n=W.weapon;W.weapon=e,!t&&n&&n!==e?(U(),y.startMorph(n,e,.28),H.playMorphStart(.28),rt(`WEAPON MORPH // [${cu[e].key}] ${cu[e].label}`,1.5)):t&&y.startMorph(e,e,.01),vt()}function ht(e){T&&T.carvedRig&&T.carvedRig.dispose();let t=Jc(e,W.runSeed);W.currentFloor=t.floor,W.maze=t,W.anomalyState=hd(t.anomaly),W.radarTrail=[[...t.startPos]];for(let e of v.surfaceMaterials)e.uniforms&&e.uniforms.uHorizonBend&&(e.uniforms.uHorizonBend.value=0);T=cd(t,v),T.scene.add(b.root),T.scene.add(x.group),b.setEnvironment({1:`cheyenne`,2:`volcanic`,3:`ossuary`,4:`livingCore`,5:`livingCore`}[t.floor]||`cheyenne`),W.pos=[...t.startPos],W.vel=[0,0,0],W.angVel=[0,0,0],W.basis=Hc(t.startFwd,[0,1,0]),W.camState=El(W.pos,W.basis),it(),b.syncToShip(W.pos,W.basis),W.camFrame=Al({camState:W.camState,shipPos:W.pos,shipVel:W.vel,shipBasis:W.basis,prefs:$e(),dt:.016,sdfFn:at()}),W.aimPoint=$.add(W.pos,$.scale(W.basis.fwd,60)),W.aimHitKind=`horizon`,W.drones=t.enemies.map(e=>({...e,pos:[...e.pos],home:[...e.home],shockCrawl:0})),W.pickups=t.pickups.map(e=>({...e,pos:[...e.pos]})),W.boss=t.boss?{...t.boss,pos:[...t.boss.pos],home:[...t.boss.home],shockCrawl:0}:null,W.bolts=[],W.wallArcs=[],W.arcActiveT=0,W.sealMaxHp=t.sealMaxHp,W.sealHp=t.sealMaxHp,W.sealAlive=!!t.sealPos,W.portalUnlocked=!W.sealAlive&&!W.boss,W.hellBlend=t.theme.hellBlend,W.morph=t.theme.morph??0,W.shaderFx={peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:.22,...t.theme.shaderFx||{}},W.flareAge=99,W.transitionFlash=.88,W.archShimmer=.85,e===1?W.archClear=.08:W.archClear=1,W.shield=Math.min(Vc.maxShield,Math.max(W.shield,75)+20),W.orbs=Math.min(12,Math.max(W.orbs,6)+2),g.fov=W.camFov||74,g.updateProjectionMatrix(),rt(t.isBossFloor?`FLOOR 5/5 // LIVING CORE: ESCHER CUBE & ARCHON MALAKOR!`:`FLOOR ${t.floor}/5 // SHATTER THE SEAL TO OPEN THE WARP PORTAL`,3.8),H.playWarpPortal(),vt()}function gt(e=.22){W.morph=0,W.shaderFx={peristalsis:0,warp:0,eyes:0,nerves:.04,topo:0,chroma:0,trip:0,bloom:e}}function _t(e){W.phase=e,W.transitionFlash=.88,W.bolts=[],W.wallArcs=[],Je&&(Je.style.display=e===`credits`?`none`:`flex`),e===`boarding`?(W.boardingTime=0,W.shutterOpen=0,W.canopySeal=0,W.archClear=0,W.hellBlend=0,gt(.18),W.pos=[0,2.3,14],W.basis=Hc([0,.02,-1],[0,1,0]),g.fov=66,g.updateProjectionMatrix(),pe.style.display=`inline-block`,pe.textContent=`Skip Boarding [Space]`):e===`mine`?(pe.style.display=`none`,ht(1)):e===`cascade`?(pe.style.display=`none`,W.walkPos=[0,2.25,13.5],W.walkYaw=0,W.walkPitch=.04,W.cartZ=5.5,W.lastCartClickZ=5.5,W.cascadeTriggered=!1,W.cascadeTimer=0,W.portalScale=1,W.hellBlend=.35,gt(.42),W.pos=[...W.walkPos],W.basis=Hc([0,.04,-1],[0,1,0]),g.fov=68,g.updateProjectionMatrix(),rt(`LANDED AT GRAVITON CHAMBER // PUSH SAMPLE CART INTO BEAM`,4.2)):e===`cutscene`?(pe.style.display=`inline-block`,pe.textContent=`Next Scene [Space]`,W.cutsceneIdx=0,W.cutsceneT=0,W.hellBlend=.12,gt(.26),g.fov=65,g.updateProjectionMatrix()):e===`credits`&&(pe.style.display=`inline-block`,pe.textContent=`Claim S-4 & Return [Space]`,W.creditsScroll=0,W.hellBlend=.18,gt(.32),g.fov=66,g.updateProjectionMatrix()),vt()}function vt(){if(Me.textContent=[`Ink: Auto (Stratum)`,`Ink: Warm Vellum`,`Ink: Obsidian`,`Ink: Hellfire`,`Ink: Bio-Alien`][W.medium%5],Me.style.opacity=W.renderMode===1?`1.0`:`0.58`,Ne.textContent=W.autoLevel?`Flight: Auto-Level`:`Flight: 6-DOF Zero-G`,me){let e=tl[W.cameraMode]||`1st Person`,t=W.cameraMode!==_l.FIRST_PERSON;me.textContent=`Cam: ${e} [C]`,me.style.background=t?`rgba(16,62,48,0.94)`:`rgba(26,42,40,0.92)`,me.style.color=t?`#6ee7b7`:`#a7f3d0`,me.style.borderColor=t?`rgba(52,211,153,0.82)`:`rgba(110,231,183,0.45)`}if(he&&(he.textContent=W.renderMode===0?`Style: PBR Realism [V]`:`Style: Sketchbook [V]`,he.style.background=W.renderMode===0?`rgba(16,44,62,0.92)`:`rgba(58,48,34,0.92)`,he.style.color=W.renderMode===0?`#7dd3fc`:`#fde68a`,he.style.borderColor=W.renderMode===0?`rgba(56,189,248,0.55)`:`rgba(253,230,138,0.55)`),fe&&(W.phase===`mine`?fe.textContent=`LEVEL 3 // S-4 ABYSS • FLOOR ${W.currentFloor}/5`:W.phase===`cascade`?fe.textContent=`LEVEL 3 // GRAVITON TEST CHAMBER`:W.phase===`cutscene`?fe.textContent=`LEVEL 3 // EPILOGUE ${W.cutsceneIdx+1}/3`:W.phase===`credits`?fe.textContent=`CORONADO COWBOYS // CREDITS`:fe.textContent=`LEVEL 3 // AREA 51: HANGAR 18`),Ke){let e=W.phase===`mine`&&W.morph>=.72,t=W.phase===`mine`&&W.hellBlend>.55;Ke.style.background=e?`#f472b6`:t?`#fb7185`:`#6ee7b7`,Ke.style.boxShadow=e?`0 0 12px #ec4899`:t?`0 0 10px #f43f5e`:`0 0 10px #6ee7b7`}W.lookMode===`locked`?(Pe.textContent=W.pointerLocked?`Look: Locked (ESC)`:`Look: Locked (Click)`,Pe.style.borderColor=W.pointerLocked?`rgba(110,231,183,0.85)`:`rgba(253,230,138,0.65)`,Pe.style.color=W.pointerLocked?`#6ee7b7`:`#fde68a`):(Pe.textContent=`Look: Tethered`,Pe.style.borderColor=`rgba(110,231,183,0.45)`,Pe.style.color=`#a7f3d0`),q&&(q.textContent=W.invertY?`Invert Y: ON`:`Invert Y: OFF`,q.style.borderColor=W.invertY?`rgba(110,231,183,0.75)`:`rgba(232,225,209,0.24)`,q.style.color=W.invertY?`#6ee7b7`:`#d7cfbe`),Ge&&(Ge.style.display=W.gamepadConnected?`inline-block`:`none`);let t=`background:#6ee7b7;color:#141312;border:1px solid #a7f3d0;`,n=`background:rgba(34,32,30,0.92);color:#d7cfbe;border:1px solid rgba(232,225,209,0.24);`,r=[[ge,_l.FIRST_PERSON],[_e,_l.CHASE],[ve,_l.WIDE],[ye,_l.ORBIT]];for(let[e,i]of r)e&&(e.style.cssText=`padding:4px 5px;border-radius:4px;font:700 9.5px/1.1 ui-monospace,Menlo,monospace;cursor:pointer;${W.cameraMode===i?t:n}`);if(be&&(be.value=String(W.chaseDist)),xe&&(xe.textContent=`${W.chaseDist.toFixed(1)}m`),Se&&(Se.value=String(W.chaseHeight)),Ce&&(Ce.textContent=`${W.chaseHeight.toFixed(2)}m`),we&&(we.value=String(W.camStiffness)),Te&&(Te.textContent=`${W.camStiffness.toFixed(1)}`),Ee&&(Ee.value=String(W.camFov)),De&&(De.textContent=`${Math.round(W.camFov)} deg`),Oe&&(Oe.textContent=W.camRollLock?`Horizon Lock`:`6-DOF Follow`,Oe.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${W.camRollLock?t:n}`),ke&&(ke.textContent=W.speedFovKick?`ON`:`OFF`,ke.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${W.speedFovKick?t:n}`),Ae&&je&&(Ae.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${W.renderMode===0?t:n}`,je.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${W.renderMode===1?t:n}`),Re&&ze&&(Re.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${W.lookMode===`tethered`?t:n}`,ze.style.cssText=`padding:4px 8px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${W.lookMode===`locked`?t:n}`),Be&&(Be.textContent=W.invertY?`ON (Flight Stick)`:`OFF (FPS)`,Be.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${W.invertY?t:n}`),Ve&&(Ve.value=String(W.sensitivity)),He&&(He.textContent=`${W.sensitivity.toFixed(2)}x`),Ue&&(Ue.textContent=W.autoLevel?`Auto-Level ON`:`6-DOF Zero-G`,Ue.style.cssText=`padding:4px 10px;border-radius:4px;font:700 10px/1 ui-monospace,Menlo,monospace;cursor:pointer;${W.autoLevel?t:n}`),We&&(We.textContent=W.gamepadConnected?`GAMEPAD ACTIVE: ${W.gamepadId}`:`GAMEPAD: Plug in or press any button to activate`,We.style.color=W.gamepadConnected?`#6ee7b7`:`#9a9282`),qe){if(W.phase===`cascade`)qe.innerHTML=`
          <div>W/S/A/D or L-Stick: Walk &amp; Push Test Cart into Beam</div>
          <div>Mouse / R-Stick: Look Around | V Style | I Invert Y | O Options</div>
        `;else{let e=W.gamepadConnected?`Gamepad: L-Stick Move | R-Stick Aim | LB/RB Roll | RT/LT Fire | A/B Up/Down`:W.lookMode===`locked`?`Look: Locked Pointer (Click Canvas to Lock, ESC Unlocks) | I Invert Y | O Options`:`Look: Tethered Virtual Stick (Move from Center to Turn) | I Invert Y | O Options`;qe.innerHTML=`
          <div>1-4 / Scroll Weapons | Hold LMB Fire | W/S/A/D/Q/E 6-DOF | [C] Cam | [V] Style</div>
          <div>${e}</div>
        `}}W.phase===`boarding`?(Xe.style.color=`#6ee7b7`,W.boardingTime<3.4?(Xe.textContent=`GROOM DRY LAKE // TOUCHDOWN COMPLETE`,Ze.textContent=`Parked ${e} outside Hangar 18. Blast shutters grinding open into Sector S-4.`):W.boardingTime<7.4?(Xe.textContent=`HANGAR 18 // S-4 "LENTICULAR" TEST ARTICLE`,Ze.textContent=`Walking past your parked jet toward the hovering Element-115 lenticular disc. Three gravity cones hum beneath its hull.`):(Xe.textContent=`S-4 ARCHED DOME SEALED // LAUNCH CHUTE OPENING`,Ze.textContent=`Dark curved arches begin phasing transparent as alien symbols ignite along their rims. Dropping into Floor 1.`)):W.phase===`mine`&&W.maze?(Xe.textContent=W.maze.theme.name,Xe.style.color=W.morph>=.72?`#f472b6`:W.hellBlend>.55?`#fb923c`:`#6ee7b7`,W.maze.isBossFloor?Ze.textContent=W.boss&&W.boss.alive?`BOSS FIGHT: Destroy ARCHON MALAKOR guarding the Portal to Hell! Grab side Element-115 crystals to recharge Shields & Orbs.`:`ARCHON MALAKOR DESTROYED! Fly straight into the stabilized emerald Portal to land at the Graviton Containment Chamber.`:Ze.textContent=W.sealAlive?`${W.maze.theme.subtitle} Follow the waypoint chevron to the Seal Lock.`:`FLOOR ${W.currentFloor} WARP PORTAL OPEN! Follow the emerald waypoint chevron and fly straight through the swirling portal.`):W.phase===`cascade`?(Xe.style.color=W.cascadeTriggered?`#fb923c`:`#6ee7b7`,W.cascadeTriggered?(Xe.textContent=`WARNING // DIMENSIONAL CASCADE IN PROGRESS`,Ze.textContent=`Element-115 sample locked into the Graviton Containment Beam! Dimensional feedback collapsing the Portal to Hell...`):(Xe.textContent=`GRAVITON SPECTROMETER // TEST CHAMBER C-33/A`,Ze.textContent=`S-4 docked. Walk behind the Element-115 Sample Cart on the steel rails and push it forward (W) into the vertical beam to seal the Hell Portal.`)):W.phase===`cutscene`&&(Xe.style.color=`#6ee7b7`,W.cutsceneIdx===0?(Xe.textContent=`EPILOGUE I // VAULT 18: DIMENSIONAL EQUILIBRIUM`,Ze.textContent=`With the Hell Portal sealed, the inverted USS Enterprise (CVN-65) drifts silently above the cooling abyss.`):W.cutsceneIdx===1?(Xe.textContent=`EPILOGUE II // GROOM DRY LAKE, 04:18 LOCAL`,Ze.textContent=`Hangar 18 blast shutters grind shut behind your parked ${e}. Nevada desert stillness returns.`):(Xe.textContent=`EPILOGUE III // SECTOR S-4 EYES-ONLY ARCHIVE`,Ze.textContent=`INCIDENT 115-B CLOSED. Press SPACE, A, or Click to roll credits.`))}function yt(e,t,n,r=!1){if(t===`seal`&&W.sealAlive)W.sealHp=Math.max(0,W.sealHp-n),W.screenShake=.42,r?H.playElectricCrawlHit():H.playHit(!1),W.sealHp<=0?(W.sealAlive=!1,W.portalUnlocked=!0,W.transitionFlash=.65,W.score+=2500,ut(W.maze.sealPos,20),H.playKill(!1),rt(`FLOOR ${W.currentFloor} SEAL SHATTERED! ENTER THE EMERALD WARP PORTAL!`,4.8)):rt(`FLOOR ${W.currentFloor} SEAL INTEGRITY: ${Math.round(W.sealHp/W.sealMaxHp*100)}%`,1.4);else if(t===`boss`&&W.boss&&W.boss.alive){let e=W.boss.phase;W.boss.hp=Math.max(0,W.boss.hp-n),W.boss.hitT=1,r&&(W.boss.shockCrawl=1),W.screenShake=.48;let t=W.boss.hp/W.boss.maxHp<=.32?3:W.boss.hp/W.boss.maxHp<=.66?2:1;t>e?(W.boss.phase=t,H.playBossPhase(t)):r?H.playElectricCrawlHit():H.playHit(!1),W.boss.hp<=0&&(W.boss.alive=!1,W.bossDefeated=!0,W.portalUnlocked=!0,W.transitionFlash=.92,W.score+=1e4,ut(W.boss.pos,32),H.playKill(!0),rt(`ARCHON MALAKOR BANISHED! FLY INTO THE EMERALD PORTAL TO LAND!`,6))}else t===`drone`&&e&&e.alive&&(e.hp-=n,e.hitT=1,r&&(e.shockCrawl=1),e.hp<=0?(e.alive=!1,W.dronesDestroyed++,W.score+=e.type===2?1e3:600,W.screenShake=.45,ut(e.pos,10),H.playKill(e.type===2||W.morph>.5),rt(e.type===2?`ABYSSAL SENTINEL BANISHED`:`S-4 SECURITY DRONE DESTROYED`,1.6)):r?H.playElectricCrawlHit():H.playHit(!1))}function bt(e=null){if(W.phase!==`mine`)return;let t=e||W.weapon,n=cu[t]||cu.lance;if(t===`orb`){xt();return}if(W.fireCooldown>0||W.flux<1.5)return;U(),W.fireCooldown=n.cooldown,W.flux=Math.max(0,W.flux-(t===`prism`?3:1.2)),W.gunSide*=-1;let r=W.gunSide;r<0?W.recoilL=1:W.recoilR=1,W.recoil=t===`prism`?1.15:.65;let i=e=>{if(et()&&W.aimPoint){let t=$.sub(W.aimPoint,e);if($.len(t)>2)return $.norm(t)}return W.basis.fwd};if(t===`lance`){let e=y.getMuzzleWorld(r,W.pos,W.basis,`lance`),t=i(e);W.bolts.length>=26&&W.bolts.shift(),W.bolts.push({pos:e,vel:$.scale(t,n.speed),kind:`lance`,side:r,r:.44,dmg:n.dmg,life:2,age:0,seed:Math.random()*100}),H.playLanceFire(r)}else if(t===`arc`){W.arcActiveT=.22;let e=null,t=null,r=999,i=(n,i,a,o=46)=>{let s=$.sub(n,W.pos),c=$.len(s);if(c<1.5||c>o)return;let l=$.dot($.scale(s,1/c),W.basis.fwd);if(l>.8){let o=c*(1.25-l);o<r&&(r=o,e={pos:n,obj:i},t=a)}};for(let e of W.drones)e.alive&&i(e.pos,e,`drone`);if(W.boss&&W.boss.alive&&i(W.boss.pos,W.boss,`boss`,65),W.sealAlive&&W.maze?.sealPos&&i(W.maze.sealPos,null,`seal`,52),e)W.arcTargetPos=[...e.pos],yt(e.obj,t,n.dmg,!0);else{let e=at(),t=[...W.pos];for(let n=0;n<34;n++)if(t=$.add(t,$.scale(W.basis.fwd,1.1)),e&&e(t)<.25){ft(t);break}W.arcTargetPos=t}H.playPhaseArc()}else if(t===`prism`){let e=y.getMuzzleWorld(0,W.pos,W.basis,`prism`),t=i(e);for(let[r,i]of[[0,0],[.16,.05],[-.16,.05],[.1,-.12],[-.1,-.12]]){let a=$.norm($.add($.add(t,$.scale(W.basis.right,r)),$.scale(W.basis.up,i)));W.bolts.length>=26&&W.bolts.shift(),W.bolts.push({pos:[...e],vel:$.scale(a,n.speed),kind:`prism`,r:.38,dmg:n.dmg,bounces:2,life:2.2,age:0,seed:Math.random()*100})}H.playPrismFire()}}function xt(){if(W.phase!==`mine`||W.orbCooldown>0||W.orbs<=0)return;U(),W.orbCooldown=cu.orb.cooldown,W.orbs--,W.recoil=1.35;let e=y.getMuzzleWorld(0,W.pos,W.basis,`orb`),t=W.basis.fwd;if(et()&&W.aimPoint){let n=$.sub(W.aimPoint,e);$.len(n)>2&&(t=$.norm(n))}W.bolts.length>=26&&W.bolts.shift(),W.bolts.push({pos:e,vel:$.scale(t,cu.orb.speed),kind:`orb`,r:.68,dmg:cu.orb.dmg,life:3.1,age:0,seed:Math.random()*100}),H.playOrbFire()}function St(){W.phase===`mine`&&(U(),W.flarePos=$.add(W.pos,$.scale(W.basis.fwd,3)),W.flareAge=0,rt(`CHALK PHASE FLARE DEPLOYED`,1.6),H.playFlare())}function Ct(){W.phase===`cutscene`?W.cutsceneIdx<2?(W.cutsceneIdx++,W.cutsceneT=0,W.transitionFlash=.75,vt()):_t(`credits`):W.phase===`credits`&&wt()}function wt(){if(W.destroyed)return;let e={score:W.score+18e3,dronesDestroyed:W.dronesDestroyed,elapsedSec:Math.round(W.time),seed:W.runSeed,revealId:`resonance_cascade_complete`};Gt(),a(e)}function Tt(e,t,n,r,i,a){e.moveTo(t-r,n),e.lineTo(t-r,n-a),e.bezierCurveTo(t-r,n-i*.88,t-r*.34,n-i*1.03,t,n-i),e.bezierCurveTo(t+r*.34,n-i*1.03,t+r,n-i*.88,t+r,n-a),e.lineTo(t+r,n),e.quadraticCurveTo(t,n-i*.035,t-r,n),e.closePath()}function Et(e,t,n,r,i,a){if(a<.22){let r=a/.22;return{x:e-n,y:t-i*r,ang:-Math.PI*.5}}if(a>.78){let r=(a-.78)/.22;return{x:e+n,y:t-i*(1-r),ang:Math.PI*.5}}let o=(a-.22)/.56,s=Math.PI*(1-o),c=e+Math.cos(s)*n,l=r-i,u=Math.sin(s),d=t-i-Math.max(0,u)**.82*l,f=Math.sin(s)*n,p=-.82*Math.max(.02,u)**-.18*Math.cos(s)*l;return{x:c,y:d,ang:Math.atan2(p,f)}}function Dt(){let n=p.width,r=p.height;m.clearRect(0,0,n,r);let i=Math.floor(W.time*12),a=1.25,o=W.time*.72%1,s=Math.exp(-(((o-.14)*14)**2))+.68*Math.exp(-(((o-.31)*16)**2)),c=W.medium===0?W.hellBlend:+(W.medium===3||W.medium===4),l=W.medium===0?Math.max(0,Math.min(1,(W.morph-.45)/.55)):+(W.medium===4),u=W.renderMode===0||W.medium===2||c>.52||l>.35,d=u?`rgba(235, 224, 206, 0.90)`:`rgba(20, 19, 22, 0.92)`,f=u?`rgba(235, 224, 206, 0.34)`:`rgba(20, 19, 22, 0.34)`,h=l>.25?`rgba(${Math.round(14+l*14)}, ${Math.round(13-l*5)}, ${Math.round(16+l*18)}, 0.92)`:u?`rgba(12, 16, 22, 0.88)`:`rgba(26, 25, 29, 0.90)`,_=u?`rgba(10, 14, 20, 0.84)`:`rgba(234, 227, 210, 0.90)`,v=92+c*158,y=235-c*90,b=188-c*122,x=.5+.5*Math.sin(W.time*2.2+s*1.4),S=244*(1-x*.72)+x*.72*48,C=66*(1-x*.72)+x*.72*245,w=168*(1-x*.72)+x*.72*216,T=Math.round(v*(1-l)+S*l),E=Math.round(y*(1-l)+C*l),D=Math.round(b*(1-l)+w*l),O=`rgba(${T}, ${E}, ${D}, ${Math.min(1,.9+s*.1*l).toFixed(2)})`,k=`rgba(${T}, ${E}, ${D}, ${(.34+s*.28*l).toFixed(2)})`,A=u?O:`rgba(22, 21, 24, 0.82)`,j=n*.5,M=r*.5;if(W.phase===`boarding`){if(W.canopySeal>.01){m.save(),m.globalAlpha=W.canopySeal,m.strokeStyle=d,m.lineWidth=Math.max(2.2,n*.0028),m.beginPath(),Tt(m,j,r*.86,n*.29,r*.77,r*.25),m.stroke(),m.strokeStyle=O,m.fillStyle=O,m.lineWidth=1.4;for(let e=0;e<11;e++){let t=Et(j,r*.86,n*.298,r*.78,r*.25,.14+e/10*.72);Pd(m,t.x,t.y,t.ang,Math.max(6,n*.0068),e,i,300+e*17)}m.restore()}}else if(W.phase===`mine`&&W.maze){let e=et(),t=e?(Math.random()-.5)*W.screenShake*8:-$.dot(W.vel,W.basis.right)*.85+(Math.random()-.5)*W.screenShake*10,o=e?(Math.random()-.5)*W.screenShake*8:$.dot(W.vel,W.basis.up)*.85+W.recoil*4.5+(Math.random()-.5)*W.screenShake*10;if(m.save(),m.translate(t,o),!e){let e=r*.84,t=[{ax:j,by:e,hw:n*.295,hh:r*.77,sh:r*.22,glyphs:13,seedBase:100},{ax:j-n*.445,by:e+r*.04,hw:n*.115,hh:r*.64,sh:r*.18,glyphs:7,seedBase:200},{ax:j+n*.445,by:e+r*.04,hw:n*.115,hh:r*.64,sh:r*.18,glyphs:7,seedBase:300}];m.save(),m.fillStyle=h,m.beginPath(),m.rect(-60,-60,n+120,r+120);for(let e of t)Tt(m,e.ax,e.by,e.hw,e.hh,e.sh);if(m.fill(`evenodd`),l>.05){let e=m.createLinearGradient(j-n*.36,r*.8,j+n*.36,r);e.addColorStop(0,`rgba(244, 63, 142, ${(.12*l).toFixed(3)})`),e.addColorStop(.35,`rgba(139, 92, 246, ${(.14*l*(.7+.3*s)).toFixed(3)})`),e.addColorStop(.68,`rgba(34, 245, 208, ${(.14*l*(.7+.3*s)).toFixed(3)})`),e.addColorStop(1,`rgba(244, 63, 142, ${(.12*l).toFixed(3)})`),m.fillStyle=e,m.fillRect(0,r*.81,n,r*.22)}m.strokeStyle=u?`rgba(235, 224, 206, 0.14)`:`rgba(235, 228, 212, 0.18)`,m.lineWidth=1;for(let e of[-1,1]){let t=j+e*n*.312;for(let e=r*.18;e<r*.82;e+=18)Md(m,t-8,e,t+8,e+8,i,40+Math.floor(e),a*.4,1)}m.restore();let o=Math.max(0,1-W.archClear)+W.archShimmer*.26;if(o>.015){m.save();for(let e of t){m.save(),m.beginPath(),Tt(m,e.ax,e.by,e.hw,e.hh,e.sh),m.clip();let t=e.by-e.hh+W.archClear*e.hh;W.archClear<.99&&(m.fillStyle=h,m.globalAlpha=Math.min(.92,(1-W.archClear)*1.15),m.fillRect(e.ax-e.hw-10,t,e.hw*2+20,e.by-t+20)),m.globalAlpha=Math.min(.85,o*1.2),m.strokeStyle=O,m.lineWidth=2.2,Md(m,e.ax-e.hw,t,e.ax+e.hw,t,i,e.seedBase+9,a*1.4,2),m.restore()}m.restore()}let c=Math.max(6.5,Math.min(11.5,n*.0074));for(let e of t){m.strokeStyle=k,m.lineWidth=Math.max(4.5,n*(.0042+.0022*s*l)),m.beginPath(),Tt(m,e.ax,e.by,e.hw+2,e.hh+2,e.sh),m.stroke(),m.strokeStyle=d,m.lineWidth=Math.max(1.8,n*.002),m.beginPath(),Tt(m,e.ax,e.by,e.hw,e.hh,e.sh),m.stroke(),m.lineWidth=Math.max(1.25,n*.0012);for(let t=0;t<e.glyphs;t++){let n=.08+t/Math.max(1,e.glyphs-1)*.84,r=Et(e.ax,e.by,e.hw+c*1.45,e.hh+c*1.45,e.sh,n);if(l>.05){let n=.5+.5*Math.sin(W.time*3.1+t*.72+e.seedBase*.03),r=`rgb(${Math.round(T*(1-n*.55)+n*.55*42)},${Math.round(E*(1-n*.55)+n*.55*250)},${Math.round(D*(1-n*.55)+n*.55*224)})`;m.strokeStyle=r,m.fillStyle=r}else m.strokeStyle=O,m.fillStyle=O;m.globalAlpha=Math.min(1,.72+.28*Math.sin(W.time*2.8+t*.9+e.seedBase)+s*.22*l),Pd(m,r.x,r.y,r.ang,c*(1+s*.09*l),t+e.seedBase,i,e.seedBase+t*19)}m.globalAlpha=1}}let c=r*.815,p=Math.min(n,r)*.062,v=c+p*1.15;if(e){m.fillStyle=`rgba(12, 16, 20, 0.56)`,m.strokeStyle=`rgba(110, 231, 183, 0.24)`,m.lineWidth=1;let e=p*6.4,t=p*2.15;m.beginPath(),m.roundRect?.(j-e*.5,v-t*.5,e,t,10)||m.rect(j-e*.5,v-t*.5,e,t),m.fill(),m.stroke()}else{m.strokeStyle=O,m.lineWidth=1.5+s*.8*l,Nd(m,j,r*1.18,n*.33,r*.38,Math.PI*1.24,Math.PI*1.76,i,53,a*.7,1);let e=Math.min(1,$.len(W.vel)/18);for(let t=-1;t<=1;t++){let r=j+t*n*.185,i=c+Math.abs(t)*24+22;m.strokeStyle=O,m.lineWidth=1.4,m.beginPath(),m.arc(r,i,6.5+e*2.2,0,Math.PI*2),m.stroke(),(e>.12||Math.sin(W.time*4+t)>0)&&(m.fillStyle=O,m.beginPath(),m.arc(r,i,3+e*1.5,0,Math.PI*2),m.fill())}}if(m.strokeStyle=O,m.lineWidth=1.5,m.beginPath(),m.arc(j,v,p,0,Math.PI*2),m.stroke(),m.strokeStyle=k,m.lineWidth=1,Md(m,j-p,v,j+p,v,i,141,a*.4,1),Md(m,j,v-p,j,v+p,i,147,a*.4,1),W.radarTrail&&W.radarTrail.length>1){m.save(),m.beginPath(),m.arc(j,v,p*.92,0,Math.PI*2),m.clip();let e=.014;m.strokeStyle=`rgba(110, 231, 183, 0.52)`,m.lineWidth=1.25,m.beginPath();let t=!1;for(let n=0;n<W.radarTrail.length;n++){let r=W.radarTrail[n],i=n>0?W.radarTrail[n-1]:null;i&&$.len($.sub(r,i))>40&&(t=!1);let a=$.sub(r,W.pos),o=$.dot(a,W.basis.right),s=$.dot(a,W.basis.fwd),c=j+o*p*e,l=v-s*p*e;t?m.lineTo(c,l):(m.moveTo(c,l),t=!0)}m.stroke(),m.restore()}let y=(e,t,n)=>{let r=$.sub(e,W.pos),i=$.dot(r,W.basis.right),a=$.dot(r,W.basis.up),o=$.dot(r,W.basis.fwd),s=.014,c=j+Math.max(-p*.85,Math.min(p*.85,i*p*s)),l=v-Math.max(-p*.85,Math.min(p*.85,a*p*s));m.fillStyle=t,m.globalAlpha=o>=0?.95:.42,m.beginPath(),m.arc(c,l,n,0,Math.PI*2),m.fill(),m.globalAlpha=1};for(let e of W.drones)e.alive&&y(e.pos,e.type===2?`#fb7185`:`#e8e1d1`,2.9);for(let e of W.pickups)e.collected||y(e.pos,`#38bdf8`,2.8);W.sealAlive&&W.maze.sealPos&&y(W.maze.sealPos,`#f97316`,4.5),W.boss&&W.boss.alive&&y(W.boss.pos,`#ef4444`,5.2),y(W.maze.portalPos,W.portalUnlocked?`#34d399`:`#a855f7`,4.6),m.fillStyle=`#f0e9d8`,m.font=`700 ${Math.max(10,Math.floor(n*.0104))}px ui-monospace, Menlo, monospace`,m.textAlign=`right`,m.fillText(`SHLD ${Math.round(W.shield)}`,j-p-14,v-9),m.fillText(`E115 ${Math.round(W.flux)}`,j-p-14,v+11),m.textAlign=`left`;let b=W.drones.filter(e=>e.alive).length;m.fillText(`ORBS ${W.orbs}  HOST ${b}`,j+p+14,v-9),m.fillStyle=W.portalUnlocked?`#6ee7b7`:l>.35?`#f472b6`:`#fb923c`,m.fillText(`FLOOR ${W.currentFloor}/5`,j+p+14,v+11);let x=Math.max(9,Math.floor(n*.0086));m.font=`700 ${x}px ui-monospace, Menlo, monospace`,m.textAlign=`center`;let S=Math.max(66,Math.floor(n*.062)),C=j-(S*4+18)*.5,w=c-22;su.forEach((e,t)=>{let n=cu[e],r=W.weapon===e,i=C+t*(S+6);m.fillStyle=r?`rgba(18, 36, 48, 0.92)`:`rgba(10, 14, 20, 0.65)`,m.fillRect(i,w,S,18),m.strokeStyle=r?n.col:`rgba(200, 215, 230, 0.25)`,m.lineWidth=r?1.6:1,m.strokeRect(i,w,S,18),m.fillStyle=r?n.col:`rgba(200, 215, 230, 0.58)`,m.fillText(`[${n.key}] ${n.short}`,i+S*.5,w+12.5)});let N=W.maze.anomaly,P=W.anomalyState,F=W.boss&&W.boss.alive?W.boss.pos:W.sealAlive&&W.maze.sealPos?W.maze.sealPos:W.maze.portalPos,ee=W.boss&&W.boss.alive?`ARCHON MALAKOR`:W.sealAlive?`SHOOT SEAL LOCK`:W.maze.isBossFloor?`LAND AT CHAMBER`:`FLOOR ${W.currentFloor} WARP PORTAL`;if(N&&P&&!(W.boss&&W.boss.alive)&&(N.type===`five_corner`&&W.sealAlive&&!P.unlockedBay5?(F=N.outerHintPos||(N.corners&&N.corners[0]?N.corners[0].pos:F),ee=P.hintActive&&P.hintText?P.hintText:`5-CORNER RING // ROUND CORNERS (${P.sectorPhase+1}/5)`):N.type===`monolith_portal`?W.sealAlive&&!P.inVault?(F=N.doorPos,ee=P.hintActive&&P.hintText?P.hintText:`ENTER MONOLITH FRONT FACE`):!W.sealAlive&&P.inVault&&(F=N.returnDoorPos,ee=`EXIT MONOLITH VAULT`):N.type===`klein_corridor`&&!W.sealAlive&&!P.portalRevealed&&(F=W.maze.portalPos,ee=P.hintText||(P.parity===1?`KLEIN INVERTED // ROLL 180° [Q/E]`:`FLY THROUGH KLEIN CORRIDOR`))),F){let e=$.sub(F,W.pos),t=Math.round($.len(e)),i=$.dot(e,W.basis.right),a=$.dot(e,W.basis.up),o=$.dot(e,W.basis.fwd),s=Math.atan2(-a,i),c=Math.min(n,r)*.145,l=j+Math.cos(s)*c,u=M+Math.sin(s)*c,d=W.portalUnlocked?`#34d399`:`#fb923c`;(o<0||Math.hypot(i,a)>Math.max(4,o*.32))&&(m.save(),m.translate(l,u),m.rotate(s),m.strokeStyle=d,m.fillStyle=d,m.lineWidth=2,m.beginPath(),m.moveTo(9,0),m.lineTo(-6,-6),m.lineTo(-3,0),m.lineTo(-6,6),m.closePath(),m.fill(),m.restore());let f=Math.max(10,Math.floor(n*.0098));m.font=`700 ${f}px ui-monospace, Menlo, monospace`;let p=`${ee} // ${t}M`,h=m.measureText(p).width,g=r*.12;m.fillStyle=_,m.fillRect(j-h*.5-12,g-f,h+24,f+11),m.strokeStyle=d,m.lineWidth=1.4,m.strokeRect(j-h*.5-12,g-f,h+24,f+11),m.fillStyle=d,m.textAlign=`center`,m.fillText(p,j,g+1)}if(W.boss&&W.boss.alive){let e=Math.min(420,n*.38),t=j-e*.5,i=r*.155,a=Math.max(0,W.boss.hp/W.boss.maxHp);m.fillStyle=`rgba(14,12,14,0.90)`,m.fillRect(t-4,i-4,e+8,22),m.fillStyle=W.boss.phase===3?`#f43f5e`:W.boss.phase===2?`#f97316`:`#fb923c`,m.fillRect(t,i,e*a,14),m.strokeStyle=`#f0e9d8`,m.lineWidth=1.4,m.strokeRect(t-4,i-4,e+8,22),m.fillStyle=`#f0e9d8`,m.font=`700 ${Math.max(10,Math.floor(n*.0095))}px ui-monospace, Menlo, monospace`,m.textAlign=`center`,m.fillText(`ARCHON MALAKOR (PHASE ${W.boss.phase}) • ${Math.ceil(W.boss.hp)}/${W.boss.maxHp}`,j,i+14+16)}let I=j,L=M,te=!0;e&&W.aimPoint&&(Mt.set(W.aimPoint[0],W.aimPoint[1],W.aimPoint[2]),Mt.project(g),Mt.z<1?(I=(Mt.x*.5+.5)*n,L=(-Mt.y*.5+.5)*r,I=Math.max(n*.08,Math.min(n*.92,I)),L=Math.max(r*.12,Math.min(r*.86,L))):te=!1);let ne=Math.min(n,r)*.026;if(te){let t=e&&W.aimHitKind===`target`;m.strokeStyle=t?`#fb923c`:A,m.lineWidth=t?2.1:1.65,Nd(m,I,L,ne*1.15,ne*1.15,-.5,.5,i,201,a*.4,1),Nd(m,I,L,ne*1.15,ne*1.15,Math.PI-.5,Math.PI+.5,i,207,a*.4,1),m.beginPath(),m.arc(I,L,ne*.28,0,Math.PI*2),m.stroke(),e&&(m.fillStyle=t?`#fb923c`:`#6ee7b7`,m.beginPath(),m.arc(I,L,2.2,0,Math.PI*2),m.fill());let n=$.dot([0,1,0],W.basis.right),r=$.dot([0,1,0],W.basis.up),o=Math.atan2(-r,n);Md(m,I+ne*1.5*Math.cos(o),L+ne*1.5*Math.sin(o),I+ne*2.1*Math.cos(o),L+ne*2.1*Math.sin(o),i,221,a*.4,1)}if(W.lookMode===`tethered`&&!W.pointerLocked&&!W.optionsOpen&&W.cameraMode!==_l.ORBIT){let e=Math.min(n,r)*.085;if(m.save(),m.strokeStyle=f,m.lineWidth=1.1,m.setLineDash([4,5]),m.beginPath(),m.arc(j,M,e,0,Math.PI*2),m.stroke(),m.setLineDash([]),W.mouseActive){let e=fl(W.mouseX,W.mouseY,{invertY:W.invertY,sensitivity:W.sensitivity});if(e.deflected){let t=j+e.clampedX*(n*.44),o=M+e.clampedY*(r*.44);m.strokeStyle=O,m.lineWidth=1.45,Md(m,j,M,t,o,i,239,a*.55,1),m.beginPath(),m.arc(t,o,5.2,0,Math.PI*2),m.stroke()}}m.restore()}else if(W.lookMode===`locked`&&!W.pointerLocked&&!W.optionsOpen&&!W.gamepadConnected){let e=`CLICK CANVAS TO LOCK CURSOR [ESC UNLOCKS]`,t=Math.max(10,Math.floor(n*.0102));m.font=`700 ${t}px ui-monospace, Menlo, monospace`;let r=m.measureText(e).width,i=M-ne*2.9;m.fillStyle=_,m.fillRect(j-r*.5-10,i-t+1,r+20,t+9),m.strokeStyle=d,m.lineWidth=1.1,m.strokeRect(j-r*.5-10,i-t+1,r+20,t+9),m.fillStyle=d,m.textAlign=`center`,m.fillText(e,j,i+2)}if(W.statusTimer>0){let e=Math.max(12,Math.floor(n*.0122));m.font=`700 ${e}px ui-monospace, Menlo, monospace`;let t=m.measureText(W.statusMsg).width,i=W.boss&&W.boss.alive?r*.265:r*.21;m.fillStyle=_,m.fillRect(j-t*.5-16,i-e,t+32,e+14),m.strokeStyle=d,m.lineWidth=1.4,m.strokeRect(j-t*.5-16,i-e,t+32,e+14),m.fillStyle=d,m.textAlign=`center`,m.fillText(W.statusMsg,j,i+2)}m.restore()}else if(W.phase===`cascade`){m.save(),m.strokeStyle=A,m.lineWidth=1.5,Md(m,j-8,M,j-2,M,i,401,a*.4,1),Md(m,j+2,M,j+8,M,i,405,a*.4,1),Md(m,j,M-8,j,M-2,i,409,a*.4,1),Md(m,j,M+2,j,M+8,i,413,a*.4,1);let e=Math.max(0,Math.min(1,(5.5-W.cartZ)/10.7)),t=W.cascadeTriggered?W.cascadeTimer<3.6?`DIMENSIONAL CASCADE // PORTAL IMPLODING!`:`PORTAL SEALED // CONTAINMENT RESTORED`:`PUSH TEST CART INTO BEAM (WALK FORWARD [W]) • ${Math.round(e*100)}%`,o=Math.max(12,Math.floor(n*.0135));m.font=`700 ${o}px ui-monospace, Menlo, monospace`;let s=m.measureText(t).width,c=r*.14;m.fillStyle=_,m.fillRect(j-s*.5-18,c-o,s+36,o+16),m.strokeStyle=W.cascadeTriggered?`#fb923c`:`#34d399`,m.lineWidth=1.6,m.strokeRect(j-s*.5-18,c-o,s+36,o+16),m.fillStyle=d,m.textAlign=`center`,m.fillText(t,j,c+2),m.restore()}else if(W.phase===`cutscene`){m.save();let t=r*.11;m.fillStyle=`rgba(12, 11, 12, 0.94)`,m.fillRect(0,0,n,t),m.fillRect(0,r-t,n,t);let i=[{head:`VAULT 18 // USS ENTERPRISE (CVN-65?)`,lines:[`The dimensional cascade sealed the rift below Nevada.`,`Above the cooling mist, your own carrier hangs upside down in impossible silence.`]},{head:`GROOM DRY LAKE // 04:18 LOCAL`,lines:[`Hangar 18 blast shutters lock closed behind your parked ${e}.`,`The alkali flats return to stillness before sunrise.`]},{head:`EYES ONLY // SECTOR S-4 INCIDENT 115-B`,lines:[`PORTAL STATUS: SEALED. ELEMENT-115 LENTICULAR CRAFT RETAINED FOR EVALUATION.`,`OFFICIAL PUBLIC BRIEFING: HIGH-ALTITUDE WEATHER BALLOON.`]}],a=i[W.cutsceneIdx]||i[0],o=Math.max(14,Math.floor(n*.017)),s=Math.max(11,Math.floor(n*.0112));m.font=`700 ${o}px ui-monospace, Menlo, monospace`;let c=m.measureText(a.head).width;m.font=`600 ${s}px ui-monospace, Menlo, monospace`;let l=a.lines.reduce((e,t)=>Math.max(e,m.measureText(t).width),0),u=Math.min(n*.88,Math.max(c,l)+56),d=W.cutsceneIdx===2?114:94,f=W.cutsceneIdx===2?M-d*.5:t+16;m.fillStyle=`rgba(234, 227, 210, 0.94)`,m.fillRect(j-u*.5,f,u,d),m.strokeStyle=`#141312`,m.lineWidth=2,m.strokeRect(j-u*.5,f,u,d),m.fillStyle=`#141312`,m.textAlign=`center`,m.font=`700 ${o}px ui-monospace, Menlo, monospace`,m.fillText(a.head,j,f+32),m.font=`600 ${s}px ui-monospace, Menlo, monospace`,a.lines.forEach((e,t)=>{m.fillText(e,j,f+58+t*20)}),m.restore()}else if(W.phase===`credits`){m.save(),m.fillStyle=`rgba(12, 11, 13, 0.68)`,m.fillRect(0,0,n,r);let e=[{txt:`CORONADO COWBOYS`,big:!0,col:`#fde68a`},{txt:`LEVEL 3: SECTOR S-4 ABYSS // COMPLETE`,col:`#6ee7b7`},{txt:``},{txt:`PILOT CALLSIGN: ${t}`,col:`#f4eee0`},{txt:`LABYRINTH SEED: #${W.runSeed}`,col:`#f4eee0`},{txt:`FLOORS CLEARED: 5 / 5 (GEOMETRY TO LIVING CORE)`,col:`#f4eee0`},{txt:`BREACH WARDEN ARCHON MALAKOR: BANISHED`,col:`#fb923c`},{txt:`DIMENSIONAL CASCADE: HELL PORTAL SEALED`,col:`#6ee7b7`},{txt:`HOSTILES DESTROYED: ${W.dronesDestroyed}  •  SCORE: ${(W.score+18e3).toLocaleString()}`,col:`#fde68a`},{txt:``},{txt:`// 100% PROCEDURAL THREE.JS & GLSL ENGINE //`,col:`#a7f3d0`},{txt:`ZERO PREBAKED TEXTURES • ZERO SPRITES`,col:`#bdb5a4`},{txt:`S-4 TRANSPARENT ARCHED COCKPIT`,col:`#bdb5a4`},{txt:`PROCEDURAL 6-DOF 3D TREE-MAZE GENERATOR`,col:`#bdb5a4`},{txt:`GOTHIC CATACOMBS & PORTAL TO THE ABYSS`,col:`#bdb5a4`},{txt:`GRAVITON SPECTROMETER CONTAINMENT FINALE`,col:`#bdb5a4`},{txt:``},{txt:`NEW AIRCRAFT UNLOCKED: S-4 "LENTICULAR"`,col:`#6ee7b7`},{txt:`[ PRESS SPACE, A, OR CLICK TO RETURN TO HANGAR ]`,col:`#fde68a`}],i=r*.88-W.creditsScroll*44;m.textAlign=`center`,e.forEach((e,t)=>{let a=i+t*34;a<64||a>r-32||(m.font=e.big?`900 ${Math.max(24,Math.floor(n*.032))}px ui-monospace, Menlo, monospace`:`700 ${Math.max(12,Math.floor(n*.0125))}px ui-monospace, Menlo, monospace`,m.fillStyle=e.col||`#f0e9d8`,m.fillText(e.txt,j,a))}),m.restore()}}function Ot(e){W.time+=e,W.transitionFlash=Math.max(0,W.transitionFlash-e*1.15),W.hitFlash=Math.max(0,W.hitFlash-e*2.5),W.screenShake=Math.max(0,W.screenShake-e*3),W.recoil=Math.max(0,W.recoil-e*6.5),W.recoilL=Math.max(0,W.recoilL-e*5.2),W.recoilR=Math.max(0,W.recoilR-e*5.2),W.arcActiveT=Math.max(0,W.arcActiveT-e),W.archShimmer=Math.max(0,W.archShimmer-e*1.6),W.fireCooldown=Math.max(0,W.fireCooldown-e),W.orbCooldown=Math.max(0,W.orbCooldown-e),W.statusTimer=Math.max(0,W.statusTimer-e),W.flareAge+=e;for(let t=W.wallArcs.length-1;t>=0;t--)W.wallArcs[t].age+=e,W.wallArcs[t].age>=W.wallArcs[t].life&&W.wallArcs.splice(t,1);let t=gl(typeof navigator<`u`&&navigator.getGamepads?navigator.getGamepads():null,{invertY:W.invertY,sensitivity:W.sensitivity}),n=e=>!(!t[e]||W.prevPadBtns[e]);if((t.connected!==W.gamepadConnected||t.id!==W.gamepadId)&&(W.gamepadConnected=t.connected,W.gamepadId=t.id,t.connected&&rt(`GAMEPAD LINKED: ${t.id}`,2.2),vt()),t.connected&&(n(`toggleOptions`)&&lt(!W.optionsOpen),n(`toggleInvertY`)&&ct(),n(`toggleAutoLevel`)&&(W.autoLevel=!W.autoLevel,nt(),rt(W.autoLevel?`FLIGHT: AUTO-LEVEL ON`:`FLIGHT: 6-DOF ZERO-G`,1.8),vt()),n(`cycleMedium`)&&(W.renderMode===0?pt(1):(W.medium=(W.medium+1)%5,nt(),vt())),n(`confirm`))){if(W.phase===`boarding`){W.prevPadBtns.confirm=!0,_t(`mine`);return}if(W.phase===`cutscene`||W.phase===`credits`){W.prevPadBtns.confirm=!0,Ct();return}}let r=()=>{W.prevPadBtns.confirm=t.confirm,W.prevPadBtns.fireOrb=t.fireOrb,W.prevPadBtns.flare=t.flare,W.prevPadBtns.cycleMedium=t.cycleMedium,W.prevPadBtns.toggleAutoLevel=t.toggleAutoLevel,W.prevPadBtns.toggleInvertY=t.toggleInvertY,W.prevPadBtns.toggleOptions=t.toggleOptions};if(W.phase===`boarding`){r(),W.boardingTime+=e,W.hellBlend=0;let t=W.boardingTime;if(W.shutterOpen=Math.max(0,Math.min(1,(t-.4)/3)),W.s4Hover=Math.sin(t*2.4)*.25+Math.max(0,(t-7.6)*.2),t<3.4){let e=t/3.4;W.pos=[Math.sin(t*.7)*.35,2.35,14-e*11.5],W.basis=Hc([-.08*(1-e),.04,-1],[0,1,0])}else if(t<7.6){let e=(t-3.4)/4.2;W.pos=[Math.sin(e*Math.PI)*1.5,2.2+Math.sin(t*7.4)*.07,2.5-e*20.5],W.basis=Hc($.norm($.sub([0,3.6,-28],W.pos)),[0,1,0])}else if(t<11.2){let e=(t-7.6)/3.6;W.canopySeal=Math.min(1,e*1.6),W.pos=[0,2.2+e*2.1,-18-e*8.5],W.basis=Hc([0,-.05-e*.22,-1],[0,1,0]),H.updateAmbient({baseHz:38+e*34,harmRatio:1.5,level:.14})}else{_t(`mine`);return}vt();return}let i=W.keys;if(W.phase===`mine`&&W.maze){W.flux=Math.min(Vc.maxFlux,W.flux+e*Vc.fluxRegen),W.archClear=Math.min(1,W.archClear+e*.55),y.update(e,W.time,{recoilL:W.recoilL,recoilR:W.recoilR,recoil:W.recoil,onMorphLock:()=>H.playMorphLock()});let a=W.invertY?-1:1,o=(+!!i.ArrowUp-!!i.ArrowDown)*a,s=+!!i.ArrowLeft-!!i.ArrowRight,c=+!!i.KeyQ-!!i.KeyE;if(W.lookMode===`tethered`&&!W.pointerLocked&&W.mouseActive&&!W.optionsOpen&&W.cameraMode!==_l.ORBIT){let e=fl(W.mouseX,W.mouseY,{invertY:W.invertY,sensitivity:W.sensitivity});s+=e.yawRate,o+=e.pitchRate}if(t.connected&&(s+=t.yaw,o+=t.pitch,c+=t.roll),W.angVel[0]+=(o*Vc.pitchRate-W.angVel[0])*Math.min(1,e*8.5),W.angVel[1]+=(s*Vc.yawRate-W.angVel[1])*Math.min(1,e*8.5),W.angVel[2]+=(c*Vc.rollRate-W.angVel[2])*Math.min(1,e*7.5),W.basis=Uc(W.basis,W.angVel[0]*e,W.angVel[1]*e,W.angVel[2]*e),W.autoLevel){let t=$.dot([0,1,0],W.basis.right);W.basis=Uc(W.basis,0,0,-t*e*2.4)}let l=Math.max(-1,Math.min(1,+!!i.KeyW-!!i.KeyS+(t.connected?t.thrust:0))),u=Math.max(-1,Math.min(1,+!!i.KeyD-!!i.KeyA+(t.connected?t.strafe:0))),d=Math.max(-1,Math.min(1,(i.Space||i.KeyR?1:0)-(i.ShiftLeft||i.ShiftRight||i.ControlLeft?1:0)+(t.connected?t.vert:0))),f=$.add($.add($.scale(W.basis.fwd,l),$.scale(W.basis.right,u)),$.scale(W.basis.up,d));W.vel=$.scale($.add(W.vel,$.scale(f,Vc.accel*e)),Math.exp(-e*Vc.damping));let p=[...W.pos],m=W.currentFloor===1&&T&&T.carvedRig&&T.carvedRig.sdfField?(e,t)=>-T.carvedRig.sdfField.evalFullSDF(t[0],t[1],t[2]):Qc,h=bd(W.maze,W.pos,W.vel,e,Vc.shipRadius,W.anomalyState,m);W.pos=h.pos,W.vel=h.vel,h.hitWall&&h.impactSpeed>5&&(W.screenShake=Math.min(1,h.impactSpeed*.06),W.archShimmer=Math.min(1,W.archShimmer+.45),b.triggerShieldHit([0,.15,-1],Math.min(1.1,h.impactSpeed*.08)),H.playHullThud(h.impactSpeed*.08));let g=Td({maze:W.maze,anomalyState:W.anomalyState,prevPos:p,pos:W.pos,basis:W.basis,bolts:W.bolts,sealAlive:W.sealAlive,bossPhase:W.boss?W.boss.phase:1,bossAlive:!!(W.boss&&W.boss.alive),dt:e}),_=[...W.pos];if(W.pos=g.pos,g.seamCrossed){let e=W.pos[0]-_[0],t=W.pos[1]-_[1],n=W.pos[2]-_[2];W.maze.anomaly&&W.maze.anomaly.type===`monolith_portal`&&Math.hypot(e,t,n)>25?jl(W.camState,e,t,n):W.maze.anomaly&&W.maze.anomaly.type===`klein_corridor`&&Math.abs(n)>12&&Ml(W.camState,_,W.pos,n,!0),H.pulseRealityShift(g.intensity),W.archShimmer=Math.max(W.archShimmer,.55*g.intensity),W.anomalyState&&W.anomalyState.hintText&&rt(W.anomalyState.hintText,3.2)}let v=$.len(W.vel);W.lastFlight={thrust:l,strafe:u,vert:d,yawRate:W.angVel[1],pitchRate:W.angVel[0],speed:v,boost:Math.max(0,Math.min(1,(v-14)/14)),damageHeat:Math.max(0,Math.min(1,(Vc.maxShield-W.shield)/Vc.maxShield))},b.update(e,W.time,W.lastFlight),b.syncToShip(W.pos,W.basis);let x=e=>vd(W.maze,e,W.anomalyState,m),S=W.orbitDrag.dYaw||W.orbitDrag.dPitch||W.orbitDrag.dZoom?{dYaw:W.orbitDrag.dYaw,dPitch:W.orbitDrag.dPitch,dZoom:W.orbitDrag.dZoom}:null;W.orbitDrag.dYaw=0,W.orbitDrag.dPitch=0,W.orbitDrag.dZoom=0,W.camFrame=Al({camState:W.camState,shipPos:W.pos,shipVel:W.vel,shipBasis:W.basis,prefs:$e(),dt:e,sdfFn:x,orbitDelta:S});let C=[];for(let e of W.drones)e.alive&&C.push({pos:e.pos,radius:e.r+1.2});W.boss&&W.boss.alive&&C.push({pos:W.boss.pos,radius:W.boss.r+1.8}),W.sealAlive&&W.maze.sealPos&&C.push({pos:W.maze.sealPos,radius:5.2});let w=Nl({shipPos:W.pos,shipBasis:W.basis,maxDist:95,sdfFn:x,targets:C});if(W.aimPoint=w.point,W.aimHitKind=w.hitKind,W.radarTrail){let e=W.radarTrail[W.radarTrail.length-1];(!e||$.len($.sub(W.pos,e))>=2.6)&&(W.radarTrail.push([...W.pos]),W.radarTrail.length>180&&W.radarTrail.shift())}(W.mouseDownLeft||t.connected&&t.firePrimary)&&bt(),t.connected&&n(`fireOrb`)&&xt(),t.connected&&n(`flare`)&&St(),r();for(let e of W.pickups)!e.collected&&$.len($.sub(W.pos,e.pos))<4.5&&(e.collected=!0,W.shield=Math.min(Vc.maxShield,W.shield+e.shieldRestore),W.orbs=Math.min(14,W.orbs+e.orbsGrant),W.score+=500,H.playPickup(),rt(`E-115 CACHE ABSORBED // +${e.shieldRestore} SHLD • +${e.orbsGrant} ORBS`,2.2));let E=W.maze.isBossFloor?16.5:8.5;if(W.portalUnlocked&&g.portalReady&&$.len($.sub(W.pos,W.maze.portalPos))<E){W.floorsCleared=Math.max(W.floorsCleared,W.currentFloor),W.currentFloor<5?ht(W.currentFloor+1):_t(`cascade`);return}if(W.boss&&W.boss.alive){let t=W.boss;t.hitT=Math.max(0,t.hitT-e*4),t.shockCrawl=Math.max(0,(t.shockCrawl||0)-e*1.15);let n=t.hp/t.maxHp;t.phase=n<=.32?3:n<=.66?2:1;let r=t.phase===3?1.05:t.phase===2?.72:.48;t.orbitAng+=e*r;let i=Math.sin(t.orbitAng)*18.5,a=1.5+Math.cos(t.orbitAng*1.4)*8.5,o=-68+Math.cos(t.orbitAng*.8)*14;if(t.pos[0]+=(i-t.pos[0])*Math.min(1,e*1.9),t.pos[1]+=(a-t.pos[1])*Math.min(1,e*1.9),t.pos[2]+=(o-t.pos[2])*Math.min(1,e*1.9),t.fireT-=e,t.fireT<=0){t.fireT=t.phase===3?1.15:t.phase===2?1.55:2;let e=$.norm($.sub(W.pos,t.pos));W.bolts.length>=26&&W.bolts.shift(),W.bolts.push({pos:$.add(t.pos,$.scale(e,6.2)),vel:$.scale(e,30),kind:`enemy`,hell:!0,r:.75,dmg:12,life:3.4,age:0})}if(t.phase>=2&&(t.novaT-=e,t.novaT<=0)){t.novaT=t.phase===3?3.2:4.6;let e=$.norm($.sub(W.pos,t.pos)),n=$.norm($.cross(e,[0,1,0]));for(let r of[-.28,0,.28]){let i=$.norm($.add(e,$.scale(n,r)));W.bolts.length>=26&&W.bolts.shift(),W.bolts.push({pos:$.add(t.pos,$.scale(i,6)),vel:$.scale(i,26),kind:`enemy`,hell:!0,r:.65,dmg:10,life:3.2,age:0})}H.playEnemyFire(!0)}}for(let t of W.drones){if(!t.alive)continue;t.hitT=Math.max(0,t.hitT-e*4),t.shockCrawl=Math.max(0,(t.shockCrawl||0)-e*1.15);let n=t.home[0]+Math.sin(W.time*.9+t.phase)*3,r=t.home[1]+Math.cos(W.time*1.2+t.phase)*1.8,i=t.home[2]+Math.cos(W.time*.7+t.phase)*2.6;t.pos[0]+=(n-t.pos[0])*Math.min(1,e*1.8),t.pos[1]+=(r-t.pos[1])*Math.min(1,e*1.8),t.pos[2]+=(i-t.pos[2])*Math.min(1,e*1.8);let a=$.sub(W.pos,t.pos),o=$.len(a);if(o<36&&o>5&&(t.fireT-=e,t.fireT<=0)){t.fireT=(t.type===2?2:2.5)+Math.random()*1.4;let e=$.norm(a);W.bolts.length>=26&&W.bolts.shift(),W.bolts.push({pos:$.add(t.pos,$.scale(e,t.r+.6)),vel:$.scale(e,25),kind:`enemy`,hell:t.type===2,r:.46,dmg:8,life:2.8,age:0})}}for(let t=W.bolts.length-1;t>=0;t--){let n=W.bolts[t];n.life-=e,n.age=(n.age||0)+e;let r=n.pos;if(n.pos=$.add(n.pos,$.scale(n.vel,e)),n.kind===`enemy`){if(Fd(W.pos,r,n.pos)<1.9+n.r*.5){W.shield=Math.max(10,W.shield-n.dmg),W.hitFlash=.85,W.screenShake=.65,W.archShimmer=.95;let e=$.sub(n.pos,W.pos),r=[$.dot(e,W.basis.right),$.dot(e,W.basis.up),-$.dot(e,W.basis.fwd)];b.triggerShieldHit(r,1.25),H.playHullThud(.85),W.bolts.splice(t,1);continue}}else{let e=n.kind===`lance`||n.kind===`laser`,i=n.kind===`orb`||n.kind===`missile`;if(W.sealAlive&&W.maze.sealPos&&Fd(W.maze.sealPos,r,n.pos)<5.2+n.r){i&&(H.playOrbImpact(),W.screenShake=.72),yt(null,`seal`,n.dmg,e),W.bolts.splice(t,1);continue}if(W.boss&&W.boss.alive&&Fd(W.boss.pos,r,n.pos)<W.boss.r+n.r+.8){i&&(H.playOrbImpact(),W.screenShake=.75),yt(W.boss,`boss`,n.dmg,e),W.bolts.splice(t,1);continue}let a=!1;for(let t of W.drones)if(t.alive&&Fd(t.pos,r,n.pos)<t.r+n.r+.75){a=!0,i&&(H.playOrbImpact(),W.screenShake=.72),yt(t,`drone`,n.dmg,e);break}if(a){W.bolts.splice(t,1);continue}}if(vd(W.maze,n.pos,W.anomalyState,Qc)<.25){if(n.kind===`prism`&&(n.bounces||0)>0){let e=dt(n.pos),t=$.dot(n.vel,e);t<0&&(n.vel=$.sub(n.vel,$.scale(e,2*t))),n.pos=$.add(r,$.scale(e,.35)),n.bounces--,H.playPrismBounce();continue}n.kind===`lance`||n.kind===`laser`?ft(n.pos):(n.kind===`orb`||n.kind===`missile`)&&(H.playOrbImpact(),W.screenShake=.55,ut(n.pos,10)),W.bolts.splice(t,1)}else n.life<=0&&W.bolts.splice(t,1)}if(T)for(let t of T.debrisPool)t.life>0&&(t.life-=e,t.mesh.position.x+=t.vel[0]*e,t.mesh.position.y+=t.vel[1]*e,t.mesh.position.z+=t.vel[2]*e,t.mesh.rotation.x+=e*4.2,t.mesh.rotation.y+=e*3.1,t.mesh.scale.setScalar(Math.max(.01,t.life)),t.life<=0&&(t.mesh.visible=!1));let D=42-W.hellBlend*11+$.len(W.vel)*1,O=1.5-W.hellBlend*.086;if(H.updateAmbient({baseHz:D,harmRatio:O,level:.13}),W.morph>.32){let e=W.time*.72,t=Math.floor(e),n=e-t,r=Math.min(1,(W.morph-.32)/.68);n>=.12&&W.lastBeatIdx!==t&&(W.lastBeatIdx=t,H.playHeartbeat(!1,r)),n>=.29&&W.lastBeatDub!==t&&(W.lastBeatDub=t,H.playHeartbeat(!0,r))}vt()}else if(W.phase===`cascade`){r();let n=Math.max(-1,Math.min(1,(i.KeyW||i.ArrowUp?1:0)-(i.KeyS||i.ArrowDown?1:0)+(t.connected?t.thrust:0))),a=Math.max(-1,Math.min(1,(i.KeyD||i.ArrowRight?1:0)-(i.KeyA||i.ArrowLeft?1:0)+(t.connected?t.strafe:0)));if(t.connected&&(Math.abs(t.yaw)>.001||Math.abs(t.pitch)>.001))W.walkYaw-=t.yaw*1.45*e,W.walkPitch=Math.max(-.72,Math.min(.82,W.walkPitch+t.pitch*1.25*e));else if(W.lookMode===`tethered`&&!W.pointerLocked&&!W.optionsOpen){let t=W.invertY?1:-1,n=W.mouseActive?W.mouseX*.72*W.sensitivity:0,r=W.mouseActive?Math.max(-.68,Math.min(.75,W.mouseY*t*.45*W.sensitivity+.04)):.04;W.walkYaw+=(n-W.walkYaw)*Math.min(1,e*4.5),W.walkPitch+=(r-W.walkPitch)*Math.min(1,e*4)}let o=Math.sin(W.walkYaw),s=Math.cos(W.walkYaw),c=o,l=-s,u=s,d=o,f=6.2,p=W.walkPos[0]+(c*n+u*a)*f*e,m=W.walkPos[2]+(l*n+d*a)*f*e,h=p,g=m+4,_=Math.hypot(h,g);if(_>18.8&&(p=h/_*18.8,m=-4+g/_*18.8),!W.cascadeTriggered){let e=Math.abs(p)<1.95,t=m>W.cartZ+.8&&m<W.cartZ+3.2;if(e&&t&&m<W.cartZ+2.55){let e=W.cartZ+2.55-m;W.cartZ=Math.max(-5.3,W.cartZ-e*.72),m=W.cartZ+2.55,Math.abs(W.cartZ-W.lastCartClickZ)>.75&&(W.lastCartClickZ=W.cartZ,H.playCartClick()),W.cartZ<=-5.15&&(W.cascadeTriggered=!0,W.cascadeTimer=0,W.transitionFlash=.65,W.screenShake=1,H.playCascade(!1),rt(`DIMENSIONAL CASCADE INITIATED // SEALING PORTAL TO HELL!`,5))}}else if(W.cascadeTimer+=e,W.screenShake=W.cascadeTimer<3.8?Math.min(1,.45+Math.sin(W.time*18)*.35):Math.max(0,1-(W.cascadeTimer-3.8)),W.portalScale=Math.max(.001,1-Math.min(1,W.cascadeTimer/3.8)**2.2),W.cascadeTimer>3.6&&W.cascadeTimer<4.1&&(W.transitionFlash=Math.min(1,(W.cascadeTimer-3.6)*2.2),H.playCascade(!0)),W.cascadeTimer>=5.2){_t(`cutscene`);return}let v=Math.hypot(p-W.walkPos[0],m-W.walkPos[2]);if(v>.003){W.walkBob+=e*7.8;let t=Math.sin(W.walkBob)>=0?1:-1;t!==W.lastStepSign&&t>0&&H.playFootstep(),W.lastStepSign=t}W.walkPos=[p,2.25+Math.sin(W.walkBob)*.08*(v>.003?1:.1),m],W.pos=[...W.walkPos];let y=Math.cos(W.walkPitch),b=Math.sin(W.walkPitch);W.basis=Hc([o*y,b,-s*y],[0,1,0]),vt()}else if(W.phase===`cutscene`){if(r(),W.cutsceneT+=e,W.cutsceneIdx===0){let e=Math.min(1,W.cutsceneT/5.5);W.pos=[Math.sin(e*1.4)*1.8,2.25,-52-e*26],W.basis=Hc([0,.24+e*.06,-.96],[0,1,0])}else if(W.cutsceneIdx===1){let e=Math.min(1,W.cutsceneT/5.5);W.shutterOpen=Math.max(0,.72*(1-e)),W.pos=[2.5-e*4,2.8,12.5+e*3.5],W.basis=Hc($.norm($.sub([-3.5,4,-10],W.pos)),[0,1,0])}else W.pos=[0,3,-76],W.basis=Hc([0,.26,-.96],[0,1,0]);W.cutsceneT>=6&&Ct(),vt()}else if(W.phase===`credits`){r(),W.creditsScroll+=e;let t=W.time*.14;W.pos=[Math.sin(t)*18,8+Math.sin(t*.6)*3,-82+Math.cos(t)*8],W.basis=Hc($.norm($.sub([0,25,-126],W.pos)),[0,1,0])}}let J=new tt,kt=new K,At=new K,jt=new K,Mt=new K;function Nt(){let e=et()&&!!(W.camFrame&&W.camFrame.isThirdPerson),t=e?W.camFrame.pos:W.pos,n=e?W.camFrame.right:W.basis.right,r=e?W.camFrame.up:W.basis.up,i=e?W.camFrame.fwd:W.basis.fwd;kt.set(n[0],n[1],n[2]),At.set(r[0],r[1],r[2]),jt.set(-i[0],-i[1],-i[2]),J.makeBasis(kt,At,jt),g.quaternion.setFromRotationMatrix(J),g.position.set(t[0],t[1],t[2]),g.updateMatrixWorld();let a=W.flareAge<12?Math.max(0,1-W.flareAge/12):0,o=W.phase===`mine`&&W.anomalyState?W.anomalyState.horizonBend:0;for(let e of v.animatedMaterials)e.uniforms.uTime.value=W.time;for(let e of v.surfaceMaterials)e.uniforms.uShipLightPos.value.copy(g.position),e.uniforms.uFlarePos.value.set(W.flarePos[0],W.flarePos[1],W.flarePos[2]),e.uniforms.uFlareInt.value=a,e.uniforms.uHorizonBend&&(e.uniforms.uHorizonBend.value=o);let s;if(W.phase===`boarding`||W.phase===`cutscene`&&W.cutsceneIdx===1)s=S.scene,S.shutter.position.y=7.5+W.shutterOpen*12,S.s4.group.position.y=3.55+W.s4Hover,S.s4.saucer?(S.s4.saucer.update(.016,W.time,{thrust:0,strafe:0,vert:.28,speed:0,boost:.18}),S.s4.group.rotation.y=W.time*.22):S.s4.ampGroup.rotation.y=W.time*.85;else if(W.phase===`mine`&&T){s=T.scene,v.hellPortal.uniforms.uStabilized.value=+!!W.portalUnlocked,T.shipLight.position.set(W.pos[0],W.pos[1],W.pos[2]);let e=W.time*.72%1,t=Math.exp(-(((e-.14)*14)**2))+.68*Math.exp(-(((e-.31)*16)**2)),n=(W.camFrame&&Number.isFinite(W.camFrame.fov)?W.camFrame.fov:W.camFov||74)+(W.shaderFx.trip>.05?t*2.6*W.shaderFx.trip:0);Math.abs(g.fov-n)>.04&&(g.fov=n,g.updateProjectionMatrix());for(let e of T.turbines)e.rotation.y=W.time*1.15;for(let e of T.braziers)e.mesh.rotation.z=Math.sin(W.time*1.1+e.phase)*.05,e.mesh.rotation.x=Math.cos(W.time*.85+e.phase)*.04;if(T.wallEyeMeshes)for(let e of T.wallEyeMeshes){e.group.lookAt(g.position);let n=e.baseScale*(1+t*.12*W.shaderFx.peristalsis+Math.sin(W.time*2.1+e.phase)*.04);e.group.scale.setScalar(n)}if(T.tendrilMeshes)for(let e of T.tendrilMeshes)e.mesh.position.x=e.baseX+Math.sin(W.time*1.6+e.phase)*.28;T.sealGroup&&(T.sealGroup.visible=W.sealAlive,W.sealAlive&&(T.sealCore.rotation.set(W.time*.9,W.time*1.3,0),T.sealRing1.rotation.set(.7,W.time*.8,0),T.sealRing2.rotation.set(-W.time*.65,.5,0))),T.portalGroup.rotation.z=W.time*.22,T.portalInnerRing.material=W.portalUnlocked?v.beacon:v.hellEmber;let r=W.maze?W.maze.anomaly:null,i=W.anomalyState,o=T.anomalyRig;if(r&&i&&o){if(r.type===`five_corner`){if(o.drillBit&&(o.drillBit.rotation.y=W.time*4.5),o.bulkheadGroup){let e=(o.bulkheadBaseY||0)+(i.unlockedBay5?12.5:0);o.bulkheadGroup.position.y+=(e-o.bulkheadGroup.position.y)*.14,o.bulkheadGroup.visible=!i.unlockedBay5||Math.abs(e-o.bulkheadGroup.position.y)>.25}o.guideCableMat&&(o.guideCableMat.opacity=i.hintActive?.58+.36*Math.sin(W.time*6):.16)}else if(r.type===`monolith_portal`)o.guideCableMat&&(o.guideCableMat.opacity=i.hintActive?.58+.36*Math.sin(W.time*6):.16);else if(r.type===`klein_corridor`&&(o.corridorGroup&&(o.corridorGroup.rotation.z=i.parity*Math.PI),T.portalGroup.visible=!!i.portalRevealed,o.guideCableMat)){let e=i.hintActive||i.parity===1&&!i.portalRevealed;o.guideCableMat.opacity=e?.55+.38*Math.sin(W.time*6.5):.18}}else T.portalGroup.visible=!0;for(let e=0;e<T.pickupMeshes.length;e++){let t=W.pickups[e],n=T.pickupMeshes[e];n.visible=!(!t||t.collected),n.visible&&(n.rotation.y=W.time*1.6+e,n.position.y=t.pos[1]+Math.sin(W.time*2.5+e)*.45)}if(T.bossRig&&W.boss&&(T.bossRig.group.visible=W.boss.alive,W.boss.alive)){T.bossRig.group.position.set(W.boss.pos[0],W.boss.pos[1],W.boss.pos[2]),T.bossRig.group.lookAt(g.position);let e=W.boss.phase===3?2.4:W.boss.phase===2?1.4:.75;T.bossRig.ringA.rotation.z=W.time*e,T.bossRig.ringB.rotation.set(W.time*e*.7,W.time*.9,0),T.bossRig.wingGroup.rotation.z=Math.sin(W.time*2.4)*.22}T.flareLight.intensity=a*3,T.flareLight.position.set(W.flarePos[0],W.flarePos[1],W.flarePos[2]),T.flareMesh.visible=a>.02,T.flareMesh.position.copy(T.flareLight.position);for(let e=0;e<T.droneMeshes.length;e++){let t=W.drones[e],n=T.droneMeshes[e];n.visible=!!(t&&t.alive),n.visible&&(n.position.set(t.pos[0],t.pos[1],t.pos[2]),n.lookAt(g.position),n.scale.setScalar(t.type===2?1.18:t.type===1?1.1:.96))}y.syncToCamera(W.pos,W.basis);let c=[];for(let e=0;e<T.boltMeshes.length;e++){let t=W.bolts[e],n=T.boltMeshes[e];if(n.visible=!!t,t){let e=n.userData;n.position.set(t.pos[0],t.pos[1],t.pos[2]);let r=t.kind===`lance`||t.kind===`laser`,i=t.kind===`prism`,a=t.kind===`orb`||t.kind===`missile`,o=t.kind===`enemy`;e&&(e.lanceMesh.visible=r,e.prismMesh.visible=i,e.orbGroup.visible=a,e.enemyMesh.visible=o,r?(n.lookAt(t.pos[0]+t.vel[0],t.pos[1]+t.vel[1],t.pos[2]+t.vel[2]),n.scale.setScalar(1),c.push(t)):i?(n.lookAt(t.pos[0]+t.vel[0],t.pos[1]+t.vel[1],t.pos[2]+t.vel[2]),e.prismMesh.rotation.z=W.time*12+(t.seed||0),n.scale.setScalar(1)):a?(n.rotation.set(0,0,0),n.scale.setScalar(1.05),e.ringA.rotation.set(1.15+W.time*3.8,.25+W.time*4.5,0),e.ringB.rotation.set(-.95-W.time*4.2,.65-W.time*3.1,0)):(n.rotation.set(W.time*5,W.time*3.8,0),n.scale.setScalar(t.r/.42)))}}x.beginFrame();let l=11.5;for(let e=0;e<c.length;e++){let t=c[e],n=y.getMuzzleWorld(t.side||1,W.pos,W.basis,`lance`),r=$.len($.sub(t.pos,n));if(r<8.5&&r>.4){let e=1-r/8.5;x.addPlasmaTendril(n,t.pos,.24*e+.08,(t.seed||1)+3.1,W.time,6),x.addCrispLightning(n,t.pos,.22*e+.06,(t.seed||1)+7.4,W.time,6,!0)}for(let n=e+1;n<c.length;n++){let r=c[n],i=$.len($.sub(t.pos,r.pos));if(i<l){let a=.28+.34*(1-i/l);x.addPlasmaTendril(t.pos,r.pos,a*1.15,(t.seed||e)+n*4.3,W.time,8),x.addCrispLightning(t.pos,r.pos,a,(t.seed||e)*1.7+n*9.1,W.time,7,!0)}}for(let e of W.drones)e.alive&&$.len($.sub(t.pos,e.pos))<9.5&&(x.addPlasmaTendril(t.pos,e.pos,.42,(t.seed||1)+e.phase,W.time,7),x.addCrispLightning(t.pos,e.pos,.36,(t.seed||1)*2.1+e.phase,W.time,6,!0));W.boss&&W.boss.alive&&$.len($.sub(t.pos,W.boss.pos))<13.5&&(x.addPlasmaTendril(t.pos,W.boss.pos,.58,(t.seed||1)+19.2,W.time,8),x.addCrispLightning(t.pos,W.boss.pos,.48,(t.seed||1)+31.7,W.time,7,!0))}for(let e of W.drones)e.alive&&(e.shockCrawl||0)>.04&&x.addEnemySkinCrawl(e.pos,e.r*1.15,e.shockCrawl,e.phase*13.7,W.time);W.boss&&W.boss.alive&&(W.boss.shockCrawl||0)>.04&&x.addEnemySkinCrawl(W.boss.pos,W.boss.r*.92,W.boss.shockCrawl*1.35,77.3,W.time);for(let e of W.wallArcs)x.addWallFizzle(e,W.time);if(W.arcActiveT>0&&W.arcTargetPos){let e=y.getMuzzleWorld(0,W.pos,W.basis,`arc`);x.addPlasmaTendril(e,W.arcTargetPos,.62,11.4,W.time,10),x.addPlasmaTendril(e,W.arcTargetPos,.5,27.9,W.time,10),x.addCrispLightning(e,W.arcTargetPos,.55,41.2,W.time,9,!0),x.addCrispLightning(e,W.arcTargetPos,.35,63.8,W.time,8,!0)}x.commitFrame()}else if(W.phase===`cascade`){s=C.scene,v.hellPortal.uniforms.uStabilized.value=W.cascadeTriggered?Math.min(1,W.cascadeTimer/2.2):0;let e=W.cascadeTriggered?6.5:1.1;C.rotorGroup.rotation.y=W.time*e,C.cartGroup.position.z=W.cartZ,C.sampleCrystal.rotation.y=W.time*2.2,C.sampleCrystal.position.y=1.92+Math.sin(W.time*3.5)*.14;let t=W.cascadeTriggered?1.6+Math.sin(W.time*28)*.65:.95+Math.sin(W.time*5)*.12;C.beamMesh.scale.set(t,1,t),C.hellGateGroup.rotation.z=W.time*(W.cascadeTriggered?2.4:.25),C.hellGateGroup.scale.setScalar(W.portalScale);for(let e=0;e<C.arcPool.length;e++){let t=C.arcPool[e];if(t.visible=W.cascadeTriggered&&W.cascadeTimer<4,t.visible){let n=e/C.arcPool.length*Math.PI*2+W.time*3.5;t.position.set(Math.cos(n)*4.5,4+e%4*3.2,-10-e%3*3.5),t.rotation.set(Math.sin(W.time*14+e)*1.2,n,Math.cos(W.time*11+e)*1.4)}}}else s=w.scene,w.shipModel.position.y=Math.sin(W.time*.48)*1.15,w.shipModel.rotation.y=.42+Math.sin(W.time*.16)*.07,w.shipModel.rotation.z=Math.PI+Math.sin(W.time*.28)*.035,w.haloRing.rotation.z=W.time*.14;let c=!!(W.phase===`mine`&&T&&T.carvedRig);if(c&&T.carvedRig.updateFrame(t,i,W.time,W.flarePos,a,o),W.phase===`mine`&&T&&W.maze&&W.maze.anomaly&&W.maze.anomaly.type===`monolith_portal`&&k&&T.anomalyRig&&T.anomalyRig.portalMat){let e=W.maze.anomaly,n=W.anomalyState,r=T.anomalyRig,a=n.inVault?e.returnDoorPos:e.doorPos,o=n.inVault?-1:1,c=(t[2]-a[2])*o>-1;if(g.updateMatrixWorld(),I.multiplyMatrices(g.projectionMatrix,g.matrixWorldInverse),ee.setFromProjectionMatrix(I),L.center.set(a[0],a[1],a[2]),L.radius=Math.hypot(e.doorHalf[0],e.doorHalf[1])+2.5,c&&ee.intersectsSphere(L)){let o=e.portalOffset||[5e3,0,0],c=e.returnDoorPos[2]-e.doorPos[2],l=n.inVault?-o[0]:o[0],u=n.inVault?-o[1]:o[1],d=n.inVault?-(o[2]+c):o[2]+c;F.quaternion.copy(g.quaternion),F.fov=g.fov,F.aspect=g.aspect,F.far=g.far,F.position.set(g.position.x+l,g.position.y+u,g.position.z+d);let f=e.doorHalf[0],p=e.doorHalf[1],m=999;for(let e of[-1,1])for(let n of[-1,1]){let r=(a[0]+e*f-t[0])*i[0]+(a[1]+n*p-t[1])*i[1]+(a[2]-t[2])*i[2];r<m&&(m=r)}F.near=Math.max(.25,Math.min(28,m-.35)),F.updateProjectionMatrix();let _=!r.outerDoorGrp||r.outerDoorGrp.visible,S=!r.innerDoorGrp||r.innerDoorGrp.visible,C=y.root.visible,w=b.root.visible,E=!r.vaultPlusZWall||r.vaultPlusZWall.visible;r.outerDoorGrp&&(r.outerDoorGrp.visible=!1),r.innerDoorGrp&&(r.innerDoorGrp.visible=!1),!n.inVault&&r.vaultPlusZWall&&(r.vaultPlusZWall.visible=!1),y.root.visible=!1,b.root.visible=!1,x.group.visible=!1;for(let e of v.surfaceMaterials)e.uniforms.uShipLightPos.value.copy(F.position);T.shipLight.position.copy(F.position),s.overrideMaterial=null,h.setRenderTarget(k),h.render(s,F),r.outerDoorGrp&&(r.outerDoorGrp.visible=_),r.innerDoorGrp&&(r.innerDoorGrp.visible=S),r.vaultPlusZWall&&(r.vaultPlusZWall.visible=E),y.root.visible=C,b.root.visible=w;for(let e of v.surfaceMaterials)e.uniforms.uShipLightPos.value.copy(g.position);T.shipLight.position.set(W.pos[0],W.pos[1],W.pos[2]),r.portalMat.uniforms.uPortalTex.value=k.texture,r.portalMat.uniforms.uRes.value.set(te,ne)}}x.group.visible=!0,s.overrideMaterial=null,h.setRenderTarget(D),h.render(s,g),x.group.visible=!1,s.overrideMaterial=_,h.setRenderTarget(O),h.render(s,g),s.overrideMaterial=null,x.group.visible=!0;let l=!!(c&&W.renderMode===0&&T.carvedRig.hasCheyenneFloors&&A);if(c&&W.renderMode===0&&j&&M&&N&&P){l&&(ie.uProj.value.copy(g.projectionMatrix),ie.uInvProj.value.copy(g.projectionMatrixInverse),h.setRenderTarget(A),h.render(ae,B)),oe.uTex.value=D.texture,h.setRenderTarget(j),h.render(se,B);let e=Math.max(2,te>>1),t=Math.max(2,ne>>1),n=Math.max(2,te>>2),r=Math.max(2,ne>>2);ce.uTex.value=j.texture,ce.uDir.value.set(1/e,0),h.setRenderTarget(M),h.render(le,B),ce.uTex.value=M.texture,ce.uDir.value.set(0,1/t),h.setRenderTarget(j),h.render(le,B),ce.uTex.value=j.texture,ce.uDir.value.set(1/n,0),h.setRenderTarget(P),h.render(le,B),ce.uTex.value=P.texture,ce.uDir.value.set(0,1/r),h.setRenderTarget(N),h.render(le,B)}let u=W.phase===`mine`&&W.anomalyState?W.anomalyState.seamFlash:0;R.uTime.value=W.time,R.uRenderMode.value=W.renderMode,R.uMedium.value=W.medium,R.uHellBlend.value=W.hellBlend,R.uMorph.value=W.morph,R.uTopo.value=W.shaderFx.topo,R.uChroma.value=W.shaderFx.chroma,R.uTrip.value=W.shaderFx.trip,R.uBloom.value=W.shaderFx.bloom,R.uBoilHz.value=12+u*22,R.uTransition.value=W.transitionFlash,R.uHitFlash.value=W.hitFlash,R.uSeamFlash.value=u,R.uCarvedHdr.value=+!!c,R.uSsrOn.value=+!!l,h.setRenderTarget(null),h.render(V,B),Dt()}let Pt=0,Y=performance.now();function Ft(e){if(W.destroyed)return;let t=Math.min(.05,Math.max(.001,(e-Y)/1e3));Y=e,W.paused||(Ot(t),Nt()),Pt=requestAnimationFrame(Ft)}let Lt=e=>{if(!W.destroyed){if(U(),W.keys[e.code]=!0,e.code===`KeyI`&&!e.repeat)ct();else if(e.code===`KeyO`&&!e.repeat)lt(!W.optionsOpen);else if(e.code===`KeyV`&&!e.repeat)pt(+(W.renderMode===0));else if(e.code===`KeyC`&&!e.repeat&&W.phase===`mine`)ot(cl(W.cameraMode));else if(e.code===`Escape`&&W.optionsOpen)lt(!1);else{if(!e.repeat&&W.phase===`mine`){if(e.code===`Digit1`){mt(`lance`);return}if(e.code===`Digit2`){mt(`arc`);return}if(e.code===`Digit3`){mt(`prism`);return}if(e.code===`Digit4`){mt(`orb`);return}}if(e.code===`Space`){if(e.preventDefault(),W.phase===`boarding`){_t(`mine`);return}if(W.phase===`cutscene`||W.phase===`credits`){Ct();return}}if(e.code===`Enter`){if(W.phase===`boarding`){_t(`mine`);return}if(W.phase===`cutscene`||W.phase===`credits`){Ct();return}}e.code===`KeyX`&&xt(),e.code===`KeyF`&&St()}}},Rt=e=>{W.keys[e.code]=!1},zt=e=>{W.destroyed||W.phase!==`mine`||W.optionsOpen||(W.cameraMode===_l.ORBIT?W.orbitDrag.dZoom+=Math.sign(e.deltaY)*.65:mt(su[(su.indexOf(W.weapon)+(e.deltaY>0?1:-1)+su.length)%su.length]))},Bt=()=>{W.pointerLocked=document.pointerLockElement===f,W.pointerLocked&&(W.lookMode=`locked`),vt()},Vt=e=>{if(!W.destroyed){if(W.phase===`mine`&&W.cameraMode===_l.ORBIT&&W.orbitDrag.active){let t=e.clientX-W.orbitDrag.lastX,n=e.clientY-W.orbitDrag.lastY;W.orbitDrag.lastX=e.clientX,W.orbitDrag.lastY=e.clientY,W.orbitDrag.dYaw-=t*.008,W.orbitDrag.dPitch+=n*.006}else if(W.pointerLocked){let t=pl(e.movementX,e.movementY,{invertY:W.invertY,sensitivity:W.sensitivity,baseScale:W.phase===`cascade`?.0022:.0024});W.phase===`mine`?W.basis=Uc(W.basis,t.dPitch,t.dYaw,0):W.phase===`cascade`&&(W.walkYaw+=t.walkYawDelta,W.walkPitch=Math.max(-.72,Math.min(.82,W.walkPitch+t.walkPitchDelta)))}else W.lookMode===`tethered`&&(W.mouseActive=!0,W.mouseX=e.clientX/window.innerWidth*2-1,W.mouseY=e.clientY/window.innerHeight*2-1)}},Ht=e=>{W.destroyed||e.target!==f||(U(),W.optionsOpen?lt(!1):W.phase===`cutscene`||W.phase===`credits`?Ct():W.phase===`mine`&&W.cameraMode===_l.ORBIT&&e.button===0?(W.orbitDrag.active=!0,W.orbitDrag.lastX=e.clientX,W.orbitDrag.lastY=e.clientY):W.lookMode===`locked`&&!W.pointerLocked?f.requestPointerLock?.():e.button===2?xt():(W.mouseDownLeft=!0,bt()))},Ut=()=>{W.mouseDownLeft=!1,W.orbitDrag.active=!1},Wt=e=>e.preventDefault();window.addEventListener(`resize`,ue),window.addEventListener(`keydown`,Lt),window.addEventListener(`keyup`,Rt),window.addEventListener(`mouseup`,Ut),window.addEventListener(`wheel`,zt,{passive:!0}),document.addEventListener(`pointerlockchange`,Bt),f.addEventListener(`mousemove`,Vt),f.addEventListener(`mousedown`,Ht),f.addEventListener(`contextmenu`,Wt),pe.onclick=()=>{U(),W.phase===`boarding`?_t(`mine`):Ct()},me&&(me.onclick=()=>{U(),ot(cl(W.cameraMode))}),ge&&(ge.onclick=()=>{U(),ot(_l.FIRST_PERSON)}),_e&&(_e.onclick=()=>{U(),ot(_l.CHASE)}),ve&&(ve.onclick=()=>{U(),ot(_l.WIDE)}),ye&&(ye.onclick=()=>{U(),ot(_l.ORBIT)}),be&&be.addEventListener(`input`,e=>{W.chaseDist=il(e.target.value),nt(),vt()}),Se&&Se.addEventListener(`input`,e=>{W.chaseHeight=al(e.target.value),nt(),vt()}),we&&we.addEventListener(`input`,e=>{W.camStiffness=ol(e.target.value),nt(),vt()}),Ee&&Ee.addEventListener(`input`,e=>{W.camFov=sl(e.target.value),g.fov=W.camFov,g.updateProjectionMatrix(),nt(),vt()}),Oe&&(Oe.onclick=()=>{W.camRollLock=!W.camRollLock,nt(),vt()}),ke&&(ke.onclick=()=>{W.speedFovKick=!W.speedFovKick,nt(),vt()}),he&&(he.onclick=()=>{U(),pt(+(W.renderMode===0))}),Ae&&(Ae.onclick=()=>{U(),pt(0)}),je&&(je.onclick=()=>{U(),pt(1)}),Me.onclick=()=>{W.renderMode===0?pt(1):(W.medium=(W.medium+1)%5,nt(),vt())},Ne.onclick=()=>{W.autoLevel=!W.autoLevel,nt(),vt()},Pe.onclick=()=>{U(),W.lookMode===`tethered`?st(`locked`,!0):st(`tethered`,!1)},q&&(q.onclick=()=>{U(),ct()}),Fe&&(Fe.onclick=()=>{U(),lt(!W.optionsOpen)}),Le&&(Le.onclick=()=>lt(!1)),Re&&(Re.onclick=()=>st(`tethered`,!1)),ze&&(ze.onclick=()=>st(`locked`,!1)),Be&&(Be.onclick=()=>ct()),Ue&&(Ue.onclick=()=>{W.autoLevel=!W.autoLevel,nt(),vt()}),Ve&&Ve.addEventListener(`input`,e=>{W.sensitivity=rl(e.target.value),nt(),vt()}),Ye.onclick=()=>{Gt(),s()};function Gt(){W.destroyed||(W.destroyed=!0,cancelAnimationFrame(Pt),document.pointerLockElement===f&&document.exitPointerLock?.(),window.removeEventListener(`resize`,ue),window.removeEventListener(`keydown`,Lt),window.removeEventListener(`keyup`,Rt),window.removeEventListener(`mouseup`,Ut),window.removeEventListener(`wheel`,zt),document.removeEventListener(`pointerlockchange`,Bt),f.removeEventListener(`mousemove`,Vt),f.removeEventListener(`mousedown`,Ht),f.removeEventListener(`contextmenu`,Wt),H.close(),b.dispose(),S?.s4?.saucer?.dispose(),T?.carvedRig?.dispose(),D?.dispose(),O?.dispose(),k?.dispose(),A?.dispose(),j?.dispose(),M?.dispose(),N?.dispose(),P?.dispose(),h.dispose(),d.remove())}return _t(n),Pt=requestAnimationFrame(Ft),{unmount:Gt,selectWeapon:mt,setRenderMode:pt,setCameraMode:ot,setOptionsOpen:lt,fireActiveWeapon:bt,setSaucerStyle:e=>b.setStyle(e),triggerShieldHit:(e,t)=>b.triggerShieldHit(e,t),getCameraState:()=>({mode:W.cameraMode,camState:W.camState,camFrame:W.camFrame,aimPoint:W.aimPoint,aimHitKind:W.aimHitKind}),jumpPhase(e){_t(e),Nt()},jumpToFloor(e=1){W.phase=`mine`,pe.style.display=`none`,Je&&(Je.style.display=`flex`),ht(e),W.archClear=1,W.archShimmer=0,W.transitionFlash=0,Nt()},teleport(e,t=null,n=[0,1,0]){Array.isArray(e)&&e.length===3&&(W.pos=[e[0],e[1],e[2]],W.vel=[0,0,0]),Array.isArray(t)&&t.length===3&&(W.basis=Hc(t,n)),W.camState.initialized=!1,b.syncToShip(W.pos,W.basis),W.phase===`mine`&&T&&(W.camFrame=Al({camState:W.camState,shipPos:W.pos,shipVel:W.vel,shipBasis:W.basis,prefs:$e(),dt:.016,sdfFn:at()})),Nt()},getAnomalyState:()=>W.anomalyState,jumpToCascade(e=!1){_t(`cascade`),W.transitionFlash=0,e&&(W.cartZ=-5.2,W.walkPos=[0,2.25,-2],W.pos=[...W.walkPos],W.cascadeTriggered=!0,W.cascadeTimer=1.6,W.portalScale=.72),vt(),Nt()},jumpToCutscene(e=0){_t(`cutscene`),W.cutsceneIdx=e,W.cutsceneT=2,W.transitionFlash=0,Ot(.016),Nt()},jumpToCredits(){_t(`credits`),W.creditsScroll=4.2,W.transitionFlash=0,Ot(.016),Nt()},stepSim:Ot,renderOnce:Nt,getState:()=>W}}export{Id as mountArea51Descent};