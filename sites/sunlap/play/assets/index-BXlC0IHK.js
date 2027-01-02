(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))t(e);new MutationObserver(e=>{for(let n of e)if(n.type===`childList`)for(let e of n.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&t(e)}).observe(document,{childList:!0,subtree:!0});function t(e){var t;if(e.ep)return;e.ep=!0;let n=(t={},e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t);fetch(e.href,n).catch(()=>{})}})();var ss=`attached`,uu=1e3,ip=1001,ap=1002,i=1003,a=1004,o=1005,s=1006,c=1007,l=1008,u=1009,d=1010,f=1011,p=1012,m=1013,h=1014,g=1015,_=1016,v=1017,y=1018,b=1020,x=35902,S=35899,C=1021,w=1022,T=1023,E=1026,D=1027,ee=1028,O=1029,k=1030,A=1031,te=1033,j=33776,M=33777,ne=33778,re=33779,N=35840,P=35841,ie=35842,F=35843,ae=36196,oe=37492,se=37496,ce=37488,le=37489,ue=37490,de=37491,fe=37808,pe=37809,me=37810,he=37811,ge=37812,_e=37813,ve=37814,ye=37815,be=37816,xe=37817,Se=37818,Ce=37819,we=37820,Te=37821,Ee=36492,et=36494,tt=36495,nt=36283,rt=36284,it=36285,at=36286,ot=2300,st=2301,ct=2302,I=2303,lt=2400,ut=2401,dt=2402,L=2500,ft=3200,pt=`srgb`,R=`srgb-linear`,mt=`linear`,ht=`srgb`,gt=7680,_t=35044,vt=35048,yt=2e3;function bt(e){return document.createElementNS(`http://www.w3.org/1999/xhtml`,e)}var xt={};function St(...e){let t=`THREE.`+e.shift();console.log(t,...e)}function Ct(e){let t=e[0];if(typeof t==`string`&&t.startsWith(`TSL:`)){let t=e[1];t&&t.isStackTrace?e[0]+=` `+t.getLocation():e[1]=`Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.`}return e}function z(...e){e=Ct(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.warn(n.getError(t)):console.warn(t,...e)}}function B(...e){e=Ct(e);let t=`THREE.`+e.shift();{let n=e[0];n&&n.isStackTrace?console.error(n.getError(t)):console.error(t,...e)}}function wt(...e){let t=e.join(` `);t in xt||(xt[t]=!0,z(...e))}var Tt={0:0,2:6,4:4,3:5,1:1,6:2,7:7,5:3},Et=class{addEventListener(e,t){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[e]===void 0&&(n[e]=[]),n[e].indexOf(t)===-1&&n[e].push(t)}hasEventListener(e,t){let n=this._listeners;return n!==void 0&&n[e]!==void 0&&n[e].indexOf(t)!==-1}removeEventListener(e,t){let n=this._listeners;if(n===void 0)return;let r=n[e];if(r!==void 0){let e=r.indexOf(t);e!==-1&&r.splice(e,1)}}dispatchEvent(e){let t=this._listeners;if(t===void 0)return;let n=t[e.type];if(n!==void 0){e.target=this;let t=n.slice(0);for(let n=0,r=t.length;n<r;n++)t[n].call(this,e);e.target=null}}},en=`00.01.02.03.04.05.06.07.08.09.0a.0b.0c.0d.0e.0f.10.11.12.13.14.15.16.17.18.19.1a.1b.1c.1d.1e.1f.20.21.22.23.24.25.26.27.28.29.2a.2b.2c.2d.2e.2f.30.31.32.33.34.35.36.37.38.39.3a.3b.3c.3d.3e.3f.40.41.42.43.44.45.46.47.48.49.4a.4b.4c.4d.4e.4f.50.51.52.53.54.55.56.57.58.59.5a.5b.5c.5d.5e.5f.60.61.62.63.64.65.66.67.68.69.6a.6b.6c.6d.6e.6f.70.71.72.73.74.75.76.77.78.79.7a.7b.7c.7d.7e.7f.80.81.82.83.84.85.86.87.88.89.8a.8b.8c.8d.8e.8f.90.91.92.93.94.95.96.97.98.99.9a.9b.9c.9d.9e.9f.a0.a1.a2.a3.a4.a5.a6.a7.a8.a9.aa.ab.ac.ad.ae.af.b0.b1.b2.b3.b4.b5.b6.b7.b8.b9.ba.bb.bc.bd.be.bf.c0.c1.c2.c3.c4.c5.c6.c7.c8.c9.ca.cb.cc.cd.ce.cf.d0.d1.d2.d3.d4.d5.d6.d7.d8.d9.da.db.dc.dd.de.df.e0.e1.e2.e3.e4.e5.e6.e7.e8.e9.ea.eb.ec.ed.ee.ef.f0.f1.f2.f3.f4.f5.f6.f7.f8.f9.fa.fb.fc.fd.fe.ff`.split(`.`),tn=1234567,nn=Math.PI/180,rn=180/Math.PI;function an(){let e=Math.random()*0xffffffff|0,t=Math.random()*0xffffffff|0,n=Math.random()*0xffffffff|0,r=Math.random()*0xffffffff|0;return(en[e&255]+en[e>>8&255]+en[e>>16&255]+en[e>>24&255]+`-`+en[t&255]+en[t>>8&255]+`-`+en[t>>16&15|64]+en[t>>24&255]+`-`+en[n&63|128]+en[n>>8&255]+`-`+en[n>>16&255]+en[n>>24&255]+en[r&255]+en[r>>8&255]+en[r>>16&255]+en[r>>24&255]).toLowerCase()}function V(e,t,n){return Math.max(t,Math.min(n,e))}function on(e,t){return(e%t+t)%t}function sn(e,t,n){return(1-n)*e+n*t}function cn(e){return 2**Math.floor(Math.log2(e))}function ln(e){switch(e.constructor){case Uint32Array:return 0xffffffff;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 0x7fffffff;case Int16Array:return 32767;case Int8Array:return 127}}function un(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=ln(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.max(e/n,-1)}function dn(e,t){if(t.constructor===Float32Array||typeof Float16Array<`u`&&t.constructor===Float16Array)return e;let n=ln(t);if(n===void 0)throw Error(`THREE.MathUtils: Invalid component type.`);return Math.round(e*n)}var fn={DEG2RAD:nn,RAD2DEG:rn,generateUUID:an,clamp:V,euclideanModulo:on,mapLinear:function(e,t,n,r,i){return r+(e-t)*(i-r)/(n-t)},inverseLerp:function(e,t,n){return e===t?0:(n-e)/(t-e)},lerp:sn,damp:function(e,t,n,r){return sn(e,t,1-Math.exp(-n*r))},pingpong:function(e,t=1){return t-Math.abs(on(e,t*2)-t)},smoothstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*(3-2*e)},smootherstep:function(e,t,n){return e<=t?0:e>=n?1:(e=(e-t)/(n-t))*e*e*(e*(e*6-15)+10)},randInt:function(e,t){return e+Math.floor(Math.random()*(t-e+1))},randFloat:function(e,t){return e+Math.random()*(t-e)},randFloatSpread:function(e){return e*(.5-Math.random())},seededRandom:function(e){e!==void 0&&(tn=e);let t=tn+=0x6d2b79f5;return t=Math.imul(t^t>>>15,t|1),(((t^=t+Math.imul(t^t>>>7,t|61))^t>>>14)>>>0)/4294967296},degToRad:function(e){return e*nn},radToDeg:function(e){return e*rn},isPowerOfTwo:function(e){return e>0&&Number.isInteger(e)&&2**Math.round(Math.log2(e))===e},ceilPowerOfTwo:function(e){return 2**Math.ceil(Math.log2(e))},floorPowerOfTwo:cn,setQuaternionFromProperEuler:function(e,t,n,r,i){let a=Math.cos,o=Math.sin,s=a(n/2),c=o(n/2),l=a((t+r)/2),u=o((t+r)/2),d=a((t-r)/2),f=o((t-r)/2),p=a((r-t)/2),m=o((r-t)/2);switch(i){case`XYX`:e.set(s*u,c*d,c*f,s*l);break;case`YZY`:e.set(c*f,s*u,c*d,s*l);break;case`ZXZ`:e.set(c*d,c*f,s*u,s*l);break;case`XZX`:e.set(s*u,c*m,c*p,s*l);break;case`YXY`:e.set(c*p,s*u,c*m,s*l);break;case`ZYZ`:e.set(c*m,c*p,s*u,s*l);break;default:z(`MathUtils: .setQuaternionFromProperEuler() encountered an unknown order: `+i)}},normalize:dn,denormalize:un},H=class{static{this.prototype.isVector2=!0}constructor(e=0,t=0){this.x=e,this.y=t}get width(){return this.x}set width(e){this.x=e}get height(){return this.y}set height(e){this.y=e}set(e,t){return this.x=e,this.y=t,this}setScalar(e){return this.x=e,this.y=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;default:throw Error(`THREE.Vector2: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;default:throw Error(`THREE.Vector2: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y)}copy(e){return this.x=e.x,this.y=e.y,this}add(e){return this.x+=e.x,this.y+=e.y,this}addScalar(e){return this.x+=e,this.y+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this}subScalar(e){return this.x-=e,this.y-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this}multiply(e){return this.x*=e.x,this.y*=e.y,this}multiplyScalar(e){return this.x*=e,this.y*=e,this}divide(e){return this.x/=e.x,this.y/=e.y,this}divideScalar(e){return this.multiplyScalar(1/e)}applyMatrix3(e){let t=this.x,n=this.y,r=e.elements;return this.x=r[0]*t+r[3]*n+r[6],this.y=r[1]*t+r[4]*n+r[7],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this}clamp(e,t){return this.x=V(this.x,e.x,t.x),this.y=V(this.y,e.y,t.y),this}clampScalar(e,t){return this.x=V(this.x,e,t),this.y=V(this.y,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(V(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(e){return this.x*e.x+this.y*e.y}cross(e){return this.x*e.y-this.y*e.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(V(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y;return t*t+n*n}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this}equals(e){return e.x===this.x&&e.y===this.y}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this}rotateAround(e,t){let n=Math.cos(t),r=Math.sin(t),i=this.x-e.x,a=this.y-e.y;return this.x=i*n-a*r+e.x,this.y=i*r+a*n+e.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},pn=class{constructor(e=0,t=0,n=0,r=1){this.isQuaternion=!0,this._x=e,this._y=t,this._z=n,this._w=r}static slerpFlat(e,t,n,r,i,a,o){let s=n[r+0],c=n[r+1],l=n[r+2],u=n[r+3],d=i[a+0],f=i[a+1],p=i[a+2],m=i[a+3];if(u!==m||s!==d||c!==f||l!==p){let e=s*d+c*f+l*p+u*m;e<0&&(d=-d,f=-f,p=-p,m=-m,e=-e);let t=1-o;if(e<.9995){let n=Math.acos(e),r=Math.sin(n);t=Math.sin(t*n)/r,o=Math.sin(o*n)/r,s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o}else{s=s*t+d*o,c=c*t+f*o,l=l*t+p*o,u=u*t+m*o;let e=1/Math.sqrt(s*s+c*c+l*l+u*u);s*=e,c*=e,l*=e,u*=e}}e[t]=s,e[t+1]=c,e[t+2]=l,e[t+3]=u}static multiplyQuaternionsFlat(e,t,n,r,i,a){let o=n[r],s=n[r+1],c=n[r+2],l=n[r+3],u=i[a],d=i[a+1],f=i[a+2],p=i[a+3];return e[t]=o*p+l*u+s*f-c*d,e[t+1]=s*p+l*d+c*u-o*f,e[t+2]=c*p+l*f+o*d-s*u,e[t+3]=l*p-o*u-s*d-c*f,e}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get w(){return this._w}set w(e){this._w=e,this._onChangeCallback()}set(e,t,n,r){return this._x=e,this._y=t,this._z=n,this._w=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(e){return this._x=e.x,this._y=e.y,this._z=e.z,this._w=e.w,this._onChangeCallback(),this}setFromEuler(e,t=!0){let n=e._x,r=e._y,i=e._z,a=e._order,o=Math.cos,s=Math.sin,c=o(n/2),l=o(r/2),u=o(i/2),d=s(n/2),f=s(r/2),p=s(i/2);switch(a){case`XYZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`YXZ`:this._x=d*l*u+c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`ZXY`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u-d*f*p;break;case`ZYX`:this._x=d*l*u-c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u+d*f*p;break;case`YZX`:this._x=d*l*u+c*f*p,this._y=c*f*u+d*l*p,this._z=c*l*p-d*f*u,this._w=c*l*u-d*f*p;break;case`XZY`:this._x=d*l*u-c*f*p,this._y=c*f*u-d*l*p,this._z=c*l*p+d*f*u,this._w=c*l*u+d*f*p;break;default:z(`Quaternion: .setFromEuler() encountered an unknown order: `+a)}return t===!0&&this._onChangeCallback(),this}setFromAxisAngle(e,t){let n=t/2,r=Math.sin(n);return this._x=e.x*r,this._y=e.y*r,this._z=e.z*r,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(e){let t=e.elements,n=t[0],r=t[4],i=t[8],a=t[1],o=t[5],s=t[9],c=t[2],l=t[6],u=t[10],d=n+o+u;if(d>0){let e=.5/Math.sqrt(d+1);this._w=.25/e,this._x=(l-s)*e,this._y=(i-c)*e,this._z=(a-r)*e}else if(n>o&&n>u){let e=2*Math.sqrt(1+n-o-u);this._w=(l-s)/e,this._x=.25*e,this._y=(r+a)/e,this._z=(i+c)/e}else if(o>u){let e=2*Math.sqrt(1+o-n-u);this._w=(i-c)/e,this._x=(r+a)/e,this._y=.25*e,this._z=(s+l)/e}else{let e=2*Math.sqrt(1+u-n-o);this._w=(a-r)/e,this._x=(i+c)/e,this._y=(s+l)/e,this._z=.25*e}return this._onChangeCallback(),this}setFromUnitVectors(e,t){let n=e.dot(t)+1;return n<1e-8?(n=0,Math.abs(e.x)>Math.abs(e.z)?(this._x=-e.y,this._y=e.x,this._z=0):(this._x=0,this._y=-e.z,this._z=e.y)):(this._x=e.y*t.z-e.z*t.y,this._y=e.z*t.x-e.x*t.z,this._z=e.x*t.y-e.y*t.x),this._w=n,this.normalize()}angleTo(e){return 2*Math.acos(Math.abs(V(this.dot(e),-1,1)))}rotateTowards(e,t){let n=this.angleTo(e);if(n===0)return this;let r=Math.min(1,t/n);return this.slerp(e,r),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(e){return this._x*e._x+this._y*e._y+this._z*e._z+this._w*e._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let e=this.length();return e===0?(this._x=0,this._y=0,this._z=0,this._w=1):(e=1/e,this._x*=e,this._y*=e,this._z*=e,this._w*=e),this._onChangeCallback(),this}multiply(e){return this.multiplyQuaternions(this,e)}premultiply(e){return this.multiplyQuaternions(e,this)}multiplyQuaternions(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=t._x,s=t._y,c=t._z,l=t._w;return this._x=n*l+a*o+r*c-i*s,this._y=r*l+a*s+i*o-n*c,this._z=i*l+a*c+n*s-r*o,this._w=a*l-n*o-r*s-i*c,this._onChangeCallback(),this}slerp(e,t){let n=e._x,r=e._y,i=e._z,a=e._w,o=this.dot(e);o<0&&(n=-n,r=-r,i=-i,a=-a,o=-o);let s=1-t;if(o<.9995){let e=Math.acos(o),c=Math.sin(e);s=Math.sin(s*e)/c,t=Math.sin(t*e)/c,this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this._onChangeCallback()}else this._x=this._x*s+n*t,this._y=this._y*s+r*t,this._z=this._z*s+i*t,this._w=this._w*s+a*t,this.normalize();return this}slerpQuaternions(e,t,n){return this.copy(e).slerp(t,n)}random(){let e=2*Math.PI*Math.random(),t=2*Math.PI*Math.random(),n=Math.random(),r=Math.sqrt(1-n),i=Math.sqrt(n);return this.set(r*Math.sin(e),r*Math.cos(e),i*Math.sin(t),i*Math.cos(t))}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._w===this._w}fromArray(e,t=0){return this._x=e[t],this._y=e[t+1],this._z=e[t+2],this._w=e[t+3],this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._w,e}fromBufferAttribute(e,t){return this._x=e.getX(t),this._y=e.getY(t),this._z=e.getZ(t),this._w=e.getW(t),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},U=class{static{this.prototype.isVector3=!0}constructor(e=0,t=0,n=0){this.x=e,this.y=t,this.z=n}set(e,t,n){return n===void 0&&(n=this.z),this.x=e,this.y=t,this.z=n,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;default:throw Error(`THREE.Vector3: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw Error(`THREE.Vector3: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this}multiplyVectors(e,t){return this.x=e.x*t.x,this.y=e.y*t.y,this.z=e.z*t.z,this}applyEuler(e){return this.applyQuaternion(hn.setFromEuler(e))}applyAxisAngle(e,t){return this.applyQuaternion(hn.setFromAxisAngle(e,t))}applyMatrix3(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[3]*n+i[6]*r,this.y=i[1]*t+i[4]*n+i[7]*r,this.z=i[2]*t+i[5]*n+i[8]*r,this}applyNormalMatrix(e){return this.applyMatrix3(e).normalize()}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=e.elements,a=1/(i[3]*t+i[7]*n+i[11]*r+i[15]);return this.x=(i[0]*t+i[4]*n+i[8]*r+i[12])*a,this.y=(i[1]*t+i[5]*n+i[9]*r+i[13])*a,this.z=(i[2]*t+i[6]*n+i[10]*r+i[14])*a,this}applyQuaternion(e){let t=this.x,n=this.y,r=this.z,i=e.x,a=e.y,o=e.z,s=e.w,c=2*(a*r-o*n),l=2*(o*t-i*r),u=2*(i*n-a*t);return this.x=t+s*c+a*u-o*l,this.y=n+s*l+o*c-i*u,this.z=r+s*u+i*l-a*c,this}project(e){return this.applyMatrix4(e.matrixWorldInverse).applyMatrix4(e.projectionMatrix)}unproject(e){return this.applyMatrix4(e.projectionMatrixInverse).applyMatrix4(e.matrixWorld)}transformDirection(e){let t=this.x,n=this.y,r=this.z,i=e.elements;return this.x=i[0]*t+i[4]*n+i[8]*r,this.y=i[1]*t+i[5]*n+i[9]*r,this.z=i[2]*t+i[6]*n+i[10]*r,this.normalize()}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this}divideScalar(e){return this.multiplyScalar(1/e)}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this}clamp(e,t){return this.x=V(this.x,e.x,t.x),this.y=V(this.y,e.y,t.y),this.z=V(this.z,e.z,t.z),this}clampScalar(e,t){return this.x=V(this.x,e,t),this.y=V(this.y,e,t),this.z=V(this.z,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(V(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this}cross(e){return this.crossVectors(this,e)}crossVectors(e,t){let n=e.x,r=e.y,i=e.z,a=t.x,o=t.y,s=t.z;return this.x=r*s-i*o,this.y=i*a-n*s,this.z=n*o-r*a,this}projectOnVector(e){let t=e.lengthSq();if(t===0)return this.set(0,0,0);let n=e.dot(this)/t;return this.copy(e).multiplyScalar(n)}projectOnPlane(e){return mn.copy(this).projectOnVector(e),this.sub(mn)}reflect(e){return this.sub(mn.copy(e).multiplyScalar(2*this.dot(e)))}angleTo(e){let t=Math.sqrt(this.lengthSq()*e.lengthSq());if(t===0)return Math.PI/2;let n=this.dot(e)/t;return Math.acos(V(n,-1,1))}distanceTo(e){return Math.sqrt(this.distanceToSquared(e))}distanceToSquared(e){let t=this.x-e.x,n=this.y-e.y,r=this.z-e.z;return t*t+n*n+r*r}manhattanDistanceTo(e){return Math.abs(this.x-e.x)+Math.abs(this.y-e.y)+Math.abs(this.z-e.z)}setFromSpherical(e){return this.setFromSphericalCoords(e.radius,e.phi,e.theta)}setFromSphericalCoords(e,t,n){let r=Math.sin(t)*e;return this.x=r*Math.sin(n),this.y=Math.cos(t)*e,this.z=r*Math.cos(n),this}setFromCylindrical(e){return this.setFromCylindricalCoords(e.radius,e.theta,e.y)}setFromCylindricalCoords(e,t,n){return this.x=e*Math.sin(t),this.y=n,this.z=e*Math.cos(t),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this}setFromMatrixScale(e){let t=this.setFromMatrixColumn(e,0).length(),n=this.setFromMatrixColumn(e,1).length(),r=this.setFromMatrixColumn(e,2).length();return this.x=t,this.y=n,this.z=r,this}setFromMatrixColumn(e,t){return this.fromArray(e.elements,t*4)}setFromMatrix3Column(e,t){return this.fromArray(e.elements,t*3)}setFromEuler(e){return this.x=e._x,this.y=e._y,this.z=e._z,this}setFromColor(e){return this.x=e.r,this.y=e.g,this.z=e.b,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let e=Math.random()*Math.PI*2,t=Math.random()*2-1,n=Math.sqrt(1-t*t);return this.x=n*Math.cos(e),this.y=t,this.z=n*Math.sin(e),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},mn=new U,hn=new pn,W=class{static{this.prototype.isMatrix3=!0}constructor(e,t,n,r,i,a,o,s,c){this.elements=[1,0,0,0,1,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c)}set(e,t,n,r,i,a,o,s,c){let l=this.elements;return l[0]=e,l[1]=r,l[2]=o,l[3]=t,l[4]=i,l[5]=s,l[6]=n,l[7]=a,l[8]=c,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],this}extractBasis(e,t,n){return e.setFromMatrix3Column(this,0),t.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(e){let t=e.elements;return this.set(t[0],t[4],t[8],t[1],t[5],t[9],t[2],t[6],t[10]),this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[3],s=n[6],c=n[1],l=n[4],u=n[7],d=n[2],f=n[5],p=n[8],m=r[0],h=r[3],g=r[6],_=r[1],v=r[4],y=r[7],b=r[2],x=r[5],S=r[8];return i[0]=a*m+o*_+s*b,i[3]=a*h+o*v+s*x,i[6]=a*g+o*y+s*S,i[1]=c*m+l*_+u*b,i[4]=c*h+l*v+u*x,i[7]=c*g+l*y+u*S,i[2]=d*m+f*_+p*b,i[5]=d*h+f*v+p*x,i[8]=d*g+f*y+p*S,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[3]*=e,t[6]*=e,t[1]*=e,t[4]*=e,t[7]*=e,t[2]*=e,t[5]*=e,t[8]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8];return t*a*l-t*o*c-n*i*l+n*o*s+r*i*c-r*a*s}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=l*a-o*c,d=o*s-l*i,f=c*i-a*s,p=t*u+n*d+r*f;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let m=1/p;return e[0]=u*m,e[1]=(r*c-l*n)*m,e[2]=(o*n-r*a)*m,e[3]=d*m,e[4]=(l*t-r*s)*m,e[5]=(r*i-o*t)*m,e[6]=f*m,e[7]=(n*s-c*t)*m,e[8]=(a*t-n*i)*m,this}transpose(){let e,t=this.elements;return e=t[1],t[1]=t[3],t[3]=e,e=t[2],t[2]=t[6],t[6]=e,e=t[5],t[5]=t[7],t[7]=e,this}getNormalMatrix(e){return this.setFromMatrix4(e).invert().transpose()}transposeIntoArray(e){let t=this.elements;return e[0]=t[0],e[1]=t[3],e[2]=t[6],e[3]=t[1],e[4]=t[4],e[5]=t[7],e[6]=t[2],e[7]=t[5],e[8]=t[8],this}setUvTransform(e,t,n,r,i,a,o){let s=Math.cos(i),c=Math.sin(i);return this.set(n*s,n*c,-n*(s*a+c*o)+a+e,-r*c,r*s,-r*(-c*a+s*o)+o+t,0,0,1),this}scale(e,t){return wt(`Matrix3: .scale() is deprecated. Use .makeScale() instead.`),this.premultiply(gn.makeScale(e,t)),this}rotate(e){return wt(`Matrix3: .rotate() is deprecated. Use .makeRotation() instead.`),this.premultiply(gn.makeRotation(-e)),this}translate(e,t){return wt(`Matrix3: .translate() is deprecated. Use .makeTranslation() instead.`),this.premultiply(gn.makeTranslation(e,t)),this}makeTranslation(e,t){return e.isVector2?this.set(1,0,e.x,0,1,e.y,0,0,1):this.set(1,0,e,0,1,t,0,0,1),this}makeRotation(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,n,t,0,0,0,1),this}makeScale(e,t){return this.set(e,0,0,0,t,0,0,0,1),this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<9;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<9;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e}clone(){return new this.constructor().fromArray(this.elements)}},gn=new W,_n=new W().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),vn=new W().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715),yn=function(){let e={enabled:!0,workingColorSpace:R,spaces:{},convert:function(e,t,n){return this.enabled===!1||t===n||!t||!n||(this.spaces[t].transfer===`srgb`&&(e.r=bn(e.r),e.g=bn(e.g),e.b=bn(e.b)),this.spaces[t].primaries!==this.spaces[n].primaries&&(e.applyMatrix3(this.spaces[t].toXYZ),e.applyMatrix3(this.spaces[n].fromXYZ)),this.spaces[n].transfer===`srgb`&&(e.r=xn(e.r),e.g=xn(e.g),e.b=xn(e.b))),e},workingToColorSpace:function(e,t){return this.convert(e,this.workingColorSpace,t)},colorSpaceToWorking:function(e,t){return this.convert(e,t,this.workingColorSpace)},getPrimaries:function(e){return this.spaces[e].primaries},getTransfer:function(e){return e===``?mt:this.spaces[e].transfer},getToneMappingMode:function(e){return this.spaces[e].outputColorSpaceConfig.toneMappingMode||`standard`},getLuminanceCoefficients:function(e,t=this.workingColorSpace){return e.fromArray(this.spaces[t].luminanceCoefficients)},define:function(e){Object.assign(this.spaces,e)},_getMatrix:function(e,t,n){return e.copy(this.spaces[n].fromXYZ).multiply(this.spaces[t].toXYZ)},_getDrawingBufferColorSpace:function(e){return this.spaces[e].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(e=this.workingColorSpace){return this.spaces[e].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],n=[.2126,.7152,.0722],r=[.3127,.329];return e.define({[R]:{primaries:t,whitePoint:r,transfer:mt,toXYZ:_n,fromXYZ:vn,luminanceCoefficients:n,workingColorSpaceConfig:{unpackColorSpace:pt},outputColorSpaceConfig:{drawingBufferColorSpace:pt}},[pt]:{primaries:t,whitePoint:r,transfer:ht,toXYZ:_n,fromXYZ:vn,luminanceCoefficients:n,outputColorSpaceConfig:{drawingBufferColorSpace:pt}}}),e}();function bn(e){return e<.04045?e*.0773993808:(e*.9478672986+.0521327014)**2.4}function xn(e){return e<.0031308?e*12.92:1.055*e**.41666-.055}var Sn,Cn=class{static getDataURL(e,t=`image/png`){if(/^data:/i.test(e.src)||typeof HTMLCanvasElement>`u`)return e.src;let n;if(e instanceof HTMLCanvasElement)n=e;else{Sn===void 0&&(Sn=bt(`canvas`)),Sn.width=e.width,Sn.height=e.height;let t=Sn.getContext(`2d`);e instanceof ImageData?t.putImageData(e,0,0):t.drawImage(e,0,0,e.width,e.height),n=Sn}return n.toDataURL(t)}static sRGBToLinear(e){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap){let t=bt(`canvas`);t.width=e.width,t.height=e.height;let n=t.getContext(`2d`);n.drawImage(e,0,0,e.width,e.height);let r=n.getImageData(0,0,e.width,e.height),i=r.data;for(let e=0;e<i.length;e++)i[e]=bn(i[e]/255)*255;return n.putImageData(r,0,0),t}if(e.data){let t=e.data.slice(0);for(let e=0;e<t.length;e++)t instanceof Uint8Array||t instanceof Uint8ClampedArray?t[e]=Math.floor(bn(t[e]/255)*255):t[e]=bn(t[e]);return{data:t,width:e.width,height:e.height}}return z(`ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied.`),e}},wn=0,Tn=class{constructor(e=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:wn++}),this.uuid=an(),this.data=e,this.dataReady=!0,this.version=0}getSize(e){let t=this.data;return typeof HTMLVideoElement<`u`&&t instanceof HTMLVideoElement?e.set(t.videoWidth,t.videoHeight,0):typeof VideoFrame<`u`&&t instanceof VideoFrame?e.set(t.displayWidth,t.displayHeight,0):t===null?e.set(0,0,0):e.set(t.width||0,t.height||0,t.depth||0),e}set needsUpdate(e){e===!0&&this.version++}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.images[this.uuid]!==void 0)return e.images[this.uuid];let n={uuid:this.uuid,url:``},r=this.data;if(r!==null){let e;if(Array.isArray(r)){e=[];for(let t=0,n=r.length;t<n;t++)r[t].isDataTexture?e.push(En(r[t].image)):e.push(En(r[t]))}else e=En(r);n.url=e}return t||(e.images[this.uuid]=n),n}};function En(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap?Cn.getDataURL(e):e.data?{data:Array.from(e.data),width:e.width,height:e.height,type:e.data.constructor.name}:(z(`Texture: Unable to serialize Texture.`),{})}var er=0,tr=new U,nr=class e extends Et{constructor(t=e.DEFAULT_IMAGE,n=e.DEFAULT_MAPPING,r=ip,i=ip,a=s,o=l,c=T,d=u,f=e.DEFAULT_ANISOTROPY,p=``){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:er++}),this.uuid=an(),this.name=``,this.source=new Tn(t),this.mipmaps=[],this.mapping=n,this.channel=0,this.wrapS=r,this.wrapT=i,this.magFilter=a,this.minFilter=o,this.anisotropy=f,this.format=c,this.internalFormat=null,this.type=d,this.offset=new H(0,0),this.repeat=new H(1,1),this.center=new H(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new W,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=p,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(tr).x}get height(){return this.source.getSize(tr).y}get depth(){return this.source.getSize(tr).z}get image(){return this.source.data}set image(e){this.source.data=e}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(e){return this.name=e.name,this.source=e.source,this.mipmaps=e.mipmaps.slice(0),this.mapping=e.mapping,this.channel=e.channel,this.wrapS=e.wrapS,this.wrapT=e.wrapT,this.magFilter=e.magFilter,this.minFilter=e.minFilter,this.anisotropy=e.anisotropy,this.format=e.format,this.internalFormat=e.internalFormat,this.type=e.type,this.normalized=e.normalized,this.offset.copy(e.offset),this.repeat.copy(e.repeat),this.center.copy(e.center),this.rotation=e.rotation,this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrix.copy(e.matrix),this.generateMipmaps=e.generateMipmaps,this.mipmapsAutoUpdate=e.mipmapsAutoUpdate,this.premultiplyAlpha=e.premultiplyAlpha,this.flipY=e.flipY,this.unpackAlignment=e.unpackAlignment,this.colorSpace=e.colorSpace,this.renderTarget=e.renderTarget,this.isRenderTargetTexture=e.isRenderTargetTexture,this.isPMREMTexture=e.isPMREMTexture,this.isArrayTexture=e.isArrayTexture,this.userData=JSON.parse(JSON.stringify(e.userData)),this.needsUpdate=!0,this}setValues(e){for(let t in e){let n=e[t];if(n===void 0){z(`Texture.setValues(): parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Texture.setValues(): property '${t}' does not exist.`):r&&n&&r.isVector2&&n.isVector2||r&&n&&r.isVector3&&n.isVector3||r&&n&&r.isMatrix3&&n.isMatrix3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;if(!t&&e.textures[this.uuid]!==void 0)return e.textures[this.uuid];let n={metadata:{version:4.7,type:`Texture`,generator:`Texture.toJSON`},uuid:this.uuid,name:this.name,image:this.source.toJSON(e).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),t||(e.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:`dispose`})}transformUv(e){if(this.mapping!==300)return e;if(e.applyMatrix3(this.matrix),e.x<0||e.x>1)switch(this.wrapS){case uu:e.x-=Math.floor(e.x);break;case ip:e.x=e.x<0?0:1;break;case ap:Math.abs(Math.floor(e.x)%2)===1?e.x=Math.ceil(e.x)-e.x:e.x-=Math.floor(e.x)}if(e.y<0||e.y>1)switch(this.wrapT){case uu:e.y-=Math.floor(e.y);break;case ip:e.y=e.y<0?0:1;break;case ap:Math.abs(Math.floor(e.y)%2)===1?e.y=Math.ceil(e.y)-e.y:e.y-=Math.floor(e.y)}return this.flipY&&(e.y=1-e.y),e}set needsUpdate(e){e===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(e){e===!0&&this.pmremVersion++}};nr.DEFAULT_IMAGE=null,nr.DEFAULT_MAPPING=300,nr.DEFAULT_ANISOTROPY=1;var rr=class{static{this.prototype.isVector4=!0}constructor(e=0,t=0,n=0,r=1){this.x=e,this.y=t,this.z=n,this.w=r}get width(){return this.z}set width(e){this.z=e}get height(){return this.w}set height(e){this.w=e}set(e,t,n,r){return this.x=e,this.y=t,this.z=n,this.w=r,this}setScalar(e){return this.x=e,this.y=e,this.z=e,this.w=e,this}setX(e){return this.x=e,this}setY(e){return this.y=e,this}setZ(e){return this.z=e,this}setW(e){return this.w=e,this}setComponent(e,t){switch(e){case 0:this.x=t;break;case 1:this.y=t;break;case 2:this.z=t;break;case 3:this.w=t;break;default:throw Error(`THREE.Vector4: index is out of range: `+e)}return this}getComponent(e){switch(e){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw Error(`THREE.Vector4: index is out of range: `+e)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(e){return this.x=e.x,this.y=e.y,this.z=e.z,this.w=e.w===void 0?1:e.w,this}add(e){return this.x+=e.x,this.y+=e.y,this.z+=e.z,this.w+=e.w,this}addScalar(e){return this.x+=e,this.y+=e,this.z+=e,this.w+=e,this}addVectors(e,t){return this.x=e.x+t.x,this.y=e.y+t.y,this.z=e.z+t.z,this.w=e.w+t.w,this}addScaledVector(e,t){return this.x+=e.x*t,this.y+=e.y*t,this.z+=e.z*t,this.w+=e.w*t,this}sub(e){return this.x-=e.x,this.y-=e.y,this.z-=e.z,this.w-=e.w,this}subScalar(e){return this.x-=e,this.y-=e,this.z-=e,this.w-=e,this}subVectors(e,t){return this.x=e.x-t.x,this.y=e.y-t.y,this.z=e.z-t.z,this.w=e.w-t.w,this}multiply(e){return this.x*=e.x,this.y*=e.y,this.z*=e.z,this.w*=e.w,this}multiplyScalar(e){return this.x*=e,this.y*=e,this.z*=e,this.w*=e,this}applyMatrix4(e){let t=this.x,n=this.y,r=this.z,i=this.w,a=e.elements;return this.x=a[0]*t+a[4]*n+a[8]*r+a[12]*i,this.y=a[1]*t+a[5]*n+a[9]*r+a[13]*i,this.z=a[2]*t+a[6]*n+a[10]*r+a[14]*i,this.w=a[3]*t+a[7]*n+a[11]*r+a[15]*i,this}divide(e){return this.x/=e.x,this.y/=e.y,this.z/=e.z,this.w/=e.w,this}divideScalar(e){return this.multiplyScalar(1/e)}setAxisAngleFromQuaternion(e){let t=V(e.w,-1,1);this.w=2*Math.acos(t);let n=Math.sqrt(1-t*t);return n<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=e.x/n,this.y=e.y/n,this.z=e.z/n),this}setAxisAngleFromRotationMatrix(e){let t,n,r,i,a=e.elements,o=a[0],s=a[4],c=a[8],l=a[1],u=a[5],d=a[9],f=a[2],p=a[6],m=a[10];if(Math.abs(s-l)<.01&&Math.abs(c-f)<.01&&Math.abs(d-p)<.01){if(Math.abs(s+l)<.1&&Math.abs(c+f)<.1&&Math.abs(d+p)<.1&&Math.abs(o+u+m-3)<.1)return this.set(1,0,0,0),this;t=Math.PI;let e=(o+1)/2,a=(u+1)/2,h=(m+1)/2,g=(s+l)/4,_=(c+f)/4,v=(d+p)/4;return e>a&&e>h?e<.01?(n=0,i=r=.707106781):(n=Math.sqrt(e),r=g/n,i=_/n):a>h?a<.01?(n=.707106781,r=0,i=.707106781):(r=Math.sqrt(a),n=g/r,i=v/r):h<.01?(r=n=.707106781,i=0):(i=Math.sqrt(h),n=_/i,r=v/i),this.set(n,r,i,t),this}let h=Math.sqrt((p-d)*(p-d)+(c-f)*(c-f)+(l-s)*(l-s));return Math.abs(h)<.001&&(h=1),this.x=(p-d)/h,this.y=(c-f)/h,this.z=(l-s)/h,this.w=Math.acos((o+u+m-1)/2),this}setFromMatrixPosition(e){let t=e.elements;return this.x=t[12],this.y=t[13],this.z=t[14],this.w=t[15],this}min(e){return this.x=Math.min(this.x,e.x),this.y=Math.min(this.y,e.y),this.z=Math.min(this.z,e.z),this.w=Math.min(this.w,e.w),this}max(e){return this.x=Math.max(this.x,e.x),this.y=Math.max(this.y,e.y),this.z=Math.max(this.z,e.z),this.w=Math.max(this.w,e.w),this}clamp(e,t){return this.x=V(this.x,e.x,t.x),this.y=V(this.y,e.y,t.y),this.z=V(this.z,e.z,t.z),this.w=V(this.w,e.w,t.w),this}clampScalar(e,t){return this.x=V(this.x,e,t),this.y=V(this.y,e,t),this.z=V(this.z,e,t),this.w=V(this.w,e,t),this}clampLength(e,t){let n=this.length();return this.divideScalar(n||1).multiplyScalar(V(n,e,t))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(e){return this.x*e.x+this.y*e.y+this.z*e.z+this.w*e.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(e){return this.normalize().multiplyScalar(e)}lerp(e,t){return this.x+=(e.x-this.x)*t,this.y+=(e.y-this.y)*t,this.z+=(e.z-this.z)*t,this.w+=(e.w-this.w)*t,this}lerpVectors(e,t,n){return this.x=e.x+(t.x-e.x)*n,this.y=e.y+(t.y-e.y)*n,this.z=e.z+(t.z-e.z)*n,this.w=e.w+(t.w-e.w)*n,this}equals(e){return e.x===this.x&&e.y===this.y&&e.z===this.z&&e.w===this.w}fromArray(e,t=0){return this.x=e[t],this.y=e[t+1],this.z=e[t+2],this.w=e[t+3],this}toArray(e=[],t=0){return e[t]=this.x,e[t+1]=this.y,e[t+2]=this.z,e[t+3]=this.w,e}fromBufferAttribute(e,t){return this.x=e.getX(t),this.y=e.getY(t),this.z=e.getZ(t),this.w=e.getW(t),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ir=class extends Et{constructor(e=1,t=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:s,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=e,this.height=t,this.depth=n.depth,this.scissor=new rr(0,0,e,t),this.scissorTest=!1,this.viewport=new rr(0,0,e,t),this.textures=[];let r=n.count;for(let i=0;i<r;i++)this.textures[i]=new nr({width:e,height:t,depth:n.depth}),this.textures[i].isRenderTargetTexture=!0,this.textures[i].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(e={}){let t={minFilter:s,generateMipmaps:!1,flipY:!1,internalFormat:null};e.mapping!==void 0&&(t.mapping=e.mapping),e.wrapS!==void 0&&(t.wrapS=e.wrapS),e.wrapT!==void 0&&(t.wrapT=e.wrapT),e.wrapR!==void 0&&(t.wrapR=e.wrapR),e.magFilter!==void 0&&(t.magFilter=e.magFilter),e.minFilter!==void 0&&(t.minFilter=e.minFilter),e.format!==void 0&&(t.format=e.format),e.type!==void 0&&(t.type=e.type),e.anisotropy!==void 0&&(t.anisotropy=e.anisotropy),e.colorSpace!==void 0&&(t.colorSpace=e.colorSpace),e.flipY!==void 0&&(t.flipY=e.flipY),e.generateMipmaps!==void 0&&(t.generateMipmaps=e.generateMipmaps),e.mipmapsAutoUpdate!==void 0&&(t.mipmapsAutoUpdate=e.mipmapsAutoUpdate),e.internalFormat!==void 0&&(t.internalFormat=e.internalFormat);for(let e=0;e<this.textures.length;e++)this.textures[e].setValues(t)}get texture(){return this.textures[0]}set texture(e){this.textures[0]=e}set depthTexture(e){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),e!==null&&e.renderTarget===null&&(e.renderTarget=this),this._depthTexture=e}get depthTexture(){return this._depthTexture}setSize(e,t,n=1){if(this.width!==e||this.height!==t||this.depth!==n){this.width=e,this.height=t,this.depth=n;for(let r=0,i=this.textures.length;r<i;r++){let i=this.textures[r],a=i.images?i.images[0]:i.image;a.width=e,a.height=t,a.depth=n,i.isData3DTexture!==!0&&(i.isArrayTexture=a.depth>1)}let r=this._depthTexture;this.textures.length===0&&r!==null&&r.renderTarget===this&&(r.image.width=e,r.image.height=t,r.image.depth=n),this.dispose()}this.viewport.set(0,0,e,t),this.scissor.set(0,0,e,t)}clone(){return new this.constructor().copy(this)}copy(e){this.width=e.width,this.height=e.height,this.depth=e.depth,this.scissor.copy(e.scissor),this.scissorTest=e.scissorTest,this.viewport.copy(e.viewport),this.textures.length=0;for(let t=0,n=e.textures.length;t<n;t++){this.textures[t]=e.textures[t].clone(),this.textures[t].isRenderTargetTexture=!0,this.textures[t].renderTarget=this;let n=Object.assign({},e.textures[t].image);this.textures[t].source=new Tn(n)}if(this.depthBuffer=e.depthBuffer,this.stencilBuffer=e.stencilBuffer,this.resolveColorBuffer=e.resolveColorBuffer,this.resolveDepthBuffer=e.resolveDepthBuffer,this.resolveStencilBuffer=e.resolveStencilBuffer,this.storeMultisampledColorBuffer=e.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=e.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=e.storeMultisampledStencilBuffer,e.depthTexture!==null){if(e.depthTexture.renderTarget===e){let t=e.depthTexture.clone();t.renderTarget=null,this.depthTexture=t}else this.depthTexture=e.depthTexture}else this.depthTexture=null;return this.samples=e.samples,this.multiview=e.multiview,this.useArrayDepthTexture=e.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:`dispose`})}},ar=class extends ir{constructor(e=1,t=1,n={}){super(e,t,n),this.isWebGLRenderTarget=!0}},or=class extends nr{constructor(e=null,t=1,n=1,r=1){super(null),this.isDataArrayTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=i,this.minFilter=i,this.wrapR=ip,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}addLayerUpdate(e){this.layerUpdates.add(e)}clearLayerUpdates(){this.layerUpdates.clear()}},sr=class extends nr{constructor(e=null,t=1,n=1,r=1){super(null),this.isData3DTexture=!0,this.image={data:e,width:t,height:n,depth:r},this.magFilter=i,this.minFilter=i,this.wrapR=ip,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(e){return super.copy(e),this.wrapR=e.wrapR,this}},G=class e{static{this.prototype.isMatrix4=!0}constructor(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],e!==void 0&&this.set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h)}set(e,t,n,r,i,a,o,s,c,l,u,d,f,p,m,h){let g=this.elements;return g[0]=e,g[4]=t,g[8]=n,g[12]=r,g[1]=i,g[5]=a,g[9]=o,g[13]=s,g[2]=c,g[6]=l,g[10]=u,g[14]=d,g[3]=f,g[7]=p,g[11]=m,g[15]=h,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new e().fromArray(this.elements)}copy(e){let t=this.elements,n=e.elements;return t[0]=n[0],t[1]=n[1],t[2]=n[2],t[3]=n[3],t[4]=n[4],t[5]=n[5],t[6]=n[6],t[7]=n[7],t[8]=n[8],t[9]=n[9],t[10]=n[10],t[11]=n[11],t[12]=n[12],t[13]=n[13],t[14]=n[14],t[15]=n[15],this}copyPosition(e){let t=this.elements,n=e.elements;return t[12]=n[12],t[13]=n[13],t[14]=n[14],this}setFromMatrix3(e){let t=e.elements;return this.set(t[0],t[3],t[6],0,t[1],t[4],t[7],0,t[2],t[5],t[8],0,0,0,0,1),this}extractBasis(e,t,n){return this.determinantAffine()===0?(e.set(1,0,0),t.set(0,1,0),n.set(0,0,1)):(e.setFromMatrixColumn(this,0),t.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2)),this}makeBasis(e,t,n){return this.set(e.x,t.x,n.x,0,e.y,t.y,n.y,0,e.z,t.z,n.z,0,0,0,0,1),this}extractRotation(e){if(e.determinantAffine()===0)return this.identity();let t=this.elements,n=e.elements,r=1/cr.setFromMatrixColumn(e,0).length(),i=1/cr.setFromMatrixColumn(e,1).length(),a=1/cr.setFromMatrixColumn(e,2).length();return t[0]=n[0]*r,t[1]=n[1]*r,t[2]=n[2]*r,t[3]=0,t[4]=n[4]*i,t[5]=n[5]*i,t[6]=n[6]*i,t[7]=0,t[8]=n[8]*a,t[9]=n[9]*a,t[10]=n[10]*a,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromEuler(e){let t=this.elements,n=e.x,r=e.y,i=e.z,a=Math.cos(n),o=Math.sin(n),s=Math.cos(r),c=Math.sin(r),l=Math.cos(i),u=Math.sin(i);if(e.order===`XYZ`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=-s*u,t[8]=c,t[1]=n+r*c,t[5]=e-i*c,t[9]=-o*s,t[2]=i-e*c,t[6]=r+n*c,t[10]=a*s}else if(e.order===`YXZ`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e+i*o,t[4]=r*o-n,t[8]=a*c,t[1]=a*u,t[5]=a*l,t[9]=-o,t[2]=n*o-r,t[6]=i+e*o,t[10]=a*s}else if(e.order===`ZXY`){let e=s*l,n=s*u,r=c*l,i=c*u;t[0]=e-i*o,t[4]=-a*u,t[8]=r+n*o,t[1]=n+r*o,t[5]=a*l,t[9]=i-e*o,t[2]=-a*c,t[6]=o,t[10]=a*s}else if(e.order===`ZYX`){let e=a*l,n=a*u,r=o*l,i=o*u;t[0]=s*l,t[4]=r*c-n,t[8]=e*c+i,t[1]=s*u,t[5]=i*c+e,t[9]=n*c-r,t[2]=-c,t[6]=o*s,t[10]=a*s}else if(e.order===`YZX`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=i-e*u,t[8]=r*u+n,t[1]=u,t[5]=a*l,t[9]=-o*l,t[2]=-c*l,t[6]=n*u+r,t[10]=e-i*u}else if(e.order===`XZY`){let e=a*s,n=a*c,r=o*s,i=o*c;t[0]=s*l,t[4]=-u,t[8]=c*l,t[1]=e*u+i,t[5]=a*l,t[9]=n*u-r,t[2]=r*u-n,t[6]=o*l,t[10]=i*u+e}return t[3]=0,t[7]=0,t[11]=0,t[12]=0,t[13]=0,t[14]=0,t[15]=1,this}makeRotationFromQuaternion(e){return this.compose(ur,e,dr)}lookAt(e,t,n){let r=this.elements;return mr.subVectors(e,t),mr.lengthSq()===0&&(mr.z=1),mr.normalize(),fr.crossVectors(n,mr),fr.lengthSq()===0&&(Math.abs(n.z)===1?mr.x+=1e-4:mr.z+=1e-4,mr.normalize(),fr.crossVectors(n,mr)),fr.normalize(),pr.crossVectors(mr,fr),r[0]=fr.x,r[4]=pr.x,r[8]=mr.x,r[1]=fr.y,r[5]=pr.y,r[9]=mr.y,r[2]=fr.z,r[6]=pr.z,r[10]=mr.z,this}multiply(e){return this.multiplyMatrices(this,e)}premultiply(e){return this.multiplyMatrices(e,this)}multiplyMatrices(e,t){let n=e.elements,r=t.elements,i=this.elements,a=n[0],o=n[4],s=n[8],c=n[12],l=n[1],u=n[5],d=n[9],f=n[13],p=n[2],m=n[6],h=n[10],g=n[14],_=n[3],v=n[7],y=n[11],b=n[15],x=r[0],S=r[4],C=r[8],w=r[12],T=r[1],E=r[5],D=r[9],ee=r[13],O=r[2],k=r[6],A=r[10],te=r[14],j=r[3],M=r[7],ne=r[11],re=r[15];return i[0]=a*x+o*T+s*O+c*j,i[4]=a*S+o*E+s*k+c*M,i[8]=a*C+o*D+s*A+c*ne,i[12]=a*w+o*ee+s*te+c*re,i[1]=l*x+u*T+d*O+f*j,i[5]=l*S+u*E+d*k+f*M,i[9]=l*C+u*D+d*A+f*ne,i[13]=l*w+u*ee+d*te+f*re,i[2]=p*x+m*T+h*O+g*j,i[6]=p*S+m*E+h*k+g*M,i[10]=p*C+m*D+h*A+g*ne,i[14]=p*w+m*ee+h*te+g*re,i[3]=_*x+v*T+y*O+b*j,i[7]=_*S+v*E+y*k+b*M,i[11]=_*C+v*D+y*A+b*ne,i[15]=_*w+v*ee+y*te+b*re,this}multiplyScalar(e){let t=this.elements;return t[0]*=e,t[4]*=e,t[8]*=e,t[12]*=e,t[1]*=e,t[5]*=e,t[9]*=e,t[13]*=e,t[2]*=e,t[6]*=e,t[10]*=e,t[14]*=e,t[3]*=e,t[7]*=e,t[11]*=e,t[15]*=e,this}determinant(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[12],a=e[1],o=e[5],s=e[9],c=e[13],l=e[2],u=e[6],d=e[10],f=e[14],p=e[3],m=e[7],h=e[11],g=e[15],_=s*f-c*d,v=o*f-c*u,y=o*d-s*u,b=a*f-c*l,x=a*d-s*l,S=a*u-o*l;return t*(m*_-h*v+g*y)-n*(p*_-h*b+g*x)+r*(p*v-m*b+g*S)-i*(p*y-m*x+h*S)}determinantAffine(){let e=this.elements,t=e[0],n=e[4],r=e[8],i=e[1],a=e[5],o=e[9],s=e[2],c=e[6],l=e[10];return t*(a*l-o*c)-n*(i*l-o*s)+r*(i*c-a*s)}transpose(){let e=this.elements,t;return t=e[1],e[1]=e[4],e[4]=t,t=e[2],e[2]=e[8],e[8]=t,t=e[6],e[6]=e[9],e[9]=t,t=e[3],e[3]=e[12],e[12]=t,t=e[7],e[7]=e[13],e[13]=t,t=e[11],e[11]=e[14],e[14]=t,this}setPosition(e,t,n){let r=this.elements;return e.isVector3?(r[12]=e.x,r[13]=e.y,r[14]=e.z):(r[12]=e,r[13]=t,r[14]=n),this}invert(){let e=this.elements,t=e[0],n=e[1],r=e[2],i=e[3],a=e[4],o=e[5],s=e[6],c=e[7],l=e[8],u=e[9],d=e[10],f=e[11],p=e[12],m=e[13],h=e[14],g=e[15],_=t*o-n*a,v=t*s-r*a,y=t*c-i*a,b=n*s-r*o,x=n*c-i*o,S=r*c-i*s,C=l*m-u*p,w=l*h-d*p,T=l*g-f*p,E=u*h-d*m,D=u*g-f*m,ee=d*g-f*h,O=_*ee-v*D+y*E+b*T-x*w+S*C;if(O===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let k=1/O;return e[0]=(o*ee-s*D+c*E)*k,e[1]=(r*D-n*ee-i*E)*k,e[2]=(m*S-h*x+g*b)*k,e[3]=(d*x-u*S-f*b)*k,e[4]=(s*T-a*ee-c*w)*k,e[5]=(t*ee-r*T+i*w)*k,e[6]=(h*y-p*S-g*v)*k,e[7]=(l*S-d*y+f*v)*k,e[8]=(a*D-o*T+c*C)*k,e[9]=(n*T-t*D-i*C)*k,e[10]=(p*x-m*y+g*_)*k,e[11]=(u*y-l*x-f*_)*k,e[12]=(o*w-a*E-s*C)*k,e[13]=(t*E-n*w+r*C)*k,e[14]=(m*v-p*b-h*_)*k,e[15]=(l*b-u*v+d*_)*k,this}scale(e){let t=this.elements,n=e.x,r=e.y,i=e.z;return t[0]*=n,t[4]*=r,t[8]*=i,t[1]*=n,t[5]*=r,t[9]*=i,t[2]*=n,t[6]*=r,t[10]*=i,t[3]*=n,t[7]*=r,t[11]*=i,this}getMaxScaleOnAxis(){let e=this.elements,t=e[0]*e[0]+e[1]*e[1]+e[2]*e[2],n=e[4]*e[4]+e[5]*e[5]+e[6]*e[6],r=e[8]*e[8]+e[9]*e[9]+e[10]*e[10];return Math.sqrt(Math.max(t,n,r))}makeTranslation(e,t,n){return e.isVector3?this.set(1,0,0,e.x,0,1,0,e.y,0,0,1,e.z,0,0,0,1):this.set(1,0,0,e,0,1,0,t,0,0,1,n,0,0,0,1),this}makeRotationX(e){let t=Math.cos(e),n=Math.sin(e);return this.set(1,0,0,0,0,t,-n,0,0,n,t,0,0,0,0,1),this}makeRotationY(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,0,n,0,0,1,0,0,-n,0,t,0,0,0,0,1),this}makeRotationZ(e){let t=Math.cos(e),n=Math.sin(e);return this.set(t,-n,0,0,n,t,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(e,t){let n=Math.cos(t),r=Math.sin(t),i=1-n,a=e.x,o=e.y,s=e.z,c=i*a,l=i*o;return this.set(c*a+n,c*o-r*s,c*s+r*o,0,c*o+r*s,l*o+n,l*s-r*a,0,c*s-r*o,l*s+r*a,i*s*s+n,0,0,0,0,1),this}makeScale(e,t,n){return this.set(e,0,0,0,0,t,0,0,0,0,n,0,0,0,0,1),this}makeShear(e,t,n,r,i,a){return this.set(1,n,i,0,e,1,a,0,t,r,1,0,0,0,0,1),this}compose(e,t,n){let r=this.elements,i=t._x,a=t._y,o=t._z,s=t._w,c=i+i,l=a+a,u=o+o,d=i*c,f=i*l,p=i*u,m=a*l,h=a*u,g=o*u,_=s*c,v=s*l,y=s*u,b=n.x,x=n.y,S=n.z;return r[0]=(1-(m+g))*b,r[1]=(f+y)*b,r[2]=(p-v)*b,r[3]=0,r[4]=(f-y)*x,r[5]=(1-(d+g))*x,r[6]=(h+_)*x,r[7]=0,r[8]=(p+v)*S,r[9]=(h-_)*S,r[10]=(1-(d+m))*S,r[11]=0,r[12]=e.x,r[13]=e.y,r[14]=e.z,r[15]=1,this}decompose(e,t,n){let r=this.elements;e.x=r[12],e.y=r[13],e.z=r[14];let i=this.determinantAffine();if(i===0)return n.set(1,1,1),t.identity(),this;let a=cr.set(r[0],r[1],r[2]).length(),o=cr.set(r[4],r[5],r[6]).length(),s=cr.set(r[8],r[9],r[10]).length();i<0&&(a=-a),lr.copy(this);let c=1/a,l=1/o,u=1/s;return lr.elements[0]*=c,lr.elements[1]*=c,lr.elements[2]*=c,lr.elements[4]*=l,lr.elements[5]*=l,lr.elements[6]*=l,lr.elements[8]*=u,lr.elements[9]*=u,lr.elements[10]*=u,t.setFromRotationMatrix(lr),n.x=a,n.y=o,n.z=s,this}makePerspective(e,t,n,r,i,a,o=yt,s=!1){let c=this.elements,l=2*i/(t-e),u=2*i/(n-r),d=(t+e)/(t-e),f=(n+r)/(n-r),p,m;if(s)p=i/(a-i),m=a*i/(a-i);else if(o===2e3)p=-(a+i)/(a-i),m=-2*a*i/(a-i);else if(o===2001)p=-a/(a-i),m=-a*i/(a-i);else throw Error(`THREE.Matrix4.makePerspective(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=d,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(e,t,n,r,i,a,o=yt,s=!1){let c=this.elements,l=2/(t-e),u=2/(n-r),d=-(t+e)/(t-e),f=-(n+r)/(n-r),p,m;if(s)p=1/(a-i),m=a/(a-i);else if(o===2e3)p=-2/(a-i),m=-(a+i)/(a-i);else if(o===2001)p=-1/(a-i),m=-i/(a-i);else throw Error(`THREE.Matrix4.makeOrthographic(): Invalid coordinate system: `+o);return c[0]=l,c[4]=0,c[8]=0,c[12]=d,c[1]=0,c[5]=u,c[9]=0,c[13]=f,c[2]=0,c[6]=0,c[10]=p,c[14]=m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(e){let t=this.elements,n=e.elements;for(let e=0;e<16;e++)if(t[e]!==n[e])return!1;return!0}fromArray(e,t=0){for(let n=0;n<16;n++)this.elements[n]=e[n+t];return this}toArray(e=[],t=0){let n=this.elements;return e[t]=n[0],e[t+1]=n[1],e[t+2]=n[2],e[t+3]=n[3],e[t+4]=n[4],e[t+5]=n[5],e[t+6]=n[6],e[t+7]=n[7],e[t+8]=n[8],e[t+9]=n[9],e[t+10]=n[10],e[t+11]=n[11],e[t+12]=n[12],e[t+13]=n[13],e[t+14]=n[14],e[t+15]=n[15],e}},cr=new U,lr=new G,ur=new U(0,0,0),dr=new U(1,1,1),fr=new U,pr=new U,mr=new U,hr=new G,gr=new pn,_r=class e{constructor(t=0,n=0,r=0,i=e.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=n,this._z=r,this._order=i}get x(){return this._x}set x(e){this._x=e,this._onChangeCallback()}get y(){return this._y}set y(e){this._y=e,this._onChangeCallback()}get z(){return this._z}set z(e){this._z=e,this._onChangeCallback()}get order(){return this._order}set order(e){this._order=e,this._onChangeCallback()}set(e,t,n,r=this._order){return this._x=e,this._y=t,this._z=n,this._order=r,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(e){return this._x=e._x,this._y=e._y,this._z=e._z,this._order=e._order,this._onChangeCallback(),this}setFromRotationMatrix(e,t=this._order,n=!0){let r=e.elements,i=r[0],a=r[4],o=r[8],s=r[1],c=r[5],l=r[9],u=r[2],d=r[6],f=r[10];switch(t){case`XYZ`:this._y=Math.asin(V(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-l,f),this._z=Math.atan2(-a,i)):(this._x=Math.atan2(d,c),this._z=0);break;case`YXZ`:this._x=Math.asin(-V(l,-1,1)),Math.abs(l)<.9999999?(this._y=Math.atan2(o,f),this._z=Math.atan2(s,c)):(this._y=Math.atan2(-u,i),this._z=0);break;case`ZXY`:this._x=Math.asin(V(d,-1,1)),Math.abs(d)<.9999999?(this._y=Math.atan2(-u,f),this._z=Math.atan2(-a,c)):(this._y=0,this._z=Math.atan2(s,i));break;case`ZYX`:this._y=Math.asin(-V(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(d,f),this._z=Math.atan2(s,i)):(this._x=0,this._z=Math.atan2(-a,c));break;case`YZX`:this._z=Math.asin(V(s,-1,1)),Math.abs(s)<.9999999?(this._x=Math.atan2(-l,c),this._y=Math.atan2(-u,i)):(this._x=0,this._y=Math.atan2(o,f));break;case`XZY`:this._z=Math.asin(-V(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(d,c),this._y=Math.atan2(o,i)):(this._x=Math.atan2(-l,f),this._y=0);break;default:z(`Euler: .setFromRotationMatrix() encountered an unknown order: `+t)}return this._order=t,n===!0&&this._onChangeCallback(),this}setFromQuaternion(e,t,n){return hr.makeRotationFromQuaternion(e),this.setFromRotationMatrix(hr,t,n)}setFromVector3(e,t=this._order){return this.set(e.x,e.y,e.z,t)}reorder(e){return gr.setFromEuler(this),this.setFromQuaternion(gr,e)}equals(e){return e._x===this._x&&e._y===this._y&&e._z===this._z&&e._order===this._order}fromArray(e){return this._x=e[0],this._y=e[1],this._z=e[2],e[3]!==void 0&&(this._order=e[3]),this._onChangeCallback(),this}toArray(e=[],t=0){return e[t]=this._x,e[t+1]=this._y,e[t+2]=this._z,e[t+3]=this._order,e}_onChange(e){return this._onChangeCallback=e,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};_r.DEFAULT_ORDER=`XYZ`;var vr=class{constructor(){this.mask=1}set(e){this.mask=1<<e>>>0}enable(e){this.mask|=1<<e}enableAll(){this.mask=-1}toggle(e){this.mask^=1<<e}disable(e){this.mask&=~(1<<e)}disableAll(){this.mask=0}test(e){return(this.mask&e.mask)!==0}isEnabled(e){return!!(this.mask&1<<e)}},yr=0,br=new U,xr=new pn,Sr=new G,Cr=new U,wr=new U,Tr=new U,Er=new pn,ei=new U(1,0,0),ti=new U(0,1,0),ni=new U(0,0,1),ri={type:`added`},ii={type:`removed`},ai={type:`childadded`,child:null},oi={type:`childremoved`,child:null},si=!0,ci=!0,li=class e extends Et{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:yr++}),this.uuid=an(),this.name=``,this.type=`Object3D`,this.parent=null,this.children=[],this.up=e.DEFAULT_UP.clone();let t=new U,n=new _r,r=new pn,i=new U(1,1,1);n._onChange(function(){r.setFromEuler(n,!1)}),r._onChange(function(){n.setFromQuaternion(r,void 0,!1)}),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:n},quaternion:{configurable:!0,enumerable:!0,value:r},scale:{configurable:!0,enumerable:!0,value:i},modelViewMatrix:{value:new G},normalMatrix:{value:new W}}),this.matrix=new G,this.matrixWorld=new G,this.matrixAutoUpdate=si,this.matrixWorldAutoUpdate=ci,this.matrixWorldNeedsUpdate=!1,this.layers=new vr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(e){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(e),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(e){return this.quaternion.premultiply(e),this}setRotationFromAxisAngle(e,t){this.quaternion.setFromAxisAngle(e,t)}setRotationFromEuler(e){this.quaternion.setFromEuler(e,!0)}setRotationFromMatrix(e){this.quaternion.setFromRotationMatrix(e)}setRotationFromQuaternion(e){this.quaternion.copy(e)}rotateOnAxis(e,t){return xr.setFromAxisAngle(e,t),this.quaternion.multiply(xr),this}rotateOnWorldAxis(e,t){return xr.setFromAxisAngle(e,t),this.quaternion.premultiply(xr),this}rotateX(e){return this.rotateOnAxis(ei,e)}rotateY(e){return this.rotateOnAxis(ti,e)}rotateZ(e){return this.rotateOnAxis(ni,e)}translateOnAxis(e,t){return br.copy(e).applyQuaternion(this.quaternion),this.position.add(br.multiplyScalar(t)),this}translateX(e){return this.translateOnAxis(ei,e)}translateY(e){return this.translateOnAxis(ti,e)}translateZ(e){return this.translateOnAxis(ni,e)}localToWorld(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(this.matrixWorld)}worldToLocal(e){return this.updateWorldMatrix(!0,!1),e.applyMatrix4(Sr.copy(this.matrixWorld).invert())}lookAt(e,t,n){e.isVector3?Cr.copy(e):Cr.set(e,t,n);let r=this.parent;this.updateWorldMatrix(!0,!1),wr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Sr.lookAt(wr,Cr,this.up):Sr.lookAt(Cr,wr,this.up),this.quaternion.setFromRotationMatrix(Sr),r&&(Sr.extractRotation(r.matrixWorld),xr.setFromRotationMatrix(Sr),this.quaternion.premultiply(xr.invert()))}add(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return e===this?B(`Object3D.add: object can't be added as a child of itself.`,e):e&&e.isObject3D?(e.removeFromParent(),e.parent=this,this.children.push(e),e.dispatchEvent(ri),ai.child=e,this.dispatchEvent(ai),ai.child=null):B(`Object3D.add: object not an instance of THREE.Object3D.`,e),this}remove(e){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.remove(arguments[e]);return this}let t=this.children.indexOf(e);return t!==-1&&(e.parent=null,this.children.splice(t,1),e.dispatchEvent(ii),oi.child=e,this.dispatchEvent(oi),oi.child=null),this}removeFromParent(){let e=this.parent;return e!==null&&e.remove(this),this}clear(){return this.remove(...this.children)}attach(e){return this.updateWorldMatrix(!0,!1),Sr.copy(this.matrixWorld).invert(),e.parent!==null&&(e.parent.updateWorldMatrix(!0,!1),Sr.multiply(e.parent.matrixWorld)),e.applyMatrix4(Sr),e.removeFromParent(),e.parent=this,this.children.push(e),e.updateWorldMatrix(!1,!0),e.dispatchEvent(ri),ai.child=e,this.dispatchEvent(ai),ai.child=null,this}getObjectById(e){return this.getObjectByProperty(`id`,e)}getObjectByName(e){return this.getObjectByProperty(`name`,e)}getObjectByProperty(e,t){if(this[e]===t)return this;for(let n=0,r=this.children.length;n<r;n++){let r=this.children[n].getObjectByProperty(e,t);if(r!==void 0)return r}}getObjectsByProperty(e,t,n=[]){this[e]===t&&n.push(this);let r=this.children;for(let i=0,a=r.length;i<a;i++)r[i].getObjectsByProperty(e,t,n);return n}getWorldPosition(e){return this.updateWorldMatrix(!0,!1),e.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wr,e,Tr),e}getWorldScale(e){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(wr,Er,e),e}getWorldDirection(e){this.updateWorldMatrix(!0,!1);let t=this.matrixWorld.elements;return e.set(t[8],t[9],t[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(e){e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverse(e)}traverseVisible(e){if(this.visible===!1)return;e(this);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].traverseVisible(e)}traverseAncestors(e){let t=this.parent;t!==null&&(e(t),t.traverseAncestors(e))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let e=this.pivot;if(e!==null){let t=e.x,n=e.y,r=e.z,i=this.matrix.elements;i[12]+=t-i[0]*t-i[4]*n-i[8]*r,i[13]+=n-i[1]*t-i[5]*n-i[9]*r,i[14]+=r-i[2]*t-i[6]*n-i[10]*r}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(e){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||e)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,e=!0);let t=this.children;for(let n=0,r=t.length;n<r;n++)t[n].updateMatrixWorld(e)}updateWorldMatrix(e,t,n=!1){let r=this.parent;if(e===!0&&r!==null&&r.updateWorldMatrix(!0,!1)===!0&&(n=!0),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),t===!0){let e=this.children;for(let t=0,r=e.length;t<r;t++)e[t].updateWorldMatrix(!1,!0,n)}return n}toJSON(e){let t=e===void 0||typeof e==`string`,n={};t&&(e={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:`Object`,generator:`Object3D.toJSON`});let r={};r.uuid=this.uuid,r.type=this.type,r.name=this.name,r.castShadow=this.castShadow,r.receiveShadow=this.receiveShadow,r.visible=this.visible,r.frustumCulled=this.frustumCulled,r.renderOrder=this.renderOrder,r.static=this.static,r.matrixAutoUpdate=this.matrixAutoUpdate,r.matrixWorldAutoUpdate=this.matrixWorldAutoUpdate,Object.keys(this.userData).length>0&&(r.userData=this.userData),r.layers=this.layers.mask,r.matrix=this.matrix.toArray(),r.up=this.up.toArray(),this.pivot!==null&&(r.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(r.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(r.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isMesh&&(r.count=this.count),this.isInstancedMesh&&(r.type=`InstancedMesh`,r.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(r.instanceColor=this.instanceColor.toJSON()),this.morphTexture!==null&&(r.morphTexture=this.morphTexture.toJSON(e))),this.isBatchedMesh&&(r.type=`BatchedMesh`,r.perObjectFrustumCulled=this.perObjectFrustumCulled,r.sortObjects=this.sortObjects,r.drawRanges=this._drawRanges,r.reservedRanges=this._reservedRanges,r.geometryInfo=this._geometryInfo.map(e=>({...e,boundingBox:e.boundingBox?e.boundingBox.toJSON():void 0,boundingSphere:e.boundingSphere?e.boundingSphere.toJSON():void 0})),r.instanceInfo=this._instanceInfo.map(e=>({...e})),r.availableInstanceIds=this._availableInstanceIds.slice(),r.availableGeometryIds=this._availableGeometryIds.slice(),r.nextIndexStart=this._nextIndexStart,r.nextVertexStart=this._nextVertexStart,r.geometryCount=this._geometryCount,r.maxInstanceCount=this._maxInstanceCount,r.maxVertexCount=this._maxVertexCount,r.maxIndexCount=this._maxIndexCount,r.geometryInitialized=this._geometryInitialized,r.matricesTexture=this._matricesTexture.toJSON(e),r.indirectTexture=this._indirectTexture.toJSON(e),this._colorsTexture!==null&&(r.colorsTexture=this._colorsTexture.toJSON(e)),this.boundingSphere!==null&&(r.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(r.boundingBox=this.boundingBox.toJSON()));function i(t,n){return t[n.uuid]===void 0&&(t[n.uuid]=n.toJSON(e)),n.uuid}if(this.isScene)this.background&&(this.background.isColor?r.background=this.background.toJSON():this.background.isTexture&&(r.background=this.background.toJSON(e).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(r.environment=this.environment.toJSON(e).uuid);else if(this.isMesh||this.isLine||this.isPoints){r.geometry=i(e.geometries,this.geometry);let t=this.geometry.parameters;if(t!==void 0&&t.shapes!==void 0){let n=t.shapes;if(Array.isArray(n))for(let t=0,r=n.length;t<r;t++){let r=n[t];i(e.shapes,r)}else i(e.shapes,n)}}if(this.isSkinnedMesh&&(r.bindMode=this.bindMode,r.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(i(e.skeletons,this.skeleton),r.skeleton=this.skeleton.uuid)),this.material!==void 0){if(Array.isArray(this.material)){let t=[];for(let n=0,r=this.material.length;n<r;n++)t.push(i(e.materials,this.material[n]));r.material=t}else r.material=i(e.materials,this.material)}if(this.children.length>0){r.children=[];for(let t=0;t<this.children.length;t++)r.children.push(this.children[t].toJSON(e).object)}if(this.animations.length>0){r.animations=[];for(let t=0;t<this.animations.length;t++){let n=this.animations[t];r.animations.push(i(e.animations,n))}}if(t){let t=a(e.geometries),r=a(e.materials),i=a(e.textures),o=a(e.images),s=a(e.shapes),c=a(e.skeletons),l=a(e.animations),u=a(e.nodes);t.length>0&&(n.geometries=t),r.length>0&&(n.materials=r),i.length>0&&(n.textures=i),o.length>0&&(n.images=o),s.length>0&&(n.shapes=s),c.length>0&&(n.skeletons=c),l.length>0&&(n.animations=l),u.length>0&&(n.nodes=u)}return n.object=r,n;function a(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}}clone(e){return new this.constructor().copy(this,e)}copy(e,t=!0){if(this.name=e.name,this.up.copy(e.up),this.position.copy(e.position),this.rotation.order=e.rotation.order,this.quaternion.copy(e.quaternion),this.scale.copy(e.scale),this.pivot=e.pivot===null?null:e.pivot.clone(),this.matrix.copy(e.matrix),this.matrixWorld.copy(e.matrixWorld),this.matrixAutoUpdate=e.matrixAutoUpdate,this.matrixWorldAutoUpdate=e.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=e.matrixWorldNeedsUpdate,this.layers.mask=e.layers.mask,this.visible=e.visible,this.castShadow=e.castShadow,this.receiveShadow=e.receiveShadow,this.frustumCulled=e.frustumCulled,this.renderOrder=e.renderOrder,this.static=e.static,this.animations=e.animations.slice(),this.userData=JSON.parse(JSON.stringify(e.userData)),t===!0)for(let t=0;t<e.children.length;t++){let n=e.children[t];this.add(n.clone())}return this}dispose(){this.dispatchEvent({type:`dispose`})}static get DEFAULT_MATRIX_AUTO_UPDATE(){return wt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),si}static set DEFAULT_MATRIX_AUTO_UPDATE(e){wt(`Object3D: "DEFAULT_MATRIX_AUTO_UPDATE" has been deprecated. Set "matrixAutoUpdate" per object instead.`),si=e}static get DEFAULT_MATRIX_WORLD_AUTO_UPDATE(){return wt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ci}static set DEFAULT_MATRIX_WORLD_AUTO_UPDATE(e){wt(`Object3D: "DEFAULT_MATRIX_WORLD_AUTO_UPDATE" has been deprecated. Set "matrixWorldAutoUpdate" per object instead.`),ci=e}};li.DEFAULT_UP=new U(0,1,0);var ui=class extends li{constructor(){super(),this.isGroup=!0,this.type=`Group`}},di={type:`move`},fi=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ui,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ui,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new U,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new U),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ui,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new U,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new U,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(e){return this._targetRay!==null&&this._targetRay.dispatchEvent(e),this._grip!==null&&this._grip.dispatchEvent(e),this._hand!==null&&this._hand.dispatchEvent(e),this}connect(e){if(e&&e.hand){let t=this._hand;if(t)for(let n of e.hand.values())this._getHandJoint(t,n)}return this.dispatchEvent({type:`connected`,data:e}),this}disconnect(e){return this.dispatchEvent({type:`disconnected`,data:e}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(e,t,n){let r=null,i=null,a=null,o=this._targetRay,s=this._grip,c=this._hand;if(e&&t.session.visibilityState!==`visible-blurred`){if(c&&e.hand){a=!0;for(let r of e.hand.values()){let e=t.getJointPose(r,n),i=this._getHandJoint(c,r);e!==null&&(i.matrix.fromArray(e.transform.matrix),i.matrix.decompose(i.position,i.quaternion,i.scale),i.matrixWorldNeedsUpdate=!0,i.jointRadius=e.radius),i.visible=e!==null}let r=c.joints[`index-finger-tip`],i=c.joints[`thumb-tip`],o=r.position.distanceTo(i.position);c.inputState.pinching&&o>.025?(c.inputState.pinching=!1,this.dispatchEvent({type:`pinchend`,handedness:e.handedness,target:this})):!c.inputState.pinching&&o<=.015&&(c.inputState.pinching=!0,this.dispatchEvent({type:`pinchstart`,handedness:e.handedness,target:this}))}else s!==null&&e.gripSpace&&(i=t.getPose(e.gripSpace,n))!==null&&(s.matrix.fromArray(i.transform.matrix),s.matrix.decompose(s.position,s.quaternion,s.scale),s.matrixWorldNeedsUpdate=!0,i.linearVelocity?(s.hasLinearVelocity=!0,s.linearVelocity.copy(i.linearVelocity)):s.hasLinearVelocity=!1,i.angularVelocity?(s.hasAngularVelocity=!0,s.angularVelocity.copy(i.angularVelocity)):s.hasAngularVelocity=!1,s.eventsEnabled&&s.dispatchEvent({type:`gripUpdated`,data:e,target:this}));o!==null&&((r=t.getPose(e.targetRaySpace,n))===null&&i!==null&&(r=i),r!==null&&(o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,r.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(r.linearVelocity)):o.hasLinearVelocity=!1,r.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(r.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(di)))}return o!==null&&(o.visible=r!==null),s!==null&&(s.visible=i!==null),c!==null&&(c.visible=a!==null),this}_getHandJoint(e,t){if(e.joints[t.jointName]===void 0){let n=new ui;n.matrixAutoUpdate=!1,n.visible=!1,e.joints[t.jointName]=n,e.add(n)}return e.joints[t.jointName]}},pi={aliceblue:0xf0f8ff,antiquewhite:0xfaebd7,aqua:65535,aquamarine:8388564,azure:0xf0ffff,beige:0xf5f5dc,bisque:0xffe4c4,black:0,blanchedalmond:0xffebcd,blue:255,blueviolet:9055202,brown:0xa52a2a,burlywood:0xdeb887,cadetblue:6266528,chartreuse:8388352,chocolate:0xd2691e,coral:0xff7f50,cornflowerblue:6591981,cornsilk:0xfff8dc,crimson:0xdc143c,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:0xb8860b,darkgray:0xa9a9a9,darkgreen:25600,darkgrey:0xa9a9a9,darkkhaki:0xbdb76b,darkmagenta:9109643,darkolivegreen:5597999,darkorange:0xff8c00,darkorchid:0x9932cc,darkred:9109504,darksalmon:0xe9967a,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:0xff1493,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:0xb22222,floralwhite:0xfffaf0,forestgreen:2263842,fuchsia:0xff00ff,gainsboro:0xdcdcdc,ghostwhite:0xf8f8ff,gold:0xffd700,goldenrod:0xdaa520,gray:8421504,green:32768,greenyellow:0xadff2f,grey:8421504,honeydew:0xf0fff0,hotpink:0xff69b4,indianred:0xcd5c5c,indigo:4915330,ivory:0xfffff0,khaki:0xf0e68c,lavender:0xe6e6fa,lavenderblush:0xfff0f5,lawngreen:8190976,lemonchiffon:0xfffacd,lightblue:0xadd8e6,lightcoral:0xf08080,lightcyan:0xe0ffff,lightgoldenrodyellow:0xfafad2,lightgray:0xd3d3d3,lightgreen:9498256,lightgrey:0xd3d3d3,lightpink:0xffb6c1,lightsalmon:0xffa07a,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:0xb0c4de,lightyellow:0xffffe0,lime:65280,limegreen:3329330,linen:0xfaf0e6,magenta:0xff00ff,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:0xba55d3,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:0xc71585,midnightblue:1644912,mintcream:0xf5fffa,mistyrose:0xffe4e1,moccasin:0xffe4b5,navajowhite:0xffdead,navy:128,oldlace:0xfdf5e6,olive:8421376,olivedrab:7048739,orange:0xffa500,orangered:0xff4500,orchid:0xda70d6,palegoldenrod:0xeee8aa,palegreen:0x98fb98,paleturquoise:0xafeeee,palevioletred:0xdb7093,papayawhip:0xffefd5,peachpuff:0xffdab9,peru:0xcd853f,pink:0xffc0cb,plum:0xdda0dd,powderblue:0xb0e0e6,purple:8388736,rebeccapurple:6697881,red:0xff0000,rosybrown:0xbc8f8f,royalblue:4286945,saddlebrown:9127187,salmon:0xfa8072,sandybrown:0xf4a460,seagreen:3050327,seashell:0xfff5ee,sienna:0xa0522d,silver:0xc0c0c0,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:0xfffafa,springgreen:65407,steelblue:4620980,tan:0xd2b48c,teal:32896,thistle:0xd8bfd8,tomato:0xff6347,turquoise:4251856,violet:0xee82ee,wheat:0xf5deb3,white:0xffffff,whitesmoke:0xf5f5f5,yellow:0xffff00,yellowgreen:0x9acd32},mi={h:0,s:0,l:0},hi={h:0,s:0,l:0};function gi(e,t,n){return n<0&&(n+=1),n>1&&--n,n<1/6?e+(t-e)*6*n:n<.5?t:n<2/3?e+(t-e)*6*(2/3-n):e}var K=class{constructor(e,t,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(e,t,n)}set(e,t,n){return t===void 0&&n===void 0?e&&e.isColor?this.copy(e):typeof e==`number`?this.setHex(e):typeof e==`string`&&this.setStyle(e):this.setRGB(e,t,n),this}setScalar(e){return this.r=e,this.g=e,this.b=e,this}setHex(e,t=pt){return e=Math.floor(e),this.r=(e>>16&255)/255,this.g=(e>>8&255)/255,this.b=(e&255)/255,yn.colorSpaceToWorking(this,t),this}setRGB(e,t,n,r=yn.workingColorSpace){return this.r=e,this.g=t,this.b=n,yn.colorSpaceToWorking(this,r),this}setHSL(e,t,n,r=yn.workingColorSpace){if(e=on(e,1),t=V(t,0,1),n=V(n,0,1),t===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+t):n+t-n*t,i=2*n-r;this.r=gi(i,r,e+1/3),this.g=gi(i,r,e),this.b=gi(i,r,e-1/3)}return yn.colorSpaceToWorking(this,r),this}setStyle(e,t=pt){function n(t){t!==void 0&&parseFloat(t)<1&&z(`Color: Alpha component of `+e+` will be ignored.`)}let r;if(r=/^(\w+)\(([^\)]*)\)/.exec(e)){let i,a=r[1],o=r[2];switch(a){case`rgb`:case`rgba`:if(i=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(255,parseInt(i[1],10))/255,Math.min(255,parseInt(i[2],10))/255,Math.min(255,parseInt(i[3],10))/255,t);if(i=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setRGB(Math.min(100,parseFloat(i[1]))/100,Math.min(100,parseFloat(i[2]))/100,Math.min(100,parseFloat(i[3]))/100,t);break;case`hsl`:case`hsla`:if(i=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(i[4]),this.setHSL(parseFloat(i[1])/360,parseFloat(i[2])/100,parseFloat(i[3])/100,t);break;default:z(`Color: Unknown color model `+e)}}else if(r=/^\#([A-Fa-f\d]+)$/.exec(e)){let n=r[1],i=n.length;if(i===3)return this.setRGB(parseInt(n.charAt(0),16)/15,parseInt(n.charAt(1),16)/15,parseInt(n.charAt(2),16)/15,t);if(i===6)return this.setHex(parseInt(n,16),t);z(`Color: Invalid hex color `+e)}else if(e&&e.length>0)return this.setColorName(e,t);return this}setColorName(e,t=pt){let n=pi[e.toLowerCase()];return n===void 0?z(`Color: Unknown color `+e):this.setHex(n,t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(e){return this.r=e.r,this.g=e.g,this.b=e.b,this}copySRGBToLinear(e){return this.r=bn(e.r),this.g=bn(e.g),this.b=bn(e.b),this}copyLinearToSRGB(e){return this.r=xn(e.r),this.g=xn(e.g),this.b=xn(e.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(e=pt){return yn.workingToColorSpace(_i.copy(this),e),Math.round(V(_i.r*255,0,255))*65536+Math.round(V(_i.g*255,0,255))*256+Math.round(V(_i.b*255,0,255))}getHexString(e=pt){return(`000000`+this.getHex(e).toString(16)).slice(-6)}getHSL(e,t=yn.workingColorSpace){yn.workingToColorSpace(_i.copy(this),t);let n=_i.r,r=_i.g,i=_i.b,a=Math.max(n,r,i),o=Math.min(n,r,i),s,c,l=(o+a)/2;if(o===a)c=s=0;else{let e=a-o;switch(c=l<=.5?e/(a+o):e/(2-a-o),a){case n:s=(r-i)/e+(r<i?6:0);break;case r:s=(i-n)/e+2;break;case i:s=(n-r)/e+4}s/=6}return e.h=s,e.s=c,e.l=l,e}getRGB(e,t=yn.workingColorSpace){return yn.workingToColorSpace(_i.copy(this),t),e.r=_i.r,e.g=_i.g,e.b=_i.b,e}getStyle(e=pt){yn.workingToColorSpace(_i.copy(this),e);let t=_i.r,n=_i.g,r=_i.b;return e===`srgb`?`rgb(${Math.round(t*255)},${Math.round(n*255)},${Math.round(r*255)})`:`color(${e} ${t.toFixed(3)} ${n.toFixed(3)} ${r.toFixed(3)})`}offsetHSL(e,t,n){return this.getHSL(mi),this.setHSL(mi.h+e,mi.s+t,mi.l+n)}add(e){return this.r+=e.r,this.g+=e.g,this.b+=e.b,this}addColors(e,t){return this.r=e.r+t.r,this.g=e.g+t.g,this.b=e.b+t.b,this}addScalar(e){return this.r+=e,this.g+=e,this.b+=e,this}sub(e){return this.r=Math.max(0,this.r-e.r),this.g=Math.max(0,this.g-e.g),this.b=Math.max(0,this.b-e.b),this}multiply(e){return this.r*=e.r,this.g*=e.g,this.b*=e.b,this}multiplyScalar(e){return this.r*=e,this.g*=e,this.b*=e,this}lerp(e,t){return this.r+=(e.r-this.r)*t,this.g+=(e.g-this.g)*t,this.b+=(e.b-this.b)*t,this}lerpColors(e,t,n){return this.r=e.r+(t.r-e.r)*n,this.g=e.g+(t.g-e.g)*n,this.b=e.b+(t.b-e.b)*n,this}lerpHSL(e,t){this.getHSL(mi),e.getHSL(hi),mi.s===0&&(mi.h=hi.h),hi.s===0&&(hi.h=mi.h);let n=sn(mi.h,hi.h,t),r=sn(mi.s,hi.s,t),i=sn(mi.l,hi.l,t);return this.setHSL(n,r,i),this}setFromVector3(e){return this.r=e.x,this.g=e.y,this.b=e.z,this}applyMatrix3(e){let t=this.r,n=this.g,r=this.b,i=e.elements;return this.r=i[0]*t+i[3]*n+i[6]*r,this.g=i[1]*t+i[4]*n+i[7]*r,this.b=i[2]*t+i[5]*n+i[8]*r,this}equals(e){return e.r===this.r&&e.g===this.g&&e.b===this.b}fromArray(e,t=0){return this.r=e[t],this.g=e[t+1],this.b=e[t+2],this}toArray(e=[],t=0){return e[t]=this.r,e[t+1]=this.g,e[t+2]=this.b,e}fromBufferAttribute(e,t){return this.r=e.getX(t),this.g=e.getY(t),this.b=e.getZ(t),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},_i=new K;K.NAMES=pi;var vi=class e{constructor(e,t=1,n=1e3){this.isFog=!0,this.name=``,this.color=new K(e),this.near=t,this.far=n}clone(){return new e(this.color,this.near,this.far)}toJSON(){return{type:`Fog`,name:this.name,color:this.color.getHex(),near:this.near,far:this.far}}},yi=class extends li{constructor(){super(),this.isScene=!0,this.type=`Scene`,this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new _r,this.environmentIntensity=1,this.environmentRotation=new _r,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}copy(e,t){return super.copy(e,t),this.background=e.background===null?null:e.background.clone(),this.environment=e.environment===null?null:e.environment.clone(),this.fog=e.fog===null?null:e.fog.clone(),this.backgroundBlurriness=e.backgroundBlurriness,this.backgroundIntensity=e.backgroundIntensity,this.backgroundRotation.copy(e.backgroundRotation),this.environmentIntensity=e.environmentIntensity,this.environmentRotation.copy(e.environmentRotation),this.overrideMaterial=e.overrideMaterial===null?null:e.overrideMaterial.clone(),this.matrixAutoUpdate=e.matrixAutoUpdate,this}toJSON(e){let t=super.toJSON(e);return this.fog!==null&&(t.object.fog=this.fog.toJSON()),t.object.backgroundBlurriness=this.backgroundBlurriness,t.object.backgroundIntensity=this.backgroundIntensity,t.object.backgroundRotation=this.backgroundRotation.toArray(),t.object.environmentIntensity=this.environmentIntensity,t.object.environmentRotation=this.environmentRotation.toArray(),t}},bi=new U,xi=new U,Si=new U,Ci=new U,wi=new U,Ti=new U,Ei=new U,ea=new U,ta=new U,na=new U,ra=new rr,ia=new rr,aa=new rr,oa=class e{constructor(e=new U,t=new U,n=new U){this.a=e,this.b=t,this.c=n}static getNormal(e,t,n,r){r.subVectors(n,t),bi.subVectors(e,t),r.cross(bi);let i=r.lengthSq();return i>0?r.multiplyScalar(1/Math.sqrt(i)):r.set(0,0,0)}static getBarycoord(e,t,n,r,i){bi.subVectors(r,t),xi.subVectors(n,t),Si.subVectors(e,t);let a=bi.dot(bi),o=bi.dot(xi),s=bi.dot(Si),c=xi.dot(xi),l=xi.dot(Si),u=a*c-o*o;if(u===0)return i.set(0,0,0),null;let d=1/u,f=(c*s-o*l)*d,p=(a*l-o*s)*d;return i.set(1-f-p,p,f)}static containsPoint(e,t,n,r){return this.getBarycoord(e,t,n,r,Ci)!==null&&Ci.x>=0&&Ci.y>=0&&Ci.x+Ci.y<=1}static getInterpolation(e,t,n,r,i,a,o,s){return this.getBarycoord(e,t,n,r,Ci)===null?(s.x=0,s.y=0,`z`in s&&(s.z=0),`w`in s&&(s.w=0),null):(s.setScalar(0),s.addScaledVector(i,Ci.x),s.addScaledVector(a,Ci.y),s.addScaledVector(o,Ci.z),s)}static getInterpolatedAttribute(e,t,n,r,i,a){return ra.setScalar(0),ia.setScalar(0),aa.setScalar(0),ra.fromBufferAttribute(e,t),ia.fromBufferAttribute(e,n),aa.fromBufferAttribute(e,r),a.setScalar(0),a.addScaledVector(ra,i.x),a.addScaledVector(ia,i.y),a.addScaledVector(aa,i.z),a}static isFrontFacing(e,t,n,r){return bi.subVectors(n,t),xi.subVectors(e,t),bi.cross(xi).dot(r)<0}set(e,t,n){return this.a.copy(e),this.b.copy(t),this.c.copy(n),this}setFromPointsAndIndices(e,t,n,r){return this.a.copy(e[t]),this.b.copy(e[n]),this.c.copy(e[r]),this}setFromAttributeAndIndices(e,t,n,r){return this.a.fromBufferAttribute(e,t),this.b.fromBufferAttribute(e,n),this.c.fromBufferAttribute(e,r),this}clone(){return new this.constructor().copy(this)}copy(e){return this.a.copy(e.a),this.b.copy(e.b),this.c.copy(e.c),this}getArea(){return bi.subVectors(this.c,this.b),xi.subVectors(this.a,this.b),bi.cross(xi).length()*.5}getMidpoint(e){return e.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return e.getNormal(this.a,this.b,this.c,t)}getPlane(e){return e.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,n){return e.getBarycoord(t,this.a,this.b,this.c,n)}getInterpolation(t,n,r,i,a){return e.getInterpolation(t,this.a,this.b,this.c,n,r,i,a)}containsPoint(t){return e.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return e.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(e){return e.intersectsTriangle(this)}closestPointToPoint(e,t){let n=this.a,r=this.b,i=this.c,a,o;wi.subVectors(r,n),Ti.subVectors(i,n),ea.subVectors(e,n);let s=wi.dot(ea),c=Ti.dot(ea);if(s<=0&&c<=0)return t.copy(n);ta.subVectors(e,r);let l=wi.dot(ta),u=Ti.dot(ta);if(l>=0&&u<=l)return t.copy(r);let d=s*u-l*c;if(d<=0&&s>=0&&l<=0&&s-l>0)return a=s/(s-l),t.copy(n).addScaledVector(wi,a);na.subVectors(e,i);let f=wi.dot(na),p=Ti.dot(na);if(p>=0&&f<=p)return t.copy(i);let m=f*c-s*p;if(m<=0&&c>=0&&p<=0)return o=c/(c-p),t.copy(n).addScaledVector(Ti,o);let h=l*p-f*u;if(h<=0&&u-l>=0&&f-p>=0)return Ei.subVectors(i,r),o=(u-l)/(u-l+(f-p)),t.copy(r).addScaledVector(Ei,o);let g=1/(h+m+d);return a=m*g,o=d*g,t.copy(n).addScaledVector(wi,a).addScaledVector(Ti,o)}equals(e){return e.a.equals(this.a)&&e.b.equals(this.b)&&e.c.equals(this.c)}},sa=class{constructor(e=new U(1/0,1/0,1/0),t=new U(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=e,this.max=t}set(e,t){return this.min.copy(e),this.max.copy(t),this}setFromArray(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t+=3)this.expandByPoint(la.fromArray(e,t));return this}setFromBufferAttribute(e){this.makeEmpty();for(let t=0,n=e.count;t<n;t++)this.expandByPoint(la.fromBufferAttribute(e,t));return this}setFromPoints(e){this.makeEmpty();for(let t=0,n=e.length;t<n;t++)this.expandByPoint(e[t]);return this}setFromCenterAndSize(e,t){let n=la.copy(t).multiplyScalar(.5);return this.min.copy(e).sub(n),this.max.copy(e).add(n),this}setFromObject(e,t=!1){return this.makeEmpty(),this.expandByObject(e,t)}clone(){return new this.constructor().copy(this)}copy(e){return this.min.copy(e.min),this.max.copy(e.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(e){return this.isEmpty()?e.set(0,0,0):e.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(e){return this.isEmpty()?e.set(0,0,0):e.subVectors(this.max,this.min)}expandByPoint(e){return this.min.min(e),this.max.max(e),this}expandByVector(e){return this.min.sub(e),this.max.add(e),this}expandByScalar(e){return this.min.addScalar(-e),this.max.addScalar(e),this}expandByObject(e,t=!1){e.updateWorldMatrix(!1,!1);let n=e.geometry;if(n!==void 0){let r=n.getAttribute(`position`);if(t===!0&&r!==void 0&&e.isInstancedMesh!==!0&&e.isBatchedMesh!==!0)for(let t=0,n=r.count;t<n;t++)e.isMesh===!0?e.getVertexPosition(t,la):la.fromBufferAttribute(r,t),la.applyMatrix4(e.matrixWorld),this.expandByPoint(la);else e.boundingBox===void 0?(n.boundingBox===null&&n.computeBoundingBox(),ua.copy(n.boundingBox)):(e.boundingBox===null&&e.computeBoundingBox(),ua.copy(e.boundingBox)),ua.applyMatrix4(e.matrixWorld),this.union(ua)}let r=e.children;for(let e=0,n=r.length;e<n;e++)this.expandByObject(r[e],t);return this}containsPoint(e){return e.x>=this.min.x&&e.x<=this.max.x&&e.y>=this.min.y&&e.y<=this.max.y&&e.z>=this.min.z&&e.z<=this.max.z}containsBox(e){return this.min.x<=e.min.x&&e.max.x<=this.max.x&&this.min.y<=e.min.y&&e.max.y<=this.max.y&&this.min.z<=e.min.z&&e.max.z<=this.max.z}getParameter(e,t){return t.set((e.x-this.min.x)/(this.max.x-this.min.x),(e.y-this.min.y)/(this.max.y-this.min.y),(e.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(e){return e.max.x>=this.min.x&&e.min.x<=this.max.x&&e.max.y>=this.min.y&&e.min.y<=this.max.y&&e.max.z>=this.min.z&&e.min.z<=this.max.z}intersectsSphere(e){return!e.isEmpty()&&(this.clampPoint(e.center,la),la.distanceToSquared(e.center)<=e.radius*e.radius)}intersectsPlane(e){let t,n;return e.normal.x>0?(t=e.normal.x*this.min.x,n=e.normal.x*this.max.x):(t=e.normal.x*this.max.x,n=e.normal.x*this.min.x),e.normal.y>0?(t+=e.normal.y*this.min.y,n+=e.normal.y*this.max.y):(t+=e.normal.y*this.max.y,n+=e.normal.y*this.min.y),e.normal.z>0?(t+=e.normal.z*this.min.z,n+=e.normal.z*this.max.z):(t+=e.normal.z*this.max.z,n+=e.normal.z*this.min.z),t<=-e.constant&&n>=-e.constant}intersectsTriangle(e){if(this.isEmpty()||(this.getCenter(_a),va.subVectors(this.max,_a),da.subVectors(e.a,_a),fa.subVectors(e.b,_a),pa.subVectors(e.c,_a),!Sa(xa,da,fa,pa,va)))return!1;ma.subVectors(fa,da),ha.subVectors(pa,fa),ga.subVectors(da,pa);let t=[0,-ma.z,ma.y,0,-ha.z,ha.y,0,-ga.z,ga.y,ma.z,0,-ma.x,ha.z,0,-ha.x,ga.z,0,-ga.x,-ma.y,ma.x,0,-ha.y,ha.x,0,-ga.y,ga.x,0];return Sa(t,da,fa,pa,va)?(ya.crossVectors(ma,ha),t=[ya.x,ya.y,ya.z],Sa(t,da,fa,pa,va)):!1}clampPoint(e,t){return t.copy(e).clamp(this.min,this.max)}distanceToPoint(e){return this.clampPoint(e,la).distanceTo(e)}getBoundingSphere(e){return this.isEmpty()?e.makeEmpty():(this.getCenter(e.center),e.radius=this.getSize(la).length()*.5),e}intersect(e){return this.min.max(e.min),this.max.min(e.max),this.isEmpty()&&this.makeEmpty(),this}union(e){return this.min.min(e.min),this.max.max(e.max),this}applyMatrix4(e){return this.isEmpty()||(ca[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(e),ca[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(e),ca[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(e),ca[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(e),ca[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(e),ca[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(e),ca[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(e),ca[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(e),this.setFromPoints(ca)),this}translate(e){return this.min.add(e),this.max.add(e),this}equals(e){return e.min.equals(this.min)&&e.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(e){return this.min.fromArray(e.min),this.max.fromArray(e.max),this}},ca=[new U,new U,new U,new U,new U,new U,new U,new U],la=new U,ua=new sa,da=new U,fa=new U,pa=new U,ma=new U,ha=new U,ga=new U,_a=new U,va=new U,ya=new U,ba=new U,xa=[1,0,0,0,1,0,0,0,1];function Sa(e,t,n,r,i){for(let a=0,o=e.length-3;a<=o;a+=3){ba.fromArray(e,a);let o=i.x*Math.abs(ba.x)+i.y*Math.abs(ba.y)+i.z*Math.abs(ba.z),s=t.dot(ba),c=n.dot(ba),l=r.dot(ba);if(Math.max(-Math.max(s,c,l),Math.min(s,c,l))>o)return!1}return!0}var Ca=new U,wa=new H,Ta=0,Ea=class extends Et{constructor(e,t,n=!1){if(super(),Array.isArray(e))throw TypeError(`THREE.BufferAttribute: array should be a Typed Array.`);this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:Ta++}),this.name=``,this.array=e,this.itemSize=t,this.count=e===void 0?0:e.length/t,this.normalized=n,this.usage=_t,this.updateRanges=[],this.gpuType=g,this.version=0,this._normalizationScale=e===void 0?void 0:ln(e)}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.name=e.name,this.array=new e.array.constructor(e.array),this.itemSize=e.itemSize,this.count=e.count,this.normalized=e.normalized,this.usage=e.usage,this.gpuType=e.gpuType,this._normalizationScale=e._normalizationScale,this}copyAt(e,t,n){e*=this.itemSize,n*=t.itemSize;for(let r=0,i=this.itemSize;r<i;r++)this.array[e+r]=t.array[n+r];return this}copyArray(e){return this.array.set(e),this}applyMatrix3(e){if(this.itemSize===2)for(let t=0,n=this.count;t<n;t++)wa.fromBufferAttribute(this,t),wa.applyMatrix3(e),this.setXY(t,wa.x,wa.y);else if(this.itemSize===3)for(let t=0,n=this.count;t<n;t++)Ca.fromBufferAttribute(this,t),Ca.applyMatrix3(e),this.setXYZ(t,Ca.x,Ca.y,Ca.z);return this}applyMatrix4(e){for(let t=0,n=this.count;t<n;t++)Ca.fromBufferAttribute(this,t),Ca.applyMatrix4(e),this.setXYZ(t,Ca.x,Ca.y,Ca.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)Ca.fromBufferAttribute(this,t),Ca.applyNormalMatrix(e),this.setXYZ(t,Ca.x,Ca.y,Ca.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)Ca.fromBufferAttribute(this,t),Ca.transformDirection(e),this.setXYZ(t,Ca.x,Ca.y,Ca.z);return this}set(e,t=0){return this.array.set(e,t),this}getComponent(e,t){let n=this.array[e*this.itemSize+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.array[e*this.itemSize+t]=n,this}getX(e){let t=this.array[e*this.itemSize];return this.normalized&&(t=this._denormalize(t)),t}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize]=t,this}getY(e){let t=this.array[e*this.itemSize+1];return this.normalized&&(t=this._denormalize(t)),t}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+1]=t,this}getZ(e){let t=this.array[e*this.itemSize+2];return this.normalized&&(t=this._denormalize(t)),t}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+2]=t,this}getW(e){let t=this.array[e*this.itemSize+3];return this.normalized&&(t=this._denormalize(t)),t}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.array[e*this.itemSize+3]=t,this}setXY(e,t,n){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.array[e+0]=t,this.array[e+1]=n,this}setXYZ(e,t,n,r){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e*=this.itemSize,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.array[e+0]=t,this.array[e+1]=n,this.array[e+2]=r,this.array[e+3]=i,this}onUpload(e){return this.onUploadCallback=e,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let e={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return e.name=this.name,e.usage=this.usage,e.gpuType=this.gpuType,e}dispose(){this.dispatchEvent({type:`dispose`})}_denormalize(e){let t=this._normalizationScale;return t===void 0?un(e,this.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?dn(e,this.array):Math.round(e*t)}},eo=class extends Ea{constructor(e,t,n){super(new Uint16Array(e),t,n)}},to=class extends Ea{constructor(e,t,n){super(new Uint32Array(e),t,n)}},q=class extends Ea{constructor(e,t,n){super(new Float32Array(e),t,n)}},no=new sa,ro=new U,io=new U,ao=class{constructor(e=new U,t=-1){this.isSphere=!0,this.center=e,this.radius=t}set(e,t){return this.center.copy(e),this.radius=t,this}setFromPoints(e,t){let n=this.center;t===void 0?no.setFromPoints(e).getCenter(n):n.copy(t);let r=0;for(let t=0,i=e.length;t<i;t++)r=Math.max(r,n.distanceToSquared(e[t]));return this.radius=Math.sqrt(r),this}copy(e){return this.center.copy(e.center),this.radius=e.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(e){return this.radius>=0&&e.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(e){return e.distanceTo(this.center)-this.radius}intersectsSphere(e){if(this.isEmpty()||e.isEmpty())return!1;let t=this.radius+e.radius;return e.center.distanceToSquared(this.center)<=t*t}intersectsBox(e){return e.intersectsSphere(this)}intersectsPlane(e){return Math.abs(e.distanceToPoint(this.center))<=this.radius}clampPoint(e,t){let n=this.center.distanceToSquared(e);return t.copy(e),n>this.radius*this.radius&&(t.sub(this.center).normalize(),t.multiplyScalar(this.radius).add(this.center)),t}getBoundingBox(e){return this.isEmpty()?e.makeEmpty():(e.set(this.center,this.center),e.expandByScalar(this.radius)),e}applyMatrix4(e){return this.center.applyMatrix4(e),this.radius*=e.getMaxScaleOnAxis(),this}translate(e){return this.center.add(e),this}expandByPoint(e){if(this.isEmpty())return this.center.copy(e),this.radius=0,this;ro.subVectors(e,this.center);let t=ro.lengthSq();if(t>this.radius*this.radius){let e=Math.sqrt(t),n=(e-this.radius)*.5;this.center.addScaledVector(ro,n/e),this.radius+=n}return this}union(e){return e.isEmpty()||(this.isEmpty()?this.copy(e):this.center.equals(e.center)===!0?this.radius=Math.max(this.radius,e.radius):(io.subVectors(e.center,this.center).setLength(e.radius),this.expandByPoint(ro.copy(e.center).add(io)),this.expandByPoint(ro.copy(e.center).sub(io)))),this}equals(e){return e.center.equals(this.center)&&e.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(e){return this.radius=e.radius,this.center.fromArray(e.center),this}},oo=0,so=new G,co=new li,lo=new U,uo=new sa,fo=new sa,po=new U,mo=new U,ho=new U,go=class e extends Et{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:oo++}),this.uuid=an(),this.name=``,this.type=`BufferGeometry`,this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(e){return this.index=Array.isArray(e)?new(function(e){for(let t=e.length-1;t>=0;--t)if(e[t]>=65535)return!0;return!1}(e)?to:eo)(e,1):e,this}setIndirect(e,t=0){return this.indirect=e,this.indirectOffset=t,this}getIndirect(){return this.indirect}getAttribute(e){return this.attributes[e]}setAttribute(e,t){return this.attributes[e]=t,this}deleteAttribute(e){return delete this.attributes[e],this}hasAttribute(e){return this.attributes[e]!==void 0}addGroup(e,t,n=0){this.groups.push({start:e,count:t,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(e,t){this.drawRange.start=e,this.drawRange.count=t}applyMatrix4(e){let t=this.attributes.position;t!==void 0&&(t.applyMatrix4(e),t.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let t=new W().getNormalMatrix(e);n.applyNormalMatrix(t),n.needsUpdate=!0}let r=this.attributes.tangent;return r!==void 0&&(r.transformDirection(e),r.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(e){return so.makeRotationFromQuaternion(e),this.applyMatrix4(so),this}rotateX(e){return so.makeRotationX(e),this.applyMatrix4(so),this}rotateY(e){return so.makeRotationY(e),this.applyMatrix4(so),this}rotateZ(e){return so.makeRotationZ(e),this.applyMatrix4(so),this}translate(e,t,n){return so.makeTranslation(e,t,n),this.applyMatrix4(so),this}scale(e,t,n){return so.makeScale(e,t,n),this.applyMatrix4(so),this}lookAt(e){return co.lookAt(e),co.updateMatrix(),this.applyMatrix4(co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(lo).negate(),this.translate(lo.x,lo.y,lo.z),this}setFromPoints(e){let t=this.getAttribute(`position`);if(t===void 0){let t=[];for(let n=0,r=e.length;n<r;n++){let r=e[n];t.push(r.x,r.y,r.z||0)}this.setAttribute(`position`,new q(t,3))}else{let n=Math.min(e.length,t.count);for(let r=0;r<n;r++){let n=e[r];t.setXYZ(r,n.x,n.y,n.z||0)}e.length>t.count&&z(`BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry.`),t.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new sa);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.`,this),this.boundingBox.set(new U(-1/0,-1/0,-1/0),new U(1/0,1/0,1/0));else{if(e!==void 0){if(this.boundingBox.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];uo.setFromBufferAttribute(n),this.morphTargetsRelative?(mo.addVectors(this.boundingBox.min,uo.min),ho.addVectors(this.boundingBox.max,uo.max),this.boundingBox.expandByPoint(mo),this.boundingBox.expandByPoint(ho)):(this.boundingBox.expandByPoint(uo.min),this.boundingBox.expandByPoint(uo.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&B(`BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.`,this)}}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ao);let e=this.attributes.position,t=this.morphAttributes.position;if(e&&e.isGLBufferAttribute)B(`BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.`,this),this.boundingSphere.set(new U,1/0);else if(e){let n=this.boundingSphere.center;if(uo.setFromBufferAttribute(e),t)for(let e=0,n=t.length;e<n;e++){let n=t[e];fo.setFromBufferAttribute(n),this.morphTargetsRelative?(mo.addVectors(uo.min,fo.min),ho.addVectors(uo.max,fo.max),uo.expandByPoint(mo),uo.expandByPoint(ho)):(uo.expandByPoint(fo.min),uo.expandByPoint(fo.max))}uo.getCenter(n);let r=0;for(let t=0,i=e.count;t<i;t++)po.fromBufferAttribute(e,t),r=Math.max(r,n.distanceToSquared(po));if(t)for(let i=0,a=t.length;i<a;i++){let a=t[i],o=this.morphTargetsRelative;for(let t=0,i=a.count;t<i;t++)po.fromBufferAttribute(a,t),o&&(lo.fromBufferAttribute(e,t),po.add(lo)),r=Math.max(r,n.distanceToSquared(po))}this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&B(`BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.`,this)}}computeTangents(){let e=this.index,t=this.attributes;if(e===null||t.position===void 0||t.normal===void 0||t.uv===void 0){B(`BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)`);return}let n=t.position,r=t.normal,i=t.uv,a=this.getAttribute(`tangent`);(a===void 0||a.count!==n.count)&&(a=new Ea(new Float32Array(4*n.count),4),this.setAttribute(`tangent`,a));let o=[],s=[],c=new Uint8Array(n.count);for(let e=0;e<n.count;e++)o[e]=new U,s[e]=new U;let l=new U,u=new U,d=new U,f=new H,p=new H,m=new H,h=new U,g=new U;function _(e,t,r){c[e]=c[t]=c[r]=1,l.fromBufferAttribute(n,e),u.fromBufferAttribute(n,t),d.fromBufferAttribute(n,r),f.fromBufferAttribute(i,e),p.fromBufferAttribute(i,t),m.fromBufferAttribute(i,r),u.sub(l),d.sub(l),p.sub(f),m.sub(f);let a=1/(p.x*m.y-m.x*p.y);isFinite(a)&&(h.copy(u).multiplyScalar(m.y).addScaledVector(d,-p.y).multiplyScalar(a),g.copy(d).multiplyScalar(p.x).addScaledVector(u,-m.x).multiplyScalar(a),o[e].add(h),o[t].add(h),o[r].add(h),s[e].add(g),s[t].add(g),s[r].add(g))}let v=this.groups;v.length===0&&(v=[{start:0,count:e.count}]);for(let t=0,n=v.length;t<n;++t){let n=v[t],r=n.start,i=n.count;for(let t=r,n=Math.min(e.count,r+i);t<n;t+=3)_(e.getX(t+0),e.getX(t+1),e.getX(t+2))}let y=new U,b=new U,x=new U,S=new U;function C(e){x.fromBufferAttribute(r,e),S.copy(x);let t=o[e];y.copy(t),y.sub(x.multiplyScalar(x.dot(t))).normalize(),y.lengthSq()===0&&(Math.abs(S.x)<.9?y.set(1,0,0):y.set(0,1,0),y.crossVectors(S,y).normalize()),b.crossVectors(S,t);let n=b.dot(s[e])<0?-1:1;a.setXYZW(e,y.x,y.y,y.z,n)}for(let e=0,t=n.count;e<t;++e)c[e]&&C(e);this._transformed=!0}computeVertexNormals(){let e=this.index,t=this.getAttribute(`position`);if(t!==void 0){let n=this.getAttribute(`normal`);if(n===void 0||n.count!==t.count)n=new Ea(new Float32Array(t.count*3),3),this.setAttribute(`normal`,n);else for(let e=0,t=n.count;e<t;e++)n.setXYZ(e,0,0,0);let r=new U,i=new U,a=new U,o=new U,s=new U,c=new U,l=new U,u=new U;if(e)for(let d=0,f=e.count;d<f;d+=3){let f=e.getX(d+0),p=e.getX(d+1),m=e.getX(d+2);r.fromBufferAttribute(t,f),i.fromBufferAttribute(t,p),a.fromBufferAttribute(t,m),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),o.fromBufferAttribute(n,f),s.fromBufferAttribute(n,p),c.fromBufferAttribute(n,m),o.add(l),s.add(l),c.add(l),n.setXYZ(f,o.x,o.y,o.z),n.setXYZ(p,s.x,s.y,s.z),n.setXYZ(m,c.x,c.y,c.z)}else for(let e=0,o=t.count;e<o;e+=3)r.fromBufferAttribute(t,e+0),i.fromBufferAttribute(t,e+1),a.fromBufferAttribute(t,e+2),l.subVectors(a,i),u.subVectors(r,i),l.cross(u),n.setXYZ(e+0,l.x,l.y,l.z),n.setXYZ(e+1,l.x,l.y,l.z),n.setXYZ(e+2,l.x,l.y,l.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let e=this.attributes.normal;for(let t=0,n=e.count;t<n;t++)po.fromBufferAttribute(e,t),po.normalize(),e.setXYZ(t,po.x,po.y,po.z)}toNonIndexed(){function t(e,t){let n=e.array,r=e.itemSize,i=e.normalized,a=new n.constructor(t.length*r),o=0,s=0;for(let i=0,c=t.length;i<c;i++){o=e.isInterleavedBufferAttribute?t[i]*e.data.stride+e.offset:t[i]*r;for(let e=0;e<r;e++)a[s++]=n[o++]}return new Ea(a,r,i)}if(this.index===null)return z(`BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed.`),this;let n=new e,r=this.index.array,i=this.attributes;for(let e in i){let a=t(i[e],r);n.setAttribute(e,a)}let a=this.morphAttributes;for(let e in a){let i=[],o=a[e];for(let e=0,n=o.length;e<n;e++){let n=t(o[e],r);i.push(n)}n.morphAttributes[e]=i}n.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let e=0,t=o.length;e<t;e++){let t=o[e];n.addGroup(t.start,t.count,t.materialIndex)}return n}toJSON(){let e={metadata:{version:4.7,type:`BufferGeometry`,generator:`BufferGeometry.toJSON`}};if(e.uuid=this.uuid,e.type=this.parameters!==void 0&&this._transformed===!0?`BufferGeometry`:this.type,e.name=this.name,Object.keys(this.userData).length>0&&(e.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let t=this.parameters;for(let n in t)t[n]!==void 0&&(e[n]=t[n]);return e}e.data={attributes:{}};let t=this.index;t!==null&&(e.data.index={type:t.array.constructor.name,array:Array.prototype.slice.call(t.array)});let n=this.attributes;for(let t in n){let r=n[t];e.data.attributes[t]=r.toJSON(e.data)}let r={},i=!1;for(let t in this.morphAttributes){let n=this.morphAttributes[t],a=[];for(let t=0,r=n.length;t<r;t++){let r=n[t];a.push(r.toJSON(e.data))}a.length>0&&(r[t]=a,i=!0)}i&&(e.data.morphAttributes=r,e.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(e.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(e.data.boundingSphere=o.toJSON()),e}clone(){return new this.constructor().copy(this)}copy(e){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let t={};this.name=e.name;let n=e.index;n!==null&&this.setIndex(n.clone());let r=e.attributes;for(let e in r){let n=r[e];this.setAttribute(e,n.clone(t))}let i=e.morphAttributes;for(let e in i){let n=[],r=i[e];for(let e=0,i=r.length;e<i;e++)n.push(r[e].clone(t));this.morphAttributes[e]=n}this.morphTargetsRelative=e.morphTargetsRelative;let a=e.groups;for(let e=0,t=a.length;e<t;e++){let t=a[e];this.addGroup(t.start,t.count,t.materialIndex)}let o=e.boundingBox;o!==null&&(this.boundingBox=o.clone());let s=e.boundingSphere;return s!==null&&(this.boundingSphere=s.clone()),this.drawRange.start=e.drawRange.start,this.drawRange.count=e.drawRange.count,this.userData=e.userData,this._transformed=e._transformed,this}dispose(){this.dispatchEvent({type:`dispose`})}},_o=class{constructor(e,t){this.isInterleavedBuffer=!0,this.array=e,this.stride=t,this.count=e===void 0?0:e.length/t,this.usage=_t,this.updateRanges=[],this.version=0,this.uuid=an()}onUploadCallback(){}set needsUpdate(e){e===!0&&this.version++}setUsage(e){return this.usage=e,this}addUpdateRange(e,t){this.updateRanges.push({start:e,count:t})}clearUpdateRanges(){this.updateRanges.length=0}copy(e){return this.array=new e.array.constructor(e.array),this.count=e.count,this.stride=e.stride,this.usage=e.usage,this}copyAt(e,t,n){e*=this.stride,n*=t.stride;for(let r=0,i=this.stride;r<i;r++)this.array[e+r]=t.array[n+r];return this}set(e,t=0){return this.array.set(e,t),this}clone(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=vo(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=this.array.slice(0).buffer);let n=new this.array.constructor(e.arrayBuffers[t]),r=new this.constructor(n,this.stride);return r.setUsage(this.usage),r}onUpload(e){return this.onUploadCallback=e,this}toJSON(e){e.arrayBuffers===void 0&&(e.arrayBuffers={});let t=vo(this.array);e.arrayBuffers[t]===void 0&&(e.arrayBuffers[t]=Array.from(new Uint32Array(this.array.slice(0).buffer)));let n={uuid:this.uuid,buffer:t,type:this.array.constructor.name,stride:this.stride};return n.usage=this.usage,n}};function vo(e){return e.buffer._uuid===void 0&&(e.buffer._uuid=an()),e.byteOffset===0&&e.byteLength===e.buffer.byteLength?e.buffer._uuid:e.buffer._uuid+`:`+e.byteOffset+`:`+e.byteLength}var yo=new U,bo=class e{constructor(e,t,n,r=!1){this.isInterleavedBufferAttribute=!0,this.name=``,this.data=e,this.itemSize=t,this.offset=n,this.normalized=r,this._normalizationScale=e===void 0?void 0:ln(e.array)}get count(){return this.data.count}get array(){return this.data.array}set needsUpdate(e){this.data.needsUpdate=e}applyMatrix4(e){for(let t=0,n=this.data.count;t<n;t++)yo.fromBufferAttribute(this,t),yo.applyMatrix4(e),this.setXYZ(t,yo.x,yo.y,yo.z);return this}applyNormalMatrix(e){for(let t=0,n=this.count;t<n;t++)yo.fromBufferAttribute(this,t),yo.applyNormalMatrix(e),this.setXYZ(t,yo.x,yo.y,yo.z);return this}transformDirection(e){for(let t=0,n=this.count;t<n;t++)yo.fromBufferAttribute(this,t),yo.transformDirection(e),this.setXYZ(t,yo.x,yo.y,yo.z);return this}getComponent(e,t){let n=this.array[e*this.data.stride+this.offset+t];return this.normalized&&(n=this._denormalize(n)),n}setComponent(e,t,n){return this.normalized&&(n=this._normalize(n)),this.data.array[e*this.data.stride+this.offset+t]=n,this}setX(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset]=t,this}setY(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+1]=t,this}setZ(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+2]=t,this}setW(e,t){return this.normalized&&(t=this._normalize(t)),this.data.array[e*this.data.stride+this.offset+3]=t,this}getX(e){let t=this.data.array[e*this.data.stride+this.offset];return this.normalized&&(t=this._denormalize(t)),t}getY(e){let t=this.data.array[e*this.data.stride+this.offset+1];return this.normalized&&(t=this._denormalize(t)),t}getZ(e){let t=this.data.array[e*this.data.stride+this.offset+2];return this.normalized&&(t=this._denormalize(t)),t}getW(e){let t=this.data.array[e*this.data.stride+this.offset+3];return this.normalized&&(t=this._denormalize(t)),t}setXY(e,t,n){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n)),this.data.array[e+0]=t,this.data.array[e+1]=n,this}setXYZ(e,t,n,r){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this}setXYZW(e,t,n,r,i){return e=e*this.data.stride+this.offset,this.normalized&&(t=this._normalize(t),n=this._normalize(n),r=this._normalize(r),i=this._normalize(i)),this.data.array[e+0]=t,this.data.array[e+1]=n,this.data.array[e+2]=r,this.data.array[e+3]=i,this}clone(t){if(t===void 0){St(`InterleavedBufferAttribute.clone(): Cloning an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return new Ea(new this.array.constructor(e),this.itemSize,this.normalized)}return t.interleavedBuffers===void 0&&(t.interleavedBuffers={}),t.interleavedBuffers[this.data.uuid]===void 0&&(t.interleavedBuffers[this.data.uuid]=this.data.clone(t)),new e(t.interleavedBuffers[this.data.uuid],this.itemSize,this.offset,this.normalized)}toJSON(e){if(e===void 0){St(`InterleavedBufferAttribute.toJSON(): Serializing an interleaved buffer attribute will de-interleave buffer data.`);let e=[];for(let t=0;t<this.count;t++){let n=t*this.data.stride+this.offset;for(let t=0;t<this.itemSize;t++)e.push(this.data.array[n+t])}return{itemSize:this.itemSize,type:this.array.constructor.name,array:e,normalized:this.normalized}}return e.interleavedBuffers===void 0&&(e.interleavedBuffers={}),e.interleavedBuffers[this.data.uuid]===void 0&&(e.interleavedBuffers[this.data.uuid]=this.data.toJSON(e)),{isInterleavedBufferAttribute:!0,itemSize:this.itemSize,data:this.data.uuid,offset:this.offset,normalized:this.normalized}}_denormalize(e){let t=this._normalizationScale;return t===void 0?un(e,this.data.array):Math.max(e/t,-1)}_normalize(e){let t=this._normalizationScale;return t===void 0?dn(e,this.data.array):Math.round(e*t)}},xo=new U,So=new U,Co=new W,wo=class{constructor(e=new U(1,0,0),t=0){this.isPlane=!0,this.normal=e,this.constant=t}set(e,t){return this.normal.copy(e),this.constant=t,this}setComponents(e,t,n,r){return this.normal.set(e,t,n),this.constant=r,this}setFromNormalAndCoplanarPoint(e,t){return this.normal.copy(e),this.constant=-t.dot(this.normal),this}setFromCoplanarPoints(e,t,n){let r=xo.subVectors(n,t).cross(So.subVectors(e,t)).normalize();return this.setFromNormalAndCoplanarPoint(r,e),this}copy(e){return this.normal.copy(e.normal),this.constant=e.constant,this}normalize(){let e=1/this.normal.length();return this.normal.multiplyScalar(e),this.constant*=e,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(e){return this.normal.dot(e)+this.constant}distanceToSphere(e){return this.distanceToPoint(e.center)-e.radius}projectPoint(e,t){return t.copy(e).addScaledVector(this.normal,-this.distanceToPoint(e))}intersectLine(e,t,n=!0){let r=e.delta(xo),i=this.normal.dot(r);if(i===0)return this.distanceToPoint(e.start)===0?t.copy(e.start):null;let a=-(e.start.dot(this.normal)+this.constant)/i;return n===!0&&(a<0||a>1)?null:t.copy(e.start).addScaledVector(r,a)}intersectsLine(e){let t=this.distanceToPoint(e.start),n=this.distanceToPoint(e.end);return t<0&&n>0||n<0&&t>0}intersectsBox(e){return e.intersectsPlane(this)}intersectsSphere(e){return e.intersectsPlane(this)}coplanarPoint(e){return e.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(e,t){let n=t||Co.getNormalMatrix(e),r=this.coplanarPoint(xo).applyMatrix4(e),i=this.normal.applyMatrix3(n).normalize();return this.constant=-r.dot(i),this}translate(e){return this.constant-=e.dot(this.normal),this}equals(e){return e.normal.equals(this.normal)&&e.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(e){return this.normal.fromArray(e.normal),this.constant=e.constant,this}},To=0,Eo=class extends Et{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:To++}),this.uuid=an(),this.name=``,this.type=`Material`,this.blending=1,this.side=0,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=204,this.blendDst=205,this.blendEquation=100,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new K(0,0,0),this.blendAlpha=0,this.depthFunc=3,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=519,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gt,this.stencilZFail=gt,this.stencilZPass=gt,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(e){this._alphaTest>0!=e>0&&this.version++,this._alphaTest=e}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(e){if(e!==void 0)for(let t in e){let n=e[t];if(n===void 0){z(`Material: parameter '${t}' has value of undefined.`);continue}let r=this[t];r===void 0?z(`Material: '${t}' is not a property of THREE.${this.type}.`):r&&r.isColor?r.set(n):r&&r.isVector2&&n&&n.isVector2||r&&r.isEuler&&n&&n.isEuler||r&&r.isVector3&&n&&n.isVector3?r.copy(n):this[t]=n}}toJSON(e){let t=e===void 0||typeof e==`string`;t&&(e={textures:{},images:{}});let n={metadata:{version:4.7,type:`Material`,generator:`Material.toJSON`}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(e).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(e).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(e).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(e).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(e).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(e).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(e).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(e).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(e).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(e).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(e).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(e).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(e).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(e).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(e).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(e).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(e).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(e).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(e).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(e).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(e).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(e).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(e).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(e).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(e).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(e).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(e).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(e=>e.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function r(e){let t=[];for(let n in e){let r=e[n];delete r.metadata,t.push(r)}return t}if(t){let t=r(e.textures),i=r(e.images);t.length>0&&(n.textures=t),i.length>0&&(n.images=i)}return n}fromJSON(e,t){if(e.uuid!==void 0&&(this.uuid=e.uuid),e.name!==void 0&&(this.name=e.name),e.color!==void 0&&this.color!==void 0&&this.color.setHex(e.color),e.roughness!==void 0&&(this.roughness=e.roughness),e.metalness!==void 0&&(this.metalness=e.metalness),e.sheen!==void 0&&(this.sheen=e.sheen),e.sheenColor!==void 0&&(this.sheenColor=new K().setHex(e.sheenColor)),e.sheenRoughness!==void 0&&(this.sheenRoughness=e.sheenRoughness),e.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(e.emissive),e.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(e.specular),e.specularIntensity!==void 0&&(this.specularIntensity=e.specularIntensity),e.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(e.specularColor),e.shininess!==void 0&&(this.shininess=e.shininess),e.clearcoat!==void 0&&(this.clearcoat=e.clearcoat),e.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=e.clearcoatRoughness),e.diffuseRoughness!==void 0&&(this.diffuseRoughness=e.diffuseRoughness),e.dispersion!==void 0&&(this.dispersion=e.dispersion),e.retroreflectivity!==void 0&&(this.retroreflectivity=e.retroreflectivity),e.iridescence!==void 0&&(this.iridescence=e.iridescence),e.iridescenceIOR!==void 0&&(this.iridescenceIOR=e.iridescenceIOR),e.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum),e.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum),e.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=e.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=e.iridescenceThicknessRange[1]),e.transmission!==void 0&&(this.transmission=e.transmission),e.thickness!==void 0&&(this.thickness=e.thickness),e.attenuationDistance!==void 0&&(this.attenuationDistance=e.attenuationDistance===null?1/0:e.attenuationDistance),e.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(e.attenuationColor),e.anisotropy!==void 0&&(this.anisotropy=e.anisotropy),e.anisotropyRotation!==void 0&&(this.anisotropyRotation=e.anisotropyRotation),e.fog!==void 0&&(this.fog=e.fog),e.flatShading!==void 0&&(this.flatShading=e.flatShading),e.blending!==void 0&&(this.blending=e.blending),e.combine!==void 0&&(this.combine=e.combine),e.side!==void 0&&(this.side=e.side),e.shadowSide!==void 0&&(this.shadowSide=e.shadowSide),e.opacity!==void 0&&(this.opacity=e.opacity),e.transparent!==void 0&&(this.transparent=e.transparent),e.alphaTest!==void 0&&(this.alphaTest=e.alphaTest),e.alphaHash!==void 0&&(this.alphaHash=e.alphaHash),e.depthFunc!==void 0&&(this.depthFunc=e.depthFunc),e.depthTest!==void 0&&(this.depthTest=e.depthTest),e.depthWrite!==void 0&&(this.depthWrite=e.depthWrite),e.colorWrite!==void 0&&(this.colorWrite=e.colorWrite),e.clippingPlanes!==void 0&&(this.clippingPlanes=e.clippingPlanes.map(e=>new wo().fromJSON(e))),e.clipIntersection!==void 0&&(this.clipIntersection=e.clipIntersection),e.clipShadows!==void 0&&(this.clipShadows=e.clipShadows),e.depthPacking!==void 0&&(this.depthPacking=e.depthPacking),e.blendSrc!==void 0&&(this.blendSrc=e.blendSrc),e.blendDst!==void 0&&(this.blendDst=e.blendDst),e.blendEquation!==void 0&&(this.blendEquation=e.blendEquation),e.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=e.blendSrcAlpha),e.blendDstAlpha!==void 0&&(this.blendDstAlpha=e.blendDstAlpha),e.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=e.blendEquationAlpha),e.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(e.blendColor),e.blendAlpha!==void 0&&(this.blendAlpha=e.blendAlpha),e.stencilWriteMask!==void 0&&(this.stencilWriteMask=e.stencilWriteMask),e.stencilFunc!==void 0&&(this.stencilFunc=e.stencilFunc),e.stencilRef!==void 0&&(this.stencilRef=e.stencilRef),e.stencilFuncMask!==void 0&&(this.stencilFuncMask=e.stencilFuncMask),e.stencilFail!==void 0&&(this.stencilFail=e.stencilFail),e.stencilZFail!==void 0&&(this.stencilZFail=e.stencilZFail),e.stencilZPass!==void 0&&(this.stencilZPass=e.stencilZPass),e.stencilWrite!==void 0&&(this.stencilWrite=e.stencilWrite),e.wireframe!==void 0&&(this.wireframe=e.wireframe),e.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=e.wireframeLinewidth),e.wireframeLinecap!==void 0&&(this.wireframeLinecap=e.wireframeLinecap),e.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=e.wireframeLinejoin),e.rotation!==void 0&&(this.rotation=e.rotation),e.linewidth!==void 0&&(this.linewidth=e.linewidth),e.linecap!==void 0&&(this.linecap=e.linecap),e.linejoin!==void 0&&(this.linejoin=e.linejoin),e.dashSize!==void 0&&(this.dashSize=e.dashSize),e.gapSize!==void 0&&(this.gapSize=e.gapSize),e.scale!==void 0&&(this.scale=e.scale),e.polygonOffset!==void 0&&(this.polygonOffset=e.polygonOffset),e.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=e.polygonOffsetFactor),e.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=e.polygonOffsetUnits),e.dithering!==void 0&&(this.dithering=e.dithering),e.alphaToCoverage!==void 0&&(this.alphaToCoverage=e.alphaToCoverage),e.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=e.premultipliedAlpha),e.forceSinglePass!==void 0&&(this.forceSinglePass=e.forceSinglePass),e.allowOverride!==void 0&&(this.allowOverride=e.allowOverride),e.visible!==void 0&&(this.visible=e.visible),e.toneMapped!==void 0&&(this.toneMapped=e.toneMapped),e.userData!==void 0&&(this.userData=e.userData),e.vertexColors!==void 0&&(this.vertexColors=typeof e.vertexColors==`number`?e.vertexColors>0:e.vertexColors),e.size!==void 0&&(this.size=e.size),e.sizeAttenuation!==void 0&&(this.sizeAttenuation=e.sizeAttenuation),e.map!==void 0&&(this.map=t[e.map]||null),e.matcap!==void 0&&(this.matcap=t[e.matcap]||null),e.alphaMap!==void 0&&(this.alphaMap=t[e.alphaMap]||null),e.bumpMap!==void 0&&(this.bumpMap=t[e.bumpMap]||null),e.bumpScale!==void 0&&(this.bumpScale=e.bumpScale),e.normalMap!==void 0&&(this.normalMap=t[e.normalMap]||null),e.normalMapType!==void 0&&(this.normalMapType=e.normalMapType),e.normalScale!==void 0){let t=e.normalScale;Array.isArray(t)===!1&&(t=[t,t]),this.normalScale=new H().fromArray(t)}return e.displacementMap!==void 0&&(this.displacementMap=t[e.displacementMap]||null),e.displacementScale!==void 0&&(this.displacementScale=e.displacementScale),e.displacementBias!==void 0&&(this.displacementBias=e.displacementBias),e.roughnessMap!==void 0&&(this.roughnessMap=t[e.roughnessMap]||null),e.metalnessMap!==void 0&&(this.metalnessMap=t[e.metalnessMap]||null),e.emissiveMap!==void 0&&(this.emissiveMap=t[e.emissiveMap]||null),e.emissiveIntensity!==void 0&&(this.emissiveIntensity=e.emissiveIntensity),e.specularMap!==void 0&&(this.specularMap=t[e.specularMap]||null),e.specularIntensityMap!==void 0&&(this.specularIntensityMap=t[e.specularIntensityMap]||null),e.specularColorMap!==void 0&&(this.specularColorMap=t[e.specularColorMap]||null),e.envMap!==void 0&&(this.envMap=t[e.envMap]||null),e.envMapRotation!==void 0&&this.envMapRotation.fromArray(e.envMapRotation),e.envMapIntensity!==void 0&&(this.envMapIntensity=e.envMapIntensity),e.reflectivity!==void 0&&(this.reflectivity=e.reflectivity),e.refractionRatio!==void 0&&(this.refractionRatio=e.refractionRatio),e.lightMap!==void 0&&(this.lightMap=t[e.lightMap]||null),e.lightMapIntensity!==void 0&&(this.lightMapIntensity=e.lightMapIntensity),e.aoMap!==void 0&&(this.aoMap=t[e.aoMap]||null),e.aoMapIntensity!==void 0&&(this.aoMapIntensity=e.aoMapIntensity),e.gradientMap!==void 0&&(this.gradientMap=t[e.gradientMap]||null),e.clearcoatMap!==void 0&&(this.clearcoatMap=t[e.clearcoatMap]||null),e.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=t[e.clearcoatRoughnessMap]||null),e.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=t[e.clearcoatNormalMap]||null),e.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new H().fromArray(e.clearcoatNormalScale)),e.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=t[e.diffuseRoughnessMap]||null),e.iridescenceMap!==void 0&&(this.iridescenceMap=t[e.iridescenceMap]||null),e.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=t[e.iridescenceThicknessMap]||null),e.transmissionMap!==void 0&&(this.transmissionMap=t[e.transmissionMap]||null),e.thicknessMap!==void 0&&(this.thicknessMap=t[e.thicknessMap]||null),e.anisotropyMap!==void 0&&(this.anisotropyMap=t[e.anisotropyMap]||null),e.sheenColorMap!==void 0&&(this.sheenColorMap=t[e.sheenColorMap]||null),e.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=t[e.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(e){this.name=e.name,this.blending=e.blending,this.side=e.side,this.vertexColors=e.vertexColors,this.opacity=e.opacity,this.transparent=e.transparent,this.blendSrc=e.blendSrc,this.blendDst=e.blendDst,this.blendEquation=e.blendEquation,this.blendSrcAlpha=e.blendSrcAlpha,this.blendDstAlpha=e.blendDstAlpha,this.blendEquationAlpha=e.blendEquationAlpha,this.blendColor.copy(e.blendColor),this.blendAlpha=e.blendAlpha,this.depthFunc=e.depthFunc,this.depthTest=e.depthTest,this.depthWrite=e.depthWrite,this.stencilWriteMask=e.stencilWriteMask,this.stencilFunc=e.stencilFunc,this.stencilRef=e.stencilRef,this.stencilFuncMask=e.stencilFuncMask,this.stencilFail=e.stencilFail,this.stencilZFail=e.stencilZFail,this.stencilZPass=e.stencilZPass,this.stencilWrite=e.stencilWrite;let t=e.clippingPlanes,n=null;if(t!==null){let e=t.length;n=Array(e);for(let r=0;r!==e;++r)n[r]=t[r].clone()}return this.clippingPlanes=n,this.clipIntersection=e.clipIntersection,this.clipShadows=e.clipShadows,this.shadowSide=e.shadowSide,this.colorWrite=e.colorWrite,this.precision=e.precision,this.polygonOffset=e.polygonOffset,this.polygonOffsetFactor=e.polygonOffsetFactor,this.polygonOffsetUnits=e.polygonOffsetUnits,this.dithering=e.dithering,this.alphaTest=e.alphaTest,this.alphaHash=e.alphaHash,this.alphaToCoverage=e.alphaToCoverage,this.premultipliedAlpha=e.premultipliedAlpha,this.forceSinglePass=e.forceSinglePass,this.allowOverride=e.allowOverride,this.visible=e.visible,this.toneMapped=e.toneMapped,this.userData=JSON.parse(JSON.stringify(e.userData)),this}dispose(){this.dispatchEvent({type:`dispose`})}set needsUpdate(e){e===!0&&this.version++}},es=new U,ts=new U,ns=class extends li{constructor(){super(),this.isLOD=!0,this._currentLevel=0,this._transitionProgress=0,this.type=`LOD`,Object.defineProperties(this,{levels:{enumerable:!0,value:[]}}),this.autoUpdate=!0,this.transition=!1}copy(e){super.copy(e,!1);let t=e.levels;for(let e=0,n=t.length;e<n;e++){let n=t[e];this.addLevel(n.object.clone(),n.distance,n.hysteresis)}return this.autoUpdate=e.autoUpdate,this.transition=e.transition,this}addLevel(e,t=0,n=0){t=Math.abs(t);let r=this.levels,i=0;for(;i<r.length&&!(t<r[i].distance);i++);return r.splice(i,0,{distance:t,hysteresis:n,object:e}),this.add(e),this}removeLevel(e){let t=this.levels;for(let n=0;n<t.length;n++)if(t[n].distance===e){let e=t.splice(n,1);return this.remove(e[0].object),!0}return!1}getCurrentLevel(){return this._currentLevel}getTransitionProgress(){return this._transitionProgress}getObjectForDistance(e){let t=this.levels;if(t.length>0){let n,r;for(n=1,r=t.length;n<r;n++){let r=t[n].distance;if(t[n].object.visible&&this.transition===!1&&(r-=r*t[n].hysteresis),e<r)break}return t[n-1].object}return null}raycast(e,t){if(this.levels.length>0){es.setFromMatrixPosition(this.matrixWorld);let n=e.ray.origin.distanceTo(es);this.getObjectForDistance(n).raycast(e,t)}}update(e){let t=this.levels;if(t.length>1){es.setFromMatrixPosition(e.matrixWorld),ts.setFromMatrixPosition(this.matrixWorld);let n=es.distanceTo(ts)/e.zoom,r,i;for(t[0].object.visible=!0,r=1,i=t.length;r<i;r++){let e=t[r].distance;if(t[r].object.visible&&this.transition===!1&&(e-=e*t[r].hysteresis),n>=e)t[r-1].object.visible=!1,t[r].object.visible=!0;else break}if(this._currentLevel=r-1,this._transitionProgress=0,this.transition===!0&&r<i&&t[r].hysteresis>0){let e=t[r].distance,i=e*(1-Math.min(t[r].hysteresis,1));n>i&&(t[r].object.visible=!0,this._transitionProgress=(n-i)/(e-i),r++)}for(;r<i;r++)t[r].object.visible=!1}}toJSON(e){let t=super.toJSON(e);t.object.autoUpdate=this.autoUpdate,t.object.transition=this.transition,t.object.levels=[];let n=this.levels;for(let e=0,r=n.length;e<r;e++){let r=n[e];t.object.levels.push({object:r.object.uuid,distance:r.distance,hysteresis:r.hysteresis})}return t}},rs=new U,is=new U,as=new U,os=new U,e=class{constructor(e=new U,t=new U(0,0,-1)){this.origin=e,this.direction=t}set(e,t){return this.origin.copy(e),this.direction.copy(t),this}copy(e){return this.origin.copy(e.origin),this.direction.copy(e.direction),this}at(e,t){return t.copy(this.origin).addScaledVector(this.direction,e)}lookAt(e){return this.direction.copy(e).sub(this.origin).normalize(),this}recast(e){return this.origin.copy(this.at(e,rs)),this}closestPointToPoint(e,t){t.subVectors(e,this.origin);let n=t.dot(this.direction);return n<0?t.copy(this.origin):t.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(e){return Math.sqrt(this.distanceSqToPoint(e))}distanceSqToPoint(e){let t=rs.subVectors(e,this.origin).dot(this.direction);return t<0?this.origin.distanceToSquared(e):(rs.copy(this.origin).addScaledVector(this.direction,t),rs.distanceToSquared(e))}distanceSqToSegment(e,t,n,r){is.copy(e).add(t).multiplyScalar(.5),as.copy(t).sub(e).normalize(),os.copy(this.origin).sub(is);let i=e.distanceTo(t)*.5,a=-this.direction.dot(as),o=os.dot(this.direction),s=-os.dot(as),c=os.lengthSq(),l=Math.abs(1-a*a),u,d,f,p;if(l>0){if(u=a*s-o,d=a*o-s,p=i*l,u>=0){if(d>=-p){if(d<=p){let e=1/l;u*=e,d*=e,f=u*(u+a*d+2*o)+d*(a*u+d+2*s)+c}else d=i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d=-i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c}else d<=-p?(u=Math.max(0,-(-a*i+o)),d=u>0?-i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c):d<=p?(u=0,d=Math.min(Math.max(-i,-s),i),f=d*(d+2*s)+c):(u=Math.max(0,-(a*i+o)),d=u>0?i:Math.min(Math.max(-i,-s),i),f=-u*u+d*(d+2*s)+c)}else d=a>0?-i:i,u=Math.max(0,-(a*d+o)),f=-u*u+d*(d+2*s)+c;return n&&n.copy(this.origin).addScaledVector(this.direction,u),r&&r.copy(is).addScaledVector(as,d),f}intersectSphere(e,t){if(e.radius<0)return null;rs.subVectors(e.center,this.origin);let n=rs.dot(this.direction),r=rs.dot(rs)-n*n,i=e.radius*e.radius;if(r>i)return null;let a=Math.sqrt(i-r),o=n-a,s=n+a;return s<0?null:o<0?this.at(s,t):this.at(o,t)}intersectsSphere(e){return e.radius<0?!1:this.distanceSqToPoint(e.center)<=e.radius*e.radius}distanceToPlane(e){let t=e.normal.dot(this.direction);if(t===0)return e.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(e.normal)+e.constant)/t;return n>=0?n:null}intersectPlane(e,t){let n=this.distanceToPlane(e);return n===null?null:this.at(n,t)}intersectsPlane(e){let t=e.distanceToPoint(this.origin);return t===0||e.normal.dot(this.direction)*t<0}intersectBox(e,t){let n,r,i,a,o,s,c=1/this.direction.x,l=1/this.direction.y,u=1/this.direction.z,d=this.origin;return c>=0?(n=(e.min.x-d.x)*c,r=(e.max.x-d.x)*c):(n=(e.max.x-d.x)*c,r=(e.min.x-d.x)*c),l>=0?(i=(e.min.y-d.y)*l,a=(e.max.y-d.y)*l):(i=(e.max.y-d.y)*l,a=(e.min.y-d.y)*l),n>a||i>r||((i>n||isNaN(n))&&(n=i),(a<r||isNaN(r))&&(r=a),u>=0?(o=(e.min.z-d.z)*u,s=(e.max.z-d.z)*u):(o=(e.max.z-d.z)*u,s=(e.min.z-d.z)*u),n>s||o>r)||((o>n||n!==n)&&(n=o),(s<r||r!==r)&&(r=s),r<0)?null:this.at(n>=0?n:r,t)}intersectsBox(e){return this.intersectBox(e,rs)!==null}intersectTriangle(e,t,n,r,i){let a=this.origin,o=this.direction,s=o.x,c=o.y,l=o.z,u=e.x-a.x,d=e.y-a.y,f=e.z-a.z,p=t.x-a.x,m=t.y-a.y,h=t.z-a.z,g=n.x-a.x,_=n.y-a.y,v=n.z-a.z,y=Math.abs(s),b=Math.abs(c),x=Math.abs(l),S,C,w,T,E,D,ee,O,k,A,te,j;if(y>=b&&y>=x?(w=s,D=u,k=p,j=g,s>=0?(S=c,C=l,T=d,E=f,ee=m,O=h,A=_,te=v):(S=l,C=c,T=f,E=d,ee=h,O=m,A=v,te=_)):b>=x?(w=c,D=d,k=m,j=_,c>=0?(S=l,C=s,T=f,E=u,ee=h,O=p,A=v,te=g):(S=s,C=l,T=u,E=f,ee=p,O=h,A=g,te=v)):(w=l,D=f,k=h,j=v,l>=0?(S=s,C=c,T=u,E=d,ee=p,O=m,A=g,te=_):(S=c,C=s,T=d,E=u,ee=m,O=p,A=_,te=g)),w===0)return null;let M=S/w,ne=C/w,re=1/w,N=T-M*D,P=E-ne*D,ie=ee-M*k,F=O-ne*k,ae=A-M*j,oe=te-ne*j,se=ae*F-oe*ie,ce=N*oe-P*ae,le=ie*P-F*N;if(r){if(se<0||ce<0||le<0)return null}else if((se<0||ce<0||le<0)&&(se>0||ce>0||le>0))return null;let ue=se+ce+le;if(ue===0)return null;let de=re*(se*D+ce*k+le*j);return(ue>0?de<0:de>0)?null:this.at(de/ue,i)}applyMatrix4(e){return this.origin.applyMatrix4(e),this.direction.transformDirection(e),this}equals(e){return e.origin.equals(this.origin)&&e.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},cs=class extends Eo{constructor(e){super(),this.isMeshBasicMaterial=!0,this.type=`MeshBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _r,this.combine=0,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.specularMap=e.specularMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.combine=e.combine,this.reflectivity=e.reflectivity,this.refractionRatio=e.refractionRatio,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.fog=e.fog,this}},ls=new G,us=new e,ds=new ao,fs=new U,ps=new U,ms=new U,hs=new U,gs=new U,_s=new U,vs=new U,ys=new H,bs=new H,xs=new H,Ss=new rr,Cs=new rr,ws=new U,Ts=new U,Es=class extends li{constructor(e=new go,t=new cs){super(),this.isMesh=!0,this.type=`Mesh`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this.count=e.count,this}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}getVertexPosition(e,t){return this.getVertexAttribute(`position`,e,t)}getVertexAttribute(e,t,n){let r=this.geometry,i=r.attributes[e],a=r.morphAttributes[e],o=r.morphTargetsRelative;n.fromBufferAttribute(i,t);let s=this.morphTargetInfluences;if(a&&s){Cs.setScalar(0);for(let e=0,r=a.length;e<r;e++){let r=s[e];r!==0&&(Ss.fromBufferAttribute(a[e],t),o?Cs.addScaledVector(Ss,r):Cs.addScaledVector(Ss.sub(n),r))}n.add(Cs)}return n}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.material,i=this.matrixWorld;r!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),ds.copy(n.boundingSphere),ds.applyMatrix4(i),us.copy(e.ray).recast(e.near),ds.containsPoint(us.origin)===!1&&(us.intersectSphere(ds,fs)===null||us.origin.distanceToSquared(fs)>(e.far-e.near)**2)||(ls.copy(i).invert(),us.copy(e.ray).applyMatrix4(ls),(n.boundingBox===null||us.intersectsBox(n.boundingBox)!==!1)&&this._computeIntersections(e,t,us)))}_computeIntersections(e,t,n){let r,i=this.geometry,a=this.material,o=i.index,s=i.attributes.position,c=i.attributes.uv,l=i.attributes.uv1,u=i.attributes.normal,d=i.groups,f=i.drawRange;if(o!==null){if(Array.isArray(a))for(let i=0,s=d.length;i<s;i++){let s=d[i],p=a[s.materialIndex],m=Math.max(s.start,f.start),h=Math.min(o.count,Math.min(s.start+s.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=o.getX(i),d=o.getX(i+1),f=o.getX(i+2);(r=ec(this,p,e,n,c,l,u,a,d,f))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=s.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),s=Math.min(o.count,f.start+f.count);for(let d=i,f=s;d<f;d+=3){let i=o.getX(d),s=o.getX(d+1),f=o.getX(d+2);(r=ec(this,a,e,n,c,l,u,i,s,f))&&(r.faceIndex=Math.floor(d/3),t.push(r))}}}else if(s!==void 0){if(Array.isArray(a))for(let i=0,o=d.length;i<o;i++){let o=d[i],p=a[o.materialIndex],m=Math.max(o.start,f.start),h=Math.min(s.count,Math.min(o.start+o.count,f.start+f.count));for(let i=m,a=h;i<a;i+=3){let a=i,s=i+1,d=i+2;(r=ec(this,p,e,n,c,l,u,a,s,d))&&(r.faceIndex=Math.floor(i/3),r.face.materialIndex=o.materialIndex,t.push(r))}}else{let i=Math.max(0,f.start),o=Math.min(s.count,f.start+f.count);for(let s=i,d=o;s<d;s+=3){let i=s,o=s+1,d=s+2;(r=ec(this,a,e,n,c,l,u,i,o,d))&&(r.faceIndex=Math.floor(s/3),t.push(r))}}}}};function ec(e,t,n,r,i,a,o,s,c,l){e.getVertexAttribute(`position`,s,ps),e.getVertexAttribute(`position`,c,ms),e.getVertexAttribute(`position`,l,hs);let u=function(e,t,n,r,i,a,o,s){if((t.side===1?r.intersectTriangle(o,a,i,!0,s):r.intersectTriangle(i,a,o,t.side===0,s))===null)return null;Ts.copy(s),Ts.applyMatrix4(e.matrixWorld);let c=n.ray.origin.distanceTo(Ts);return c<n.near||c>n.far?null:{distance:c,point:Ts.clone(),object:e}}(e,t,n,r,ps,ms,hs,ws);if(u){let t=new U;oa.getBarycoord(ws,ps,ms,hs,t),i&&(e.getVertexAttribute(`uv`,s,ys),e.getVertexAttribute(`uv`,c,bs),e.getVertexAttribute(`uv`,l,xs),u.uv=new H().addScaledVector(ys,t.x).addScaledVector(bs,t.y).addScaledVector(xs,t.z)),a&&(e.getVertexAttribute(`uv1`,s,ys),e.getVertexAttribute(`uv1`,c,bs),e.getVertexAttribute(`uv1`,l,xs),u.uv1=new H().addScaledVector(ys,t.x).addScaledVector(bs,t.y).addScaledVector(xs,t.z)),o&&(e.getVertexAttribute(`normal`,s,gs),e.getVertexAttribute(`normal`,c,_s),e.getVertexAttribute(`normal`,l,vs),u.normal=new U().addScaledVector(gs,t.x).addScaledVector(_s,t.y).addScaledVector(vs,t.z),u.normal.dot(r.direction)>0&&u.normal.multiplyScalar(-1));let n={a:s,b:c,c:l,normal:new U,materialIndex:0};oa.getNormal(ps,ms,hs,n.normal),u.face=n,u.barycoord=t}return u}var tc=new rr,nc=new rr,rc=new rr,ic=new rr,ac=new rr,oc=new U,sc=new ao,cc=new G,lc=new e,uc=class extends Es{constructor(e,t){super(e,t),this.isSkinnedMesh=!0,this.type=`SkinnedMesh`,this.bindMode=ss,this.bindMatrix=new G,this.bindMatrixInverse=new G,this.boundingBox=null,this.boundingSphere=null}computeBoundingBox(){let e=this.geometry;this.boundingBox===null&&(this.boundingBox=new sa),this.boundingBox.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,oc),this.boundingBox.expandByPoint(oc)}computeBoundingSphere(){let e=this.geometry;this.boundingSphere===null&&(this.boundingSphere=new ao),this.boundingSphere.makeEmpty();let t=e.getAttribute(`position`);for(let e=0;e<t.count;e++)this.getVertexPosition(e,oc),this.boundingSphere.expandByPoint(oc)}copy(e,t){return super.copy(e,t),this.bindMode=e.bindMode,this.bindMatrix.copy(e.bindMatrix),this.bindMatrixInverse.copy(e.bindMatrixInverse),this.skeleton=e.skeleton,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}raycast(e,t){let n=this.material,r=this.matrixWorld;n!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),sc.copy(this.boundingSphere),sc.applyMatrix4(r),e.ray.intersectsSphere(sc)!==!1&&(cc.copy(r).invert(),lc.copy(e.ray).applyMatrix4(cc),this.boundingBox===null||lc.intersectsBox(this.boundingBox)!==!1)&&this._computeIntersections(e,t,lc))}getVertexAttribute(e,t,n){return super.getVertexAttribute(e,t,n),e===`position`?this.applyBoneTransform(t,n):(e===`normal`||e===`tangent`)&&(ac.set(n.x,n.y,n.z,0),this.applyBoneTransform(t,ac),n.x=ac.x,n.y=ac.y,n.z=ac.z),n}bind(e,t){this.skeleton=e,t===void 0&&(this.updateMatrixWorld(!0),this.skeleton.calculateInverses(),t=this.matrixWorld),this.bindMatrix.copy(t),this.bindMatrixInverse.copy(t).invert()}pose(){this.skeleton.pose()}normalizeSkinWeights(){let e=new rr,t=this.geometry.attributes.skinWeight;for(let n=0,r=t.count;n<r;n++){e.fromBufferAttribute(t,n);let r=1/e.manhattanLength();r===1/0?e.set(1,0,0,0):e.multiplyScalar(r),t.setXYZW(n,e.x,e.y,e.z,e.w)}}updateMatrixWorld(e){super.updateMatrixWorld(e),this.bindMode===`attached`?this.bindMatrixInverse.copy(this.matrixWorld).invert():this.bindMode===`detached`?this.bindMatrixInverse.copy(this.bindMatrix).invert():z(`SkinnedMesh: Unrecognized bindMode: `+this.bindMode)}applyBoneTransform(e,t){let n=this.skeleton,r=this.geometry;nc.fromBufferAttribute(r.attributes.skinIndex,e),rc.fromBufferAttribute(r.attributes.skinWeight,e),t.isVector4?(tc.copy(t),t.set(0,0,0,0)):(tc.set(t.x,t.y,t.z,1),t.set(0,0,0)),tc.applyMatrix4(this.bindMatrix);for(let e=0;e<4;e++){let r=rc.getComponent(e);if(r!==0){let i=nc.getComponent(e);ic.copy(tc).applyMatrix4(n.boneInverses[i]).applyMatrix4(n.bones[i].matrixWorld),t.addScaledVector(ic,r)}}return t.isVector4&&(t.w=tc.w),t.applyMatrix4(this.bindMatrixInverse)}},dc=class extends li{constructor(){super(),this.isBone=!0,this.type=`Bone`}},fc=class extends nr{constructor(e=null,t=1,n=1,r,a,o,s,c,l=i,u=i,d,f){super(null,o,s,c,l,u,r,a,d,f),this.isDataTexture=!0,this.image={data:e,width:t,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}},pc=new G,mc=new G,hc=class e{constructor(e=[],t=[]){this.uuid=an(),this.bones=e.slice(0),this.boneInverses=t,this.boneMatrices=null,this.previousBoneMatrices=null,this.boneTexture=null,this.previousBoneTexture=null,this.init()}init(){let e=this.bones,t=this.boneInverses;if(this.boneMatrices=new Float32Array(e.length*16),t.length===0)this.calculateInverses();else if(e.length!==t.length){z(`Skeleton: Number of inverse bone matrices does not match amount of bones.`),this.boneInverses=[];for(let e=0,t=this.bones.length;e<t;e++)this.boneInverses.push(new G)}}calculateInverses(){this.boneInverses.length=0;for(let e=0,t=this.bones.length;e<t;e++){let t=new G;this.bones[e]&&t.copy(this.bones[e].matrixWorld).invert(),this.boneInverses.push(t)}}pose(){for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&t.matrixWorld.copy(this.boneInverses[e]).invert()}for(let e=0,t=this.bones.length;e<t;e++){let t=this.bones[e];t&&(t.parent&&t.parent.isBone?(t.matrix.copy(t.parent.matrixWorld).invert(),t.matrix.multiply(t.matrixWorld)):t.matrix.copy(t.matrixWorld),t.matrix.decompose(t.position,t.quaternion,t.scale))}}update(){let e=this.bones,t=this.boneInverses,n=this.boneMatrices,r=this.boneTexture;for(let r=0,i=e.length;r<i;r++){let i=e[r]?e[r].matrixWorld:mc;pc.multiplyMatrices(i,t[r]),pc.toArray(n,r*16)}r!==null&&(r.needsUpdate=!0)}clone(){return new e(this.bones,this.boneInverses)}computeBoneTexture(){let e=Math.sqrt(this.bones.length*4);e=Math.ceil(e/4)*4,e=Math.max(e,4);let t=new Float32Array(e*e*4);t.set(this.boneMatrices);let n=new fc(t,e,e,T,g);return n.needsUpdate=!0,this.boneMatrices=t,this.boneTexture=n,this}getBoneByName(e){for(let t=0,n=this.bones.length;t<n;t++){let n=this.bones[t];if(n.name===e)return n}}dispose(){this.boneTexture!==null&&(this.boneTexture.dispose(),this.boneTexture=null),this.previousBoneTexture!==null&&(this.previousBoneTexture.dispose(),this.previousBoneTexture=null)}fromJSON(e,t){this.uuid=e.uuid;for(let n=0,r=e.bones.length;n<r;n++){let r=e.bones[n],i=t[r];i===void 0&&(z(`Skeleton: No bone found with UUID:`,r),i=new dc),this.bones.push(i),this.boneInverses.push(new G().fromArray(e.boneInverses[n]))}return this.init(),this}toJSON(){let e={metadata:{version:4.7,type:`Skeleton`,generator:`Skeleton.toJSON`},bones:[],boneInverses:[]};e.uuid=this.uuid;let t=this.bones,n=this.boneInverses;for(let r=0,i=t.length;r<i;r++){let i=t[r];e.bones.push(i.uuid);let a=n[r];e.boneInverses.push(a.toArray())}return e}},gc=class extends Ea{constructor(e,t,n,r=1){super(e,t,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=r}copy(e){return super.copy(e),this.meshPerAttribute=e.meshPerAttribute,this}toJSON(){let e=super.toJSON();return e.meshPerAttribute=this.meshPerAttribute,e.isInstancedBufferAttribute=!0,e}},_c=new G,vc=new G,yc=[],bc=new sa,xc=new G,Sc=new Es,Cc=new ao,wc=class extends Es{constructor(e,t,n){super(e,t),this.isInstancedMesh=!0,this.instanceMatrix=new gc(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.previousMorphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let e=0;e<n;e++)this.setMatrixAt(e,xc)}computeBoundingBox(){let e=this.geometry,t=this.count;this.boundingBox===null&&(this.boundingBox=new sa),e.boundingBox===null&&e.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,_c),bc.copy(e.boundingBox).applyMatrix4(_c),this.boundingBox.union(bc)}computeBoundingSphere(){let e=this.geometry,t=this.count;this.boundingSphere===null&&(this.boundingSphere=new ao),e.boundingSphere===null&&e.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<t;n++)this.getMatrixAt(n,_c),Cc.copy(e.boundingSphere).applyMatrix4(_c),this.boundingSphere.union(Cc)}copy(e,t){return super.copy(e,t),this.instanceMatrix.copy(e.instanceMatrix),this.morphTexture=e.morphTexture===null?null:e.morphTexture.clone(),this.instanceColor=e.instanceColor===null?null:e.instanceColor.clone(),this.count=e.count,this.boundingBox=e.boundingBox===null?null:e.boundingBox.clone(),this.boundingSphere=e.boundingSphere===null?null:e.boundingSphere.clone(),this}getColorAt(e,t){return this.instanceColor===null?t.setRGB(1,1,1):t.fromArray(this.instanceColor.array,e*3)}getMatrixAt(e,t){return t.fromArray(this.instanceMatrix.array,e*16)}getMorphAt(e,t){let n=t.morphTargetInfluences,r=this.morphTexture.source.data.data,i=e*(n.length+1)+1;for(let e=0;e<n.length;e++)n[e]=r[i+e]}raycast(e,t){let n=this.matrixWorld,r=this.count;if(Sc.geometry=this.geometry,Sc.material=this.material,Sc.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Cc.copy(this.boundingSphere),Cc.applyMatrix4(n),e.ray.intersectsSphere(Cc)!==!1))for(let i=0;i<r;i++){this.getMatrixAt(i,_c),vc.multiplyMatrices(n,_c),Sc.matrixWorld=vc,Sc.raycast(e,yc);for(let e=0,n=yc.length;e<n;e++){let n=yc[e];n.instanceId=i,n.object=this,t.push(n)}yc.length=0}}setColorAt(e,t){return this.instanceColor===null&&(this.instanceColor=new gc(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),t.toArray(this.instanceColor.array,e*3),this}setMatrixAt(e,t){return t.toArray(this.instanceMatrix.array,e*16),this}setMorphAt(e,t){let n=t.morphTargetInfluences,r=n.length+1;this.morphTexture===null&&(this.morphTexture=new fc(new Float32Array(r*this.count),r,this.count,ee,g));let i=this.morphTexture.source.data.data,a=0;for(let e=0;e<n.length;e++)a+=n[e];let o=this.geometry.morphTargetsRelative?1:1-a,s=r*e;return i[s]=o,i.set(n,s+1),this}updateMorphTargets(){}dispose(){super.dispose(),this.instanceMatrix.dispose(),this.instanceColor!==null&&this.instanceColor.dispose(),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this.previousMorphTexture!==null&&(this.previousMorphTexture.dispose(),this.previousMorphTexture=null)}},Tc=new ao,Ec=new H(.5,.5),el=new U,tl=class{constructor(e=new wo,t=new wo,n=new wo,r=new wo,i=new wo,a=new wo){this.planes=[e,t,n,r,i,a]}set(e,t,n,r,i,a){let o=this.planes;return o[0].copy(e),o[1].copy(t),o[2].copy(n),o[3].copy(r),o[4].copy(i),o[5].copy(a),this}copy(e){let t=this.planes;for(let n=0;n<6;n++)t[n].copy(e.planes[n]);return this}setFromProjectionMatrix(e,t=yt,n=!1){let r=this.planes,i=e.elements,a=i[0],o=i[1],s=i[2],c=i[3],l=i[4],u=i[5],d=i[6],f=i[7],p=i[8],m=i[9],h=i[10],g=i[11],_=i[12],v=i[13],y=i[14],b=i[15];if(r[0].setComponents(c-a,f-l,g-p,b-_).normalize(),r[1].setComponents(c+a,f+l,g+p,b+_).normalize(),r[2].setComponents(c+o,f+u,g+m,b+v).normalize(),r[3].setComponents(c-o,f-u,g-m,b-v).normalize(),n)r[4].setComponents(s,d,h,y).normalize(),r[5].setComponents(c-s,f-d,g-h,b-y).normalize();else if(r[4].setComponents(c-s,f-d,g-h,b-y).normalize(),t===2e3)r[5].setComponents(c+s,f+d,g+h,b+y).normalize();else if(t===2001)r[5].setComponents(s,d,h,y).normalize();else throw Error(`THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: `+t);return this}intersectsObject(e){if(e.boundingSphere!==void 0)e.boundingSphere===null&&e.computeBoundingSphere(),Tc.copy(e.boundingSphere).applyMatrix4(e.matrixWorld);else{let t=e.geometry;t.boundingSphere===null&&t.computeBoundingSphere(),Tc.copy(t.boundingSphere).applyMatrix4(e.matrixWorld)}return this.intersectsSphere(Tc)}intersectsSprite(e){return Tc.center.set(0,0,0),Tc.radius=.7071067811865476+Ec.distanceTo(e.center),Tc.applyMatrix4(e.matrixWorld),this.intersectsSphere(Tc)}intersectsSphere(e){let t=this.planes,n=e.center,r=-e.radius;for(let e=0;e<6;e++)if(t[e].distanceToPoint(n)<r)return!1;return!0}intersectsBox(e){let t=this.planes;for(let n=0;n<6;n++){let r=t[n];if(el.x=r.normal.x>0?e.max.x:e.min.x,el.y=r.normal.y>0?e.max.y:e.min.y,el.z=r.normal.z>0?e.max.z:e.min.z,r.distanceToPoint(el)<0)return!1}return!0}containsPoint(e){let t=this.planes;for(let n=0;n<6;n++)if(t[n].distanceToPoint(e)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},nl=new G,rl=class e{constructor(){this.coordinateSystem=yt,this._frustums=[],this._count=0}setFromArrayCamera(e){let t=e.cameras,n=this._frustums;for(let e=0;e<t.length;e++){let r=t[e];nl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[e]===void 0&&(n[e]=new tl),n[e].setFromProjectionMatrix(nl,r.coordinateSystem,r.reversedDepth)}return this._count=t.length,this}getFrustum(e){return this._frustums[e]}intersectsObject(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsObject(e))return!0;return!1}intersectsSprite(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSprite(e))return!0;return!1}intersectsSphere(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsSphere(e))return!0;return!1}intersectsBox(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].intersectsBox(e))return!0;return!1}containsPoint(e){let t=this._frustums;for(let n=0;n<this._count;n++)if(t[n].containsPoint(e))return!0;return!1}copy(e){this.coordinateSystem=e.coordinateSystem;let t=this._frustums,n=e._frustums;for(let r=0;r<e._count;r++)t[r]===void 0&&(t[r]=new tl),t[r].copy(n[r]);return this._count=e._count,this}clone(){return new e().copy(this)}},il=class extends Eo{constructor(e){super(),this.isLineBasicMaterial=!0,this.type=`LineBasicMaterial`,this.color=new K(0xffffff),this.map=null,this.linewidth=1,this.linecap=`round`,this.linejoin=`round`,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.linewidth=e.linewidth,this.linecap=e.linecap,this.linejoin=e.linejoin,this.fog=e.fog,this}},al=new U,ol=new U,sl=new G,cl=new e,ll=new ao,ul=new U,dl=new U,fl=class extends li{constructor(e=new go,t=new il){super(),this.isLine=!0,this.type=`Line`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[0];for(let e=1,r=t.count;e<r;e++)al.fromBufferAttribute(t,e-1),ol.fromBufferAttribute(t,e),n[e]=n[e-1],n[e]+=al.distanceTo(ol);e.setAttribute(`lineDistance`,new q(n,1))}else z(`Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Line.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),ll.copy(n.boundingSphere),ll.applyMatrix4(r),ll.radius+=i,e.ray.intersectsSphere(ll)===!1)return;sl.copy(r).invert(),cl.copy(e.ray).applyMatrix4(sl);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=this.isLineSegments?2:1,l=n.index,u=n.attributes.position;if(l!==null){let n=Math.max(0,a.start),r=Math.min(l.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=l.getX(i),r=l.getX(i+1),a=pl(this,e,cl,s,n,r,i);a&&t.push(a)}if(this.isLineLoop){let i=l.getX(r-1),a=l.getX(n),o=pl(this,e,cl,s,i,a,r-1);o&&t.push(o)}}else{let n=Math.max(0,a.start),r=Math.min(u.count,a.start+a.count);for(let i=n,a=r-1;i<a;i+=c){let n=pl(this,e,cl,s,i,i+1,i);n&&t.push(n)}if(this.isLineLoop){let i=pl(this,e,cl,s,r-1,n,r-1);i&&t.push(i)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function pl(e,t,n,r,i,a,o){let s=e.geometry.attributes.position;if(al.fromBufferAttribute(s,i),ol.fromBufferAttribute(s,a),n.distanceSqToSegment(al,ol,ul,dl)>r)return;ul.applyMatrix4(e.matrixWorld);let c=t.ray.origin.distanceTo(ul);if(!(c<t.near||c>t.far))return{distance:c,point:dl.clone().applyMatrix4(e.matrixWorld),index:o,face:null,faceIndex:null,barycoord:null,object:e}}var ml=new U,hl=new U,gl=class extends fl{constructor(e,t){super(e,t),this.isLineSegments=!0,this.type=`LineSegments`}computeLineDistances(){let e=this.geometry;if(e.index===null){let t=e.attributes.position,n=[];for(let e=0,r=t.count;e<r;e+=2)ml.fromBufferAttribute(t,e),hl.fromBufferAttribute(t,e+1),n[e]=e===0?0:n[e-1],n[e+1]=n[e]+ml.distanceTo(hl);e.setAttribute(`lineDistance`,new q(n,1))}else z(`LineSegments.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.`);return this}},_l=class extends fl{constructor(e,t){super(e,t),this.isLineLoop=!0,this.type=`LineLoop`}},vl=class extends Eo{constructor(e){super(),this.isPointsMaterial=!0,this.type=`PointsMaterial`,this.color=new K(0xffffff),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.color.copy(e.color),this.map=e.map,this.alphaMap=e.alphaMap,this.size=e.size,this.sizeAttenuation=e.sizeAttenuation,this.fog=e.fog,this}},yl=new G,bl=new e,xl=new ao,Sl=new U,Cl=class extends li{constructor(e=new go,t=new vl){super(),this.isPoints=!0,this.type=`Points`,this.geometry=e,this.material=t,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(e,t){return super.copy(e,t),this.morphTargetInfluences=e.morphTargetInfluences===void 0?void 0:e.morphTargetInfluences.slice(),this.morphTargetDictionary=e.morphTargetDictionary===void 0?void 0:Object.assign({},e.morphTargetDictionary),this.material=Array.isArray(e.material)?e.material.slice():e.material,this.geometry=e.geometry,this}intersectsFrustum(e){return e.intersectsObject(this)}raycast(e,t){let n=this.geometry,r=this.matrixWorld,i=e.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),xl.copy(n.boundingSphere),xl.applyMatrix4(r),xl.radius+=i,e.ray.intersectsSphere(xl)===!1)return;yl.copy(r).invert(),bl.copy(e.ray).applyMatrix4(yl);let o=i/r.getMaxScaleOnAxis(),s=o*o,c=n.index,l=n.attributes.position;if(c!==null){let n=Math.max(0,a.start),i=Math.min(c.count,a.start+a.count);for(let a=n,o=i;a<o;a++){let n=c.getX(a);Sl.fromBufferAttribute(l,n),wl(Sl,n,s,r,e,t,this)}}else{let n=Math.max(0,a.start),i=Math.min(l.count,a.start+a.count);for(let a=n,o=i;a<o;a++)Sl.fromBufferAttribute(l,a),wl(Sl,a,s,r,e,t,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,t=Object.keys(e);if(t.length>0){let n=e[t[0]];if(n!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let e=0,t=n.length;e<t;e++){let t=n[e].name||String(e);this.morphTargetInfluences.push(0),this.morphTargetDictionary[t]=e}}}}};function wl(e,t,n,r,i,a,o){let s=bl.distanceSqToPoint(e);if(s<n){let n=new U;bl.closestPointToPoint(e,n),n.applyMatrix4(r);let c=i.ray.origin.distanceTo(n);if(c<i.near||c>i.far)return;a.push({distance:c,distanceToRay:Math.sqrt(s),point:n,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var Tl=class extends nr{constructor(e=[],t=301,n,r,i,a,o,s,c,l){super(e,t,n,r,i,a,o,s,c,l),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(e){this.image=e}},El=class extends nr{constructor(e,t,n,r,i,a,o,s,c){super(e,t,n,r,i,a,o,s,c),this.isCanvasTexture=!0,this.needsUpdate=!0}},eu=class extends nr{constructor(e,t,n=h,r,a,o,s=i,c=i,l,u=E,d=1){if(u!==1026&&u!==1027)throw Error(`THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat`);super({width:e,height:t,depth:d},r,a,o,s,c,u,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(e){return super.copy(e),this.source=new Tn(Object.assign({},e.image)),this.compareFunction=e.compareFunction,this}toJSON(e){let t=super.toJSON(e);return t.compareFunction=this.compareFunction,t}},tu=class extends eu{constructor(e,t=h,n=301,r,a,o=i,s=i,c,l=E){let u={width:e,height:e,depth:1},d=[u,u,u,u,u,u];super(e,e,t,n,r,a,o,s,c,l),this.image=d,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(e){this.image=e}},nu=class extends nr{constructor(e=null){super(),this.sourceTexture=e,this.isExternalTexture=!0}copy(e){return super.copy(e),this.sourceTexture=e.sourceTexture,this}},ru=class e extends go{constructor(e=1,t=1,n=1,r=1,i=1,a=1){super(),this.type=`BoxGeometry`,this.parameters={width:e,height:t,depth:n,widthSegments:r,heightSegments:i,depthSegments:a};let o=this;r=Math.floor(r),i=Math.floor(i),a=Math.floor(a);let s=[],c=[],l=[],u=[],d=0,f=0;p(`z`,`y`,`x`,-1,-1,n,t,e,a,i,0),p(`z`,`y`,`x`,1,-1,n,t,-e,a,i,1),p(`x`,`z`,`y`,1,1,e,n,t,r,a,2),p(`x`,`z`,`y`,1,-1,e,n,-t,r,a,3),p(`x`,`y`,`z`,1,-1,e,t,n,r,i,4),p(`x`,`y`,`z`,-1,-1,e,t,-n,r,i,5),this.setIndex(s),this.setAttribute(`position`,new q(c,3)),this.setAttribute(`normal`,new q(l,3)),this.setAttribute(`uv`,new q(u,2));function p(e,t,n,r,i,a,p,m,h,g,_){let v=a/h,y=p/g,b=a/2,x=p/2,S=m/2,C=h+1,w=g+1,T=0,E=0,D=new U;for(let a=0;a<w;a++){let o=a*y-x;for(let s=0;s<C;s++)D[e]=(s*v-b)*r,D[t]=o*i,D[n]=S,c.push(D.x,D.y,D.z),D[e]=0,D[t]=0,D[n]=m>0?1:-1,l.push(D.x,D.y,D.z),u.push(s/h),u.push(1-a/g),T+=1}for(let e=0;e<g;e++)for(let t=0;t<h;t++){let n=d+t+C*e,r=d+t+C*(e+1),i=d+(t+1)+C*(e+1),a=d+(t+1)+C*e;s.push(n,r,a),s.push(r,i,a),E+=6}o.addGroup(f,E,_),f+=E,d+=T}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}},iu=class e extends go{constructor(e=1,t=32,n=0,r=Math.PI*2){super(),this.type=`CircleGeometry`,this.parameters={radius:e,segments:t,thetaStart:n,thetaLength:r},t=Math.max(3,t);let i=[],a=[],o=[],s=[],c=new U,l=new H;a.push(0,0,0),o.push(0,0,1),s.push(.5,.5);for(let i=0,u=3;i<=t;i++,u+=3){let d=n+i/t*r;c.x=e*Math.cos(d),c.y=e*Math.sin(d),a.push(c.x,c.y,c.z),o.push(0,0,1),l.x=(a[u]/e+1)/2,l.y=(a[u+1]/e+1)/2,s.push(l.x,l.y)}for(let e=1;e<=t;e++)i.push(e,e+1,0);this.setIndex(i),this.setAttribute(`position`,new q(a,3)),this.setAttribute(`normal`,new q(o,3)),this.setAttribute(`uv`,new q(s,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.segments,t.thetaStart,t.thetaLength)}},au=class e extends go{constructor(e=1,t=1,n=1,r=32,i=1,a=!1,o=0,s=Math.PI*2){super(),this.type=`CylinderGeometry`,this.parameters={radiusTop:e,radiusBottom:t,height:n,radialSegments:r,heightSegments:i,openEnded:a,thetaStart:o,thetaLength:s};let c=this;r=Math.floor(r),i=Math.floor(i);let l=[],u=[],d=[],f=[],p=0,m=[],h=n/2,g=0;(function(){let a=new U,_=new U,v=0,y=(t-e)/n;for(let c=0;c<=i;c++){let l=[],g=c/i,v=g*(t-e)+e;for(let e=0;e<=r;e++){let t=e/r,i=t*s+o,c=Math.sin(i),m=Math.cos(i);_.x=v*c,_.y=-g*n+h,_.z=v*m,u.push(_.x,_.y,_.z),a.set(c,y,m).normalize(),d.push(a.x,a.y,a.z),f.push(t,1-g),l.push(p++)}m.push(l)}for(let n=0;n<r;n++)for(let r=0;r<i;r++){let a=m[r][n],o=m[r+1][n],s=m[r+1][n+1],c=m[r][n+1];(e>0||r!==0)&&(l.push(a,o,c),v+=3),(t>0||r!==i-1)&&(l.push(o,s,c),v+=3)}c.addGroup(g,v,0),g+=v})(),a===!1&&(e>0&&_(!0),t>0&&_(!1)),this.setIndex(l),this.setAttribute(`position`,new q(u,3)),this.setAttribute(`normal`,new q(d,3)),this.setAttribute(`uv`,new q(f,2));function _(n){let i=p,a=new H,m=new U,_=0,v=n===!0?e:t,y=n===!0?1:-1;for(let e=1;e<=r;e++)u.push(0,h*y,0),d.push(0,y,0),f.push(.5,.5),p++;let b=p;for(let e=0;e<=r;e++){let t=e/r*s+o,n=Math.cos(t),i=Math.sin(t);m.x=v*i,m.y=h*y,m.z=v*n,u.push(m.x,m.y,m.z),d.push(0,y,0),a.x=n*.5+.5,a.y=i*.5*y+.5,f.push(a.x,a.y),p++}for(let e=0;e<r;e++){let t=i+e,r=b+e;n===!0?l.push(r,r+1,t):l.push(r+1,r,t),_+=3}c.addGroup(g,_,n===!0?1:2),g+=_}}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},ou=class e extends go{constructor(e=[new H(0,-.5),new H(.5,0),new H(0,.5)],t=12,n=0,r=Math.PI*2){super(),this.type=`LatheGeometry`,this.parameters={points:e,segments:t,phiStart:n,phiLength:r},t=Math.floor(t),r=V(r,0,Math.PI*2);let i=[],a=[],o=[],s=[],c=[],l=1/t,u=new U,d=new H,f=new U,p=new U,m=new U,h=0,g=0;for(let t=0;t<=e.length-1;t++)switch(t){case 0:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,m.copy(f),f.normalize(),s.push(f.x,f.y,f.z);break;case e.length-1:m.normalize(),s.push(m.x,m.y,m.z);break;default:h=e[t+1].x-e[t].x,g=e[t+1].y-e[t].y,f.x=+g,f.y=-h,f.z=g*0,p.copy(f),f.x+=m.x,f.y+=m.y,f.z+=m.z,f.normalize(),s.push(f.x,f.y,f.z),m.copy(p)}for(let i=0;i<=t;i++){let f=n+i*l*r,p=Math.sin(f),m=Math.cos(f);for(let n=0;n<=e.length-1;n++){u.x=e[n].x*p,u.y=e[n].y,u.z=e[n].x*m,a.push(u.x,u.y,u.z),d.x=i/t,d.y=n/(e.length-1),o.push(d.x,d.y);let r=s[3*n+0]*p,l=s[3*n+1],f=s[3*n+0]*m;c.push(r,l,f)}}for(let n=0;n<t;n++)for(let t=0;t<e.length-1;t++){let r=t+n*e.length,a=r+e.length,o=r+e.length+1,s=r+1;i.push(r,a,s),i.push(o,s,a)}this.setIndex(i),this.setAttribute(`position`,new q(a,3)),this.setAttribute(`uv`,new q(o,2)),this.setAttribute(`normal`,new q(c,3))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.points,t.segments,t.phiStart,t.phiLength)}},su=class e extends go{constructor(e=1,t=1,n=1,r=1){super(),this.type=`PlaneGeometry`,this.parameters={width:e,height:t,widthSegments:n,heightSegments:r};let i=e/2,a=t/2,o=Math.floor(n),s=Math.floor(r),c=o+1,l=s+1,u=e/o,d=t/s,f=[],p=[],m=[],h=[];for(let e=0;e<l;e++){let t=e*d-a;for(let n=0;n<c;n++){let r=n*u-i;p.push(r,-t,0),m.push(0,0,1),h.push(n/o),h.push(1-e/s)}}for(let e=0;e<s;e++)for(let t=0;t<o;t++){let n=t+c*e,r=t+c*(e+1),i=t+1+c*(e+1),a=t+1+c*e;f.push(n,r,a),f.push(r,i,a)}this.setIndex(f),this.setAttribute(`position`,new q(p,3)),this.setAttribute(`normal`,new q(m,3)),this.setAttribute(`uv`,new q(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.width,t.height,t.widthSegments,t.heightSegments)}},cu=class e extends go{constructor(e=1,t=32,n=16,r=0,i=Math.PI*2,a=0,o=Math.PI){super(),this.type=`SphereGeometry`,this.parameters={radius:e,widthSegments:t,heightSegments:n,phiStart:r,phiLength:i,thetaStart:a,thetaLength:o},t=Math.max(3,Math.floor(t)),n=Math.max(2,Math.floor(n));let s=Math.min(a+o,Math.PI),c=0,l=[],u=new U,d=new U,f=[],p=[],m=[],h=[];for(let f=0;f<=n;f++){let g=[],_=f/n,v=a+_*o,y=e*Math.cos(v),b=Math.sqrt(e*e-y*y),x=0;f===0&&a===0?x=.5/t:f===n&&s===Math.PI&&(x=-.5/t);for(let e=0;e<=t;e++){let n=e/t,a=r+n*i;u.x=-b*Math.cos(a),u.y=y,u.z=b*Math.sin(a),p.push(u.x,u.y,u.z),d.copy(u).normalize(),m.push(d.x,d.y,d.z),h.push(n+x,1-_),g.push(c++)}l.push(g)}for(let e=0;e<n;e++)for(let r=0;r<t;r++){let t=l[e][r+1],i=l[e][r],o=l[e+1][r],c=l[e+1][r+1];(e!==0||a>0)&&f.push(t,i,c),(e!==n-1||s<Math.PI)&&f.push(i,o,c)}this.setIndex(f),this.setAttribute(`position`,new q(p,3)),this.setAttribute(`normal`,new q(m,3)),this.setAttribute(`uv`,new q(h,2))}copy(e){return super.copy(e),this.parameters=Object.assign({},e.parameters),this}static fromJSON(t){return new e(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function lu(e){let t={};for(let n in e){t[n]={};for(let r in e[n]){let i=e[n][r];if(du(i))i.isRenderTargetTexture?(z(`UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms().`),t[n][r]=null):t[n][r]=i.clone();else if(Array.isArray(i)){if(du(i[0])){let e=[];for(let t=0,n=i.length;t<n;t++)e[t]=i[t].clone();t[n][r]=e}else t[n][r]=i.slice()}else t[n][r]=i}}return t}function t(e){let t={};for(let n=0;n<e.length;n++){let r=lu(e[n]);for(let e in r)t[e]=r[e]}return t}function du(e){return e&&(e.isColor||e.isMatrix3||e.isMatrix4||e.isVector2||e.isVector3||e.isVector4||e.isTexture||e.isQuaternion)}function fu(e){let t=e.getRenderTarget();return t===null?e.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:yn.workingColorSpace}var pu={clone:lu,merge:t},mu=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,hu=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,gu=class extends Eo{constructor(e){super(),this.isShaderMaterial=!0,this.type=`ShaderMaterial`,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=mu,this.fragmentShader=hu,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,e!==void 0&&this.setValues(e)}copy(e){return super.copy(e),this.fragmentShader=e.fragmentShader,this.vertexShader=e.vertexShader,this.uniforms=lu(e.uniforms),this.uniformsGroups=function(e){let t=[];for(let n=0;n<e.length;n++)t.push(e[n].clone());return t}(e.uniformsGroups),this.defines=Object.assign({},e.defines),this.linewidth=e.linewidth,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.fog=e.fog,this.lights=e.lights,this.clipping=e.clipping,this.extensions=Object.assign({},e.extensions),this.glslVersion=e.glslVersion,this.defaultAttributeValues=Object.assign({},e.defaultAttributeValues),this.index0AttributeName=e.index0AttributeName,this.uniformsNeedUpdate=e.uniformsNeedUpdate,this}toJSON(e){let t=super.toJSON(e);t.glslVersion=this.glslVersion,t.uniforms={};for(let n in this.uniforms){let r=this.uniforms[n].value;r&&r.isTexture?t.uniforms[n]={type:`t`,value:r.toJSON(e).uuid}:r&&r.isColor?t.uniforms[n]={type:`c`,value:r.getHex()}:r&&r.isVector2?t.uniforms[n]={type:`v2`,value:r.toArray()}:r&&r.isVector3?t.uniforms[n]={type:`v3`,value:r.toArray()}:r&&r.isVector4?t.uniforms[n]={type:`v4`,value:r.toArray()}:r&&r.isMatrix3?t.uniforms[n]={type:`m3`,value:r.toArray()}:r&&r.isMatrix4?t.uniforms[n]={type:`m4`,value:r.toArray()}:t.uniforms[n]={value:r}}Object.keys(this.defines).length>0&&(t.defines=this.defines),t.vertexShader=this.vertexShader,t.fragmentShader=this.fragmentShader,t.lights=this.lights,t.clipping=this.clipping;let n={};for(let e in this.extensions)this.extensions[e]===!0&&(n[e]=!0);return Object.keys(n).length>0&&(t.extensions=n),t}fromJSON(e,t){if(super.fromJSON(e,t),e.uniforms!==void 0)for(let n in e.uniforms){let r=e.uniforms[n];switch(this.uniforms[n]={},r.type){case`t`:this.uniforms[n].value=t[r.value]||null;break;case`c`:this.uniforms[n].value=new K().setHex(r.value);break;case`v2`:this.uniforms[n].value=new H().fromArray(r.value);break;case`v3`:this.uniforms[n].value=new U().fromArray(r.value);break;case`v4`:this.uniforms[n].value=new rr().fromArray(r.value);break;case`m3`:this.uniforms[n].value=new W().fromArray(r.value);break;case`m4`:this.uniforms[n].value=new G().fromArray(r.value);break;default:this.uniforms[n].value=r.value}}if(e.defines!==void 0&&(this.defines=e.defines),e.vertexShader!==void 0&&(this.vertexShader=e.vertexShader),e.fragmentShader!==void 0&&(this.fragmentShader=e.fragmentShader),e.glslVersion!==void 0&&(this.glslVersion=e.glslVersion),e.extensions!==void 0)for(let t in e.extensions)this.extensions[t]=e.extensions[t];return e.lights!==void 0&&(this.lights=e.lights),e.clipping!==void 0&&(this.clipping=e.clipping),this}},_u=class extends gu{constructor(e){super(e),this.isRawShaderMaterial=!0,this.type=`RawShaderMaterial`}},vu=class extends Eo{constructor(e){super(),this.isMeshStandardMaterial=!0,this.type=`MeshStandardMaterial`,this.defines={STANDARD:``},this.color=new K(0xffffff),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new K(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=0,this.normalScale=new H(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new _r,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap=`round`,this.wireframeLinejoin=`round`,this.flatShading=!1,this.fog=!0,this.setValues(e)}copy(e){return super.copy(e),this.defines={STANDARD:``},this.color.copy(e.color),this.roughness=e.roughness,this.metalness=e.metalness,this.map=e.map,this.lightMap=e.lightMap,this.lightMapIntensity=e.lightMapIntensity,this.aoMap=e.aoMap,this.aoMapIntensity=e.aoMapIntensity,this.emissive.copy(e.emissive),this.emissiveMap=e.emissiveMap,this.emissiveIntensity=e.emissiveIntensity,this.bumpMap=e.bumpMap,this.bumpScale=e.bumpScale,this.normalMap=e.normalMap,this.normalMapType=e.normalMapType,this.normalScale.copy(e.normalScale),this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.roughnessMap=e.roughnessMap,this.metalnessMap=e.metalnessMap,this.alphaMap=e.alphaMap,this.envMap=e.envMap,this.envMapRotation.copy(e.envMapRotation),this.envMapIntensity=e.envMapIntensity,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this.wireframeLinecap=e.wireframeLinecap,this.wireframeLinejoin=e.wireframeLinejoin,this.flatShading=e.flatShading,this.fog=e.fog,this}},yu=class extends vu{constructor(e){super(),this.isMeshPhysicalMaterial=!0,this.defines={STANDARD:``,PHYSICAL:``},this.type=`MeshPhysicalMaterial`,this.anisotropyRotation=0,this.anisotropyMap=null,this.clearcoatMap=null,this.clearcoatRoughness=0,this.clearcoatRoughnessMap=null,this.clearcoatNormalScale=new H(1,1),this.clearcoatNormalMap=null,this.diffuseRoughnessMap=null,this.ior=1.5,this.iridescenceMap=null,this.iridescenceIOR=1.3,this.iridescenceThicknessMinimum=100,this.iridescenceThicknessMaximum=400,this.iridescenceThicknessMap=null,this.sheenColor=new K(0),this.sheenColorMap=null,this.sheenRoughness=1,this.sheenRoughnessMap=null,this.transmissionMap=null,this.thickness=0,this.thicknessMap=null,this.attenuationDistance=1/0,this.attenuationColor=new K(1,1,1),this.specularIntensity=1,this.specularIntensityMap=null,this.specularColor=new K(1,1,1),this.specularColorMap=null,this._anisotropy=0,this._clearcoat=0,this._diffuseRoughness=0,this._dispersion=0,this._iridescence=0,this._retroreflectivity=0,this._sheen=0,this._transmission=0,this.setValues(e)}get anisotropy(){return this._anisotropy}set anisotropy(e){this._anisotropy>0!=e>0&&this.version++,this._anisotropy=e}get clearcoat(){return this._clearcoat}set clearcoat(e){this._clearcoat>0!=e>0&&this.version++,this._clearcoat=e}get diffuseRoughness(){return this._diffuseRoughness}set diffuseRoughness(e){this._diffuseRoughness>0!=e>0&&this.version++,this._diffuseRoughness=e}get iridescence(){return this._iridescence}set iridescence(e){this._iridescence>0!=e>0&&this.version++,this._iridescence=e}get dispersion(){return this._dispersion}set dispersion(e){this._dispersion>0!=e>0&&this.version++,this._dispersion=e}get reflectivity(){return V(2.5*(this.ior-1)/(this.ior+1),0,1)}set reflectivity(e){this.ior=(1+.4*e)/(1-.4*e)}get retroreflectivity(){return this._retroreflectivity}set retroreflectivity(e){this._retroreflectivity>0!=e>0&&this.version++,this._retroreflectivity=e}get sheen(){return this._sheen}set sheen(e){this._sheen>0!=e>0&&this.version++,this._sheen=e}get transmission(){return this._transmission}set transmission(e){this._transmission>0!=e>0&&this.version++,this._transmission=e}get iridescenceThicknessRange(){return wt(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),[this.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum]}set iridescenceThicknessRange(e){wt(`MeshPhysicalMaterial: The "iridescenceThicknessRange" property has been replaced by "iridescenceThicknessMinimum" and "iridescenceThicknessMaximum".`),this.iridescenceThicknessMinimum=e[0],this.iridescenceThicknessMaximum=e[1]}copy(e){return super.copy(e),this.defines={STANDARD:``,PHYSICAL:``},this.anisotropy=e.anisotropy,this.anisotropyRotation=e.anisotropyRotation,this.anisotropyMap=e.anisotropyMap,this.clearcoat=e.clearcoat,this.clearcoatMap=e.clearcoatMap,this.clearcoatRoughness=e.clearcoatRoughness,this.clearcoatRoughnessMap=e.clearcoatRoughnessMap,this.clearcoatNormalMap=e.clearcoatNormalMap,this.clearcoatNormalScale.copy(e.clearcoatNormalScale),this.diffuseRoughness=e.diffuseRoughness,this.diffuseRoughnessMap=e.diffuseRoughnessMap,this.dispersion=e.dispersion,this.ior=e.ior,this.iridescence=e.iridescence,this.iridescenceMap=e.iridescenceMap,this.iridescenceIOR=e.iridescenceIOR,this.iridescenceThicknessMinimum=e.iridescenceThicknessMinimum,this.iridescenceThicknessMaximum=e.iridescenceThicknessMaximum,this.iridescenceThicknessMap=e.iridescenceThicknessMap,this.retroreflectivity=e.retroreflectivity,this.sheen=e.sheen,this.sheenColor.copy(e.sheenColor),this.sheenColorMap=e.sheenColorMap,this.sheenRoughness=e.sheenRoughness,this.sheenRoughnessMap=e.sheenRoughnessMap,this.transmission=e.transmission,this.transmissionMap=e.transmissionMap,this.thickness=e.thickness,this.thicknessMap=e.thicknessMap,this.attenuationDistance=e.attenuationDistance,this.attenuationColor.copy(e.attenuationColor),this.specularIntensity=e.specularIntensity,this.specularIntensityMap=e.specularIntensityMap,this.specularColor.copy(e.specularColor),this.specularColorMap=e.specularColorMap,this}},bu=class extends Eo{constructor(e){super(),this.isMeshDepthMaterial=!0,this.type=`MeshDepthMaterial`,this.depthPacking=ft,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(e)}copy(e){return super.copy(e),this.depthPacking=e.depthPacking,this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this.wireframe=e.wireframe,this.wireframeLinewidth=e.wireframeLinewidth,this}},xu=class extends Eo{constructor(e){super(),this.isMeshDistanceMaterial=!0,this.type=`MeshDistanceMaterial`,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(e)}copy(e){return super.copy(e),this.map=e.map,this.alphaMap=e.alphaMap,this.displacementMap=e.displacementMap,this.displacementScale=e.displacementScale,this.displacementBias=e.displacementBias,this}};function Su(e,t){return!e||e.constructor===t?e:typeof t.BYTES_PER_ELEMENT==`number`?new t(e):Array.prototype.slice.call(e)}function Cu(e){return e!==void 0&&e.inTangents!==void 0&&e.outTangents!==void 0}function wu(e){let t=e.length,n=Array(t);for(let e=0;e!==t;++e)n[e]=e;return n.sort(function(t,n){return e[t]-e[n]}),n}function Tu(e,t,n){let r=e.length,i=new e.constructor(r);for(let a=0,o=0;o!==r;++a){let r=n[a]*t;for(let n=0;n!==t;++n)i[o++]=e[r+n]}return i}var Eu=class{constructor(e,t,n,r){this.parameterPositions=e,this._cachedIndex=0,this.resultBuffer=r===void 0?new t.constructor(n):r,this.sampleValues=t,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(e){let t=this.parameterPositions,n=this._cachedIndex,r=t[n],i=t[n-1];e:{t:{let a;n:{r:if(!(e<r)){for(let a=n+2;;){if(r===void 0){if(e<i)break r;return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(i=r,r=t[++n],e<r)break t}a=t.length;break n}if(!(e>=i)){let o=t[1];e<o&&(n=2,i=o);for(let a=n-2;;){if(i===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===a)break;if(r=i,i=t[--n-1],e>=i)break t}a=n,n=0;break n}break e}for(;n<a;){let r=n+a>>>1;e<t[r]?a=r:n=r+1}if(r=t[n],(i=t[n-1])===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(r===void 0)return n=t.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,i,r)}return this.interpolate_(n,i,e,r)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r;for(let e=0;e!==r;++e)t[e]=n[i+e];return t}interpolate_(){throw Error(`THREE.Interpolant: Call to abstract method.`)}intervalChanged_(){}},ed=class extends Eu{constructor(e,t,n,r){super(e,t,n,r),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:lt,endingEnd:lt}}intervalChanged_(e,t,n){let r=this.parameterPositions,i=e-2,a=e+1,o=r[i],s=r[a];if(o===void 0)switch(this.getSettings_().endingStart){case ut:i=e,o=2*t-n;break;case dt:i=r.length-2,o=t+r[i]-r[i+1];break;default:i=e,o=n}if(s===void 0)switch(this.getSettings_().endingEnd){case ut:a=e,s=2*n-t;break;case dt:a=1,s=n+r[1]-r[0];break;default:a=e-1,s=t}let c=(n-t)*.5,l=this.valueSize;this._weightPrev=c/(t-o),this._weightNext=c/(s-n),this._offsetPrev=i*l,this._offsetNext=a*l}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this._offsetPrev,u=this._offsetNext,d=this._weightPrev,f=this._weightNext,p=(n-t)/(r-t),m=p*p,h=m*p,g=-d*h+2*d*m-d*p,_=(1+d)*h+(-1.5-2*d)*m+(-.5+d)*p+1,v=(-1-f)*h+(1.5+f)*m+.5*p,y=f*h-f*m;for(let e=0;e!==o;++e)i[e]=g*a[l+e]+_*a[c+e]+v*a[s+e]+y*a[u+e];return i}},td=class extends Eu{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=(n-t)/(r-t),u=1-l;for(let e=0;e!==o;++e)i[e]=a[c+e]*u+a[s+e]*l;return i}},nd=class extends Eu{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e){return this.copySampleValue_(e-1)}},rd=class extends Eu{interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=e*o,c=s-o,l=this.inTangents,u=this.outTangents;if(!l||!u){let e=(n-t)/(r-t),l=1-e;for(let t=0;t!==o;++t)i[t]=a[c+t]*l+a[s+t]*e;return i}let d=o*2,f=e-1;for(let p=0;p!==o;++p){let o=a[c+p],m=a[s+p],h=f*d+p*2,g=u[h],_=u[h+1],v=e*d+p*2,y=l[v],b=l[v+1],x=od(n,t,g,y,r);i[p]=id(x,o,_,b,m)}return i}};function id(e,t,n,r,i){let a=1-e;return a*a*a*t+3*a*a*e*n+3*a*e*e*r+e*e*e*i}function ad(e,t,n,r,i){let a=1-e;return 3*a*a*(n-t)+6*a*e*(r-n)+3*e*e*(i-r)}function od(e,t,n,r,i){let a=(e-t)/(i-t);for(let o=0;o<8;o++){let o=id(a,t,n,r,i)-e;if(Math.abs(o)<1e-10)break;let s=ad(a,t,n,r,i);if(Math.abs(s)<1e-10)break;a=Math.max(0,Math.min(1,a-o/s))}return a}var sd=class{constructor(e,t,n,r){if(e===void 0)throw Error(`THREE.KeyframeTrack: track name is undefined`);if(t===void 0||t.length===0)throw Error(`THREE.KeyframeTrack: no keyframes in track named `+e);this.name=e,this.times=Su(t,this.TimeBufferType),this.values=Su(n,this.ValueBufferType),this.setInterpolation(r||this.DefaultInterpolation)}static toJSON(e){let t=e.constructor,n;if(t.toJSON!==this.toJSON)n=t.toJSON(e);else{n={name:e.name,times:Su(e.times,Array),values:Su(e.values,Array)};let t=e.getInterpolation();t!==e.DefaultInterpolation&&(n.interpolation=t),Cu(e.settings)&&(n.settings={inTangents:Su(e.settings.inTangents,Array),outTangents:Su(e.settings.outTangents,Array)})}return n.type=e.ValueTypeName,n}InterpolantFactoryMethodDiscrete(e){return new nd(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodLinear(e){return new td(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodSmooth(e){return new ed(this.times,this.values,this.getValueSize(),e)}InterpolantFactoryMethodBezier(e){let t=new rd(this.times,this.values,this.getValueSize(),e);return this.settings&&(t.inTangents=this.settings.inTangents,t.outTangents=this.settings.outTangents),t}setInterpolation(e){let t;switch(e){case ot:t=this.InterpolantFactoryMethodDiscrete;break;case st:t=this.InterpolantFactoryMethodLinear;break;case ct:t=this.InterpolantFactoryMethodSmooth;break;case I:t=this.InterpolantFactoryMethodBezier}if(t===void 0){let t=`unsupported interpolation for `+this.ValueTypeName+` keyframe track named `+this.name;if(this.createInterpolant===void 0){if(e!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw Error(t)}return z(`KeyframeTrack:`,t),this}return this.createInterpolant=t,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ot;case this.InterpolantFactoryMethodLinear:return st;case this.InterpolantFactoryMethodSmooth:return ct;case this.InterpolantFactoryMethodBezier:return I}}getValueSize(){return this.values.length/this.times.length}shift(e){if(e!==0){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]+=e;Cu(this.settings)&&(cd(this.settings.inTangents,e),cd(this.settings.outTangents,e))}return this}scale(e){if(e!==1){let t=this.times;for(let n=0,r=t.length;n!==r;++n)t[n]*=e;Cu(this.settings)&&(ld(this.settings.inTangents,e),ld(this.settings.outTangents,e))}return this}trim(e,t){let n=this.times,r=n.length,i=0,a=r-1;for(;i!==r&&n[i]<e;)++i;for(;a!==-1&&n[a]>t;)--a;if(++a,i!==0||a!==r){i>=a&&(a=Math.max(a,1),i=a-1);let e=this.getValueSize();this.times=n.slice(i,a),this.values=this.values.slice(i*e,a*e)}return this}validate(){let e=!0,t=this.getValueSize();t-Math.floor(t)!==0&&(B(`KeyframeTrack: Invalid value size in track.`,this),e=!1);let n=this.times,r=this.values,i=n.length;i===0&&(B(`KeyframeTrack: Track is empty.`,this),e=!1);let a=null;for(let t=0;t!==i;t++){let r=n[t];if(typeof r==`number`&&isNaN(r)){B(`KeyframeTrack: Time is not a valid number.`,this,t,r),e=!1;break}if(a!==null&&a>r){B(`KeyframeTrack: Out of order keys.`,this,t,r,a),e=!1;break}a=r}if(r!==void 0&&ArrayBuffer.isView(r)&&!(r instanceof DataView))for(let t=0,n=r.length;t!==n;++t){let n=r[t];if(isNaN(n)){B(`KeyframeTrack: Value is not a valid number.`,this,t,n),e=!1;break}}return e}optimize(){let e=this.times.slice(),t=this.values.slice(),n=this.getValueSize(),r=this.getInterpolation()===ct,i=e.length-1,a=1;for(let o=1;o<i;++o){let i=!1,s=e[o];if(s!==e[o+1]&&(o!==1||s!==e[0])){if(r)i=!0;else{let e=o*n,r=e-n,a=e+n;for(let o=0;o!==n;++o){let n=t[e+o];if(n!==t[r+o]||n!==t[a+o]){i=!0;break}}}}if(i){if(o!==a){e[a]=e[o];let r=o*n,i=a*n;for(let e=0;e!==n;++e)t[i+e]=t[r+e]}++a}}if(i>0){e[a]=e[i];for(let e=i*n,r=a*n,o=0;o!==n;++o)t[r+o]=t[e+o];++a}return a===e.length?(this.times=e,this.values=t):(this.times=e.slice(0,a),this.values=t.slice(0,a*n)),this}clone(){let e=this.times.slice(),t=this.values.slice(),n=new this.constructor(this.name,e,t);return n.createInterpolant=this.createInterpolant,Cu(this.settings)&&(n.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),n}};function cd(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]+=t}function ld(e,t){for(let n=0,r=e.length;n!==r;n+=2)e[n]*=t}sd.prototype.ValueTypeName=``,sd.prototype.TimeBufferType=Float32Array,sd.prototype.ValueBufferType=Float32Array,sd.prototype.DefaultInterpolation=st;var ud=class extends sd{constructor(e,t,n){super(e,t,n)}};ud.prototype.ValueTypeName=`bool`,ud.prototype.ValueBufferType=Array,ud.prototype.DefaultInterpolation=ot,ud.prototype.InterpolantFactoryMethodLinear=void 0,ud.prototype.InterpolantFactoryMethodSmooth=void 0;var dd=class extends sd{constructor(e,t,n,r){super(e,t,n,r)}};dd.prototype.ValueTypeName=`color`;var fd=class extends sd{constructor(e,t,n,r){super(e,t,n,r)}};fd.prototype.ValueTypeName=`number`;var pd=class extends Eu{constructor(e,t,n,r){super(e,t,n,r)}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=(n-t)/(r-t),c=e*o;for(let e=c+o;c!==e;c+=4)pn.slerpFlat(i,0,a,c-o,a,c,s);return i}},md=class extends sd{constructor(e,t,n,r){super(e,t,n,r)}InterpolantFactoryMethodLinear(e){return new pd(this.times,this.values,this.getValueSize(),e)}};md.prototype.ValueTypeName=`quaternion`,md.prototype.InterpolantFactoryMethodSmooth=void 0;var hd=class extends sd{constructor(e,t,n){super(e,t,n)}};hd.prototype.ValueTypeName=`string`,hd.prototype.ValueBufferType=Array,hd.prototype.DefaultInterpolation=ot,hd.prototype.InterpolantFactoryMethodLinear=void 0,hd.prototype.InterpolantFactoryMethodSmooth=void 0;var gd=class extends sd{constructor(e,t,n,r){super(e,t,n,r)}};gd.prototype.ValueTypeName=`vector`;var _d=class{constructor(e=``,t=-1,n=[],r=L){this.name=e,this.tracks=n,this.duration=t,this.blendMode=r,this.uuid=an(),this.userData={},this.duration<0&&this.resetDuration()}static parse(e){let t=[],n=e.tracks,r=1/(e.fps||1);for(let e=0,i=n.length;e!==i;++e)t.push(vd(n[e]).scale(r));let i=new this(e.name,e.duration,t,e.blendMode);return i.uuid=e.uuid,i.userData=JSON.parse(e.userData||`{}`),i}static toJSON(e){let t=[],n=e.tracks,r={name:e.name,duration:e.duration,tracks:t,uuid:e.uuid,blendMode:e.blendMode,userData:JSON.stringify(e.userData)};for(let e=0,r=n.length;e!==r;++e)t.push(sd.toJSON(n[e]));return r}static CreateFromMorphTargetSequence(e,t,n,r){let i=t.length,a=[];for(let e=0;e<i;e++){let o=[],s=[];o.push((e+i-1)%i,e,(e+1)%i),s.push(0,1,0);let c=wu(o);o=Tu(o,1,c),s=Tu(s,1,c),!r&&o[0]===0&&(o.push(i),s.push(s[0])),a.push(new fd(`.morphTargetInfluences[`+t[e].name+`]`,o,s).scale(1/n))}return new this(e,-1,a)}static findByName(e,t){let n=e;Array.isArray(e)||(n=e.geometry&&e.geometry.animations||e.animations);for(let e=0;e<n.length;e++)if(n[e].name===t)return n[e];return null}static CreateClipsFromMorphTargetSequences(e,t,n){let r={},i=/^([\w-]*?)([\d]+)$/;for(let t=0,n=e.length;t<n;t++){let n=e[t],a=n.name.match(i);if(a&&a.length>1){let e=a[1],t=r[e];t||(r[e]=t=[]),t.push(n)}}let a=[];for(let e in r)a.push(this.CreateFromMorphTargetSequence(e,r[e],t,n));return a}resetDuration(){let e=this.tracks,t=0;for(let n=0,r=e.length;n!==r;++n){let e=this.tracks[n];t=Math.max(t,e.times[e.times.length-1])}return this.duration=t,this}trim(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].trim(0,this.duration);return this}validate(){let e=!0;for(let t=0;t<this.tracks.length;t++)e&&=this.tracks[t].validate();return e}optimize(){for(let e=0;e<this.tracks.length;e++)this.tracks[e].optimize();return this}clone(){let e=[];for(let t=0;t<this.tracks.length;t++)e.push(this.tracks[t].clone());let t=new this.constructor(this.name,this.duration,e,this.blendMode);return t.userData=JSON.parse(JSON.stringify(this.userData)),t}toJSON(){return this.constructor.toJSON(this)}};function vd(e){if(e.type===void 0)throw Error(`THREE.KeyframeTrack: track type undefined, can not parse`);let t=function(e){switch(e.toLowerCase()){case`scalar`:case`double`:case`float`:case`number`:case`integer`:return fd;case`vector`:case`vector2`:case`vector3`:case`vector4`:return gd;case`color`:return dd;case`quaternion`:return md;case`bool`:case`boolean`:return ud;case`string`:return hd}throw Error(`THREE.KeyframeTrack: Unsupported typeName: `+e)}(e.type),n;if(e.times===void 0){let t=[],n=[];(function(e,t,n,r){let i=1,a=e[0];for(;a!==void 0&&a[r]===void 0;)a=e[i++];if(a===void 0)return;let o=a[r];if(o!==void 0){if(Array.isArray(o))do(o=a[r])!==void 0&&(t.push(a.time),n.push(...o)),a=e[i++];while(a!==void 0);else if(o.toArray!==void 0)do(o=a[r])!==void 0&&(t.push(a.time),o.toArray(n,n.length)),a=e[i++];while(a!==void 0);else do(o=a[r])!==void 0&&(t.push(a.time),n.push(o)),a=e[i++];while(a!==void 0)}})(e.keys,t,n,`value`),e.times=t,e.values=n}return n=t.parse===void 0?new t(e.name,e.times,e.values,e.interpolation):t.parse(e),Cu(e.settings)&&(n.settings={inTangents:Su(e.settings.inTangents,Float32Array),outTangents:Su(e.settings.outTangents,Float32Array)}),n}var yd={enabled:!1,files:{},add:function(e,t){this.enabled!==!1&&(bd(e)||(this.files[e]=t))},get:function(e){if(this.enabled!==!1&&!bd(e))return this.files[e]},remove:function(e){delete this.files[e]},clear:function(){this.files={}}};function bd(e){try{let t=e.slice(e.indexOf(`:`)+1);return new URL(t).protocol===`blob:`}catch{return!1}}var xd=new class{constructor(e,t,n){let r=this,i=!1,a=0,o=0,s,c=[];this.onStart=void 0,this.onLoad=e,this.onProgress=t,this.onError=n,this._abortController=null,this.itemStart=function(e){o++,i===!1&&r.onStart!==void 0&&r.onStart(e,a,o),i=!0},this.itemEnd=function(e){a++,r.onProgress!==void 0&&r.onProgress(e,a,o),a===o&&(i=!1,r.onLoad!==void 0&&r.onLoad())},this.itemError=function(e){r.onError!==void 0&&r.onError(e)},this.resolveURL=function(e){return e=e.normalize(`NFC`),s?s(e):e},this.setURLModifier=function(e){return s=e,this},this.addHandler=function(e,t){return c.push(e,t),this},this.removeHandler=function(e){let t=c.indexOf(e);return t!==-1&&c.splice(t,2),this},this.getHandler=function(e){for(let t=0,n=c.length;t<n;t+=2){let n=c[t],r=c[t+1];if(n.global&&(n.lastIndex=0),n.test(e))return r}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||=new AbortController,this._abortController}},Sd=class{constructor(e){this.manager=e===void 0?xd:e,this.crossOrigin=`anonymous`,this.withCredentials=!1,this.path=``,this.resourcePath=``,this.requestHeader={},this.priority=`auto`,this.cache=`default`,typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}load(){}loadAsync(e,t){let n=this;return new Promise(function(r,i){n.load(e,r,t,i)})}parse(){}setCrossOrigin(e){return this.crossOrigin=e,this}setWithCredentials(e){return this.withCredentials=e,this}setPath(e){return this.path=e,this}setResourcePath(e){return this.resourcePath=e,this}setRequestHeader(e){return this.requestHeader=e,this}setPriority(e){return this.priority=e,this}setCache(e){return this.cache=e,this}abort(){return this}};Sd.DEFAULT_MATERIAL_NAME=`__DEFAULT`;var Cd={},wd=class extends Error{constructor(e,t){super(e),this.response=t}},Td=class extends Sd{constructor(e){super(e),this.mimeType=``,this.responseType=``,this._abortController=new AbortController}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=yd.get(`file:${e}`);if(i!==void 0){this.manager.itemStart(e),setTimeout(()=>{t&&t(i),this.manager.itemEnd(e)},0);return}if(Cd[e]!==void 0){Cd[e].push({onLoad:t,onProgress:n,onError:r});return}Cd[e]=[],Cd[e].push({onLoad:t,onProgress:n,onError:r});let a=new Request(e,{headers:new Headers(this.requestHeader),credentials:this.withCredentials?`include`:`same-origin`,priority:this.priority,cache:this.cache,signal:typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal}),o=this.mimeType,s=this.responseType;fetch(a).then(t=>{if(t.status===200||t.status===0){if(t.status===0&&z(`FileLoader: HTTP Status 0 received.`),typeof ReadableStream>`u`||t.body===void 0||t.body.getReader===void 0)return t;let n=Cd[e],r=t.body.getReader(),i=t.headers.get(`X-File-Size`)||t.headers.get(`Content-Length`),a=i?parseInt(i):0,o=a!==0,s=0,c=new ReadableStream({start(e){t();function t(){r.read().then(({done:r,value:i})=>{if(r)e.close();else{s+=i.byteLength;let r=new ProgressEvent(`progress`,{lengthComputable:o,loaded:s,total:a});for(let e=0,t=n.length;e<t;e++){let t=n[e];t.onProgress&&t.onProgress(r)}e.enqueue(i),t()}},t=>{e.error(t)})}}});return new Response(c)}throw new wd(`fetch for "${t.url}" responded with ${t.status}: ${t.statusText}`,t)}).then(e=>{switch(s){case`arraybuffer`:return e.arrayBuffer();case`blob`:return e.blob();case`document`:return e.text().then(e=>new DOMParser().parseFromString(e,o));case`json`:return e.json();default:if(o===``)return e.text();{let t=/charset="?([^;"\s]*)"?/i.exec(o),n=t&&t[1]?t[1].toLowerCase():void 0,r=new TextDecoder(n);return e.arrayBuffer().then(e=>r.decode(e))}}}).then(t=>{yd.add(`file:${e}`,t);let n=Cd[e];delete Cd[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onLoad&&r.onLoad(t)}}).catch(t=>{let n=Cd[e];if(n===void 0)throw this.manager.itemError(e),t;delete Cd[e];for(let e=0,r=n.length;e<r;e++){let r=n[e];r.onError&&r.onError(t)}this.manager.itemError(e)}).finally(()=>{this.manager.itemEnd(e)}),this.manager.itemStart(e)}setResponseType(e){return this.responseType=e,this}setMimeType(e){return this.mimeType=e,this}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},Ed=new WeakMap,ef=class extends Sd{constructor(e){super(e)}load(e,t,n,r){this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=yd.get(`image:${e}`);if(a!==void 0){if(a.complete===!0)i.manager.itemStart(e),setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);else{let e=Ed.get(a);e===void 0&&(e=[],Ed.set(a,e)),e.push({onLoad:t,onError:r})}return a}let o=bt(`img`);function s(){l(),t&&t(this);let n=Ed.get(this)||[];for(let e=0;e<n.length;e++){let t=n[e];t.onLoad&&t.onLoad(this)}Ed.delete(this),i.manager.itemEnd(e)}function c(t){l(),r&&r(t),yd.remove(`image:${e}`);let n=Ed.get(this)||[];for(let e=0;e<n.length;e++){let r=n[e];r.onError&&r.onError(t)}Ed.delete(this),i.manager.itemError(e),i.manager.itemEnd(e)}function l(){o.removeEventListener(`load`,s,!1),o.removeEventListener(`error`,c,!1)}return o.addEventListener(`load`,s,!1),o.addEventListener(`error`,c,!1),e.slice(0,5)!==`data:`&&this.crossOrigin!==void 0&&(o.crossOrigin=this.crossOrigin),yd.add(`image:${e}`,o),i.manager.itemStart(e),o.fetchPriority=this.priority,o.src=e,o}},tf=class extends Sd{constructor(e){super(e)}load(e,t,n,r){let i=new nr,a=new ef(this.manager);return a.setPriority(this.priority),a.setCache(this.cache),a.setCrossOrigin(this.crossOrigin),a.setPath(this.path),a.load(e,function(e){i.image=e,i.needsUpdate=!0,t!==void 0&&t(i)},n,r),i}},nf=class extends li{static registerNode(e){this.prototype._lightNode=e}constructor(e,t=1){super(),this.isLight=!0,this.type=`Light`,this.color=new K(e),this.intensity=t}copy(e,t){return super.copy(e,t),this.color.copy(e.color),this.intensity=e.intensity,this}toJSON(e){let t=super.toJSON(e);return t.object.color=this.color.getHex(),t.object.intensity=this.intensity,t}},rf=new G,af=new U,of=new U,sf=class{constructor(e){this.camera=e,this.intensity=1,this.bias=0,this.biasNode=null,this.filterNode=null,this.shadowNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new H(512,512),this.mapType=u,this.map=null,this.mapPass=null,this.matrix=new G,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new tl,this._frameExtents=new H(1,1),this._viewportCount=1,this._viewports=[new rr(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(e){let t=this.camera;af.setFromMatrixPosition(e.matrixWorld),t.position.copy(af),of.setFromMatrixPosition(e.target.matrixWorld),t.lookAt(of),t.updateMatrixWorld(),this._updateMatrix(t,this.matrix,this._frustum)}_updateMatrix(e,t,n,r){rf.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),n.setFromProjectionMatrix(rf,e.coordinateSystem,e.reversedDepth);let i=this._frameExtents,a=r?r.z/i.x:1,o=r?r.w/i.y:1,s=r?r.x/i.x:0,c=r?r.y/i.y:0;e.coordinateSystem===2001||e.reversedDepth?t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,1,0,0,0,0,1):t.set(.5*a,0,0,.5*a+s,0,.5*o,0,.5*o+c,0,0,.5,.5,0,0,0,1),t.multiply(rf)}getViewport(e){return this._viewports[e]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(e){return this.camera=e.camera.clone(),this.intensity=e.intensity,this.bias=e.bias,this.radius=e.radius,this.autoUpdate=e.autoUpdate,this.needsUpdate=e.needsUpdate,this.normalBias=e.normalBias,this.blurSamples=e.blurSamples,this.mapSize.copy(e.mapSize),this.mapType=e.mapType,this.biasNode=e.biasNode,this.filterNode=e.filterNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let e={};return e.intensity=this.intensity,e.bias=this.bias,e.normalBias=this.normalBias,e.radius=this.radius,e.autoUpdate=this.autoUpdate,e.blurSamples=this.blurSamples,e.mapSize=this.mapSize.toArray(),e.mapType=this.mapType,e.camera=this.camera.toJSON(!1).object,delete e.camera.matrix,e}},cf=new U,lf=new pn,uf=new U,df=class extends li{constructor(){super(),this.isCamera=!0,this.type=`Camera`,this.matrixWorldInverse=new G,this.projectionMatrix=new G,this.projectionMatrixInverse=new G,this.coordinateSystem=yt,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(e,t){return super.copy(e,t),this.matrixWorldInverse.copy(e.matrixWorldInverse),this.projectionMatrix.copy(e.projectionMatrix),this.projectionMatrixInverse.copy(e.projectionMatrixInverse),this.coordinateSystem=e.coordinateSystem,this}getWorldDirection(e){return super.getWorldDirection(e).negate()}updateMatrixWorld(e){super.updateMatrixWorld(e),this.matrixWorld.decompose(cf,lf,uf),uf.x===1&&uf.y===1&&uf.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cf,lf,uf.set(1,1,1)).invert()}updateWorldMatrix(e,t,n=!1){let r=super.updateWorldMatrix(e,t,n);return this.matrixWorld.decompose(cf,lf,uf),uf.x===1&&uf.y===1&&uf.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose(cf,lf,uf.set(1,1,1)).invert(),r}clone(){return new this.constructor().copy(this)}},ff=new U,pf=new H,mf=new H,hf=class extends df{constructor(e=50,t=1,n=.1,r=2e3){super(),this.isPerspectiveCamera=!0,this.type=`PerspectiveCamera`,this.fov=e,this.zoom=1,this.near=n,this.far=r,this.focus=10,this.aspect=t,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.fov=e.fov,this.zoom=e.zoom,this.near=e.near,this.far=e.far,this.focus=e.focus,this.aspect=e.aspect,this.view=e.view===null?null:Object.assign({},e.view),this.filmGauge=e.filmGauge,this.filmOffset=e.filmOffset,this}setFocalLength(e){let t=.5*this.getFilmHeight()/e;this.fov=rn*2*Math.atan(t),this.updateProjectionMatrix()}getFocalLength(){let e=Math.tan(nn*.5*this.fov);return .5*this.getFilmHeight()/e}getEffectiveFOV(){return rn*2*Math.atan(Math.tan(nn*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(e,t,n){ff.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),t.set(ff.x,ff.y).multiplyScalar(-e/ff.z),ff.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(ff.x,ff.y).multiplyScalar(-e/ff.z)}getViewSize(e,t){return this.getViewBounds(e,pf,mf),t.subVectors(mf,pf)}setViewOffset(e,t,n,r,i,a){this.aspect=e/t,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=this.near,t=e*Math.tan(nn*.5*this.fov)/this.zoom,n=2*t,r=this.aspect*n,i=-.5*r,a=this.view;if(this.view!==null&&this.view.enabled){let e=a.fullWidth,o=a.fullHeight;i+=a.offsetX*r/e,t-=a.offsetY*n/o,r*=a.width/e,n*=a.height/o}let o=this.filmOffset;o!==0&&(i+=e*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(i,i+r,t,t-n,e,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.fov=this.fov,t.object.zoom=this.zoom,t.object.near=this.near,t.object.far=this.far,t.object.focus=this.focus,t.object.aspect=this.aspect,this.view!==null&&(t.object.view=Object.assign({},this.view)),t.object.filmGauge=this.filmGauge,t.object.filmOffset=this.filmOffset,t}},gf=class extends sf{constructor(){super(new hf(50,1,.5,500)),this.isSpotLightShadow=!0,this.focus=1,this.aspect=1}updateMatrices(e){let t=this.camera,n=rn*2*e.angle*this.focus,r=this.mapSize.width/this.mapSize.height*this.aspect,i=e.distance||t.far;(n!==t.fov||r!==t.aspect||i!==t.far)&&(t.fov=n,t.aspect=r,t.far=i,t.updateProjectionMatrix()),super.updateMatrices(e)}copy(e){return super.copy(e),this.focus=e.focus,this.aspect=e.aspect,this}toJSON(){let e=super.toJSON();return e.focus=this.focus,e.aspect=this.aspect,e}},_f=class extends nf{constructor(e,t,n=0,r=Math.PI/3,i=0,a=2){super(e,t),this.isSpotLight=!0,this.type=`SpotLight`,this.position.copy(li.DEFAULT_UP),this.updateMatrix(),this.target=new li,this.distance=n,this.angle=r,this.penumbra=i,this.decay=a,this.map=null,this.shadow=new gf}get power(){return this.intensity*Math.PI}set power(e){this.intensity=e/Math.PI}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.angle=e.angle,this.penumbra=e.penumbra,this.decay=e.decay,this.target=e.target.clone(),this.map=e.map,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.angle=this.angle,t.object.decay=this.decay,t.object.penumbra=this.penumbra,t.object.target=this.target.uuid,this.map&&this.map.isTexture&&(t.object.map=this.map.toJSON(e).uuid),t.object.shadow=this.shadow.toJSON(),t}},vf=class extends sf{constructor(){super(new hf(90,1,.5,500)),this.isPointLightShadow=!0}},yf=class extends nf{constructor(e,t,n=0,r=2){super(e,t),this.isPointLight=!0,this.type=`PointLight`,this.distance=n,this.decay=r,this.shadow=new vf}get power(){return this.intensity*4*Math.PI}set power(e){this.intensity=e/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.distance=e.distance,this.decay=e.decay,this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.distance=this.distance,t.object.decay=this.decay,t.object.shadow=this.shadow.toJSON(),t}},bf=class extends df{constructor(e=-1,t=1,n=1,r=-1,i=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type=`OrthographicCamera`,this.zoom=1,this.view=null,this.left=e,this.right=t,this.top=n,this.bottom=r,this.near=i,this.far=a,this.updateProjectionMatrix()}copy(e,t){return super.copy(e,t),this.left=e.left,this.right=e.right,this.top=e.top,this.bottom=e.bottom,this.near=e.near,this.far=e.far,this.zoom=e.zoom,this.view=e.view===null?null:Object.assign({},e.view),this}setViewOffset(e,t,n,r,i,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=e,this.view.fullHeight=t,this.view.offsetX=n,this.view.offsetY=r,this.view.width=i,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let e=(this.right-this.left)/(2*this.zoom),t=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,r=(this.top+this.bottom)/2,i=n-e,a=n+e,o=r+t,s=r-t;if(this.view!==null&&this.view.enabled){let e=(this.right-this.left)/this.view.fullWidth/this.zoom,t=(this.top-this.bottom)/this.view.fullHeight/this.zoom;i+=e*this.view.offsetX,a=i+e*this.view.width,o-=t*this.view.offsetY,s=o-t*this.view.height}this.projectionMatrix.makeOrthographic(i,a,o,s,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(e){let t=super.toJSON(e);return t.object.zoom=this.zoom,t.object.left=this.left,t.object.right=this.right,t.object.top=this.top,t.object.bottom=this.bottom,t.object.near=this.near,t.object.far=this.far,this.view!==null&&(t.object.view=Object.assign({},this.view)),t}},xf=class extends sf{constructor(){super(new bf(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Sf=class extends nf{constructor(e,t){super(e,t),this.isDirectionalLight=!0,this.type=`DirectionalLight`,this.position.copy(li.DEFAULT_UP),this.updateMatrix(),this.target=new li,this.shadow=new xf}dispose(){super.dispose(),this.shadow.dispose()}copy(e,t){return super.copy(e,t),this.target=e.target.clone(),this.shadow=e.shadow.clone(),this}toJSON(e){let t=super.toJSON(e);return t.object.shadow=this.shadow.toJSON(),t.object.target=this.target.uuid,t}},Cf=class{static extractUrlBase(e){let t=e.lastIndexOf(`/`);return t===-1?`./`:e.slice(0,t+1)}static resolveURL(e,t){return typeof e!=`string`||e===``?``:(/^https?:\/\//i.test(t)&&/^\//.test(e)&&(t=t.replace(/(^https?:\/\/[^\/]+).*/i,`$1`)),/^(https?:)?\/\//i.test(e)||/^data:.*,.*$/i.test(e)||/^blob:.*$/i.test(e)?e:t+e)}},wf=new WeakMap,Tf=class extends Sd{constructor(e){super(e),this.isImageBitmapLoader=!0,typeof createImageBitmap>`u`&&z(`ImageBitmapLoader: createImageBitmap() not supported.`),typeof fetch>`u`&&z(`ImageBitmapLoader: fetch() not supported.`),this.options={premultiplyAlpha:`none`},this._abortController=new AbortController}setOptions(e){return this.options=e,this}load(e,t,n,r){e===void 0&&(e=``),this.path!==void 0&&(e=this.path+e),e=this.manager.resolveURL(e);let i=this,a=yd.get(`image-bitmap:${e}`);if(a!==void 0){if(i.manager.itemStart(e),a.then){a.then(n=>{wf.has(a)===!0?(r&&r(wf.get(a)),i.manager.itemError(e)):t&&t(n),i.manager.itemEnd(e)});return}setTimeout(function(){t&&t(a),i.manager.itemEnd(e)},0);return}let o={};o.credentials=this.withCredentials||this.crossOrigin!==`anonymous`?`include`:`same-origin`,o.headers=this.requestHeader,o.priority=this.priority,o.cache=this.cache,o.signal=typeof AbortSignal.any==`function`?AbortSignal.any([this._abortController.signal,this.manager.abortController.signal]):this._abortController.signal;let s=fetch(e,o).then(function(e){return e.blob()}).then(function(e){return createImageBitmap(e,Object.assign({},i.options,{colorSpaceConversion:`none`}))}).then(function(n){return yd.add(`image-bitmap:${e}`,n),t&&t(n),i.manager.itemEnd(e),n}).catch(function(t){r&&r(t),wf.set(s,t),yd.remove(`image-bitmap:${e}`),i.manager.itemError(e),i.manager.itemEnd(e)});yd.add(`image-bitmap:${e}`,s),i.manager.itemStart(e)}abort(){return this._abortController.abort(),this._abortController=new AbortController,this}},Ef=-90,ep=1,tp=class extends li{constructor(e,t,n){super(),this.type=`CubeCamera`,this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let r=new hf(Ef,ep,e,t);r.layers=this.layers,this.add(r);let i=new hf(Ef,ep,e,t);i.layers=this.layers,this.add(i);let a=new hf(Ef,ep,e,t);a.layers=this.layers,this.add(a);let o=new hf(Ef,ep,e,t);o.layers=this.layers,this.add(o);let s=new hf(Ef,ep,e,t);s.layers=this.layers,this.add(s);let c=new hf(Ef,ep,e,t);c.layers=this.layers,this.add(c)}updateCoordinateSystem(){let e=this.coordinateSystem,t=this.children.concat(),[n,r,i,a,o,s]=t;for(let e of t)this.remove(e);if(e===2e3)n.up.set(0,1,0),n.lookAt(1,0,0),r.up.set(0,1,0),r.lookAt(-1,0,0),i.up.set(0,0,-1),i.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),s.up.set(0,1,0),s.lookAt(0,0,-1);else if(e===2001)n.up.set(0,-1,0),n.lookAt(-1,0,0),r.up.set(0,-1,0),r.lookAt(1,0,0),i.up.set(0,0,1),i.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),s.up.set(0,-1,0),s.lookAt(0,0,-1);else throw Error(`THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: `+e);for(let e of t)this.add(e),e.updateMatrixWorld()}update(e,t){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:r}=this;this.coordinateSystem!==e.coordinateSystem&&(this.coordinateSystem=e.coordinateSystem,this.updateCoordinateSystem());let[i,a,o,s,c,l]=this.children,u=e.getRenderTarget(),d=e.getActiveCubeFace(),f=e.getActiveMipmapLevel(),p=e.xr.enabled;e.xr.enabled=!1;let m=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let h=!1;h=e.isWebGLRenderer===!0?e.state.buffers.depth.getReversed():e.reversedDepthBuffer,e.setRenderTarget(n,0,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,i),e.setRenderTarget(n,1,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,a),e.setRenderTarget(n,2,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,o),e.setRenderTarget(n,3,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,s),e.setRenderTarget(n,4,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,c),n.texture.mipmapsAutoUpdate=m,e.setRenderTarget(n,5,r),h&&e.autoClear===!1&&e.clearDepth(),e.render(t,l),e.setRenderTarget(u,d,f),e.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},np=class extends hf{constructor(e=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=e,this.perCameraFrustumCulled=!1}},rp=RegExp(`[\\[\\]\\.:\\/]`,`g`),n=`[^\\[\\]\\.:\\/]`,r=`((?:WC+[\\/:])*)`.replace(`WC`,n),op=`(?:\\.(WC+)(?:\\[(.+)\\])?)?`.replace(`WC`,n),sp=`\\.(WC+)(?:\\[(.+)\\])?`.replace(`WC`,n),cp=RegExp(`^`+r+`([^\\[\\]:\\/]+)?`+op+sp+`$`),lp=[`material`,`materials`,`bones`,`map`],up=[`__proto__`,`constructor`,`prototype`],dp=class{constructor(e,t,n){let r=n||fp.parseTrackName(t);this._targetGroup=e,this._bindings=e.subscribe_(t,r)}getValue(e,t){this.bind();let n=this._targetGroup.nCachedObjects_,r=this._bindings[n];r!==void 0&&r.getValue(e,t)}setValue(e,t){let n=this._bindings;for(let r=this._targetGroup.nCachedObjects_,i=n.length;r!==i;++r)n[r].setValue(e,t)}bind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].bind()}unbind(){let e=this._bindings;for(let t=this._targetGroup.nCachedObjects_,n=e.length;t!==n;++t)e[t].unbind()}},fp=class e{constructor(t,n,r){this.path=n,this.parsedPath=r||e.parseTrackName(n),this.node=e.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,n,r){return t&&t.isAnimationObjectGroup?new e.Composite(t,n,r):new e(t,n,r)}static sanitizeNodeName(e){return e.replace(/\s/g,`_`).replace(rp,``)}static parseTrackName(e){let t=cp.exec(e);if(t===null)throw Error(`THREE.PropertyBinding: Cannot parse trackName: `+e);let n={nodeName:t[2],objectName:t[3],objectIndex:t[4],propertyName:t[5],propertyIndex:t[6]},r=n.nodeName&&n.nodeName.lastIndexOf(`.`);if(r!==void 0&&r!==-1){let e=n.nodeName.substring(r+1);lp.indexOf(e)!==-1&&(n.nodeName=n.nodeName.substring(0,r),n.objectName=e)}if(n.propertyName===null||n.propertyName.length===0)throw Error(`THREE.PropertyBinding: can not parse propertyName from trackName: `+e);return n}static findNode(e,t){if(t===void 0||t===``||t===`.`||t===-1||t===e.name||t===e.uuid)return e;if(e.skeleton){let n=e.skeleton.getBoneByName(t);if(n!==void 0)return n}if(e.children){let n=function(e){for(let r=0;r<e.length;r++){let i=e[r];if(i.name===t||i.uuid===t)return i;let a=n(i.children);if(a)return a}return null},r=n(e.children);if(r)return r}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(e,t){e[t]=this.targetObject[this.propertyName]}_getValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)e[t++]=n[r]}_getValue_arrayElement(e,t){e[t]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(e,t){this.resolvedProperty.toArray(e,t)}_setValue_direct(e,t){this.targetObject[this.propertyName]=e[t]}_setValue_direct_setNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(e,t){this.targetObject[this.propertyName]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++]}_setValue_array_setNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(e,t){let n=this.resolvedProperty;for(let r=0,i=n.length;r!==i;++r)n[r]=e[t++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(e,t){this.resolvedProperty[this.propertyIndex]=e[t]}_setValue_arrayElement_setNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty[this.propertyIndex]=e[t],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(e,t){this.resolvedProperty.fromArray(e,t)}_setValue_fromArray_setNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(e,t){this.resolvedProperty.fromArray(e,t),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(e,t){this.bind(),this.getValue(e,t)}_setValue_unbound(e,t){this.bind(),this.setValue(e,t)}bind(){let t=this.node,n=this.parsedPath,r=n.objectName,i=n.propertyName,a=n.propertyIndex;if(t||(t=e.findNode(this.rootNode,n.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){z(`PropertyBinding: No target node found for track: `+this.path+`.`);return}if(up.includes(r)||up.includes(n.objectIndex)||up.includes(i)||up.includes(a)){B(`PropertyBinding: Can not bind to unsafe property for track: `+this.path+`.`);return}if(r){let e=n.objectIndex;switch(r){case`materials`:if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.materials){B(`PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.`,this);return}t=t.material.materials;break;case`bones`:if(!t.skeleton){B(`PropertyBinding: Can not bind to bones as node does not have a skeleton.`,this);return}t=t.skeleton.bones;for(let n=0;n<t.length;n++)if(t[n].name===e){e=n;break}break;case`map`:if(`map`in t){t=t.map;break}if(!t.material){B(`PropertyBinding: Can not bind to material as node does not have a material.`,this);return}if(!t.material.map){B(`PropertyBinding: Can not bind to material.map as node.material does not have a map.`,this);return}t=t.material.map;break;default:if(t[r]===void 0){B(`PropertyBinding: Can not bind to objectName of node undefined.`,this);return}t=t[r]}if(e!==void 0){if(t[e]===void 0){B(`PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.`,this,t);return}t=t[e]}}let o=t[i];if(o===void 0){B(`PropertyBinding: Trying to update property for track: `+n.nodeName+`.`+i+` but it wasn't found.`,t);return}let s=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?s=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(s=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(a!==void 0){if(i===`morphTargetInfluences`){if(!t.geometry){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.`,this);return}if(!t.geometry.morphAttributes){B(`PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.`,this);return}t.morphTargetDictionary[a]!==void 0&&(a=t.morphTargetDictionary[a])}if(o[a]===void 0){B(`PropertyBinding: Trying to update property index for track: `+this.path+` but it wasn't found.`,t);return}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=a}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=i;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][s]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};fp.Composite=dp,fp.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3},fp.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2},fp.prototype.GetterByBindingType=[fp.prototype._getValue_direct,fp.prototype._getValue_array,fp.prototype._getValue_arrayElement,fp.prototype._getValue_toArray],fp.prototype.SetterByBindingTypeAndVersioning=[[fp.prototype._setValue_direct,fp.prototype._setValue_direct_setNeedsUpdate,fp.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[fp.prototype._setValue_array,fp.prototype._setValue_array_setNeedsUpdate,fp.prototype._setValue_array_setMatrixWorldNeedsUpdate],[fp.prototype._setValue_arrayElement,fp.prototype._setValue_arrayElement_setNeedsUpdate,fp.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[fp.prototype._setValue_fromArray,fp.prototype._setValue_fromArray_setNeedsUpdate,fp.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]],class{static{this.prototype.isMatrix2=!0}constructor(e,t,n,r){this.elements=[1,0,0,1],e!==void 0&&this.set(e,t,n,r)}identity(){return this.set(1,0,0,1),this}fromArray(e,t=0){for(let n=0;n<4;n++)this.elements[n]=e[n+t];return this}set(e,t,n,r){let i=this.elements;return i[0]=e,i[2]=t,i[1]=n,i[3]=r,this}};var pp=function(){let e=new ArrayBuffer(4),t=new Float32Array(e),n=new Uint32Array(e),r=new Uint32Array(512),i=new Uint32Array(512);for(let e=0;e<256;++e){let t=e-127;t<-27?(r[e]=0,r[e|256]=32768,i[e]=24,i[e|256]=24):t<-14?(r[e]=1024>>-t-14,r[e|256]=1024>>-t-14|32768,i[e]=-t-1,i[e|256]=-t-1):t<=15?(r[e]=t+15<<10,r[e|256]=t+15<<10|32768,i[e]=13,i[e|256]=13):t<128?(r[e]=31744,r[e|256]=64512,i[e]=24,i[e|256]=24):(r[e]=31744,r[e|256]=64512,i[e]=13,i[e|256]=13)}let a=new Uint32Array(2048),o=new Uint32Array(64),s=new Uint32Array(64);for(let e=1;e<1024;++e){let t=e<<13,n=0;for(;!(t&8388608);)t<<=1,n-=8388608;t&=-8388609,n+=947912704,a[e]=t|n}for(let e=1024;e<2048;++e)a[e]=939524096+(e-1024<<13);for(let e=1;e<31;++e)o[e]=e<<23;o[31]=0x47800000,o[32]=0x80000000;for(let e=33;e<63;++e)o[e]=0x80000000+(e-32<<23);o[63]=0xc7800000;for(let e=1;e<64;++e)e!==32&&(s[e]=1024);return{floatView:t,uint32View:n,baseTable:r,shiftTable:i,mantissaTable:a,exponentTable:o,offsetTable:s}}(),mp=class{static toHalfFloat(e){return function(e){Math.abs(e)>65504&&z(`DataUtils.toHalfFloat(): Value out of range.`),e=V(e,-65504,65504),pp.floatView[0]=e;let t=pp.uint32View[0],n=t>>23&511;return pp.baseTable[n]+((t&8388607)>>pp.shiftTable[n])}(e)}static fromHalfFloat(e){return function(e){let t=e>>10;return pp.uint32View[0]=pp.mantissaTable[pp.offsetTable[t]+(e&1023)]+pp.exponentTable[t],pp.floatView[0]}(e)}};function hp(e,t,n,r){let i=function(e){switch(e){case u:case d:return{byteLength:1,components:1};case p:case f:case _:return{byteLength:2,components:1};case v:case y:return{byteLength:2,components:4};case h:case m:case g:return{byteLength:4,components:1};case x:case S:return{byteLength:4,components:3}}throw Error(`THREE.TextureUtils: Unknown texture type ${e}.`)}(r);switch(n){case C:return e*t;case ee:case O:return e*t/i.components*i.byteLength;case k:case A:return e*t*2/i.components*i.byteLength;case w:return e*t*3/i.components*i.byteLength;case T:case te:return e*t*4/i.components*i.byteLength;case j:case M:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case ne:case re:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case P:case F:return Math.max(e,16)*Math.max(t,8)/4;case N:case ie:return Math.max(e,8)*Math.max(t,8)/2;case ae:case oe:case ce:case le:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*8;case se:case ue:case de:case fe:return Math.floor((e+3)/4)*Math.floor((t+3)/4)*16;case pe:return Math.floor((e+4)/5)*Math.floor((t+3)/4)*16;case me:return Math.floor((e+4)/5)*Math.floor((t+4)/5)*16;case he:return Math.floor((e+5)/6)*Math.floor((t+4)/5)*16;case ge:return Math.floor((e+5)/6)*Math.floor((t+5)/6)*16;case _e:return Math.floor((e+7)/8)*Math.floor((t+4)/5)*16;case ve:return Math.floor((e+7)/8)*Math.floor((t+5)/6)*16;case ye:return Math.floor((e+7)/8)*Math.floor((t+7)/8)*16;case be:return Math.floor((e+9)/10)*Math.floor((t+4)/5)*16;case xe:return Math.floor((e+9)/10)*Math.floor((t+5)/6)*16;case Se:return Math.floor((e+9)/10)*Math.floor((t+7)/8)*16;case Ce:return Math.floor((e+9)/10)*Math.floor((t+9)/10)*16;case we:return Math.floor((e+11)/12)*Math.floor((t+9)/10)*16;case Te:return Math.floor((e+11)/12)*Math.floor((t+11)/12)*16;case Ee:case et:case tt:return Math.ceil(e/4)*Math.ceil(t/4)*16;case nt:case rt:return Math.ceil(e/4)*Math.ceil(t/4)*8;case it:case at:return Math.ceil(e/4)*Math.ceil(t/4)*16}throw Error(`Unable to determine texture byte length for ${n} format.`)}typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`register`,{detail:{revision:`188`}})),typeof window<`u`&&(window.__THREE__?z(`WARNING: Multiple instances of Three.js being imported.`):window.__THREE__=`188`);function gp(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function _p(e){let t=new WeakMap;function n(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(r,i){if(r.isInterleavedBufferAttribute&&(r=r.data),r.isGLBufferAttribute){let e=t.get(r);(!e||e.version<r.version)&&t.set(r,{buffer:r.buffer,type:r.type,bytesPerElement:r.elementSize,version:r.version});return}let a=t.get(r);if(a===void 0)t.set(r,function(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}(r,i));else if(a.version<r.version){if(a.size!==r.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);(function(t,r,i){let a=r.array,o=r.updateRanges;if(e.bindBuffer(i,t),o.length===0)e.bufferSubData(i,0,a);else{o.sort(n);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(i,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}r.clearUpdateRanges()}r.onUploadCallback()})(a.buffer,r,i),a.version=r.version}}}}var J={alphahash_fragment:`#ifdef USE_ALPHAHASH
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
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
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
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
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
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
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
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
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
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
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
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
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
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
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
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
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
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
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
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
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
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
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
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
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
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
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
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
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
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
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
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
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
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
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
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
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
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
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
}`},vp=class extends ar{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new Tl(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},r=new ru(5,5,5),i=new gu({name:`CubemapFromEquirect`,uniforms:lu(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new Es(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=s),new tp(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},yp=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new tp(1,10,null),this._boxMesh=new Es(new ru(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=Cp(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Sp(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Cp(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Sp(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function bp(e,t,n){return new vp(e,{minFilter:l,generateMipmaps:t,type:_,colorSpace:R,depthBuffer:n})}function xp(e,t,n){return new gu({name:e,uniforms:t,vertexShader:J.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function Sp(e){return xp(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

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
	`)}function Cp(e){return xp(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var wp=256,Tp=256,Ep=512,em=class{constructor(e){this._cubeMapGenerator=new yp(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(cn(6/i),16),wp),o=Math.min(2*a,Tp),c=2/o,l=2/a,u=Math.max(Math.sqrt(Math.max(i*i-l*l/3-c*c/6,0)),.25*l);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=bp(a,!1,!1),n.texture.minFilter=s);let d=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=xp(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`));let f=this._blurMaterial.uniforms;return f.envMap.value=d.texture,f.falloff.value=-.5/(u*u),f.level.value=Math.log2(d.width/o),f.sourceSize.value=o,f.radius.value=a>16?Math.ceil(4*u/c):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(cn(n),Tp),Ep);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=bp(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}},Y={common:{diffuse:{value:new K(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new W}},envmap:{envMap:{value:null},envMapRotation:{value:new W},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new W}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new W}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new W},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new W},normalScale:{value:new H(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new W},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new W}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new W}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new W}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new K(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new K(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0},uvTransform:{value:new W}},sprite:{diffuse:{value:new K(0xffffff)},opacity:{value:1},center:{value:new H(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new W},alphaMap:{value:null},alphaMapTransform:{value:new W},alphaTest:{value:0}}},tm={basic:{uniforms:t([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:J.meshbasic_vert,fragmentShader:J.meshbasic_frag},lambert:{uniforms:t([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new K(0)},envMapIntensity:{value:1}}]),vertexShader:J.meshlambert_vert,fragmentShader:J.meshlambert_frag},phong:{uniforms:t([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new K(0)},specular:{value:new K(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:J.meshphong_vert,fragmentShader:J.meshphong_frag},standard:{uniforms:t([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new K(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag},toon:{uniforms:t([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new K(0)}}]),vertexShader:J.meshtoon_vert,fragmentShader:J.meshtoon_frag},matcap:{uniforms:t([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:J.meshmatcap_vert,fragmentShader:J.meshmatcap_frag},points:{uniforms:t([Y.points,Y.fog]),vertexShader:J.points_vert,fragmentShader:J.points_frag},dashed:{uniforms:t([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:J.linedashed_vert,fragmentShader:J.linedashed_frag},depth:{uniforms:t([Y.common,Y.displacementmap]),vertexShader:J.depth_vert,fragmentShader:J.depth_frag},normal:{uniforms:t([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:J.meshnormal_vert,fragmentShader:J.meshnormal_frag},sprite:{uniforms:t([Y.sprite,Y.fog]),vertexShader:J.sprite_vert,fragmentShader:J.sprite_frag},background:{uniforms:{uvTransform:{value:new W},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:J.background_vert,fragmentShader:J.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new W}},vertexShader:J.backgroundCube_vert,fragmentShader:J.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:J.cube_vert,fragmentShader:J.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:J.equirect_vert,fragmentShader:J.equirect_frag},distance:{uniforms:t([Y.common,Y.displacementmap,{referencePosition:{value:new U},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:J.distance_vert,fragmentShader:J.distance_frag},shadow:{uniforms:t([Y.lights,Y.fog,{color:{value:new K(0)},opacity:{value:1}}]),vertexShader:J.shadow_vert,fragmentShader:J.shadow_frag}};tm.physical={uniforms:t([tm.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new W},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new W},clearcoatNormalScale:{value:new H(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new W},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new W},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new W},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new W},sheen:{value:0},sheenColor:{value:new K(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new W},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new W},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new W},transmissionSamplerSize:{value:new H},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new W},attenuationDistance:{value:0},attenuationColor:{value:new K(0)},specularColor:{value:new K(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new W},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new W},anisotropyVector:{value:new H},anisotropyMap:{value:null},anisotropyMapTransform:{value:new W}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag};var nm={r:0,b:0,g:0},rm=new G,im=new W;im.set(-1,0,0,0,1,0,0,0,1);function am(e,t,n,r,i,a){let o=new K(0),s=i===!0?0:1,c,l,u=null,d=0,f=null,p=new WeakMap,m=null;function h(n){let r=n.isScene===!0?n.background:null;if(r&&r.isTexture){let i=r.mapping;r=(i===301||i===302||i===303||i===304)&&n.backgroundBlurriness>0&&r.isPMREMTexture===!1?function(t){let n=t.background,r=p.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},p.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;m===null&&(m=new em(e)),r.renderTarget=m.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}(n):t.get(r)}return r}function g(t,r){t.getRGB(nm,fu(e)),n.buffers.color.setClear(nm.r,nm.g,nm.b,r,a)}return{getClearColor:function(){return o},setClearColor:function(e,t=1){o.set(e),s=t,g(o,s)},getClearAlpha:function(){return s},setClearAlpha:function(e){s=e,g(o,s)},render:function(t){let r=!1,i=h(t);i===null?g(o,s):i&&i.isColor&&(g(i,1),r=!0);let c=e.xr.getEnvironmentBlendMode();c===`additive`?n.buffers.color.setClear(0,0,0,1,a):c===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=h(n);i&&i.isCubeTexture?(l===void 0&&(l=new Es(new ru(1,1,1),new gu({name:`BackgroundCubeMaterial`,uniforms:lu(tm.backgroundCube.uniforms),vertexShader:tm.backgroundCube.vertexShader,fragmentShader:tm.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),l.geometry.deleteAttribute(`uv`),l.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(l)),l.material.uniforms.envMap.value=i,l.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(rm.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(im),l.material.toneMapped=yn.getTransfer(i.colorSpace)!==ht,(u!==i||d!==i.version||f!==e.toneMapping)&&(l.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null)):i&&i.isTexture&&(c===void 0&&(c=new Es(new su(2,2),new gu({name:`BackgroundMaterial`,uniforms:lu(tm.background.uniforms),vertexShader:tm.background.vertexShader,fragmentShader:tm.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute(`normal`),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(c)),c.material.uniforms.t2D.value=i,c.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,c.material.toneMapped=yn.getTransfer(i.colorSpace)!==ht,i.matrixAutoUpdate===!0&&i.updateMatrix(),c.material.uniforms.uvTransform.value.copy(i.matrix),(u!==i||d!==i.version||f!==e.toneMapping)&&(c.material.needsUpdate=!0,u=i,d=i.version,f=e.toneMapping),c.layers.enableAll(),t.unshift(c,c.geometry,c.material,0,0,null))},dispose:function(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0),p=new WeakMap,m!==null&&(m.dispose(),m=null)}}}function om(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=l(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function u(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function d(e){f(e,0)}function f(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function p(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function m(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function h(){g(),o=!0,a!==i&&(a=i,s(a.object))}function g(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,i,c,h,g){let _=!1,v=function(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,u=s[c];u===void 0&&(u={},s[c]=u);let d=u[i.id];d===void 0&&(d={},u[i.id]=d);let f=d[o];return f===void 0&&(f=l(e.createVertexArray()),d[o]=f),f}(n,h,c,i);a!==v&&(a=v,s(a.object)),(_=function(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}(n,h,c,g))&&function(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}(n,h,c,g),g!==null&&t.update(g,e.ELEMENT_ARRAY_BUFFER),(_||o)&&(o=!1,function(n,r,i,a){u();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,p=c.bytesPerElement,h=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,g=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,c*p,(g+o/i.locationSize*e)*p,h)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)f(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)d(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)m(i.location+e,o/i.locationSize,u,r,o*p,o/i.locationSize*e*p,h)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}p()}(n,i,c,h),g!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(g).buffer))},reset:h,resetDefaultState:g,dispose:function(){h();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:u,enableAttribute:d,disableUnusedAttributes:p}}function sm(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function cm(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(z(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&z(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&z(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function lm(e){let t=this,n=null,r=0,i=!1,a=!1,o=new wo,s=new W,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var um=256,dm=3,fm=20,pm=256,mm=16,hm=3,gm=new U,_m=new K,vm=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new yp(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=gm}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(_m));let h=new tp(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(um,cn(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?um:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=bp(e,!1,!1),n=Math.log2(e)-dm;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=bp(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=xp(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${pm}u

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
	`),this._integrationMaterial=xp(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:mm}},`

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
	`));let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/mm);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-hm)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(pm*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=xp(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${fm}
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
	`));let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function ym(e){let t=new WeakMap,n=new WeakMap,r=null;function i(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function a(e){let n=e.target;n.removeEventListener(`dispose`,a);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function o(e){let t=e.target;t.removeEventListener(`dispose`,o);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(s,c=!1){return s==null?null:c?function(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,s=i===301||i===302;if(a||s){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new vm(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||s&&c&&function(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}(c)?(r===null&&(r=new vm(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,o),i.texture):null}}}return t}(s):function(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return i(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let o=new vp(r.height);return o.fromEquirectangularTexture(e,n),t.set(n,o),n.addEventListener(`dispose`,a),i(o.texture,n.mapping)}return null}}}return n}(s)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function bm(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&wt(`WebGLRenderer: `+e+` extension not supported.`),t}}}function xm(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?to:eo)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function Sm(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function Cm(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:B(`WebGLInfo: Unknown draw mode:`,r)}}}}function wm(e,t,n){let r=new WeakMap,i=new rr;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),_=new or(h,p,m,u);_.type=g,_.needsUpdate=!0;let v=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*v;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}function y(){_.dispose(),r.delete(o),o.removeEventListener(`dispose`,y)}d={count:u,texture:_,size:new H(p,m)},r.set(o,d),o.addEventListener(`dispose`,y)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function Tm(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var Em={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function eh(e,t,n,r,i,a){let o=new ar(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),s=null,c=null,l=null,u=new go;u.setAttribute(`position`,new q([-1,3,0,-1,-1,0,3,-1,0],3)),u.setAttribute(`uv`,new q([0,2,0,0,2,0],2));let d=new _u({uniforms:{tDiffuse:{value:null}},vertexShader:`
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
			}`,depthTest:!1,depthWrite:!1}),f=new Es(u,d),p=new bf(-1,1,1,-1,0,1),m=null,h=null,g=!1,v,y=null,x=[],S=!1,C=performance.now();this.setSize=function(e,t){o.setSize(e,t),s!==null&&s.setSize(e,t),c!==null&&c.setSize(e,t);for(let n=0;n<x.length;n++){let r=x[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){x=e,S=x.length>0&&x[0].isRenderPass===!0;let t=o.width,n=o.height;x.length>0&&s===null&&(s=new ar(t,n,{type:_,depthBuffer:!1,stencilBuffer:!1}),c=new ar(t,n,{type:_,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&x.some(e=>e.needsDepthTexture===!0);r!==(o.depthTexture!==null)&&(r===!0&&l===null&&(l=new eu(t,n),a===!0&&(l.format=D,l.type=b)),o.dispose(),o.depthTexture=r?l:null,o.resolveDepthBuffer=r,o.storeMultisampledDepthBuffer=r);for(let e=0;e<x.length;e++){let i=x[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(l)}},this.begin=function(e,t){if(g||e.toneMapping===0&&x.length===0)return!1;if(y=t,t!==null){let e=t.width,n=t.height;(o.width!==e||o.height!==n)&&this.setSize(e,n)}return S===!1&&e.setRenderTarget(o),v=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return S},this.end=function(e){e.toneMapping=v,g=!0;let t=performance.now(),n=(t-C)/1e3;C=t;let r=o,i=s;for(let t=0;t<x.length;t++){let a=x[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===s?c:s))}if(m!==e.outputColorSpace||h!==e.toneMapping){m=e.outputColorSpace,h=e.toneMapping,d.defines={},yn.getTransfer(m)===`srgb`&&(d.defines.SRGB_TRANSFER=``);let t=Em[h];t&&(d.defines[t]=``),d.needsUpdate=!0}d.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(y),e.render(f,p),y=null,g=!1},this.isCompositing=function(){return g},this.dispose=function(){o.dispose(),s!==null&&s.dispose(),c!==null&&c.dispose(),l!==null&&l.dispose(),u.dispose(),d.dispose()}}var th=new nr,nh=new eu(1,1),rh=new tu(1),ih=new or,ah=new sr,oh=new Tl,sh=[],ch=[],lh=new Float32Array(16),uh=new Float32Array(9),dh=new Float32Array(4);function fh(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=sh[i];if(a===void 0&&(a=new Float32Array(i),sh[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ph(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function mh(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function hh(e,t){let n=ch[t];n===void 0&&(n=new Int32Array(t),ch[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function gh(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function _h(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ph(n,t))return;e.uniform2fv(this.addr,t),mh(n,t)}}function vh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ph(n,t))return;e.uniform3fv(this.addr,t),mh(n,t)}}function yh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ph(n,t))return;e.uniform4fv(this.addr,t),mh(n,t)}}function bh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ph(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),mh(n,t)}else{if(ph(n,r))return;dh.set(r),e.uniformMatrix2fv(this.addr,!1,dh),mh(n,r)}}function xh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ph(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),mh(n,t)}else{if(ph(n,r))return;uh.set(r),e.uniformMatrix3fv(this.addr,!1,uh),mh(n,r)}}function Sh(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ph(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),mh(n,t)}else{if(ph(n,r))return;lh.set(r),e.uniformMatrix4fv(this.addr,!1,lh),mh(n,r)}}function Ch(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function wh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ph(n,t))return;e.uniform2iv(this.addr,t),mh(n,t)}}function Th(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ph(n,t))return;e.uniform3iv(this.addr,t),mh(n,t)}}function Eh(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ph(n,t))return;e.uniform4iv(this.addr,t),mh(n,t)}}function eg(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function tg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ph(n,t))return;e.uniform2uiv(this.addr,t),mh(n,t)}}function ng(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ph(n,t))return;e.uniform3uiv(this.addr,t),mh(n,t)}}function rg(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ph(n,t))return;e.uniform4uiv(this.addr,t),mh(n,t)}}function ig(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function ag(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?ig(nh):th,n.setTexture2D(t||a,i)}function og(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||ah,i)}function sg(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?ig(rh):oh,n.setTextureCube(t||a,i)}function cg(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||ih,i)}function lg(e,t){e.uniform1fv(this.addr,t)}function ug(e,t){let n=fh(t,this.size,2);e.uniform2fv(this.addr,n)}function dg(e,t){let n=fh(t,this.size,3);e.uniform3fv(this.addr,n)}function fg(e,t){let n=fh(t,this.size,4);e.uniform4fv(this.addr,n)}function pg(e,t){let n=fh(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function mg(e,t){let n=fh(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function hg(e,t){let n=fh(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function gg(e,t){e.uniform1iv(this.addr,t)}function _g(e,t){e.uniform2iv(this.addr,t)}function vg(e,t){e.uniform3iv(this.addr,t)}function yg(e,t){e.uniform4iv(this.addr,t)}function bg(e,t){e.uniform1uiv(this.addr,t)}function xg(e,t){e.uniform2uiv(this.addr,t)}function Sg(e,t){e.uniform3uiv(this.addr,t)}function Cg(e,t){e.uniform4uiv(this.addr,t)}function wg(e,t,n){let r=this.cache,i=t.length,a=hh(n,i),o;ph(r,a)||(e.uniform1iv(this.addr,a),mh(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?ig(nh):th;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function Tg(e,t,n){let r=this.cache,i=t.length,a=hh(n,i);ph(r,a)||(e.uniform1iv(this.addr,a),mh(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||ah,a[e])}function Eg(e,t,n){let r=this.cache,i=t.length,a=hh(n,i),o;ph(r,a)||(e.uniform1iv(this.addr,a),mh(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?ig(rh):oh;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function e_(e,t,n){let r=this.cache,i=t.length,a=hh(n,i);ph(r,a)||(e.uniform1iv(this.addr,a),mh(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||ih,a[e])}var t_=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=function(e){switch(e){case 5126:return gh;case 35664:return _h;case 35665:return vh;case 35666:return yh;case 35674:return bh;case 35675:return xh;case 35676:return Sh;case 5124:case 35670:return Ch;case 35667:case 35671:return wh;case 35668:case 35672:return Th;case 35669:case 35673:return Eh;case 5125:return eg;case 36294:return tg;case 36295:return ng;case 36296:return rg;case 35678:case 36198:case 36298:case 36306:case 35682:return ag;case 35679:case 36299:case 36307:return og;case 35680:case 36300:case 36308:case 36293:return sg;case 36289:case 36303:case 36311:case 36292:return cg}}(t.type)}},n_=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=function(e){switch(e){case 5126:return lg;case 35664:return ug;case 35665:return dg;case 35666:return fg;case 35674:return pg;case 35675:return mg;case 35676:return hg;case 5124:case 35670:return gg;case 35667:case 35671:return _g;case 35668:case 35672:return vg;case 35669:case 35673:return yg;case 5125:return bg;case 36294:return xg;case 36295:return Sg;case 36296:return Cg;case 35678:case 36198:case 36298:case 36306:case 35682:return wg;case 35679:case 36299:case 36307:return Tg;case 35680:case 36300:case 36308:case 36293:return Eg;case 36289:case 36303:case 36311:case 36292:return e_}}(t.type)}},r_=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},i_=/(\w+)(\])?(\[|\.)?/g;function a_(e,t){e.seq.push(t),e.map[t.id]=t}function o_(e,t,n){let r=e.name,i=r.length;for(i_.lastIndex=0;;){let a=i_.exec(r),o=i_.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){a_(n,l===void 0?new t_(s,e,t):new n_(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new r_(s),a_(n,e)),n=e}}}var s_=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);o_(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function c_(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var l_=37297,u_=0,d_=new W;function f_(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+function(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}(e.getShaderSource(t),r)}return i}var p_={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},m_=new U;function h_(e){return e!==``}function g_(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function __(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var v_=/^[ \t]*#include +<([\w\d./]+)>/gm;function y_(e){return e.replace(v_,b_)}function b_(e,t){let n=J[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return y_(n)}var x_=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function S_(e){return e.replace(x_,C_)}function C_(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function w_(e){let t=`precision ${e.precision} float;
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
#define LOW_PRECISION`),t}var T_={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},E_={302:`ENVMAP_MODE_REFRACTION`},e1={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function t1(e,t,n,r){let i=e.getContext(),a=n.defines,o=n.vertexShader,s=n.fragmentShader,c=function(e){return T_[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),l=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,u=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:E_[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,d=n.envMap===!1?`ENVMAP_BLENDING_NONE`:e1[n.combine]||`ENVMAP_BLENDING_NONE`,f=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(h_).join(`
`),p=function(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}(a),m=i.createProgram(),h,g,_=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((h=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(h_).join(`
`)).length>0&&(h+=`
`),(g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p].filter(h_).join(`
`)).length>0&&(g+=`
`)):(h=[w_(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(h_).join(`
`),g=[w_(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,p,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+l:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+c:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:J.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=p_[t];return n===void 0?(z(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,J.colorspace_pars_fragment,function(e,t){let n=function(e){yn._getMatrix(d_,yn.workingColorSpace,e);let t=`mat3( ${d_.elements.map(e=>e.toFixed(4))} )`;switch(yn.getTransfer(e)){case mt:return[t,`LinearTransferOETF`];case ht:return[t,`sRGBTransferOETF`];default:return z(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(yn.getLuminanceCoefficients(m_),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${m_.x.toFixed(4)}, ${m_.y.toFixed(4)}, ${m_.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(h_).join(`
`)),o=y_(o),o=g_(o,n),o=__(o,n),s=y_(s),s=g_(s,n),s=__(s,n),o=S_(o),s=S_(s),n.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,h=[f,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+h,g=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+g);let v=_+h+o,y=_+g+s,b=c_(i,i.VERTEX_SHADER,v),x=c_(i,i.FRAGMENT_SHADER,y);i.attachShader(m,b),i.attachShader(m,x),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(m,0,`position`):i.bindAttribLocation(m,0,n.index0AttributeName),i.linkProgram(m);function S(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(m)||``,r=i.getShaderInfoLog(b)||``,a=i.getShaderInfoLog(x)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(m,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,m,b,x);else{let e=f_(i,b,`vertex`),n=f_(i,x,`fragment`);B(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(m,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):z(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:h},fragmentShader:{log:c,prefix:g}})}i.deleteShader(b),i.deleteShader(x),C=new s_(i,m),w=function(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}(i,m)}let C;this.getUniforms=function(){return C===void 0&&S(this),C};let w;this.getAttributes=function(){return w===void 0&&S(this),w};let T=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return T===!1&&(T=i.getProgramParameter(m,l_)),T},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(m),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=u_++,this.cacheKey=t,this.usedTimes=1,this.program=m,this.vertexShader=b,this.fragmentShader=x,this}var n1=0,r1=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new i1(e),t.set(e,n)),n}},i1=class{constructor(e){this.id=n1++,this.code=e,this.usedTimes=0}};function a1(e,t,n,r,i,a){let o=new vr,s=new r1,c=new Set,l=[],u=new Map,d=r.logarithmicDepthBuffer,f={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function p(e){return c.add(e),e===0?`uv`:`uv${e}`}return{getParameters:function(i,o,l,u,m,h){var g;let _=u.fog,v=m.geometry,y=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?u.environment:null,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,x=t.get(i.envMap||y,b),S=f[i.type],C=r.precision;i.precision!==null&&(C=r.getMaxPrecision(i.precision))!==i.precision&&z(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,C,`instead.`);let w=v.morphAttributes.position||v.morphAttributes.normal||v.morphAttributes.color,T=w===void 0?0:w.length,E=0,D,ee,O,k;if(v.morphAttributes.position!==void 0&&(E=1),v.morphAttributes.normal!==void 0&&(E=2),v.morphAttributes.color!==void 0&&(E=3),S){let e=tm[S];D=e.vertexShader,ee=e.fragmentShader}else{D=i.vertexShader,ee=i.fragmentShader;let e=s.getVertexShaderStage(i),t=s.getFragmentShaderStage(i);s.update(i,e,t),O=e.id,k=t.id}let A=e.getRenderTarget(),te=e.state.buffers.depth.getReversed(),j=m.isInstancedMesh===!0,M=m.isBatchedMesh===!0,ne=!!i.map,re=!!i.matcap,N=!!x,P=N&&x.isPMREMTexture===!0,ie=!!i.aoMap,F=!!i.lightMap,ae=!!i.bumpMap&&i.wireframe===!1,oe=!!i.normalMap,se=!!i.displacementMap,ce=!!i.emissiveMap,le=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,ge=i.iridescence>0,_e=i.sheen>0,ve=i.transmission>0,ye=de&&!!i.anisotropyMap,be=fe&&!!i.clearcoatMap,xe=fe&&!!i.clearcoatNormalMap,Se=fe&&!!i.clearcoatRoughnessMap,Ce=pe&&!!i.diffuseRoughnessMap,we=ge&&!!i.iridescenceMap,Te=ge&&!!i.iridescenceThicknessMap,Ee=_e&&!!i.sheenColorMap,et=_e&&!!i.sheenRoughnessMap,tt=!!i.specularMap,nt=!!i.specularColorMap,rt=!!i.specularIntensityMap,it=ve&&!!i.transmissionMap,at=ve&&!!i.thicknessMap,ot=!!i.gradientMap,st=!!i.alphaMap,ct=i.alphaTest>0,I=!!i.alphaHash,lt=!!i.extensions,ut=0;i.toneMapped&&(A===null||A.isXRRenderTarget===!0)&&(ut=e.toneMapping);let dt=P?x.isCompressedCubeTexture?x.image[0].mipmaps:x.mipmaps:null,L={shaderID:S,shaderType:i.type,shaderName:i.name,vertexShader:D,fragmentShader:ee,defines:i.defines,customVertexShaderID:O,customFragmentShaderID:k,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:C,batching:M,batchingColor:M&&m._colorsTexture!==null,instancing:j,instancingColor:j&&m.instanceColor!==null,instancingMorph:j&&m.morphTexture!==null,outputColorSpace:A===null?e.outputColorSpace:A.isXRRenderTarget===!0?A.texture.colorSpace:yn.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:re,envMap:N,envMapMode:N&&x.mapping,envMapPMREM:P,envMapMaxLod:P?dt.length-1:null,envMapSize:P?dt[0].width:null,aoMap:ie,lightMap:F,bumpMap:ae,normalMap:oe,displacementMap:se,emissiveMap:ce,normalMapObjectSpace:oe&&i.normalMapType===1,normalMapTangentSpace:oe&&i.normalMapType===0,packedNormalMap:oe&&i.normalMapType===0&&((g=i.normalMap.format)===1030||g===37490||g===36285),metalnessMap:le,roughnessMap:ue,anisotropy:de,anisotropyMap:ye,clearcoat:fe,clearcoatMap:be,clearcoatNormalMap:xe,clearcoatRoughnessMap:Se,diffuseRoughness:pe,diffuseRoughnessMap:Ce,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:we,iridescenceThicknessMap:Te,sheen:_e,sheenColorMap:Ee,sheenRoughnessMap:et,specularMap:tt,specularColorMap:nt,specularIntensityMap:rt,transmission:ve,transmissionMap:it,thicknessMap:at,gradientMap:ot,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:st,alphaTest:ct,alphaHash:I,combine:i.combine,mapUv:ne&&p(i.map.channel),aoMapUv:ie&&p(i.aoMap.channel),lightMapUv:F&&p(i.lightMap.channel),bumpMapUv:ae&&p(i.bumpMap.channel),normalMapUv:oe&&p(i.normalMap.channel),displacementMapUv:se&&p(i.displacementMap.channel),emissiveMapUv:ce&&p(i.emissiveMap.channel),metalnessMapUv:le&&p(i.metalnessMap.channel),roughnessMapUv:ue&&p(i.roughnessMap.channel),anisotropyMapUv:ye&&p(i.anisotropyMap.channel),clearcoatMapUv:be&&p(i.clearcoatMap.channel),clearcoatNormalMapUv:xe&&p(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Se&&p(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:Ce&&p(i.diffuseRoughnessMap.channel),iridescenceMapUv:we&&p(i.iridescenceMap.channel),iridescenceThicknessMapUv:Te&&p(i.iridescenceThicknessMap.channel),sheenColorMapUv:Ee&&p(i.sheenColorMap.channel),sheenRoughnessMapUv:et&&p(i.sheenRoughnessMap.channel),specularMapUv:tt&&p(i.specularMap.channel),specularColorMapUv:nt&&p(i.specularColorMap.channel),specularIntensityMapUv:rt&&p(i.specularIntensityMap.channel),transmissionMapUv:it&&p(i.transmissionMap.channel),thicknessMapUv:at&&p(i.thicknessMap.channel),alphaMapUv:st&&p(i.alphaMap.channel),vertexTangents:!!v.attributes.tangent&&(oe||de),vertexNormals:!!v.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!v.attributes.color&&v.attributes.color.itemSize===4,pointsUvs:m.isPoints===!0&&!!v.attributes.uv&&(ne||st),fog:!!_,useFog:i.fog===!0,fogExp2:!!_&&_.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||v.attributes.normal===void 0&&oe===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:d,reversedDepthBuffer:te,skinning:m.isSkinnedMesh===!0,hasPositionAttribute:v.attributes.position!==void 0,morphTargets:v.morphAttributes.position!==void 0,morphNormals:v.morphAttributes.normal!==void 0,morphColors:v.morphAttributes.color!==void 0,morphTargetsCount:T,morphTextureStride:E,numSunLights:o.sun.length,numDirLights:o.directional.length,numPointLights:o.point.length,numSpotLights:o.spot.length,numSpotLightMaps:o.spotLightMap.length,numRectAreaLights:o.rectArea.length,numHemiLights:o.hemi.length,numSunLightShadows:o.sunShadowMap.length,numDirLightShadows:o.directionalShadowMap.length,numPointLightShadows:o.pointShadowMap.length,numSpotLightShadows:o.spotShadowMap.length,numSpotLightShadowsWithMaps:o.numSpotLightShadowsWithMaps,numLightProbeGrids:h.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&l.length>0,shadowMapType:e.shadowMap.type,toneMapping:ut,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&yn.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:ce&&i.emissiveMap.isVideoTexture===!0&&yn.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:lt&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(lt&&i.extensions.multiDraw===!0||M)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return L.vertexUv1s=c.has(1),L.vertexUv2s=c.has(2),L.vertexUv3s=c.has(3),c.clear(),L},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(t.push(e.precision),t.push(e.outputColorSpace),t.push(e.envMapMode),t.push(e.envMapPMREM),t.push(e.envMapMaxLod),t.push(e.envMapSize),t.push(e.mapUv),t.push(e.alphaMapUv),t.push(e.lightMapUv),t.push(e.aoMapUv),t.push(e.bumpMapUv),t.push(e.normalMapUv),t.push(e.displacementMapUv),t.push(e.emissiveMapUv),t.push(e.metalnessMapUv),t.push(e.roughnessMapUv),t.push(e.anisotropyMapUv),t.push(e.clearcoatMapUv),t.push(e.clearcoatNormalMapUv),t.push(e.clearcoatRoughnessMapUv),t.push(e.diffuseRoughnessMapUv),t.push(e.iridescenceMapUv),t.push(e.iridescenceThicknessMapUv),t.push(e.sheenColorMapUv),t.push(e.sheenRoughnessMapUv),t.push(e.specularMapUv),t.push(e.specularColorMapUv),t.push(e.specularIntensityMapUv),t.push(e.transmissionMapUv),t.push(e.thicknessMapUv),t.push(e.combine),t.push(e.fogExp2),t.push(e.sizeAttenuation),t.push(e.morphTargetsCount),t.push(e.numSunLights),t.push(e.numDirLights),t.push(e.numPointLights),t.push(e.numSpotLights),t.push(e.numSpotLightMaps),t.push(e.numHemiLights),t.push(e.numRectAreaLights),t.push(e.numSunLightShadows),t.push(e.numDirLightShadows),t.push(e.numPointLightShadows),t.push(e.numSpotLightShadows),t.push(e.numSpotLightShadowsWithMaps),t.push(e.numLightProbeGrids),t.push(e.shadowMapType),t.push(e.toneMapping),t.push(e.numClippingPlanes),t.push(e.numClipIntersection),t.push(e.depthPacking),o.disableAll(),e.instancing&&o.enable(0),e.instancingColor&&o.enable(1),e.instancingMorph&&o.enable(2),e.matcap&&o.enable(3),e.envMap&&o.enable(4),e.normalMapObjectSpace&&o.enable(5),e.normalMapTangentSpace&&o.enable(6),e.clearcoat&&o.enable(7),e.iridescence&&o.enable(8),e.alphaTest&&o.enable(9),e.vertexColors&&o.enable(10),e.vertexAlphas&&o.enable(11),e.vertexUv1s&&o.enable(12),e.vertexUv2s&&o.enable(13),e.vertexUv3s&&o.enable(14),e.vertexTangents&&o.enable(15),e.anisotropy&&o.enable(16),e.alphaHash&&o.enable(17),e.batching&&o.enable(18),e.dispersion&&o.enable(19),e.retroreflection&&o.enable(24),e.diffuseRoughness&&o.enable(25),e.batchingColor&&o.enable(20),e.gradientMap&&o.enable(21),e.packedNormalMap&&o.enable(22),e.vertexNormals&&o.enable(23),t.push(o.mask),o.disableAll(),e.fog&&o.enable(0),e.useFog&&o.enable(1),e.flatShading&&o.enable(2),e.logarithmicDepthBuffer&&o.enable(3),e.reversedDepthBuffer&&o.enable(4),e.skinning&&o.enable(5),e.morphTargets&&o.enable(6),e.morphNormals&&o.enable(7),e.morphColors&&o.enable(8),e.premultipliedAlpha&&o.enable(9),e.shadowMapEnabled&&o.enable(10),e.doubleSided&&o.enable(11),e.flipSided&&o.enable(12),e.useDepthPacking&&o.enable(13),e.dithering&&o.enable(14),e.transmission&&o.enable(15),e.sheen&&o.enable(16),e.opaque&&o.enable(17),e.pointsUvs&&o.enable(18),e.decodeVideoTexture&&o.enable(19),e.decodeVideoTextureEmissive&&o.enable(20),e.alphaToCoverage&&o.enable(21),e.numLightProbeGrids>0&&o.enable(22),e.hasPositionAttribute&&o.enable(23),t.push(o.mask)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=f[e.type],n;if(t){let e=tm[t];n=pu.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=u.get(n);return r===void 0?(r=new t1(e,n,t,i),l.push(r),u.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=l.indexOf(e);l[t]=l[l.length-1],l.pop(),u.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){s.remove(e)},programs:l,dispose:function(){s.dispose()}}}function o1(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function s1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function c1(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function l1(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||s1),r.length>1&&r.sort(t||c1),i.length>1&&i.sort(t||c1)}}}function u1(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new l1,e.set(t,[i])):n>=r.length?(i=new l1,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function d1(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new U,color:new K};break;case`SpotLight`:n={position:new U,direction:new U,color:new K,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new U,color:new K,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new U,skyColor:new K,groundColor:new K};break;case`RectAreaLight`:n={color:new K,position:new U,halfWidth:new U,halfHeight:new U}}return e[t.id]=n,n}}}var f1=0;function p1(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function m1(e){let t=new d1,n=function(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new H};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new H,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new U,a=new G,o=new G;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(p1);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=f1++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function h1(e){let t=new m1(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function g1(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new h1(e),t.set(n,[a])):r>=i.length?(a=new h1(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var _1=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,v1=`uniform sampler2D shadow_pass;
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
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,y1=[new U(1,0,0),new U(-1,0,0),new U(0,1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1)],b1=[new U(0,-1,0),new U(0,-1,0),new U(0,0,1),new U(0,0,-1),new U(0,-1,0),new U(0,-1,0)],x1=new G,S1=new U,C1=new U;function w1(e,t,n){let r=new tl,a=new H,o=new H,c=new rr,l=new bu,u=new xu,d={},f=n.maxTextureSize,p={0:1,1:0,2:2},m=new gu({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new H},radius:{value:4}},vertexShader:_1,fragmentShader:v1}),v=m.clone();v.defines.HORIZONTAL_PASS=1;let y=new go;y.setAttribute(`position`,new Ea(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let b=new Es(y,m),x=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let S=this.type;this.render=function(t,n,l){if(x.enabled===!1||x.autoUpdate===!1&&x.needsUpdate===!1||t.length===0)return;this.type===2&&(z(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let u=e.getRenderTarget(),d=e.getActiveCubeFace(),p=e.getActiveMipmapLevel(),m=e.state;m.setBlending(0),m.buffers.depth.getReversed()===!0?m.buffers.color.setClear(0,0,0,0):m.buffers.color.setClear(1,1,1,1),m.buffers.depth.setTest(!0),m.setScissorTest(!1);let v=S!==this.type;v&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let u=0,d=t.length;u<d;u++){let d=t[u],p=d.shadow;if(p===void 0){z(`WebGLShadowMap:`,d,`has no shadow.`);continue}if(p.autoUpdate===!1&&p.needsUpdate===!1)continue;a.copy(p.mapSize);let y=p.getFrameExtents();a.multiply(y),o.copy(p.mapSize),(a.x>f||a.y>f)&&(a.x>f&&(o.x=Math.floor(f/y.x),a.x=o.x*y.x,p.mapSize.x=o.x),a.y>f&&(o.y=Math.floor(f/y.y),a.y=o.y*y.y,p.mapSize.y=o.y));let b=e.state.buffers.depth.getReversed();if(p.camera._reversedDepth=b,p.map===null||v===!0){if(p.map!==null&&(p.map.depthTexture!==null&&(p.map.depthTexture.dispose(),p.map.depthTexture=null),p.map.dispose()),this.type===3){if(d.isPointLight){z(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}p.map=new ar(a.x,a.y,{format:k,type:_,minFilter:s,magFilter:s,generateMipmaps:!1}),p.map.texture.name=d.name+`.shadowMap`,p.map.depthTexture=new eu(a.x,a.y,g),p.map.depthTexture.name=d.name+`.shadowMapDepth`,p.map.depthTexture.format=E,p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=i,p.map.depthTexture.magFilter=i}else d.isPointLight?(p.map=new vp(a.x),p.map.depthTexture=new tu(a.x,h)):(p.map=new ar(a.x,a.y),p.map.depthTexture=new eu(a.x,a.y,h)),p.map.depthTexture.name=d.name+`.shadowMap`,p.map.depthTexture.format=E,this.type===1?(p.map.depthTexture.compareFunction=b?518:515,p.map.depthTexture.minFilter=s,p.map.depthTexture.magFilter=s):(p.map.depthTexture.compareFunction=null,p.map.depthTexture.minFilter=i,p.map.depthTexture.magFilter=i);p.camera.updateProjectionMatrix()}p.map.isWebGLCubeRenderTarget!==!0&&(p.map.width!==a.x||p.map.height!==a.y)&&p.map.setSize(a.x,a.y);let x=p.map.isWebGLCubeRenderTarget?6:p.getViewportCount();d.isPointLight!==!0&&p.updateMatrices(d,l);let S=p.camera.layers.mask&0xfffffffe?p.camera.layers:l.layers;for(let t=0;t<x;t++){let i=p.getCamera(t);if(d.isPointLight){let e=p.camera,n=p.matrix,r=d.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),S1.setFromMatrixPosition(d.matrixWorld),e.position.copy(S1),C1.copy(e.position),C1.add(y1[t]),e.up.copy(b1[t]),e.lookAt(C1),e.updateMatrixWorld(),n.makeTranslation(-S1.x,-S1.y,-S1.z),x1.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),p._frustum.setFromProjectionMatrix(x1,e.coordinateSystem,e.reversedDepth)}if(p.map.isWebGLCubeRenderTarget)e.setRenderTarget(p.map,t),e.clear();else{t===0&&(e.setRenderTarget(p.map),e.clear());let n=p.getViewport(t);c.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),m.viewport(c)}r=p.getFrustum(t),T(n,l,i,d,S,this.type)}p.isPointLightShadow!==!0&&this.type===3&&C(p,l),p.needsUpdate=!1}S=this.type,x.needsUpdate=!1,e.setRenderTarget(u,d,p)};function C(n,r){let i=t.update(b);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,v.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,v.needsUpdate=!0),n.mapPass===null?n.mapPass=new ar(a.x,a.y,{format:k,type:_}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,i,m,b,null),v.uniforms.shadow_pass.value=n.mapPass.texture,v.uniforms.resolution.value.set(n.map.width,n.map.height),v.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,i,v,b,null)}function w(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?u:l,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=d[e];r===void 0&&(r={},d[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,D)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function T(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=w(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=w(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)T(l[e],i,a,o,s,c)}function D(e){e.target.removeEventListener(`dispose`,D);for(let t in d){let n=d[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function T1(e,t){let n=new function(){let t=!1,n=new rr,r=null,i=new rr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?ae(e.DEPTH_TEST):oe(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=Tt[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?ae(e.STENCIL_TEST):oe(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,ee=null,O=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),k=!1,A=0,te=e.getParameter(e.VERSION);te.indexOf(`WebGL`)===-1?te.indexOf(`OpenGL ES`)!==-1&&(A=parseFloat(/^OpenGL ES (\d)/.exec(te)[1]),k=A>=2):(A=parseFloat(/^WebGL (\d)/.exec(te)[1]),k=A>=1);let j=null,M={},ne=e.getParameter(e.SCISSOR_BOX),re=e.getParameter(e.VIEWPORT),N=new rr().fromArray(ne),P=new rr().fromArray(re);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let F={};F[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),F[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),F[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),F[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),ae(e.DEPTH_TEST),r.setFunc(3),ue(!1),de(1),ae(e.CULL_FACE),le(0);function ae(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function oe(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let se={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};se[103]=e.MIN,se[104]=e.MAX;let ce={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function le(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(oe(e.BLEND),p=!1);else if(p===!1&&(ae(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:B(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:B(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:B(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:B(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(se[n],se[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(ce[r],ce[i],ce[o],ce[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ue(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function de(t){t===0?oe(e.CULL_FACE):(ae(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function fe(t,n,i){t?(ae(e.POLYGON_OFFSET_FILL),(D!==n||ee!==i)&&(D=n,ee=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):oe(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:ae,disable:oe,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:le,setMaterial:function(t,a){t.side===2?oe(e.CULL_FACE):ae(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ue(o),t.blending===1&&t.transparent===!1?le(0):le(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?ae(e.SAMPLE_ALPHA_TO_COVERAGE):oe(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ue,setCullFace:de,setLineWidth:function(t){t!==E&&(k&&e.lineWidth(t),E=t)},setPolygonOffset:fe,setScissorTest:function(t){t?ae(e.SCISSOR_TEST):oe(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+O-1),j!==t&&(e.activeTexture(t),j=t)},bindTexture:function(t,n,r){r===void 0&&(r=j===null?e.TEXTURE0+O-1:j);let i=M[r];i===void 0&&(i={type:void 0,texture:void 0},M[r]=i),(i.type!==t||i.texture!==n)&&(j!==r&&(e.activeTexture(r),j=r),e.bindTexture(t,n||F[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=M[j];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){B(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){B(`WebGLState:`,e)}},scissor:function(t){N.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),N.copy(t))},viewport:function(t){P.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),P.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},j=null,M={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new K(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,ee=null,N.set(0,0,e.canvas.width,e.canvas.height),P.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function E1(e,t,n,r,u,d,f){let p=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,m=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),h=new H,g=new WeakMap,_=new Set,v,y=new WeakMap,b=new Set,x=new FinalizationRegistry(e=>b.delete(e)),S=!1;try{S=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function C(e,t){return S?new OffscreenCanvas(e,t):bt(`canvas`)}function w(e,t,n){let r=1,i=xe(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);v===void 0&&(v=C(n,a));let o=t?C(n,a):v;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),z(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&z(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function T(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function E(t){e.generateMipmap(t)}function ee(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function O(n,r,i,a,o,s=!1){if(n!==null){if(e[n]!==void 0)return e[n];z(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let c;a&&((c=t.get(`EXT_texture_norm16`))||z(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let l=r;if(r===e.RED&&(i===e.FLOAT&&(l=e.R32F),i===e.HALF_FLOAT&&(l=e.R16F),i===e.UNSIGNED_BYTE&&(l=e.R8),i===e.UNSIGNED_SHORT&&c&&(l=c.R16_EXT),i===e.SHORT&&c&&(l=c.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.R8UI),i===e.UNSIGNED_SHORT&&(l=e.R16UI),i===e.UNSIGNED_INT&&(l=e.R32UI),i===e.BYTE&&(l=e.R8I),i===e.SHORT&&(l=e.R16I),i===e.INT&&(l=e.R32I)),r===e.RG&&(i===e.FLOAT&&(l=e.RG32F),i===e.HALF_FLOAT&&(l=e.RG16F),i===e.UNSIGNED_BYTE&&(l=e.RG8),i===e.UNSIGNED_SHORT&&c&&(l=c.RG16_EXT),i===e.SHORT&&c&&(l=c.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RG8UI),i===e.UNSIGNED_SHORT&&(l=e.RG16UI),i===e.UNSIGNED_INT&&(l=e.RG32UI),i===e.BYTE&&(l=e.RG8I),i===e.SHORT&&(l=e.RG16I),i===e.INT&&(l=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGB8UI),i===e.UNSIGNED_SHORT&&(l=e.RGB16UI),i===e.UNSIGNED_INT&&(l=e.RGB32UI),i===e.BYTE&&(l=e.RGB8I),i===e.SHORT&&(l=e.RGB16I),i===e.INT&&(l=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(l=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(l=e.RGBA16UI),i===e.UNSIGNED_INT&&(l=e.RGBA32UI),i===e.BYTE&&(l=e.RGBA8I),i===e.SHORT&&(l=e.RGBA16I),i===e.INT&&(l=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&c&&(l=c.RGB16_EXT),i===e.SHORT&&c&&(l=c.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(l=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(l=e.R11F_G11F_B10F)),r===e.RGBA){let t=s?mt:yn.getTransfer(o);i===e.FLOAT&&(l=e.RGBA32F),i===e.HALF_FLOAT&&(l=e.RGBA16F),i===e.UNSIGNED_BYTE&&(l=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&c&&(l=c.RGBA16_EXT),i===e.SHORT&&c&&(l=c.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(l=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(l=e.RGB5_A1)}return(l===e.R16F||l===e.R32F||l===e.RG16F||l===e.RG32F||l===e.RGBA16F||l===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),l}function k(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,z(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function A(e,t){return T(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function te(e){let t=new WeakRef(e);r.get(e).__ref=t,b.add(t),x.register(e,t,t)}function j(e){let t=r.get(e).__ref;t!==void 0&&(b.delete(t),x.unregister(t))}function M(e){re(e.target)}function ne(e){N(e.target)}function re(e){e.removeEventListener(`dispose`,M),j(e),function(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=y.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&P(e),Object.keys(i).length===0&&y.delete(n)}r.remove(e)}(e),e.isVideoTexture&&g.delete(e),e.isHTMLTexture&&_.delete(e)}function N(t){t.removeEventListener(`dispose`,ne),j(t),function(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&re(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),f.memory.textures--),r.remove(a[t])}r.remove(t)}(t)}function P(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=y.get(i);delete a[n.__cacheKey],f.memory.textures--}let ie=0;function F(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=f.render.frame;g.get(e)!==t&&(g.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)z(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)z(`WebGLRenderer: Texture marked for update but image is incomplete`);else{fe(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function ae(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?function(t,i,a){if(i.image.length!==6)return;let o=ue(t,i),s=i.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+a);let c=r.get(s);if(s.version!==c.__version||o===!0){n.activeTexture(e.TEXTURE0+a);let t=yn.getPrimaries(yn.workingColorSpace),r=i.colorSpace===``?null:yn.getPrimaries(i.colorSpace),l=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,l);let f=i.isCompressedTexture||i.image[0].isCompressedTexture,p=i.image[0]&&i.image[0].isDataTexture,m=[];for(let e=0;e<6;e++)!f&&!p?m[e]=w(i.image[e],!0,u.maxCubemapSize):m[e]=p?i.image[e].image:i.image[e],m[e]=be(i,m[e]);let h=m[0],g=d.convert(i.format,i.colorSpace),_=d.convert(i.type),v=O(i.internalFormat,g,_,i.normalized,i.colorSpace),y=i.isVideoTexture!==!0,b=c.__version===void 0||o===!0,x=s.dataReady,S=A(i,h),C;if(le(e.TEXTURE_CUBE_MAP,i),i.isDepthTexture){if(v=k(i.format===D,i.type),b){if(y)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,v,h.width,h.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,h.width,h.height,0,g,_,null)}}else if(f){y&&b&&n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,h.width,h.height);for(let t=0;t<6;t++){C=m[t].mipmaps;for(let r=0;r<C.length;r++){let a=C[r];i.format===1023?y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,_,a.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,g,_,a.data):g===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):y?x&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,a.width,a.height,g,a.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,v,a.width,a.height,0,a.data)}}}else{if(C=i.mipmaps,y&&b){C.length>0&&S++;let t=xe(m[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,S,v,t.width,t.height)}for(let t=0;t<6;t++)if(p){y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,m[t].width,m[t].height,g,_,m[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,m[t].width,m[t].height,0,g,_,m[t].data);for(let r=0;r<C.length;r++){let i=C[r].image[t].image;y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,g,_,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,i.width,i.height,0,g,_,i.data)}}else{y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,g,_,m[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,v,g,_,m[t]);for(let r=0;r<C.length;r++){let i=C[r];y?x&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,g,_,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,v,g,_,i.image[t])}}}T(i)&&i.mipmapsAutoUpdate===!0&&E(e.TEXTURE_CUBE_MAP),c.__version=s.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let oe={[uu]:e.REPEAT,[ip]:e.CLAMP_TO_EDGE,[ap]:e.MIRRORED_REPEAT},se={[i]:e.NEAREST,[a]:e.NEAREST_MIPMAP_NEAREST,[o]:e.NEAREST_MIPMAP_LINEAR,[s]:e.LINEAR,[c]:e.LINEAR_MIPMAP_NEAREST,[l]:e.LINEAR_MIPMAP_LINEAR},ce={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function le(n,o){let s=o.magFilter,c=o.minFilter;if(o.type===1015&&o.format!==1026&&o.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((s!==1003||c!==1003&&c!==1004)&&wt(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),s=i,c=c!==1003&&c!==1006&&o.mipmaps.length>0?a:i),e.texParameteri(n,e.TEXTURE_WRAP_S,oe[o.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,oe[o.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,oe[o.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,se[s]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,se[c]),o.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,ce[o.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(o.magFilter===1003||o.minFilter!==1005&&o.minFilter!==1008||o.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(o.anisotropy>1||r.get(o).__currentAnisotropy){let i=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,i.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(o.anisotropy,u.getMaxAnisotropy())),r.get(o).__currentAnisotropy=o.anisotropy}}}function ue(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,M),te(n));let i=n.source,a=y.get(i);a===void 0&&(a={},y.set(i,a));let o=function(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},f.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&P(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function de(e,t,n){return Math.floor(Math.floor(e/n)/t)}function fe(t,i,a){let o=e.TEXTURE_2D;(i.isDataArrayTexture||i.isCompressedArrayTexture)&&(o=e.TEXTURE_2D_ARRAY),i.isData3DTexture&&(o=e.TEXTURE_3D);let s=ue(t,i),c=i.source;n.bindTexture(o,t.__webglTexture,e.TEXTURE0+a);let l=r.get(c);if(c.version!==l.__version||s===!0){if(n.activeTexture(e.TEXTURE0+a),!(typeof ImageBitmap<`u`&&i.image instanceof ImageBitmap)){let t=yn.getPrimaries(yn.workingColorSpace),r=i.colorSpace===``?null:yn.getPrimaries(i.colorSpace),a=i.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,i.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,i.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,a)}n.pixelStorei(e.UNPACK_ALIGNMENT,i.unpackAlignment);let r=w(i.image,!1,u.maxTextureSize);r=be(i,r);let f=d.convert(i.format,i.colorSpace),p=d.convert(i.type),m=O(i.internalFormat,f,p,i.normalized,i.colorSpace,i.isVideoTexture);le(o,i);let h,g=i.mipmaps,v=i.isVideoTexture!==!0,y=l.__version===void 0||s===!0,b=c.dataReady,x=A(i,r);if(i.isDepthTexture)m=k(i.format===D,i.type),y&&(v?n.texStorage2D(e.TEXTURE_2D,1,m,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,null));else if(i.isDataTexture){if(g.length>0){v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,g[0].width,g[0].height);for(let t=0,r=g.length;t<r;t++)h=g[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data);i.generateMipmaps=!1}else v?(y&&n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height),b&&function(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=de(n.start,r.width,4),c=de(t.start,r.width,4);n.start<=i+1&&a===c&&de(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width);n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,l,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}(i,r,f,p)):n.texImage2D(e.TEXTURE_2D,0,m,r.width,r.height,0,f,p,r.data)}else if(i.isCompressedTexture){if(i.isCompressedArrayTexture){v&&y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,g[0].width,g[0].height,r.depth);for(let t=0,a=g.length;t<a;t++)if(h=g[t],i.format!==1023){if(f!==null){if(v){if(b){if(i.layerUpdates.size>0){let r=hp(h.width,h.height,i.format,i.type);for(let a of i.layerUpdates){let i=h.data.subarray(a*r/h.data.BYTES_PER_ELEMENT,(a+1)*r/h.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,a,h.width,h.height,1,f,i)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,h.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,h.data,0,0)}else z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else v?b&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,h.width,h.height,r.depth,f,p,h.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,m,h.width,h.height,r.depth,0,f,p,h.data);i.layerUpdates.size>0&&i.clearLayerUpdates()}else{v&&y&&n.texStorage2D(e.TEXTURE_2D,x,m,g[0].width,g[0].height);for(let t=0,r=g.length;t<r;t++)h=g[t],i.format===1023?v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,p,h.data):n.texImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,f,p,h.data):f===null?z(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):v?b&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,h.width,h.height,f,h.data):n.compressedTexImage2D(e.TEXTURE_2D,t,m,h.width,h.height,0,h.data)}}else if(i.isDataArrayTexture){if(v){if(y&&n.texStorage3D(e.TEXTURE_2D_ARRAY,x,m,r.width,r.height,r.depth),b){if(i.layerUpdates.size>0){let t=hp(r.width,r.height,i.format,i.type);for(let a of i.layerUpdates){let i=r.data.subarray(a*t/r.data.BYTES_PER_ELEMENT,(a+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,a,r.width,r.height,1,f,p,i)}i.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,m,r.width,r.height,r.depth,0,f,p,r.data)}else if(i.isData3DTexture)v?(y&&n.texStorage3D(e.TEXTURE_3D,x,m,r.width,r.height,r.depth),b&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,f,p,r.data)):n.texImage3D(e.TEXTURE_3D,0,m,r.width,r.height,r.depth,0,f,p,r.data);else if(i.isFramebufferTexture){if(y){if(v)n.texStorage2D(e.TEXTURE_2D,x,m,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<x;r++)n.texImage2D(e.TEXTURE_2D,r,m,t,i,0,f,p,null),t>>=1,i>>=1}}}else if(i.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let a=e.canvas,o;if(a.getAttribute(`content`)!==`drawable`&&a.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==a){a.appendChild(r),_.add(i),a.onpaint=e=>{let t=e.changedElements;for(let e of _)t.includes(e.image)&&(e.needsUpdate=!0)},a.requestPaint();return}try{o=a.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;a.requestPaint();return}let s=Math.ceil(o.width),c=Math.ceil(o.height);if(s===0||c===0)return;(y||t.__width!==s||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,s,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=s,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:s,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(g.length>0){if(v&&y){let t=xe(g[0]);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}for(let t=0,r=g.length;t<r;t++)h=g[t],v?b&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,f,p,h):n.texImage2D(e.TEXTURE_2D,t,m,f,p,h);i.generateMipmaps=!1}else if(v){if(y){let t=xe(r);n.texStorage2D(e.TEXTURE_2D,x,m,t.width,t.height)}b&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,f,p,r)}else n.texImage2D(e.TEXTURE_2D,0,m,f,p,r);T(i)&&i.mipmapsAutoUpdate===!0&&E(o),l.__version=c.version,i.onUpdate&&i.onUpdate(i)}t.__version=i.version}function pe(t,i,a,o,s,c){let l=d.convert(a.format,a.colorSpace),u=d.convert(a.type),f=O(a.internalFormat,l,u,a.normalized,a.colorSpace),m=r.get(i),h=r.get(a);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>c),r=Math.max(1,i.height>>c);s===e.TEXTURE_3D||s===e.TEXTURE_2D_ARRAY?n.texImage3D(s,c,f,t,r,i.depth,0,l,u,null):n.texImage2D(s,c,f,t,r,0,l,u,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ye(i)?p.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,o,s,h.__webglTexture,0,ve(i)):(s===e.TEXTURE_2D||s>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&s<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,o,s,h.__webglTexture,c),n.bindFramebuffer(e.FRAMEBUFFER,null)}function me(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=k(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ye(n)?p.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ve(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ve(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let a=t[i],o=d.convert(a.format,a.colorSpace),s=d.convert(a.type),c=O(a.internalFormat,o,s,a.normalized,a.colorSpace);ye(n)?p.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,ve(n),c,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,ve(n),c,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,c,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function he(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let c=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&c.width===i.width&&c.height===i.height||(c.width=i.width,c.height=i.height,i.depthTexture.needsUpdate=!0),o?ae(i.depthTexture,0):F(i.depthTexture,0);let l=s.__webglTexture,u=ve(i),d=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,f=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ye(i)?p.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,f,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,f,d,l,0);else if(i.depthTexture.format===1027)ye(i)?p.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,f,d,l,0,u):e.framebufferTexture2D(e.FRAMEBUFFER,f,d,l,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ge(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)he(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?he(i.__webglFramebuffer[0],t,0):he(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),me(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),me(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let _e=[];function ve(e){return Math.min(u.maxSamples,e.samples)}function ye(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function be(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(yn.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&z(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):B(`WebGLTextures: Unsupported texture color space:`,n)),t}function xe(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(h.width=e.naturalWidth||e.width,h.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(h.width=e.displayWidth,h.height=e.displayHeight):(h.width=e.width,h.height=e.height),h}this.allocateTextureUnit=function(){let e=ie;return e>=u.maxTextures&&z(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+u.maxTextures),ie+=1,e},this.resetTextureUnits=function(){ie=0},this.getTextureUnits=function(){return ie},this.setTextureUnits=function(e){ie=e},this.setTexture2D=F,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?fe(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?fe(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=ae,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&pe(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ge(t)},this.setupRenderTarget=function(t){let i=t.texture,a=r.get(t),o=r.get(i);t.addEventListener(`dispose`,ne),te(t);let s=t.textures,c=t.isWebGLCubeRenderTarget===!0,l=s.length>1;if(l||(o.__webglTexture===void 0&&(o.__webglTexture=e.createTexture()),o.__version=i.version,f.memory.textures++),c){a.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){a.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)a.__webglFramebuffer[t][n]=e.createFramebuffer()}else a.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){a.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)a.__webglFramebuffer[t]=e.createFramebuffer()}else a.__webglFramebuffer=e.createFramebuffer();if(l)for(let t=0,n=s.length;t<n;t++){let n=r.get(s[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),f.memory.textures++)}if(t.samples>0&&ye(t)===!1){a.__webglMultisampledFramebuffer=e.createFramebuffer(),a.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,a.__webglMultisampledFramebuffer);for(let n=0;n<s.length;n++){let r=s[n];a.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,a.__webglColorRenderbuffer[n]);let i=d.convert(r.format,r.colorSpace),o=d.convert(r.type),c=O(r.internalFormat,i,o,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),l=ve(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,l,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,a.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(a.__webglDepthRenderbuffer=e.createRenderbuffer(),me(a.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(c){n.bindTexture(e.TEXTURE_CUBE_MAP,o.__webglTexture),le(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)pe(a.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else pe(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);T(i)?E(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(l){for(let i=0,o=s.length;i<o;i++){let o=s[i],c=r.get(o),l=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(l=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(l,c.__webglTexture),le(l,o),pe(a.__webglFramebuffer,t,o,e.COLOR_ATTACHMENT0+i,l,0),T(o)&&E(l)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,o.__webglTexture),le(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)pe(a.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else pe(a.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);T(i)?E(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ge(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(T(a)&&a.mipmapsAutoUpdate===!0){let t=ee(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),E(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ye(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,l=r.get(t),u=i.length>1;if(u)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,l.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),u){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,l.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),m===!0&&(_e.length=0,_e.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&_e.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,_e))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),u)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,l.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,l.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,l.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,l.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&m){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ge,this.setupFrameBufferTexture=pe,this.useMultisampledRTT=ye,this.dispose=function(){for(let e of b){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?N(t):re(t))}b.clear(),_.clear()}}function e0(e,t){return{convert:function(n,r=``){let i,a=yn.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var t0=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,n0=`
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

}`,r0=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new nu(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new gu({vertexShader:t0,fragmentShader:n0,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new Es(new su(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},i0=class extends Et{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,d=null,f=null,p=null,m=null,g=typeof XRWebGLBinding<`u`,_=new r0,v={},y=t.getContextAttributes(),x=null,S=null,C=[],w=[],ee=new H,O=null,k=null,A=new hf;A.viewport=new rr;let te=new hf;te.viewport=new rr;let j=[A,te],M=new np,ne=null,re=null;function N(e){let t=w.indexOf(e.inputSource);if(t===-1)return;let n=C[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function P(){r.removeEventListener(`select`,N),r.removeEventListener(`selectstart`,N),r.removeEventListener(`selectend`,N),r.removeEventListener(`squeeze`,N),r.removeEventListener(`squeezestart`,N),r.removeEventListener(`squeezeend`,N),r.removeEventListener(`end`,P),r.removeEventListener(`inputsourceschange`,ie);for(let e=0;e<C.length;e++){let t=w[e];t!==null&&(w[e]=null,C[e].disconnect(t))}ne=null,re=null,_.reset();for(let e in v)delete v[e];if(e.setRenderTarget(x),p=null,f=null,d=null,r=null,S=null,oe.stop(),n.isPresenting=!1,e.setPixelRatio(O),e.setSize(ee.width,ee.height,!1),k!==null){let e=k.camera;e.fov=k.fov,e.zoom=k.zoom,e.updateProjectionMatrix(),k=null}n.dispatchEvent({type:`sessionend`})}function ie(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=w.indexOf(n);r>=0&&(w[r]=null,C[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=w.indexOf(n);if(r===-1){for(let e=0;e<C.length;e++)if(e>=w.length){w.push(n),r=e;break}else if(w[e]===null){w[e]=n,r=e;break}if(r===-1)break}let i=C[r];i&&i.connect(n)}}function F(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=C[e];return t===void 0&&(t=new fi,C[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=C[e];return t===void 0&&(t=new fi,C[e]=t),t.getGripSpace()},this.getHand=function(e){let t=C[e];return t===void 0&&(t=new fi,C[e]=t),t.getHandSpace()},this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&z(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return f===null?p:f},this.getBinding=function(){return d===null&&g&&(d=new XRWebGLBinding(r,t)),d},this.getFrame=function(){return m},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(x=e.getRenderTarget(),r.addEventListener(`select`,N),r.addEventListener(`selectstart`,N),r.addEventListener(`selectend`,N),r.addEventListener(`squeeze`,N),r.addEventListener(`squeezestart`,N),r.addEventListener(`squeezeend`,N),r.addEventListener(`end`,P),r.addEventListener(`inputsourceschange`,ie),y.xrCompatible!==!0&&await t.makeXRCompatible(),O=e.getPixelRatio(),e.getSize(ee),g&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;y.depth&&(o=y.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=y.stencil?D:E,a=y.stencil?b:h);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};d=this.getBinding(),f=d.createProjectionLayer(s),r.updateRenderState({layers:[f]}),e.setPixelRatio(1),e.setSize(f.textureWidth,f.textureHeight,!1),S=new ar(f.textureWidth,f.textureHeight,{format:T,type:u,depthTexture:new eu(f.textureWidth,f.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:y.stencil,colorSpace:e.outputColorSpace,samples:y.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}else{let n={antialias:y.antialias,alpha:!0,depth:y.depth,stencil:y.stencil,framebufferScaleFactor:i};p=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:p}),e.setPixelRatio(1),e.setSize(p.framebufferWidth,p.framebufferHeight,!1),S=new ar(p.framebufferWidth,p.framebufferHeight,{format:T,type:u,colorSpace:e.outputColorSpace,stencilBuffer:y.stencil,resolveDepthBuffer:p.ignoreDepthValues===!1,resolveStencilBuffer:p.ignoreDepthValues===!1,storeMultisampledDepthBuffer:p.ignoreDepthValues===!1,storeMultisampledStencilBuffer:p.ignoreDepthValues===!1})}S.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),oe.setContext(r),oe.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return _.getDepthTexture()},this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;_.texture!==null&&(_.depthNear>0&&(t=_.depthNear),_.depthFar>0&&(n=_.depthFar)),M.near=te.near=A.near=t,M.far=te.far=A.far=n,(ne!==M.near||re!==M.far)&&(r.updateRenderState({depthNear:M.near,depthFar:M.far}),ne=M.near,re=M.far),M.layers.mask=e.layers.mask|6,A.layers.mask=M.layers.mask&-5,te.layers.mask=M.layers.mask&-3;let i=e.parent,a=M.cameras;F(M,i);for(let e=0;e<a.length;e++)F(a[e],i);M.projectionMatrix.copy(A.projectionMatrix),M.projectionMatrixInverse.copy(A.projectionMatrixInverse),k===null&&e.isPerspectiveCamera&&(k={camera:e,fov:e.fov,zoom:e.zoom}),function(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=rn*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}(e,M,i)},this.getCamera=function(){return M},this.getFoveation=function(){if(f!==null||p!==null)return s},this.setFoveation=function(e){s=e,f!==null&&(f.fixedFoveation=e),p!==null&&p.fixedFoveation!==void 0&&(p.fixedFoveation=e)},this.hasDepthSensing=function(){return _.texture!==null},this.getDepthSensingMesh=function(){return _.getMesh(M)},this.getCameraTexture=function(e){return v[e]};let ae=null,oe=new gp;oe.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),m=i,l!==null){let t=l.views;p!==null&&(e.setRenderTargetFramebuffer(S,p.framebuffer),e.setRenderTarget(S));let i=!1;t.length!==M.cameras.length&&(M.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(p!==null)a=p.getViewport(r);else{let t=d.getViewSubImage(f,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(S,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(S))}let o=j[n];o===void 0&&(o=new hf,o.layers.enable(n),o.viewport=new rr,j[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(M.matrix.copy(o.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),i===!0&&M.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&g){d=n.getBinding();let e=d.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&_.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&g){e.state.unbindTexture(),d=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=v[n];e||(e=new nu,v[n]=e);let t=d.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<C.length;e++){let t=w[e],n=C[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}ae&&ae(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),m=null}),this.setAnimationLoop=function(e){ae=e},this.dispose=function(){}}},a0=new G,o0=new W;o0.set(-1,0,0,0,1,0,0,0,1);function s0(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(a0.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(o0),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,fu(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,i,a,o,s){i.isNodeMaterial?i.uniformsNeedUpdate=!1:i.isMeshBasicMaterial?r(e,i):i.isMeshLambertMaterial?(r(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshToonMaterial?(r(e,i),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,i)):i.isMeshPhongMaterial?(r(e,i),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,i),i.envMap&&(e.envMapIntensity.value=i.envMapIntensity)):i.isMeshStandardMaterial?(r(e,i),function(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}(e,i),i.isMeshPhysicalMaterial&&function(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}(e,i,s)):i.isMeshMatcapMaterial?(r(e,i),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,i)):i.isMeshDepthMaterial?r(e,i):i.isMeshDistanceMaterial?(r(e,i),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,i)):i.isMeshNormalMaterial?r(e,i):i.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,i),i.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,i)):i.isPointsMaterial?function(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i,a,o):i.isSpriteMaterial?function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}(e,i):i.isShadowMaterial?(e.color.value.copy(i.color),e.opacity.value=i.opacity):i.isShaderMaterial&&(i.uniformsNeedUpdate=!1)}}}function c0(e,t,n,r){let i={},a={};function o(t,n,r,i){if(function(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)c(i[n],e,n)===!0&&(t=!0);return t}return c(i,r,a)}(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=l(i,!0);s(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else s(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function s(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function c(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function l(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?z(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):z(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function u(t){let n=t.target;n.removeEventListener(`dispose`,u),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(function(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=l(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,u));let d=s.program;r.updateUBOMapping(n,d);let f=t.render.frame;a[n.id]!==f&&(function(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)o(t[n],e,n,a);else o(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}(n),a[n.id]=f)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var l0=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),u0=null,d0=class{constructor(e={}){let{canvas:t=function(){let e=bt(`canvas`);return e.style.display=`block`,e}(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:d=!1,powerPreference:f=`default`,failIfMajorPerformanceCaveat:m=!1,reversedDepthBuffer:g=!1,outputBufferType:x=u}=e;this.isWebGLRenderer=!0;let S;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);S=n.getContextAttributes().alpha}else S=a;let C=x,w=new Set([te,A,O]),T=new Set([u,h,p,b,v,y]),E=new Uint32Array(4),D=new Int32Array(4),ee={textures:[],min:[],max:[],resolution:[],intensity:[]},j=null,M=null,ne=[],re=[],N=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,ie=!1,F=null,ae=null,oe=null,se=null;this._outputColorSpace=pt;let ce=0,le=0,ue=null,de=-1,fe=null,pe=new rr,me=new rr,he=null,ge=new K(0),_e=0,ve=t.width,ye=t.height,be=1,xe=null,Se=null,Ce=new rr(0,0,ve,ye),we=new rr(0,0,ve,ye),Te=!1,Ee=new tl,et=new rl,tt=!1,nt=!1,rt=new G,it=new U,at=new rr,ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},st=!1;function ct(){return ue===null?be:1}let I=n;function lt(e,n){return t.getContext(e,n)}let ut,dt,L,ft,R,mt,ht,gt,_t,vt,xt,Ct,wt,Tt,Et,en,tn,nn,rn,an,V,on,sn;try{let e={alpha:!0,depth:r,stencil:i,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:d,powerPreference:f,failIfMajorPerformanceCaveat:m};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,un,!1),t.addEventListener(`webglcontextrestored`,dn,!1),t.addEventListener(`webglcontextcreationerror`,fn,!1),I===null){let t=`webgl2`;if((I=lt(t,e))===null)throw lt(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}cn()}catch(e){throw t.removeEventListener(`webglcontextlost`,un,!1),t.removeEventListener(`webglcontextrestored`,dn,!1),t.removeEventListener(`webglcontextcreationerror`,fn,!1),B(`WebGLRenderer: `+e.message),e}function cn(){ut=new bm(I),ut.init(),V=new e0(I,ut),dt=new cm(I,ut,e,V),L=new T1(I,ut),dt.reversedDepthBuffer&&g&&L.buffers.depth.setReversed(!0),ae=I.createFramebuffer(),oe=I.createFramebuffer(),se=I.createFramebuffer(),ft=new Cm(I),R=new o1,mt=new E1(I,ut,L,R,dt,V,ft),ht=new ym(P),gt=new _p(I),on=new om(I,gt),_t=new xm(I,gt,ft,on),vt=new Tm(I,_t,gt,on,ft),nn=new wm(I,dt,mt),Et=new lm(R),xt=new a1(P,ht,ut,dt,on,Et),Ct=new s0(P,R),wt=new u1,Tt=new g1(ut),tn=new am(P,ht,L,vt,S,c),en=new w1(P,vt,dt),sn=new c0(I,ft,dt,L),rn=new sm(I,ut,ft),an=new Sm(I,ut,ft),ft.programs=xt.programs,P.capabilities=dt,P.extensions=ut,P.properties=R,P.renderLists=wt,P.shadowMap=en,P.state=L,P.info=ft}C!==1009&&(N=new eh(C,t.width,t.height,o,r,i));let ln=new i0(P,I);function un(e){e.preventDefault(),St(`WebGLRenderer: Context Lost.`),ie=!0}function dn(){St(`WebGLRenderer: Context Restored.`),ie=!1;let e=ft.autoReset,t=en.enabled,n=en.autoUpdate,r=en.needsUpdate,i=en.type;cn(),ft.autoReset=e,en.enabled=t,en.autoUpdate=n,en.needsUpdate=r,en.type=i}function fn(e){B(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function H(e){let t=e.target;t.removeEventListener(`dispose`,H),function(e){(function(e){let t=R.get(e).programs;t!==void 0&&(t.forEach(function(e){xt.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&xt.releaseShaderCache(e)})(e),R.remove(e)}(t)}function pn(e,t,n,r){F!==null&&e.isNodeMaterial&&F.setObject(r,e),tt===!0&&Et.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,wn(e,t,r),e.side=0,e.needsUpdate=!0,wn(e,t,r),e.side=2):wn(e,t,r)}this.xr=ln,this.getContext=function(){return I},this.getContextAttributes=function(){return I.getContextAttributes()},this.forceContextLoss=function(){let e=ut.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=ut.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return be},this.setPixelRatio=function(e){e!==void 0&&e!==be&&(be=e,this.setSize(ve,ye,!1))},this.getSize=function(e){return e.set(ve,ye)},this.setSize=function(e,n,r=!0){ln.isPresenting?z(`WebGLRenderer: Can't change size while VR device is presenting.`):(ve=e,ye=n,t.width=Math.floor(e*be),t.height=Math.floor(n*be),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ve*be,ye*be).floor()},this.setDrawingBufferSize=function(e,n,r){ve=e,ye=n,be=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),N!==null&&N.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(C===1009)B(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){z(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}N.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(pe)},this.getViewport=function(e){return e.copy(Ce)},this.setViewport=function(e,t,n,r){e.isVector4?Ce.set(e.x,e.y,e.z,e.w):Ce.set(e,t,n,r),L.viewport(pe.copy(Ce).multiplyScalar(ct()).round())},this.getScissor=function(e){return e.copy(we)},this.setScissor=function(e,t,n,r){e.isVector4?we.set(e.x,e.y,e.z,e.w):we.set(e,t,n,r),L.scissor(me.copy(we).multiplyScalar(ct()).round())},this.getScissorTest=function(){return Te},this.setScissorTest=function(e){L.setScissorTest(Te=e)},this.setOpaqueSort=function(e){xe=e},this.setTransparentSort=function(e){Se=e},this.getClearColor=function(e){return e.copy(tn.getClearColor())},this.setClearColor=function(){tn.setClearColor(...arguments)},this.getClearAlpha=function(){return tn.getClearAlpha()},this.setClearAlpha=function(){tn.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(ue!==null){let t=ue.texture.format;e=w.has(t)}if(e){let e=ue.texture.type,t=T.has(e),n=tn.getClearColor(),r=tn.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(E[0]=i,E[1]=a,E[2]=o,E[3]=r,I.clearBufferuiv(I.COLOR,0,E)):(D[0]=i,D[1]=a,D[2]=o,D[3]=r,I.clearBufferiv(I.COLOR,0,D))}else r|=I.COLOR_BUFFER_BIT}t&&(r|=I.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=I.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&I.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),F=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,un,!1),t.removeEventListener(`webglcontextrestored`,dn,!1),t.removeEventListener(`webglcontextcreationerror`,fn,!1),N!==null&&N.dispose(),tn.dispose(),wt.dispose(),Tt.dispose(),mt.dispose(),R.dispose(),ht.dispose(),vt.dispose(),_t.dispose(),on.dispose(),sn.dispose(),xt.dispose(),ln.dispose(),ln.removeEventListener(`sessionstart`,hn),ln.removeEventListener(`sessionend`,W),gn.stop()},this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ot);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,c=function(e,t,n,r,i){t.isScene!==!0&&(t=ot),mt.resetTextureUnits();let a=t.fog,o=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,c=ue===null?P.outputColorSpace:ue.isXRRenderTarget===!0?ue.texture.colorSpace:yn.workingColorSpace,l=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,u=ht.get(r.envMap||o,l),d=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,f=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),p=!!n.morphAttributes.position,m=!!n.morphAttributes.normal,h=!!n.morphAttributes.color,g=0;r.toneMapped&&(ue===null||ue.isXRRenderTarget===!0)&&(g=P.toneMapping);let v=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,y=v===void 0?0:v.length,b=R.get(r),x=M.state.lights;if(tt===!0&&(nt===!0||e!==fe)){let t=e===fe&&r.id===de;Et.setState(r,e,t)}let S=!1,C=!1;r.version===b.__version?b.needsLights&&b.lightsStateVersion!==x.state.version||i.isBatchedMesh&&b.batching===!1||!i.isBatchedMesh&&b.batching===!0||i.isBatchedMesh&&b.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&b.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&b.instancing===!1||!i.isInstancedMesh&&b.instancing===!0||i.isSkinnedMesh&&b.skinning===!1||!i.isSkinnedMesh&&b.skinning===!0||i.isInstancedMesh&&b.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&b.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&b.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&b.instancingMorph===!1&&i.morphTexture!==null?S=!0:b.envMap===u?r.fog===!0&&b.fog!==a||b.numClippingPlanes!==void 0&&(b.numClippingPlanes!==Et.numPlanes||b.numIntersection!==Et.numIntersection)?S=!0:b.vertexAlphas===d&&b.vertexTangents===f&&b.morphTargets===p&&b.morphNormals===m&&b.morphColors===h&&b.morphTargetsCount===y&&b.numLightProbeGrids===Cn(M.state.lightProbeGridArray)?(b.outputColorSpace!==c||b.toneMapping!==g)&&(C=!0):S=!0:S=!0:(S=!0,b.__version=r.version);let w=b.currentProgram;(S===!0||C===!0)&&(w=C===!0?function(e,t,n,r,i){let a=R.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=wn(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}(r,t,i,c,g):wn(r,t,i),F&&r.isNodeMaterial&&F.onUpdateProgram(r,w,b));let T=!1,E=!1,D=!1,O=w.getUniforms(),A=b.uniforms;if(L.useProgram(w.program)&&(D=E=T=!0),r.id!==de&&(de=r.id,E=!0),T||fe!==e){L.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),O.setValue(I,`projectionMatrix`,e.projectionMatrix),O.setValue(I,`viewMatrix`,e.matrixWorldInverse);let t=O.map.cameraPosition;t!==void 0&&t.setValue(I,it.setFromMatrixPosition(e.matrixWorld)),dt.logarithmicDepthBuffer&&O.setValue(I,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&O.setValue(I,`isOrthographic`,e.isOrthographicCamera===!0),fe!==e&&(fe=e,D=E=!0)}if(b.needsLights&&(x.state.sunShadowMap.length>0&&O.setValue(I,`sunShadowMap`,x.state.sunShadowMap,mt),x.state.directionalShadowMap.length>0&&O.setValue(I,`directionalShadowMap`,x.state.directionalShadowMap,mt),x.state.spotShadowMap.length>0&&O.setValue(I,`spotShadowMap`,x.state.spotShadowMap,mt),x.state.pointShadowMap.length>0&&O.setValue(I,`pointShadowMap`,x.state.pointShadowMap,mt)),i.isSkinnedMesh){O.setOptional(I,i,`bindMatrix`),O.setOptional(I,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),O.setValue(I,`boneTexture`,e.boneTexture,mt))}i.isBatchedMesh&&(O.setOptional(I,i,`batchingTexture`),O.setValue(I,`batchingTexture`,i._matricesTexture,mt),O.setOptional(I,i,`batchingIdTexture`),O.setValue(I,`batchingIdTexture`,i._indirectTexture,mt),O.setOptional(I,i,`batchingColorTexture`),i._colorsTexture!==null&&O.setValue(I,`batchingColorTexture`,i._colorsTexture,mt));let te=n.morphAttributes;if((te.position!==void 0||te.normal!==void 0||te.color!==void 0)&&nn.update(i,n,w),(E||b.receiveShadow!==i.receiveShadow)&&(b.receiveShadow=i.receiveShadow,O.setValue(I,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(A.envMapIntensity.value=t.environmentIntensity),A.dfgLUT!==void 0&&(A.dfgLUT.value=(u0===null&&(u0=new fc(l0,16,16,k,_),u0.name=`DFG_LUT`,u0.minFilter=s,u0.magFilter=s,u0.wrapS=ip,u0.wrapT=ip,u0.generateMipmaps=!1,u0.needsUpdate=!0),u0)),E){if(O.setValue(I,`toneMappingExposure`,P.toneMappingExposure),b.needsLights&&function(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}(A,D),a&&r.fog===!0&&Ct.refreshFogUniforms(A,a),Ct.refreshMaterialUniforms(A,r,be,ye,M.state.transmissionRenderTarget[e.id]),b.needsLights&&b.numLightProbeGrids>0){let e=ee,t=0;for(let n of M.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;A.probesSH.value=e.textures,A.probesMin.value=e.min,A.probesMax.value=e.max,A.probesResolution.value=e.resolution,A.probesIntensity.value=e.intensity}s_.upload(I,Tn(b),A,mt)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(s_.upload(I,Tn(b),A,mt),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&O.setValue(I,`center`,i.center),O.setValue(I,`modelViewMatrix`,i.modelViewMatrix),O.setValue(I,`normalMatrix`,i.normalMatrix),O.setValue(I,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];sn.update(n,w),sn.bind(n,w)}}return w}(e,t,n,r,i);L.setMaterial(r,o);let l=n.index,u=1;if(r.wireframe===!0){if((l=_t.getWireframeAttribute(n))===void 0)return;u=2}let d=n.drawRange,f=n.attributes.position,p=d.start*u,m=(d.start+d.count)*u;a!==null&&(p=Math.max(p,a.start*u),m=Math.min(m,(a.start+a.count)*u)),l===null?f!=null&&(p=Math.max(p,0),m=Math.min(m,f.count)):(p=Math.max(p,0),m=Math.min(m,l.count));let h=m-p;if(h<0||h===1/0)return;on.setup(i,r,c,n,l);let g,v=rn;if(l!==null&&(g=gt.get(l),(v=an).setIndex(g)),i.isMesh)r.wireframe===!0?(L.setLineWidth(r.wireframeLinewidth*ct()),v.setMode(I.LINES)):v.setMode(I.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),L.setLineWidth(e*ct()),i.isLineSegments?v.setMode(I.LINES):i.isLineLoop?v.setMode(I.LINE_LOOP):v.setMode(I.LINE_STRIP)}else i.isPoints?v.setMode(I.POINTS):i.isSprite&&v.setMode(I.TRIANGLES);if(i.isBatchedMesh){if(ut.get(`WEBGL_multi_draw`))v.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=l?gt.get(l).bytesPerElement:1,o=R.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(I,`_gl_DrawID`,r),v.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)v.renderInstances(p,h,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);v.renderInstances(p,h,t)}else v.render(p,h)},this.compile=function(e,t,n=null){n===null&&(n=e),F!==null&&F.renderStart(e,t,n),M=Tt.get(n),M.init(t),re.push(M),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(M.pushLight(e),e.castShadow&&M.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(M.pushLight(e),e.castShadow&&M.pushShadow(e))}),M.setupLights(),F!==null&&F.updateLights(M.state.lightsArray),nt=this.localClippingEnabled,(tt=Et.init(this.clippingPlanes,nt))===!0&&Et.setGlobalState(this.clippingPlanes,t),F!==null&&en.render(M.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];pn(o,n,t,e),r.add(o)}else pn(i,n,t,e),r.add(i)}}),M=re.pop(),F!==null&&F.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=R.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}ut.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let mn=null;function hn(){gn.stop()}function W(){gn.start()}let gn=new gp;function _n(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)M.pushLight(e),e.castShadow&&M.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?et:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&at.setFromMatrixPosition(e.matrixWorld).applyMatrix4(rt);let i=vt.update(e),a=e.material;a.visible&&j.push(e,i,a,n,at.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?et:Ee;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=vt.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),at.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),at.copy(e.boundingSphere.center)),at.applyMatrix4(e.matrixWorld).applyMatrix4(rt)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&j.push(e,i,c,n,at.z,s,t)}}else a.visible&&j.push(e,i,a,n,at.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)_n(i[e],t,n,r)}function vn(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;M.setupLightsView(n),tt===!0&&Et.setGlobalState(P.clippingPlanes,n),r&&L.viewport(pe.copy(r)),i.length>0&&xn(i,t,n),a.length>0&&xn(a,t,n),o.length>0&&xn(o,t,n),L.buffers.depth.setTest(!0),L.buffers.depth.setMask(!0),L.buffers.color.setMask(!0),L.setPolygonOffset(!1)}function bn(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(M.state.transmissionRenderTarget[r.id]===void 0){let e=ut.has(`EXT_color_buffer_half_float`)||ut.has(`EXT_color_buffer_float`);M.state.transmissionRenderTarget[r.id]=new ar(1,1,{generateMipmaps:!0,type:e?_:u,minFilter:l,samples:Math.max(4,dt.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:yn.workingColorSpace})}let a=M.state.transmissionRenderTarget[r.id],o=r.viewport||pe;a.setSize(o.z*P.transmissionResolutionScale,o.w*P.transmissionResolutionScale);let s=P.getRenderTarget(),c=P.getActiveCubeFace(),d=P.getActiveMipmapLevel();P.setRenderTarget(a),P.getClearColor(ge),(_e=P.getClearAlpha())<1&&P.setClearColor(0xffffff,.5),P.clear(),st&&tn.render(n);let f=P.toneMapping;P.toneMapping=0;let p=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),M.setupLightsView(r),tt===!0&&Et.setGlobalState(P.clippingPlanes,r),xn(e,n,r),mt.updateMultisampleRenderTarget(a),mt.updateRenderTargetMipmap(a),ut.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,Sn(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(mt.updateMultisampleRenderTarget(a),mt.updateRenderTargetMipmap(a))}P.setRenderTarget(s,c,d),P.setClearColor(ge,_e),p!==void 0&&(r.viewport=p),P.toneMapping=f}function xn(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&Sn(o,t,n,s,l,c)}}function Sn(e,t,n,r,i,a){F!==null&&i.isNodeMaterial&&F.setObject(e,i),e.onBeforeRender(P,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(P,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,P.renderBufferDirect(n,t,r,i,e,a),i.side=2):P.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(P,t,n,r,i,a)}function Cn(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function wn(e,t,n){t.isScene!==!0&&(t=ot);let r=R.get(e),i=M.state.lights,a=M.state.shadowsArray,o=i.state.version,s=xt.getParameters(e,i.state,a,t,n,M.state.lightProbeGridArray),c=xt.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=ht.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,H),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return En(e,s),d}else s.uniforms=xt.getUniforms(e),F!==null&&e.isNodeMaterial&&F.build(e,n,s),e.onBeforeCompile(s,P),d=xt.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=Et.uniform),En(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=Cn(M.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function Tn(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=s_.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function En(e,t){let n=R.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function er(e){let t=R.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=dt.textureFormatReadable(e.format),t.__typeReadable=dt.textureTypeReadable(e.type)),t}gn.setAnimationLoop(function(e){mn&&mn(e)}),typeof self<`u`&&gn.setContext(self),this.setAnimationLoop=function(e){mn=e,ln.setAnimationLoop(e),e===null?gn.stop():gn.start()},ln.addEventListener(`sessionstart`,hn),ln.addEventListener(`sessionend`,W),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){B(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(ie===!0)return;F!==null&&F.renderStart(e,t);let n=ln.enabled===!0&&ln.isPresenting===!0,r=N!==null&&(ue===null||n)&&N.begin(P,ue);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),ln.enabled===!0&&ln.isPresenting===!0&&(N===null||N.isCompositing()===!1)&&(ln.cameraAutoUpdate===!0&&ln.updateCamera(t),t=ln.getCamera()),e.isScene===!0&&e.onBeforeRender(P,e,t,ue),M=Tt.get(e,re.length),M.init(t),M.state.textureUnits=mt.getTextureUnits(),re.push(M),rt.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?et.setFromArrayCamera(t):Ee.setFromProjectionMatrix(rt,yt,t.reversedDepth),nt=this.localClippingEnabled,tt=Et.init(this.clippingPlanes,nt),j=wt.get(e,ne.length),j.init(),ne.push(j),this.info.render.frame++,ln.enabled===!0&&ln.isPresenting===!0){let e=P.xr.getDepthSensingMesh();e!==null&&_n(e,t,-1/0,P.sortObjects)}_n(e,t,0,P.sortObjects),j.finish(),F!==null&&F.updateLights(M.state.lightsArray),P.sortObjects===!0&&j.sort(xe,Se),(st=ln.enabled===!1||ln.isPresenting===!1||ln.hasDepthSensing()===!1)&&tn.addToRenderList(j,e),this.info.autoReset===!0&&this.info.reset(),tt===!0&&Et.beginShadows();let i=M.state.shadowsArray;if(en.render(i,e,t),tt===!0&&Et.endShadows(),(r&&N.hasRenderPass())===!1){let n=j.opaque,r=j.transmissive;if(M.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)bn(n,r,e,i[t]);st&&tn.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];vn(j,e,n,n.viewport)}}else r.length>0&&bn(n,r,e,t),st&&tn.render(e),vn(j,e,t)}ue!==null&&le===0&&(mt.updateMultisampleRenderTarget(ue),mt.updateRenderTargetMipmap(ue)),r&&N.end(P),e.isScene===!0&&e.onAfterRender(P,e,t),on.resetDefaultState(),de=-1,fe=null,re.pop(),re.length>0?(M=re[re.length-1],mt.setTextureUnits(M.state.textureUnits),tt===!0&&Et.setGlobalState(P.clippingPlanes,M.state.camera)):M=null,ne.pop(),j=ne.length>0?ne[ne.length-1]:null,F!==null&&F.renderEnd()},this.getActiveCubeFace=function(){return ce},this.getActiveMipmapLevel=function(){return le},this.getRenderTarget=function(){return ue},this.setRenderTargetTextures=function(e,t,n){let r=R.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),R.get(e.texture).__webglTexture=t,R.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=R.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){ue=e,ce=t,le=n;let r=null,i=!1,a=!1;if(e){let o=R.get(e);if(o.__useDefaultFramebuffer!==void 0){L.bindFramebuffer(I.FRAMEBUFFER,o.__webglFramebuffer),pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest,L.viewport(pe),L.scissor(me),L.setScissorTest(he),de=-1;return}if(o.__webglFramebuffer===void 0)mt.setupRenderTarget(e);else if(o.__hasExternalTextures)mt.rebindTextures(e,R.get(e.texture).__webglTexture,R.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&R.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);mt.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=R.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&mt.useMultisampledRTT(e)===!1?R.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,pe.copy(e.viewport),me.copy(e.scissor),he=e.scissorTest}else pe.copy(Ce).multiplyScalar(be).round(),me.copy(we).multiplyScalar(be).round(),he=Te;if(n!==0&&(r=ae),L.bindFramebuffer(I.FRAMEBUFFER,r)&&L.drawBuffers(e,r),L.viewport(pe),L.scissor(me),L.setScissorTest(he),i){let r=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a)for(let r=0;r<e.textures.length;r++){let i=R.get(e.textures[r]);I.framebufferTextureLayer(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0+r,i.__webglTexture,n,t)}else if(e!==null&&n!==0){let t=R.get(e.texture);I.framebufferTexture2D(I.FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,t.__webglTexture,n)}de=-1},this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=L.getBoundFramebuffer(I.READ_FRAMEBUFFER);L.bindFramebuffer(I.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let u=er(o);if(u.__formatReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){B(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&I.readPixels(t,n,r,i,V.convert(c),V.convert(l),a)}finally{L.bindFramebuffer(I.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=R.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=L.getBoundFramebuffer(I.READ_FRAMEBUFFER);L.bindFramebuffer(I.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&I.readBuffer(I.COLOR_ATTACHMENT0+s);let f=er(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=I.createBuffer();I.bindBuffer(I.PIXEL_PACK_BUFFER,p),I.bufferData(I.PIXEL_PACK_BUFFER,a.byteLength,I.STREAM_READ),I.readPixels(t,n,r,i,V.convert(u),V.convert(d),0),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),L.bindFramebuffer(I.READ_FRAMEBUFFER,o);let m=I.fenceSync(I.SYNC_GPU_COMMANDS_COMPLETE,0);return I.flush(),await function(e,t,n){return new Promise(function(r,i){function a(){switch(e.clientWaitSync(t,e.SYNC_FLUSH_COMMANDS_BIT,0)){case e.WAIT_FAILED:i();break;case e.TIMEOUT_EXPIRED:setTimeout(a,n);break;default:r()}}setTimeout(a,n)})}(I,m,4),I.bindBuffer(I.PIXEL_PACK_BUFFER,p),I.getBufferSubData(I.PIXEL_PACK_BUFFER,0,a),I.bindBuffer(I.PIXEL_PACK_BUFFER,null),I.deleteBuffer(p),I.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;mt.setTexture2D(e,0),L.activeTexture(I.TEXTURE0),I.copyTexSubImage2D(I.TEXTURE_2D,n,0,0,o,s,i,a),L.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=V.convert(t.format),_=V.convert(t.type),v;t.isData3DTexture?(mt.setTexture3D(t,0),v=I.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(mt.setTexture2DArray(t,0),v=I.TEXTURE_2D_ARRAY):(mt.setTexture2D(t,0),v=I.TEXTURE_2D),L.activeTexture(I.TEXTURE0),L.pixelStorei(I.UNPACK_FLIP_Y_WEBGL,t.flipY),L.pixelStorei(I.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),L.pixelStorei(I.UNPACK_ALIGNMENT,t.unpackAlignment);let y=L.getParameter(I.UNPACK_ROW_LENGTH),b=L.getParameter(I.UNPACK_IMAGE_HEIGHT),x=L.getParameter(I.UNPACK_SKIP_PIXELS),S=L.getParameter(I.UNPACK_SKIP_ROWS),C=L.getParameter(I.UNPACK_SKIP_IMAGES);L.pixelStorei(I.UNPACK_ROW_LENGTH,h.width),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,h.height),L.pixelStorei(I.UNPACK_SKIP_PIXELS,l),L.pixelStorei(I.UNPACK_SKIP_ROWS,u),L.pixelStorei(I.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=R.get(e),r=R.get(t),h=R.get(n.__renderTarget),g=R.get(r.__renderTarget);L.bindFramebuffer(I.READ_FRAMEBUFFER,h.__webglFramebuffer),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(e).__webglTexture,i,d+n),I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,R.get(t).__webglTexture,a,m+n)),I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.DEPTH_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||R.has(e)){let n=R.get(e),r=R.get(t);L.bindFramebuffer(I.READ_FRAMEBUFFER,oe),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,se);for(let e=0;e<c;e++)w?I.framebufferTextureLayer(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):I.framebufferTexture2D(I.READ_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,n.__webglTexture,i),T?I.framebufferTextureLayer(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):I.framebufferTexture2D(I.DRAW_FRAMEBUFFER,I.COLOR_ATTACHMENT0,I.TEXTURE_2D,r.__webglTexture,a),i===0?T?I.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):I.copyTexSubImage2D(v,a,f,p,l,u,o,s):I.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,I.COLOR_BUFFER_BIT,I.NEAREST);L.bindFramebuffer(I.READ_FRAMEBUFFER,null),L.bindFramebuffer(I.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?I.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):I.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?I.compressedTexSubImage2D(I.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):I.texSubImage2D(I.TEXTURE_2D,a,f,p,o,s,g,_,h);L.pixelStorei(I.UNPACK_ROW_LENGTH,y),L.pixelStorei(I.UNPACK_IMAGE_HEIGHT,b),L.pixelStorei(I.UNPACK_SKIP_PIXELS,x),L.pixelStorei(I.UNPACK_SKIP_ROWS,S),L.pixelStorei(I.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&I.generateMipmap(v),L.unbindTexture()},this.initRenderTarget=function(e){R.get(e).__webglFramebuffer===void 0&&mt.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?mt.setTextureCube(e,0):e.isData3DTexture?mt.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?mt.setTexture2DArray(e,0):mt.setTexture2D(e,0),L.unbindTexture()},this.resetState=function(){ce=0,le=0,ue=null,L.reset(),on.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return yt}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=yn._getDrawingBufferColorSpace(e),t.unpackColorSpace=yn._getUnpackColorSpace()}},f0=`Sunlap`,p0=3.141592653589793,m0=6.283185307179586,h0=(e,t,n)=>e<t?t:e>n?n:e,g0=(e,t,n)=>e+(t-e)*n,_0=(e,t,n)=>{let r=h0((n-e)/(t-e),0,1);return r*r*(3-2*r)},v0=e=>e-m0*Math.floor((e+p0)/m0);function y0(e){let t=v0(e);t>1.5707963267948966?t=p0-t:t<-1.5707963267948966&&(t=-3.141592653589793-t);let n=t*t;return t*(1-n/6*(1-n/20*(1-n/42*(1-n/72*(1-n/110*(1-n/156))))))}var b0=e=>y0(e+p0/2);function x0(e){let t=e/(1+Math.sqrt(1+e*e)),n=t*t,r=0;for(let e=19;e>=1;e-=2)r=1/e-n*r;return 2*t*r}function S0(e,t){let n=Math.abs(t),r=Math.abs(e);if(n===0&&r===0)return 0;let i=r<=n?x0(r/n):p0/2-x0(n/r);return t<0&&(i=p0-i),e<0?-i:i}var C0=(e,t)=>Math.sqrt(e*e+t*t),w0=3.6;function T0(e,t,n,r){let i=r|0;e|=0,t|=0,n|=0;let a=()=>{let r=(e+t|0)+i|0;return i=i+1|0,e=t^t>>>9,t=n+(n<<3)|0,n=n<<21|n>>>11,n=n+r|0,(r>>>0)/4294967296};for(let e=0;e<16;e++)a();return a}function E0(e,t,n){let r=Math.floor(e),i=Math.floor(t),a=e-r,o=t-i,s=(e,t)=>{let r=Math.imul(e,374761393)^Math.imul(t,668265263)^Math.imul(n,0x4bf19f61);return r=Math.imul(r^r>>>13,0x41c64e6d),(((r=Math.imul(r^r>>>16,668265263))^r>>>15)>>>0)/0x80000000-1},c=a*a*(3-2*a),l=o*o*(3-2*o),u=s(r,i)+(s(r+1,i)-s(r,i))*c;return u+(s(r,i+1)+(s(r+1,i+1)-s(r,i+1))*c-u)*l}var ev=1.4,tv=32,nv=8,rv=170,iv=24,av=120,ov=()=>({s:0,lat:0,dist:999,i:0,t:0});function sv(e){let t=[],n=[],r=[],i=[],a=[],o=[],s=[],c=[],l=[],u=[],d=[],f=0,p=0,m=0,h=2,g=12;for(let _ of e.pieces){let e=Math.max(1,Math.floor(_.len/2+.5)),v=(_.turn??0)*p0/180,y=g;g=_.width??12;let b=0,x=e=>Math.min(1,e*4,(1-e)*4);for(let t=0;t<e;t++)b+=x((t+.5)/e);for(let d=0;d<e;d++){let S=d/e,C=v===0?0:v*x((d+.5)/e)/b,w=h+(_.climb??0)*_0(0,1,S),T=S*(1-S);w+=(_.hump??0)*16*T*T,u.push(w+(_.ford?1.1:0)),_.ford&&(w-=8*T*T),w+=(_.jump??0)*S*S,t.push(f),n.push(w),r.push(p),i.push(m),a.push(C/2),o.push(g0(y,g,Math.min(1,d*2/20))/2),s.push(+!!_.wallL),c.push(+!!_.wallR),l.push(+!!_.water);let E=m-C/2;f+=y0(E)*2,p+=b0(E)*2,m-=C}_.ford&&d.push({s0:(t.length-e)*2,s1:t.length*2,level:h-.16}),h+=_.climb??0}let _=t.length,v=(_-1)*2,y=iv,b=Math.floor((v-av)/2)*2,x=[],S=Math.max(2,Math.floor((b-y)/250+.5));for(let e=1;e<S;e++)x.push(y+(b-y)*e/S);let C=1e9,w=1e9,T=-1e9,E=-1e9;for(let e=0;e<_;e++)C=Math.min(C,t[e]),T=Math.max(T,t[e]),w=Math.min(w,r[e]),E=Math.max(E,r[e]);C=Math.floor((C-rv)/nv)*nv,w=Math.floor((w-rv)/nv)*nv;let D=Math.floor((T+rv-C)/nv)+2,ee=Math.floor((E+rv-w)/nv)+2,O=Math.floor(D*nv/tv)+1,k=Math.floor(ee*nv/tv)+1,A=Array.from({length:O*k},()=>[]),te=(e,t)=>t*O+e;for(let e=0;e<_;e++)A[te(Math.floor((t[e]-C)/tv),Math.floor((r[e]-w)/tv))].push(e);let j=(e,n,i)=>{let a=Math.floor((e-C)/tv),o=Math.floor((n-w)/tv),s=1024,c=-1;for(let i=Math.max(0,o-1);i<=Math.min(k-1,o+1);i++)for(let o=Math.max(0,a-1);o<=Math.min(O-1,a+1);o++){let a=A[te(o,i)];for(let i=0;i<a.length;i++){let o=a[i],l=e-t[o],u=n-r[o],d=l*l+u*u;d<s&&(s=d,c=o)}}if(c<0)return i.dist=999,!1;let l=1e9;for(let a=Math.max(0,c-1);a<=Math.min(_-2,c);a++){let o=t[a+1]-t[a],s=r[a+1]-r[a],c=h0(((e-t[a])*o+(n-r[a])*s)/(o*o+s*s),0,1),u=e-(t[a]+o*c),d=n-(r[a]+s*c),f=C0(u,d);f<l&&(l=f,i.i=a,i.t=c,i.s=(a+c)*2,i.dist=f,i.lat=u*-s+d*o>=0?f:-f)}return!0},M=new Float64Array(D*ee),ne=ov();for(let n=0;n<ee;n++)for(let i=0;i<D;i++){let a=C+i*nv,o=w+n*nv,s=0,c=0,d=0,f=1e12;for(let e=0;e<_;e+=6){let n=a-t[e],i=o-r[e],p=n*n+i*i;p<f&&(f=p);let m=1/((p+60)*(p+60));s+=m,c+=m*u[e],d+=m*l[e]}let p=Math.sqrt(f),m=_0(.35,.65,d/s),h=E0(a/90,o/90,e.seed)*9+E0(a/34,o/34,e.seed+1)*2.5+5,g=c/s-.4+h*_0(22,95,p);M[n*D+i]=g0(g,-9,m)}let re=(e,t)=>{let n=h0((e-C)/nv,0,D-1.001),r=h0((t-w)/nv,0,ee-1.001),i=Math.floor(n),a=Math.floor(r),o=n-i,s=r-a,c=a*D+i;return g0(g0(M[c],M[c+1],o),g0(M[c+D],M[c+D+1],o),s)},N=ov(),P=(e,t)=>{let r=re(e,t);if(!j(e,t,N)||N.dist>26)return r;let i=N.i,a=n[i],s=a-n[i+1]>.5?a:g0(a,n[i+1],N.t),c=g0(o[i],o[i+1],N.t);return g0(s,r,_0(c+2,c+(l[i]?9:14),N.dist))},ie=T0(e.seed,0x9e3779b9,608135816,2),F=[],ae=(e,t,n)=>j(e,t,ne)&&ne.dist<n?!1:F.every(n=>C0(n.x-e,n.z-t)>n.hl+9),oe=(t,n)=>E0(t/150,n/150,e.seed+5)>.12;for(let e=20;e<_-4;e+=5){if(ie()<.3)continue;let n=ie()<.5?-1:1,a=o[e]+16+ie()*ie()*62,s=t[e]-b0(i[e])*n*a,c=r[e]+y0(i[e])*n*a,l=ie()<.12,u=Math.floor(ie()*5),d=ie()<.5?p0/2:0;!oe(s,c)||!ae(s,c,o[e]+14)||P(s,c)<-2.4||(l?F.push({type:`crane`,x:s,z:c,rot:i[e]+n*1.2,hl:1.6,hw:1.6,h:26+ie()*14,tint:u}):F.push({type:`container`,x:s,z:c,rot:i[e]+d,hl:6,hw:2.6,h:5.2*(1+Math.floor(ie()*2.6)),tint:u}))}for(let e=12;e<_-4;e+=1){let n=ie()<.5?-1:1,a=o[e]+6.5+ie()*ie()*70,s=t[e]-b0(i[e])*n*a,c=r[e]+y0(i[e])*n*a,l=ie()<.2,u=.75+ie()*.6,d=ie()*6.28;if(oe(s,c)||P(s,c)<-2||j(s,c,ne)&&ne.dist<o[e]+6)continue;let f=l?3:4.6;F.every(e=>C0(e.x-s,e.z-c)>e.hl+f)&&(l?F.push({type:`rock`,x:s,z:c,rot:d,hl:.9*u,hw:.65*u,h:u,tint:0}):F.push({type:`tree`,x:s,z:c,rot:d,hl:.32,hw:.32,h:u,tint:0}))}for(let e=30;e<_-10;e+=18){let n=e/18%2<1?1:-1;if((n>0?c:s).slice(Math.max(0,e-4),e+5).includes(1))continue;let a=o[e]+3.4;F.push({type:`lamp`,x:t[e]-b0(i[e])*n*a,z:r[e]+y0(i[e])*n*a,rot:i[e]+n*p0/2,hl:.2,hw:.2,h:8,tint:0})}for(let e of[y,b]){let n=e/2;for(let e of[-1,1]){let a=o[n]+2.4;F.push({type:`post`,x:t[n]-b0(i[n])*e*a,z:r[n]+y0(i[n])*e*a,rot:i[n],hl:.4,hw:.4,h:8,tint:0})}}let se=T0(e.seed,0x85a308d3,320440878,3),ce=(e,n,a,s,c,l,u,d)=>{let f=t[n]-b0(i[n])*a*s,p=r[n]+y0(i[n])*a*s,m=b0(c),h=y0(c),g=1e9,_=-1e9;for(let[t,n]of[[1,1],[1,-1],[-1,1],[-1,-1],[0,0]]){let r=f+h*l*t-m*u*n,i=p+m*l*t+h*u*n,a=P(r,i);if(g=Math.min(g,a),_=Math.max(_,a),j(r,i,ne)&&ne.dist<o[ne.i]+(e===`board`?5.5:8))return!1}if(g<-1.8||_-g>3)return!1;let v=e=>e.type===`tree`||e.type===`rock`;for(let e of F)if(!v(e)&&C0(e.x-f,e.z-p)<e.hl+l+4)return!1;for(let e=F.length-1;e>=0;e--)v(F[e])&&C0(F[e].x-f,F[e].z-p)<l+3.5&&F.splice(e,1);return F.push({type:e,x:f,z:p,rot:c,hl:l,hw:u,h:d,tint:Math.floor(se()*5)}),!0};for(let e of[48,b-20]){let t=Math.floor(e/2);for(let e of[-1,1])ce(`stand`,t,e,o[t]+13,i[t]+(e>0?p0:0),15,3.6,4)}let le=0;for(let e=40;e<_-60;e++){if(Math.abs(a[e])<.024||e-le<110)continue;let t=a[e]>0?-1:1;ce(`stand`,e,t,o[e]+15,i[e]+(t>0?3.141592653589793:0),11,3.6,4)&&(le=e)}for(let e=26;e<_-6;e+=9){let n=se()<.5?-1:1,a=oe(t[e]-b0(i[e])*n*30,r[e]+y0(i[e])*n*30),s=se()<.35?p0/2:0,c=o[e]+19+se()*24;se()<.25||(a?ce(`barn`,e,n,c+6,i[e]+s,11,7,5.5+se()*1.5):ce(`house`,e,n,c,i[e]+s,5.4,3.8,se()<.4?5.6:3.2))}for(let e=45;e<_-20;e+=40)ce(`board`,e,e/5%2<1?-1:1,o[e]+7,i[e],3.4,.2,2.2);let ue=e.detour?function(e,t,n,r,i,a){let{from:o,to:s}=e,c=C0(t[s]-t[o],n[s]-n[o]),l=c*e.bend,u=[t[o],t[o]+y0(r[o])*l,t[s]-y0(r[s])*l,t[s]],d=[n[o],n[o]+b0(r[o])*l,n[s]-b0(r[s])*l,n[s]],f=Math.max(8,Math.floor(c*1.2/2)),p=new Float64Array(f),m=new Float64Array(f),h=new Float64Array(f),g=new Float64Array(f),_=ov(),v=-1,y=0,b=1e9,x=1e9,S=-1e9,C=-1e9;for(let e=0;e<f;e++){let t=e/(f-1),n=1-t,r=[n*n*n,3*n*n*t,3*n*t*t,t*t*t];p[e]=u[0]*r[0]+u[1]*r[1]+u[2]*r[2]+u[3]*r[3],m[e]=d[0]*r[0]+d[1]*r[1]+d[2]*r[2]+d[3]*r[3],e&&(g[e]=g[e-1]+C0(p[e]-p[e-1],m[e]-m[e-1]));let o=a(p[e],m[e],_)&&_.dist<=i[_.i]+1.2;h[e]=o?_.s:-1,o||(v<0&&(v=e),y=e),b=Math.min(b,p[e]-6),S=Math.max(S,p[e]+6),x=Math.min(x,m[e]-6),C=Math.max(C,m[e]+6)}v<1&&(v=1),y>f-2&&(y=f-2);let w=v-1,T=y+1,E=h[w]<0?o*2:h[w],D=h[T]<0?s*2:h[T];for(let e=w;e<=T;e++)h[e]=g0(E,D,(g[e]-g[w])/(g[T]-g[w]));return{n:f,x:p,z:m,s:h,first:v,last:y,at:(e,t,n)=>{if(e<b||e>S||t<x||t>C)return!1;let r=1e9;for(let i=w;i<T;i++){let a=p[i+1]-p[i],o=m[i+1]-m[i],s=h0(((e-p[i])*a+(t-m[i])*o)/(a*a+o*o),0,1),c=e-(p[i]+a*s),l=t-(m[i]+o*s),u=C0(c,l);u<r&&(r=u,n.i=i,n.t=s,n.s=g0(h[i],h[i+1],s),n.dist=u,n.lat=c*-o+l*a>=0?u:-u)}return r<=w0}}}(e.detour,t,r,i,o,j):null;if(ue)for(let e=F.length-1;e>=0;e--){let t=F[e];for(let n=ue.first;n<=ue.last;n++)if(C0(t.x-ue.x[n],t.z-ue.z[n])<3.6+(t.type===`tree`?3.4:1.6)+C0(t.hl,t.hw)){F.splice(e,1);break}}let de=new Map;for(let e of F){let t=e.hl+3;for(let n=Math.floor((e.z-t-w)/tv);n<=Math.floor((e.z+t-w)/tv);n++)for(let r=Math.floor((e.x-t-C)/tv);r<=Math.floor((e.x+t-C)/tv);r++){let t=n*4096+r,i=de.get(t);i?i.push(e):de.set(t,[e])}}let fe=[];return{id:e.id,seed:e.seed,name:e.name,n:_,x:Float64Array.from(t),y:Float64Array.from(n),z:Float64Array.from(r),heading:Float64Array.from(i),curve:Float64Array.from(a),half:Float64Array.from(o),wallL:Uint8Array.from(s),wallR:Uint8Array.from(c),water:Uint8Array.from(l),startS:y,finishS:b,checkpoints:x,minX:C,minZ:w,cols:D,rows:ee,land:M,props:F,fords:d,detour:ue,gravity:e.gravity??1,near:j,ground:P,propsNear:(e,t)=>de.get(Math.floor((t-w)/tv)*4096+Math.floor((e-C)/tv))??fe}}var cv={topSpeed:45,accel:12.4,brake:22,coast:1.6,reverseTop:9,offRoadTop:22,offRoadDrag:15,dirtTop:41,gripDirt:31,turnSlow:2.2,turnFast:.9,steerIn:5.5,steerOut:9,grip:37,gripOff:20,gripSlide:15,slideTurn:1.45,slideKeep:.72,gravity:20,carRadius:1,respawnHold:45,respawnSpeed:10},lv=1/60;function uv(e){let t={x:0,y:0,z:0,vx:0,vz:0,vy:0,heading:0,yaw:0,steer:0,grounded:!0,sliding:!1,offRoad:!1,dirt:!1,dirtSteps:0,s:0,lat:0,next:0,steps:0,hold:0,lost:0,finishMs:0,splits:[],bump:0,resets:0};return dv(t,e,e.startS-4,0),t}function dv(e,t,n,r){let i=h0(Math.floor(n/2),0,t.n-2),a=n/2-i;e.x=g0(t.x[i],t.x[i+1],a),e.z=g0(t.z[i],t.z[i+1],a),e.y=t.ground(e.x,e.z),e.heading=t.heading[i],e.vx=y0(e.heading)*r,e.vz=b0(e.heading)*r,e.vy=0,e.yaw=0,e.steer=0,e.grounded=!0,e.sliding=!1,e.dirt=!1,e.lost=0,e.s=n,e.lat=0}function fv(e,t){dv(e,t,e.next===0?t.startS-4:t.checkpoints[e.next-1],0),e.hold=cv.respawnHold,e.resets++}var pv=ov(),mv=ov();function hv(e,t,n){e.bump=0,e.steps++;let r=e.finishMs>0,i=r?2:t.bits;if(e.hold>0){e.hold--,e.hold===0&&(e.vx=y0(e.heading)*cv.respawnSpeed,e.vz=b0(e.heading)*cv.respawnSpeed);return}if(i&8){fv(e,n);return}let a=r?0:h0(t.steer,-127,127)/127,o=(Math.abs(a)<Math.abs(e.steer)||a*e.steer<0?cv.steerOut:cv.steerIn)*lv;e.steer+=h0(a-e.steer,-o,o);let s=y0(e.heading),c=b0(e.heading),l=e.vx*s+e.vz*c,u=e.vx*-c+e.vz*s,d=C0(l,u);if(e.grounded){let t=!!(i&4)&&d>6,a=S0(u,Math.max(4,Math.abs(l))),o=Math.abs(a);t&&Math.abs(e.steer)>.2?e.sliding=!0:o<.09&&(e.sliding=!1);let f=h0((d-8)/(cv.topSpeed-8),0,1),p=g0(cv.turnSlow,cv.turnFast,f*(2-f))*h0(l/7,-1,1);t&&(p*=cv.slideTurn);let m=e.steer*p+a*(e.sliding?1.5:3.2)*h0(d/15,0,1);e.yaw+=(m-e.yaw)*(t?.13:.2);let h=e.offRoad?cv.offRoadTop:e.dirt?cv.dirtTop:cv.topSpeed;if(i&2)l>.5?l=Math.max(0,l-cv.brake*lv):r||(l=Math.max(-cv.reverseTop,l-8*lv));else if(i&1){l<0&&(l=Math.min(0,l+cv.brake*lv));let e=h0(l/h,0,1);l+=cv.accel*(1-e*e)*(t?.35:1)*lv}else l-=h0(l,-cv.coast*lv,cv.coast*lv);t&&(l-=h0(l,-3*lv,3*lv)),l>h&&(l=Math.max(h,l-(e.offRoad?cv.offRoadDrag:3)*lv));let g=e.offRoad?cv.gripOff:e.dirt?cv.gripDirt:cv.grip;(t||e.sliding)&&(g=Math.min(g,cv.gripSlide+(t?0:9)));let _=C0(l,u);u-=h0(u,-g*lv,g*lv);let v=C0(l,u);l>1&&(l+=(_-v)*cv.slideKeep);let y=n.ground(e.x,e.z),b=h0((n.ground(e.x+s*.6,e.z+c*.6)-y)/.6,-.7,.7);l-=cv.gravity*.55*b*lv}else e.yaw+=(e.steer*.5-e.yaw)*.03;e.vx=s*l-c*u,e.vz=c*l+s*u,e.heading=v0(e.heading-e.yaw*lv),e.x+=e.vx*lv,e.z+=e.vz*lv,function(e,t){let n=t.propsNear(e.x,e.z);for(let t=0;t<n.length;t++){let r=n[t],i=e.x-r.x,a=e.z-r.z,o=r.hl+r.hw+2;if(i*i+a*a>o*o)continue;let s=y0(r.rot),c=b0(r.rot),l=i*s+a*c,u=i*-c+a*s,d=h0(l,-r.hl,r.hl),f=h0(u,-r.hw,r.hw),p=l-d,m=u-f,h=C0(p,m);if(h>=cv.carRadius)continue;h<.001?r.hl-Math.abs(l)<r.hw-Math.abs(u)?(p=l<0?-1:1,m=0,h=Math.abs(l)-r.hl):(p=0,m=u<0?-1:1,h=Math.abs(u)-r.hw):(p/=h,m/=h);let g=p*s-m*c,_=p*c+m*s;e.x+=g*(cv.carRadius-h),e.z+=_*(cv.carRadius-h);let v=y0(e.heading),y=b0(e.heading),b=e.steer<0?1:-1;yv(e,g,_,y*b,-v*b)}}(e,n);let f=n.near(e.x,e.z,pv);f&&function(e,t){let n=pv.i,r=pv.lat>=0;if(!(r?t.wallR[n]:t.wallL[n])||e.y>g0(t.y[n],t.y[n+1],pv.t)+1.3)return;let i=t.half[n]+ev,a=r?1:-1,o=Math.abs(e.lat)<=i,s=Math.abs(pv.lat),c=0;if(o&&s>i-cv.carRadius?c=i-cv.carRadius-s:!o&&s<i+cv.carRadius+.4&&(c=i+cv.carRadius+.4-s),c===0)return;let l=t.x[n+1]-t.x[n],u=t.z[n+1]-t.z[n],d=C0(l,u),f=-u/d*a,p=l/d*a;e.x+=f*c,e.z+=p*c,pv.lat+=a*c,pv.dist=Math.abs(pv.lat);let m=c>0?1:-1;yv(e,f*m,p*m,l,u)}(e,n);let p=n.ground(e.x,e.z);if(e.grounded){let t=(p-e.y)/lv;t<e.vy-cv.gravity*n.gravity*lv-.9?(e.grounded=!1,e.vy-=cv.gravity*n.gravity*lv,e.y+=e.vy*lv,e.y<p&&gv(e,p)):(e.y=p,e.vy=h0(t,-25,14))}else e.vy-=cv.gravity*n.gravity*lv,e.y+=e.vy*lv,e.y<=p&&gv(e,p);let m=e.s,h=e.dirt;if(e.dirt=n.detour!==null&&!(f&&pv.dist<=n.half[pv.i]+1.2)&&n.detour.at(e.x,e.z,mv),e.dirt)e.s=mv.s,e.lat=mv.lat,e.offRoad=!1,e.lost=0,e.dirtSteps++,!r&&Math.abs(e.s-m)<12&&_v(e,n,m);else if(f){let t=Math.abs(pv.s-m);e.s=pv.s,e.lat=pv.lat,e.offRoad=pv.dist>n.half[pv.i]+1.2,e.lost=0,!r&&t<(h?24:12)&&_v(e,n,m)}else e.offRoad=!0,e.lost++;!r&&(e.y<-3.4||e.lost>60)&&fv(e,n)}function gv(e,t){e.bump=Math.max(e.bump,h0(-e.vy/14,0,1)),e.y=t,e.vy=0,e.grounded=!0}function _v(e,t,n){if(e.next<t.checkpoints.length){let r=t.checkpoints[e.next];n<r&&e.s>=r&&(e.next++,e.splits.push(vv(e,n,r)))}else n<t.finishS&&e.s>=t.finishS&&(e.finishMs=vv(e,n,t.finishS))}function vv(e,t,n){let r=(n-t)/(e.s-t);return Math.floor((e.steps-1+r)*(1e3/60)+.5)}function yv(e,t,n,r,i){let a=e.vx*t+e.vz*n;if(a>=0)return;e.vx-=t*a*1.15,e.vz-=n*a*1.15;let o=C0(e.vx,e.vz),s=h0(-a*.35+6*lv*Math.min(1,o/10),0,o);o>.01&&(e.vx-=e.vx/o*s,e.vz-=e.vz/o*s),e.bump=Math.max(e.bump,h0(-a/14,0,1));let c=y0(e.heading),l=b0(e.heading),u=c*t+l*n;if(u<0){let a=c*-n+l*t;Math.abs(a)<.5&&(a=r*-n+i*t);let o=a>=0?1:-1;e.heading=v0(e.heading+o*Math.min(.09,-u*.3))}}var bv=[3006,4517,6001,7501,3015,4521,6007,7515,3018,4531,6023,7528,3025,4577,6031,7535,3028,4578,6032,7548,3042,4601,6033,7549,3062,4604,6040,7550,3092,4613,6042,7578,3102,4618,6044,7579,3116,4619,6046,7610,3127,4629,6070,7628,3131,4630,6111,7636,3139,4633,6116,7637,3141,4634,6120,7639,3148,4645,6124,7645,3205,4650,6128,7675,3210,4654,6148,7691,3213,4658,6163,7695,3228,4686,6166,7722,3247,4688,6185,7726,3250,4696,6194,7730,3272,4701,6206,7731,3274,4708,6217,7735,3284,4717,6235,7779,3285,4720,6238,7790,3292,4721,6252,7799,3304,4739,6279,7806,3306,4759,6282,7821,3311,4763,6294,7823,3312,4764,6298,7826,3313,4796,6324,7841,3324,4797,6344,7849,3338,4805,6399,7856,3341,4808,6414,7873,3342,4810,6429,7878,3348,4811,6445,7887,3353,4820,6456,7894,3354,4823,6459,7897,3356,4833,6462,7900,3377,4858,6471,7904,3387,4877,6487,7914,3391,4878,6499,7931,3404,4879,6505,7943,3406,4893,6522,7966,3415,4898,6528,8016],xv=[[908,1066,.33],[868,1094,.25],[692,874,.25],0,[360,566,.38],[1e3,1226,.38],[172,386,.25],[240,366,.38],[496,706,.25],[480,614,.38],[944,1154,.38],[684,858,.25],[380,518,.38],[820,982,.25],[516,730,.25],[772,998,.25],[88,294,.25],[236,418,.25],[1104,1286,.38],[704,842,.25],[528,686,.25],[992,1146,.38],[172,390,.25],[948,1158,.42],[956,1178,.42],[820,1046,.25],[1124,1350,.38],[676,886,.25],[512,726,.25],[392,590,.25],[888,1062,.25],[1060,1278,.38],[60,178,.25],[244,450,.25],[404,562,.25],0,[1104,1258,.38],[1024,1250,.38],[820,1030,.38],[644,870,.38],[1048,1198,.25],0,[152,362,.25],[1064,1250,.25],[676,902,.25],[400,602,.25],[740,870,.38],0,[1e3,1190,.25],[928,1138,.25],[560,774,.25],[264,490,.25],[200,426,.25],[648,830,.25],[688,914,.25],[392,618,.25],[980,1206,.38],[284,494,.25],[696,922,.38],[512,698,.25],[1072,1286,.25],0,[624,746,.38],[340,554,.38],[584,738,.38],[592,758,.25],[184,402,.38],[532,758,.42],[316,470,.25],[552,754,.38],[812,1002,.25],[972,1150,.38],[860,1086,.25],[700,882,.38],[1060,1222,.38],[328,482,.38],[628,834,.25],[492,686,.38],[408,534,.25],[1032,1202,.38],[1100,1294,.25],[724,934,.38],[1220,1378,.38],[272,474,.25],[628,778,.25],[80,306,.25],[372,590,.25],[528,694,.25],[204,410,.25],[600,806,.38],[888,1086,.25],[1084,1290,.25],[860,1026,.42],[920,1146,.25],[704,906,.25],[936,1162,.25],[480,682,.25],[352,514,.25],[1084,1274,.38],[252,478,.25],[648,762,.38],[400,626,.25],0,[732,958,.38],[980,1134,.25],[1064,1270,.25],[976,1190,.38],0,[440,650,.38],[60,230,.25],[1140,1322,.25],[536,710,.25],[1120,1302,.38],[60,174,.25],[548,734,.25],[1052,1262,.38],[268,478,.38],[448,614,.25],[328,530,.38],[1088,1254,.25],[864,1066,.38],[548,774,.25],[380,566,.25],[672,862,.25],[516,710,.25],[704,914,.25],0,[60,190,.25],[216,414,.38],[752,902,.25],[616,842,.25],[552,694,.38],[1080,1306,.25],[252,438,.38],[156,334,.38],[96,322,.25],[144,366,.25],[408,622,.25],[1044,1270,.25],[468,650,.25],[1004,1202,.25],[848,1074,.38],[1e3,1226,.25],[1056,1282,.38],[644,866,.38],[852,1074,.25],[932,1150,.38],[828,1050,.25],[868,1078,.25],[888,1086,.33],[996,1102,.38],[760,862,.38],[376,530,.38],[744,946,.25],0,0,[888,1110,.42],[1072,1274,.25],[924,1102,.25],[928,1138,.38],[168,358,.25],0,[548,702,.38],[952,1138,.25],[640,790,.38],[584,738,.38],[460,686,.38],[944,1158,.38],[636,834,.25],[796,986,.25],[456,570,.25],[1028,1254,.38],0,[776,990,.25],[700,926,.25],[436,650,.25],[1040,1210,.38],[932,1110,.25],[828,1042,.33],[1220,1374,.25]],Sv=[0,5,13,20,24,34,36,52,63,73,76,79,81,92,98,100,104,108,109,112,114,125,129,133,134,136,141,142,143,146,148,153,156,163,167,178],Cv=[`Amber`,`Copper`,`Golden`,`Quiet`,`Windy`,`Lucky`,`Hidden`,`Silver`,`Wild`,`Sunny`,`Long`,`Lazy`,`Painted`,`Coral`,`Dusty`,`Bright`],wv=[`Bend`,`Harbor`,`Hollow`,`Ridge`,`Ferry`,`Mile`,`Orchard`,`Landing`,`Crossing`,`Meadow`,`Point`,`Lane`,`Quarry`,`Coast`,`Valley`,`Bridge`];function Tv(e){let t=T0(e,0x71374491,0xb5c0fbcf,1),n=[{len:170}],r=170,i=0,a=2,o=e=>{n.push(e),r+=e.len,i+=e.turn??0,a+=e.climb??0},s=(e,n)=>Math.floor(e+t()*(n-e+1)),c=()=>t()<h0(.5-i/200,.05,.95)?1:-1,l=()=>h0(s(-3,4),2-a,12-a),u={ford:2,jump:2,bridge:1,hairpin:2,esses:2},d=``;for(;r<2560;){let e=[`sweep`,`sweep`,`corner`,`corner`,`hairpin`,`esses`,`hump`,`ford`,`jump`,`bridge`].filter(e=>e!==d&&u[e]!==0),n=e[Math.floor(t()*e.length)];d=n,u[n]&&u[n]--;let r=c();if(n===`sweep`)o({len:s(150,210),turn:r*s(40,90),climb:l()});else if(n===`corner`)o({len:s(80,96),turn:r*s(80,118),wallL:r>0,wallR:r<0}),o({len:s(50,120),climb:l()});else if(n===`hairpin`)o({len:60}),o({len:88,turn:r*s(138,160),wallL:r>0,wallR:r<0}),o({len:s(80,130),climb:l()});else if(n===`esses`){let e=s(42,56);for(let t of[1,-1,1])o({len:60,turn:r*t*e})}else n===`hump`?o({len:s(110,160),hump:s(14,22)/10}):n===`ford`?(o({len:40}),o({len:s(56,72),ford:!0}),o({len:60})):n===`jump`?(o({len:60,climb:h0(2,0,12-a)}),o({len:40,jump:s(16,24)/10}),o({len:150})):(o({len:60,water:!0,width:11,climb:h0(3-a,-4,1)}),o({len:s(140,180),turn:r*s(25,45),water:!0,width:11,wallL:!0,wallR:!0}),o({len:s(80,120),turn:-r*s(15,30),water:!0,width:11}),o({len:60,climb:1}))}o({len:210});let f=`${Cv[Math.floor(t()*Cv.length)]} ${wv[Math.floor(t()*wv.length)]}`;return{id:`day-${e}`,name:f,seed:e,pieces:n}}var Ev=e=>e>=10&&e%7==3;function ey(e){let t=bv.length,n=((e-1)%t+t)%t,r=Tv(bv[n]);for(;Ev(e)&&!r.pieces.some(e=>e.jump);)n=(n+91)%t,r=Tv(bv[n]);let i=Ev(e)&&Sv.includes(n)?0:xv[n],a=Ev(e)&&{id:`${r.id}-low`,gravity:.45};return{...r,...a,...i&&{detour:{from:i[0],to:i[1],bend:i[2]}}}}var ty={id:`harbor-test-2`,name:`Harbor`,seed:41,pieces:[{len:170},{len:170,turn:50,climb:3},{len:170,turn:-75,climb:2},{len:90,hump:1.6},{len:84,turn:105,wallL:!0},{len:130,climb:-3},{len:76,turn:-100,wallR:!0},{len:70,ford:!0},{len:200,turn:-60,climb:-1},{len:60,water:!0,width:11},{len:150,turn:40,water:!0,width:11,wallL:!0,wallR:!0},{len:120,turn:-30,water:!0,width:11},{len:60,climb:1},{len:84,turn:160,wallL:!0,climb:1},{len:120,climb:4},{len:40,jump:2.4},{len:150},{len:130,turn:-80},{len:60,turn:55},{len:60,turn:-55},{len:60,turn:55},{len:150,hump:2.2},{len:210,turn:95,climb:-2},{len:90,turn:-120,wallR:!0},{len:60},{len:60,ford:!0},{len:210}]},ny={id:`first-road-1`,name:`First road`,seed:23,pieces:[{len:190},{len:170,turn:38},{len:150,turn:-42,climb:2},{len:90},{len:100,turn:92,wallL:!0},{len:60},{len:60,ford:!0},{len:90,climb:2},{len:40,jump:1.6},{len:260}]},ry=1e3/60,iy=15,ay=class{track;car;prev={x:0,y:0,z:0,heading:0};started=!1;droppedMs=0;steer=[];bits=[];left=0;constructor(e){this.track=e,this.car=uv(e),this.remember()}remember(){this.prev.x=this.car.x,this.prev.y=this.car.y,this.prev.z=this.car.z,this.prev.heading=this.car.heading}advance(e,t,n){this.left+=e;let r=0;for(;this.left>=16.666665666666667;){if(r===iy){let e=Math.floor(this.left/ry)*ry;this.droppedMs+=e,this.left-=e;break}this.left-=ry,r++,this.tick(t(this.steer.length)),n?.(this.car)}return Math.min(1,Math.max(0,this.left/ry))}tick(e){if(!this.started){if(!(e.bits&1))return;this.started=!0}this.remember(),this.car.finishMs===0&&(this.steer.push(e.steer),this.bits.push(e.bits)),hv(this.car,e,this.track)}};function oy(e,t=1){let n=new Float64Array(e.n);for(let r=0;r<e.n;r++){let i=0;for(let t=Math.max(0,r-3);t<=Math.min(e.n-1,r+3);t++)i+=Math.abs(e.curve[t])/7;n[r]=Math.min(cv.topSpeed,Math.sqrt(26*t*t/Math.max(5e-4,i)))}for(let t=e.n-2;t>=0;t--)n[t]=Math.min(n[t],Math.sqrt(n[t+1]*n[t+1]+60));return t=>{let r=C0(t.vx,t.vz),i=h0(Math.floor((t.s+5+r*.3)/2),0,e.n-1),a=-v0(S0(e.x[i]-t.x,e.z[i]-t.z)-t.heading),o=n[h0(Math.floor((t.s+r*.06)/2),0,e.n-1)];return{steer:Math.floor(h0(a*5,-1,1)*127),bits:r>o+1?2:r<o?1:+(t.steps===0)}}}var sy=24e4,cy=0,ly=0,uy=!1,dy=()=>{try{return!uy&&!!window.SUNLAP_ADS?.ready()}catch{return!1}};async function fy(e){if(!dy())return!1;uy=!0;try{return await window.SUNLAP_ADS.show(e)}catch{return!1}finally{uy=!1,ly=Date.now()}}var py=()=>void cy++,my=(e=Date.now())=>!!window.SUNLAP_ADS?.breaks&&cy>2&&e-ly>sy&&dy(),hy=2,gy=10800,_y=24e3,vy=gy*4;async function yy(e,t,n){let r=[],i=new Blob([e]).stream().pipeThrough(t).getReader();for(;;){let{done:e,value:t}=await i.read();if(e)return Uint8Array.from(r);for(let e of t)r.push(e);if(r.length>n)throw i.cancel(),Error(`too long`)}}async function by(e,t){let n=[[],[],[]];for(let e=0;e<t.length;e+=3)for(let r=t[e+2];r>0;r-=255)n[0].push(t[e]+127),n[1].push(t[e+1]),n[2].push(Math.min(255,r));let r=await yy(Uint8Array.from(n.flat()),new CompressionStream(`deflate-raw`),vy);return`#c=${hy}.${e}.${btoa(String.fromCharCode(...r)).replaceAll(`+`,`-`).replaceAll(`/`,`_`).replaceAll(`=`,``)}`}async function xy(e,t){let n=/^#c=(\d+)\.(\d{1,6})\.([\w-]+)$/.exec(e);if(!n||Number(n[1])!==hy||e.length>_y)return null;let r=Number(n[2]);if(r<1||r>t)return null;try{let e=await yy(Uint8Array.from(atob(n[3].replaceAll(`-`,`+`).replaceAll(`_`,`/`)),e=>e.charCodeAt(0)),new DecompressionStream(`deflate-raw`),vy),t=e.length/3;if(!t||t%1)return null;let i=[],a=0;for(let n=0;n<t;n++){let r=e[n]-127;if(r>127||e[t+n]>15||!e[2*t+n])return null;i.push(r,e[t+n],e[2*t+n]),a+=e[2*t+n]}return a>gy?null:{day:r,tape:i}}catch{return null}}var Sy=`racer.v1.`,Cy=new Map;function wy(e,t){let n=Cy.get(e)??null;try{n=localStorage.getItem(Sy+e)??n}catch{}if(n===null)return t;try{return JSON.parse(n)}catch{return t}}function Ty(e,t){let n=JSON.stringify(t);Cy.set(e,n);try{localStorage.setItem(Sy+e,n)}catch{}}var Ey=``;async function e2(e,t){let n=await fetch(Ey+e,{method:t?`POST`:`GET`,body:t&&JSON.stringify(t),signal:AbortSignal.timeout(75e3)});if(!n.ok)throw Object.assign(Error(`board`),{code:n.status});return await n.json()}var t2=e=>e2(`/board`,{day:e,secret:function(){let e=wy(`secret`,``);return e||(e=[...crypto.getRandomValues(new Uint8Array(16))].map(e=>e.toString(16).padStart(2,`0`)).join(``),Ty(`secret`,e)),e}()});async function n2(e,t){let n=await e2(`/ghost?day=${e}&key=${encodeURIComponent(t)}`),r=await xy(n.run,e);return r&&{name:n.name,ms:n.ms,tape:r.tape}}var r2=null;function i2(){return r2??=(async()=>(wy(`unsent`,null),null))().finally(()=>r2=null)}function a2(e){let t=[];for(let n=0;n<e.steer.length;n++){let r=t.length;r&&t[r-3]===e.steer[n]&&t[r-2]===e.bits[n]?t[r-1]++:t.push(e.steer[n],e.bits[n],1)}return t}var o2=class{track;tape;drive;car;prev={x:0,y:0,z:0,heading:0};at=0;used=0;constructor(e,t,n){this.track=e,this.tape=t,this.drive=n,this.car=uv(e)}step(){let{car:e,prev:t}=this;t.x=e.x,t.y=e.y,t.z=e.z,t.heading=e.heading;let n={steer:0,bits:0};this.tape?this.at<this.tape.length&&(n={steer:this.tape[this.at],bits:this.tape[this.at+1]},++this.used>=this.tape[this.at+2]&&(this.at+=3,this.used=0)):this.drive&&(n=this.drive(e)),hv(e,n,this.track)}},s2=5,c2=class{riders;constructor(e,t){this.riders=t.map((t,n)=>({racer:t,rival:new o2(e,t.tape,null),pitch:0,side:[-2.5,2.5,-4.6,4.6][n%4],back:Math.floor(n/4)*5.5}))}step(){for(let e of this.riders)e.rival.step()}rank(e){let t=1,n=null,r=1/0;for(let{racer:i,rival:a}of this.riders){let o=a.car,s=o.finishMs&&e.finishMs?e.finishMs-o.finishMs:o.finishMs?1e6-o.finishMs:e.finishMs?-1:o.s-e.s;s<=0||(t++,s<r&&([r,n]=[s,i]))}return{place:t,of:this.riders.length+1,next:n}}},l2=[``,`Bronze`,`Silver`,`Gold`],u2=new Map,d2=new Map,f2=e=>(p2(e),d2.get(e.id));function p2(e){let t=u2.get(e.id);if(!t){let n=[],r=t=>{let r=new ay(e),i=oy(e,t);for(;!r.car.finishMs&&r.steer.length<10800;)r.advance(1e3/60,()=>i(r.car));return n.push({ms:r.car.finishMs,tape:a2(r)}),r.car.finishMs};t=[r(.72)*1.05,r(.8),r(.9)].map(e=>Math.ceil(e/100)*100),u2.set(e.id,t),d2.set(e.id,n)}return t}var m2=`<svg viewBox="0 0 40 46" aria-hidden="true">
  <path class="ribbon" d="M9 0h8l6 17-8 4zM31 0h-8l-6 17 8 4z"/><circle class="edge" cx="20" cy="30" r="15.5"/><circle class="face" cx="20" cy="30" r="12"/>
  <path class="star" d="M20 21.6l2.5 5.3 5.8.7-4.3 4 1.2 5.8-5.2-2.9-5.2 2.9 1.2-5.8-4.3-4 5.8-.7z"/></svg>`,h2=e=>`<span class="medal tiny won m${e}">${m2}</span>`,g2=(e,t,n)=>p2(e).map((e,r)=>`
  <span class="medal m${r+1}${r<t?` won`:``}${r<t&&r>=n?` new`:``}">${m2}<b>${Math.floor(e/6e4)}:${(e%6e4/1e3).toFixed(1).padStart(4,`0`)}</b><span class="say">${l2[r+1]}${r<t?`, won`:``}</span></span>`).join(``),_2=(e,t)=>p2(e).filter(e=>t<=e).length,v2={Bronze:[`#d08a52`,`#ff5a36`,`#fff5e6`],Silver:[`#cfd6e4`,`#7fb4ff`,`#fff5e6`],Gold:[`#ffcf4a`,`#ff8a2e`,`#fff5e6`,`#ff5a36`]},y2=Date.UTC(2026,11,25);function b2(e){let t=new Intl.DateTimeFormat(`en-CA`,{timeZone:`America/New_York`,year:`numeric`,month:`2-digit`,day:`2-digit`}).format(e),[n,r,i]=t.split(`-`).map(Number);return{key:t,number:Math.floor((Date.UTC(n,r-1,i)-y2)/864e5+.5)+1}}var x2=[{name:`Sunset`,color:0xa81204},{name:`Lagoon`,color:27256},{name:`Honey`,color:0xd98200},{name:`Violet`,color:4265114},{name:`Lime`,color:5937672},{name:`Midnight`,color:397886},{name:`Rose`,color:0xd0246a},{name:`Gold`,color:0xb98a2c},{name:`Ember`,color:789520,trim:0xe2400f,rim:0xc83a12},{name:`Glacier`,color:0xc9d8e2,trim:678568,rim:1859486},{name:`Racing Green`,color:275994,trim:0xd8a72a,rim:0xc79a34},{name:`Bubblegum`,color:0xe2568f,trim:0xf6f0e6,rim:0xf0e8f0},{name:`Hornet`,color:0xe0a200,trim:789520,rim:1710623},{name:`Mint`,color:4173446,trim:1520940,rim:0xd9dde0},{name:`Royal`,color:1313362,trim:0xd8a72a,rim:0xc79a34},{name:`Ghost`,color:0xe6e6ea,trim:9409692,rim:2763825},{name:`Copper`,color:0xa84a18,trim:1839628,rim:0xb5622c},{name:`Toxic`,color:789520,trim:7000082,rim:6273044},{name:`Sky`,color:2789336,trim:0xf2ece0,rim:0xe2a21c},{name:`Cherry`,color:4850188,trim:0xe6b8a8,rim:0xb9bcc4},{name:`Moonlight`,color:4870758,trim:0xa9c6ee,rim:0x9db6d8},{name:`Champion`,color:789520,trim:0xe0ac2c,rim:0xdca82e}],S2=wy(`card`,{days:[],paint:0}),C2=()=>b2(new Date).key,w2=wy(`streak`,function(){let e={days:0,last:0,best:0};for(let t of S2.days)/^\d{4}-\d\d-\d\d$/.test(t)&&!isNaN(Date.parse(t))&&T2(e,b2(new Date(`${t}T17:00:00Z`)).number);return e}());function T2(e,t){t!==e.last&&t&&(e.days=t===e.last+1?e.days+1:1,e.last=t,e.best=Math.max(e.best,e.days))}var E2=()=>b2(new Date).number-w2.last<=1?w2.days:0,e4=()=>Math.min(x2.length-1,S2.days.length+(S2.extra??0)),t4=()=>w2.last===b2(new Date).number,n4=()=>({...x2[S2.paint]??x2[0],pattern:a4()}),r4=[{name:`Clean`,need:0},{name:`Fade`,need:3},{name:`Checkers`,need:7},{name:`Tiger`,need:14},{name:`Flames`,need:30}],i4=e=>w2.best>=r4[e].need,a4=()=>{let e=wy(`pattern`,0);return r4[e]&&i4(e)?e:0},o4=()=>S2.paint,s4=()=>S2.extraDay===C2()?null:x2[e4()+1]??null,c4=class{autoGas=wy(`autoGas`,!0);onRestart=()=>{};onCamera=()=>{};onGhost=()=>{};onMenu=()=>{};onTouchFound=()=>{};keys=new Set;touches=new Map;zones=[];resetAsked=!1;padWas=[];pad={steer:0,bits:0};moving=!1;layer;constructor(e){this.layer=e,addEventListener(`keydown`,e=>{e.ctrlKey||e.metaKey||e.altKey||([`ArrowUp`,`ArrowDown`,`ArrowLeft`,`ArrowRight`].includes(e.code)&&e.preventDefault(),e.code===`Space`&&!(e.target instanceof HTMLButtonElement||e.target instanceof HTMLInputElement)&&e.preventDefault(),e.repeat||(e.code===`KeyR`&&(this.resetAsked=!0),e.code===`KeyF`&&this.onRestart(),e.code===`KeyC`&&this.onCamera(),e.code===`KeyG`&&this.onGhost(),e.code===`Escape`&&this.onMenu()),this.keys.add(e.code))}),addEventListener(`keyup`,e=>this.keys.delete(e.code)),addEventListener(`blur`,()=>this.clear()),addEventListener(`pointerdown`,e=>{e.pointerType===`touch`&&this.onTouchFound()},{passive:!0}),e.addEventListener(`pointerdown`,t=>{if(this.moving)return this.startMove(t);e.setPointerCapture(t.pointerId),this.touches.set(t.pointerId,{x:t.clientX,y:t.clientY})}),e.addEventListener(`pointermove`,e=>{let t=this.touches.get(e.pointerId);t&&(t.x=e.clientX,t.y=e.clientY)});let t=e=>void this.touches.delete(e.pointerId);e.addEventListener(`pointerup`,t),e.addEventListener(`pointercancel`,t),e.addEventListener(`lostpointercapture`,t);for(let e of[`contextmenu`,`gesturestart`,`dblclick`])document.addEventListener(e,e=>e.preventDefault());document.addEventListener(`touchmove`,e=>{e.target.closest?.(`.card`)||e.preventDefault()},{passive:!1}),addEventListener(`resize`,()=>this.layout())}askReset(){this.resetAsked=!0}clear(){this.keys.clear(),this.touches.clear(),this.resetAsked=!1}get placeKey(){return innerWidth>innerHeight?`placesWide`:`placesTall`}layout(){let e=wy(this.placeKey,{});this.zones=[...this.layer.querySelectorAll(`[data-c]`)].map(t=>{let n=t.dataset.c,r=e[n];return t.style.cssText=r?`left:${r.x*100}%;top:${r.y*100}%;right:auto;bottom:auto;transform:translate(-50%,-50%)`:``,{el:t,name:n,rect:t.getBoundingClientRect()}})}mirror(){for(let e of[`placesWide`,`placesTall`])Ty(e,Object.fromEntries(Object.entries(wy(e,{})).map(([e,t])=>[e,{x:1-t.x,y:t.y}])))}setMoving(e){this.moving=e,this.layer.classList.toggle(`moving`,e),this.layout()}startMove(e){let t=this.zones.find(({rect:t})=>e.clientX>t.left&&e.clientX<t.right&&e.clientY>t.top&&e.clientY<t.bottom);if(!t)return;this.layer.setPointerCapture(e.pointerId);let n=t.rect.width/2,r=t.rect.height/2,i=t.rect.left+n-e.clientX,a=t.rect.top+r-e.clientY,o=o=>{if(o.pointerId!==e.pointerId)return;let s=Math.min(innerWidth-n,Math.max(n,o.clientX+i))/innerWidth,c=Math.min(innerHeight-r,Math.max(r,o.clientY+a))/innerHeight;Ty(this.placeKey,{...wy(this.placeKey,{}),[t.name]:{x:s,y:c}}),this.layout()},s=()=>{this.layer.removeEventListener(`pointermove`,o),this.layer.removeEventListener(`lostpointercapture`,s)};this.layer.addEventListener(`pointermove`,o),this.layer.addEventListener(`lostpointercapture`,s)}poll(){let e=navigator.getGamepads?.().find(e=>e?.connected&&e.mapping===`standard`);if(this.pad.steer=0,this.pad.bits=0,!e)return;let t=e.axes[0]??0;this.pad.steer=Math.abs(t)<.12?0:Math.round((Math.abs(t)-.12)/.88*Math.sign(t)*127);let n=e.buttons.map(e=>e.value>.3);n[14]&&(this.pad.steer=-127),n[15]&&(this.pad.steer=127),n[7]&&(this.pad.bits|=1),n[6]&&(this.pad.bits|=2),(n[0]||n[5])&&(this.pad.bits|=4);let r=e=>n[e]&&!this.padWas[e];r(3)&&(this.resetAsked=!0),r(8)&&this.onRestart(),r(9)&&this.onMenu(),this.padWas=n}read(){let e=this.keys,t=0,n=this.pad.bits;(e.has(`ArrowLeft`)||e.has(`KeyA`))&&(t-=127),(e.has(`ArrowRight`)||e.has(`KeyD`))&&(t+=127),(e.has(`ArrowUp`)||e.has(`KeyW`))&&(n|=1),(e.has(`ArrowDown`)||e.has(`KeyS`))&&(n|=2),e.has(`Space`)&&(n|=4),t===0&&(t=this.pad.steer);for(let{el:e,name:r,rect:i}of this.zones){let a=i.left+i.width/2,o=i.top+i.height/2,s=!1;for(let n of this.touches.values())if(r===`steer`){if(Math.abs(n.x-a)>i.width*.5+45||Math.abs(n.y-o)>i.height+30)continue;t=Math.round(Math.max(-1,Math.min(1,(n.x-a)/(i.width*.25)))*127),e.children[0].classList.toggle(`on`,t<-20),e.children[1].classList.toggle(`on`,t>20),s=!0}else Math.hypot(n.x-a,n.y-o)<i.width/2+16&&(s=!0);if(r===`steer`){if(!s)for(let t of e.children)t.classList.remove(`on`)}else e.classList.toggle(`on`,s),s&&(n|=r===`gas`?1:r===`brake`?2:4)}return this.autoGas&&!(n&2)&&(n|=1),this.resetAsked&&(n|=8),this.resetAsked=!1,{steer:Math.sign(t)*Math.min(127,Math.round(Math.abs(t)/8)*8),bits:n}}};function l4(e){let t=[0,9,17,25,34,60],n=0;for(;n<4&&e>t[n+1];)n++;let r=t[n]*.55,i=n===4?47:t[n+1];return{gear:n+1,turns:Math.max(.12,Math.min(1,.32+.64*(e-r)/(i-r)))}}var u4=class{on=!0;hushed=!1;ctx;out;low;high;engine;filter;skid;wind;noise;start(){if(this.ctx)return void this.ctx.resume();try{this.ctx=new AudioContext}catch{return}let e=this.ctx;this.out=e.createGain(),this.out.gain.value=0,this.out.connect(e.destination),this.filter=e.createBiquadFilter(),this.filter.type=`lowpass`,this.engine=e.createGain(),this.engine.gain.value=0,this.filter.connect(this.engine).connect(this.out),this.low=e.createOscillator(),this.low.type=`sawtooth`,this.high=e.createOscillator(),this.high.type=`square`;let t=e.createGain();t.gain.value=.35,this.low.connect(this.filter),this.high.connect(t).connect(this.filter),this.low.start(),this.high.start(),this.noise=e.createBuffer(1,e.sampleRate,e.sampleRate);let n=this.noise.getChannelData(0);for(let e=0;e<n.length;e++)n[e]=Math.random()*2-1;let r=(t,n,r)=>{let i=e.createBufferSource();i.buffer=this.noise,i.loop=!0;let a=e.createBiquadFilter();a.type=t,a.frequency.value=n,a.Q.value=r;let o=e.createGain();return o.gain.value=0,i.connect(a).connect(o).connect(this.out),i.start(),o};this.skid=r(`bandpass`,1500,3),this.wind=r(`lowpass`,500,.5)}frame(e,t,n,r){if(!this.ctx)return;let i=this.ctx.currentTime;this.out.gain.setTargetAtTime(this.on&&!this.hushed&&r?.5:0,i,.05);let a=48+95*l4(e).turns;this.low.frequency.setTargetAtTime(a,i,.04),this.high.frequency.setTargetAtTime(a*1.503,i,.04),this.filter.frequency.setTargetAtTime((t?900:380)+e*16,i,.06),this.engine.gain.setTargetAtTime(t?.2:.1,i,.06),this.skid.gain.setTargetAtTime(Math.min(.32,Math.max(0,n-2.5)*.045),i,.04),this.wind.gain.setTargetAtTime((e/45)**2*.22,i,.1)}bump(e){if(!this.ctx||!this.on||this.hushed)return;let t=this.ctx,n=t.createBufferSource();n.buffer=this.noise;let r=t.createBiquadFilter();r.type=`lowpass`,r.frequency.value=260+e*600;let i=t.createGain();i.gain.setValueAtTime(Math.min(1,e*1.4),t.currentTime),i.gain.exponentialRampToValueAtTime(.001,t.currentTime+.22),n.connect(r).connect(i).connect(this.out),n.start(0,Math.random()*.5,.25)}tick(){if(!this.ctx||!this.on||this.hushed)return;let e=this.ctx;this.out.gain.setTargetAtTime(.5,e.currentTime,.01);let t=e.createOscillator();t.type=`triangle`,t.frequency.setValueAtTime(620,e.currentTime),t.frequency.exponentialRampToValueAtTime(380,e.currentTime+.05);let n=e.createGain();n.gain.setValueAtTime(.12,e.currentTime),n.gain.exponentialRampToValueAtTime(.001,e.currentTime+.07),t.connect(n).connect(e.destination),t.start(),t.stop(e.currentTime+.08)}notes(e,t=.11,n=.13){if(!this.ctx||!this.on||this.hushed)return;let r=this.ctx;e.forEach((i,a)=>{let o=r.currentTime+a*t,s=a===e.length-1?.9:.35;for(let[e,t]of[[1,1],[3,.22]]){let a=r.createOscillator();a.frequency.value=i*e;let c=r.createGain();c.gain.setValueAtTime(1e-4,o),c.gain.exponentialRampToValueAtTime(n*t,o+.008),c.gain.exponentialRampToValueAtTime(1e-4,o+s/e),a.connect(c).connect(r.destination),a.start(o),a.stop(o+s)}})}beep(e){if(!this.ctx||!this.on||this.hushed)return;let t=this.ctx,n=t.createOscillator();n.frequency.value=e?880:440;let r=t.createGain();r.gain.setValueAtTime(.16,t.currentTime),r.gain.exponentialRampToValueAtTime(.001,t.currentTime+(e?.45:.18)),n.connect(r).connect(t.destination),n.start(),n.stop(t.currentTime+.5)}},d4=-130,f4=260,p4=(e,t)=>{let n=e*Math.PI/180;return`${(60+Math.sin(n)*t).toFixed(2)} ${(60-Math.cos(n)*t).toFixed(2)}`},m4=(e,t,n)=>`M${p4(e,n)}A${n} ${n} 0 ${+(t-e>180)} 1 ${p4(t,n)}`,h4=class{needle;lit;lap;speed;gear;slide;brake;turns=0;was=``;constructor(e){let t=``;for(let e=0;e<=16;e++){let n=d4+f4*e/16,r=e%2==0;if(t+=`<path d="M${p4(n,47)}L${p4(n,r?41:44)}" class="${e>=14?`red`:``}" stroke-width="${r?1.8:.9}"/>`,r){let[r,i]=p4(n,35).split(` `);t+=`<text x="${r}" y="${Number(i)+2.6}" class="n${e>=14?` red`:``}">${e/2}</text>`}}e.innerHTML=`<svg viewBox="0 0 120 120" aria-hidden="true">
      <defs><radialGradient id="dial"><stop offset=".55" stop-color="#17131f"/><stop offset=".9" stop-color="#241d30"/><stop offset="1" stop-color="#0d0a13"/></radialGradient>
      <linearGradient id="rim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff5e6"/><stop offset=".45" stop-color="#6d6577"/><stop offset="1" stop-color="#cfc4b8"/></linearGradient></defs>
      <circle cx="60" cy="60" r="59" fill="url(#rim)"/><circle cx="60" cy="60" r="57" fill="url(#dial)"/>
      <path d="${m4(d4,130,53.2)}" class="rail"/><path d="${m4(d4,130,53.2)}" class="lap" pathLength="100"/>
      <path d="${m4(97.5,130,47.8)}" class="hot"/>
      <g class="marks">${t}</g>
      <path d="${m4(d4,130,49.6)}" class="lit" pathLength="100"/>
      <g class="needle"><path d="M58.7 34L60 11.5L61.3 34Z"/></g>
      <text x="60" y="67" class="speed">0</text><text x="60" y="76.5" class="unit">mph</text>
      <rect x="51.5" y="84" width="17" height="19" rx="4" class="gearbox"/><text x="60" y="98.4" class="gear">1</text>
      <circle cx="42" cy="93.5" r="3" class="lamp brake"/><circle cx="78" cy="93.5" r="3" class="lamp slide"/>
    </svg>`;let n=t=>e.querySelector(t);this.needle=n(`.needle`),this.lit=n(`.lit`),this.lap=n(`.lap`),this.speed=n(`.speed`),this.gear=n(`.gear`),this.slide=n(`.slide`),this.brake=n(`.brake`)}frame(e,t,n,r,i,a){let o=l4(t),s=n||t>2?o.turns:.12;this.turns+=(s-this.turns)*(1-Math.exp(-e*14));let c=d4+f4*this.turns;this.needle.setAttribute(`transform`,`rotate(${c.toFixed(1)} 60 60)`),this.lit.setAttribute(`stroke-dasharray`,`${(this.turns*100).toFixed(1)} 200`);let l=Math.round(t*2.23694),u=`${l},${o.gear},${r},${i},${Math.round(a*200)}`;u!==this.was&&(this.was=u,this.speed.textContent=String(l),this.gear.textContent=l===0?`N`:String(o.gear),this.slide.classList.toggle(`on`,r),this.brake.classList.toggle(`on`,i),this.lap.setAttribute(`stroke-dasharray`,`${Math.max(0,Math.min(100,a*100)).toFixed(1)} 200`))}},g4=[{name:`Sunlap GT`,file:``,list:``,need:0,how:``},{name:`Comet`,file:`comet`,list:`won`,need:3,how:`win medals on 3 tracks`},{name:`Aurora`,file:`aurora`,list:`found`,need:3,how:`find 3 secret paths`,sticker:[.33,.36,.6]},{name:`Badger`,file:`rally`,list:`raced`,need:5,how:`race on 5 tracks`},{name:`Wren`,file:`dart`,list:`gold`,need:5,how:`win gold on 5 tracks`,sticker:[.34,.4,.4]},{name:`Bison`,file:`truck`,list:`raced`,need:12,how:`race on 12 tracks`}],_4=e=>wy(`garage.`+e,[]),v4=e=>g4[e].list?_4(g4[e].list).length:0,y4=e=>v4(e)>=g4[e].need,b4=()=>{let e=wy(`garage.car`,0);return g4[e]&&y4(e)?e:0};function x4(e,t){let n=_4(e);return n.includes(t)?null:(Ty(`garage.`+e,[...n,t]),g4.find(t=>t.list===e&&t.need===n.length+1)??null)}new Int32Array(new Float64Array(1).buffer);function S4(e,t){if(t===0)return console.warn(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles.`),e;if(t===2||t===1){let n=e.getIndex();if(n===null){let t=[],r=e.getAttribute(`position`);if(r!==void 0){for(let e=0;e<r.count;e++)t.push(e);e.setIndex(t),n=e.getIndex()}else return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible.`),e}let r=n.count-2,i=[];if(t===2)for(let e=1;e<=r;e++)i.push(n.getX(0)),i.push(n.getX(e)),i.push(n.getX(e+1));else for(let e=0;e<r;e++)e%2==0?(i.push(n.getX(e)),i.push(n.getX(e+1)),i.push(n.getX(e+2))):(i.push(n.getX(e+2)),i.push(n.getX(e+1)),i.push(n.getX(e)));return i.length/3!==r&&console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles.`),e.setIndex(i),e.clearGroups(),e}return console.error(`THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:`,t),e}function C4(e,t=Math.PI/3,n=1e-4){n=Math.max(n,2**-52);let r=e.index?e.toNonIndexed():e,i=r.attributes.position,a=i.count,o;if(i.isBufferAttribute===!0&&i.itemSize===3&&i.normalized===!1)o=i.array;else{o=new Float64Array(a*3);for(let e=0;e<a;e++)o[3*e+0]=i.getX(e),o[3*e+1]=i.getY(e),o[3*e+2]=i.getZ(e)}let s=Math.cos(t),c=(1+1e-10)/n,l=a/3,u=new Float64Array(l*3);for(let e=0;e<l;e++){let t=9*e,n=o[t+0],r=o[t+1],i=o[t+2],a=o[t+3],s=o[t+4],c=o[t+5],l=o[t+6],d=o[t+7],f=o[t+8],p=l-a,m=d-s,h=f-c,g=n-a,_=r-s,v=i-c,y=m*v-h*_,b=h*g-p*v,x=p*_-m*g,S=1/(Math.sqrt(y*y+b*b+x*x)||1);u[3*e+0]=y*S,u[3*e+1]=b*S,u[3*e+2]=x*S}let d=new Int32Array(a),f=new Float64Array(a*3),p=1;for(;p<a*2;)p<<=1;let m=p-1,h=new Int32Array(p),g=0;for(let e=0;e<a;e++){let t=3*e,n=Math.trunc(o[t+0]*c),r=Math.trunc(o[t+1]*c),i=Math.trunc(o[t+2]*c),a=(Math.imul(n,73856093)^Math.imul(r,19349663)^Math.imul(i,83492791))&m;for(;;){let t=h[a];if(t===0){let t=3*g;f[t+0]=n,f[t+1]=r,f[t+2]=i,h[a]=g+1,d[e]=g++;break}let o=3*(t-1);if(f[o+0]===n&&f[o+1]===r&&f[o+2]===i){d[e]=t-1;break}a=a+1&m}}let _=new Int32Array(g+1);for(let e=0;e<a;e++)_[d[e]+1]++;for(let e=0;e<g;e++)_[e+1]+=_[e];let v=new Int32Array(a),y=_.slice(0,g);for(let e=0;e<l;e++){let t=3*e;v[y[d[t+0]]++]=e,v[y[d[t+1]]++]=e,v[y[d[t+2]]++]=e}let b=new Float32Array(a*3);for(let e=0;e<l;e++){let t=3*e,n=u[t+0],r=u[t+1],i=u[t+2];for(let e=0;e<3;e++){let a=t+e,o=d[a],c=0,l=0,f=0;for(let e=_[o],t=_[o+1];e<t;e++){let t=3*v[e],a=u[t+0],o=u[t+1],d=u[t+2];n*a+r*o+i*d>s&&(c+=a,l+=o,f+=d)}let p=1/(Math.sqrt(c*c+l*l+f*f)||1);b[3*a+0]=c*p,b[3*a+1]=l*p,b[3*a+2]=f*p}}return r.setAttribute(`normal`,new Ea(b,3,!1)),r}function w4(e){let t=new Map,n=new Map,r=e.clone();return T4(e,r,function(e,r){t.set(r,e),n.set(e,r)}),r.traverse(function(e){if(!e.isSkinnedMesh)return;let r=t.get(e),i=r.skeleton.bones;e.skeleton=r.skeleton.clone(),e.bindMatrix.copy(r.bindMatrix),e.skeleton.bones=i.map(function(e){return n.get(e)}),e.bind(e.skeleton,e.bindMatrix)}),r}function T4(e,t,n){n(e,t);for(let r=0;r<e.children.length;r++)T4(e.children[r],t.children[r],n)}var E4=class extends Sd{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(e){return new o3(e)}),this.register(function(e){return new s3(e)}),this.register(function(e){return new c3(e)}),this.register(function(e){return new _3(e)}),this.register(function(e){return new v3(e)}),this.register(function(e){return new y3(e)}),this.register(function(e){return new u3(e)}),this.register(function(e){return new d3(e)}),this.register(function(e){return new f3(e)}),this.register(function(e){return new p3(e)}),this.register(function(e){return new a3(e)}),this.register(function(e){return new m3(e)}),this.register(function(e){return new l3(e)}),this.register(function(e){return new g3(e)}),this.register(function(e){return new h3(e)}),this.register(function(e){return new r3(e)}),this.register(function(e){return new b3(e,n3.EXT_MESHOPT_COMPRESSION)}),this.register(function(e){return new b3(e,n3.KHR_MESHOPT_COMPRESSION)}),this.register(function(e){return new x3(e)})}load(e,t,n,r){let i=this,a;if(this.resourcePath!==``)a=this.resourcePath;else if(this.path!==``){let t=Cf.extractUrlBase(e);a=Cf.resolveURL(t,this.path)}else a=Cf.extractUrlBase(e);this.manager.itemStart(e);let o=function(t){r?r(t):console.error(t),i.manager.itemError(e),i.manager.itemEnd(e)},s=new Td(this.manager);s.setPriority(this.priority),s.setCache(this.cache),s.setPath(this.path),s.setResponseType(`arraybuffer`),s.setRequestHeader(this.requestHeader),s.setWithCredentials(this.withCredentials),s.load(e,function(n){try{i.parse(n,a,function(n){t(n),i.manager.itemEnd(e)},o)}catch(e){o(e)}},n,o)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,t,n,r){let i,a={},o={},s=new TextDecoder;if(typeof e==`string`)i=JSON.parse(e);else if(e instanceof ArrayBuffer){if(s.decode(new Uint8Array(e,0,4))===S3){try{a[n3.KHR_BINARY_GLTF]=new T3(e)}catch(e){r&&r(e);return}i=JSON.parse(a[n3.KHR_BINARY_GLTF].content)}else i=JSON.parse(s.decode(e))}else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(Error(`THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported.`));return}let c=new S6(i,{path:t||this.resourcePath||``,crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});c.fileLoader.setRequestHeader(this.requestHeader);for(let e=0;e<this.pluginCallbacks.length;e++){let t=this.pluginCallbacks[e](c);t.name||console.error(`THREE.GLTFLoader: Invalid plugin found: missing name`),o[t.name]=t,a[t.name]=!0}if(i.extensionsUsed)for(let e=0;e<i.extensionsUsed.length;++e){let t=i.extensionsUsed[e],n=i.extensionsRequired||[];switch(t){case n3.KHR_MATERIALS_UNLIT:a[t]=new i3;break;case n3.KHR_DRACO_MESH_COMPRESSION:a[t]=new E3(i,this.dracoLoader);break;case n3.KHR_TEXTURE_TRANSFORM:a[t]=new e6;break;case n3.KHR_MESH_QUANTIZATION:a[t]=new t6;break;default:n.indexOf(t)>=0&&o[t]===void 0&&console.warn(`THREE.GLTFLoader: Unknown extension "`+t+`".`)}}c.setExtensions(a),c.setPlugins(o),c.parse(n,r)}parseAsync(e,t){let n=this;return new Promise(function(r,i){n.parse(e,t,r,i)})}};function e3(){let e={};return{get:function(t){return e[t]},add:function(t,n){e[t]=n},remove:function(t){delete e[t]},removeAll:function(){e={}}}}function t3(e,t,n){let r=e.json.materials[t];return r.extensions&&r.extensions[n]?r.extensions[n]:null}var n3={KHR_BINARY_GLTF:`KHR_binary_glTF`,KHR_DRACO_MESH_COMPRESSION:`KHR_draco_mesh_compression`,KHR_LIGHTS_PUNCTUAL:`KHR_lights_punctual`,KHR_MATERIALS_CLEARCOAT:`KHR_materials_clearcoat`,KHR_MATERIALS_DIFFUSE_ROUGHNESS:`KHR_materials_diffuse_roughness`,KHR_MATERIALS_DISPERSION:`KHR_materials_dispersion`,KHR_MATERIALS_IOR:`KHR_materials_ior`,KHR_MATERIALS_SHEEN:`KHR_materials_sheen`,KHR_MATERIALS_SPECULAR:`KHR_materials_specular`,KHR_MATERIALS_TRANSMISSION:`KHR_materials_transmission`,KHR_MATERIALS_IRIDESCENCE:`KHR_materials_iridescence`,KHR_MATERIALS_ANISOTROPY:`KHR_materials_anisotropy`,KHR_MATERIALS_UNLIT:`KHR_materials_unlit`,KHR_MATERIALS_VOLUME:`KHR_materials_volume`,KHR_TEXTURE_BASISU:`KHR_texture_basisu`,KHR_TEXTURE_TRANSFORM:`KHR_texture_transform`,KHR_MESH_QUANTIZATION:`KHR_mesh_quantization`,KHR_MATERIALS_EMISSIVE_STRENGTH:`KHR_materials_emissive_strength`,EXT_MATERIALS_BUMP:`EXT_materials_bump`,EXT_TEXTURE_WEBP:`EXT_texture_webp`,EXT_TEXTURE_AVIF:`EXT_texture_avif`,EXT_MESHOPT_COMPRESSION:`EXT_meshopt_compression`,KHR_MESHOPT_COMPRESSION:`KHR_meshopt_compression`,EXT_MESH_GPU_INSTANCING:`EXT_mesh_gpu_instancing`},r3=class{constructor(e){this.parser=e,this.name=n3.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,t=this.parser.json.nodes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n];r.extensions&&r.extensions[this.name]&&r.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,r.extensions[this.name].light)}}_loadLight(e){let t=this.parser,n=`light:`+e,r=t.cache.get(n);if(r)return r;let i=t.json,a=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],o,s=new K(0xffffff);a.color!==void 0&&s.setRGB(a.color[0],a.color[1],a.color[2],R);let c=a.range===void 0?0:a.range;switch(a.type){case`directional`:(o=new Sf(s)).target.position.set(0,0,-1),o.add(o.target);break;case`point`:o=new yf(s),o.distance=c;break;case`spot`:o=new _f(s),o.distance=c,a.spot=a.spot||{},a.spot.innerConeAngle=a.spot.innerConeAngle===void 0?0:a.spot.innerConeAngle,a.spot.outerConeAngle=a.spot.outerConeAngle===void 0?Math.PI/4:a.spot.outerConeAngle,o.angle=a.spot.outerConeAngle,o.penumbra=1-a.spot.innerConeAngle/a.spot.outerConeAngle,o.target.position.set(0,0,-1),o.add(o.target);break;default:throw Error(`THREE.GLTFLoader: Unexpected light type: `+a.type)}return o.position.set(0,0,0),g6(o,a),a.intensity!==void 0&&(o.intensity=a.intensity),o.name=t.createUniqueName(a.name||`light_`+e),r=Promise.resolve(o),t.cache.add(n,r),r}getDependency(e,t){if(e===`light`)return this._loadLight(t)}createNodeAttachment(e){let t=this,n=this.parser,r=n.json.nodes[e],i=(r.extensions&&r.extensions[this.name]||{}).light;return i===void 0?null:this._loadLight(i).then(function(e){return n._getNodeRef(t.cache,i,e)})}},i3=class{constructor(){this.name=n3.KHR_MATERIALS_UNLIT}getMaterialType(){return cs}extendParams(e,t,n){let r=[];e.color=new K(1,1,1),e.opacity=1;let i=t.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let t=i.baseColorFactor;e.color.setRGB(t[0],t[1],t[2],R),e.opacity=t[3]}i.baseColorTexture!==void 0&&r.push(n.assignTexture(e,`map`,i.baseColorTexture,pt))}return Promise.all(r)}},a3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);return n===null||n.emissiveStrength!==void 0&&(t.emissiveIntensity=n.emissiveStrength),Promise.resolve()}},o3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(n.clearcoatFactor!==void 0&&(t.clearcoat=n.clearcoatFactor),n.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatMap`,n.clearcoatTexture)),n.clearcoatRoughnessFactor!==void 0&&(t.clearcoatRoughness=n.clearcoatRoughnessFactor),n.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`clearcoatRoughnessMap`,n.clearcoatRoughnessTexture)),n.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(t,`clearcoatNormalMap`,n.clearcoatNormalTexture)),n.clearcoatNormalTexture.scale!==void 0)){let e=n.clearcoatNormalTexture.scale;t.clearcoatNormalScale=new H(e,e)}return Promise.all(r)}},s3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.diffuseRoughness=n.diffuseRoughnessFactor===void 0?0:n.diffuseRoughnessFactor,n.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`diffuseRoughnessMap`,n.diffuseRoughnessTexture)),Promise.all(r)}},c3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_DISPERSION}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);return n===null||(t.dispersion=n.dispersion===void 0?0:n.dispersion),Promise.resolve()}},l3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.iridescenceFactor!==void 0&&(t.iridescence=n.iridescenceFactor),n.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceMap`,n.iridescenceTexture)),n.iridescenceIor!==void 0&&(t.iridescenceIOR=n.iridescenceIor),n.iridescenceThicknessMinimum!==void 0&&(t.iridescenceThicknessMinimum=n.iridescenceThicknessMinimum),n.iridescenceThicknessMaximum!==void 0&&(t.iridescenceThicknessMaximum=n.iridescenceThicknessMaximum),n.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`iridescenceThicknessMap`,n.iridescenceThicknessTexture)),Promise.all(r)}},u3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_SHEEN}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];if(t.sheenColor=new K(0,0,0),t.sheenRoughness=0,t.sheen=1,n.sheenColorFactor!==void 0){let e=n.sheenColorFactor;t.sheenColor.setRGB(e[0],e[1],e[2],R)}return n.sheenRoughnessFactor!==void 0&&(t.sheenRoughness=n.sheenRoughnessFactor),n.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenColorMap`,n.sheenColorTexture,pt)),n.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(t,`sheenRoughnessMap`,n.sheenRoughnessTexture)),Promise.all(r)}},d3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.transmissionFactor!==void 0&&(t.transmission=n.transmissionFactor),n.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(t,`transmissionMap`,n.transmissionTexture)),Promise.all(r)}},f3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_VOLUME}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.thickness=n.thicknessFactor===void 0?0:n.thicknessFactor,n.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(t,`thicknessMap`,n.thicknessTexture)),t.attenuationDistance=n.attenuationDistance||1/0;let i=n.attenuationColor||[1,1,1];return t.attenuationColor=new K().setRGB(i[0],i[1],i[2],R),Promise.all(r)}},p3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_IOR}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);return n===null||(t.ior=n.ior===void 0?1.5:n.ior,t.ior===0&&(t.ior=1e3)),Promise.resolve()}},m3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_SPECULAR}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];t.specularIntensity=n.specularFactor===void 0?1:n.specularFactor,n.specularTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularIntensityMap`,n.specularTexture));let i=n.specularColorFactor||[1,1,1];return t.specularColor=new K().setRGB(i[0],i[1],i[2],R),n.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(t,`specularColorMap`,n.specularColorTexture,pt)),Promise.all(r)}},h3=class{constructor(e){this.parser=e,this.name=n3.EXT_MATERIALS_BUMP}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return t.bumpScale=n.bumpFactor===void 0?1:n.bumpFactor,n.bumpTexture!==void 0&&r.push(this.parser.assignTexture(t,`bumpMap`,n.bumpTexture)),Promise.all(r)}},g3=class{constructor(e){this.parser=e,this.name=n3.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return t3(this.parser,e,this.name)===null?null:yu}extendMaterialParams(e,t){let n=t3(this.parser,e,this.name);if(n===null)return Promise.resolve();let r=[];return n.anisotropyStrength!==void 0&&(t.anisotropy=n.anisotropyStrength),n.anisotropyRotation!==void 0&&(t.anisotropyRotation=n.anisotropyRotation),n.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(t,`anisotropyMap`,n.anisotropyTexture)),Promise.all(r)}},_3=class{constructor(e){this.parser=e,this.name=n3.KHR_TEXTURE_BASISU}loadTexture(e){let t=this.parser,n=t.json,r=n.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],a=t.options.ktx2Loader;if(!a){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures`);return null}return t.loadTextureImage(e,i.source,a)}},v3=class{constructor(e){this.parser=e,this.name=n3.EXT_TEXTURE_WEBP}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},y3=class{constructor(e){this.parser=e,this.name=n3.EXT_TEXTURE_AVIF}loadTexture(e){let t=this.name,n=this.parser,r=n.json,i=r.textures[e];if(!i.extensions||!i.extensions[t])return null;let a=i.extensions[t],o=r.images[a.source],s=n.textureLoader;if(o.uri){let e=n.options.manager.getHandler(o.uri);e!==null&&(s=e)}return n.loadTextureImage(e,a.source,s)}},b3=class{constructor(e,t){this.name=t,this.parser=e}loadBufferView(e){let t=this.parser.json,n=t.bufferViews[e];if(n.extensions&&n.extensions[this.name]){let e=n.extensions[this.name],r=this.parser.getDependency(`buffer`,e.buffer),i=this.parser.options.meshoptDecoder;if(!i||!i.supported){if(t.extensionsRequired&&t.extensionsRequired.indexOf(this.name)>=0)throw Error(`THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files`);return null}return r.then(function(t){let n=e.byteOffset||0,r=e.byteLength||0,a=e.count,o=e.byteStride,s=new Uint8Array(t,n,r);return i.decodeGltfBufferAsync?i.decodeGltfBufferAsync(a,o,s,e.mode,e.filter).then(function(e){return e.buffer}):i.ready.then(function(){let t=new ArrayBuffer(a*o);return i.decodeGltfBuffer(new Uint8Array(t),a,o,s,e.mode,e.filter),t})})}return null}},x3=class{constructor(e){this.name=n3.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let t=this.parser.json,n=t.nodes[e];if(!n.extensions||!n.extensions[this.name]||n.mesh===void 0)return null;let r=t.meshes[n.mesh];for(let e of r.primitives)if(e.mode!==a6.TRIANGLES&&e.mode!==a6.TRIANGLE_STRIP&&e.mode!==a6.TRIANGLE_FAN&&e.mode!==void 0)return null;let i=n.extensions[this.name].attributes,a=[],o={};for(let e in i)a.push(this.parser.getDependency(`accessor`,i[e]).then(t=>(o[e]=t,o[e])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(e=>{let t=e.pop(),n=t.isGroup?t.children:[t],r=e[0].count,i=[];for(let e of n){let t=new G,n=new U,a=new pn,s=new U(1,1,1),c=new wc(e.geometry,e.material,r);for(let e=0;e<r;e++)o.TRANSLATION&&n.fromBufferAttribute(o.TRANSLATION,e),o.ROTATION&&a.fromBufferAttribute(o.ROTATION,e),o.SCALE&&s.fromBufferAttribute(o.SCALE,e),c.setMatrixAt(e,t.compose(n,a,s));let l=null;for(let e in o)if(e===`_COLOR_0`){let t=o[e];c.instanceColor=new gc(t.array,t.itemSize,t.normalized)}else if(e!==`TRANSLATION`&&e!==`ROTATION`&&e!==`SCALE`){if(l===null){let e=c.geometry;l=new go,l.name=e.name;for(let t in e.attributes)l.setAttribute(t,e.attributes[t]);for(let t in e.morphAttributes)l.morphAttributes[t]=e.morphAttributes[t];e.index!==null&&l.setIndex(e.index),l.morphTargetsRelative=e.morphTargetsRelative;for(let t of e.groups)l.addGroup(t.start,t.count,t.materialIndex);e.boundingBox!==null&&(l.boundingBox=e.boundingBox.clone()),e.boundingSphere!==null&&(l.boundingSphere=e.boundingSphere.clone()),l.drawRange.start=e.drawRange.start,l.drawRange.count=e.drawRange.count,l.userData=Object.assign({},e.userData),c.geometry=l}let t=o[e];l.setAttribute(e,new gc(t.array,t.itemSize,t.normalized))}li.prototype.copy.call(c,e),this.parser.assignFinalMaterial(c),i.push(c)}return t.isGroup?(t.clear(),t.add(...i),t):i[0]}))}},S3=`glTF`,C3=12,w3={JSON:0x4e4f534a,BIN:5130562},T3=class{constructor(e){this.name=n3.KHR_BINARY_GLTF,this.content=null,this.body=null;let t=new DataView(e,0,C3),n=new TextDecoder;if(this.header={magic:n.decode(new Uint8Array(e.slice(0,4))),version:t.getUint32(4,!0),length:t.getUint32(8,!0)},this.header.magic!==S3)throw Error(`THREE.GLTFLoader: Unsupported glTF-Binary header.`);if(this.header.version<2)throw Error(`THREE.GLTFLoader: Legacy binary file detected.`);let r=this.header.length-C3,i=new DataView(e,C3),a=0;for(;a<r;){let t=i.getUint32(a,!0);a+=4;let r=i.getUint32(a,!0);if(a+=4,r===w3.JSON){let r=new Uint8Array(e,C3+a,t);this.content=n.decode(r)}else if(r===w3.BIN){let n=C3+a;this.body=e.slice(n,n+t)}a+=t}if(this.content===null)throw Error(`THREE.GLTFLoader: JSON content not found.`)}},E3=class{constructor(e,t){if(!t)throw Error(`THREE.GLTFLoader: No DRACOLoader instance provided.`);this.name=n3.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=t,this.dracoLoader.preload()}decodePrimitive(e,t){let n=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,a=e.extensions[this.name].attributes,o={},s={},c={};for(let e in a){let t=u6[e]||e.toLowerCase();o[t]=a[e]}for(let t in e.attributes){let r=u6[t]||t.toLowerCase();if(a[t]!==void 0){let i=n.accessors[e.attributes[t]];c[r]=o6[i.componentType].name,s[r]=i.normalized===!0}}return t.getDependency(`bufferView`,i).then(function(e){return new Promise(function(t,n){r.decodeDracoFile(e,function(e){for(let t in e.attributes){let n=e.attributes[t],r=s[t];r!==void 0&&(n.normalized=r)}t(e)},o,c,R,n)})})}},e6=class{constructor(){this.name=n3.KHR_TEXTURE_TRANSFORM}extendTexture(e,t){if((t.texCoord===void 0||t.texCoord===e.channel)&&t.offset===void 0&&t.rotation===void 0&&t.scale===void 0)return e;if(e=e.clone(),t.texCoord!==void 0&&(e.channel=t.texCoord),t.offset!==void 0&&e.offset.fromArray(t.offset),t.rotation!==void 0&&(e.rotation=t.rotation),t.scale!==void 0&&e.repeat.fromArray(t.scale),t.rotation!==void 0){let t=Math.cos(e.rotation),n=Math.sin(e.rotation);e.matrix.set(e.repeat.x*t,e.repeat.y*n,e.offset.x,-e.repeat.x*n,e.repeat.y*t,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},t6=class{constructor(){this.name=n3.KHR_MESH_QUANTIZATION}},n6=class extends Eu{constructor(e,t,n,r){super(e,t,n,r)}copySampleValue_(e){let t=this.resultBuffer,n=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let e=0;e!==r;e++)t[e]=n[i+e];return t}interpolate_(e,t,n,r){let i=this.resultBuffer,a=this.sampleValues,o=this.valueSize,s=o*2,c=o*3,l=r-t,u=(n-t)/l,d=u*u,f=d*u,p=e*c,m=p-c,h=-2*f+3*d,g=f-d,_=1-h,v=g-d+u;for(let e=0;e!==o;e++){let t=a[m+e+o],n=a[m+e+s]*l,r=a[p+e+o],c=a[p+e]*l;i[e]=_*t+v*n+h*r+g*c}return i}},r6=new pn,i6=class extends n6{interpolate_(e,t,n,r){let i=super.interpolate_(e,t,n,r);return r6.fromArray(i).normalize().toArray(i),i}},a6={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},o6={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},s6={9728:i,9729:s,9984:a,9985:c,9986:o,9987:l},c6={33071:ip,33648:ap,10497:uu},l6={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},u6={POSITION:`position`,NORMAL:`normal`,TANGENT:`tangent`,TEXCOORD_0:`uv`,TEXCOORD_1:`uv1`,TEXCOORD_2:`uv2`,TEXCOORD_3:`uv3`,COLOR_0:`color`,WEIGHTS_0:`skinWeight`,JOINTS_0:`skinIndex`},d6={scale:`scale`,translation:`position`,rotation:`quaternion`,weights:`morphTargetInfluences`},f6={CUBICSPLINE:void 0,LINEAR:st,STEP:ot},p6={OPAQUE:`OPAQUE`,MASK:`MASK`,BLEND:`BLEND`};function m6(e){return e.DefaultMaterial===void 0&&(e.DefaultMaterial=new vu({color:0xffffff,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:0})),e.DefaultMaterial}function h6(e,t,n){for(let r in n.extensions)e[r]===void 0&&(t.userData.gltfExtensions=t.userData.gltfExtensions||{},t.userData.gltfExtensions[r]=n.extensions[r])}function g6(e,t){t.extras!==void 0&&(typeof t.extras==`object`?Object.assign(e.userData,t.extras):console.warn(`THREE.GLTFLoader: Ignoring primitive type .extras, `+t.extras))}function _6(e,t){if(e.updateMorphTargets(),t.weights!==void 0)for(let n=0,r=t.weights.length;n<r;n++)e.morphTargetInfluences[n]=t.weights[n];if(t.extras&&Array.isArray(t.extras.targetNames)){let n=t.extras.targetNames;if(e.morphTargetInfluences.length===n.length){e.morphTargetDictionary={};for(let t=0,r=n.length;t<r;t++)e.morphTargetDictionary[n[t]]=t}else console.warn(`THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.`)}}function v6(e){let t,n=e.extensions&&e.extensions[n3.KHR_DRACO_MESH_COMPRESSION];if(t=n?`draco:`+n.bufferView+`:`+n.indices+`:`+y6(n.attributes):e.indices+`:`+y6(e.attributes)+`:`+e.mode,e.targets!==void 0)for(let n=0,r=e.targets.length;n<r;n++)t+=`:`+y6(e.targets[n]);return t}function y6(e){let t=``,n=Object.keys(e).sort();for(let r=0,i=n.length;r<i;r++)t+=n[r]+`:`+e[n[r]]+`;`;return t}function b6(e){switch(e){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw Error(`THREE.GLTFLoader: Unsupported normalized accessor component type.`)}}var x6=new G,S6=class{constructor(e={},t={}){this.json=e,this.extensions={},this.plugins={},this.options=t,this.cache=new e3,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed=new Map;let n=!1,r=-1,i=!1,a=-1;if(typeof navigator<`u`&&navigator.userAgent!==void 0){let e=navigator.userAgent;n=/^((?!chrome|android).)*safari/i.test(e)===!0;let t=e.match(/Version\/(\d+)/);r=n&&t?parseInt(t[1],10):-1,i=e.indexOf(`Firefox`)>-1,a=i?e.match(/Firefox\/([0-9]+)\./)[1]:-1}this.textureLoader=typeof createImageBitmap>`u`||n&&r<17||i&&a<98?new tf(this.options.manager):new Tf(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Td(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType(`arraybuffer`),(this.options.withCredentials||this.options.crossOrigin===`use-credentials`)&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,t){let n=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(e){return e._markDefs&&e._markDefs()}),Promise.all(this._invokeAll(function(e){return e.beforeRoot&&e.beforeRoot()})).then(function(){return Promise.all([n.getDependencies(`scene`),n.getDependencies(`animation`),n.getDependencies(`camera`)])}).then(function(t){let a={scene:t[0][r.scene||0],scenes:t[0],animations:t[1],cameras:t[2],asset:r.asset,parser:n,userData:{}};return h6(i,a,r),g6(a,r),Promise.all(n._invokeAll(function(e){return e.afterRoot&&e.afterRoot(a)})).then(function(){for(let e of a.scenes)e.updateMatrixWorld();e(a)})}).catch(t)}_markDefs(){let e=this.json.nodes||[],t=this.json.skins||[],n=this.json.meshes||[];for(let n=0,r=t.length;n<r;n++){let r=t[n].joints;for(let t=0,n=r.length;t<n;t++)e[r[t]].isBone=!0}for(let t=0,r=e.length;t<r;t++){let r=e[t];r.mesh!==void 0&&(this._addNodeRef(this.meshCache,r.mesh),r.skin!==void 0&&(n[r.mesh].isSkinnedMesh=!0)),r.camera!==void 0&&this._addNodeRef(this.cameraCache,r.camera)}}_addNodeRef(e,t){t!==void 0&&(e.refs[t]===void 0&&(e.refs[t]=e.uses[t]=0),e.refs[t]++)}_getNodeRef(e,t,n){if(e.refs[t]<=1)return n;let r=n.clone(),i=(e,t)=>{let n=this.associations.get(e);n!=null&&this.associations.set(t,n);for(let[n,r]of e.children.entries())i(r,t.children[n])};return i(n,r),r.name+=`_instance_`+e.uses[t]++,r}_invokeOne(e){let t=Object.values(this.plugins);t.push(this);for(let n=0;n<t.length;n++){let r=e(t[n]);if(r)return r}return null}_invokeAll(e){let t=Object.values(this.plugins);t.unshift(this);let n=[];for(let r=0;r<t.length;r++){let i=e(t[r]);i&&n.push(i)}return n}getDependency(e,t){let n=e+`:`+t,r=this.cache.get(n);if(!r){switch(e){case`scene`:r=this.loadScene(t);break;case`node`:r=this._invokeOne(function(e){return e.loadNode&&e.loadNode(t)});break;case`mesh`:r=this._invokeOne(function(e){return e.loadMesh&&e.loadMesh(t)});break;case`accessor`:r=this.loadAccessor(t);break;case`bufferView`:r=this._invokeOne(function(e){return e.loadBufferView&&e.loadBufferView(t)});break;case`buffer`:r=this.loadBuffer(t);break;case`material`:r=this._invokeOne(function(e){return e.loadMaterial&&e.loadMaterial(t)});break;case`texture`:r=this._invokeOne(function(e){return e.loadTexture&&e.loadTexture(t)});break;case`skin`:r=this.loadSkin(t);break;case`animation`:r=this._invokeOne(function(e){return e.loadAnimation&&e.loadAnimation(t)});break;case`camera`:r=this.loadCamera(t);break;default:if(!(r=this._invokeOne(function(n){return n!=this&&n.getDependency&&n.getDependency(e,t)})))throw Error(`Unknown type: `+e)}this.cache.add(n,r)}return r}getDependencies(e){let t=this.cache.get(e);if(!t){let n=this,r=this.json[e+(e===`mesh`?`es`:`s`)]||[];t=Promise.all(r.map(function(t,r){return n.getDependency(e,r)})),this.cache.add(e,t)}return t}loadBuffer(e){let t=this.json.buffers[e],n=this.fileLoader;if(t.type&&t.type!==`arraybuffer`)throw Error(`THREE.GLTFLoader: `+t.type+` buffer type is not supported.`);if(t.uri===void 0&&e===0)return Promise.resolve(this.extensions[n3.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(e,i){n.load(Cf.resolveURL(t.uri,r.path),e,void 0,function(){i(Error(`THREE.GLTFLoader: Failed to load buffer "`+t.uri+`".`))})})}loadBufferView(e){let t=this.json.bufferViews[e];return this.getDependency(`buffer`,t.buffer).then(function(e){let n=t.byteLength||0,r=t.byteOffset||0;return e.slice(r,r+n)})}loadAccessor(e){let t=this,n=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let e=l6[r.type],t=o6[r.componentType],n=r.normalized===!0,i=new t(r.count*e);return Promise.resolve(new Ea(i,e,n))}let i=[];return r.bufferView===void 0?i.push(null):i.push(this.getDependency(`bufferView`,r.bufferView)),r.sparse!==void 0&&(i.push(this.getDependency(`bufferView`,r.sparse.indices.bufferView)),i.push(this.getDependency(`bufferView`,r.sparse.values.bufferView))),Promise.all(i).then(function(e){let i=e[0],a=l6[r.type],o=o6[r.componentType],s=o.BYTES_PER_ELEMENT,c=s*a,l=r.byteOffset||0,u=r.bufferView===void 0?void 0:n.bufferViews[r.bufferView].byteStride,d=r.normalized===!0,f,p;if(u&&u!==c){let e=Math.floor(l/u),n=`InterleavedBuffer:`+r.bufferView+`:`+r.componentType+`:`+e+`:`+r.count,c=t.cache.get(n);c||(f=new o(i,e*u,r.count*u/s),c=new _o(f,u/s),t.cache.add(n,c)),p=new bo(c,a,l%u/s,d)}else f=i===null?new o(r.count*a):new o(i,l,r.count*a),p=new Ea(f,a,d);if(r.sparse!==void 0){let t=l6.SCALAR,n=o6[r.sparse.indices.componentType],s=r.sparse.indices.byteOffset||0,c=r.sparse.values.byteOffset||0,l=new n(e[1],s,r.sparse.count*t),u=new o(e[2],c,r.sparse.count*a);i!==null&&(p=new Ea(p.array.slice(),p.itemSize,p.normalized)),p.normalized=!1;for(let e=0,t=l.length;e<t;e++){let t=l[e];if(p.setX(t,u[e*a]),a>=2&&p.setY(t,u[e*a+1]),a>=3&&p.setZ(t,u[e*a+2]),a>=4&&p.setW(t,u[e*a+3]),a>=5)throw Error(`THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.`)}p.normalized=d}return p})}loadTexture(e){let t=this.json,n=this.options,r=t.textures[e].source,i=t.images[r],a=this.textureLoader;if(i.uri){let e=n.manager.getHandler(i.uri);e!==null&&(a=e)}return this.loadTextureImage(e,r,a)}loadTextureImage(e,t,n){let r=this,i=this.json,a=i.textures[e],o=i.images[t],s=(o.uri||o.bufferView)+`:`+a.sampler;if(this.textureCache[s])return this.textureCache[s];let c=this.loadImageSource(t,n).then(function(t){t.flipY=!1,t.name=a.name||o.name||``,t.name===``&&typeof o.uri==`string`&&o.uri.startsWith(`data:image/`)===!1&&(t.name=o.uri);let n=(i.samplers||{})[a.sampler]||{};return t.magFilter=s6[n.magFilter]||1006,t.minFilter=s6[n.minFilter]||1008,t.wrapS=c6[n.wrapS]||1e3,t.wrapT=c6[n.wrapT]||1e3,t.generateMipmaps=!t.isCompressedTexture&&t.minFilter!==1003&&t.minFilter!==1006,r.associations.set(t,{textures:e}),t}).catch(function(){return null});return this.textureCache[s]=c,c}loadImageSource(e,t){let n=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(e=>e.clone());let a=r.images[e],o=self.URL||self.webkitURL,s=a.uri||``,c=!1,l;if(t.isKTX2Loader===!0&&a.bufferView!==void 0)l=n.getDependency(`bufferView`,a.bufferView).then(function(e){return new Promise(function(n,r){t.parse(e,n,r)})});else{if(a.bufferView!==void 0)s=n.getDependency(`bufferView`,a.bufferView).then(function(e){c=!0;let t=new Blob([e],{type:a.mimeType});return s=o.createObjectURL(t)});else if(a.uri===void 0)throw Error(`THREE.GLTFLoader: Image `+e+` is missing URI and bufferView`);l=Promise.resolve(s).then(function(e){return new Promise(function(n,r){let a=n;t.isImageBitmapLoader===!0&&(a=function(e){let t=new nr(e);t.needsUpdate=!0,n(t)}),t.load(Cf.resolveURL(e,i.path),a,void 0,r)})})}let u=l.then(function(e){var t;return c===!0&&o.revokeObjectURL(s),g6(e,a),e.userData.mimeType=a.mimeType||((t=a.uri).search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?`image/jpeg`:t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?`image/webp`:t.search(/\.ktx2($|\?)/i)>0||t.search(/^data\:image\/ktx2/)===0?`image/ktx2`:`image/png`),e}).catch(function(e){throw console.error(`THREE.GLTFLoader: Couldn't load texture`,s),e});return this.sourceCache[e]=u,u}assignTexture(e,t,n,r){let i=this;return this.getDependency(`texture`,n.index).then(function(a){if(!a)return null;if(n.texCoord!==void 0&&n.texCoord>0&&(a=a.clone(),a.channel=n.texCoord),i.extensions[n3.KHR_TEXTURE_TRANSFORM]){let e=n.extensions===void 0?void 0:n.extensions[n3.KHR_TEXTURE_TRANSFORM];if(e){let t=i.associations.get(a);a=i.extensions[n3.KHR_TEXTURE_TRANSFORM].extendTexture(a,e),i.associations.set(a,t)}}return r!==void 0&&(a.colorSpace=r),e[t]=a,a})}assignFinalMaterial(e){let t=e.geometry,n=e.material,r=t.attributes.tangent===void 0,i=t.attributes.color!==void 0,a=t.attributes.normal===void 0;if(e.isPoints){let e=`PointsMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new vl,Eo.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,t.sizeAttenuation=!1,this.cache.add(e,t)),n=t}else if(e.isLine){let e=`LineBasicMaterial:`+n.uuid,t=this.cache.get(e);t||(t=new il,Eo.prototype.copy.call(t,n),t.color.copy(n.color),t.map=n.map,this.cache.add(e,t)),n=t}if(r||i||a){let e=`ClonedMaterial:`+n.uuid+`:`;r&&(e+=`derivative-tangents:`),i&&(e+=`vertex-colors:`),a&&(e+=`flat-shading:`);let t=this.cache.get(e);t||(t=n.clone(),i&&(t.vertexColors=!0),a&&(t.flatShading=!0),r&&(t.normalScale&&(t.normalScale.y*=-1),t.clearcoatNormalScale&&(t.clearcoatNormalScale.y*=-1)),this.cache.add(e,t),this.associations.set(t,this.associations.get(n))),n=t}e.material=n}getMaterialType(){return vu}loadMaterial(e){let t=this,n=this.json,r=this.extensions,i=n.materials[e],a,o={},s=i.extensions||{},c=[];if(s[n3.KHR_MATERIALS_UNLIT]){let e=r[n3.KHR_MATERIALS_UNLIT];a=e.getMaterialType(),c.push(e.extendParams(o,i,t))}else{let n=i.pbrMetallicRoughness||{};if(o.color=new K(1,1,1),o.opacity=1,Array.isArray(n.baseColorFactor)){let e=n.baseColorFactor;o.color.setRGB(e[0],e[1],e[2],R),o.opacity=e[3]}n.baseColorTexture!==void 0&&c.push(t.assignTexture(o,`map`,n.baseColorTexture,pt)),o.metalness=n.metallicFactor===void 0?1:n.metallicFactor,o.roughness=n.roughnessFactor===void 0?1:n.roughnessFactor,n.metallicRoughnessTexture!==void 0&&(c.push(t.assignTexture(o,`metalnessMap`,n.metallicRoughnessTexture)),c.push(t.assignTexture(o,`roughnessMap`,n.metallicRoughnessTexture))),a=this._invokeOne(function(t){return t.getMaterialType&&t.getMaterialType(e)}),c.push(Promise.all(this._invokeAll(function(t){return t.extendMaterialParams&&t.extendMaterialParams(e,o)})))}i.doubleSided===!0&&(o.side=2);let l=i.alphaMode||p6.OPAQUE;if(l===p6.BLEND?(o.transparent=!0,o.depthWrite=!1):(o.transparent=!1,l===p6.MASK&&(o.alphaTest=i.alphaCutoff===void 0?.5:i.alphaCutoff)),i.normalTexture!==void 0&&a!==cs&&(c.push(t.assignTexture(o,`normalMap`,i.normalTexture)),o.normalScale=new H(1,1),i.normalTexture.scale!==void 0)){let e=i.normalTexture.scale;o.normalScale.set(e,e)}if(i.occlusionTexture!==void 0&&a!==cs&&(c.push(t.assignTexture(o,`aoMap`,i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(o.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&a!==cs){let e=i.emissiveFactor;o.emissive=new K().setRGB(e[0],e[1],e[2],R)}return i.emissiveTexture!==void 0&&a!==cs&&c.push(t.assignTexture(o,`emissiveMap`,i.emissiveTexture,pt)),Promise.all(c).then(function(){let n=new a(o);return i.name&&(n.name=i.name),g6(n,i),t.associations.set(n,{materials:e}),i.extensions&&h6(r,n,i),n})}createUniqueName(e){let t=fp.sanitizeNodeName(e||``);if(this.nodeNamesUsed.has(t)){let e=this.nodeNamesUsed.get(t)+1;return this.nodeNamesUsed.set(t,e),t+`_`+e}return this.nodeNamesUsed.set(t,0),t}loadGeometries(e){let t=this,n=this.extensions,r=this.primitiveCache;function i(e){return n[n3.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(e,t).then(function(n){return C6(n,e,t)})}let a=[];for(let n=0,o=e.length;n<o;n++){let o=e[n],s=v6(o),c=r[s];if(c)a.push(c.promise);else{let e;e=o.extensions&&o.extensions[n3.KHR_DRACO_MESH_COMPRESSION]?i(o):C6(new go,o,t),o.mode===a6.TRIANGLE_STRIP?e=e.then(e=>S4(e,1)):o.mode===a6.TRIANGLE_FAN&&(e=e.then(e=>S4(e,2))),r[s]={primitive:o,promise:e},a.push(e)}}return Promise.all(a)}loadMesh(e){let t=this,n=this.json,r=this.extensions,i=n.meshes[e],a=i.primitives,o=[];for(let e=0,t=a.length;e<t;e++){let t=a[e].material===void 0?m6(this.cache):this.getDependency(`material`,a[e].material);o.push(t)}return o.push(t.loadGeometries(a)),Promise.all(o).then(async function(n){let o=n.slice(0,n.length-1),s=n[n.length-1],c=[];for(let n=0,l=s.length;n<l;n++){let l=s[n],u=a[n],d,f=o[n];if(u.mode===a6.TRIANGLES||u.mode===a6.TRIANGLE_STRIP||u.mode===a6.TRIANGLE_FAN||u.mode===void 0){let e=i.isSkinnedMesh===!0,t=l.hasAttribute(`skinIndex`)&&l.hasAttribute(`skinWeight`);e&&t===!1&&console.warn(`THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled.`),d=e&&t?new uc(l,f):new Es(l,f),d.isSkinnedMesh===!0&&d.normalizeSkinWeights()}else if(u.mode===a6.LINES)d=new gl(l,f);else if(u.mode===a6.LINE_STRIP)d=new fl(l,f);else if(u.mode===a6.LINE_LOOP)d=new _l(l,f);else if(u.mode===a6.POINTS)d=new Cl(l,f);else throw Error(`THREE.GLTFLoader: Primitive mode unsupported: `+u.mode);Object.keys(d.geometry.morphAttributes).length>0&&_6(d,i),d.name=t.createUniqueName(i.name||`mesh_`+e),g6(d,i),u.extensions&&h6(r,d,u),t.assignFinalMaterial(d),c.push(d)}for(let n=0,r=c.length;n<r;n++)t.associations.set(c[n],{meshes:e,primitives:n});if(c.length===1)return i.extensions&&h6(r,c[0],i),c[0];let l=new ui;i.extensions&&h6(r,l,i),t.associations.set(l,{meshes:e});for(let e=0,t=c.length;e<t;e++)l.add(c[e]);return l})}loadCamera(e){let t,n=this.json.cameras[e],r=n[n.type];if(!r)console.warn(`THREE.GLTFLoader: Missing camera parameters.`);else return n.type===`perspective`?t=new hf(fn.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):n.type===`orthographic`&&(t=new bf(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),n.name&&(t.name=this.createUniqueName(n.name)),g6(t,n),Promise.resolve(t)}loadSkin(e){let t=this.json.skins[e],n=[];for(let e=0,r=t.joints.length;e<r;e++)n.push(this._loadNodeShallow(t.joints[e]));return t.inverseBindMatrices===void 0?n.push(null):n.push(this.getDependency(`accessor`,t.inverseBindMatrices)),Promise.all(n).then(function(e){let n=e.pop(),r=[],i=[];for(let a=0,o=e.length;a<o;a++){let o=e[a];if(o){r.push(o);let e=new G;n!==null&&e.fromArray(n.array,a*16),i.push(e)}else console.warn(`THREE.GLTFLoader: Joint "%s" could not be found.`,t.joints[a])}return new hc(r,i)})}loadAnimation(e){let t=this.json,n=this,r=t.animations[e],i=r.name?r.name:`animation_`+e,a=[],o=[],s=[],c=[],l=[];for(let e=0,t=r.channels.length;e<t;e++){let t=r.channels[e],n=r.samplers[t.sampler],i=t.target,u=i.node,d=r.parameters===void 0?n.input:r.parameters[n.input],f=r.parameters===void 0?n.output:r.parameters[n.output];i.node!==void 0&&(a.push(this.getDependency(`node`,u)),o.push(this.getDependency(`accessor`,d)),s.push(this.getDependency(`accessor`,f)),c.push(n),l.push(i))}return Promise.all([Promise.all(a),Promise.all(o),Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(e){let t=e[0],a=e[1],o=e[2],s=e[3],c=e[4],l=[];for(let e=0,r=t.length;e<r;e++){let r=t[e],i=a[e],u=o[e],d=s[e],f=c[e];if(r===void 0)continue;r.updateMatrix&&r.updateMatrix();let p=n._createAnimationTracks(r,i,u,d,f);if(p)for(let e=0;e<p.length;e++)l.push(p[e])}let u=new _d(i,void 0,l);return g6(u,r),u})}createNodeMesh(e){let t=this.json,n=this,r=t.nodes[e];return r.mesh===void 0?null:n.getDependency(`mesh`,r.mesh).then(function(e){let t=n._getNodeRef(n.meshCache,r.mesh,e);return r.weights!==void 0&&t.traverse(function(e){if(e.isMesh)for(let t=0,n=r.weights.length;t<n;t++)e.morphTargetInfluences[t]=r.weights[t]}),t})}loadNode(e){let t=this.json,n=this,r=t.nodes[e],i=n._loadNodeShallow(e),a=[],o=r.children||[];for(let e=0,t=o.length;e<t;e++)a.push(n.getDependency(`node`,o[e]));let s=r.skin===void 0?Promise.resolve(null):n.getDependency(`skin`,r.skin);return Promise.all([i,Promise.all(a),s]).then(function(e){let t=e[0],n=e[1],r=e[2];r!==null&&t.traverse(function(e){e.isSkinnedMesh&&e.bind(r,x6)});for(let e=0,r=n.length;e<r;e++)t.add(n[e]);if(t.userData.pivot!==void 0&&n.length>0){let e=t.userData.pivot,r=n[0];t.pivot=new U().fromArray(e),t.position.x-=e[0],t.position.y-=e[1],t.position.z-=e[2],r.position.set(0,0,0),delete t.userData.pivot}return t})}_loadNodeShallow(e){let t=this.json,n=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=t.nodes[e],a=i.name?r.createUniqueName(i.name):``,o=[],s=r._invokeOne(function(t){return t.createNodeMesh&&t.createNodeMesh(e)});return s&&o.push(s),i.camera!==void 0&&o.push(r.getDependency(`camera`,i.camera).then(function(e){return r._getNodeRef(r.cameraCache,i.camera,e)})),r._invokeAll(function(t){return t.createNodeAttachment&&t.createNodeAttachment(e)}).forEach(function(e){o.push(e)}),this.nodeCache[e]=Promise.all(o).then(function(t){let o;if((o=i.isBone===!0?new dc:t.length>1?new ui:t.length===1?t[0]:new li)!==t[0])for(let e=0,n=t.length;e<n;e++)o.add(t[e]);if(i.name&&(o.userData.name=i.name,o.name=a),g6(o,i),i.extensions&&h6(n,o,i),i.matrix!==void 0){let e=new G;e.fromArray(i.matrix),o.applyMatrix4(e)}else i.translation!==void 0&&o.position.fromArray(i.translation),i.rotation!==void 0&&o.quaternion.fromArray(i.rotation),i.scale!==void 0&&o.scale.fromArray(i.scale);if(!r.associations.has(o))r.associations.set(o,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let e=r.associations.get(o);r.associations.set(o,{...e})}return r.associations.get(o).nodes=e,o}),this.nodeCache[e]}loadScene(e){let t=this.extensions,n=this.json.scenes[e],r=this,i=new ui;n.name&&(i.name=r.createUniqueName(n.name)),g6(i,n),n.extensions&&h6(t,i,n);let a=n.nodes||[],o=[];for(let e=0,t=a.length;e<t;e++)o.push(r.getDependency(`node`,a[e]));return Promise.all(o).then(function(e){for(let t=0,n=e.length;t<n;t++){let n=e[t];n.parent===null?i.add(n):i.add(w4(n))}return r.associations=(e=>{let t=new Map;for(let[e,n]of r.associations)(e instanceof Eo||e instanceof nr)&&t.set(e,n);return e.traverse(e=>{let n=r.associations.get(e);n!=null&&t.set(e,n)}),t})(i),i})}_createAnimationTracks(e,t,n,r,i){let a=[],o=e.name?e.name:e.uuid,s=[],c;function l(e){e.morphTargetInfluences&&s.push(e.name?e.name:e.uuid)}switch(d6[i.path]===d6.weights?(l(e),e.isGroup&&e.children.forEach(l)):s.push(o),d6[i.path]){case d6.weights:c=fd;break;case d6.rotation:c=md;break;case d6.translation:case d6.scale:c=gd;break;default:c=n.itemSize===1?fd:gd}let u=r.interpolation===void 0?st:f6[r.interpolation],d=this._getArrayFromAccessor(n);for(let e=0,n=s.length;e<n;e++){let n=new c(s[e]+`.`+d6[i.path],t.array,d,u);r.interpolation===`CUBICSPLINE`&&this._createCubicSplineTrackInterpolant(n),a.push(n)}return a}_getArrayFromAccessor(e){let t=e.array;if(e.normalized){let e=b6(t.constructor),n=new Float32Array(t.length);for(let r=0,i=t.length;r<i;r++)n[r]=t[r]*e;t=n}return t}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(e){return new(this instanceof md?i6:n6)(this.times,this.values,this.getValueSize()/3,e)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function C6(e,t,n){let r=t.attributes,i=[];function a(t,r){return n.getDependency(`accessor`,t).then(function(t){e.setAttribute(r,t)})}for(let t in r){let n=u6[t]||t.toLowerCase();n in e.attributes||i.push(a(r[t],n))}if(t.indices!==void 0&&!e.index){let r=n.getDependency(`accessor`,t.indices).then(function(t){e.setIndex(t)});i.push(r)}return yn.workingColorSpace!==`srgb-linear`&&`COLOR_0`in r&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${yn.workingColorSpace}" not supported.`),g6(e,t),function(e,t,n){let r=t.attributes,i=new sa;if(r.POSITION!==void 0){let e=n.json.accessors[r.POSITION],t=e.min,a=e.max;if(t!==void 0&&a!==void 0){if(i.set(new U(t[0],t[1],t[2]),new U(a[0],a[1],a[2])),e.normalized){let t=b6(o6[e.componentType]);i.min.multiplyScalar(t),i.max.multiplyScalar(t)}}else{console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`);return}}else return;let a=t.targets;if(a!==void 0){let e=new U,t=new U;for(let r=0,i=a.length;r<i;r++){let i=a[r];if(i.POSITION!==void 0){let r=n.json.accessors[i.POSITION],a=r.min,o=r.max;if(a!==void 0&&o!==void 0){if(t.setX(Math.max(Math.abs(a[0]),Math.abs(o[0]))),t.setY(Math.max(Math.abs(a[1]),Math.abs(o[1]))),t.setZ(Math.max(Math.abs(a[2]),Math.abs(o[2]))),r.normalized){let e=b6(o6[r.componentType]);t.multiplyScalar(e)}e.max(t)}else console.warn(`THREE.GLTFLoader: Missing min/max properties for accessor POSITION.`)}}i.expandByVector(e)}e.boundingBox=i;let o=new ao;i.getCenter(o.center),o.radius=i.min.distanceTo(i.max)/2,e.boundingSphere=o}(e,t,n),Promise.all(i).then(function(){return t.targets===void 0?e:function(e,t,n){let r=!1,i=!1,a=!1;for(let e=0,n=t.length;e<n;e++){let n=t[e];if(n.POSITION!==void 0&&(r=!0),n.NORMAL!==void 0&&(i=!0),n.COLOR_0!==void 0&&(a=!0),r&&i&&a)break}if(!r&&!i&&!a)return Promise.resolve(e);let o=[],s=[],c=[];for(let l=0,u=t.length;l<u;l++){let u=t[l];if(r){let t=u.POSITION===void 0?e.attributes.position:n.getDependency(`accessor`,u.POSITION);o.push(t)}if(i){let t=u.NORMAL===void 0?e.attributes.normal:n.getDependency(`accessor`,u.NORMAL);s.push(t)}if(a){let t=u.COLOR_0===void 0?e.attributes.color:n.getDependency(`accessor`,u.COLOR_0);c.push(t)}}return Promise.all([Promise.all(o),Promise.all(s),Promise.all(c)]).then(function(t){let n=t[0],o=t[1],s=t[2];return r&&(e.morphAttributes.position=n),i&&(e.morphAttributes.normal=o),a&&(e.morphAttributes.color=s),e.morphTargetsRelative=!0,e})}(e,t.targets,n)})}var w6={};function T6(e){if(!e)throw Error(`Assertion failed`)}function E6(e){return e>>>1^-(e&1)}function eb(e,t){return e[e.offset-1-t&e.length-1]}function tb(e,t){let n=e.offset;e[n]=t,e.offset=n+1&e.length-1}w6.supported=!0,w6.ready=Promise.resolve(),w6.decodeVertexBuffer=(e,t,n,r,i)=>{T6(r[0]===160||r[0]===161);let a=r[0]&15,o=Math.min(8192/n&-16,256),s=new Uint8Array(o*n),c=a===0?n:n+n/4,l=r.length-c,u=r.slice(l,l+n),d=a===0?null:r.slice(l+n,l+c),f=1,p=[[0,2,4,8],[0,1,2,4],[1,2,4,8]];for(let i=0;i<t;i+=o){let c=Math.min(t-i,o),l=(c+15&-16)>>>4,m=(l+3&-4)>>>2,h=f;f+=a===0?0:n/4,s.fill(0);for(let e=0;e<n;e++){let t=e*c,n=a===0?0:r[h+(e>>>2)]>>>((e&3)<<1)&3;if(n===2)continue;if(n===3){s.set(r.subarray(f,f+c),t),f+=c;continue}let i=f;f+=m;for(let e=0;e<l;e++){let o=r[i+(e>>>2)]>>>((e&3)<<1)&3,c=p[a===0?0:n+1][o],l=t+(e<<4);if(c!==0){if(c===1){let e=f;f+=2;for(let t=0;t<16;t++){let n=t&7,i=r[e+(t>>>3)]>>>n&1;i===1&&(i=r[f++]),s[l+t]=i}}else if(c===2){let e=f;f+=4;for(let t=0;t<16;t++){let n=6-((t&3)<<1),i=r[e+(t>>>2)]>>>n&3;i===3&&(i=r[f++]),s[l+t]=i}}else if(c===4){let e=f;f+=8;for(let t=0;t<16;t++){let n=4-((t&1)<<2),i=r[e+(t>>>1)]>>>n&15;i===15&&(i=r[f++]),s[l+t]=i}}else s.set(r.subarray(f,f+16),l),f+=16}}}for(let t=0;t<c;t++){let r=i+t;for(let i=0;i<n;i+=4){let o=a===0?0:d[i>>>2]&3;if(T6(o!==3),o===0)for(let a=i;a<i+4;a++){let i=E6(s[a*c+t]),o=u[a]+i&255,l=r*n+a;e[l]=u[a]=o}else if(o===1)for(let a=i;a<i+4;a+=2){let i=E6(s[a*c+t]+(s[(a+1)*c+t]<<8)),o=u[a]+(u[a+1]<<8);o=o+i&65535;let l=r*n+a;e[l]=u[a]=o&255,e[l+1]=u[a+1]=o>>>8}else if(o===2){let a=i,o=s[a*c+t]+(s[(a+1)*c+t]<<8)+(s[(a+2)*c+t]<<16)+(s[(a+3)*c+t]<<24),l=u[a]+(u[a+1]<<8)+(u[a+2]<<16)+(u[a+3]<<24),f=d[i>>>2]>>>4;l^=o>>>f|o<<32-f;let p=r*n+a;e[p]=u[a]=l&255,e[p+1]=u[a+1]=l>>>8&255,e[p+2]=u[a+2]=l>>>16&255,e[p+3]=u[a+3]=l>>>24}}}}let m=Math.max(c,a===0?32:24);if(T6(f==r.length-m),i===`OCTAHEDRAL`){T6(n===4||n===8);let r=new(n===4?Int8Array:Int16Array)(e.buffer,e.byteOffset,t*4),i=n===4?127:32767;for(let e=0;e<t*4;e+=4){let t=r[e+0],n=r[e+1],a=r[e+2];t/=a,n/=a;let o=1-Math.abs(t)-Math.abs(n),s=Math.max(-o,0);t-=t>=0?s:-s,n-=n>=0?s:-s;let c=i/Math.sqrt(t*t+n*n+o*o);r[e+0]=Math.round(t*c),r[e+1]=Math.round(n*c),r[e+2]=Math.round(o*c)}}else if(i===`QUATERNION`){T6(n===8);let r=new Int16Array(e.buffer,e.byteOffset,t*4);for(let e=0;e<t*4;e+=4){let t=r[e+3],n=t&3,i=Math.SQRT1_2/(t|3),a=r[e+0]*i,o=r[e+1]*i,s=r[e+2]*i,c=Math.sqrt(Math.max(0,1-a*a-o*o-s*s));r[e+(n+1)%4]=Math.round(a*32767),r[e+(n+2)%4]=Math.round(o*32767),r[e+(n+3)%4]=Math.round(s*32767),r[e+(n+0)%4]=Math.round(c*32767)}}else if(i===`EXPONENTIAL`){T6(!(n&3));let r=new Uint32Array(1),i=new Float32Array(r.buffer),a=new Int32Array(e.buffer,e.byteOffset,n/4*t),o=new Float32Array(e.buffer,e.byteOffset,n/4*t);for(let e=0;e<n/4*t;e++){let t=a[e],n=t>>24,s=t<<8>>8;r[0]=n+127<<23,o[e]=i[0]*s}}else if(i===`COLOR`){T6(n===4||n===8);let r=(1<<n*2)-1,i=new(n===4?Uint8Array:Uint16Array)(e.buffer,e.byteOffset,t*4),a=new(n===4?Int8Array:Int16Array)(e.buffer,e.byteOffset,t*4);for(let e=0;e<t*4;e+=4){let t=i[e+0],n=a[e+1],o=a[e+2],s=i[e+3],c=(1<<31-Math.clz32(s)+1)-1,l=t+n-o,u=t+o,d=t-n-o,f=s&c>>1;f=f<<1|f&1;let p=r/c;i[e+0]=Math.round(l*p),i[e+1]=Math.round(u*p),i[e+2]=Math.round(d*p),i[e+3]=Math.round(f*p)}}},w6.decodeIndexBuffer=(e,t,n,r)=>{T6(r[0]===225),T6(t%3==0),T6(n===2||n===4);let i;i=n===2?new Uint16Array(e.buffer):new Uint32Array(e.buffer);let a=t/3,o=1,s=o+a,c=r.length-16;function l(){let e=0;for(let t=0;;t+=7){let n=r[s++];if(e|=(n&127)<<t,n<128)return e}}let u=0,d=0,f=new Uint32Array(32),p=new Uint32Array(16);f.offset=0,p.offset=0;function m(e){return d+=E6(e)}let h=0;for(let e=0;e<a;e++){let e=r[o++],t=e>>>4,n=e&15;if(t<15){let e=eb(f,t<<1),r=eb(f,(t<<1)+1),a=-1;n===0?(a=u++,tb(p,a)):n<13?a=eb(p,n):n===13?(a=--d,tb(p,a)):n===14?(a=++d,tb(p,a)):n===15&&(a=m(l()),tb(p,a)),tb(f,r),tb(f,a),tb(f,a),tb(f,e),i[h++]=e,i[h++]=r,i[h++]=a}else{let e=-1,t=-1,a=-1;if(n<14){let i=r[c+n],o=i>>>4,s=i&15;e=u++,t=o===0?u++:eb(p,o-1),a=s===0?u++:eb(p,s-1),tb(p,e),o===0&&tb(p,t),s===0&&tb(p,a)}else{let i=r[s++];i===0&&(u=0);let o=i>>>4,c=i&15;e=n===14?u++:m(l()),t=o===0?u++:o===15?m(l()):eb(p,o-1),a=c===0?u++:c===15?m(l()):eb(p,c-1),tb(p,e),(o===0||o===15)&&tb(p,t),(c===0||c===15)&&tb(p,a)}tb(f,e),tb(f,t),tb(f,t),tb(f,a),tb(f,a),tb(f,e),i[h++]=e,i[h++]=t,i[h++]=a}}},w6.decodeIndexSequence=(e,t,n,r)=>{T6(r[0]===209),T6(n===2||n===4);let i;i=n===2?new Uint16Array(e.buffer):new Uint32Array(e.buffer);let a=1;function o(){let e=0;for(let t=0;;t+=7){let n=r[a++];if(e|=(n&127)<<t,n<128)return e}}let s=new Uint32Array(2);for(let e=0;e<t;e++){let t=o(),n=t&1,r=E6(t>>>1);i[e]=s[n]+=r}},w6.decodeGltfBuffer=(e,t,n,r,i,a)=>{let o={ATTRIBUTES:w6.decodeVertexBuffer,TRIANGLES:w6.decodeIndexBuffer,INDICES:w6.decodeIndexSequence};T6(o[i]!==void 0),o[i](e,t,n,r,a)},w6.decodeGltfBufferAsync=(e,t,n,r,i)=>{let a=new Uint8Array(e*t);return w6.decodeGltfBuffer(a,e,t,n,r,i),Promise.resolve(a)};var nb=[`sky`,`road`,`road_n`,`ground`,`leaves`,`bark`,`rock`,`rock_n`],rb=window.__art,ib=e=>rb?.[e]??`./art/${e}`,ab=new E4().setMeshoptDecoder(w6),ob=async e=>{try{return await e()}catch{return e()}};async function sb(e){let t={},n=await ob(()=>{var t;return rb?ab.parseAsync((t=ib(`${e}.glb`),Uint8Array.from(atob(t.slice(t.indexOf(`,`)+1)),e=>e.charCodeAt(0)).buffer),``):ab.loadAsync(ib(`${e}.glb`))});return n.scene.updateMatrixWorld(!0),n.scene.traverse(e=>{e instanceof Es&&(t[e.name]=function(e,t){let n=new go;for(let t of[`position`,`normal`,`uv`]){let r=e.getAttribute(t);if(!r)continue;let i=new Float32Array(r.count*r.itemSize);for(let e=0;e<r.count;e++)for(let t=0;t<r.itemSize;t++)i[e*r.itemSize+t]=r.getComponent(e,t);n.setAttribute(t,new Ea(i,r.itemSize))}return n.setIndex(e.index),n.applyMatrix4(t),n}(e.geometry,e.matrixWorld))}),t}async function cb(e){let t={},n={},r=[`car`,`tree`,`rock`],i=0,a=()=>e(++i/(nb.length+r.length)),o=new tf;return await Promise.all([...nb.map(async e=>{let n=await ob(()=>o.loadAsync(ib(`${e}.webp`)));n.colorSpace=e===`road_n`||e===`rock_n`||e===`sky`?``:pt,n.wrapS=n.wrapT=uu,e===`sky`?(n.wrapT=ip,n.generateMipmaps=!1,n.minFilter=s):n.anisotropy=8,t[e]=n,a()}),...r.map(async e=>{Object.assign(n,await sb(e)),a()})]),{map:t,part:n}}var lb={low:{level:`low`,cascades:0,shadowSize:0,post:!1,samples:0,rayTaps:0,blurTaps:0,bumpSteps:0,smokeSteps:0,puffs:26,rippleSize:64,mirrorSize:32,mirrorEvery:0,nearTrees:3,farTrees:9,bushes:8,grass:.1,treeRange:380,maxSharp:1.25,crowd:14},medium:{level:`medium`,cascades:2,shadowSize:1024,post:!0,samples:2,rayTaps:16,blurTaps:5,bumpSteps:0,smokeSteps:4,puffs:40,rippleSize:128,mirrorSize:64,mirrorEvery:3,nearTrees:14,farTrees:40,bushes:34,grass:.4,treeRange:560,maxSharp:1.5,crowd:29},high:{level:`high`,cascades:3,shadowSize:2048,post:!0,samples:4,rayTaps:36,blurTaps:9,bumpSteps:22,smokeSteps:9,puffs:64,rippleSize:256,mirrorSize:160,mirrorEvery:1,nearTrees:30,farTrees:80,bushes:70,grass:1,treeRange:680,maxSharp:2,crowd:29}},ub=`wv2OANgA2P13APP/t/16AGYCov2RAFgCj/1pAZUBoP1fAVUAx/2NABQAlP3pADwChv1HATwCjv2oAZYBf/2hAVkCnv3oAYYBn/2bAVUAnP1hAZH/uf2MAA7/3f0dAtP/vv39ATUA3f0cAnYABP40AvkACv4wAhQARf44AlUAp/0UAv8Bqf3SARQAxv05AiAC9P1NAiACLf5YAmECg/3uAZACj/0kAtwCmv1CAjcDt/1VAuQCtP1bAqgDmv1CApUDk/0lAu8Dnf0gAisEj/0LAhoEiv3KAVoEmf3XAY0Euv27AM8Eof3pAJAErf2VAHUEwP1/AGkE7P2OABAFjf11AYUEqf2FAfAEvv3oAc8E1/0TAq4E8v3gARAFv/2mARAFtv1JARAFxv1tATEF4/2yATEFKv7WATEFA/4kAq4E7v1UAisEv/1CAisE5f1qAskDP/4eAq4EVf7sARAFAP7IATEF5f19AVIF6v6vARAFI/5oAqgD4v1yAmcD5P1tAgUDJP5qAgUD2P48AnwBrv0MAu3+A/44AlD/mP3fAe3+zP0wAs3+9/1JAqz+NP5SAqz+RP46AtP/3/4yAjUAzv4xAoICIP8zAv8BAAA/AjoB2f5DAi//AAA4AhQAyv5sAuj9OwF0Aqb9C/+HAsH8G/6HAoX9uP6aAtz7AACgAjj7EP+bAln7EP6jAnr7CP6kAqD8x/2cAsH8w/2iAj783P2RAhj7Nv6OArX6c/+NApf6U/6HApf6SgGXAh78QQGcAln7AACXArX6AACQApf6jQCNApf6rQGHApf6JwFDAi//zAFSAqz+vgE9ApH/IQEyAjUABv8lApMCyP4bAogDYP8eAosCmgAdApEC8AAlAogCKAE8AnwBvgE6ArgAggFHAkACyQFKAr0B9wEvAnYAAgI+Ag7/DAJOAov+IwIdAtP/IwIcAnYAQwL+AdP/VQIPAs3+WQLUAbL/VwLSAVUACgJJAv8BYQKcARQAZgJiAXD/XwJfARQASgIDAhoBYgLoAYYBVgIRAt4BOgI5AiACav/+AVcDBv8NAloD8wA+AaUFtwBiAXMFjAA2AaEFdP82AaEFSf9iAXMFBv9FAaAFygCLATEFdP+SARAF/P6HAVIFJP8nAakFVv8YAawFJP/NAKkFVv/cAKwFE/+8AKYFdP++AKYFBv+vAJkFh/6qAJEFIP6FABAFDv57AM8E4AGFABAFjAC+AKYF7QC8AKYF+gCvAJkFkwGvAJEF8gF7AM8ELf6pAHMFFv6vAGUF//2vAFIFAf7NAFsF3f00AVIF/f0sAXIFFv5zAXMFFv5FAX8FTf5MAZEFsP5mAZEFcf61AVIF2v2gABAFqgAYAawF3AAnAakF3ADNAKkFqgDcAKwFUAFmAZEFywFFAY4FqQGOAXMFnwHUATEFFgGvARAFmADLAUwEMP+aARAFaP/LAUwE2/7UAa4EJf+8Aa4EoAD8AWED+gAlApMC+gANAloD1gHWATEF6gFzAXMF6gFFAX8FCAInAW0FJAJbAVIFAQKvAFIF6gGvAGUF8QGgAFIFFAKOABAFQAJ/AGkEuAFzAGIESP5zAGIESP5vAGwCSP5tAJz98/1xAGsC4P1vAJ79pP14AKP9S/58AP37uAFtAJz9uAFvAG0CGgJxAGwCHwJvAJ79KAJ3APP/SAJ6AGYCuAF8APz7XALEABj7bwKdAJH7GQLLAPf6uAGPAJf7cgG9AA77cQLbABj7hgK4AIb7lwIYAXb7nwJHAXr7TgIPAbX6kAK8Aff6rwKnAZv7sgLtAc77ogIuApv7rAIlAhv8kwJkAl/8nQJGAqT8jQJbAuL8lwI3AgH9fwIAAgD+hgL3AeX9mAIMAlb9mQLKAZj9lQKGAbz9awJhAdL9ewJ8AcH9SQJVAuQCbAI3AgkD3AFqAgUD3QFoAqgDMQH7ASsE2wC8Aa4E7gEDAvAEAALIATEFHQKyATEFGwJ9AVIFQQKmARAFLQLIARAFuwEQAs8E0AFDAkwEHgJxAkYDGQJkAuoDIgIEAs8ESgJ7ARAFVwJRAfAEJgKgABAFUwKVAHUEXwLpAJAEbgJHAZAEdwKhAXMEVwLBAc8EdgLtATwEXgIXAkwESgL1Aa4EPAI4AkwEagI3AsMDTAJbAqgDZQJGAmcDAwIyAo0Egf0AAgD+ev27AS3+mf2fAXD/f/1JAR7+ev1TAiP9af03AgH9ev33AeX9aP3uAXr9a/2GAbz9hf18AcH9lf1hAdL95QGHAoX9NwI0Aqz+dgIJAh3+OQKNAFUAcQJpAZUBcQKnAY4BcgJpAZ4BggK3AWYCfQLuAZACgAJ1AUcCdAIYATgCTgKQAL0BZgK7AEcCXgKRAFgCgQJJAR7+hgK7AS3+awKRANj9PQKMAJH/XAJ4AKP9YgIwAhv++AGkAqD8bQKIAqD8OQKcAsH8bAKKAtz7OwKhAv37hwJhAnr7dALLAbX6hQL8Adb6VAJ9Ahj7JAKRAhj7ewIwAtb6VQJXArX6NAJyArX6BwKFArX6ygGOArX68AGjAnr7EgJtApf6awIxArX6OwL8ALX6KQInAZf6TgLTAZf6RQIxApf6ugFaAoT6ZQFvAoT6dgB1AoT6AAB4AoT6AADvAXb65QEoAoT67AHbAYT62wGKAYT6cgExAYf6zQFNAYT64gEMAZf6kAHxALT6jv69AA774P28ABj7cP7NAO76xf38ALX6pP3EABj77f0WAZb6cP4TAZP6jv4xAYf6kAETAZP6owAxAYX6M/5NAYT61/0nAZf6sv0PAbX6Jf6KAYT6j/3bABj7SP6PAJf7kf2dAJH7ev24AIb7cP3oAHr7Z/23ARj7e/3DAdb6jP3LAbX6sv3TAZf6FP7bAYT6G/4oAoT6Rv5aAoT6u/0xApf6lf0xArX6e/38Adb6Zv0vAln77v1tApf6q/1XArX6dv1iApv7pv2AAjj7zP1yArX6m/5vAoT6iv91AoT6lv2PAOD9j/2QALL9h/27AMP9e/0YAdL9c/1LAc39mv1+AgP9kf2LAl/8+f2FArX6bf1kAh78WP0uAtz7Tv3tAc77Uv2hAZf7VP0lAhv8X/1CAnX8nv0uAiP+iv0MAhX+iv0JAh3+cAKPALH9fwLpAM79jAJHAc79Yf1HAXr7+P0nAWQFFv4nAUYFFv5FAWQFBv/NAEYFBv+vAGQFJP/NAGQFBv8nAUYFJP8nAWQFBv9FAWQFFv7NAEYF3ADNAGQF+gCvAGQF+gDNAEYF3AAnAWQF+gAnAUYF+gBFAWQF6gEnAUYF6gFFAWQF6gHNAEYFVv/cAHgFdP++AHgFdP/cAFoFVv8YAXgFdP8YAVoFdP82AXgFjADcAFoFjAC+AHgFqgDcAHgFjAA2AXgFjAAYAVoFqgAYAXgFBv/6AVYDEP/4AWADEP/wAVQDYP/wAVQDYP/4AWADEP8XApACYP8XApAC8ADwAVQD8AD4AWAD+gD6AVYD8AAXApACoADwAVQDjv4TAR77cP4TAQD7jv4xAQD7cgExAQD7kAETAQD7cgETAR77jv7NAB77cP7NAAD7kAHNAAD7cgHNAB77SP51AYUESP4YAZQESP67AIUESP51AUcCSP4YATgCSP67AEcCSP43AsMDSP7KAVoESP4MAhcESP43AgkDSP5GAmYDSP7tAZECnv2PAOD9nv2RANj9YgKPAOD9SP4lAi39SP5HAc79SP7pAM79SP7tAXr9SP6hAbH9SP7pAHr7SP4lAhv8SP5CAtP8SP5CAnX8SP5HAXr7SP6hAZf7SP7tAc77gf1MAc39uAEYATgCuAF1AUcCuAHKAXICuAEMArQCuAE3AgkDuAFGAmYDuAE3AsMDuAEMAhcEuAGhAXMEuAFHAZAEuAG7AIUEuAG7AEcCuAFHAXr7uAHpAHr7uAGhAZf7uAHtAc77uAElAhv8uAFCAnX8uAFCAtP8uAElAi39uAHtAXr9uAGhAbH9uAFHAc79uAG7AMP93v3vAZEC0f34AZQCzv0NAs4BuP0ZAm0BzP0vArIB9P1VArQB3v0AApUCA/4GApcC2v0tAq4B+/1MAq4B7v3+AXMCK/5hArABxv0RAmsBDf4SAnkCyf1CAgkB1v07AioBzP1JAgEAnf0OAgIArf0IAmQAvv1RAgIApf0QAp7/zP1rArf+nP0YAn3/vf1tArX+qv05AjP+yf1tAnP+6f2PArT+pv04AjP+nP1BAjP+Hv7RAnX+vP1xAnn+6/2rArX+9/2+Ann+u/12AjP+1/17Akz9yf1+Akn93P15AqL76v1xAqP7BP6rAkr9Bv7CAkn97f2rAkn99f14AqP7+/2nAoX86f2EAqL7cf76Akv9HP6lAgD8QP7oAkj9dP7xAkz9G/5+AqP7lv7pAun8g/63Av77D/6NAqD7kv78Agj9ev7wAkr9iP6rAgL8fP6UAp773/13Ap/7m/4jA/P9e/4dAzL+pP4ZA/H9ff6FAqP7fP4JA/H9f/4hA3j+J/5uArIBZ/6CArcBcf79AZUCav50ArABcf4KApgCev6xAikBfv5IAhACc/4KAnMCl/6wAksBg/7wAqoAcv6yAlABlf7KAi8Bff5WAhgCsP4FA2cAqP4RA2QAr/4QA2YAj/70AmQA6/41AyUAAv8sA2UAVP82A2UAHf8jA2QAw/4eAwEAhv4UAwMAif4HAwEAw/4kA7//qf4rA8D/VP9FAyUAGv9IA+H/BP8wAwEA6f5DA5//Nf9RA5//if4VA/n+hv4eA37/ov9OAwMAN/88A+D/BP83A7//7f43Azv/0/5BAzv/ov9aA9j+d/8pA2EAd/89AwEAAf9NAxr/XgBVA8D/XQBBA0YArAA2A2UAVf9HA1z/1v4yA9j+igBaAxr/igBNAwMAgv4iA7T+ov9LA/n+GP8+A5b+zv4/A5b+iQArA2QAXQA5AyIAiQBGA57/XgBLAxr/hv4VA7r+FP9MA3T+UP9UA5X+jgBRA1P+6QBQA7f+5gBRAzv/5gBEAwMAFgEnA2QAI/7OArT+f/4SA3X+MP89A1T+YABFA3X+4/4uAzP+/wBJA5//yQA8A+D/cv9RA1P+4wAjA2QAyQBEA1z/rQBGA7f+Rv4BA3j+W/4NA7X+HwFAA1P+LgFBA9j+LQE0AwMAYgA4A/H9Lf8zA/H9oP4UA/T9KP7oArX+jwEKApgC5wETAnoCgwFWAhgCjgH8AZECggFIAhAC1QE4AjgCjQEKAnMCmQGCArcBzAF0ArYB3QE4AhAClgF0ArABbwG7AlABDgIpAjcCIgIAApUC8QH3AZECaQGwAksBkgGjAnIBigGkAkoBAQJdArQB+gFTAq4BLAL1AZYCHwIhAjYCBwIoAhACIgLvAZECLQIWAjQCNAIvArIBKAIrAqsBKQI4AksBPQIRAvEBMgINAs4BOgIRAmsBMgJAAioBSgIZAksBXgINAkQAUAIJAoUANAJJAgEAYwIOAgIAQgJRAgIAVwILAgEAPwJtArv+WwITAn3/NAJrArf+VgI5AjP+RAJyAnn+FQKrArX+ZAJBAjP+JgKcAnn+7AHAArT+xwH1ArX+NwJtAnP+NgJwAnX+RQJ2AjP+2wHpAnn+DAKjAnj+sQH0Anj+fQEUA7f+fgEiA7T+gQEhA3j+gwEdA3L+dwEVA/n+PQErAxr/fwETA3L+XAEZA/H9gQEEA9D9hQEdAzL+QgEzA8D/dwEKA+D/EwE3A1z/AgE4A3X+0wAzA/H9yf44AzL+EwErAwEAWAERA2QAUAEFA2cAPQEiA+D/dwEJA0YAegEaA8D/VgHyAqYAXQH9AqoAfQHwAqoAdAH8AkMAfgHYAscAkABEA/L9LP9BA/L93v42A/L9nv9GA/L9IAEoA/H9ZQEjA/P9CgE6A/L9iwH+Akf9aAHwAgr9hgHwAkr9aQEBAyn9agEPA2v91wHLAkz9wAHoAkj9HQKAAqL7+gHCAkn9dQHcAoP8fQG3Av77eAGrAgL8EwKrAkn9/AGrAkr9+gGLAqD7/wF7AqP7JAJ5AqL7NwJ+Akn9KQJ7Akz92gGAAqP7gwGFAqP7IwJ1AqL7FgJxAqP7hAGUAp77GQJyAqD7EAKDAp/7C/18AlIBDf11AksBFv17AlcBZf17AmcBc/11AmABaf1uAlIBIf1yAiIBFf11AiABBv18AkoBcf18AmYBef18AmEBe/11AjUBD/18Ah8BAv2IAj0BBv2sAkoBC/2sAlIBFv2tAlcBDP2hAh4BD/2sAh8BDf2zAksBZf2tAmcBcf2sAmYBZ/22Al4BGP22Ak4BFf2zAiABIf22AiIBcP22AjIBc/2zAmABef2sAmEBgv18AjYBF/18AhoBF/2sAhoBe/2zAjUBgv2sAjYBgv2hAlcBhf2IAjYBff18Ai4Bcf17AikBff2sAi4Bcf2tAikBI/2tAhkBJP2IAhYBjwJ8AmYBjQJ1AmABmwJ7AmcB6gJ7AlcB8wJ1AksB5QJuAkIBkwJuAj4BhQJ1AjUBhwJ8AmEB9QJ8AlIB+gJ8AkoB6wJ1AiAB3wJyAiIBfgJ8AjYBfgKIAlcBhwKsAmEBjwKhAmkBjwKsAmYBegKhAkMBfgKsAjYBjQKzAmAB6gKtAlcB9QKsAlIB6AK2Ak4BmQK2Al4BhQKzAjUBkAK2AjIB3wK2AiIB8wKzAksB+gKsAkoB8QJ8Ah8BgwJ8Ai4BgwKsAi4B6wKzAiAB8QKsAh8B/gKhAj0B9AKIAh4B6QJ8AhoB3QJ7AhkB6QKhAhcB6QKsAhoBjwKtAikBjgKIAiYBdv4KAnMCdP77AZQCigEKAnMCjAH7AZQCbgBTAhAC9v5RAhACfwFJAhACJQFPAhACgf5JAhACaAGuAkoBEQG9AkoBvgCxAmsBmP+zAmsBBf+uAmsBwP62AkoBmP6uAkoBuADUAikBbP/VAikBFwEBA6UATf/zAucA5v71AscAoP7KAgkBn/8EA8cAzwD/AscAVQHwAqUAr/76AoUAN/8jA2QAigAdA4UATwEDA2QAEgEXA2QA4wAgA2QAo/8pA2QA7v4XA2QAsf4DA2QAiQAoA2QAAP5dAmsB2/0oAq0B8/1CAq0BdP6jAkoBOf5nAq0BZ/51Aq0BNf6IAkoBEv5XAq0BGv54AkoB7v1VAikB2f06AikBh/7gAqUA+f2KAgEAJv67AgEAVv7jAgEAZ/7XAoUAzv1MAgEAjf76AkMAiv4EAwEAeP4DA57/6f2PArf+Bf6xArf+iv4TA/n+M/7cArf+U/70Arf+zP1nArf+h/4TA7f+6AFuAmsB4gFdAq0BAwJKAq0BFgI6Aq0BBwJiAikBjAGjAkoBmQF1Aq0BgAHKAucAJwI2AkoBJQIoAq0BqQHNAoUAAgKEAkMA2QGiAqUALQJIAkMAcwH6AkMA2gG7AgEAqgHjAgEAdgEEAwEAMgJMAgEA+AGbAgEAJQJ8Arf+dgELA7//+wGxArf+zQHcArf+nAH/Arf+NAJnArf+dgETA/n+eQETA7f+Dv7BAjP+Av6zAnX+P/7oAnX+g/4RA3X+f/4NAzP+S/7xAjP+8v2lAjP+y/1sAnX+yv1wAjP+e/7/Aq/9OP7SAk39EP62Ak39+P2gAk392P13Ak39eP7vAk398gHBAjP+4AHPAnX+/gGzAnX+GwKVAjP+NQJsAnX+NgJwAjP+sQHzAnX+xQHlAhL+fQERA3X+pQH5AhL+gQENAzP+CAKgAk398AG2Ak39hQH/Aq/9KAJ3Ak39yAHSAk39qQHiAk39iAHvAk39mf7uAgv9ov4VA/H94f4mA/H93P4PA239Ev8tA/H9Kv8fA4/9nv81A/H91gAfA4/9kAA0A/H97gAtA/H9OQERA4/9XgEVA/H9YwEBA239nP8jA4/9Jf8BAwv9kgAiA4/9ZgAFAwv9uwADAwv9aQHmAur8LAHpAsn8vf7mAsn8RP/6Aur8BP/kAqj8aADyAsn8eAGoAgP8k/+xAgP8iP6oAgP86ACwAgP8gQGEAqD73f6hAuL7f/6EAqD76P6dAT4F6P6rASEFu/6zATkFu/6mAU0Fpf63AUAFpf6qAVIFeP6/AUoFeP6zAVkFYf7CAUsFYf64AVYFNP7KAUQFNP7AAU4FHf7OATwFB/7JATkFB/7SATAF8P3WASAF8P3OAScF2v3aAQgF2v3SAREFyv55AYEFyv6XAVsFs/6tAUcFs/6VAWYFnf7CATIFnf6yAUoFev55AYgFev6XAXMFZP6tAWAFZP6VAXMFTf7CAUsFTf6yAVwFKv55AXwFKv6XAWkFE/6tAVUFE/6VAWQF/f3CAToF/f2yAUYFGAGdAT4FRQGmAU0FRQGzATkFGAGrASEFWwG3AUAFWwGqAVIFcgG7AUUFiAG/AUoFiAGzAVkFnwHCAUsFnwG4AVYFtgHGAUcFzAHKAUQFzAHAAU4F4wHOATwF+QHJATkF+QHSATAFEALWASAFEALOAScFJgLaAQgFJgLSAREFNgF5AYEFTQGVAWYFTQGtAUcFNgGXAVsFYwHCATIFYwGyAUoFhgF5AYgFnAGVAXMFnAGtAWAFhgGXAXMFswHCAUsFswGyAVwF1gF5AXwF7QGVAWQF7QGtAVUF1gGXAWkFAwLCAToFAwKyAUYFrP4ZAnj6jP4ZAnn6jP4vAnn6rP4vAnj6bf4vAnr6bf4ZAnn6Tf4vAnv6Tf4ZAnr6Lf4vAn36Lf4ZAnz6Dv4vAoH6Dv4ZAoH67v0vAob67v0ZAob6VAEZAnj6VAEvAnj6dAEvAnn6dAEZAnn6kwEvAnr6kwEZAnn6swEvAnv6swEZAnr60wEvAn360wEZAnz68gEvAoH68gEZAoH6EgIvAob6EgIZAob65P0/Aor65P1NAoz6Gv5NAoX6Gv4/AoP6UP5NAnz6UP4/An36hv5NAnr6hv4/Ann6vP5NAnn6vP4/Anj68v5NAnj68v4/Anf6KP9NAnj6KP8/Anf6Xv9NAnj6Xv8/Anb6lP9NAnj6lP8/Anb6yv9NAnf6yv8/Anb6AABNAnn6AAA/Anf6NgBNAnf6NgA/Anb6bABNAnj6bAA/Anb6ogBNAnj6ogA/Anb62ABNAnj62AA/Anf6DgFNAnj6DgE/Anf6RAFNAnn6RAE/Anj6egFNAnr6egE/Ann6sAFNAnz6sAE/An365gFNAoX65gE/AoP6HAJNAoz6HAI/Aor6`,db=`AAABAAIAAAACAAMAAAADAAQAAAAEAAUAAQAAAAYAAwAHAAQABAAHAAgABAAIAAkACQAIAAoACQAKAAsADAAEAAsABQAEAAwAAAAFAAYABQAMAA0ABQANAAYABgAOAAEADgAGAA0ADwAQABEAEQASABMAEQATAA8AEwASABQAFQARABAAFQAQAAsACwAQABYACwAWAAwAFQAXABEAEQAXABgAEQAYABIAEgAYABQAFAAYABkACwAKABoACwAaABUAFQAaABsAFQAbABwAFQAcAB0AHQAcAB4AHgAcAB8AHgAfACAAHgAgACEAIQAgACIAIgAjACQAJQAmACcAJwAoACkAJgAlACoAKgArACMAJAAjACsAJAAsACEAJAAhACIALQAhACwALQAsAC4ALAAkAC8ALwAkACsAKwAqADAAMAAqACUAMAAxACsAKwAxAC8ALwAyACwALAAyAC4ALgAzADQALgA0AC0ALQA0ADUALQA1ADYALQA2ACEAIQA2AB4AHgA2ADcANwA2ADUAOAA1ADQAOAA0ADMAOAAzADkAMwAuADoAOgAuADIALwAxADsALwA7ADIAMgA7ADoAOQA8ADgAOAA9ADUANQA9ADcAHgA3AD4AHgA+AB0AHQA+AD8AFQAdABcAGAAXAB0AGAAdAD8APwBAABkAPwAZABgAGQBBABQAEAAPAEIAEABCABYAQwAPABMAFgBCAEQARQBCAA8ARQAPAEMARQBDAEYARgBDAEcARwBDAEgASABDABMASAATABQASQAUAEEASgBLAEEAQQBMAEkATQAUAEkATgBJAEwAFABNAEgASABNAEcATwBHAE0ATgBNAEkATgBQAFEATgBRAE0ATwBSAEcARwBSAEYATwBNAFEAUQBQAFMAUwBUAFUAVQBWAFMAVwBTAFYATwBRAFcAVwBRAFMAVwBSAE8AUgBYAEYAWABSAFcAWABXAFkAWQBXAFYAWQBWAFoAWgBWAFsAVQBcAFsAVQBbAFYAXQBbAFwAXABVAFQAVABTAF4AVABeAF8AVABgAFwAXABgAGEAYQBgAGIAYABUAF8AYABfAGMAYABjAGIAUwBQAF4ATgBkAFAAZQBkAGYAZwBkAE4ATABBAEsAaABLAEoAQQAZAEoASgAZAEAAQAA/AD4AQAA+AD0APQA+ADcAaQBAAD0AQABpAEoAaABqAEsASwBqAGsAbABLAGsASwBsAG0ASwBtAEwAZwBOAEwAZgBkAG4AbgBkAGcAbQBnAEwAbABvAHAAbABwAG0AbQBwAG4AbQBuAGcAZgBxAHIAZgByAGUAcwBlAHIAcwByAHQAdAByAHEAcQBmAG4AcQB1AHQAdAB1AHYAdAB2AHcAeAB3AHYAeAB2AHkAcAB6AHEAcABxAG4AeQB7AHgAfAB7AH0AeQB2AH4AfgB2AHUAdQBxAHoAewB5AH8AfwB5AH4AfgB1AIAAgAB1AIEAgQB1AHoAagCCAGsAaQCDAGgAaQBoAEoAhACFAIYAhwCGAIgAiQCHAIgAiACGAIUAiACFAIoAigCLAIgAiACMAIkAhwCJAI0AhwCNAI4AjgCNAI8AjgCPAJAAkACPAJEAkACRAJIAkgCRAJMAkwCUAJUAlQCWAJcAlQCXAJMAkgCTAJgAmACTAJkAmQCTAJoAmgCTAJcAmgCXAJsAnACXAJYAlgCVACkAKQCVAJ0AnQCVAJQAnQCUAJ4AnQCeAJ8AnwCeAKAAnwCgAKEAoQCgAKIAowCkAKUApgClAIkApgCJAKcApwCJAIwApQCmAKMAowA6ADsAowA7AKQApAA7AKEApAChAKIAoQA7ADEAoQAxADAAoQAwAKgAJwApAKgAqAApAJ8AnwApAJ0AqACfAKEAqAAwACUAqAAlACcAqQCEAIYAhACpAKoAqgCpAKsAqwCpAKwAqwCsAJkAmACZAKwArQCuAK8ArgCtAIQAhACtALAAhACwAIUAhQCwALEAhQCxAIoAigCyAIsAiwCzAIgAiACzAIwAiwCyALQAiwC0ALMAswA8AIwAjAA8ADkAjAA5AKcApgCnADMApgAzAKMAowAzADoAOQAzAKcAPAC1ADgAOAC1AD0APQC1AGkAgwBpALYAtgBpALUAtgC1ADwAtgA8ALMAtgCzALQAtgC0AIMAgwC0AIIAggC3AGsAbwBsALgAbwC4ALkAtwCCALQAsACtAK8AsACvALoAugCvALsAuwCvAK4AuwCuALwAuwC8AL0AvgC9AL8AvwDAAMEAwQDAAJsAwQCbAJcAwQCXAMIAwgCXAJwAwgCcAMMAxADDAJwAxACcAJYAlgApACgAKADFAJYAlgDFAMQAxQDGAMQAxwDGAMgAyAACAAEAyAABAMkAyADJAMcAyQABAMoAxwDLAMwAxwDMAMYAxgDMAM0AxgDNAMQAzQDMAM4AzgDMAM8AzgDPANAAzgDQANEA0gDMAMsA0wDUANUA1QDUANYA1QDWANcA0wDYANkA0wDZANQA2gDZANgA2gDYANsA3ADYANMA2ADdANsA2wDdAN4A3wDgAOEA4QDiAOMA4wDiAOQA4wDkAOUA5QDkAOYA5QDmAOcA5QDnAOgA6ADnAOkA6QDnAOoA6wDnAOYA5wDrAOwA7QDuAIEA7QCBAHoAegBwAO8A7wBwAG8A7wBvALkA7wC5APAAtwC0ALIA8QC5APIA8gC5ALcA8gC3ALIA8gCyAIoAigCxAPIA8wCwALoA8wC6APQA9AC6ALsA9AC7APUA9QC7APYA9gC7AL4AvgC7AL0A9gC+APcA9gD3APUA9AD1APgAsADzAPkAsAD5ALEA8gCxAPEA8QD6APAA8QDwALkAegDvAPsA+wDvAPAA+wDwAPwAsQD6APEAsQD5APoA/QDzAPQA/QD0APgA9wD4APUA/gD3AL4A/gC+AP8A/wC+AAABAAG+AL8AAAG/AMEAAAHBAMIAAAHCAMMA/wAAAQEBAQEAAcMAAQECAf8A/wACAQMB/wADAQQBBQEEAQYBBQEGAQcBBQEHAQgB/QAIAQcB/QAHAQkBBwEGAQoBCwEKAQwBCwEMAe0A7QAMAe4A7QB6APsA7QD7AAsBCwH7APwA/ADwAPoA/AD6AA0BDQH6APkADQH5APMADQHzAP0ACAH9APgACAH4AAUBBQH4APcABQH3AAQBBAH3AP4A/gD/AAQBQgAOAUQARAAPARABRAAQARYAFgAQAQwADQAMABABDQAQAREBEQEQAQ8BDQARAQ4ADwFEAA4BDgESARMBDgETARQBFAETARUBFAEVARYBFAEXARgBFAEYAQ4BUABkABkBGQFkAGUAGgFzAHQAGgF0AHcAGwF3AHgAGwF4AHsAHAF9AB0BHQF9AHsAHQF7AB4BHgF7AH8AHwEdAX8AIAEfAX8AfwB+AIAAgACBAO4AgADuACEBgAAhAX8AfwAhASABHwEgASIBHwEiASMBJAEjASUBJgHRACQBJAHRANAAJAHQABwBJgEkASUBJAEfASMBHQEfASQBHQEkARwBfQAcAXwAfAAnAXsAewAnASgBewAoARsBJwF8ACkBKQF8ACoBKgF8ABwBKgEcAdAAKgHQACsBKQEqASsBJwHrAOYAJwHmACgBKAHmABsBGwEsAXcAdwAsARoBGQFlAHMAGQEtAVAALQEZAXMAGgEsAeQA5AAsARsBGwHmAOQALgEaAeQAGgEuAXMALgEvAXMAcwAvAS0BUAAtAV4ALgHkAOIA4gDhAOAA4gAwAS4BLgEwATEBLgExAS8BLwExAS0B4AAyAeIA4gAyATAB3wDeAN0A3QDYANwA3QDcADMB3QA0Ad8A3wA0AeAAMgE1ATABMAE1ATYBMAE2ATEBMgHgADcBNwHgADQBNAHdADMBNwE4ATIBMgE4ATUBNgE1ATkBOQE1ATgBNgE5AToBNgE6ATsBNgE7ATwBNgE8ATEBMQE8AS0BLQE8AV8ALQFfAF4AXwA8ATsBXwA7AWMAOwE6AWMAYwA6AT0BPQE6ATkBPgE4ATcBPgE3ATQBPgE0ATMBPwHcANMA3AA/AUAB3ABAATMBMwFAAUEBMwFBAT4BPgFBAUIBPgFCATgBOAFCAT0BOAE9ATkBPQFDAWMAYwBDAUQBYwBEAWIAYgBEAUUBYgBFAUYBYgBGAWEARgFFAUcBRwFFAUQBRwFEAUMBQwE9AUgBSAE9AUIBSAFCAUkBSQFCAUEBSQFBAUoBSQFKAUgBSAFKAUMBQwFKAUcBRwFKAUsBSgFBAUABSgFAAUwBSgFMAUsBTAFAAU0BTAFNAUsBTQFAAT8BTQE/AdUA1QA/AdMA1QDXAE4B1QBOAU0BTwHXAFABTwFQAVEBUgFRAVABUgFQAVMBUgFUAVEBUQFUAVUBVQFUAVYBVwFLAU0BVwFNAU4BSwFYAUcBRwFYAVYBVgFUAVkBWQFUAVoBWgFUAVIBWgFSAVsBWwFSAVMBWQFaAVwBWQFcAVYBVgFcAUcBXQFbAVMBXgFQAdYA1gBQAdcAXgHWANIAXgHSAMsAXgFfAVMBXgFTAVABXQFTAWABYAFTAV8BYAFhAV0BXQFiAWMBXQFjAVsBWwFjAWQBWwFkAVoBWgFkAWUBWgFlAVwBXAFlAWYBXAFmAWcBXAFnAWgBXAFoAUcBaQFnAWYBaQFmAWUBZQFkAWoBZQFqAWkBagFkAWsBawFkAWMBawFjAWIBawFsAWoBZwFpAW0BZwFtAWgBbQFpAW4BbgFpAWoBbgFqAWwBbgFsAW8BbgFvAXABbgFwAXEBbgFxAW0BaAFyAUcBcgFoAV0AXQBoAW0BcgFdAFwAcgFcAHMBcgFzAUcBRwFzAUYBYQBGAVwAXABGAXMBDQH9AAkBDQEJAfwACQEHAQoBCQEKAQsBCQELAfwAAQAOAMoAygAOAHQBygB0AXUBdQF0AXYBdgF0AXcBdwF0AXgBDgARAXQBdAERAXgBGAERAQ4BDgERAQ8BeQESAUUAeQFFAFgAWABFAEYAeQFYAHoBegFYAFkAegFZAHABcAFZAFoAcAFaAHEBWgBbAHsBWgB7AXEBcQF7AW0BbQF7AV0AXQB7AVsAcAFvAXoBegFvAXwBfQF8AW8BfQFvAWwBbAFrAX4BfgFrAWIBbAF+AX0BfwF+AWIBfQF+AYABfQGAAXwBfAGAAYEBfAGBARIBEgGBARMBRQASAYIBggESAQ4BggEOAYMBgwEOAYQBhAEOAUIAhAFCAIIBggFCAEUAKQErAYUBKQGFAYYBKQGGAScBJwGGAYcBEgF5AXwBfAF5AXoBfwFiAYgBiAFiAV0BiAFdAWEB0ADPACsBiQGKAYsBjAGNAY4BjwGQAZEBkgGeAI0BkgGNAYwBiwGKAY8BiwGPAZEBjwGMAY4BjwGOAZABigGSAYwBigGMAY8BkwGUAZUBlgGXAZgBmQG9AJoBlgGTAZUBlgGVAZcBlQGUAcAAlQHAAJsBmAGXAZkBmAGZAZoBlwGVAZsBlwGbAZkBnAGdAZ4BnwGgAaEBogGjAaQBpQGmAacBnwGcAZ4BnwGeAaABngGdAaMBngGjAaIBoQGgAaYBoQGmAaUBpgGiAaQBpgGkAacBoAGeAaIBoAGiAaYBqAGpAaoBqwGsAYIAaACoAaoBaACqAa0BqgGpAawBqgGsAasBrQGqAasBrQGrAa4BrwGwAbEBbACyAbgAuACyAa8BuACvAbEBswG3ALABswGwAa8BawCzAa8BawCvAbIBtAG1AbYBtwG4AbkBugG7AbUBugG1AbQBuQG4AbwBuQG8Ab0BtwG5AbQBtwG0AbYBvQG6AbQBvQG0AbkBvgHFAL8BvwHFAMABxQC+AcYAxgC+AcEBxgDBAcIBxgDCAcMBxAHBAb4BxAG+AcUBxAHFAcYBxwHBAcQBxwHEAcgBwQHHAckBBwDCAQgACADCAcEBCADBAQoACgDBAckBCgDJARoAGgDJAccBGgDHARsAGwDHARwAHADHAcgBHADIAR8AHwDIAcQBHwDEASAAIADEAcYBIADGASIAIgDGAcUBIgDFASMAIwDFAb4BIwC+ASoAKgC+ASYAJgC+Ab8BJgC/AcABJgDAAScAJwDAAcUAJwDFACgABwADAMMBBwDDAcIBwwEDAMYAxgADAMgAyAADAAIAdAHKAcsBggHLAcoBhAGCAcoBhAHKAXQBywGCAYMBywGDAXQBzAEsARsBzAEbASkBKQEbASwBKQEsAcwBXgHLAMcAXgHHAM0BzQHHAM4BzgHHAM8BzQHOAdAB0AHOAdEBXgHNAdIB0wHSAc0B0wHNAdQB0wHUAdUB1gHSAdMB1gHTAdcB1wHTAdgB0gFhAWABYQHSAYgBiAHSAdYBiAHWAdcBiAHXAX8BfwHXAX4BfgHXAdgBfgHYAYABgAHYAdMBgAHTAdUBgAHVAYEBgQHVAdQBgQHUARMBEwHUAc0BEwHNARUBFQHNAdABFQHQAdEBFQHRARYBFgHRARcBFwHRAc4BFwHOAdkB2QHOAXgBeAHOAc8BeAHPAXcBdwHPAXYBdgHPAccAdgHHAHUBdQHHAMoAygDHAMkA0gFgAV4BXgFgAV8BIwEiAdoB2gEiAdsB2wEiASAB2wEgAdwB3AEgASEB3AEhAd0B3QEhAe4A3QHuAN4B3gHuAAwB3gEMAd8B3wEMAQoB3wEKAeAB4AEKAeEB4QEKAQYB4QEGAeIB4gEGAQQB4gEEAeMB4wEEAQMB4wEDAeQB5AEDAQIB5AECAQEB5AEBAcQAxAABAcMAIwHaASUBJQHaAeUBJQHlASYBJgHlAc0AJgHNANEA0QDNAM4A4QHiAd8B4QHfAeAB3wHiAd0B3wHdAd4B3QHiAeUB3QHlAdsB3QHbAdwB2wHlAdoBxADlAeIBxADiAeMBxADjAeQB5QHEAM0A5gHnAdoA2gDnAdkA2QDnAdYA2QDWANQA2wDmAdoA5gHbAOgB6AHbAN4A6AHeAN8A6AHfAOkB6QHfAOoB6gHfAOEA6gHhAOsB6wHhAOMA6wHjAOwB7AHjAOUA7AHlAO0B7QHlAOgA7QHoAO4B7gHoAOkA7gHpAO8B7wHpAOoA7wHqAPAB8AHqAOwA8AHsAIcB8AGHAYYB8AGGAfEB8QGGAYUB8QGFAcwAzACFASsBzAArAc8A0gDWAOgB6AHWAOcB6AHnAeYB0gDoAfAB0gDwAcwAzADwAfEB7AHwAegB7AHoAeoB6gHoAekB7AHqAesB7gHwAewB7gHsAe0B8AHuAe8BfwAdAR4BCQALAAQAdAGDAYQBhgCHAKEBhgChAaUBqQCGAKUBqQClAacBhACqAJYBhACWAZgBmgG8AK4AmgGuAJgBmAGuAIQAvACaAb0AmwDAAJoAmgDAAJQBqwCZAJoAqwCaAJQBqwCUAZMBkQCPAI0BjQGPAI4BkQCNAZMAjQGeAJQAjQGUAJMAiwGkAIkBiQGkAKIAiQClAIsBiQCLAZEBiwGlAKQAFAEWARcBmQG/AL0AvwCZAZsBwAC/AJsBoACeAJIBigGgAJIBoACKAYkBogCgAIkBaACDAKgBuQC4ALEBbABrALIBagCuAYIAggCuAasB7ADqAOcAJwGHAesAmACjAZIAkgCjAZ0BuQCwAbcAjgCfAYcAhwCfAaEBkAGNAIkAkAGJAJEBGAHZAREBEQHZAXgBpAGsAKkApAGpAKcBlgGqAKsAlgGrAJMBsQGwAbkAggCsAYMAgwCsAakBagBoAK4BrgFoAK0BswFrALcAmACsAKMBowGsAKQBkACSAJwBnAGSAJ0BjgGPAJABkAGPAI0AjgCQAJwBjgCcAZ8BqQGoAYMAGAEXAdkB6wCHAewAUQFVAbUBUQG1AbsBTgHXALwBTwG6Ab0BTwG9AdcA1wC9AbwBvAG4AVcBvAFXAU4BSwG3AbYBSwG2AVgBWAG2AVYBVwG4AbcBVwG3AUsBVgG2AbUBVgG1AVUBuwG6AU8BuwFPAVEB8gHzAfQB9QHzAfYB9gHzAfcB9wHzAfgB+AHzAfkB+QHzAfIB9AH6AfIB8gH6AfsB9AHzAfUB/AHyAfsB/QH8AfsB+wH6AfcB9wH6AfYB/gH6AfQB+AH5Af8BAAL2AfoB/gH0AfUB+gEBAgAC9gEAAvUBAQL6AQICAgL6Af4B/gH1AQMC/gEDAgQCAAIDAvUBBAICAv4BAQIFAgACAQICAgUCAAIFAgMCAgIEAgYCBAIDAgYCBgIHAgICAwIIAgYCAwIFAgkCBgIKAgcCAgIHAgkCAgIJAgUCCgILAgcCDAIHAgsCDQIKAgYCDQIGAggCAwIJAg4CAwIOAggCDwILAhACEQIJAgcCCQIQAg4CEAIJAhECEAIRAhICDAILAg8CCAIOAg0CEwIOAhACFAILAgoCFQITAhACEAILAhUCFQILAhQCEwIVAg4CDgIWAg0CFgIOAhUCFwIKAg0CFwINAhYCFQIUAhgCGQIaAhUCGQIVAhgCGwIYAhcCFwIYAhQCGgIWAhUCHAIaAhkCFwIUAgoCHQIaAhwCGQIYAh4CHwIcAiACIAIcAhkCHgIYAiECIQIYAhsCIgIhAhsCHQIWAhoCHQIcAh8CIwIhAiICHwIgAh4CHgIgAhkCIgIbAhcCHwIkAiUCJAIfAiYCJgIfAh4CJwIeAiECIwInAiECKAIjAiICKQIiAiUCJQIiAhcCJQIXAioCKgIXAhYCJQIdAh8CKQIlAiQCJgIeAisCKwIeAiwCLQInAiMCKAIiAi4CLgIiAikCHQIlAioCHQIqAhYCJwIvAh4CMAIsAh4CMAIeAi8CLwInAi0CLQIjAiYCJgIjAiQCJAIjAigCJAIoAikCKQIoAi4CMQL4ATICMgL4Af8BMwLyAfwB9wH4ATEC9wExAvsB+wExAv0B/QE0AvwB/wH5ATUC8gEzAvkBNQL5ATMCMQIyAv0B/QEyAjQCMgI2AjQCNAI3AvwB/AE3AjgC/AE4AjMCNwI0AjkCNgIyAjoCOgIyAjsCOwIyAjwCPQIyAv8BPQL/ATUCNQIzAj0CMwI4AjcCMwI3Aj0COQI0AjYCPAIyAj0CPQI3AjwCPAI3AjkCPgI5AjYCPAI5Aj4CPAI/AjsCPAI+AkACOgI7Aj8CPwI8AkACPgI2AkECQQI2AjoCQgI/AkMCQwI/AkACRAJDAkACRAJAAkUCRQJAAj4CRgI+AkECQQI6AkcCRwI6Aj8CSAJBAkcCRwI/AkICQQJIAkYCSQJGAkgCSgJHAkICSwJMAkICSwJCAkMCSwJDAkQCRQI+Ak0CTQI+AkYCTgJKAkICTgJCAkwCTwJMAksCUAJJAkgCUAJIAkcCUAJHAlECUQJHAkoCTwJOAkwCTwJLAlICUwJNAlQCTQJGAkkCTQJJAlQCVAJJAlUCVgJKAk4CTwJSAlcCUgJLAkQCWAJEAkUCWQJFAk0CWQJNAlMCVgJOAloCWgJOAk8CVwJSAlsCXAJSAkQCXAJEAl0CXgJTAlQCVQJJAl8CXwJJAlACYAJXAlsCWwJSAmECYQJSAlwCWAJFAlkCWQJTAl4CXgJUAlUCYgJRAkoCVwJaAk8CYQJcAl0CXQJEAlgCWQJeAmMCZAJeAlUCYgJKAlYCZQJWAloCZgJdAlgCZwJYAlkCaAJZAmMCaAJjAmkCYwJeAmQCXwJQAmoCagJQAlECagJRAmICawJaAmwCbAJaAlcCbQJgAm4CbgJgAm8CbwJgAlsCbwJbAnACcAJbAmECYQJdAnECcQJdAmYCZgJYAmcCaAJnAlkCagJiAnICagJzAl8CXwJkAlUCZAJ0AmMCYwJ0AnUCZAJfAnYCdgJfAi0CLQJfAnMCawJlAloCbQJXAmACdwJvAnACcAJhAnECZgJnAngCeAJnAmgCcwJqAnICMAJiAlYCMAJWAmUCeQJsAlcCeQJXAm0CegJxAmYCewJoAmkCewJpAnwCfAJpAnUCdQJpAmMCdAJkAnYCMAJzAn0CfgJyAmICfgJiAjACfwJuAoACgAJuAm8CgAJvAncCdwJwAoECgQJwAnECegJmAngCeAJoAnsCggJ1AnQCggJ0AoMCgwJ0AnYChAItAnMChAJzAi8CfQJzAg8CfgIwAn0CfgJ9AoUCfgKFAhEChQJ9AhICDwJzAnICEQKFAhICDwJyAgwCDAJyAn4CDAJ+AgcCBwJ+AhECEgIPAhACDwISAn0ChgKHAogCiQKGAooCigKGAogCiwKIAocCjAKJAooCjQKLAo4CjwKKApACigKIApECiAKLAo0CkgKOAosCkgKLAocChwKGApMCkwKGAokClAKJAowCkAKKApUCkQKIAo0CjQKWApECkQKVAooClwKQApUCmAKOApICkgKHApMCjwKMAooCkAKNApkCmQKNAo4CkAKZAo8CjAKPApQCiQKUApoCiQKaApMCjgKYApkCkwKbApICkgKbApgCmQKcAo8CjwKcApQClAKdApoCmwKeApgClAKcAp0CngKfApgCmAKfAqACmAKgApkCmQKgApwCkwKeApsCnwKhAqACnAKgAp0CkwKaAp4CogKfAp4CogKeApoCowKdAqACowKgAqQCpAKgAqECoQKfAqUCmgKdAqMCmgKjAqICogKmAp8CnwKmAqUCowKkAqICpwKmAqICpwKiAqQCpAKhAqgCqAKhAqkCpAKoAqcCpgKnAqoCpgKqAqUCpQKqAqsCpQKpAqECpQKrAqkCqgKnAqwCrAKnAqgCqwKtAqkCrAKoAqkCrAKuAqoCrAKpAq8CrQKrAqoCrQKvAqkCsAKuAqwCsAKsAq8CrQKqArECsAKqAq4CsgKtArECqgKwArMCqgKzArECrQKyAq8CtAKyArECsgK1Aq8CtgKyArQCtwK4ArECuQKxArMCuAKwAq8CugK0ArECugKxArgCrwK7ArgCuwKvArUCugK2ArQCuwK6ArgCuwK1ArwCvQK1ArICvQKyAr4CvgKyArYCuwK8AroCvAK1Ar0CvgK2AroCvgK6Ar8CvwK6AsACwAK6ArwCvgLBAr0CvQLCAsMCvQLDArwCwAK8AsMCwwLCAsQCwwLFAsYCwwLGAsACwALGAr8CvwKAAscCvwLHAr4CwQLIAr0CvQLIAsICwgLJAsoCgAJ3AscCxwJ3AoECewJ8AsoCywJ1AoICgwJ2Ai0CLwJzAjACzAIwAmUCeQJrAmwCbQJuAn8CvwJ/AoACfwK/AsYCxQLDAsQCewLKAskCewLJAngCeALJAs0CeALNAnoCcQJ6As4CcQLOAoECzwJ6As0CzQLJAtACzQLQAs8CegLPAs4CzgLRAoECgQLSAscCxwLSAr4C0gKBAtEC0ALJAsICwgLIAtACzwLTAs4CzgLTAtQCzgLUAtUCzgLVAtEC1gLPAsgCyALPAtACzwLWAtcCzwLXAtMC1QLUApECyALBAr4CvgLSAsgCyALSAtYC0gLRAtYC0QLVAtYC1gLVAtcC1ALTApECkQKWAtUC0wLXApcC0wKXApUC0wKVApEC1wLVApcCjQKQAtUC1QKQApcC1QKWAo0CMALMAiwCLQKEAi8CLQImAisCdQLLAsoCdQLKAnwC2ALLAoIC2AKCAtkC2QKCAoMC2QKDAisCKwKDAi0CKwLaAtkC2QLbAtgCywLcAsoC3ALLAtgCbQLYAtsCawLZAtoCKwIsAswCKwLMAtoC2gLMAmsCzAJlAmsC2QJrAnkC2QJ5AtsC2wJ5Am0CfwLGAt0CxALCAsoCxALKAtwC3QLcAtgC3QLYAt4C3gLYAm0C3gJtAn8C3gJ/At0CxALcAt0C3QLGAt8C3wLGAsUCxQLEAuAC3wLFAuEC4QLFAuACxALdAuIC4gLdAuMC4wLdAt8C4QLkAuUC4QLlAt8C3wLlAuYC5gLlAucC4ALEAuIC4wLoAuIC3wLoAuMC5wLlAuQC4ALiAukC6QLiAugC6gLgAukC6wLmAucC7ALnAuQC6ALfAu0C7gLhAuAC7gLgAuoC6QLoAu0C7QLfAuYC7wLmAusC7wLrAvAC8ALrAucC8ALnAvEC8QLnAuwC5ALhAu4C8gLuAuoC8wLqAukC8AKzAu8C9ALvArMC9QLkAu4C8gLqAvMC8wLpAvYC9gLpAu0C9wL0ArMC9wKzArAC7ALkAvUC9QL3ArAC8QLsAvUC8wL2AvIC9gL4AvIC+AL2Au0C8gL4Au4C+ALtAuYC7gL4AvcC7gL3AvUC8AK5ArMCsALxAvUC+ALmAu8C+ALvAvcC9AL3Au8CtwKwArgCtwKxAvAC8AKxArkCtwLwAvECtwLxArAC+QL6AvsC+wL6AvwC/AL6Av0C/gL9AvoC/gL6Av8C/wL6AgADAAP6AgEDAQP6AvkCAgP8Av0CAgP9AgMD/QL+AgQDBAP+Av8CBQMAAwEDBQMBAwYDAQP5AgcDBwP5AggDCAP5AvsCCAP7AgkDCQP7AvwCAQMHAwYDBgMHAwoDCgMHAwsDCwMHAwwDDAMHAwgDDAMIAwkDDQMJA/wCDQP8AgIDAgMDAw4DAgMOAw0DDQMOAw8DDQMPAwkDCQMPAxADCQMQAwwDDAMQAxEDDAMRAwsDEgMRAxADEgMQAxMDEwMQAw8DFAMPAw4DDwMUAxMDFQMUAw4DFQMOAwMDAwP9AhYDFgP9AgQDBAP/AhcDFwP/AgADFwMAAwUDBQMGAwoDCwMRAxgDGAMRAxIDGQMTAxQDGQMUAxUDGQMVAxoDGwMaAxUDGwMVAwMDGwMDAxwDGwMcAxoDHAMDAxYDGgMcAx0DHQMcAxYDHQMWAwQDHQMEAx4DHgMEAxcDHQMeAx8DHQMfAxoDGgMfAxkDGQMfAyADGQMgAxMDEwMgAxIDEgMgAyEDEgMhAxgDIAMfAx4DIAMeAyIDIgMeAxcDFwMFAxgDGAMFAwoDGAMKAwsDGAMhAxcDFwMhAyIDIgMhAyADIwMkAyUDJQMkAyYDJgMkAycDKAMnAyQDKAMkAykDKQMkAyoDKgMkAysDKwMkAyMDLAMmAycDLAMnAy0DJwMoAy4DLgMoAy8DLwMoAykDLwMpAyoDMAMqAysDMAMrAzEDKwMjAzIDMgMjAzMDMwMjAyUDMwMlAyYDMwM0AzIDKwMyAzEDMQMyAzUDNQMyAzYDNgMyAzcDNwMyAzQDNAMzAzgDOAMzAyYDOAMmAywDLAMtAzkDLAM5AzgDOAM5AzoDOAM6AzQDNAM6AzsDNAM7AzcDNwM7AzwDNwM8AzYDPQM8AzsDPQM7Az4DPgM7AzoDPwM6AzkDOgM/Az4DQAM/AzkDQAM5Ay0DLQMnA0EDQQMnAy4DLwMqA0IDQgMqAzADMAMxAzUDMAM1AzYDNgM8A0MDQwM8Az0DRAM+Az8DRAM/A0ADRANAA0UDRgNFA0ADRgNAAy0DRgMtA0cDRgNHA0UDRwMtA0EDRQNHA0gDSANHA0EDSANBAy4DSAMuAy8DSAMvA0kDSQMvA0IDSANJA0oDSANKA0UDRQNKA0sDRQNLA0QDRANLAz4DPgNLAz0DPQNLA0wDPQNMA0MDTANLA0oDSgNJA00DTQNJA0IDQgMwA0MDQwMwAzYDQwNMA0IDQgNMA00DTQNMA0oDTgNPA1ADUANPA1EDUANSA04DUwNOA1IDUANUA1IDUgNUA1UDTgNTA1YDVANXA1gDVANYA1UDVQNZA1IDUgNaA1MDVgNTA1sDWQNaA1IDWQNVA1gDUwNaA1sDWwNcA1YDVgNcA10DWQNYA14DWQNeA1oDXwNbA1oDXwNaA14DVwNgA1gDXwNhA1sDWwNiA1wDYwNdA2IDYgNdA1wDYgNbA2EDZANhA18DZANfA14DZQNeA1gDZQNYA2ADZgNgA1cDZwNjA2IDaANiA2EDaANhA2QDaQNkA14DaQNeA2UDZgNqA2sDZgNrA2ADYANrA2wDYANsA2UDZANpA20DZANtA2gDYgNoA24DYgNuA2cDbwNnA24DcANtA2kDcANpA2UDcANlA2wDcQNyA3MDdAN1A3YDdQN3A3gDeAN3A3kDeAN5A3MDcwN5A3EDcgNxA3oDcgN6A3sDdQN0A3cDdwN0A3wDegN9A3sDfQN6A34DfgN6A3EDfwNxA3kDdwN8A4ADdwOAA3kDcQN/A34DewN9A4EDfwN5A4ADggOAA3wDggODA4ADgwN/A4ADgwOEA38DhQOBA30DhgN9A34DhAODA4cDfgN/A4gDfgOIA4YDfQOGA4UDiQOIA38DiQN/A4QDgQOFA4oDhAOHA4sDiwOJA4QDjAONA44DjgOPA5ADjgOQA4wDjQORA5IDkwORA4wDjAORA40DkAOPA5QDlAOPA5UDjAOQA5YDkAOUA5cDkAOYA5YDlgOTA4wDlAOZA5cDkwOWA5oDmwOQA5cDmAOcA5YDnQOaA5YDmwOcA5gDmwOYA5ADlwOZA54DlwOeA58DlwOfA5sDlgOcA50DnwOeA6ADnQOcA6EDmwOfA6IDmwOiA6MDmwOjA5wDpAOhA5wDpAOcA6MDogOfA6ADpQOgA54DoQOkA6YDpgOkA6cDqAOpA6oDqwOsA60DqwOtA6oDqgOtA6gDqQOoA64DqQOuA68DrwOuA7ADrAOxA60DrQOxA7IDqAOtA7MDqAOzA7QDqAO0A64DrgO0A7UDrgO1A7ADsgOzA60DsQO2A7IDtwO4A7kDugO5A7sDugO7A7wDuQO6A7cDuAO3A70DvQO3A74DvQO+A78DvwO+A8ADvwPAA8EDugPCA7cDtwPDA74DwAPEA8EDxQPCA7oDugO8A8UDwAO+A8YDwAPGA8QDtwPCA8MDvgPDA8YDxgPHA8QDyAPEA8cDyQPKA8sDzAPLA80DzAPNA84DzgPNA88D0APRA9ID0wPSA9QD1APVA9MDzwPRA9YDywPMA8kD1wPOA88D1wPPA9YD2APWA9ED2APRA9AD0APSA9MD2QPWA9gD2QPYA9oD2gPYA9AD2wPTA9UD0wPcA9AD1gPZA9cDzAPdA8kD3QPMA9cD1wPMA84D3gPXA9kD2gPQA9wD2wPcA9MD3wPdA9cD3wPXA94D3gPZA+AD4APZA9oD2wPhA9wD3gPgA+IDyQPdA+MD4wPdA98D4gPfA94D4APaA+QD5APaA9wD3APhA+QD3wPiA+MD5APiA+AD4QPlA+QD4gPkA+YD4gPmA+MD4wPmA+cD5wPmA+QD5wPkA+UD6APpA+oD6APqA+sD6wPqA+wD6wPsA+0D7QPsA+4D7QPuA+8D7wPuA/AD7wPwA/ED8QPwA/ID8QPyA/MD8wPyA/QD8wP0A/UD9QP0A/YD9QP2A/cD9QP3A/gD+AP3A/kD+AP5A/oD+wP8A/0D+wP9A/4D/gP9A/8D/gP/AwAEAQQCBAMEAQQDBAQEBAQDBAUEBAQFBAYEBwQIBAkEBwQJBAoECgQJBAsECgQLBAwEDQQOBA8EDQQPBBAEDwQOBBEEEQQOBBIEEQQSBBMEEwQSBBQEFAQSBBUEFAQVBBYEFgQVBBcEFgQXBBgEGAQXBBkEGQQXBBoEGQQaBBsEGwQaBBwEGwQcBB0EHQQcBB4EHgQcBB8EHgQfBCAEIAQfBCEEIgQjBCQEIgQkBCUEJAQjBCYEJgQjBCcEKAQpBCoEKAQqBCsEKgQpBCwELAQpBC0ELgQvBDAELgQwBDEEMAQvBDIEMgQvBDMENAQ1BDYENAQ2BDcENgQ1BDgEOAQ1BDkEOAQ5BDoEOgQ5BDsEOgQ7BDwEPAQ7BD0EPAQ9BD4EPgQ9BD8EPgQ/BEAEQAQ/BEEEQgRDBEQEQgREBEUERQREBEYERQRGBEcERwRGBEgERwRIBEkESQRIBEoESQRKBEsESwRKBEwESwRMBE0ETQRMBE4ETQROBE8EUARRBFIEUARSBFMEUwRSBFQEUwRUBFUEVQRUBFYEVQRWBFcEVwRWBFgEVwRYBFkEWQRYBFoEWQRaBFsEWwRaBFwEWwRcBF0EXQRcBF4EXQReBF8EXwReBGAEXwRgBGEEYQRgBGIEYQRiBGMEYwRiBGQEYwRkBGUEZQRkBGYEZQRmBGcEZwRmBGgEZwRoBGkEaQRoBGoEaQRqBGsEawRqBGwEawRsBG0EbQRsBG4EbQRuBG8EbwRuBHAEbwRwBHEEcQRwBHIEcQRyBHMEcwRyBHQEcwR0BHUEdQR0BHYEdQR2BHcEdwR2BHgEdwR4BHkE`,fb=`AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMCAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgIC`,pb=1.48,mb=e=>Uint8Array.from(atob(e),e=>e.charCodeAt(0)).buffer,hb=class{mesh;clear;seen;m=new G;q=new pn;e=new _r(0,0,0,`YXZ`);p=new U;one=new U(1,1,1);c=new K;constructor(e,t,n){let r=r=>{let i=function(){let e=new Int16Array(mb(ub)),t=new Uint16Array(mb(db)),n=[],r=[],i=Array.from(t),a=[[1,1,1],[.02,.024,.035],[1,.02,.01],[.9,.9,.8]];new Uint8Array(mb(fb)).forEach((t,i)=>{n.push(e[i*3]/1e3,e[i*3+1]/1e3,e[i*3+2]/1e3),r.push(...a[t])});let o=(e,t)=>{let a=e.getAttribute(`position`),o=n.length/3;for(let e=0;e<a.count;e++)n.push(a.getX(e),a.getY(e),a.getZ(e)),r.push(t,t,t);for(let t=0;t<e.index.count;t++)i.push(o+e.index.getX(t));e.dispose()};for(let[e,t]of[[-.62,.9],[.62,.9],[-.62,-.9],[.62,-.9]]){o(new au(.27,.27,.2,16).rotateZ(Math.PI/2).translate(e,.27,t),.02);for(let n=0;n<5;n++)o(new iu(.2,1,n*1.2566,.62).rotateY(Math.sign(e)*Math.PI/2).translate(e+Math.sign(e)*.103,.27,t),.42)}let s=r.length;o(new su(2,3.5,4,4).rotateX(-Math.PI/2).translate(0,.035,0),.008);for(let e=0;e<25;e++)(e%5==0||e%5==4||e<5||e>19)&&r.fill(0,s+e*3,s+e*3+3);let c=new go;c.setAttribute(`position`,new q(n,3)),c.setAttribute(`color`,new q(r,3)),c.setIndex(i);let l=C4(c,.6);return c.dispose(),l.scale(pb,pb,pb)}();i.setAttribute(`seen`,new gc(new Float32Array(t).fill(1),1).setUsage(vt));let a=new wc(i,e.crowd(r),t);return a.instanceMatrix.setUsage(vt),a.frustumCulled=!1,a.castShadow=n&&!r,a.receiveShadow=!0,a.layers.set(1),a.count=0,a};this.mesh=r(!1),this.clear=r(!0),this.seen=this.clear.geometry.getAttribute(`seen`)}place(e,t,n,r,i){let a=0,o=0,s=e=>(e.rival.car.x-e.side*Math.cos(e.rival.car.heading)-r.x)**2+(e.rival.car.z+e.side*Math.sin(e.rival.car.heading)-r.z)**2;for(let c of e.slice().sort((e,t)=>s(t)-s(e))){let{car:e,prev:s}=c.rival;if(c.racer.kind===`best`||a+o===this.seen.count)continue;let l=e.x-s.x,u=e.z-s.z,d=Math.hypot(l,u),f=d>4?1:t,p=1-fn.smoothstep(e.steps,30,420),m=c.side*(.35+.65*p),h=c.back*p,g=Math.sin(e.heading),_=Math.cos(e.heading);this.p.set(s.x+l*f-_*m-g*h,s.y+(e.y-s.y)*f,s.z+u*f+g*m-_*h),d>.05&&d<4&&(c.pitch+=(Math.atan2(s.y-e.y,d)-c.pitch)*(1-Math.exp(-i*10)));let v=Math.hypot(this.p.x-n.x,this.p.y-n.y,this.p.z-n.z),y=e.finishMs?1-fn.smoothstep(e.steps-e.finishMs*.06,60,150):1,b=fn.smoothstep(v,1.6,4.5)*fn.smoothstep(this.p.distanceTo(r),5,9)*y;if(b<.02)continue;this.q.setFromEuler(this.e.set(c.pitch,e.heading,0));let x=b>.98,S=x?this.mesh:this.clear,C=x?a++:o++;S.setMatrixAt(C,this.m.compose(this.p,this.q,this.one)),S.setColorAt(C,this.c.setHex(c.racer.color)),x||this.seen.setX(C,b)}this.mesh.count=a,this.clear.count=o,this.seen.needsUpdate=!0;for(let e of[this.mesh,this.clear])e.instanceMatrix.needsUpdate=!0,e.instanceColor&&(e.instanceColor.needsUpdate=!0)}},gb=new G,_b=class e{constructor(e){e||={},this.zNear=e.webGL===!0?-1:0,this.zFar=1,this.vertices={near:[new U,new U,new U,new U],far:[new U,new U,new U,new U]},e.projectionMatrix!==void 0&&this.setFromProjectionMatrix(e.projectionMatrix,e.maxFar||1e4),e.reversedDepth===!0&&(this.zNear=1,this.zFar=0)}setFromProjectionMatrix(e,t){let n=this.zNear,r=this.zFar,i=e.elements[11]===0;return gb.copy(e).invert(),this.vertices.near[0].set(1,1,n),this.vertices.near[1].set(1,-1,n),this.vertices.near[2].set(-1,-1,n),this.vertices.near[3].set(-1,1,n),this.vertices.near.forEach(function(e){e.applyMatrix4(gb)}),this.vertices.far[0].set(1,1,r),this.vertices.far[1].set(1,-1,r),this.vertices.far[2].set(-1,-1,r),this.vertices.far[3].set(-1,1,r),this.vertices.far.forEach(function(e){e.applyMatrix4(gb);let n=Math.abs(e.z);i?e.z*=Math.min(t/n,1):e.multiplyScalar(Math.min(t/n,1))}),this.vertices}split(t,n){for(;t.length>n.length;)n.push(new e);n.length=t.length;let r=this.vertices.near[0].z,i=this.vertices.far[0].z;for(let e=0;e<t.length;e++){let a=n[e];if(e===0)for(let e=0;e<4;e++)a.vertices.near[e].copy(this.vertices.near[e]);else{let n=(t[e-1]*i-r)/(i-r);for(let e=0;e<4;e++)a.vertices.near[e].lerpVectors(this.vertices.near[e],this.vertices.far[e],n)}if(e===t.length-1)for(let e=0;e<4;e++)a.vertices.far[e].copy(this.vertices.far[e]);else{let n=(t[e]*i-r)/(i-r);for(let e=0;e<4;e++)a.vertices.far[e].lerpVectors(this.vertices.near[e],this.vertices.far[e],n)}}}toSpace(e,t){for(let n=0;n<4;n++)t.vertices.near[n].copy(this.vertices.near[n]).applyMatrix4(e),t.vertices.far[n].copy(this.vertices.far[n]).applyMatrix4(e)}},vb={lights_fragment_begin:`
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

		// Iridescence F0 approximation
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );

	}

#endif

#ifdef STANDARD

	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );

	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;

	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )

		// Multi-scattering energy compensation for direct lighting
		// Based on "Practical Multiple Scattering Compensation for Microfacet Models"
		// https://blog.selfshadow.com/publications/turquin/ms_comp_final.pdf

		// Energy of the single-scattering lobe in a white furnace ( F0 = F90 = 1 )
		float EssMs = material.dfg.x + material.dfg.y;

		// Compensate for the energy lost to multiple scattering, tinting the added term by F0 ( equation 16 )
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

  		// spot lights are ordered [shadows with maps, shadows without maps, maps without shadows, none]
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

#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct ) && defined( USE_CSM ) && defined( CSM_CASCADES )

	DirectionalLight directionalLight;
	float linearDepth = (vViewPosition.z) / (shadowFar - cameraNear);
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif

	#if defined( USE_SHADOWMAP ) && defined( CSM_FADE )
		vec2 cascade;
		float cascadeCenter;
		float closestEdge;
		float margin;
		float csmx;
		float csmy;

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

			directionalLight = directionalLights[ i ];
			getDirectionalLightInfo( directionalLight, directLight );

			#if ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
				// NOTE: Depth gets larger away from the camera.
				// cascade.x is closer, cascade.y is further
				cascade = CSM_cascades[ i ];
				cascadeCenter = ( cascade.x + cascade.y ) / 2.0;
				closestEdge = linearDepth < cascadeCenter ? cascade.x : cascade.y;
				margin = 0.25 * pow( closestEdge, 2.0 );
				csmx = cascade.x - margin / 2.0;
				csmy = cascade.y + margin / 2.0;
				if( linearDepth >= csmx && ( linearDepth < csmy || UNROLLED_LOOP_INDEX == CSM_CASCADES - 1 ) ) {

					float dist = min( linearDepth - csmx, csmy - linearDepth );
					float ratio = clamp( dist / margin, 0.0, 1.0 );

					vec3 prevColor = directLight.color;
					directionalLightShadow = directionalLightShadows[ i ];
					directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;

					bool shouldFadeLastCascade = UNROLLED_LOOP_INDEX == CSM_CASCADES - 1 && linearDepth > cascadeCenter;
					directLight.color = mix( prevColor, directLight.color, shouldFadeLastCascade ? ratio : 1.0 );

					ReflectedLight prevLight = reflectedLight;
					RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

					bool shouldBlend = UNROLLED_LOOP_INDEX != CSM_CASCADES - 1 || UNROLLED_LOOP_INDEX == CSM_CASCADES - 1 && linearDepth < cascadeCenter;
					float blendRatio = shouldBlend ? ratio : 1.0;

					reflectedLight.directDiffuse = mix( prevLight.directDiffuse, reflectedLight.directDiffuse, blendRatio );
					reflectedLight.directSpecular = mix( prevLight.directSpecular, reflectedLight.directSpecular, blendRatio );
					reflectedLight.indirectDiffuse = mix( prevLight.indirectDiffuse, reflectedLight.indirectDiffuse, blendRatio );
					reflectedLight.indirectSpecular = mix( prevLight.indirectSpecular, reflectedLight.indirectSpecular, blendRatio );

				}
			#endif

		}
		#pragma unroll_loop_end
	#elif defined (USE_SHADOWMAP)

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {

			directionalLight = directionalLights[ i ];
			getDirectionalLightInfo( directionalLight, directLight );

			#if ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )

				directionalLightShadow = directionalLightShadows[ i ];
				if(linearDepth >= CSM_cascades[UNROLLED_LOOP_INDEX].x && linearDepth < CSM_cascades[UNROLLED_LOOP_INDEX].y) directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;

				if(linearDepth >= CSM_cascades[UNROLLED_LOOP_INDEX].x && (linearDepth < CSM_cascades[UNROLLED_LOOP_INDEX].y || UNROLLED_LOOP_INDEX == CSM_CASCADES - 1)) RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

			#endif

		}
		#pragma unroll_loop_end

	#elif ( NUM_DIR_LIGHT_SHADOWS > 0 )
		// note: no loop here - all CSM lights are in fact one light only
		getDirectionalLightInfo( directionalLights[0], directLight );
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

	#endif

	#if ( NUM_DIR_LIGHTS > NUM_DIR_LIGHT_SHADOWS)
		// compute the lights not casting shadows (if any)

		#pragma unroll_loop_start
		for ( int i = NUM_DIR_LIGHT_SHADOWS; i < NUM_DIR_LIGHTS; i ++ ) {

			directionalLight = directionalLights[ i ];

			getDirectionalLightInfo( directionalLight, directLight );

			RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );

		}
		#pragma unroll_loop_end

	#endif

#endif


#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct ) && !defined( USE_CSM ) && !defined( CSM_CASCADES )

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

	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );

	#if ( NUM_HEMI_LIGHTS > 0 )

		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {

			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );

		}
		#pragma unroll_loop_end

	#endif

	#ifdef USE_LIGHT_PROBES_GRID

		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		irradiance += getLightProbeGridIrradiance( probeWorldPos, probeWorldNormal );

	#endif

#endif

#if defined( RE_IndirectSpecular )

	// Same lookups as the environment map in lights_fragment_maps
	#ifdef USE_ANISOTROPY

		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );

	#else

		vec3 radianceNormal = geometryNormal;

	#endif

	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );

	#ifdef USE_RETROREFLECTION

		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );

	#endif

	vec3 clearcoatRadiance = vec3( 0.0 );

	#ifdef USE_CLEARCOAT

		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );

	#endif

#endif
`,lights_pars_begin:`
#if defined( USE_CSM ) && defined( CSM_CASCADES )
uniform vec2 CSM_cascades[CSM_CASCADES];
uniform float cameraNear;
uniform float shadowFar;
#endif
	`+J.lights_pars_begin},yb=new G,bb=new _b({webGL:!0}),xb=new U,Sb=new U,Cb=new sa,wb=[],Tb=[],Eb=new G,e8=new G,t8=new U(0,1,0),n8=class{constructor(e){this.camera=e.camera,this.parent=e.parent,this.cascades=e.cascades||3,this.maxFar=e.maxFar||1e5,this.mode=e.mode||`practical`,this.shadowMapSize=e.shadowMapSize||2048,this.shadowBias=e.shadowBias||1e-6,this.lightDirection=e.lightDirection||new U(1,-1,1).normalize(),this.lightIntensity=e.lightIntensity||3,this.lightNear=e.lightNear||1,this.lightFar=e.lightFar||2e3,this.lightMargin=e.lightMargin||200,this.customSplitsCallback=e.customSplitsCallback,this.fade=!1,this.mainFrustum=new _b({webGL:!0}),this.frustums=[],this.breaks=[],this.lights=[],this.shaders=new Map,this._createLights(),this.updateFrustums(),this._injectInclude()}_createLights(){for(let e=0;e<this.cascades;e++){let e=new Sf(0xffffff,this.lightIntensity);e.castShadow=!0,e.shadow.mapSize.width=this.shadowMapSize,e.shadow.mapSize.height=this.shadowMapSize,e.shadow.camera.near=this.lightNear,e.shadow.camera.far=this.lightFar,e.shadow.bias=this.shadowBias,this.parent.add(e),this.parent.add(e.target),this.lights.push(e)}}_initCascades(){let e=this.camera;e.updateProjectionMatrix(),this.mainFrustum.setFromProjectionMatrix(e.projectionMatrix,this.maxFar),this.mainFrustum.split(this.breaks,this.frustums)}_updateShadowBounds(){let e=this.frustums;for(let t=0;t<e.length;t++){let e=this.lights[t].shadow.camera,n=this.frustums[t],r=n.vertices.near,i=n.vertices.far,a=i[0],o;o=a.distanceTo(i[2])>a.distanceTo(r[2])?i[2]:r[2];let s=a.distanceTo(o);if(this.fade){let e=this.camera,t=Math.min(e.far,this.maxFar),r=.25*(n.vertices.far[0].z/(t-e.near))**2*(t-e.near);s+=r}e.left=-s/2,e.right=s/2,e.top=s/2,e.bottom=-s/2,e.updateProjectionMatrix()}}_getBreaks(){let e=this.camera,t=Math.min(e.far,this.maxFar);switch(this.breaks.length=0,this.mode){case`uniform`:n(this.cascades,e.near,t,this.breaks);break;case`logarithmic`:r(this.cascades,e.near,t,this.breaks);break;case`practical`:i(this.cascades,e.near,t,.5,this.breaks);break;case`custom`:this.customSplitsCallback===void 0&&console.error(`CSM: Custom split scheme callback not defined.`),this.customSplitsCallback(this.cascades,e.near,t,this.breaks)}function n(e,t,n,r){for(let i=1;i<e;i++)r.push((t+(n-t)*i/e)/n);r.push(1)}function r(e,t,n,r){for(let i=1;i<e;i++)r.push(t*(n/t)**(i/e)/n);r.push(1)}function i(e,t,i,a,o){wb.length=0,Tb.length=0,r(e,t,i,Tb),n(e,t,i,wb);for(let t=1;t<e;t++)o.push(fn.lerp(wb[t-1],Tb[t-1],a));o.push(1)}}update(){let e=this.camera,t=this.frustums;Eb.lookAt(Sb,this.lightDirection,t8),e8.copy(Eb).invert();for(let n=0;n<t.length;n++){let r=this.lights[n],i=r.shadow.camera,a=(i.right-i.left)/this.shadowMapSize,o=(i.top-i.bottom)/this.shadowMapSize;yb.multiplyMatrices(e8,e.matrixWorld),t[n].toSpace(yb,bb);let s=bb.vertices.near,c=bb.vertices.far;Cb.makeEmpty();for(let e=0;e<4;e++)Cb.expandByPoint(s[e]),Cb.expandByPoint(c[e]);Cb.getCenter(xb),xb.z=Cb.max.z+this.lightMargin,xb.x=Math.floor(xb.x/a)*a,xb.y=Math.floor(xb.y/o)*o,xb.applyMatrix4(Eb),r.position.copy(xb),r.target.position.copy(xb),r.target.position.x+=this.lightDirection.x,r.target.position.y+=this.lightDirection.y,r.target.position.z+=this.lightDirection.z}}_injectInclude(){J.lights_fragment_begin=vb.lights_fragment_begin,J.lights_pars_begin=vb.lights_pars_begin}setupMaterial(e){e.defines=e.defines||{},e.defines.USE_CSM=1,e.defines.CSM_CASCADES=this.cascades,this.fade&&(e.defines.CSM_FADE=``);let t=[],n=this,r=this.shaders;e.onBeforeCompile=function(i){let a=Math.min(n.camera.far,n.maxFar);n._getExtendedBreaks(t),i.uniforms.CSM_cascades={value:t},i.uniforms.cameraNear={value:n.camera.near},i.uniforms.shadowFar={value:a},r.set(e,i)},r.set(e,null)}_updateUniforms(){let e=Math.min(this.camera.far,this.maxFar);this.shaders.forEach(function(t,n){if(t!==null){let n=t.uniforms;this._getExtendedBreaks(n.CSM_cascades.value),n.cameraNear.value=this.camera.near,n.shadowFar.value=e}!this.fade&&`CSM_FADE`in n.defines?(delete n.defines.CSM_FADE,n.needsUpdate=!0):this.fade&&!(`CSM_FADE`in n.defines)&&(n.defines.CSM_FADE=``,n.needsUpdate=!0)},this)}_getExtendedBreaks(e){for(;e.length<this.breaks.length;)e.push(new H);e.length=this.breaks.length;for(let t=0;t<this.cascades;t++){let n=this.breaks[t],r=this.breaks[t-1]||0;e[t].x=r,e[t].y=n}}updateFrustums(){this._getBreaks(),this._initCascades(),this._updateShadowBounds(),this._updateUniforms()}remove(){for(let e=0;e<this.lights.length;e++)this.parent.remove(this.lights[e].target),this.parent.remove(this.lights[e])}dispose(){let e=this.shaders;e.forEach(function(e,t){delete t.onBeforeCompile,delete t.defines.USE_CSM,delete t.defines.CSM_CASCADES,delete t.defines.CSM_FADE,e!==null&&(delete e.uniforms.CSM_cascades,delete e.uniforms.cameraNear,delete e.uniforms.shadowFar),t.needsUpdate=!0}),e.clear()}},r8=class extends go{constructor(e=new Es,t=new U,n=new _r,r=new U(1,1,1)){super();let i=[],a=[],o=[],s=new U,c=new W().getNormalMatrix(e.matrixWorld),l=new G;l.makeRotationFromEuler(n),l.setPosition(t);let u=new G;u.copy(l).invert(),function(){let t=[],n=new U,c=new U,u=e.geometry,p=u.attributes.position,m=u.attributes.normal;if(u.index!==null){let e=u.index;for(let r=0;r<e.count;r++)n.fromBufferAttribute(p,e.getX(r)),m?(c.fromBufferAttribute(m,e.getX(r)),d(t,n,c)):d(t,n)}else{if(p===void 0)return;for(let e=0;e<p.count;e++)n.fromBufferAttribute(p,e),m?(c.fromBufferAttribute(m,e),d(t,n,c)):d(t,n)}t=f(t,s.set(1,0,0)),t=f(t,s.set(-1,0,0)),t=f(t,s.set(0,1,0)),t=f(t,s.set(0,-1,0)),t=f(t,s.set(0,0,1)),t=f(t,s.set(0,0,-1));for(let e=0;e<t.length;e++){let n=t[e];o.push(.5+n.position.x/r.x,.5+n.position.y/r.y),n.position.applyMatrix4(l),i.push(n.position.x,n.position.y,n.position.z),n.normal!==null&&a.push(n.normal.x,n.normal.y,n.normal.z)}}(),this.setAttribute(`position`,new q(i,3)),this.setAttribute(`uv`,new q(o,2)),a.length>0&&this.setAttribute(`normal`,new q(a,3));function d(t,n,r=null){n.applyMatrix4(e.matrixWorld),n.applyMatrix4(u),r?(r.applyNormalMatrix(c),t.push(new i8(n.clone(),r.clone()))):t.push(new i8(n.clone()))}function f(e,t){let n=[],i=.5*Math.abs(r.dot(t));for(let r=0;r<e.length;r+=3){let a,o,s,c,l=e[r+0].position.dot(t)-i,u=e[r+1].position.dot(t)-i,d=e[r+2].position.dot(t)-i,f=l>0,m=u>0,h=d>0;switch(+!!f+ +!!m+ +!!h){case 0:n.push(e[r]),n.push(e[r+1]),n.push(e[r+2]);break;case 1:if(f&&(a=e[r+1],o=e[r+2],s=p(e[r],a,t,i),c=p(e[r],o,t,i)),m){a=e[r],o=e[r+2],s=p(e[r+1],a,t,i),c=p(e[r+1],o,t,i),n.push(s),n.push(o.clone()),n.push(a.clone()),n.push(o.clone()),n.push(s.clone()),n.push(c);break}h&&(a=e[r],o=e[r+1],s=p(e[r+2],a,t,i),c=p(e[r+2],o,t,i)),n.push(a.clone()),n.push(o.clone()),n.push(s),n.push(c),n.push(s.clone()),n.push(o.clone());break;case 2:f||(a=e[r].clone(),o=p(a,e[r+1],t,i),s=p(a,e[r+2],t,i),n.push(a),n.push(o),n.push(s)),m||(a=e[r+1].clone(),o=p(a,e[r+2],t,i),s=p(a,e[r],t,i),n.push(a),n.push(o),n.push(s)),h||(a=e[r+2].clone(),o=p(a,e[r],t,i),s=p(a,e[r+1],t,i),n.push(a),n.push(o),n.push(s))}}return n}function p(e,t,n,r){let i=e.position.dot(n)-r,a=i/(i-(t.position.dot(n)-r)),o=new U(e.position.x+a*(t.position.x-e.position.x),e.position.y+a*(t.position.y-e.position.y),e.position.z+a*(t.position.z-e.position.z)),s=null;return e.normal!==null&&t.normal!==null&&(s=new U(e.normal.x+a*(t.normal.x-e.normal.x),e.normal.y+a*(t.normal.y-e.normal.y),e.normal.z+a*(t.normal.z-e.normal.z))),new i8(o,s)}}},i8=class{constructor(e,t=null){this.position=e,this.normal=t}clone(){let e=this.position.clone(),t=this.normal===null?null:this.normal.clone();return new this.constructor(e,t)}},a8={felt:{name:`FELT`,what:`3D casino`,url:`https://playfelt.onrender.com/play/?from=sunlap`},rarefy:{name:`Rarefy`,what:`Trivia`,url:`https://playrarefy.onrender.com/play/?from=sunlap`}},o8=[`boards`,`car`,`load`,`finish`],s8=(e,t)=>typeof e==`string`?e.trim().slice(0,t):``,c8=(e,t)=>typeof e==`string`&&/^#[0-9a-f]{6}$/i.test(e)?e:t,l8=e=>{try{let t=new URL(s8(e,400));return t.protocol===`https:`?t.href:``}catch{return``}};function u8(e,t){let n=e?.sponsors;return Array.isArray(n)?n.flatMap(e=>{let n=s8(e?.name,24);if(!e||!n)return[];let[r,i]=[s8(e.from,10),s8(e.to,10)];if(r&&t<r||i&&t>i)return[];let a=Array.isArray(e.spots)?o8.filter(t=>e.spots.includes(t)):o8;return[{name:n,line:s8(e.line,60),link:l8(e.link),bg:c8(e.bg,`#14213d`),fg:c8(e.fg,`#ffffff`),spots:a}]}):[]}var d8=[];async function f8(e){try{let t=await(await fetch(`./sponsors.json`,{signal:AbortSignal.timeout(2500)})).json(),n=u8(t,e);d8=await Promise.all(n.map(async e=>{let n=t.sponsors.find(t=>t?.name?.trim().slice(0,24)===e.name)?.picture;if(!n||!/^ads\/[\w.-]+$/.test(n))return{...e,picture:null};let r=new Image;r.src=n;let i=await Promise.race([r.decode().then(()=>!0,()=>!1),new Promise(e=>setTimeout(e,2500,!1))]);return{...e,picture:i?r:null}}))}catch{}}var p8=e=>d8.filter(t=>t.spots.includes(e)),m8={name:`YOUR BRAND
HERE`,line:``,link:`https://kasongamestudios.onrender.com/#contact`,picture:null,bg:`#1d3a8a`,fg:`#fff5e6`,spots:[`boards`]},h8=0;function g8(e){let t=p8(e);return t.length?t[h8++%t.length]:null}function _8(e,t=512,n=128,r=!1){let i=document.createElement(`canvas`);i.width=t,i.height=n;let a=i.getContext(`2d`);if(r&&e.picture||(a.fillStyle=e.bg,a.fillRect(0,0,t,n)),e.picture){let r=Math.min(t/e.picture.naturalWidth,n/e.picture.naturalHeight),[i,o]=[e.picture.naturalWidth*r,e.picture.naturalHeight*r];a.drawImage(e.picture,(t-i)/2,(n-o)/2,i,o)}else{a.fillStyle=e.fg,a.textAlign=`center`,a.textBaseline=`middle`;let r=e.name.split(`
`),i=n*(r.length>1?.9:.68)/r.length;do a.font=`800 ${i}px system-ui, sans-serif`;while(Math.max(...r.map(e=>a.measureText(e).width))>t*.92&&(i-=2)>12);r.forEach((e,o)=>a.fillText(e,t/2,n*.54+(o-(r.length-1)/2)*i))}let o=new El(i);return o.colorSpace=pt,o.anisotropy=4,o}var v8=1.48,y8=[[-.58,.87],[.58,.87],[-.58,-.86],[.58,-.86]],b8=0xf2ece0,x8=0xb9bcc4,S8={id:`harbor`,name:`harbor`,sun:[-.5,.2,.86],light:.46,sunColor:[1,.72,.44],power:1,fill:1,haze:[.72,.5,.42],fog:[120,760],skyLow:[.95,.58,.44],skyHigh:[.2,.46,1.05],disc:[16,11.5,6.8],glow:[1,.62,.28],night:!1,lamps:!1,clouds:{cover:.3,big:1,tall:.9,seed:7},path:9071176,sand:0xc09a68,grass:4487738,dry:6714428,plain:0,tufts:1,flowers:[0xd8a51c,0xc8402a,0xd9d2c0],tree:`leafy`,leaf:8166002,through:[1.25,.66,.34],bush:8038504,woods:1500,rock:0xffffff,snow:0,water:736068,shallows:[.1,.34,.32],ridge:{shade:[.3,.28,.3],up:1},mesas:0,mud:[.16,.11,.07],fall:null},C8=[S8,{...S8,id:`desert`,name:`red desert`,mud:[.3,.17,.1],sun:[-.5,.42,.86],light:.75,sunColor:[1,.86,.66],haze:[.86,.6,.42],fog:[160,900],skyLow:[1.1,.76,.58],skyHigh:[.32,.66,1.3],glow:[1,.75,.45],clouds:{cover:.34,big:.8,tall:.8,seed:14},path:[.62,.3,.16],sand:[1.25,.72,.42],grass:[1.15,.5,.24],dry:[.95,.34,.16],plain:1,tufts:.16,flowers:[0xd8a51c,0xe0662a],tree:`cactus`,leaf:5208636,bush:0xa59a66,woods:420,rock:[1.25,.72,.5],water:1333340,shallows:[.12,.46,.42],ridge:{shade:[.5,.2,.13],up:1.3},mesas:16},{...S8,id:`pines`,name:`pine coast`,sun:[-.5,.3,.86],light:.55,sunColor:[1,.88,.7],power:.9,haze:[.6,.67,.7],fog:[70,560],skyLow:[.8,.84,.9],skyHigh:[.42,.66,1],disc:[14,12,9],glow:[.9,.78,.55],clouds:{cover:.39,big:1.3,tall:1,seed:21},path:8219216,sand:0xa79f8c,grass:6060608,dry:7240264,flowers:[0xe8e4f0,9071312,0xe8c84a],tree:`pine`,leaf:8228728,through:[.5,.52,.25],bush:7639150,rock:0xc4ccd0,water:799808,shallows:[.1,.33,.34],ridge:{shade:[.2,.28,.32],up:1.5}},{...S8,id:`city`,name:`night city`,sun:[-.5,.36,.86],light:.7,sunColor:[.5,.66,1],power:.26,fill:3.4,haze:[.05,.065,.12],fog:[60,620],skyLow:[.13,.13,.24],skyHigh:[.035,.06,.15],disc:[5,5.4,6],glow:[.1,.14,.24],night:!0,lamps:!0,clouds:{cover:.36,big:1,tall:.7,seed:28},through:[.1,.12,.14],water:266780,shallows:[.012,.045,.06],ridge:{shade:[.012,.016,.035],up:.35}},{...S8,id:`snow`,name:`snow pass`,mud:[.72,.77,.88],sun:[-.5,.11,.86],light:.34,sunColor:[1,.56,.42],power:.44,fill:.85,haze:[.34,.36,.56],fog:[70,640],lamps:!0,skyLow:[.92,.55,.68],skyHigh:[.24,.36,.78],disc:[13,7,4.5],glow:[1.1,.48,.4],clouds:{cover:.34,big:1.2,tall:.7,seed:35},path:[.42,.38,.36],sand:[1.1,1.14,1.22],grass:[1.35,1.41,1.5],dry:[1.4,1.46,1.56],plain:1,tufts:0,flowers:[],tree:`pine`,leaf:0xa4b0aa,through:[.5,.5,.4],bush:[1.5,1.35,3.6],rock:0xbfc8d4,snow:1,water:864066,shallows:[.3,.5,.56],ridge:{shade:[.24,.27,.45],up:2.1},fall:{color:[.95,.97,1],size:.045,speed:2.2,sway:1,n:1500}},{...S8,id:`canyon`,name:`canyon`,mud:[.26,.11,.06],sun:[-.5,.13,.86],light:.36,sunColor:[1,.55,.28],power:1.05,haze:[.78,.36,.22],fog:[110,680],skyLow:[1.35,.62,.4],skyHigh:[.62,.5,.85],disc:[18,8,3.4],glow:[1.2,.45,.16],clouds:{cover:.37,big:1.2,tall:1.2,seed:42},path:[.5,.22,.13],sand:[1.2,.66,.4],grass:[1.05,.44,.24],dry:[.8,.28,.16],plain:.85,tufts:.35,flowers:[0xd8a51c],tree:`cactus`,leaf:5599292,bush:9402952,woods:200,rock:[1.2,.62,.42],water:1918016,shallows:[.2,.36,.28],ridge:{shade:[.36,.11,.09],up:2},mesas:46},{...S8,id:`autumn`,name:`autumn hills`,sun:[-.5,.34,.86],light:.6,sunColor:[1,.84,.72],haze:[.84,.68,.58],fog:[110,700],skyLow:[1,.72,.62],skyHigh:[.36,.6,1.15],glow:[1,.66,.5],clouds:{cover:.42,big:.9,tall:1,seed:49},grass:7305786,dry:9729087,flowers:[0xd8742a,0xc8402a,0xe0b040],leaf:[2.1,.8,.7],through:[1.7,.7,.3],bush:[.95,.5,.3],ridge:{shade:[.44,.3,.26],up:1.4},fall:{color:[.85,.36,.1],size:.07,speed:.9,sway:2.2,n:500}}],w8=e=>C8.find(t=>t.id===e),T8=e=>C8[(e+3)%7],E8=new U,ex=new K,tx=new K,nx=e=>typeof e==`number`?new K(e):new K(...e),rx=e=>new U(...e),X=S8;function ix(e){X=e,E8.set(...e.sun).normalize(),ex.setRGB(...e.sunColor),tx.setRGB(...e.haze)}ix(S8);function ax(e=Math.random){let t=[4,8,16].map(t=>{let n=Float32Array.from({length:t**3},e);return(e,r,i)=>{let a=[e,r,i].map(e=>e/32*t),o=a.map(Math.floor),s=a.map((e,t)=>e-o[t]).map(e=>e*e*(3-2*e)),c=0;for(let e=0;e<8;e++){let r=[e&1,e>>1&1,e>>2],i=r.reduce((e,t,n)=>e*(t?s[n]:1-s[n]),1),[a,l,u]=r.map((e,n)=>(o[n]+e)%t);c+=i*n[(u*t+l)*t+a]}return c}}),n=new Uint8Array(32**3);for(let e=0;e<32;e++)for(let r=0;r<32;r++)for(let i=0;i<32;i++)n[(e*32+r)*32+i]=255*(t[0](i,r,e)*.55+t[1](i,r,e)*.3+t[2](i,r,e)*.15);let r=new sr(n,32,32,32);return r.format=ee,r.minFilter=r.magFilter=s,r.wrapS=r.wrapT=r.wrapR=uu,r.needsUpdate=!0,r}var ox=class{set;mesh;material;n;life;span;vel;grow;place;look;tint;next=0;live=0;constructor(e,t){this.set=e;let n=this.n=e.puffs;this.life=new Float32Array(n),this.span=new Float32Array(n).fill(1),this.vel=new Float32Array(n*3),this.grow=new Float32Array(n),this.place=new Float32Array(n*4),this.look=new Float32Array(n*2),this.tint=new Float32Array(n*3);let r=new su(2,2);r.setAttribute(`place`,new gc(this.place,4)),r.setAttribute(`look`,new gc(this.look,2)),r.setAttribute(`tint`,new gc(this.tint,3)),this.material=new gu({transparent:!0,depthWrite:!1,depthTest:!e.post,premultipliedAlpha:!0,blending:5,blendSrc:201,blendDst:205,defines:e.smokeSteps?{STEPS:e.smokeSteps}:{},uniforms:{...t,noise:{value:e.smokeSteps?ax():null},sunWorld:{value:E8},sunColor:{value:ex.clone().multiplyScalar(X.night?.07:X.power)},depthMap:{value:null},size:{value:new H(1,1)},near:{value:.3},far:{value:1e3}},vertexShader:`attribute vec4 place; attribute vec2 look; attribute vec3 tint; varying vec2 q; varying vec2 k; varying vec3 c; varying float dist; varying vec3 right; varying vec3 up; varying float rad;
        void main(){ q = position.xy; k = look; c = tint; rad = place.w; vec4 v = viewMatrix * vec4(place.xyz, 1.0); dist = -v.z; v.xy += position.xy * place.w;
          right = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]); up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          gl_Position = look.x <= 0.0 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * v; }`,fragmentShader:`precision highp sampler3D;
        varying vec2 q; varying vec2 k; varying vec3 c; varying float dist; varying vec3 right; varying vec3 up; varying float rad;
        uniform sampler3D noise; uniform vec3 sunWorld; uniform vec3 sunColor; uniform float time; uniform sampler2D depthMap; uniform vec2 size; uniform float near; uniform float far;
        void main(){
          float r2 = dot(q, q); if (r2 > 1.0) discard;
          vec3 sky = vec3(0.62, 0.68, 0.80) * ${X.night?`0.16`:`1.0`}; vec3 front = cross(right, up);
          // Smoke right in front of the camera would hide the road.
          float a = k.x * smoothstep(2.0, 6.5, dist);
          #ifdef STEPS
            float z = texture2D(depthMap, gl_FragCoord.xy / size).r; float solid = near * far / (far - z * (far - near));
            if (solid < dist - rad) discard;
            a *= clamp((solid - dist + rad * 0.5) / (rad * 0.8), 0.0, 1.0);
            float reach = sqrt(1.0 - r2), pass = 1.0; vec3 sum = vec3(0.0); float len = 2.0 * reach / float(STEPS);
            for (int i = 0; i < STEPS; i++) {
              float t = reach - (float(i) + 0.5) * len; vec3 p = right * q.x + up * q.y + front * t;
              vec3 np = p * 0.42 + k.y * 7.3 + vec3(0.0, -time * 0.12, 0.0);
              float shell = 1.0 - smoothstep(0.35, 1.0, length(p));
              float d = max(0.0, texture(noise, np).r + texture(noise, np * 2.3).r * 0.35 - 0.52) * shell * 7.0;
              if (d > 0.01) {
                float dark = max(0.0, texture(noise, np + sunWorld * 0.16).r - 0.36) * 2.6 + max(0.0, 0.5 - dot(p, sunWorld)) * 0.55;
                vec3 lit = c * (sunColor * 2.1 * exp(-dark * 1.7) + sky * 0.62);
                float o = 1.0 - exp(-d * len); sum += pass * o * lit; pass *= 1.0 - o;
              }
            }
            float o = 1.0 - pass; gl_FragColor = vec4(sum, o) * a;
          #else
            vec3 n = right * q.x + up * q.y + front * sqrt(1.0 - r2);
            vec3 lit = c * (sunColor * 1.2 * max(0.0, dot(n, sunWorld) * 0.6 + 0.4) + sky * 0.62);
            float o = pow(1.0 - r2, 1.4) * a * 0.75; gl_FragColor = vec4(lit, 1.0);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
            gl_FragColor = vec4(gl_FragColor.rgb * o, o);
          #endif
        }`}),this.mesh=new wc(r,this.material,n),this.mesh.frustumCulled=!1,this.mesh.renderOrder=5}add(e,t,n,r,i,a,o=1){let s=this.next;this.next=(s+1)%this.n;let c=()=>Math.random()-.5,l=e===`spray`;this.place.set([t+c()*.3,n+.25,r+c()*.3,l?.35:.45],s*4),this.vel.set([i+c()*(l?4:1.2),l?2.4+Math.random()*2.6*o:.5+Math.random()*.7,a+c()*(l?4:1.2)],s*3),this.tint.set({smoke:[.86,.86,.88],dust:X.snow?[.9,.93,1]:X.plain?[.66,.36,.2]:[.52,.4,.25],spray:[.85,.92,.96]}[e],s*3),this.span[s]=l?.55:e===`dust`?1:1.5,this.grow[s]=l?1.7:e===`dust`?1.5:1.45,this.life[s]=1,this.look[s*2+1]=Math.random(),this.mesh.userData.power=o}frame(e){this.live=0;for(let t=0;t<this.n;t++){if(this.life[t]<=0)continue;let n=this.life[t]=Math.max(0,this.life[t]-e/this.span[t]);n>0&&this.live++,this.place[t*4+3]+=this.grow[t]*e,this.span[t]<.6&&(this.vel[t*3+1]-=11*e);for(let n=0;n<3;n++)this.place[t*4+n]+=this.vel[t*3+n]*e,n!==1&&(this.vel[t*3+n]*=1-Math.min(1,e*1.6));this.look[t*2]=Math.min(1,(1-n)*9+.3)*n*(this.set.smokeSteps?.85:.6)}this.mesh.visible=this.live>0;for(let e of[`place`,`look`,`tint`])this.mesh.geometry.attributes[e].needsUpdate=!0}clear(){this.life.fill(0),this.look.fill(0),this.live=0,this.mesh.visible=!1}},sx=class{group=new ui;power=0;gear=0;burst=0;material;constructor(e,t){this.material=new gu({transparent:!0,depthWrite:!1,blending:2,side:2,uniforms:{time:t.time,power:{value:0}},vertexShader:`varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying vec2 u; uniform float time; uniform float power;
        void main(){ float y = u.y; float x = abs(u.x - 0.5) * 2.0; float w = (0.75 - y * 0.6) * (0.85 + 0.15 * sin(time * 70.0 + y * 14.0));
          float body = smoothstep(w, w * 0.25, x) * smoothstep(1.0, 0.25, y + 0.12 * sin(time * 53.0));
          vec3 c = mix(vec3(0.35, 0.55, 2.4), vec3(3.4, 1.15, 0.22), smoothstep(0.08, 0.5, y)) + vec3(2.2, 1.9, 1.3) * smoothstep(0.35, 0.0, y) * smoothstep(0.5, 0.0, x);
          gl_FragColor = vec4(c, body * min(1.0, power)); }`});let n=new su(.2,1).translate(0,.5,0).rotateX(-Math.PI/2);for(let t of e)for(let e of[0,Math.PI/2]){let r=new Es(n,this.material);r.position.copy(t),r.rotation.z=e,this.group.add(r)}}frame(e,t,n){let r=[11,21,31,39].filter(e=>t>e).length;r>this.gear&&n&&(this.burst=1),this.gear=r,this.burst=Math.max(0,this.burst-e*4.5),this.power+=((n?.32:0)+this.burst-this.power)*Math.min(1,e*22),this.material.uniforms.power.value=this.power*1.5,this.group.visible=this.power>.03;for(let e of this.group.children)e.scale.set(.8+this.burst*.6,.8+this.burst*.6,.25+this.power*.85)}},cx=e=>`vec3(${e.map(e=>e.toFixed(4)).join(`, `)})`,lx=class{art;look;csm;shared={time:{value:0},mud:{value:0},sunView:{value:new U(0,1,0)},mirror:{value:null},ripple:{value:null},ripplePlace:{value:new U(0,0,40)}};constructor(e,t,n){this.art=e,this.look=t,this.csm=n}patch(e,t,n){this.csm?.setupMaterial(e);let r=e.onBeforeCompile;return e.onBeforeCompile=(t,i)=>{r.call(e,t,i),Object.assign(t.uniforms,this.shared),n(t),t.fragmentShader=t.fragmentShader.replace(`#include <dithering_fragment>`,`#include <dithering_fragment>
 gl_FragColor.rgb = max(gl_FragColor.rgb, vec3(0.0));`)},e.customProgramCacheKey=()=>t+this.look.level+X.id,e}simple(e,t=.8,n=0){return this.patch(new vu({color:e,roughness:t,metalness:n}),`simple`,e=>this.snowOn(e))}snowOn(e,t=1){X.snow&&(e.fragmentShader=e.fragmentShader.replace(`#include <lights_physical_fragment>`,`
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.80, 0.84, 0.90), ${(X.snow*t).toFixed(2)} * smoothstep(0.34, 0.66, inverseTransformDirection(normal, viewMatrix).y));
      #include <lights_physical_fragment>`))}markCar(e){e.fragmentShader=e.fragmentShader.replace(`#include <dithering_fragment>`,`#include <dithering_fragment>
 if (!(gl_FragColor.r + gl_FragColor.g + gl_FragColor.b < 1.0e4)) gl_FragColor.rgb = vec3(0.02);
 gl_FragColor.a = CAR_MARK;`)}paint(e,t,n){let r={paint:{roughness:.42,metalness:.45},plain:{roughness:.45,metalness:.1},glass:{roughness:.08,metalness:0},metal:{roughness:.28,metalness:.95}}[t],i=t===`glass`,a=new vu({color:e,...r,transparent:i,opacity:i?.62:1,depthWrite:!0});return i&&(a.blending=5,a.blendSrcAlpha=200,a.blendDstAlpha=201),a.defines={...a.defines,CAR_MARK:`0.5`},t===`paint`&&(a.defines.FLAKES=``),t===`plain`?a.defines.COAT=`0.5`:a.defines.COAT=t===`metal`?`0.0`:`1.0`,this.patch(a,`paint`+t+(n?`p`:``),e=>{n&&(e.uniforms.patternKind=n.kind,e.uniforms.patternColor=n.color,e.fragmentShader=e.fragmentShader.replace(`void main() {`,`uniform float patternKind; uniform vec3 patternColor;
          float patternAt(vec3 p) {
            float up = p.y + (0.66 - abs(p.x));
            if (patternKind < 1.5) return smoothstep(0.0, -1.75, p.z);
            if (patternKind < 2.5) {
              vec2 c = vec2(p.z, up) / 0.13;
              vec2 e = fwidth(c) + 0.001;
              vec2 q = clamp((abs(fract(c * 0.5) - 0.5) - 0.25) / e, -0.5, 0.5);
              return (0.5 - 2.0 * q.x * q.y) * smoothstep(-0.28, -0.36, p.z);
            }
            if (patternKind < 3.5) {
              float w = sin(p.z * 15.0 + sin(up * 7.0) * 1.5 + sin(up * 17.0) * 0.5);
              float a = 0.35 + 0.75 * smoothstep(-0.9, 1.1, p.z);
              return smoothstep(a, a + 0.07, w);
            }
            float t = abs(fract(up * 3.1) - 0.5) * 2.0;
            float u = abs(fract(up * 5.3 + 0.3) - 0.5) * 2.0;
            float edge = 1.0 - t * t * 1.8 - u * 0.5 + 0.06 * sin(up * 30.0 + p.z * 9.0);
            return smoothstep(edge, edge + 0.035, p.z);
          }
          void main() {`).replace(`#include <color_fragment>`,`#include <color_fragment>
          if (patternKind > 0.5) diffuseColor.rgb = mix(diffuseColor.rgb, patternColor, patternAt(vLocal));`)),e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
 varying vec3 vLocal;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
 vLocal = position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
          varying vec3 vLocal; uniform samplerCube mirror; uniform float mud; float muddy = 0.0; uniform vec3 sunView;
          vec3 flakeHash(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }`).replace(`#include <lights_physical_fragment>`,`
          ${i?``:`{
            // Dirt builds up from the sills and behind the wheels, in blotches and fine specks.
            vec3 mp = vLocal * 9.0; vec3 mi = floor(mp), mf = fract(mp); mf = mf * mf * (3.0 - 2.0 * mf);
            float blotch = mix(mix(mix(flakeHash(mi).x, flakeHash(mi + vec3(1, 0, 0)).x, mf.x), mix(flakeHash(mi + vec3(0, 1, 0)).x, flakeHash(mi + vec3(1, 1, 0)).x, mf.x), mf.y),
              mix(mix(flakeHash(mi + vec3(0, 0, 1)).x, flakeHash(mi + vec3(1, 0, 1)).x, mf.x), mix(flakeHash(mi + vec3(0, 1, 1)).x, flakeHash(mi + 1.0).x, mf.x), mf.y), mf.z);
            float speck = flakeHash(floor(vLocal * 95.0)).y;
            float low = smoothstep(0.62, 0.15, vLocal.y) + 0.6 * smoothstep(-1.1, -1.4, vLocal.z) * smoothstep(0.8, 0.4, vLocal.y);
float have = low * 0.75 + blotch * 0.6;
            muddy = clamp(smoothstep(1.25 - 0.55 * mud, 1.85 - 0.55 * mud, have) * (0.62 + 0.3 * flakeHash(floor(vLocal * 60.0)).z) + mud * step(0.92, speck) * smoothstep(0.05, 0.5, low) * 0.6, 0.0, 0.9);
            diffuseColor.rgb = mix(diffuseColor.rgb, ${cx(X.mud)}, muddy);
            roughnessFactor = mix(roughnessFactor, 0.95, muddy); metalnessFactor *= 1.0 - muddy;
          }`}
          #include <lights_physical_fragment>`).replace(`#include <opaque_fragment>`,`
          vec3 coatV = normalize(vViewPosition);
          float coatNV = clamp(dot(normal, coatV), 0.0, 1.0);
          #ifdef FLAKES
            // Each flake is a tiny mirror tilted its own way; it fades before it is too small to draw.
            float flakeNear = 1.0 - smoothstep(3.0, 10.0, length(vViewPosition));
            vec3 cell = floor(vLocal * 380.0);
            vec3 tilt = flakeHash(cell) * 2.0 - 1.0;
            vec3 flakeN = normalize(normal + tilt * 0.55);
            float spark = pow(max(dot(flakeN, normalize(sunView + coatV)), 0.0), 60.0) * 1.1 + pow(max(dot(flakeN, coatV), 0.0), 30.0) * 0.1;
            outgoingLight += (diffuseColor.rgb * 1.6 + 0.12) * spark * flakeNear * (1.0 - muddy);
            // The color deepens as the surface turns away.
            outgoingLight *= mix(0.62, 1.12, coatNV);
          #endif
          vec3 coatR = inverseTransformDirection(reflect(-coatV, normal), viewMatrix);
          vec3 seen = textureLod(mirror, coatR, 0.6).rgb;
          float coatF = (0.085 + 0.915 * pow(1.0 - coatNV, 4.5)) * COAT * (1.0 - muddy);
          float glint = pow(max(dot(normal, normalize(sunView + coatV)), 0.0), 900.0) * 14.0 * COAT * (1.0 - muddy);
          outgoingLight = outgoingLight * (1.0 - coatF) + seen * coatF * 1.15 + vec3(1.0, 0.86, 0.66) * glint * (0.25 + coatF);
          ${i?`diffuseColor.a = mix(0.62, 1.0, coatF);`:``}
          #include <opaque_fragment>`),i||this.markCar(e)})}crowd(e){let t=new vu({color:0xffffff,vertexColors:!0,roughness:.34,metalness:.15});return t.defines={...t.defines,CAR_MARK:`0.5`},e&&(t.transparent=!0,t.blending=5,t.blendSrcAlpha=200,t.blendDstAlpha=201),this.patch(t,e?`crowdClear`:`crowd`,t=>{e||this.markCar(t),t.vertexShader=t.vertexShader.replace(`#include <common>`,`#include <common>
 attribute float seen; varying float vSeen; varying vec3 vPart;`).replace(`#include <color_vertex>`,`
        vSeen = seen;
        vPart = color;
        #include <color_vertex>
        // Windows, lights and wheels keep their own color on every car.
        vColor.rgb = mix(color, vColor.rgb, step(2.9, color.r + color.g + color.b));`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
 varying float vSeen; varying vec3 vPart;`).replace(`#include <color_fragment>`,`
        #include <color_fragment>
${e?`diffuseColor.a = vSeen * (vPart.r < 0.012 ? vPart.r * 75.0 : 1.0);`:`if (vPart.r < 0.004) discard;`}`).replace(`#include <roughnessmap_fragment>`,`
        #include <roughnessmap_fragment>
        // Rubber doesn't shine.
        if (vPart.r < 0.021 && vPart.b < 0.021) roughnessFactor = 0.95;`).replace(`#include <emissivemap_fragment>`,`
        #include <emissivemap_fragment>
        totalEmissiveRadiance += vec3(2.4, 0.05, 0.02) * smoothstep(0.35, 0.75, vPart.r - vPart.g)${e?` * vSeen * vSeen`:``};`).replace(`#include <opaque_fragment>`,`
        // Headlights right behind a car would burn it white.
        outgoingLight = min(outgoingLight, vec3(0.75) + totalEmissiveRadiance);
        // The patch under the car is shade: it never shines.
        if (vPart.r < 0.012) outgoingLight = vec3(0.004);
        #include <opaque_fragment>`)})}glow(e,t){let n=new cs({color:new K(e).multiplyScalar(t)});return n.defines={CAR_MARK:`0.5`},n.onBeforeCompile=e=>this.markCar(e),n.customProgramCacheKey=()=>`glow`,n}road(){let{road:e,road_n:t}=this.art.map,n=new vu({roughness:.9,metalness:0});return n.defines={...n.defines},this.look.bumpSteps&&(n.defines.BUMPS=this.look.bumpSteps),this.patch(n,`road`,n=>{n.uniforms.roadMap={value:e},n.uniforms.roadBump={value:t},n.vertexShader=n.vertexShader.replace(`#include <common>`,`#include <common>
          attribute vec4 rd; attribute vec3 ahead; varying vec4 vRd; varying vec3 vAhead; varying vec3 vSide;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
          vRd = rd; vAhead = normalMatrix * ahead; vSide = normalMatrix * cross(ahead, vec3(0.0, 1.0, 0.0));`),n.fragmentShader=n.fragmentShader.replace(`#include <common>`,`#include <common>
          varying vec4 vRd; varying vec3 vAhead; varying vec3 vSide; uniform sampler2D roadMap; uniform sampler2D roadBump;
          vec3 roadN; float roadWet;
          float band(float x, float a, float b){ float w = max(fwidth(x), 0.008); return smoothstep(a - w, a + w, x) - smoothstep(b - w, b + w, x); }
          float hash1(float n){ return fract(sin(n) * 43758.5453); }`).replace(`#include <map_fragment>`,`
          vec2 ruv = vRd.xy * 0.22;
          vec2 gx = dFdx(ruv), gy = dFdy(ruv);
          vec3 T = normalize(vSide), B = normalize(vAhead), Nn = normalize(vNormal), Vv = normalize(vViewPosition);
          float away = length(vViewPosition);
          #ifdef BUMPS
          float bumpFade = 1.0 - smoothstep(16.0, 34.0, away);
          if (bumpFade > 0.0) {
            vec3 vt = vec3(dot(Vv, T), dot(Vv, B), max(dot(Vv, Nn), 0.16));
            float n = float(BUMPS);
            vec2 stepUv = vt.xy / vt.z * 0.07 * 0.22 * bumpFade / n;
            float depth = 0.0, h = 1.0 - textureGrad(roadBump, ruv, gx, gy).b, hWas = h; vec2 at = ruv;
            for (int i = 0; i < BUMPS; i++) {
              if (depth >= h) break;
              at -= stepUv; depth += 1.0 / n; hWas = h; h = 1.0 - textureGrad(roadBump, at, gx, gy).b;
            }
            float over = depth - h, under = hWas - (depth - 1.0 / n);
            ruv = at + stepUv * clamp(over / max(over + under, 0.0001), 0.0, 1.0);
          }
          #endif
          vec3 bump = textureGrad(roadBump, ruv, gx, gy).xyz;
          vec3 tar = textureGrad(roadMap, ruv, gx, gy).rgb;
          float hollow = smoothstep(0.30, 0.62, bump.z);
          float lat = vRd.x, along = vRd.y, half_ = vRd.z, edge = half_ - abs(lat);
          // Darker where tires have run, patches laid at different times.
          float tone = 0.9 + 0.16 * hash1(floor(along / 34.0));
          float worn = exp(-pow((abs(lat) - 1.7) / 0.75, 2.0));
          vec3 col = tar * vec3(0.72, 0.72, 0.78) * tone * (1.0 - 0.22 * worn) * mix(0.55, 1.0, hollow);
          float paintWear = mix(0.35, 1.0, smoothstep(0.40, 0.60, bump.z + 0.10));
          float dash = band(abs(lat), -1.0, 0.075) * band(fract(along / 9.0), 0.0, 0.42);
          float line = max(band(edge, 0.24, 0.42), dash) * paintWear;
          col = mix(col, vec3(0.86, 0.83, 0.76), line);
          // Kerbs
          float kerb = 1.0 - smoothstep(-0.02, 0.02, edge);
          vec3 stripe = mix(vec3(0.80, 0.76, 0.70), vec3(0.72, 0.11, 0.05), step(0.5, fract(along / 5.0)));
          vec3 dirt = tar * vec3(1.05, 0.88, 0.66);
          col = mix(col, mix(dirt, stripe * (0.55 + tar * 1.4), vRd.w), kerb);
          roadWet = 0.0;
          ${X.snow?`// Snow blown over the road, thin where the tires run.
          float drift = texture2D(roadMap, vRd.xy * vec2(0.031, 0.012)).g * 0.9 + texture2D(roadMap, vRd.xy * vec2(0.09, 0.05)).r * 0.5;
          float snowy = smoothstep(0.06, 0.2, drift * (1.1 + 0.9 * smoothstep(2.6, 0.3, edge)) * (1.0 - 0.96 * worn)) * (1.0 - 0.3 * hollow * (1.0 - smoothstep(1.2, 0.0, edge)));
          col = mix(col, vec3(0.74, 0.79, 0.87), snowy * mix(0.88, 0.3, line));`:``}
          diffuseColor.rgb = col;
          vec3 tn = bump * 2.0 - 1.0; tn.xy *= 1.5; tn.z = sqrt(max(0.05, 1.0 - dot(tn.xy, tn.xy)));
          roadN = normalize(T * tn.x + B * tn.y + Nn * tn.z);`).replace(`#include <normal_fragment_maps>`,`normal = normalize(mix(roadN, normal, smoothstep(60.0, 160.0, length(vViewPosition))));`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor = clamp(mix(0.93, 0.62, exp(-pow((abs(vRd.x) - 1.7) / 0.75, 2.0))), 0.0, 1.0);`)})}ground(){let e=new vu({roughness:.95,vertexColors:!0});return this.patch(e,`ground`,e=>{e.uniforms.groundMap={value:this.art.map.ground},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
 varying vec3 vWorldAt;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
 vWorldAt = position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
 varying vec3 vWorldAt; uniform sampler2D groundMap;`).replace(`#include <color_fragment>`,`
          vec3 close = texture2D(groundMap, vWorldAt.xz * 0.21).rgb;
          vec3 wide = texture2D(groundMap, vWorldAt.zx * 0.037 + 0.3).rgb;
          vec3 huge = texture2D(groundMap, vWorldAt.xz * 0.006).rgb;
          float fine = 1.0 - smoothstep(20.0, 90.0, length(vViewPosition));
          vec3 g = mix(wide, close * (0.45 + 1.8 * wide), 0.35 + 0.65 * fine);
          ${X.plain?`diffuseColor.rgb *= vColor.rgb; g = mix(g, vec3(0.3 + (dot(g, vec3(0.3333)) - 0.24) * 0.75), ${X.plain.toFixed(2)});`:``}
          // Green where grass grows: the picture's own color is straw, and low sun turned it mustard.
          float lush = smoothstep(0.0, 0.05, vColor.g - vColor.r) * ${X.plain||X.snow||X.id===`autumn`?`0.0`:`1.0`};
          float shade = dot(g, vec3(0.3333)), clump = smoothstep(0.16, 0.34, dot(texture2D(groundMap, vWorldAt.xz * 0.013 + 0.6).rgb, vec3(0.3333)));
          g = mix(g, shade * mix(vec3(0.5, 0.92, 0.3), vec3(0.8, 1.1, 0.34), clump), 0.78 * lush);
          diffuseColor.rgb *= g * (0.55 + huge * 1.5) * 1.65;
          ${X.snow?`diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.74, 0.80, 0.92) * (0.8 + 0.8 * dot(g, vec3(0.3333))), 0.75);`:``}`)})}dirt(){let e=new vu({roughness:1,color:nx(X.path),transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3});return this.patch(e,`dirt`,e=>{e.uniforms.groundMap={value:this.art.map.ground},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
 varying vec3 vWorldAt; varying vec2 vPath; attribute vec2 path;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
 vWorldAt = position; vPath = path;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
 varying vec3 vWorldAt; varying vec2 vPath; uniform sampler2D groundMap;`).replace(`#include <color_fragment>`,`
          float fineDirt = dot(texture2D(groundMap, vWorldAt.xz * 0.31).rgb, vec3(0.3333));
          float wideDirt = dot(texture2D(groundMap, vWorldAt.zx * 0.045).rgb, vec3(0.3333));
          float across = abs(vPath.x) + (wideDirt - 0.25) * 1.6 + (fineDirt - 0.25) * 0.7;
          float rut = smoothstep(0.5, 0.0, abs(abs(vPath.x) - 0.9));
          diffuseColor.rgb *= (0.55 + fineDirt * 1.9) * (1.0 - 0.34 * rut);
          diffuseColor.a = (1.0 - smoothstep(1.5, 3.1, across)) * vPath.y * (0.72 + 0.28 * rut);`)})}grass(){let e=new vu({vertexColors:!0,side:2,roughness:.85});return this.patch(e,`grass`,e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
 uniform float time;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        vec3 root = instanceMatrix[3].xyz; float gone = 1.0 - smoothstep(48.0, 78.0, distance(root, cameraPosition));
        float lean = sin(time * 2.1 + root.x * 0.35 + root.z * 0.2) * 0.5 + sin(time * 4.3 + root.z) * 0.2;
        transformed.y *= gone; transformed.xz *= gone; transformed.xz += vec2(0.7, 0.4) * lean * position.y * position.y * 0.55;`),e.fragmentShader=e.fragmentShader.replace(`#include <normal_fragment_begin>`,`vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;`)})}leaves(e,t=this.art.map.leaves,n=nx(X.leaf)){let r=new vu({map:e??t,color:e?0xffffff:n,alphaTest:.4,side:2,roughness:.7});return r.alphaToCoverage=this.look.samples>0||!this.look.post,this.patch(r,e?`flatTree`:`leaves`,t=>{t.vertexShader=e?t.vertexShader.replace(`#include <beginnormal_vertex>`,`
          vec2 toward = normalize(cameraPosition.xz - instanceMatrix[3].xz); vec3 across = vec3(toward.y, 0.0, -toward.x);
          vec3 objectNormal = normalize(vec3(toward.x, 0.35, toward.y) * 0.75 + across * position.x * 0.17 + vec3(0.0, (position.y - 5.5) * 0.16, 0.0));`).replace(`#include <begin_vertex>`,`vec3 transformed = across * position.x + vec3(0.0, position.y, 0.0);`):t.vertexShader.replace(`#include <common>`,`#include <common>
 uniform float time;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
        float sway = dot(position, vec3(0.7, 0.3, 0.9)); transformed += vec3(sin(time * 1.7 + sway), 0.0, cos(time * 1.3 + sway)) * 0.05;`),t.fragmentShader=t.fragmentShader.replace(`#include <common>`,`#include <common>
 uniform vec3 sunView;`).replace(`#include <normal_fragment_begin>`,`vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;`).replace(`#include <opaque_fragment>`,`
          vec3 lv = normalize(vViewPosition);
          float through = pow(clamp(dot(-lv, sunView) * 0.5 + 0.5, 0.0, 1.0), 5.0);
          float backlit = clamp(0.45 - 0.55 * dot(normal, sunView), 0.0, 1.0);
          outgoingLight += diffuseColor.rgb * ${cx(X.through)} * (through * 1.9 + 0.06) * backlit;
          #include <opaque_fragment>`),this.snowOn(t,.35)})}bark(){return this.patch(new vu({map:this.art.map.bark,roughness:.95}),`bark`,()=>{})}cactus(){return this.patch(new vu({color:nx(X.leaf),map:this.art.map.bark,roughness:.8}),`cactus`,e=>{e.fragmentShader=e.fragmentShader.replace(`#include <map_fragment>`,`
        float rib = abs(fract(vMapUv.x * 11.0) - 0.5) * 2.0;
        float near = 1.0 - smoothstep(25.0, 70.0, length(vViewPosition));
        diffuseColor.rgb *= mix(0.8, 0.42 + 0.8 * rib, near) * (0.75 + texture2D(map, vMapUv * vec2(1.0, 0.5)).g);
        diffuseColor.rgb += vec3(0.5, 0.45, 0.3) * near * step(0.86, rib) * step(0.62, fract(vMapUv.y * 16.0));`)})}stone(){return this.patch(new vu({vertexColors:!0,roughness:.95}),`stone`,e=>{e.uniforms.grain={value:this.art.map.rock},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
 varying vec3 vSpot;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
 vSpot = (instanceMatrix * vec4(position, 1.0)).xyz;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
 varying vec3 vSpot; uniform sampler2D grain;`).replace(`#include <color_fragment>`,`#include <color_fragment>
          float bit = texture2D(grain, vec2((vSpot.x + vSpot.z) * 0.02, vSpot.y * 0.045)).r + texture2D(grain, vec2((vSpot.x - vSpot.z) * 0.006, vSpot.y * 0.05)).r;
          diffuseColor.rgb *= 0.35 + bit * 1.15;`)})}rock(){let e=new vu({map:this.art.map.rock,color:nx(X.rock),normalMap:this.art.map.rock_n,roughness:.9});return e.normalMap.wrapS=e.normalMap.wrapT=uu,this.patch(e,`rock`,e=>this.snowOn(e))}steel(e,t=!1){let n=new vu({roughness:t?.95:.62,metalness:t?0:.15});return n.defines={...n.defines,...e?{RIBS:``}:{},...t?{DULL:``}:{}},this.patch(n,`steel`+e+t,e=>{e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
 varying vec3 vAt; varying vec3 vFlat; varying vec3 vLong; varying vec3 vAcross;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
          vec3 big = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz));
          vAt = position * big; vFlat = normal; vLong = normalMatrix * normalize(instanceMatrix[2].xyz); vAcross = normalMatrix * normalize(instanceMatrix[0].xyz);`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
          varying vec3 vAt; varying vec3 vFlat; varying vec3 vLong; varying vec3 vAcross; uniform sampler2D bump; uniform sampler2D dirt;`).replace(`#include <map_fragment>`,`
          float alongRib = abs(vFlat.x) > 0.5 ? vAt.z : vAt.x;
          vec3 grime = texture2D(dirt, vec2(alongRib * 0.21, vAt.y * 0.045)).rgb;
          float rust = smoothstep(0.24, 0.10, grime.g) * 0.75;
          #ifdef DULL
          diffuseColor.rgb *= 0.8 + grime.g * 1.3;
          #else
          diffuseColor.rgb = mix(diffuseColor.rgb * (0.62 + grime.g * 1.5), vec3(0.20, 0.085, 0.04), rust);
          #endif`).replace(`#include <normal_fragment_maps>`,`
          #ifdef RIBS
          if (abs(vFlat.y) < 0.5) {
            float seam = step(0.12, fract(vAt.y / 2.55)) * step(fract(vAt.y / 2.55), 0.94);
            float wave = cos(alongRib * 16.0); wave = sign(wave) * smoothstep(0.35, 0.8, abs(wave)) * (1.0 - smoothstep(25.0, 70.0, length(vViewPosition)));
            normal = normalize(normal + (abs(vFlat.x) > 0.5 ? vLong : vAcross) * wave * 0.55 * seam);
            diffuseColor.rgb *= 1.0;
          }
          #endif`),this.snowOn(e),e.uniforms.dirt={value:this.art.map.bark},e.uniforms.bump={value:this.art.map.rock_n}})}concrete(){return this.patch(new vu({roughness:.85,vertexColors:!0}),`concrete`,e=>{e.uniforms.dirt={value:this.art.map.road},e.vertexShader=e.vertexShader.replace(`#include <common>`,`#include <common>
 varying vec3 vAt;`).replace(`#include <begin_vertex>`,`#include <begin_vertex>
 vAt = position;`),e.fragmentShader=e.fragmentShader.replace(`#include <common>`,`#include <common>
 varying vec3 vAt; uniform sampler2D dirt;`).replace(`#include <color_fragment>`,`#include <color_fragment>
 diffuseColor.rgb *= 0.45 + texture2D(dirt, vec2((vAt.x + vAt.z) * 0.3, vAt.y * 0.4)).rgb * 2.2;`)})}water(e,t,n){return new gu({transparent:!0,depthWrite:!t,defines:n?{BED:``}:{},uniforms:{...this.shared,deep:{value:new K(e)},sunWorld:{value:E8},sunColor:{value:ex},haze:{value:tx},clear:{value:+!!t},shallows:{value:new U(...X.shallows)},bed:{value:n?.map??null},bedBox:{value:n?.box??new rr}},vertexShader:`varying vec3 w; varying float vd; attribute float depth; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); w = p.xyz; vd = depth; gl_Position = projectionMatrix * viewMatrix * p; }`,fragmentShader:`
        varying vec3 w; varying float vd; uniform float time; uniform samplerCube mirror; uniform sampler2D ripple; uniform vec3 ripplePlace; uniform vec3 deep; uniform vec3 sunWorld; uniform vec3 sunColor; uniform vec3 haze; uniform float clear; uniform vec3 shallows; uniform sampler2D bed; uniform vec4 bedBox;
        float dot2(vec2 i){ return fract(sin(dot(mod(i, 289.0), vec2(12.9898, 78.233))) * 43758.5453); }
        float speck(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3.0 - 2.0 * f); return mix(mix(dot2(i), dot2(i + vec2(1.0, 0.0)), f.x), mix(dot2(i + vec2(0.0, 1.0)), dot2(i + vec2(1.0, 1.0)), f.x), f.y); }
        vec2 wave(vec2 p, float t){ vec2 g = vec2(0.0); float a = 1.0;
          for (int i = 0; i < 4; i++) { float r = float(i) * 2.1 + 0.6; vec2 d = vec2(cos(r), sin(r)); float k = 0.55 * pow(1.9, float(i)); g += d * cos(dot(p, d) * k + t * (0.9 + 0.5 * float(i))) * a; a *= 0.62; p += g.yx * 0.25; }
          return g; }
        void main(){
          vec3 v = cameraPosition - w; float far = length(v); v /= far;
          vec2 g = wave(w.xz, time) * mix(0.045, 0.012, clear) / (1.0 + far * 0.012);
          float under = vd;
          #ifdef BED
            // How deep it is here, from a picture of the land's heights.
            vec2 buv = (w.xz - bedBox.xy) / bedBox.zw;
            under = all(greaterThan(buv, vec2(0.0))) && all(lessThan(buv, vec2(1.0))) ? texture2D(bed, buv).r : 9.0;
          #endif
          vec2 ruv = (w.xz - ripplePlace.xy) / ripplePlace.z + 0.5;
          float inside = step(0.02, ruv.x) * step(ruv.x, 0.98) * step(0.02, ruv.y) * step(ruv.y, 0.98);
          vec2 px = 1.0 / vec2(textureSize(ripple, 0));
          float foam = 0.0;
          if (inside > 0.5) {
            vec2 e = vec2(px.x, 0.0);
            vec2 rg = vec2(texture2D(ripple, ruv + e.xy).r - texture2D(ripple, ruv - e.xy).r, texture2D(ripple, ruv + e.yx).r - texture2D(ripple, ruv - e.yx).r);
            // Steep water breaks into lace and bubbles instead of one white sheet.
            float steep = length(rg);
            g += rg * 1.9 / (1.0 + steep * 2.5);
            float froth = speck(w.xz * 3.1) * 0.5 + speck(w.xz * 8.3) * 0.3 + speck(w.xz * 21.0) * 0.2;
            foam = smoothstep(-0.12, 0.2, smoothstep(0.1, 2.0, steep) * 0.6 - froth);
          }
          vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
          vec3 r = reflect(-v, n); r.y = abs(r.y);
          float f = 0.03 + 0.97 * pow(1.0 - max(dot(n, v), 0.0), 5.0);
          vec3 sky = textureLod(mirror, r, 1.0).rgb;
          float glint = pow(max(dot(n, normalize(v + sunWorld)), 0.0), 700.0) * ${X.night?`0.8`:`9.0`};
          vec3 body = deep;
          #ifdef BED
            float thin = exp(-max(under, 0.0) * 0.75);
            body = mix(deep, shallows, thin);
            // Light bent by the waves draws a moving net on the bottom.
            float nearby = 1.0 - smoothstep(30.0, 110.0, far);
            if (nearby * thin > 0.02) { vec2 q = w.xz * 0.9 + g * 3.0; float a1 = sin(q.x + sin(q.y * 1.3 + time) * 1.2), a2 = sin(q.y * 1.1 - q.x * 0.4 + sin(q.x * 0.9 - time * 0.8) * 1.3);
              body += sunColor * shallows * pow(1.0 - abs(a1 + a2) * 0.5, 5.0) * 1.6 * nearby * thin; }
            // Foam rolls up the shore and lets go again.
            float lap = under + 0.10 * sin(w.x * 0.31 + w.z * 0.23 + time * 0.9) + 0.07 * sin(w.x * 1.3 - w.z * 0.9 - time * 0.6);
            float lace = 0.55 + 0.45 * sin(w.x * 3.1 + sin(w.z * 2.7 + time * 0.5) * 2.0) * sin(w.z * 3.7 + w.x * 0.8);
            foam = max(foam, (smoothstep(0.6, 0.1, lap) + 0.5 * smoothstep(0.14, 0.0, abs(lap - 1.0))) * lace * (1.0 - smoothstep(90.0, 260.0, far)) * 1.5);
          #endif
          vec3 c = mix(body, sky, f) + sunColor * glint;
          c = mix(c, vec3(0.8, 0.85, 0.85) * ${X.night?`0.12`:`1.0`}, foam * 0.45);
          c = mix(c, haze, smoothstep(${(X.fog[0]+50).toFixed(1)}, ${X.fog[1].toFixed(1)}, far));
          float a = mix(smoothstep(-0.05, 1.3, under) * 0.55 + 0.45, clamp(f + 0.38 + foam, 0.0, 0.94) * smoothstep(0.0, 0.10, vd), clear);
          gl_FragColor = vec4(c, a);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`})}},ux=class{material;scene=new yi;camera=new bf(-1,1,1,-1,0,1);mesh;constructor(e){this.material=e;let t=new go;t.setAttribute(`position`,new q([-1,-1,0,3,-1,0,-1,3,0],3)),this.mesh=new Es(t,e),this.mesh.frustumCulled=!1,this.scene.add(this.mesh)}draw(e,t){e.setRenderTarget(t),e.render(this.scene,this.camera)}dispose(){this.mesh.geometry.dispose(),this.material.dispose()}},dx=`varying vec2 uv_; void main(){ uv_ = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`,fx=class e{size;shared;static WIDTH=34;a;b;pass;left=0;quiet=99;place=new H;constructor(t,n){this.size=t,this.shared=n;let r=()=>new ar(t,t,{type:_,depthBuffer:!1,minFilter:s,magFilter:s});this.a=r(),this.b=r(),this.pass=new ux(new gu({depthTest:!1,depthWrite:!1,uniforms:{was:{value:null},px:{value:1/t},shift:{value:new H},push:{value:[0,1,2,3].map(()=>new rr)}},vertexShader:dx,fragmentShader:`varying vec2 uv_; uniform sampler2D was; uniform float px; uniform vec2 shift; uniform vec4 push[4];
        void main(){ vec2 u = uv_ + shift; vec2 c = texture2D(was, u).rg;
          float n = texture2D(was, u + vec2(px, 0.0)).r + texture2D(was, u - vec2(px, 0.0)).r + texture2D(was, u + vec2(0.0, px)).r + texture2D(was, u - vec2(0.0, px)).r;
          float h = (n * 0.5 - c.g) * 0.985;
          for (int i = 0; i < 4; i++) { float d = distance(uv_, push[i].xy) / push[i].z; h += push[i].w * exp(-d * d); }
          vec2 e = smoothstep(vec2(0.0), vec2(0.05), uv_) * smoothstep(vec2(0.0), vec2(0.05), 1.0 - uv_);
          gl_FragColor = vec4(clamp(h, -2.0, 2.0) * e.x * e.y, c.r * e.x * e.y, 0.0, 1.0); }`})),n.ripple.value=this.a.texture,n.ripplePlace.value.z=e.WIDTH}frame(t,n,r,i,a){if(this.quiet=a.length?0:this.quiet+n,this.quiet>6)return;this.left=Math.min(this.left+n,.05);let o=this.pass.material.uniforms,s=e.WIDTH/this.size;for(;this.left>1/60;){this.left-=1/60;let n=Math.round(r/s)*s,c=Math.round(i/s)*s;o.shift.value.set((n-this.place.x)/e.WIDTH,(c-this.place.y)/e.WIDTH),this.place.set(n,c);for(let t=0;t<4;t++){let r=a[t];r?o.push.value[t].set((r.x-n)/e.WIDTH+.5,(r.z-c)/e.WIDTH+.5,.016,r.push):o.push.value[t].set(9,9,1,0)}o.was.value=this.a.texture,this.pass.draw(t,this.b),[this.a,this.b]=[this.b,this.a]}this.shared.ripple.value=this.a.texture,this.shared.ripplePlace.value.set(this.place.x,this.place.y,e.WIDTH),t.setRenderTarget(null)}dispose(){this.a.dispose(),this.b.dispose(),this.pass.dispose()}},px=class{smokeMesh;smokeMaterial;scene;smoke;rays;bloomA;bloomB;rayPass;brightPass;softPass;last;smokeScene=new yi;view=new G;viewWas=new G;carWas=new G;fresh=!0;spot=new U;blur=1;exposure=1;constructor(e,t,n){this.smokeMesh=t,this.smokeMaterial=n;let r={type:_,depthBuffer:!1};this.scene=new ar(4,4,{type:_,samples:e.samples,depthTexture:new eu(4,4,h)}),[this.smoke,this.rays,this.bloomA,this.bloomB]=[0,0,0,0].map(()=>new ar(4,4,r)),this.smokeScene.add(t);let i=(e,t,n={})=>new ux(new gu({depthTest:!1,depthWrite:!1,toneMapped:!1,uniforms:e,defines:n,vertexShader:dx,fragmentShader:t}));this.rayPass=i({depth:{value:this.scene.depthTexture},color:{value:this.scene.texture},sun:{value:new U},aspect:{value:1}},`
      varying vec2 uv_; uniform sampler2D depth; uniform sampler2D color; uniform vec3 sun; uniform float aspect;
      void main(){ // Walk toward the sun and add up the open sky on the way; trees leave gaps, and the gaps become beams.
        vec2 d = (sun.xy - uv_) / float(TAPS) * 0.92; vec2 u = uv_ + d * fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))); float sum = 0.0, w = 1.0;
        for (int i = 0; i < TAPS; i++) { float open = step(0.99999, texture2D(depth, u).r); vec2 q = (u - sun.xy) * vec2(aspect, 1.0); sum += open * w * exp(-dot(q, q) * 6.0); w *= FADE; u += d; }
        sum /= float(TAPS); gl_FragColor = vec4(vec3(sum * (0.15 + sum * 3.4) * sun.z), 1.0); }`,{TAPS:e.rayTaps,FADE:(.36**(1/e.rayTaps)).toFixed(4)}),this.brightPass=i({color:{value:this.scene.texture}},`
      varying vec2 uv_; uniform sampler2D color; void main(){ vec2 p = 1.0 / vec2(textureSize(color, 0)); vec3 c = vec3(0.0);
        for (int i = 0; i < 4; i++) c += min(vec3(9.0), texture2D(color, uv_ + p * (vec2(i & 1, i >> 1) * 3.0 - 1.5)).rgb) * 0.25;
        float l = max(c.r, max(c.g, c.b)); gl_FragColor = l < 1.0e4 ? vec4(c * smoothstep(1.3, 3.2, l), 1.0) : vec4(0.0, 0.0, 0.0, 1.0); }`),this.softPass=i({color:{value:null},way:{value:new H}},`
      varying vec2 uv_; uniform sampler2D color; uniform vec2 way; void main(){ vec3 c = texture2D(color, uv_).rgb * 0.1964;
        c += (texture2D(color, uv_ + way * 1.41).rgb + texture2D(color, uv_ - way * 1.41).rgb) * 0.2969; c += (texture2D(color, uv_ + way * 3.29).rgb + texture2D(color, uv_ - way * 3.29).rgb) * 0.0945; c += (texture2D(color, uv_ + way * 5.18).rgb + texture2D(color, uv_ - way * 5.18).rgb) * 0.0104;
        gl_FragColor = vec4(c, 1.0); }`),this.last=i({color:{value:this.scene.texture},depth:{value:this.scene.depthTexture},smoke:{value:this.smoke.texture},rays:{value:this.rays.texture},bloom:{value:this.bloomA.texture},unproject:{value:new G},before:{value:new G},carBefore:{value:new G},shutter:{value:0},sunColor:{value:ex.clone().multiplyScalar(X.night?.12:1)},heat:{value:[new rr,new rr]},aspect:{value:1},time:{value:0},exposure:{value:1}},`
      varying vec2 uv_; uniform sampler2D color; uniform sampler2D depth; uniform sampler2D smoke; uniform sampler2D rays; uniform sampler2D bloom;
      uniform mat4 unproject; uniform mat4 before; uniform mat4 carBefore; uniform float shutter; uniform vec3 sunColor; uniform vec4 heat[2]; uniform float aspect; uniform float time; uniform float exposure;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      float soft(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.0), f.x), f.y); }
      bool isCar(float a){ return a > 0.35 && a < 0.65; }
      vec3 film(vec3 x){ x *= exposure; return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      void main(){
        vec2 u = uv_;
        // Hot air behind the exhaust bends what is seen through it.
        for (int i = 0; i < 2; i++) { vec2 d = (uv_ - heat[i].xy) * vec2(aspect, 1.0) / max(heat[i].z, 0.001); d.y = d.y > 0.0 ? d.y * 5.0 : d.y * 1.2; float m = exp(-dot(d, d) * 1.6) * heat[i].w;
          if (m > 0.01) { vec2 s = uv_ * vec2(aspect, 1.0) / max(heat[i].z, 0.001) * 3.2; u += (vec2(soft(s + vec2(0.0, -time * 7.0)), soft(s * 1.3 + vec2(9.0, -time * 8.0))) - 0.5) * m * heat[i].z * 0.10; } }
        vec4 mid = texture2D(color, u); vec3 c = mid.rgb;
        #if TAPS > 0
        float z = texture2D(depth, u).r; bool car = isCar(mid.a);
        vec4 w = unproject * vec4(vec3(u, z) * 2.0 - 1.0, 1.0); w /= w.w;
        // Each thing is blurred by its own movement: the world rushes by, the car stays sharp.
        vec4 p = before * (car ? carBefore * w : w); vec2 v = (u - (p.xy / p.w * 0.5 + 0.5)) * shutter; float l = length(v * vec2(aspect, 1.0)); v *= min(1.0, 0.035 / max(l, 0.00001));
        if (l > 0.0007) { float n = 1.0, j = hash(gl_FragCoord.xy) - 0.5; for (int i = 0; i < TAPS; i++) { vec4 s = texture2D(color, u + v * ((float(i) + 0.5 + j) / float(TAPS) - 0.5)); float k = isCar(s.a) == car ? 1.0 : 0.0; c += s.rgb * k; n += k; } c /= n; }
        #endif
        vec4 sm = texture2D(smoke, u); c = c * (1.0 - sm.a) + sm.rgb;
        c += texture2D(rays, u).r * sunColor * 0.17 + texture2D(bloom, u).rgb * 0.34;
        c = film(c);
        // Warm light, cool shade, a little more color.
        float g = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(g), c, 1.2); c = clamp(c, 0.0, 1.0); c = mix(c, c * c * (3.0 - 2.0 * c), 0.3); c *= mix(vec3(0.95, 0.99, 1.07), vec3(1.035, 1.0, 0.955), smoothstep(0.1, 0.75, g));
        vec2 q = uv_ - 0.5; c *= 1.0 - dot(q, q) * 0.34;
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (hash(gl_FragCoord.xy + 0.5) - 0.5) / 255.0;
      }`,{TAPS:e.blurTaps})}resize(e,t){this.scene.setSize(e,t),this.smoke.setSize(e>>1,t>>1),this.rays.setSize(e>>1,t>>1),this.bloomA.setSize(e>>2,t>>2),this.bloomB.setSize(e>>2,t>>2),this.smokeMaterial.uniforms.size.value.set(e>>1,t>>1),this.smokeMaterial.uniforms.depthMap.value=this.scene.depthTexture,this.fresh=!0}cut(){this.fresh=!0}draw(e,t,n,r,i,a,o,s){let c=this.last.material.uniforms;if(e.setRenderTarget(this.scene),e.render(t,n),this.view.multiplyMatrices(n.projectionMatrix,n.matrixWorldInverse),this.fresh&&=(this.viewWas.copy(this.view),this.carWas.copy(r.matrixWorld),!1),c.unproject.value.copy(this.view).invert(),c.before.value.copy(this.viewWas),c.carBefore.value.copy(r.matrixWorld).invert().premultiply(this.carWas),c.shutter.value=o>0?this.blur*.5/(o*60):0,this.viewWas.copy(this.view),this.carWas.copy(r.matrixWorld),e.setClearColor(0,0),e.setRenderTarget(this.smoke),e.clear(),this.smokeMesh.visible){let t=e.autoClear;e.autoClear=!1,e.render(this.smokeScene,n),e.autoClear=t}let l=this.spot.copy(E8).multiplyScalar(500).add(n.position).project(n),u=E8.dot(n.getWorldDirection(new U))>0?Math.max(0,1-Math.max(0,Math.hypot(l.x,l.y)-.9)/.9):0;this.rayPass.material.uniforms.sun.value.set(l.x*.5+.5,l.y*.5+.5,u),this.rayPass.material.uniforms.aspect.value=n.aspect,this.rayPass.draw(e,this.rays),this.brightPass.draw(e,this.bloomA);let d=this.softPass.material.uniforms;for(let t of[1,2.6])d.color.value=this.bloomA.texture,d.way.value.set(t/this.bloomA.width,0),this.softPass.draw(e,this.bloomB),d.color.value=this.bloomB.texture,d.way.value.set(0,t/this.bloomA.height),this.softPass.draw(e,this.bloomA);i.forEach((e,t)=>{let r=e.distanceTo(n.position);this.spot.copy(e).project(n),c.heat.value[t].set(this.spot.x*.5+.5,this.spot.y*.5+.5,.62/(r*Math.tan(n.fov*Math.PI/360))/2,this.spot.z<1?a:0)}),c.aspect.value=n.aspect,c.time.value=s%100,c.exposure.value=this.exposure,this.last.draw(e,null)}dispose(){for(let e of[this.scene,this.smoke,this.rays,this.bloomA,this.bloomB])e.dispose();for(let e of[this.rayPass,this.brightPass,this.softPass,this.last])e.dispose()}},mx={low:{w:768,h:192,steps:36},medium:{w:1280,h:320,steps:64},high:{w:2048,h:512,steps:110}},hx=class{pos=[];nor=[];uv=[];col=[];idx=[];tube(e,t,n=1){let r=this.pos.length/3;e.forEach(([i,a,o,s],c)=>{let l=e[Math.max(0,c-1)],u=e[Math.min(e.length-1,c+1)],d=new U(u[0]-l[0],u[1]-l[1],u[2]-l[2]).normalize(),f=new U(0,0,1).addScaledVector(d,-d.z).normalize(),p=new U().crossVectors(d,f);for(let r=0;r<=t;r++){let l=r/t*Math.PI*2,u=f.clone().multiplyScalar(Math.cos(l)).addScaledVector(p,Math.sin(l));this.pos.push(i+u.x*s,a+u.y*s,o+u.z*s),c===e.length-1&&u.add(d).normalize(),this.nor.push(u.x,u.y,u.z),this.uv.push(r/t,c/e.length*n)}if(c)for(let e=0;e<t;e++){let n=r+(c-1)*(t+1)+e,i=n+t+1;this.idx.push(n,n+1,i,n+1,i+1,i)}})}done(){let e=new go;return e.setAttribute(`position`,new q(this.pos,3)),e.setAttribute(`normal`,new q(this.nor,3)),this.uv.length&&e.setAttribute(`uv`,new q(this.uv,2)),this.col.length&&e.setAttribute(`color`,new q(this.col,3)),e.setIndex(this.idx),e}};function gx(e){let t=new hx,n=(e,t,n,r)=>[[e,t,n,r],[e,t+r*.6,n,r*.8],[e,t+r,n,r*.3]];return t.tube([[0,-.5,0,.4],[0,1.5,0,.46],[0,4,0,.48],...n(0,6.6,0,.42)],e,6),t.tube([[.2,2.6,0,.26],[1.1,2.7,0,.3],[1.5,3.1,0,.32],[1.55,4.2,0,.32],...n(1.55,5.2,0,.3)],e,4),t.tube([[-.2,3.4,0,.24],[-.9,3.5,.1,.27],[-1.25,3.9,.15,.29],...n(-1.3,5,.15,.27)],e,3),t.done()}function _x(e,t){let n=new hx;n.tube([[0,-.4,0,.34],[0,5,0,.22],[0,12.6,0,.03]],7,6);let r=new hx,i=T0(e,t,3,4);for(let n=0;n<e;n++){let a=n/(e-1),o=1.5+a*10.9,s=3.5*(1-a)**.85+.45,c=s*.42+(11-t)*.14;for(let e=0;e<t;e++){let a=(e+n%2/2+i()*.3)/t*Math.PI*2,[l,u]=[Math.sin(a),Math.cos(a)],d=s*(.85+i()*.3),f=r.pos.length/3;for(let[e,t]of[[0,.25],[.55,.02],[1,-.5]])for(let n of[-1,1]){let i=n*c*.5;r.pos.push(l*d*e+u*i,o+t*s*.62-Math.abs(i)*.25,u*d*e-l*i);let a=new U(l+u*n*.35,.55,u-l*n*.35).normalize();r.nor.push(a.x,a.y,a.z),r.uv.push(n/2+.5,e)}r.idx.push(f,f+2,f+1,f+1,f+2,f+3,f+2,f+4,f+3,f+3,f+4,f+5)}}return{bark:n.done(),leaves:r.done()}}function vx(e){let t=new hx,n=new K,r=[[.62,.2,.1],[.82,.38,.2],[.5,.15,.09],[.9,.52,.3],[.7,.26,.13]];[[1.25,-.1],[1.02,.12],[.8,.3],[.66,.36],[.64,.5],[.61,.53],[.6,.7],[.55,.73],[.54,.88],[.5,.95],[.44,1],[0,1.01]].forEach(([i,a],o)=>{for(let s=0;s<=26;s++){let c=s%26/26*Math.PI*2,[l,u]=[Math.sin(c),Math.cos(c)],d=1+.34*E0(l*1.3+9,u*1.3+9,e)+.13*E0(l*5+9,u*5+a*2,e+1);if(t.pos.push(l*i*d,a,u*i*d),n.setRGB(...r[(o*3+e)%5]),o<3&&n.lerp(new K(.75,.33,.17),.7),t.col.push(n.r,n.g,n.b),o&&s<26){let e=(o-1)*27+s,n=e+26+1;t.idx.push(e,e+1,n,e+1,n+1,n)}}}),t.nor=Array(t.pos.length).fill(0);let i=t.done();return i.computeVertexNormals(),i}var yx={hot:0xc7331a,teal:1336940,yellow:0xd9961c,purple:4008547,cream:0xd8cdb9,line:0xe8e0d0},bx=[yx.hot,yx.teal,yx.yellow,yx.purple,yx.cream],xx=class{pos=[];nor=[];col=[];idx=[];c=new K;point(e,t,n,r,i,a=1){return this.pos.push(e,t,n),this.nor.push(r.x,r.y,r.z),typeof i==`number`?this.c.setHex(i):this.c.copy(i),this.c.multiplyScalar(a),this.col.push(this.c.r,this.c.g,this.c.b),this.pos.length/3-1}quad(e,t,n,r){let i=(e,t)=>this.pos[e*3+t],a=[0,1,2].map(t=>i(r,t)-i(e,t)),o=[0,1,2].map(e=>i(n,e)-i(t,e)),s=[0,1,2].map(t=>this.nor[e*3+t]);(a[1]*o[2]-a[2]*o[1])*s[0]+(a[2]*o[0]-a[0]*o[2])*s[1]+(a[0]*o[1]-a[1]*o[0])*s[2]>0?this.idx.push(e,r,n,e,t,r):this.idx.push(e,n,r,e,r,t)}geometry(){let e=new go;return e.setAttribute(`position`,new q(this.pos,3)),e.setAttribute(`normal`,new q(this.nor,3)),e.setAttribute(`color`,new q(this.col,3)),e.setIndex(this.idx),e}};function Sx(e,t,n){let r=new Es(new cu(900,32,20),new gu({side:1,depthWrite:!1,fog:!1,uniforms:{map:{value:e.map.sky},sun:{value:E8},haze:{value:tx},disc:{value:+!!n},clouds:{value:t},time:n??{value:0},low:{value:rx(X.skyLow)},high:{value:rx(X.skyHigh)},face:{value:rx(X.disc)},glow:{value:rx(X.glow)},stars:{value:+!!X.night}},vertexShader:`varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying vec3 d; uniform sampler2D map; uniform vec3 sun; uniform vec3 haze; uniform float disc; uniform vec3 low; uniform vec3 high; uniform vec3 face; uniform vec3 glow; uniform float stars; uniform sampler2D clouds; uniform float time;
        void main(){ vec3 n = normalize(d);
          float turn = (atan(n.x, n.z) - atan(sun.x, sun.z)) / 6.2831853;
          float tall = asin(clamp(n.y, -1.0, 1.0)) / 1.5707963;
          float v = clamp(tall < 0.1264 ? tall * 0.878 : 0.111 + (tall - 0.1264) * 1.0176, 0.004, 0.996);
          vec3 c = textureLod(map, vec2(0.5967 + turn, v), 0.0).rgb; c = c * c * 3.1;
          c *= mix(low, high, smoothstep(0.0, 0.55, tall));
          if (stars > 0.5) { vec3 p = n * 190.0, i = floor(p), f = fract(p) - 0.5; float h = fract(sin(dot(i, vec3(12.99, 78.23, 37.72))) * 43758.5453);
            c += step(0.992, h) * smoothstep(0.34, 0.0, length(f)) * smoothstep(0.02, 0.3, n.y) * vec3(0.8, 0.9, 1.1) * fract(h * 917.0) * (1.0 - smoothstep(0.02, 0.09, c.b)); }
          float a = distance(n, sun);
          c += disc * (face * (1.0 - smoothstep(0.020, 0.030, a)) + glow * (0.85 * exp(-a * 9.0) + 0.12 * exp(-a * 2.6)));
          // The clouds drift, a little more than one turn an hour.
          vec4 cloud = textureLod(clouds, vec2(0.5 + turn + time * 0.0003, sqrt(max(n.y, 0.0))), 0.0); c = mix(c, cloud.rgb, cloud.a);
          c = mix(c, haze, (1.0 - smoothstep(-0.02, 0.10, n.y)) * 0.92);
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`}));return r.frustumCulled=!1,r.renderOrder=-1,r.onBeforeRender=(e,t,n)=>{r.position.setFromMatrixPosition(n.matrixWorld),r.updateMatrixWorld(),r.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,r.matrixWorld)},r}function Cx(e,t,n,r){return r.set(e.ground(t-1.5,n)-e.ground(t+1.5,n),3,e.ground(t,n-1.5)-e.ground(t,n+1.5)).normalize()}var wx=new K,Tx=new K,Ex=new K;function e5(e,t){return t.copy(Tx).lerp(wx,fn.smoothstep(e,-1.5,-3+4.2)),t.lerp(Ex,fn.smoothstep(e,10,24)*.8)}function t5(e,t,n,r){let i=e.detour;if(!i)return!1;for(let e=i.first;e<=i.last;e++)if(Math.abs(i.x[e]-t)<r&&Math.hypot(i.x[e]-t,i.z[e]-n)<r)return!0;return!1}function n5(e,t,n,r,i){let a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`);o.fillStyle=t,o.fillRect(0,0,r,i),o.fillStyle=n,o.font=`800 ${i*.68}px system-ui, sans-serif`,o.textAlign=`center`,o.textBaseline=`middle`,o.fillText(e,r/2,i*.54);let s=new El(a);return s.colorSpace=pt,s.anisotropy=4,s}function r5(e,t,n){let r=1e12;for(let i=0;i<e.n;i+=4)r=Math.min(r,(e.x[i]-t)**2+(e.z[i]-n)**2);return Math.sqrt(r)}J.tonemapping_pars_fragment=J.tonemapping_pars_fragment.replace(`vec3 CustomToneMapping( vec3 color ) { return color; }`,`vec3 CustomToneMapping( vec3 x ) {
  x *= toneMappingExposure; vec3 c = clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
  float g = dot(c, vec3(0.3, 0.59, 0.11)); c = clamp(mix(vec3(g), c, 1.25), 0.0, 1.0); c = mix(c, c * c * (3.0 - 2.0 * c), 0.3);
  return c * mix(vec3(0.95, 0.99, 1.07), vec3(1.035, 1.0, 0.955), smoothstep(0.1, 0.75, g)); }`);var i5=class{renderer;track;art;camera;look;scene;car;ghost;puffs;mats;flames;world;csm=null;post=null;ripples;mirror;mirrorCamera;env;face=0;count=0;blob;beam=null;pipes=[new U,new U];time=0;clouds;constructor(e,t,n,r,i,a){this.renderer=e,this.track=t,this.art=n,this.camera=i;let o=this.look=lb[r];e.shadowMap.enabled=o.cascades>0,e.shadowMap.type=1,e.toneMapping=o.post?0:5,e.toneMappingExposure=1;let c=new yi;if(o.cascades){this.csm=new n8({camera:i,parent:c,cascades:o.cascades,maxFar:o.cascades>2?190:95,mode:`practical`,shadowMapSize:o.shadowSize,shadowBias:-25e-5,lightDirection:new U(-E8.x,-X.light,-E8.z).normalize(),lightIntensity:4.6*X.power,lightNear:1,lightFar:600,lightMargin:120}),this.csm.fade=!0;for(let e of this.csm.lights)e.color.copy(ex),e.shadow.normalBias=.04}this.mats=new lx(n,o,this.csm),this.clouds=function(e,t){let{w:n,h:r,steps:i}=mx[t],a=new ar(n,r,{type:_,depthBuffer:!1,wrapS:uu}),{cover:o,big:s,tall:c}=X.clouds,l=E8.clone().normalize(),u=X.clouds.seed,d=ax(()=>(u=u*48271%0x7fffffff)/0x7fffffff),f=new ux(new gu({depthTest:!1,depthWrite:!1,toneMapped:!1,defines:{STEPS:i},uniforms:{noise:{value:d},sunY:{value:l.y},cover:{value:o},big:{value:s},tall:{value:c},sunColor:{value:ex.clone().multiplyScalar(X.night?.16:X.power*1.5)},under:{value:new K(...X.skyLow).lerp(new K(...X.skyHigh),.45).multiplyScalar(X.night?.3:.42)}},vertexShader:dx,fragmentShader:`precision highp sampler3D;
      varying vec2 uv_; uniform sampler3D noise; uniform float sunY; uniform float cover; uniform float big; uniform float tall; uniform vec3 sunColor; uniform vec3 under;
      // One step is one cloud layer's height above us. Flat bottoms, round tops.
      float puff(vec3 p, bool fine){
        float up = (p.y - 1.0) / tall; if (up < 0.0 || up > 1.0) return 0.0;
        vec3 q = p / big; q.y *= 0.8;
        float field = texture(noise, vec3(q.xz * 0.10, 0.37)).r;
        float d = texture(noise, q * 0.31 + 0.13).r * 0.62 + texture(noise, q.zxy * 0.83 + 0.4).r * 0.26;
        d += fine ? (texture(noise, q.yzx * 2.3).r - 0.5) * 0.22 + (texture(noise, q.xzy * 6.1).r - 0.5) * 0.11 + (texture(noise, q * 15.0).r - 0.5) * 0.05 + 0.06 : 0.06;
        float shape = smoothstep(0.0, 0.10, up) * (1.0 - up * up * 0.9);
        return clamp((d * 0.62 + field * 0.52 - (1.0 - cover)) * 15.0 - (1.0 - shape) * 3.2, 0.0, 1.0);
      }
      void main(){
        float turn = (uv_.x - 0.5) * 6.2831853, y = uv_.y * uv_.y, flat_ = sqrt(max(0.0, 1.0 - y * y));
        vec3 ray = vec3(sin(turn) * flat_, y, cos(turn) * flat_), sun = vec3(0.0, sunY, sqrt(1.0 - sunY * sunY));
        // The ground curves away, so far clouds come down to meet it instead of going on forever.
        float slope = y + 0.045, from = 1.0 / slope, to = (1.0 + tall) / slope, len = (to - from) / float(STEPS);
        ray.y = slope;
        float c = dot(normalize(ray), sun), ahead = 0.32 + 0.75 * pow(max(c, 0.0), 6.0) + 1.3 * pow(max(c, 0.0), 40.0);
        float pass = 1.0, shake = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))); vec3 sum = vec3(0.0);
        float dense = 11.0 * min(1.0, 1.4 / (1.0 + len));
        for (int i = 0; i < STEPS; i++) {
          vec3 p = ray * (from + (float(i) + 0.25 + shake * 0.5) * len); float d = puff(p, true);
          if (d > 0.01) {
            float shade = 0.0; for (int j = 1; j < 5; j++) shade += puff(p + sun * float(j * j) * 0.045, false) * float(j);
            float up = clamp((p.y - 1.0) / tall, 0.0, 1.0);
            vec3 lit = sunColor * (exp(-shade * 0.95) * ahead * 2.2 + exp(-shade * 0.22) * 0.30) + under * (0.55 + 0.75 * up);
            float o = 1.0 - exp(-d * len * dense); sum += pass * o * lit; pass *= 1.0 - o; if (pass < 0.02) break;
          }
        }
        float seen = (1.0 - pass) * smoothstep(0.02, 0.13, y);
        // Leave the sun itself open: the light in the whole world comes from it.
        seen *= 1.0 - 0.9 * smoothstep(0.975, 0.997, dot(vec3(ray.x, y, ray.z), sun));
        gl_FragColor = vec4(sum / max(0.02, 1.0 - pass), seen);
      }`})),p=e.getRenderTarget();return f.draw(e,a),e.setRenderTarget(p),f.dispose(),d.dispose(),a}(e,r),this.world=function(e,t,n,r,i,a){let o=new yi;o.fog=new vi(tx,...X.fog);let c=Sx(t,a,n.shared.time);o.add(c);let u=n.ground();(function(e,t,n,r){let{cols:i,rows:a,minX:o,minZ:c,land:l}=t;wx.copy(nx(X.grass)),Tx.copy(nx(X.sand)),Ex.copy(nx(X.dry));let u=ov(),d=new Float32Array(i*a*3),f=new Float32Array(i*a*3),p=new K;for(let e=0;e<a;e++)for(let n=0;n<i;n++){let r=e*i+n,a=o+n*8,s=c+e*8,m=l[r]-.12;t.near(a,s,u)&&u.dist<21&&(m-=3),d.set([a,m,s],r*3),e5(l[r],p),f.set([p.r,p.g,p.b],r*3)}let m=new Ea(d,3),h=new Ea(f,3),g=new go;g.setAttribute(`position`,m);let v=[];for(let e=0;e<a-1;e+=40)for(let t=0;t<i-1;t+=40){let n=[];for(let r=e;r<Math.min(a-1,e+40);r++)for(let e=t;e<Math.min(i-1,t+40);e++){let t=r*i+e;Math.max(l[t],l[t+1],l[t+i],l[t+i+1])<-5||n.push(t,t+i,t+1,t+1,t+i,t+i+1)}n.length&&v.push(n)}g.setIndex(v.flat()),g.computeVertexNormals();let y=new U;for(let t of v){let r=new go;r.setAttribute(`position`,m),r.setAttribute(`normal`,g.attributes.normal),r.setAttribute(`color`,h),r.setIndex(t);let i=new sa;for(let e of t)i.expandByPoint(y.fromBufferAttribute(m,e));r.boundingSphere=i.getBoundingSphere(new ao);let a=new Es(r,n);a.receiveShadow=!0,e.add(a)}let b=new su(6e3,6e3).rotateX(-Math.PI/2);b.setAttribute(`depth`,new q([9,9,9,9],1));let x=new Uint16Array(i*a);for(let e=0;e<x.length;e++)x[e]=mp.toHalfFloat(fn.clamp(-3-l[e]+.12,-2,9));let S=new fc(x,i,a,ee,_);S.minFilter=S.magFilter=s,S.needsUpdate=!0;let C=new rr(o-4,c-4,i*8,a*8),w=new Es(b,r.water(X.water,!1,{map:S,box:C}));w.position.set(o+i*8/2,-3,c+a*8/2),w.layers.set(1),e.add(w);let T=r.water(1454127,!0);for(let n of t.fords){let r=[],i=[],a=[],o=Math.floor(n.s0/2),s=Math.ceil(n.s1/2);for(let e=o;e<=s;e++)for(let c=0;c<=10;c++){let l=(c/10-.5)*2*(t.half[e]+9),u=t.x[e]-Math.cos(t.heading[e])*l,d=t.z[e]+Math.sin(t.heading[e])*l;if(r.push(u,n.level,d),i.push(n.level-t.ground(u,d)),e<s&&c<10){let t=(e-o)*11+c;a.push(t,t+10+1,t+1,t+1,t+10+1,t+10+2)}}let c=new go;c.setAttribute(`position`,new q(r,3)),c.setAttribute(`depth`,new q(i,1)),c.setIndex(a),T.side=2;let l=new Es(c,T);l.layers.set(1),e.add(l)}})(o,e,u,n),function(e,t,n,r){let i=r.road(),a=r.concrete(),o=new U,s=new U(0,1,0),c=new K,l=[];for(let e=0;e<t.n-1;e++)t.y[e]-t.y[e+1]>.5&&l.push(e);for(let r=0;r<t.n-1;r+=90){let u=Math.min(t.n-1,r+90),d=[],f=[],p=[],m=[],h=[],g=(e,n)=>{let r=Math.sin(t.heading[e]),i=Math.cos(t.heading[e]),a=Math.max(0,e-1),o=Math.min(t.n-1,e+1),s=(t.y[o]-t.y[a])/((o-a)*2);Math.abs(s)>.35&&(s=0);let c=Math.hypot(1,s),l=0;for(let n=Math.max(0,e-4);n<=Math.min(t.n-1,e+4);n++)l=Math.max(l,Math.abs(t.curve[n]));let u=fn.smoothstep(l,.008,.014),h=t.half[e]+1.2;for(let a=0;a<=6;a++){let o=(a/6-.5)*2*h;d.push(t.x[e]-i*o,n+.02,t.z[e]+r*o),f.push(-s*r/c,1/c,-s*i/c),m.push(r,s,i),p.push(o,e*2,t.half[e],u)}};for(let e=r;e<u;e++){let n=l.includes(e),i=d.length/3;(e===r||l.includes(e-1))&&g(e,t.y[e]);let a=e===r||l.includes(e-1)?i:i-6-1;g(e+1,n?t.y[e]:t.y[e+1]);for(let e=0;e<6;e++){let t=a+e;h.push(t,t+1,t+6+1,t+1,t+6+2,t+6+1)}}let _=new go;_.setAttribute(`position`,new q(d,3)),_.setAttribute(`normal`,new q(f,3)),_.setAttribute(`ahead`,new q(m,3)),_.setAttribute(`rd`,new q(p,4)),_.setIndex(h);let v=new Es(_,i);v.receiveShadow=!0,e.add(v);let y=new xx,b=new xx;for(let e=r;e<u;e++){let n=l.includes(e),r=[e,e+1].map(r=>({x:t.x[r],z:t.z[r],rx:-Math.cos(t.heading[r]),rz:Math.sin(t.heading[r]),y:n?t.y[e]:t.y[r],h:t.half[r]}));for(let n of[-1,1]){let i=[1.15,2.6,5,8.5,14,26];for(let e=0;e<i.length-1;e++){let a=[];for(let s of r)for(let r of[i[e],i[e+1]]){let e=n*(s.h+r),i=s.x+s.rx*e,l=s.z+s.rz*e,u=t.ground(i,l);e5(u,c).lerp(Ex,r<2?.75:0),a.push(y.point(i,u-(r>20?.6:0),l,Cx(t,i,l,o),c,r<2?.7:1))}y.quad(a[0],a[1],a[2],a[3])}if(n<0?t.wallL[e]:t.wallR[e]){let t=Math.floor(e/3)%2?yx.cream:yx.hot,i=n*ev,a=new U(-r[0].rx*n,0,-r[0].rz*n),o=a.clone().add(new U(0,.45,0)).normalize(),c=(e,i,a,o,s)=>{let c=[];for(let l of r)for(let[r,u]of[[e,i],[a,o]]){let e=n*l.h+r;c.push(b.point(l.x+l.rx*e,l.y+u,l.z+l.rz*e,s,t))}b.quad(c[0],c[1],c[2],c[3])};c(i,-.5,i,.12,a),c(i,.12,i+n*.16,.36,o),c(i+n*.16,.36,i+n*.24,1.02,a),c(i+n*.24,1.02,i+n*.42,1.02,s),c(i+n*.42,1.02,i+n*.66,-1.5,a.clone().negate())}}if(n){let n=r[1],i=new U(Math.sin(t.heading[e]),0,Math.cos(t.heading[e])),a=[-1,1].flatMap(r=>[n.y,t.y[e+1]-1].map(e=>b.point(n.x+n.rx*r*(n.h+1.2),e,n.z+n.rz*r*(n.h+1.2),i,yx.hot)));b.quad(a[0],a[1],a[2],a[3])}}let x=new Es(y.geometry(),n);if(x.receiveShadow=!0,e.add(x),b.idx.length){let t=new Es(b.geometry(),a);t.castShadow=t.receiveShadow=!0,e.add(t)}}}(o,e,u,n),function(e,t,n){let r=t.detour;if(!r)return;let i=[],a=[],o=[],s=[-3.2,-2,-1,0,1,2,3.2],c=s.length;for(let e=r.first;e<=r.last;e++){let n=Math.max(0,e-1),l=Math.min(r.n-1,e+1),u=Math.hypot(r.x[l]-r.x[n],r.z[l]-r.z[n]),d=(r.z[l]-r.z[n])/u,f=-(r.x[l]-r.x[n])/u,p=Math.min(1,Math.min(e-r.first,r.last-e)/4);for(let n of s){let o=r.x[e]+d*n,s=r.z[e]+f*n;i.push(o,t.ground(o,s)+.05,s),a.push(n,p)}if(e===r.last)break;let m=(e-r.first)*c;for(let e=0;e<c-1;e++)o.push(m+e,m+e+c,m+e+1,m+e+1,m+e+c,m+e+c+1)}let l=new go;l.setAttribute(`position`,new q(i,3)),l.setAttribute(`path`,new q(a,2)),l.setIndex(o),l.computeVertexNormals();let u=new Es(l,n.dirt());u.receiveShadow=!0,e.add(u)}(o,e,n),function(e,t,n,r){let i=new ru(1,1,1).translate(0,.5,0),a=[],o=[],s=[],c=[],l=[],u=[],d=[],f=[],p=T0(t.seed,61,62,63),m=e=>void(X.lamps&&p()<.6?f.push({...e,color:p()<.75?0xffb45a:0xbfd8ff}):o.push(e)),h=X.id===`harbor`||X.id===`city`,g=X.id===`desert`||X.id===`canyon`,_=X.id===`autumn`,v=T0(t.seed,71,72,73),y=h?bx:_?[8135704,9058850,0xb9a88a]:g?[0xa8704a,0x9a8468,0xb58a5e]:[6178354,7285276,7824202];for(let e of t.props)if(e.type===`container`&&g)for(let t of[-3,3]){let n=Math.max(2.6,e.h*(.55+v()*.45));for(let r=-1,i=0;r<n;i++){let a=.9+v()*1.1,o=(5.4-r/n*1.8)*(i%2?.94:1)*(.92+v()*.1);d.push({p:e,at:[(v()-.5)*.8,r,t+(v()-.5)*.8],tilt:(v()-.5)*.16,size:[o*(.85+v()*.2),a*1.25,o*(.95+v()*.25)],color:[0xa8694a,0xb87d58,9853504,0xb0704e][Math.floor(v()*4)]}),r+=a-.05}}else if(e.type===`container`&&_){for(let t=0;t<2;t++)for(let n=0;n<3-t;n++)for(let i of[-4,0,4])if(!t||v()<.8){let a=(e,r=0)=>[(n-(2-t)/2)*1.75,t*1.5+e,i+r];if(c.push({p:e,at:a(0),size:[1.75,1.75,3.5],color:[0xa8843f,0x997536,0xb39350][Math.floor(v()*3)]}),r.cascades)for(let[t,n,r]of[[1.5,3.54,8676652],[1.1,3.58,0xa5823f],[.66,3.62,8018984]])c.push({p:e,at:a((1.75-t)/2),size:[t,t,n],color:r});if(r.cascades)for(let t of[-1.1,0,1.1])c.push({p:e,at:a(-.015,t),size:[1.78,1.78,.07],color:0xd9cba0})}}else if(e.type===`container`&&!h)for(let t=0;t<3;t++)for(let n=0;n<3-t;n++){let i=[(n-(2-t)/2)*1.72,t*1.48,(v()-.5)*.9];if(c.push({p:e,at:i,size:[1.72,1.72,11.4],color:[5915700,4995371,6704701][Math.floor(v()*3)]}),r.cascades)for(let[t,n,r]of[[1.5,11.46,0xb98f5e],[1.02,11.5,0x9c7346],[.84,11.54,0xc19a68],[.34,11.58,8806458]])c.push({p:e,at:[i[0],i[1]+(1.72-t)/2,i[2]],size:[t,t,n],color:r})}else if(e.type===`crane`&&_){let t=e.h*.4;l.push({p:e,at:[0,-1,0],size:[4.4,t+1,4.4],color:0xc9c4b8}),u.push({p:e,at:[0,t,0],size:[4.8,1.8,4.8],color:9384740})}else if(e.type===`crane`&&!h){let t=e.h*.36;for(let[n,r]of[[-1,-1],[1,-1],[-1,1],[1,1]])o.push({p:e,at:[n*1.3,-1,r*1.3],size:[.3,t+1,.3],color:6178354});for(let n=1.5;n<t-1;n+=2.6)for(let t of[-1.3,1.3])o.push({p:e,at:[t,n,0],size:[.14,.14,3.4],color:6178354,tilt:n/2.6%2<1?.7:-.7});if(o.push({p:e,at:[0,t,0],size:[4.6,.25,4.6],color:7824202}),g)l.push({p:e,at:[0,t+.25,0],size:[4,3.6,4],color:9069892}),u.push({p:e,at:[0,t+3.85,0],size:[4.5,1.5,4.5],color:7170662});else{o.push({p:e,at:[0,t+.25,0],size:[3.4,2.6,3.4],color:7820858});for(let n of[-1,1])m({p:e,at:[n*1.7,t+1.2,0],size:[.12,1,2.4],color:1713712});s.push({p:e,at:[0,t+2.85,0],size:[4.6,1.6,4.8],color:7285276})}}else if(e.type===`container`)for(let t=0;t*2.6<e.h-.1;t++)for(let n of[-1,1])a.push({p:e,at:[n*1.32,t*2.6,0],size:[2.5,2.55,12],color:bx[(e.tint+t*3+(n>0?2:0))%5]});else if(e.type===`crane`){o.push({p:e,at:[0,0,0],size:[3.2,1.2,3.2],color:6973023});for(let[t,n]of[[-1,-1],[1,-1],[-1,1],[1,1]])o.push({p:e,at:[t*.8,0,n*.8],size:[.24,e.h,.24],color:yx.hot});for(let t=2;t<e.h;t+=2.4)for(let n of[-.8,.8])o.push({p:e,at:[n,t,0],size:[.1,.1,2.6],color:yx.hot,tilt:t/2.4%2<1?.75:-.75});for(let[t,n]of[[-.6,0],[.6,0],[0,1.3]])o.push({p:e,at:[t,e.h+n,6],size:[.2,.2,e.h*1.05],color:yx.hot});for(let t=-e.h*.4;t<e.h*.7;t+=1.8)o.push({p:e,at:[0,e.h+.6,t],size:[.1,.1,2],color:yx.hot,tilt:Math.round(t/1.8)%2?.7:-.7});o.push({p:e,at:[0,e.h-1.6,-e.h*.3],size:[2.4,2.6,3],color:6973023}),o.push({p:e,at:[1.5,e.h-1.4,.4],size:[1.3,1.9,1.6],color:yx.cream}),X.lamps&&f.push({p:e,at:[0,e.h+2,e.h*.5],size:[.5,.5,.5],color:0xff2010}),o.push({p:e,at:[0,e.h*.45,e.h*.45],size:[.1,e.h*.55,.1],color:2236962})}else if(e.type===`lamp`)o.push({p:e,at:[0,0,0],size:[.34,.9,.34],color:3816770}),o.push({p:e,at:[0,0,0],size:[.16,e.h,.16],color:5659232}),o.push({p:e,at:[0,e.h,1.1],size:[.14,.1,2.5],color:5659232}),(X.lamps?f:o).push({p:e,at:[0,e.h-.06,2.1],size:[.34,.1,.9],color:X.lamps?0xffc070:yx.cream});else if(e.type===`house`){let t=[0xf0e4cc,0xe0b98a,0xcf7a52,0xf4efe4,0xa9bcc4][e.tint],[n,i]=[e.hw*2,e.hl*2];o.push({p:e,at:[0,-1.5,0],size:[n,e.h+1.5,i],color:t}),o.push({p:e,at:[n*.22,e.h+.6,i*.28],size:[.7,2.4,.7],color:9067077});for(let t=1;t<e.h;t+=2.5){for(let a of[-1,1])for(let s of[-.32,0,.32]){let c=t===1&&s===0,l={p:e,at:[a*n/2,c?0:t,s*i],size:[.14,c?2.2:1.25,1.1],color:c?4860956:1713712};if(c?o.push(l):m(l),r.cascades){if(o.push({p:e,at:[a*n/2,c?0:t-.12,s*i],size:[.1,c?2.36:1.5,1.36],color:0xf4efe4}),c)o.push({p:e,at:[a*(n/2+.7),-1,s*i],size:[1.4,1.1,2],color:9275261},{p:e,at:[a*(n/2+.7),2.5,s*i],size:[1.6,.14,2.3],color:7288358});else for(let r of[-.95,.95])o.push({p:e,at:[a*n/2,t,s*i+r],size:[.18,1.3,.5],color:e.tint%2?3099196:yx.teal})}}for(let a of[-1,1])for(let s of[-.24,.24])m({p:e,at:[s*n,t,a*i/2],size:[1.1,1.25,.14],color:1713712}),r.cascades&&o.push({p:e,at:[s*n,t-.12,a*i/2],size:[1.36,1.5,.1],color:0xf4efe4})}r.cascades&&o.push({p:e,at:[0,-1.5,0],size:[n+.16,2.1,i+.16],color:9275261}),s.push({p:e,at:[0,e.h,0],size:[n+1.2,2,i+1],color:0x9c4a2c})}else if(e.type===`barn`){let[t,n]=[e.hw*2,e.hl*2];a.push({p:e,at:[0,-1.5,0],size:[t,e.h+1.5,n],color:y[e.tint%y.length]});for(let i of[-1,1]){o.push({p:e,at:[0,0,i*n/2],size:[5,4.2,.16],color:3816770});for(let a of[-.3,0,.3])(a||!r.cascades)&&m({p:e,at:[i*t/2,e.h-1.7,a*n],size:[.14,.9,3.4],color:1713712})}if(s.push({p:e,at:[0,e.h,0],size:[t+.8,2.3,n+.8],color:7170662}),r.cascades){let r=h?9278104:0xe9e2d2;o.push({p:e,at:[0,-1.5,0],size:[t+.2,1.9,n+.2],color:9275261});for(let i of[-1,1]){let a=i*t/2;for(let t of[-1,1])o.push({p:e,at:[a,0,t*n/2],size:[.34,e.h,.34],color:r});o.push({p:e,at:[a,e.h-.32,0],size:[.24,.32,n],color:r});for(let t of[-.3,.3])o.push({p:e,at:[a,e.h-1.86,t*n],size:[.1,1.22,3.72],color:r}),o.push({p:e,at:[a,e.h-1.7,t*n],size:[.2,.9,.12],color:r});let s=Math.min(4,e.h-1);if(o.push({p:e,at:[a,0,0],size:[.16,s+.3,5.2],color:r}),h){o.push({p:e,at:[a,0,0],size:[.24,s,4.6],color:4870232});for(let t=.5;t<s;t+=.5)o.push({p:e,at:[a,t,0],size:[.28,.06,4.6],color:3356734})}else for(let t of[-1.2,1.2]){o.push({p:e,at:[a,.1,t],size:[.24,s-.1,2.2],color:y[(e.tint+1)%y.length]});let n=Math.atan2(s-.3,2);for(let i of[-1,1])o.push({p:e,at:[a,s/2,t],size:[.3,.2,Math.hypot(s-.3,2)],color:r,tilt:i*n})}}for(let t of[-.28,.28])o.push({p:e,at:[0,e.h+2,t*n],size:[1,.9,1.5],color:5591630})}}else if(e.type===`stand`){let t=e.hl*2;for(let n=0;n<5;n++)o.push({p:e,at:[-2.8+n*1.35,-1.5,0],size:[1.35,1.9+n*.62,t],color:8223349});o.push({p:e,at:[3.95,-1.5,0],size:[.3,8.6,t],color:bx[e.tint]}),o.push({p:e,at:[.6,7.1,0],size:[7.4,.24,t+1],color:yx.cream}),X.lamps&&f.push({p:e,at:[-2.6,6.95,0],size:[.3,.12,t],color:0xfff0d8});for(let n of[-.46,0,.46])o.push({p:e,at:[-2.6,0,n*t],size:[.18,7.1,.18],color:3816770})}else if(e.type===`board`){for(let t of[-.8,.8])o.push({p:e,at:[0,-.6,t*e.hl],size:[.18,1.6,.18],color:3816770});o.push({p:e,at:[0,.7,0],size:[.24,2.4,e.hl*2],color:2829619})}else e.type===`post`&&o.push({p:e,at:[0,0,0],size:[.7,e.h,.7],color:2829619});let b=new au(.5774,.5774,1,3,1).rotateX(Math.PI/2).rotateZ(Math.PI).toNonIndexed();b.computeBoundingBox(),b.translate(0,-b.boundingBox.min.y,0).scale(1/(b.boundingBox.max.x-b.boundingBox.min.x),1/(b.boundingBox.max.y-b.boundingBox.min.y),1),b.computeVertexNormals();let x=new au(.5,.5,1,r.cascades?9:6),S=x.clone().translate(0,.5,0),C=x.rotateX(Math.PI/2).translate(0,.5,0),w=new au(.5,.5,1,r.cascades?11:7,r.cascades?3:1),T=w.attributes.position;for(let e=0;e<T.count;e++){let t=Math.atan2(T.getZ(e),T.getX(e)),n=(1+.1*Math.sin(t*2+1)+.07*Math.sin(t*5))*(r.cascades&&Math.abs(T.getY(e))>.4?.84:1);T.setXYZ(e,T.getX(e)*n,T.getY(e)+.5,T.getZ(e)*n)}w.computeVertexNormals();let E=new au(.02,.5,1,9).translate(0,.5,0),D=new cs({color:new K(5,5,5)}),ee=new li;ee.rotation.order=`YXZ`;let O=new K;for(let[r,p,m]of[[a,n.steel(!0),i],[o,n.steel(!1),i],[s,n.steel(!1),b],[c,n.steel(!1,!0),C],[d,n.steel(!1,!0),w],[l,n.steel(!1,!0),S],[u,n.steel(!1),E],[f,D,i]]){let n=new Map;for(let e of r){let t=`${Math.floor(e.p.x/260)},${Math.floor(e.p.z/260)}`;n.has(t)||n.set(t,[]),n.get(t).push(e)}for(let r of n.values()){let n=new wc(m,p,r.length);r.forEach(({p:e,at:r,size:i,color:a,tilt:o},s)=>{let c=Math.sin(e.rot),l=Math.cos(e.rot);ee.position.set(e.x+r[0]*l+r[2]*c,t.ground(e.x,e.z)-.4+r[1],e.z-r[0]*c+r[2]*l),ee.rotation.set(o??0,e.rot,0),ee.scale.set(...i),ee.updateMatrix(),n.setMatrixAt(s,ee.matrix),n.setColorAt(s,O.setHex(a))}),n.castShadow=n.receiveShadow=!0,n.computeBoundingSphere(),e.add(n)}}}(o,e,n,r);let d=function(e,t,n,r){let i=t.props.filter(e=>e.type===`rock`),a=n.part.rock;a.computeBoundingBox();let o=a.boundingBox.getSize(new U),s=new wc(a,r.rock(),60),c=[],l=new li;for(let e of i)for(let n=0;n<3;n++){let r=e.rot+n*2.3,i=e.x+(n?Math.sin(r)*e.h*1.5:0),a=e.z+(n?Math.cos(r)*e.h*1.5:0),s=(n?.34:1)*2*e.hl/Math.max(o.x,o.z);l.position.set(i,t.ground(i,a)-.12*s,a),l.rotation.set(0,e.rot+(o.x>o.z?Math.PI/2:0)+n,n*.3),l.scale.setScalar(s),l.updateMatrix(),c.push({x:i,z:a,big:n===0,d:0,m:l.matrix.clone()})}s.castShadow=s.receiveShadow=!0,s.frustumCulled=!1,e.add(s);let u=new U,d=new U;return e=>{e.getWorldPosition(u),e.getWorldDirection(d);let t=c.filter(e=>(e.d=Math.hypot(e.x-u.x,e.z-u.z),e.d<(e.big?260:70)&&(e.d<15||((e.x-u.x)*d.x+(e.z-u.z)*d.z)/e.d>.35))).sort((e,t)=>e.d-t.d).slice(0,60);t.forEach((e,t)=>s.setMatrixAt(t,e.m)),s.count=t.length,s.instanceMatrix.needsUpdate=!0}}(o,e,t,n);(function(e,t,n){let r=n.simple(2829619,.6),i=(i,a,o=!1)=>{let s=Math.round(i/2),c=t.half[s]*2+5.6,l=n.simple(0xffffff,.75);l.map=a(1024,Math.round(2048/c));let u=new Es(new ru(c,2,.5),[r,r,r,r,l,l]);if(u.position.set(t.x[s],t.y[s]+7,t.z[s]),u.rotation.y=t.heading[s],u.castShadow=!0,e.add(u),o)for(let e of[-1,1]){let t=new Es(new ru(.4,9,.4),r);t.position.set(e*(c/2-.3),-3.6,0),t.castShadow=!0,u.add(t)}};i(t.startS,(e,t)=>n5(`START`,`#d8401f`,`#fff5e6`,e,t)),i(t.finishS,(e,t)=>n5(`FINISH`,`#1c1a26`,`#fff5e6`,e,t));let a=p8(`boards`),o=t.checkpoints;a.length&&o.length>2&&[1,o.length-1].forEach((e,t)=>i(o[e],(e,n)=>_8(a[t%a.length],e,n),!0));let s=new wc(new au(.06,.07,5,8).translate(0,2.5,0),r,t.checkpoints.length*2),c=n.simple(0xffffff,.8),l=n5(``,`#f0a81e`,`#17151f`,64,128),u=l.image.getContext(`2d`);for(let e=0;e<16;e++)for(let t=0;t<8;t++)(e<3||e>12)&&(u.fillStyle=(e+t)%2?`#fff5e6`:`#17151f`,u.fillRect(t*8,e*8,8,8));c.map=l,c.side=2;let d=new wc(new su(1.5,3,6,1).translate(.8,3.4,0),c,t.checkpoints.length*2),f=d.geometry.attributes.position;for(let e=0;e<f.count;e++)f.setZ(e,Math.sin(f.getX(e)*3.2)*.16);d.geometry.computeVertexNormals();let p=new li;t.checkpoints.forEach((e,n)=>{let r=Math.round(e/2);for(let e of[0,1]){let i=(e?1:-1)*(t.half[r]+2.4),a=t.x[r]-Math.cos(t.heading[r])*i,o=t.z[r]+Math.sin(t.heading[r])*i;p.position.set(a,t.ground(a,o)-.2,o),p.rotation.y=t.heading[r]+(e?Math.PI:0),p.updateMatrix(),s.setMatrixAt(n*2+e,p.matrix),d.setMatrixAt(n*2+e,p.matrix)}}),s.castShadow=d.castShadow=!0,s.frustumCulled=d.frustumCulled=!1,e.add(s,d)})(o,e,n),function(e,t,n){let r=[];for(let e=6;e<t.n-6;e++)Math.abs(t.curve[e])>.026&&(r.length===0||e-r[r.length-1].i>=4)&&r.push({i:e,right:t.curve[e]>0});let i=n.simple(5593182,.6);for(let n of[!0,!1]){let a=r.filter(e=>e.right===n);if(!a.length)continue;let o=new cs({map:n5(n?`›`:`‹`,`#f0b429`,`#17151f`,128,128),color:0xd8d8d8}),s=new wc(new su(1.5,1.5),o,a.length),c=new wc(new ru(1.6,1.6,.08).translate(0,0,-.06),i,a.length),l=new wc(new ru(.12,2.4,.08).translate(0,-1.2,-.1),i,a.length),u=new li;a.forEach(({i:e},r)=>{let i=(n?-1:1)*(t.half[e]+2.7);u.position.set(t.x[e]-Math.cos(t.heading[e])*i,t.y[e]+1.75,t.z[e]+Math.sin(t.heading[e])*i),u.rotation.y=t.heading[e]+Math.PI+(n?.5:-.5),u.updateMatrix();for(let e of[s,c,l])e.setMatrixAt(r,u.matrix)}),c.castShadow=l.castShadow=!0,s.frustumCulled=c.frustumCulled=l.frustumCulled=!1,e.add(s,c,l)}}(o,e,n);let f=function(e,t,n,r,i,a){let o=t.props.filter(e=>e.type===`tree`).map(e=>{let n=new G().compose(new U(e.x,t.ground(e.x,e.z)-.1,e.z),new pn().setFromAxisAngle(new U(0,1,0),e.rot),new U(e.h,e.h*.95,e.h));return{x:e.x,z:e.z,m:n,d:0}}),s=T0(t.seed,5,6,7),c=(t.cols-2)*8,u=(t.rows-2)*8,d=[];for(let e=0;e<9e3&&d.length<X.woods;e++){let e=t.minX+s()*c,n=t.minZ+s()*u;if(E0(e/70,n/70,t.seed+9)<-.15||r5(t,e,n)<58)continue;let r=t.ground(e,n);if(r<-1.6)continue;let i=.7+s()*.75;d.push({x:e,z:n,m:new G().makeScale(i,i,i).setPosition(e,r-.3,n),d:0})}let f=function(e,t,n,r,i){let a=T0(t.seed,11,12,13),o=ov(),s=[],c=new li;for(let e=8;e<t.n-2;e++)for(let n of[-1,1]){if(a()<(X.plain?.75:.45))continue;let r=t.half[e]+5.5+a()*a()*34,i=t.x[e]-Math.cos(t.heading[e])*n*r,l=t.z[e]+Math.sin(t.heading[e])*n*r,u=t.ground(i,l);if(u<-1.8||t.near(i,l,o)&&o.dist<t.half[o.i]+5||t5(t,i,l,5)||t.props.some(e=>e.type!==`tree`&&e.type!==`rock`&&Math.hypot(e.x-i,e.z-l)<e.hl+1.5))continue;let d=.1+a()*.12;c.position.set(i,u-d*2.4,l),c.rotation.y=a()*6.28,c.scale.set(d*(1+a()*.5),d*(.9+a()*.3),d*(1+a()*.5)),c.updateMatrix(),s.push({x:i,z:l,m:c.matrix.clone(),d:0})}let l=new wc(n.part.far_Leaves,r.leaves(void 0,void 0,nx(X.bush)),i.bushes);return l.castShadow=l.receiveShadow=!0,l.frustumCulled=!1,e.add(l),(e,t)=>{let n=s.filter(n=>{let r=n.x-e.x,i=n.z-e.z;return n.d=Math.hypot(r,i),n.d<130&&(r*t.x+i*t.z)/n.d>.35}).sort((e,t)=>e.d-t.d).slice(0,i.bushes);n.forEach((e,t)=>l.setMatrixAt(t,e.m)),l.count=n.length,l.instanceMatrix.needsUpdate=!0}}(e,t,n,r,i),p=function(e,t){if(X.tree===`cactus`){let e=t.cactus(),n=gx(12);return{near:[[n,e]],far:[[gx(6),e]],picture:[new Es(n,new cs({color:nx(X.leaf).multiplyScalar(.7)}))]}}let n=X.tree===`pine`?function(e){let t=document.createElement(`canvas`);t.width=t.height=256;let n=t.getContext(`2d`),r=T0(5,1,2,3);n.lineCap=`round`;let i=(t,i,a,o)=>{let[s,c]=[Math.sin(a),-Math.cos(a)];n.strokeStyle=`#4a3a26`,n.lineWidth=3,n.beginPath(),n.moveTo(t,i),n.lineTo(t+s*o,i+c*o),n.stroke();for(let l=0;l<o;l+=2.2)for(let u of[-1,1]){let d=a+u*(.55+r()*.5),f=10+r()*9,p=95+r()*75,m=e&&r()<.85-l/o*.5;n.strokeStyle=m?`rgb(${p+62},${p+74},${p+84})`:`rgb(${p*.62},${p},${p*.55})`,n.lineWidth=2.1,n.beginPath(),n.moveTo(t+s*l,i+c*l),n.lineTo(t+s*l+Math.sin(d)*f,i+c*l-Math.cos(d)*f),n.stroke()}};for(let e=0;e<9;e++){let t=248-e*25,n=112*(1-e/10)+14;for(let e of[-1,1])i(128,t,e*1.05,n)}i(128,256,0,232);let a=new El(t);return a.colorSpace=pt,a.anisotropy=4,a}(X.snow>0):e.map.leaves,[r,i]=[t.bark(),t.leaves(void 0,n)],a=X.tree===`pine`?_x(18,10):{bark:e.part.near_Bark,leaves:e.part.near_Leaves},o=X.tree===`pine`?_x(11,7):{bark:e.part.far_Bark,leaves:e.part.far_Leaves};return{near:[[a.bark,r],[a.leaves,i]],far:[[o.bark,r],[o.leaves,i]],picture:[new Es(a.bark,new cs({map:e.map.bark})),new Es(a.leaves,new cs({map:n,color:nx(X.leaf),alphaTest:.4,side:2}))]}}(n,r),m=([t,n],r,i)=>{let a=new wc(t,n,r);return a.castShadow=i,a.receiveShadow=!0,a.frustumCulled=!1,e.add(a),a},h=p.near.map(e=>m(e,i.nearTrees,!0)),g=p.far.map((e,t)=>m(e,i.farTrees,t===p.far.length-1)),v=new wc(new su(15,15).translate(0,6.5,0),r.leaves(function(e,t){let n=new yi;n.add(...e);let r=new bf(-7.5,7.5,14,-1,1,60);r.position.set(0,0,30);let i=new ar(256,256,{type:_,generateMipmaps:!0,minFilter:l}),a=t.shadowMap.enabled;t.shadowMap.enabled=!1;let o=t.getClearAlpha();return t.setClearColor(3951132,0),t.setRenderTarget(i),t.render(n,r),t.setRenderTarget(null),t.setClearColor(0,o),t.shadowMap.enabled=a,i.texture}(p.picture,a)),o.length+d.length);v.frustumCulled=!1,e.add(v);let y=new U(1e9,0,0),b=new U,x=new U,S=new U;return e=>{if(e.getWorldPosition(S),e.getWorldDirection(b),S.distanceToSquared(y)<36&&b.dot(x)>.985)return!1;y.copy(S),x.copy(b),f(S,b);let t=e=>{let t=e.x-S.x,n=e.z-S.z;return e.d=Math.hypot(t,n),e.d<34||e.d<i.treeRange&&(t*b.x+n*b.z)/e.d>.35},n=o.filter(t).sort((e,t)=>e.d-t.d),r=0,a=0,s=0;for(let e of n)if(r<i.nearTrees&&e.d<95){for(let t of h)t.setMatrixAt(r,e.m);r++}else if(s<i.farTrees&&e.d<150){for(let t of g)t.setMatrixAt(s,e.m);s++}else v.setMatrixAt(a++,e.m);for(let e of d)t(e)&&v.setMatrixAt(a++,e.m);v.count=a,v.instanceMatrix.needsUpdate=!0;for(let[e,t]of[[h,r],[g,s]])for(let n of e)n.count=t,n.instanceMatrix.needsUpdate=!0;return!0}}(o,e,t,n,r,i);return function(e,t,n,r){let i=T0(t.seed,21,22,23),a=[],o=[],s=[];for(let e=0;e<9;e++){let e=i()*6.28,t=.06+i()*.36,n=.22+i()*.34,[r,c]=[Math.sin(e)*t,Math.cos(e)*t],l=i()*6.28,[u,d]=[Math.sin(l)*.035,Math.cos(l)*.035];a.push(r-u,0,c-d,r+u,0,c+d,r+Math.sin(e)*n*.4,n,c+Math.cos(e)*n*.4);for(let t=0;t<3;t++){o.push(Math.sin(e)*.3,.95,Math.cos(e)*.3);let n=t===2?1.5:.55;s.push(n,n,n*(t===2?.8:.9))}}let c=new go;c.setAttribute(`position`,new q(a,3)),c.setAttribute(`normal`,new q(o,3)),c.setAttribute(`color`,new q(s,3));let l=n.grass(),u=ov(),d=new li,f=new K,p=X.flowers;for(let n=0;n<t.n-1;n+=24){let a=[];for(let e=n;e<Math.min(t.n-1,n+24);e++)for(let n=0;n<46*r.grass*X.tufts;n++){let n=i()<.5?-1:1,r=t.half[e]+2.1+i()*(.3+i()*.7)*20,o=i()*2-1,s=t.x[e]-Math.cos(t.heading[e])*n*r+Math.sin(t.heading[e])*o,c=t.z[e]+Math.sin(t.heading[e])*n*r+Math.cos(t.heading[e])*o,l=t.ground(s,c);if(l<-3+2.4||t.near(s,c,u)&&u.dist<t.half[u.i]+1.9||t5(t,s,c,2.5)||t.fords.some(e=>u.s>e.s0-4&&u.s<e.s1+4&&l<e.level+.1))continue;let m=E0(s/9,c/9,t.seed+31);if(m<-.25)continue;let h=.7+i()*.6+m*.5;d.position.set(s,l-.03,c),d.rotation.y=i()*6.28,d.scale.set(h*1.3,h,h*1.3),d.updateMatrix();let g=p.length>0&&m>(X.id===`autumn`?.1:.35)&&i()<(X.id===`autumn`?.3:.12);X.plain?f.setHex(0xa08a50):(e5(l,f),f.r*=1.5,f.b*=.55),f.multiplyScalar(.8+i()*.35),g&&f.setHex(p[Math.floor(i()*p.length)]),a.push({m:d.matrix.clone(),c:f.clone()})}if(!a.length)continue;let o=new wc(c,l,a.length);a.forEach((e,t)=>{o.setMatrixAt(t,e.m),o.setColorAt(t,e.c)}),o.receiveShadow=!0,o.computeBoundingSphere(),o.layers.set(1);let s=o.boundingSphere,m=new ns;m.position.copy(s.center),o.position.copy(s.center).negate(),m.addLevel(o,0),m.addLevel(new li,78+s.radius),m.layers.enable(1),e.add(m)}}(o,e,n,r),function(e,t,n){let r=document.createElement(`canvas`);r.width=1024,r.height=64;let i=r.getContext(`2d`),a=T0(t.seed,41,42,43),o=e=>e[Math.floor(a()*e.length)];for(let e=0;e<44;e++){if(a()<.14)continue;let t=12+e*23+a()*6,n=12+a()*12;if(i.fillStyle=o([`#c7331a`,`#1a7a82`,`#d9961c`,`#57408a`,`#e4dccb`,`#2f4a78`,`#7a8f3a`,`#222`]),i.beginPath(),i.roundRect(t-9,n+13,18,64,7),i.fill(),a()<.3)for(let e of[-1,1])i.fillRect(t+e*9-2,n-8,4,28);i.fillStyle=o([`#f0c8a4`,`#c98f66`,`#8a5a3c`,`#5a3826`,`#e2b08a`]),i.beginPath(),i.arc(t,n+6,7,0,7),i.fill(),i.fillStyle=o([`#2a1c14`,`#5a3a1e`,`#b08a4a`,`#c7331a`,`#eee`]),i.beginPath(),i.arc(t,n+4,7.4,Math.PI,0),i.fill()}let s=new El(r);s.colorSpace=pt,s.wrapS=uu;let c=n.simple(0xffffff,.9);c.map=s,c.alphaTest=.5,c.side=2;let l=n.simple(0xffffff,.7);l.map=n5(`SUNLAP`,`#d8401f`,`#fff5e6`,512,166);let u=[l];for(let e of p8(`boards`)){let t=n.simple(0xffffff,.7);t.map=_8(e,512,166),u.push(t)}if(u.length>1)u.shift();else{let e=n.simple(0xffffff,.7);e.map=_8(m8,512,166),u.push(l,e)}let d=t.props.filter(e=>e.type===`board`);for(let[n,r,i]of[[`stand`,c,null],...u.map((e,t)=>[`board`,e,d.filter((e,n)=>n%u.length===t)])]){let a=[],o=[],s=[],c=[],l=(e,n,r,i,l,u,d)=>{let f=Math.sin(e.rot),p=Math.cos(e.rot),m=t.ground(e.x,e.z)-.4,h=a.length/3;for(let[t,c]of[[-1,0],[1,0],[1,1],[-1,1]]){let h=t*e.hl*d*-1;a.push(e.x+n*p+h*f,m+(c?i:r),e.z-n*f+h*p),o.push(d*p,0,d*-f),s.push(t<0?l:u,c)}c.push(h,h+1,h+2,h,h+2,h+3)};for(let e of t.props)if(!(e.type!==n||i&&!i.includes(e))){if(n===`board`)for(let t of[-1,1])l(e,t*.14,.8,3,0,1,t);else for(let t=0;t<5;t++)l(e,-2.6+t*1.35,.4+t*.62,1.55+t*.62,t*.37,t*.37+e.hl/10,-1)}if(!c.length)continue;let u=new go;u.setAttribute(`position`,new q(a,3)),u.setAttribute(`normal`,new q(o,3)),u.setAttribute(`uv`,new q(s,2)),u.setIndex(c);let d=new Es(u,r);d.receiveShadow=!0,e.add(d)}}(o,e,n),X.id!==`snow`&&function(e,t,n){let r=T0(t.seed,51,52,53),i=new ou([[0,0],[.9,.1],[2,2.2],[4.2,5.6],[5,8.6],[4.2,11.8],[2.2,13.6],[0,14.1]].map(([e,t])=>new H(e,t)),16).toNonIndexed(),a=i.attributes.position,o=[];for(let e=0;e<a.count;e+=3){let t=Math.atan2(a.getX(e)+a.getX(e+1)+a.getX(e+2),a.getZ(e)+a.getZ(e+1)+a.getZ(e+2)),n=Math.floor((t+Math.PI)/(Math.PI*2)*16)%2;for(let e=0;e<3;e++)o.push(...n?[1,1,1]:[2.6,2.4,2])}i.setAttribute(`color`,new q(o,3));let s=n.simple(0xffffff,.7);s.vertexColors=!0;let c=[];for(let e=0;e<9;e++){let n=Math.floor((e+.5)/9*t.n),i=r()<.5?-1:1,a=90+r()*120;c.push({x:t.x[n]-Math.cos(t.heading[n])*i*a,y:t.y[n]+38+r()*45,z:t.z[n]+Math.sin(t.heading[n])*i*a,s:1+r()*.6})}let l=new wc(i,s,c.length),u=new wc(new ru(1.3,1.1,1.3).translate(0,-2.4,0),n.simple(6964006,.9),c.length),d=new li,f=[yx.hot,yx.teal,yx.yellow,yx.purple];c.forEach((e,t)=>{d.position.set(e.x,e.y,e.z),d.scale.setScalar(e.s),d.updateMatrix(),l.setMatrixAt(t,d.matrix),u.setMatrixAt(t,d.matrix),l.setColorAt(t,new K(f[t%4]).multiplyScalar(1.1))}),l.frustumCulled=u.frustumCulled=!1,e.add(l,u)}(o,e,n),X.mesas&&function(e,t,n){let r=T0(t.seed,71,72,73),i=[],a=new li;for(let e=0;e<1500&&i.length<X.mesas;e++){let e=t.minX+r()*(t.cols-2)*8,n=t.minZ+r()*(t.rows-2)*8,o=r5(t,e,n),s=12+r()*26;o<s*1.7+26||o>260||i.some(t=>Math.hypot(t.elements[12]-e,t.elements[14]-n)<s*1.5)||(a.position.set(e,Math.max(-3,t.ground(e,n))-2,n),a.rotation.y=r()*6.28,a.scale.set(s,22+r()*34+s*.4,s*(.7+r()*.7)),a.updateMatrix(),i.push(a.matrix.clone()))}let o=n.stone();for(let t of[0,1,2]){let n=i.filter((e,n)=>n%3===t);if(!n.length)continue;let r=new wc(vx(t+3),o,n.length);n.forEach((e,t)=>r.setMatrixAt(t,e)),r.receiveShadow=!0,r.frustumCulled=!1,e.add(r)}}(o,e,n),X.lamps&&function(e,t,n){let r=[],i=[],a=[];for(let e of t.props){if(e.type!==`lamp`)continue;let[n,o]=[e.x+Math.sin(e.rot)*2.6,e.z+Math.cos(e.rot)*2.6],s=r.length/3;for(let e=0;e<=10;e++)for(let c=0;c<=10;c++){let[l,u]=[c/10*2-1,e/10*2-1],[d,f]=[n+l*12,o+u*12];if(r.push(d,t.ground(d,f)+.06,f),i.push(l,u),e<10&&c<10){let t=s+e*11+c;a.push(t,t+10+1,t+1,t+1,t+10+1,t+10+2)}}}let o=new go;o.setAttribute(`position`,new q(r,3)),o.setAttribute(`at`,new q(i,2)),o.setIndex(a);let s=new Es(o,new gu({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2,toneMapped:!1,blending:5,blendSrc:208,blendDst:201,blendSrcAlpha:200,blendDstAlpha:201,uniforms:{power:{value:(n.post?24:3.4)*(X.night?1:n.post?.09:.2)}},vertexShader:`attribute vec2 at; varying vec2 u; varying float far; void main(){ u = at; vec4 v = viewMatrix * vec4(position, 1.0); far = -v.z; gl_Position = projectionMatrix * v; }`,fragmentShader:`varying vec2 u; varying float far; uniform float power; void main(){ float r = length(u); float f = pow(max(0.0, 1.0 - r * r), 2.0) * (1.0 - smoothstep(120.0, 420.0, far)); gl_FragColor = vec4(vec3(1.0, 0.52, 0.2) * power * f, 1.0); }`}));s.layers.set(1),s.renderOrder=1,e.add(s)}(o,e,r),X.fall&&o.add(function(e,t,n){let r=T0(6,6,6,6),i=Math.round(e.n*n),a=new go;a.setAttribute(`position`,new q(Array.from({length:i*3},r),3));let o=new gu({transparent:!0,depthWrite:!1,uniforms:{time:t,tint:{value:new U(...e.color)},size:{value:e.size},tall:{value:1}},blending:5,blendSrcAlpha:200,blendDstAlpha:201,vertexShader:`uniform float time; uniform float size; uniform float tall; varying float a;
      void main(){ vec3 box = vec3(44.0, 22.0, 44.0); float t = time;
        vec3 p = position * box + vec3(sin(t * 0.7 + position.y * 40.0) * ${e.sway.toFixed(1)}, -t * ${e.speed.toFixed(1)} * (0.7 + position.x * 0.6), cos(t * 0.6 + position.x * 40.0) * ${e.sway.toFixed(1)});
        p = mod(p - cameraPosition + box * 0.5, box) - box * 0.5;
        vec4 v = viewMatrix * vec4(p + cameraPosition, 1.0); gl_Position = projectionMatrix * v;
        float px = size * (0.6 + position.z) * tall * projectionMatrix[1][1] / max(0.1, -v.z);
        a = smoothstep(22.0, 12.0, length(p)) * smoothstep(0.8, 3.0, -v.z) * min(1.0, px * px * 0.5); gl_PointSize = clamp(px, 1.5, 14.0); }`,fragmentShader:`uniform vec3 tint; varying float a; void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(tint, a * 0.85 * (1.0 - smoothstep(0.35, 1.0, r)));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`}),s=new Cl(a,o),c=new H;return s.onBeforeRender=e=>void(o.uniforms.tall.value=(e.getRenderTarget()?.height??e.getDrawingBufferSize(c).y)*1),s.frustumCulled=!1,s.layers.set(1),s.renderOrder=4,s}(X.fall,n.shared.time,r.level===`low`?.3:r.level===`medium`?.6:1)),o.add(function(){let e=[],t=[],n=[],r=new K(...X.ridge.shade),i=new K,a=(e,t,n)=>{let r=E0(e*4+7,t*4+7,5)*.5,[i,a]=[e*3+r+40,t*3-r+40],o=.72+.42*E0(i,a,3),s=1-Math.abs(E0(i*2.6+r*2,a*2.6,8)),c=1-Math.abs(E0(i*8+r*5,a*8-r*3,11));return 5+Math.sin(Math.min(1,n*1.25)*1.5708)*(12+X.ridge.up*78*o*(.35+.5*s*s+.3*c*(.3+n)))},o=(e,t,n)=>{let r=e/420*Math.PI*2,i=1-t/12,o=640+i*220;return n.set(Math.sin(r)*o,a(Math.sin(r)*o/850,Math.cos(r)*o/850,i),Math.cos(r)*o)},[s,c,l]=[new U,new U,new U],u=new U(E8.x,X.light,E8.z).normalize(),d=nx(X.ridge.shade).lerp(tx,.25).multiply(new K(...X.sunColor)).multiplyScalar(1.9);for(let a=0;a<13;a++)for(let f=0;f<=420;f++){o(f,a,s),c.copy(o(f+1,a,c)).sub(s),l.copy(o(f,a+1,l)).sub(s);let p=c.cross(l).normalize();p.y<0&&p.negate();let m=Math.max(0,p.dot(u));i.copy(r).lerp(d,m*.75),X.snow&&i.lerp(new K(.62,.68,.8).lerp(new K(1.05,1,.97),m),fn.smoothstep(s.y*p.y,30,75)*.9),i.lerp(tx,fn.clamp(.66-s.y/260,.32,1)+(1-fn.smoothstep(s.y,4,30))*.3),e.push(s.x,a===12?-40:s.y,s.z),t.push(i.r,i.g,i.b);let h=a*421+f;a<12&&f<420&&n.push(h,h+420+1,h+1,h+1,h+420+1,h+420+2)}let f=T0(9,8,7,6),p=X.night,m=[],h=[],g=p?260:[`harbor`,`autumn`].includes(X.id)?46:0;for(let a=0;a<g;a++){let o=p?a/g*Math.PI*2:2.1+a/46*.75,s=p?.35+.65*Math.max(0,E0(Math.sin(o)*2.2+9,Math.cos(o)*2.2+9,4)+.35):1-Math.abs(a/23-1),[c,l]=p?[.007+f()*.009,18+(f()*110+24)*s]:[.006+f()*.007,16+(f()*46+12)*s];if(p)for(let e=7;e<l-3;e+=4.2)for(let t=-.72;t<.8;t+=.36)f()>.42||(m.push(Math.sin(o+t*c)*625,e*.76,Math.cos(o+t*c)*625),i.setHex([0xffb765,0xffd9a0,0x9cc4ff][Math.floor(f()*2.4)]).multiplyScalar(.5+f()),h.push(i.r,i.g,i.b));let u=e.length/3;i.copy(tx).lerp(r,.42+f()*.2);for(let[n,r]of[[o-c,l],[o-c,-10],[o+c,l],[o+c,-10]])e.push(Math.sin(n)*630,r*.76,Math.cos(n)*630),t.push(i.r,i.g,i.b);n.push(u,u+1,u+2,u+2,u+1,u+3)}let _=new go;_.setAttribute(`position`,new q(e,3)),_.setAttribute(`color`,new q(t,3)),_.setIndex(n);let v=new Es(_,new cs({vertexColors:!0,fog:!1,side:2,depthWrite:!1}));v.frustumCulled=!1,v.renderOrder=-.5;let y=e=>{e.onBeforeRender=(t,n,r)=>{e.position.setFromMatrixPosition(r.matrixWorld),e.position.y*=.5,e.updateMatrixWorld(),e.modelViewMatrix.multiplyMatrices(r.matrixWorldInverse,e.matrixWorld)}};y(v);let b=new ui;if(b.add(v),m.length){let e=new go;e.setAttribute(`position`,new q(m,3)),e.setAttribute(`color`,new q(h,3));let t=new Cl(e,new vl({size:2,sizeAttenuation:!1,vertexColors:!0,fog:!1,depthWrite:!1}));t.frustumCulled=!1,t.renderOrder=-.4,y(t),b.add(t)}return b}()),o.traverse(e=>{e instanceof Es&&!r.cascades&&(e.castShadow=e.receiveShadow=!1)}),{scene:o,sky:c,frame:e=>{f(e)&&d(e)}}}(t,n,this.mats,o,e,this.clouds.texture),this.scene=this.world.scene;for(let e of c.children.slice())this.scene.add(e);if(this.csm)this.csm.parent=this.scene;else{let e=new Sf(ex,4.2*X.power);e.position.set(E8.x,X.light,E8.z),this.scene.add(e)}X.lamps&&(this.beam=new _f(0xffe6c0,X.night?900:420,110,.5,.75,1.5),this.scene.add(this.beam,this.beam.target));let u=new vm(e),d=new yi;d.add(Sx(n,this.clouds.texture));let f=e.toneMapping;e.toneMapping=0,this.env=u.fromScene(d,0,.1,1e3),u.dispose(),this.scene.environment=this.env.texture,this.scene.environmentIntensity=.85*X.fill,this.mirror=new vp(o.mirrorSize,{type:_,generateMipmaps:!0,minFilter:l}),this.mirrorCamera=new tp(.5,950,this.mirror),this.mats.shared.mirror.value=this.mirror.texture,this.setCar(n,a),this.ghost=function(e){let t=new ui,n=new gu({transparent:!0,depthWrite:!1,uniforms:{a:{value:1},bold:{value:0}},vertexShader:`varying vec3 n; varying vec3 v; void main(){ vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }`,fragmentShader:`varying vec3 n; varying vec3 v; uniform float a; uniform float bold; void main(){ float f = pow(1.0 - abs(dot(normalize(n), normalize(v))), 1.6); // The bold look is deep blue with a white edge: it stands out from road, snow and leaves for color-blind players too.
      gl_FragColor = mix(vec4(vec3(0.55, 0.85, 1.0) * (0.5 + f), (0.16 + f * 0.6) * a), vec4(mix(vec3(0.0, 0.1, 1.0), vec3(1.6), smoothstep(0.35, 0.8, f)), 0.85 * a), bold);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`});for(let r of[`gt_Body`,`gt_Cabin`])t.add(new Es(e.part[r],n));return t.scale.setScalar(v8),{root:t,material:n}}(n),this.ghost.root.traverse(e=>e.layers.set(1)),this.ghost.root.visible=!1,this.scene.add(this.ghost.root),this.crowd=new hb(this.mats,o.crowd,o.cascades>0),this.scene.add(this.crowd.mesh,this.crowd.clear),this.blob=new Es(new su(3,5.6).rotateX(-Math.PI/2),new gu({transparent:!0,depthWrite:!1,polygonOffset:!0,polygonOffsetFactor:-3,polygonOffsetUnits:-3,uniforms:{a:{value:.5}},blending:5,blendSrcAlpha:200,blendDstAlpha:201,vertexShader:`varying vec2 u; void main(){ u = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,fragmentShader:`varying vec2 u; uniform float a; void main(){ float r = length(max(abs(u) - vec2(0.42, 0.6), 0.0) / vec2(0.58, 0.4)); gl_FragColor = vec4(0.01, 0.01, 0.015, a * (1.0 - smoothstep(0.0, 1.0, r))); }`})),this.blob.layers.set(1),this.scene.add(this.blob),this.puffs=new ox(o,this.mats.shared),this.puffs.mesh.layers.set(1),this.ripples=new fx(o.rippleSize,this.mats.shared),i.layers.enable(1),o.post?this.post=new px(o,this.puffs.mesh,this.puffs.material):this.scene.add(this.puffs.mesh);let p=Math.round(t.startS/2);this.mirrorCamera.position.set(t.x[p],t.y[p]+1.6,t.z[p]),this.world.frame(i);let m=e.shadowMap.enabled;this.mirrorCamera.update(e,this.scene),e.shadowMap.enabled=m,e.toneMapping=f}setCar(e,t){this.car&&this.scene.remove(this.car.root),this.car=function(e,t,n,r){let i=new ui,a=new ui;i.add(a);let o=t.paint(r.trim??b8,`plain`),s={kind:{value:r.pattern??0},color:{value:o.color}},c=t.paint(r.color,`paint`,s),l=t.paint(723727,`plain`),u=t.paint(789517,`plain`);u.roughness=.9;let d=t.paint(r.rim??x8,`metal`),f=t.glow(0xff1408,.7),p=[c,o,d].map(e=>e.color.clone()),m=[[`gt_Body`,c],[`gt_Cabin`,c],[`gt_Trim`,o],[`gt_Dark`,l],[`gt_Seat`,t.paint(2759188,`plain`)],[`gt_Rim`,d],[`gt_Head`,t.glow(0xfff0d0,2.4)],[`gt_Tail`,f],[`gt_Cal`,t.paint(0xe0a010,`plain`)],[`gt_Glass`,t.paint(460812,`glass`)]],h=(t,r,i)=>{let a=new Es(e.part[t],r);return a.castShadow=n.cascades>0&&!/Glass|Seat|Head|Tail|Cal/.test(t),a.receiveShadow=!/Head|Tail/.test(t),i.add(a),a};for(let[e,t]of m)h(e,t,a).renderOrder=e===`gt_Glass`?2:0;let g=p8(`car`)[0];if(g){let n=new Es(e.part.gt_Body),r=t.simple(0xffffff,.35);r.map=_8(g),r.polygonOffset=!0,r.polygonOffsetFactor=r.polygonOffsetUnits=-4;let[i,o,s]=e.sticker??[.42,.42,.68],c=[[[.66,i,-.02],[0,Math.PI/2,0],[.84,.21,.3]],[[-.66,i,-.02],[0,-Math.PI/2,0],[.84,.21,.3]],[[0,o,-1.38],[0,Math.PI,0],[s,s/4,.3]]];for(let[e,t,i]of c){let o=new Es(new r8(n,new U(...e),new _r(...t),new U(...i)),r);o.receiveShadow=!0,a.add(o)}}a.scale.setScalar(v8);let _=[],v=new cs({map:function(){let e=document.createElement(`canvas`);e.width=e.height=128;let t=e.getContext(`2d`),n=t.createRadialGradient(64,64,0,64,64,64);for(let[e,t,r]of[[0,150,1],[.16,120,1],[.2,70,.75],[.55,62,.72],[.8,80,.8],[.86,150,1],[.97,120,1],[1,60,0]])n.addColorStop(e,`rgba(${t},${t},${t+6},${r})`);t.fillStyle=n,t.fillRect(0,0,128,128);let r=new El(e);return r.colorSpace=pt,r}(),transparent:!0,opacity:0,depthWrite:!1,blending:5,blendSrcAlpha:200,blendDstAlpha:201,side:2}),y=new iu(.186,32).rotateY(Math.PI/2).translate(.113,0,0);for(let[e,t]of y8){let n=new ui;n.position.set(e*v8,.27*v8,t*v8),n.scale.setScalar(v8);let r=new ui;r.rotation.y=e<0?Math.PI:0;let a=new ui;h(`wheel2_Tyre`,u,a),h(`wheel2_Rim`,d,a),h(`wheel2_Disc`,l,r);let o=new Es(y,v);o.renderOrder=1,r.add(a,o),n.add(r),i.add(n),_.push({spin:a,turn:n})}return{root:i,body:a,wheels:_,pipes:[-.17,.17].map(e=>new U(e*v8,.25*v8,-1.44*v8)),setBrake:e=>void f.color.set(0xff1408).multiplyScalar(e?5:.7),setSpin:e=>{v.opacity=Math.min(.92,Math.max(0,(e-5)/14))},setPaint:e=>[e.color,e.trim??b8,e.rim??x8].forEach((e,t)=>p[t].setHex(e)),setPattern:e=>void(s.kind.value=e),fade:e=>[c,o,d].forEach((t,n)=>t.color.lerp(p[n],1-Math.exp(-e*9)))}}(e,this.mats,this.look,t),this.flames??=new sx(this.car.pipes,this.mats.shared),this.car.root.add(this.flames.group),this.car.root.traverse(e=>e.layers.set(1)),this.scene.add(this.car.root)}crowd;set mud(e){this.mats.shared.mud.value=Math.sqrt(e)}set blur(e){this.post&&(this.post.blur=e)}resize(e,t){this.post?.resize(Math.max(8,Math.floor(e)),Math.max(8,Math.floor(t))),this.csm?.updateFrustums()}cut(){this.post?.cut()}waterAt(e,t){for(let n of this.track.fords)if(e>n.s0&&e<n.s1&&t<n.level)return n.level;return t<-2.9?-3:null}frame(e,t,n){let{renderer:r,camera:i,car:a}=this;this.time+=e,a.fade(e),this.mats.shared.time.value=this.time,this.world.frame(i),i.updateMatrixWorld(),a.root.updateMatrixWorld(),this.mats.shared.sunView.value.copy(E8).transformDirection(i.matrixWorldInverse);let o=a.root.position;if(this.blob.position.set(o.x,o.y-n+.05,o.z),this.blob.quaternion.copy(a.root.quaternion),this.blob.material.uniforms.a.value=(this.look.cascades?.55:.75)*Math.max(.1,1-n/4),this.beam&&(this.beam.position.set(0,.9,2.3).applyMatrix4(a.root.matrixWorld),this.beam.target.position.set(0,-1.2,22).applyMatrix4(a.root.matrixWorld),this.beam.target.updateMatrixWorld()),this.ripples.frame(r,e,o.x,o.z,t),this.puffs.frame(e),a.pipes.forEach((e,t)=>this.pipes[t].copy(e).add(new U(0,0,-.35)).applyMatrix4(a.root.matrixWorld)),this.look.mirrorEvery&&this.count++%this.look.mirrorEvery===0){this.mirrorCamera.position.set(o.x,o.y+.9,o.z),this.mirrorCamera.updateMatrixWorld();let e=this.mirrorCamera.children[this.face],t=r.shadowMap.autoUpdate;r.shadowMap.autoUpdate=!1,r.setRenderTarget(this.mirror,this.face),r.render(this.scene,e),r.setRenderTarget(null),r.shadowMap.autoUpdate=t,this.face=(this.face+1)%6}this.csm&&(this.csm.updateFrustums(),this.csm.update()),this.post?this.post.draw(r,this.scene,i,a.root,this.pipes,this.flames.power,e,this.time):r.render(this.scene,i)}dispose(){this.post?.dispose(),this.clouds.dispose(),this.ripples.dispose(),this.mirror.dispose(),this.env.dispose(),this.csm?.dispose();let e=new Set(Object.values(this.art.part));this.scene.traverse(t=>{if(t instanceof Es||t instanceof Cl){e.has(t.geometry)||t.geometry.dispose();for(let e of[t.material].flat())e.dispose();t instanceof wc&&t.dispose()}}),this.renderer.renderLists.dispose()}},Z=e=>document.getElementById(e);document.title=f0,Z(`name`).textContent=f0;var a5=new URLSearchParams(location.search),o5=matchMedia(`(pointer: coarse)`).matches,s5=!wy(`learned`,!1)&&!a5.has(`skip`),c5=!1,l5=0,u5=b2(new Date),d5=!1,f5=()=>sv(a5.has(`harbor`)?ty:ey(u5.number)),p5=()=>w8(a5.get(`place`))??(s5||a5.has(`harbor`)?w8(`harbor`):T8(u5.number));function m5(){let e=b2(new Date).number+1;return`Tomorrow: ${T8(e).name}${Ev(e)?`, with low gravity`:``}`}var Q=s5?sv(ny):f5(),h5=wy(`best.`+Q.id,null),g5=null,_5=null,v5=!1,y5=new d0({canvas:Z(`view`),antialias:!0,powerPreference:`high-performance`}),b5=new hf(62,1,.3,1e3),x5=[`low`,`medium`,`high`],S5=wy(`graphics`,`auto`),C5=S5===`auto`?wy(`autoGraphics`,o5?`medium`:`high`):S5,w5=wy(`blur`,!matchMedia(`(prefers-reduced-motion: reduce)`).matches),T5=1,E5,e7;function t7(){y5.setPixelRatio(T5),y5.setSize(innerWidth,innerHeight,!1),b5.aspect=innerWidth/innerHeight,b5.updateProjectionMatrix(),e7.resize(innerWidth*T5,innerHeight*T5)}addEventListener(`resize`,()=>{e7&&t7(),l9=2});var n7=0,r7=new Map;async function i7(e){n7=e;try{e&&!r7.has(e)&&r7.set(e,await sb(g4[e].file))}catch{n7===e&&(n7=0)}n7===e&&e7&&(e7.setCar({...E5,part:{...E5.part,...r7.get(e)},sticker:g4[e].sticker},n4()),l9=3)}function a7(){e7?.dispose(),ix(p5()),T5=Math.min(devicePixelRatio,lb[C5].maxSharp),e7=new i5(y5,Q,{...E5,part:{...E5.part,...r7.get(n7)},sticker:g4[n7].sticker},C5,b5,n4()),e7.blur=+!!w5,e7.ghost.material.uniforms.bold.value=+(l7===`bold`),t7(),l9=3}var o7=new c4(Z(`touch`)),s7=new u4,c7=new h4(Z(`gauges`));s7.on=wy(`sound`,!0);var l7=wy(`ghostLook`,`bold`),u7=wy(`buzz`,!0),d7=wy(`shake`,!matchMedia(`(prefers-reduced-motion: reduce)`).matches),f7=`load`,p7=new ay(Q),m7=null,h7=null,g7=0,_7=0,v7=0,y7={day:0,at:0,list:[]};async function b7(e=!1){u5.number}var x7=()=>{let e=wy(`tries`,null);return e?.id===Q.id?e:{id:Q.id,count:0,list:[]}},S7=0,C7=wy(`camera`,0),w7=0,T7=0,E7=0,e9=0,t9={steer:0,bits:0},n9=0,r9=0,i9=0,a9=!1,o9=!1,s9=!1,c9=!1,l9=2,u9=1,d9=0,f9=null,p9=oy(Q,.85),m9=matchMedia(`(prefers-reduced-motion: reduce)`).matches,h9=new U,g9=(e,t=!1)=>{let n=Z(`note`);n.textContent!==e&&(n.textContent=e),n.classList.toggle(`small`,t)},_9=(e,t=2)=>{let n=Math.floor(e/10**(3-t)),r=10**t,i=Math.floor(n/r);return`${Math.floor(i/60)}:${String(i%60).padStart(2,`0`)}.${String(n%r).padStart(t,`0`)}`};function v9(e){f7=e,dispatchEvent(new CustomEvent(`sunlap-mode`,{detail:e}));let t=document.body.classList.contains(`touchy`);e!==`menu`&&(s9=!1),Z(`home`).hidden=e!==`home`,Z(`finish`).hidden=e!==`finish`,Z(`menu`).hidden=e!==`menu`,Z(`load`).hidden=e!==`load`,Z(`board`).hidden=e!==`board`,Z(`hud`).hidden=e===`home`||e===`placing`||e===`load`||e===`menu`||e===`finish`||e===`board`,l9=2,document.body.classList.toggle(`lesson`,s5),document.body.classList.toggle(`auto-gas`,o7.autoGas),Z(`touch`).hidden=!(t&&(e===`race`||e===`count`)||e===`placing`),Z(`b-placed`).hidden=e!==`placing`,Z(`touch`).hidden||o7.layout(),e!==`race`&&e!==`count`&&o7.clear()}function y9(e){if(!uy){if(o9){o9=!1;let e=x5.indexOf(C5);S5===`auto`&&e>0&&(C5=x5[e-1],Ty(`autoGraphics`,C5),a7())}y4(n7)||i7(b4()),e7.car.setPattern(a4()),p7=new ay(Q),c5=s5&&l5===0,h7=g5??_5??(s5||null)?null:new c2(Q,function(){let e=lb[C5].crowd,t=x7().list.filter(e=>e.ms!==h5?.ms).map(e=>({name:`Your try ${e.n}`,ms:e.ms,tape:e.tape,kind:`try`,color:7320831})),n=f2(Q).map((e,t)=>({...e,name:`${l2[t+1]} car`,kind:`pace`,color:[0xa85a24,0xc3ccd6,0xf2b21c][t]})),r=function(e,t,n,r,i){let a=e.length>=s2?e.slice():[...e,...t,...n],o=r??Math.max(...a.map(e=>e.ms));return a.sort((e,t)=>Math.abs(e.ms-o)-Math.abs(t.ms-o)).slice(0,i)}(y7.day===u5.number?y7.list:[],t,n,h5?.ms,e);return h5?.tape&&r.some(e=>e.kind===`pace`)&&r.push({name:`Your best`,ms:h5.ms,tape:h5.tape,kind:`best`,color:0}),r}()),m7=g5??_5?new o2(Q,(g5??_5).tape,null):h7?.riders.find(e=>e.racer.kind===`best`)?.rival??(h5?.tape?new o2(Q,h5.tape,null):null),g7=v7=0,Z(`rank`).hidden=!0,e9=0,E7=x9=0,a9=!1,wS=0,n9=p7.car.heading,r9=p7.car.y,e7.puffs.clear(),e7.mud=_7=0,u9===1&&e7.cut(),Z(`gap`).hidden=!0,Z(`best`).textContent=g5?`Friend `+_9(g5.ms):_5?`${_5.name} ${_9(_5.ms)}`:h5?`best `+_9(h5.ms):``,document.activeElement?.blur(),(navigator.userActivation?.hasBeenActive??!0)&&s7.start(),S7=e?2.1:0,u9=e&&f7===`home`&&!m9?0:1,d9=0,u9||h9.copy(b5.position),g9(``),v9(e?`count`:`race`)}}async function b9(e,t=0){Ty(`learned`,!0),s5=!1,v9(`load`),Z(`bar`).style.width=`100%`,await new Promise(e=>setTimeout(e,280)),g5&&history.replaceState(null,``,location.pathname+location.search),g5=_5=null,u5=b2(new Date),(d5=t>0)&&(u5={...u5,number:t}),Q=f5(),p9=oy(Q,.85),f9&&=oy(Q,1),h5=wy(`best.`+Q.id,null),a7(),p7=new ay(Q),m7=h7=null,TS=performance.now(),e?y9(!0):w9()}var x9=0,S9=()=>wy(`path.`+Q.id,!1),C9=function(){let e=new URLSearchParams(location.search).get(`from`);return!e||!Object.hasOwn(a8,e)?``:(history.replaceState(null,``,location.pathname+location.hash),a8[e].name)}();{let e=Z(`home`),t=document.createElement(`nav`);t.id=`portals`,t.setAttribute(`aria-label`,`Portals to other games`);for(let[e,n]of Object.entries(a8)){let r=document.createElement(`button`);r.className=e,r.innerHTML=`<i aria-hidden="true"></i><span><b>${n.name}</b><small>${n.what}</small></span>`,r.setAttribute(`aria-label`,`Portal to ${n.name}, ${n.what}`),r.onclick=()=>{let t=document.createElement(`div`);t.className=`portal-flash ${e}`,document.body.append(t),setTimeout(()=>location.href=n.url,600)},t.append(r)}e.append(t),addEventListener(`pageshow`,()=>document.querySelectorAll(`.portal-flash`).forEach(e=>e.remove()))}function w9(){if(!s5&&!g5&&b2(new Date).number!==u5.number)return void b9(!1);Z(`where`).textContent=`Track ${u5.number}: ${Q.name}, ${p5().name}`;let e=h5?_2(Q,h5.ms):0;Z(`goal`).innerHTML=`${h5?`Your best: ${_9(h5.ms)}. `:``}${h2(Math.min(3,e+1))}${e===3?`You have gold!`:`${l2[e+1]} medal: ${_9(p2(Q)[e])}`}`,h5&&Q.detour&&(Z(`goal`).innerHTML+=S9()?`<br>Secret path: found`:`<br>There’s a secret path. Can you find it?`),!s5&&Ev(u5.number)&&(Z(`goal`).innerHTML+=`<br><b>Low gravity Sunday:</b> jumps fly much farther.`),_5=null,b7(),T9=void 0,Z(`b-board`).hidden=!0,Z(`b-week`).hidden=s5||!!g5||!h5||u5.number<2,p7=new ay(Q),m7=h7=null,g9(``),E9(),e7.cut(),v9(`home`),Z(`goal`).hidden=!!g5,g5&&(Z(`where`).textContent=`Your friend did ${_9(g5.ms)}. Beat it!`),C9&&(Z(`where`).textContent=`Welcome from ${C9}!`),C9=``}var T9;function E9(e=``){let t=Z(`paints`),n=Math.min(e4()+1,x2.length-1);T9??=Math.ceil(n/7),Z(`b-car`).hidden=s5||!e4(),Z(`b-paints`).hidden=e4()<7,Z(`b-paints`).textContent=T9<Math.ceil(n/7)?`Week ${T9+1}`:`Week 1`;let r=T9===1?0:T9*7-6;t.replaceChildren(...x2.slice(r,T9*7+1).map((e,t)=>{let n=r+t,i=document.createElement(`button`),a=n<=e4();return i.className=a?n===o4()?`worn`:``:`locked`,i.style.setProperty(`--paint`,`#`+new K(e.color).lerp(new K(0xffffff),.12).getHexString()),e.trim!==void 0&&i.style.setProperty(`--trim`,`#`+new K(e.trim).getHexString()),i.innerHTML=`<i></i><small>${n?`Day `+n:`Start`}</small>`,i.setAttribute(`aria-label`,`${e.name}, ${a?n===o4()?`on your car`:`tap to use`:`earned on day `+n}`),i.onclick=()=>{var t;!((t=n)>e4())&&(S2.paint=t,Ty(`card`,S2),1)?(s7.start(),s7.tick(),e7.car.setPaint(e),E9(e.name)):E9(`${e.name}: finish a race on ${n-e4()>1?n-e4()+` more days`:t4()?`one more day`:`any day`}`)},i}));let i=s5||!dy()?null:s4();Z(`b-ad`).hidden=!i,i&&(Z(`b-ad`).textContent=`Watch an ad, get ${i.name} now`);let a=e4()===x2.length-1,o=E2();Z(`paint-note`).textContent=e||(t4()?`${o>1?`${o} days in a row!`:`Today is done.`} ${m5()}`:o>1?`${o} days in a row! Race today for ${a?`day ${o+1}`:`a new paint`}`:a?`You have every paint`:`Finish a race today for a new paint`)}Z(`b-paints`).onclick=()=>{let e=Math.ceil(Math.min(e4()+1,x2.length-1)/7);T9=T9<e?T9+1:1,E9()},Z(`b-car`).onclick=()=>{v9(`board`),Z(`board`).classList.add(`garage`),Z(`r-title`).textContent=`Garage`,Z(`r-note`).textContent=`${g4.filter((e,t)=>y4(t)).length} of ${g4.length} cars. They all drive the same.`,Z(`r-list`).replaceChildren(...g4.map((e,t)=>{let n=document.createElement(`li`),r=document.createElement(`button`),i=y4(t);return r.className=i?t===b4()?`you`:``:`locked`,r.innerHTML=`<i style="background-image:url(${ib(`garage.webp`)});background-position:${t%3*50}% ${t>2?100:0}%"></i><b>${e.name}</b><small>${i?t===b4()?`Your car`:`Tap to drive`:`${e.how[0].toUpperCase()}${e.how.slice(1)}: ${Math.min(v4(t),e.need)}\xA0of\xA0${e.need}`}</small>`,r.onclick=()=>{s7.start(),s7.tick(),i&&(e=>Ty(`garage.car`,e))(t),w9(),E9(i?e.name:`${e.name}: ${e.how} (${v4(t)} of ${e.need})`),i7(t)},n.append(r),n})),Z(`r-styles`).replaceChildren(...r4.map((e,t)=>{let n=document.createElement(`button`),r=i4(t);return n.className=r?t===a4()?`you`:``:`locked`,n.innerHTML=`<b>${e.name}</b><small>${r?t===a4()?`On`:`Tap`:`${e.need} days`}</small>`,n.setAttribute(`aria-label`,`${e.name} pattern, ${r?t===a4()?`on your car`:`tap to use`:`race ${e.need} days in a row`}`),n.onclick=()=>{s7.start(),s7.tick(),r&&(e=>Ty(`pattern`,e))(t),e7.car.setPattern(t),w9(),E9(r?e.name:`${e.name}: race ${e.need} days in a row`)},n}))},Z(`b-ad`).onclick=async()=>{if(uy)return;if(!s4()||!await fy(`reward`))return E9();let e=function(){let e=s4();return e?(S2.extra=(S2.extra??0)+1,S2.extraDay=C2(),S2.paint=e4(),Ty(`card`,S2),e):null}();e&&(e7.car.setPaint(e),E9(`New paint: ${e.name}`))};var eS=e=>e+(e%100>10&&e%100<14?`th`:[`th`,`st`,`nd`,`rd`][e%10]??`th`);function tS(e=`Menu`){s9=f7===`home`,(f7===`race`||f7===`count`||s9)&&(s9&&(e=`Settings`),a9=e!==`Menu`&&!s9,Z(`m-title`).textContent=e,Z(`b-resume`).hidden=a9,Z(`b-resume`).textContent=s9?`Done`:`Keep racing`,Z(`b-over`).hidden=Z(`b-quit`).hidden=s9,Z(`b-back`).hidden=a9||!p7.started,g9(``),v9(`menu`))}Z(`b-week`).onclick=()=>{v9(`board`),Z(`board`).classList.remove(`garage`),Z(`r-title`).textContent=`Past tracks`,Z(`r-note`).textContent=`Win a medal on every one`;let e=[];for(let t=u5.number-1;t>0&&t>u5.number-7;t--){let n=ey(t),r=wy(`best.`+n.id,null),i=r?_2(sv(n),r.ms):0,a=document.createElement(`li`),o=document.createElement(`button`);for(let e of[String(t),`${n.name}, ${T8(t).name}${Ev(t)?`, low gravity`:``}`,r?_9(r.ms):`New`])o.append(Object.assign(document.createElement(`span`),{textContent:e}));i&&o.lastElementChild.insertAdjacentHTML(`afterbegin`,`${h2(i)}<span class="say">${l2[i]} </span>`),o.onclick=()=>void b9(!0,t),a.append(o),e.push(a)}Z(`r-list`).replaceChildren(...e)},Z(`b-board`).onclick=async()=>{v9(`board`),Z(`board`).classList.remove(`garage`),Z(`r-title`).textContent=`Today`;let e=Z(`r-note`),t=Z(`r-list`);t.replaceChildren(),e.textContent=`Loading…`;let n=setTimeout(()=>e.textContent=`Waking up the server. This can take a minute…`,4e3);try{await i2();let n=await t2(u5.number);e.textContent=n.racers?`Tap a racer to race their ghost`:`Nobody has raced yet today. Be the first!`,t.replaceChildren(...n.list.map(t=>{let r=document.createElement(`li`),i=document.createElement(`button`);i.className=t.you?`you`:``;for(let e of[String(t.place),t.you?`${t.name} (you)`:t.name,_9(t.ms)])i.append(Object.assign(document.createElement(`span`),{textContent:e}));return i.onclick=async()=>{e.textContent=`Getting ${t.name}…`;let r=await n2(n.day,t.key).catch(()=>null);if(f7===`board`){if(!r||n.day!==u5.number)return void(e.textContent=`Could not load that ghost. Try another.`);_5=r,y9(!0)}},r.append(i),r}))}catch{e.textContent=`The leaderboard can’t be reached right now. Your times are safe on this device.`}finally{clearTimeout(n)}},Z(`r-done`).onclick=()=>w9(),Z(`b-race`).onclick=()=>y9(!0),Z(`b-skip`).onclick=()=>void b9(!1),Z(`b-next`).onclick=()=>void b9(!0),Z(`b-home`).onclick=()=>g5?void b9(!1):w9(),Z(`b-share`).onclick=async()=>{if(!h5?.tape)return;let e=location.origin+location.pathname+await by(u5.number,h5.tape),t=`I did Sunlap track ${u5.number} in ${_9(h5.ms)}${_2(Q,h5.ms)?` (${l2[_2(Q,h5.ms)].toLowerCase()} medal)`:``}. Race my ghost:`,n=e=>void(Z(`b-share`).textContent=e);try{o5&&navigator.share?await navigator.share({text:t,url:e}):(await navigator.clipboard.writeText(`${t} ${e}`),n(`Link copied. Send it!`))}catch(e){e.name!==`AbortError`&&n(`Could not copy the link`)}},addEventListener(`hashchange`,()=>location.hash.startsWith(`#c=`)&&location.reload()),Z(`b-again`).onclick=async()=>{my()&&await fy(`next`),f7===`finish`&&y9(!1)},Z(`b-over`).onclick=()=>y9(!1),Z(`b-restart`).onclick=()=>y9(!1),Z(`b-menu`).onclick=()=>tS(),Z(`b-settings`).onclick=()=>tS(),Z(`b-quit`).onclick=w9,Z(`b-resume`).onclick=()=>{if(s9)return void v9(`home`);document.activeElement?.blur(),v9(S7>0?`count`:`race`)},Z(`b-back`).onclick=()=>{Z(`b-resume`).click(),o7.askReset()},Z(`b-place`).onclick=()=>{c9=s9,v9(`placing`),o7.setMoving(!0)},Z(`b-placed`).onclick=()=>{o7.setMoving(!1),s9=c9,v9(`menu`)};var nS=(e,t,n)=>{let r=Z(e);r.checked=t,r.onchange=()=>n(r.checked)};nS(`s-auto`,o7.autoGas,e=>{Ty(`autoGas`,o7.autoGas=e),document.body.classList.toggle(`auto-gas`,e)}),nS(`s-blur`,w5,e=>{Ty(`blur`,w5=e),e7.blur=+!!e});var rS=0;Z(`b-wipe`).onclick=()=>{performance.now()>rS?(rS=performance.now()+6e3,Z(`b-wipe`).textContent=`Times, paints and cars go. Press again`,setTimeout(()=>Z(`b-wipe`).textContent=`Delete my data`,6e3)):(function(){Cy.clear();try{for(let e of Object.keys(localStorage))e.startsWith(Sy)&&localStorage.removeItem(e)}catch{}}(),location.hash=``,location.reload())},nS(`s-lefty`,wy(`lefty`,!1),e=>{Ty(`lefty`,e),o7.mirror(),document.body.classList.toggle(`lefty`,e)}),document.body.classList.toggle(`lefty`,wy(`lefty`,!1));var iS=Z(`s-ghost`);iS.value=l7,iS.onchange=()=>aS(iS.value);function aS(e){Ty(`ghostLook`,l7=e),iS.value=e,e7.ghost.material.uniforms.bold.value=+(e===`bold`)}var oS=l7===`off`?`bold`:l7;o7.onGhost=()=>{l7!==`off`&&(oS=l7),aS(l7===`off`?oS:`off`)};var sS=Z(`s-graphics`);function cS(){s7.frame(0,!1,0,!1),f7!==`home`&&tS(`Run stopped`)}sS.value=S5,sS.onchange=()=>{Ty(`graphics`,S5=sS.value),S5!==`auto`&&S5!==C5&&(C5=S5,a7())},nS(`s-sound`,s7.on,e=>Ty(`sound`,s7.on=e)),nS(`s-buzz`,u7,e=>Ty(`buzz`,u7=e)),nS(`s-shake`,d7,e=>Ty(`shake`,d7=e)),o7.onRestart=()=>{f7!==`home`&&f7!==`placing`&&f7!==`load`&&y9(!1)},o7.onCamera=()=>Ty(`camera`,C7=(C7+1)%3),o7.onMenu=()=>{f7===`menu`&&!a9?Z(`b-resume`).click():tS()},o7.onTouchFound=()=>{document.body.classList.contains(`touchy`)||(document.body.classList.add(`touchy`),v9(f7))},o5&&document.body.classList.add(`touchy`),addEventListener(`keydown`,e=>{e.code===`Enter`&&!(e.target instanceof HTMLButtonElement)&&(f7===`home`?y9(!0):f7===`finish`&&Z(`b-again`).click())}),document.addEventListener(`visibilitychange`,()=>document.hidden&&cS()),addEventListener(`sunlap-away`,cS),addEventListener(`sunlap-hush`,e=>s7.hushed=e.detail),addEventListener(`sunlap-ads`,()=>f7===`home`&&E9());function lS(e){e.bump>.06&&(w7=Math.min(1,w7+e.bump*.8),T7=Math.max(T7,e.bump),e.bump>.12&&(s7.bump(e.bump),u7&&navigator.vibrate?.(Math.round(e.bump*50)))),h7?.step(),m7&&!h7?.riders.some(e=>e.rival===m7)&&m7.step(),h7&&(e.steps%12==0||e.finishMs)&&e.steps>150&&function(e){let{place:t,of:n,next:r}=h7.rank(e),i=Z(`rank`);g7&&t!==g7?(i.className=t<g7?`up`:`down`,v7=e.steps+50):e.steps>v7&&(i.className=``),(t!==g7||i.hidden)&&(i.firstElementChild.textContent=`${eS(t)} of ${n}`),g7=t,i.lastElementChild.textContent=r?`Next: ${r.name}`:`You lead!`,i.hidden=!1}(e);let t=Math.abs(e.vx*-Math.cos(e.heading)+e.vz*Math.sin(e.heading)),n=Math.hypot(e.vx,e.vz),r=Math.sin(e.heading),i=Math.cos(e.heading),a=(t,n,a,o,s)=>e7.puffs.add(t,e.x+r*n-i*a,e.y+.15,e.z+i*n+r*a,e.vx*o,e.vz*o,s),o=e.steps%4<2?.86:-.86,s=e7.waterAt(e.s,e.y)!==null;if(e.grounded&&!s5&&(e7.mud=_7=fn.clamp(_7+(s?-.008:n*(e.offRoad||e.dirt?1e-4:12e-6)),0,1)),e.grounded&&s&&n>5?e.steps%2==0&&a(`spray`,e.steps%4<2?1.3:-1.2,o*1.15,.45,Math.min(1.4,n/26)):e.grounded&&(e.offRoad||e.dirt)&&n>7?e.steps%3==0&&a(`dust`,-1.4,o,.25,.8):e.grounded&&(t>3.5||e.sliding&&t>2)&&e.steps%2==0&&a(`smoke`,-1.35,o,.3,Math.min(1.3,t/7)),e.dirtSteps===50&&!s5){let t=!S9();t&&Ty(`path.`+Q.id,!0),t&&(s7.notes([659,831,988]),x9=e.steps+180)}if(e.splits.length>e9){let t=e9++,n=s5?void 0:h5?.splits[t];if(e.finishMs||s7.notes(n===void 0?[740]:e.splits[t]<=n?[660,880]:[660,520],.09,.08),h5&&!s5&&h5.splits[t]!==void 0){let n=e.splits[t]-h5.splits[t],r=Z(`gap`);r.textContent=`${n<0?`-`:`+`}${(Math.abs(n)/1e3).toFixed(2)}`,r.className=`box gap `+(n<=0?`good`:`bad`),r.hidden=!1,E7=e.steps+180}}}var $={x:0,y:0,z:0,heading:0},uS=new U,dS=new U,fS=new U,pS=new pn,mS=new pn,hS=new U(0,1,0),gS=0,_S=0;function vS(e,t){let n=p7.car,r=p7.prev,i=Math.abs(n.x-r.x)+Math.abs(n.z-r.z)>4;i&&(e=1),$.x=r.x+(n.x-r.x)*e,$.y=r.y+(n.y-r.y)*e,$.z=r.z+(n.z-r.z)*e;let a=n.heading-r.heading;a>Math.PI&&(a-=Math.PI*2),a<-Math.PI&&(a+=Math.PI*2),$.heading=r.heading+a*e,i&&(n9=$.heading,r9=$.y);let o=Math.sin($.heading),s=Math.cos($.heading),c=(e,t)=>Q.ground($.x+o*e-s*t,$.z+s*e+o*t);if(n.grounded){let e=fn.clamp((c(1.3,0)-c(-1.3,0))/2.6,-.5,.5),t=fn.clamp((c(0,.9)-c(0,-.9))/1.8,-.5,.5);fS.set(-e*o+t*s,1,-e*s-t*o).normalize()}else fS.set(-o*n.vy*.012,1,-s*n.vy*.012).normalize();pS.setFromUnitVectors(hS,fS),mS.setFromAxisAngle(hS,$.heading),pS.multiply(mS);let l=1-Math.exp(-t*12),u=e7.car;u.root.quaternion.slerp(pS,i?1:l),u.root.position.set($.x,$.y,$.z);let d=Math.hypot(n.vx,n.vz),f=!!(t9.bits&2)&&d>1;gS+=(n.yaw*d*.0022-gS)*l,_S+=((f?.035:t9.bits&1&&d<35?-.022:0)-_S)*l,T7=Math.max(0,T7-t*5),u.body.rotation.set(_S,0,gS),u.body.position.y=-T7*.14,u.setBrake(f),u.setSpin(d),i9+=d*t/.4,u.wheels.forEach((e,t)=>{e.spin.rotation.x=i9,t<2&&(e.turn.rotation.y=-n.steer*.42)}),e7.crowd.place(h7&&l7!==`off`&&f7!==`home`&&!s9?h7.riders:[],p7.started?e:1,$,b5.position,t);let p=e7.ghost;if(p.root.visible=m7!==null&&l7!==`off`&&f7!==`home`&&!s9,m7){let t=m7.prev,n=m7.car,r=Math.abs(n.x-t.x)+Math.abs(n.z-t.z)>4||!p7.started?1:e;p.root.position.set(t.x+(n.x-t.x)*r,t.y+(n.y-t.y)*r,t.z+(n.z-t.z)*r),p.root.rotation.y=n.heading,p.material.uniforms.a.value=fn.smoothstep(Math.hypot(p.root.position.x-$.x,p.root.position.z-$.z),2,9)}}function yS(e,t){let n=p7.car,r=Math.hypot(n.vx,n.vz),i=b5.aspect<1;if(f7===`home`||f7===`load`||s9){let e=.33+Math.sin(t/9e3)*.14+Math.PI,n=i?9.5:7.2;b5.position.set($.x+Math.sin(e)*n,$.y+1.9,$.z+Math.cos(e)*n),uS.set($.x,$.y+(i?.4:.75),$.z),b5.up.copy(hS),i?uS.y-=.9:(uS.x-=Math.cos(e)*1.9,uS.z+=Math.sin(e)*1.9),b5.lookAt(uS),b5.fov=i?70:50,b5.updateProjectionMatrix();return}let a=$.heading;if(r>6){let e=Math.atan2(n.vx,n.vz)-$.heading;e=Math.atan2(Math.sin(e),Math.cos(e)),Math.abs(e)<1.6&&(a+=e*.6)}let o=Math.atan2(Math.sin(a-n9),Math.cos(a-n9));n9+=o*(1-Math.exp(-e*7)),r9+=($.y-r9)*(1-Math.exp(-e*11));let s=Math.sin(n9),c=Math.cos(n9),[l,u,d]=[[6.6,2.75,7],[9.4,4.1,8],[-.35,1.32,14]][C7],f=C7===2?0:r/45*1.1;if(b5.position.set($.x-s*(l+f),r9+u,$.z-c*(l+f)),C7!==2&&(b5.position.y=Math.max(b5.position.y,Q.ground(b5.position.x,b5.position.z)+1.1)),w7=Math.max(0,w7-e*3.2),d7){let e=w7*.28+((n.offRoad||n.dirt)&&n.grounded?r*.0016:0);b5.position.x+=Math.sin(t*.071)*e,b5.position.y+=Math.sin(t*.093+1)*e}if(uS.set($.x+s*d,r9+(C7===2?1.1:1.15),$.z+c*d),f7===`finish`&&!m9){d9=Math.min(1,d9+e/2.4);let t=d9*d9*(3-2*d9),n=n9+Math.PI+t*2.3,r=dS.set($.x+Math.sin(n)*7,$.y+2,$.z+Math.cos(n)*7);r.y=Math.max(r.y,Q.ground(r.x,r.z)+.8),b5.position.lerp(r,t),uS.lerp(r.set($.x,$.y+.7,$.z),t)}if(u9<1){u9=Math.min(1,u9+e/1.15);let t=u9*u9*(3-2*u9);b5.position.lerpVectors(h9,dS.copy(b5.position),t),b5.position.y+=Math.sin(t*Math.PI)*.8,uS.lerp(dS.set($.x,$.y+.7,$.z),1-t)}b5.lookAt(uS),b5.fov=(i?74:58)+(d7?13:5)*(r/45)**2,b5.updateProjectionMatrix()}var bS=0,xS=16;function SS(e){let t=document.body.classList.contains(`touchy`);return document.body.classList.toggle(`show-slide`,l5>0||e.s>545),c5?t?`Touch Left or Right to steer`:`← → to steer`:l5===0&&e.s>545&&e.s<690?t?`Hold Slide in the corner`:`Hold Space to slide`:m7&&e.steps<150?`Beat your ghost`:``}var CS=e=>Math.abs(e.steer)>20||!!(e.bits&-2),wS=0,TS=performance.now();function ES(e){requestAnimationFrame(ES);let t=Math.max(0,e-TS);TS=e,eC(t,e)}function eC(e,t){if(f7===`load`)return;let n=Math.min(.05,e/1e3);if((f7===`menu`&&!s9||f7===`placing`)&&l9--<=0)return;o7.poll();let r=1;if(f7===`count`){let t=Math.ceil(S7/.7);S7-=Math.min(.5,e/1e3);let n=Math.ceil(S7/.7);(n!==t||Z(`note`).textContent===``)&&(n>0&&g9(String(n)),s7.beep(n<=0)),t9=o7.read(),S7<=0&&(g9(`GO`),v9(`race`))}else if((f7===`race`||f7===`finish`)&&(r=p7.advance(e,()=>(t9=function(e){if(f9)return f9(e);let t=o7.read();return s5?(t.bits|=t.bits&2?0:1,!c5&&wS>3e3?(wS=0,c5=!0,t.bits|=8,t):c5?CS(t)?(c5=!1,t):p9(e):t):t}(p7.car),p7.started||(t9.bits&=-9),t9),lS),f7===`race`)){let t=p7.car;wS=p7.started&&(Math.hypot(t.vx,t.vz)<4||s5&&t.offRoad)?wS+Math.min(e,100):0,t.finishMs?function(){let e=p7.car.finishMs;v5&&Ty(`learned`,!0),v5=!1;let t=s5||p7.droppedMs<=2e3,n=h5;t&&!s5&&!d5&&function(e){let t=x7();t.list.push({n:++t.count,ms:e,tape:a2(p7)}),t.list.sort((e,t)=>e.ms-t.ms).splice(10),Ty(`tries`,t)}(e),b7();let r=t&&(!h5||e<h5.ms);r&&(h5={ms:e,splits:p7.car.splits.slice(),tape:a2(p7)},Ty(`best.`+Q.id,h5)),Z(`f-title`).textContent=r&&n?`New best time!`:`Finished`,Z(`f-time`).textContent=_9(e,3),Z(`f-sub`).textContent=t?r?n?`${((n.ms-e)/1e3).toFixed(3)} seconds faster`:`Now race your ghost.`:`${((e-h5.ms)/1e3).toFixed(3)} seconds off your best`:`Your device paused during this run, so it is not saved as a best time.`;let i=n?_2(Q,n.ms):0,a=``;if(Z(`f-medals`).hidden=s5||!h5,!s5&&h5&&(Z(`f-medals`).innerHTML=g2(Q,_2(Q,h5.ms),i)),t&&!s5){let t=_2(Q,e);t>i&&(Z(`f-title`).textContent=`${l2[t]} medal!`,a=l2[t],t===3&&dispatchEvent(new Event(`sunlap-gold`)));let o=t<3?(e-p2(Q)[t])/1e3:0;t<3&&o<15&&(Z(`f-sub`).textContent+=`${r&&!n?``:`.`} ${o.toFixed(o<1?3:1)} seconds from ${l2[t+1].toLowerCase()}.`)}if(h7&&t){let e=h7.rank(p7.car);Z(`f-sub`).textContent+=`${/[.!]$/.test(Z(`f-sub`).textContent)?``:`.`} You came ${eS(e.place)} of ${e.of}.`}if(g5&&t){let t=(g5.ms-e)/1e3;Z(`f-title`).textContent=t>0?`You beat your friend!`:`Your friend is still ahead`,Z(`f-sub`).textContent=`${Math.abs(t).toFixed(3)} seconds ${t>0?`faster`:`behind`}`}Z(`b-share`).hidden=s5||!h5?.tape,Z(`b-share`).textContent=g5?`Send yours back`:`Challenge a friend`,Z(`b-home`).textContent=g5||d5?`Today’s track`:`Home`,py();let o=s5||d5?``:function(){let e=w2.best;return T2(w2,b2(new Date).number),Ty(`streak`,w2),r4.find(t=>t.need>e&&t.need<=w2.best)?.name??``}(),s=s5||d5||S2.days.includes(C2())||e4()>=x2.length-1?null:(S2.days.push(C2()),Ty(`card`,S2),x2[e4()]);Z(`f-gift`).hidden=!s,s&&(Z(`f-gift`).textContent=`New paint: ${s.name}`,Z(`f-gift`).style.setProperty(`--paint`,`#`+s.color.toString(16).padStart(6,`0`)));let c=s5||!h5?[]:[x4(`raced`,Q.id),_2(Q,h5.ms)?x4(`won`,Q.id):null,_2(Q,h5.ms)===3?x4(`gold`,Q.id):null,S9()?x4(`found`,Q.id):null].flatMap(e=>e?.name??[]);c.length&&(Z(`f-gift`).hidden=!1,Z(`f-gift`).textContent=s?`New: ${c.join(`, `)}, ${s.name} paint`:`New car: ${c.join(`, `)}`,s||Z(`f-gift`).style.setProperty(`--paint`,`#`+n4().color.toString(16).padStart(6,`0`))),o&&(Z(`f-gift`).textContent=Z(`f-gift`).hidden?`New pattern: ${o}`:`${Z(`f-gift`).textContent}, ${o} pattern`,Z(`f-gift`).hidden=!1),s5&&l5++;let l=s5&&l5>1;Z(`b-again`).textContent=s5&&!l?`Again?`:`Race again`,Z(`b-again`).className=l?`alt`:`go`,Z(`b-next`).hidden=!s5,Z(`b-next`).textContent=l?`Race today’s track`:`Today’s track`,Z(`b-next`).className=l?`go`:`alt`,Z(`b-home`).hidden=s5,Z(`f-next`).hidden=s5;let u=s5||d5||g5?0:E2();Z(`f-next`).textContent=`${u>1?`${u} days in a row! `:``}${Q.detour?`Secret path: ${S9()?`found`:`not found yet`}. `:``}${m5()}`;let d=g8(`finish`)??(s5?null:m8);if(Z(`f-by`).hidden=!d,Z(`f-by`).classList.toggle(`rent`,d===m8),d){let e=Z(`f-by`);e.textContent=d===m8?`Your brand in this game? Ask us`:`Ad: ${d.name}${d.line?`. `+d.line:``}`,d.link?e.href=d.link:e.removeAttribute(`href`)}g9(``),v9(`finish`),a&&function(e,t){if(matchMedia(`(prefers-reduced-motion: reduce)`).matches)return;let n=document.createElement(`div`);n.className=`confetti`;let r=v2[t],i=Math.random;for(let e=0;e<(t===`Gold`?90:50);e++){let t=document.createElement(`i`);t.style.cssText=`left:${i()*100}%;background:${r[e%r.length]};width:${6+i()*6}px;height:${9+i()*8}px;animation-delay:${i()*.9}s;animation-duration:${2.2+i()*1.4}s;--x:${(i()-.5)*160}px;--r:${(i()-.5)*1600}deg`,n.append(t)}e.prepend(n),setTimeout(()=>n.remove(),4800)}(Z(`finish`),a),s7.notes([523,659,784,1047,1319].slice(0,a?l2.indexOf(a)+2:r?2:1))}():c5&&t.s>540?y9(!1):s5&&SS(t)?g9(SS(t),!0):h7&&!h5&&t.steps<200?g9(`Beat the bronze, silver and gold cars`,!0):t.steps>10800?g9(`Over 3 minutes: restart to set a time`,!0):p7.started?t.next<Q.checkpoints.length&&t.s>Q.checkpoints[t.next]+40?g9(document.body.classList.contains(`touchy`)?`Missed a checkpoint: Menu, Last checkpoint`:`You missed a checkpoint: press R`,!0):!s5&&wS>2500&&t.steps>300?g9(document.body.classList.contains(`touchy`)?`Stuck? Menu, Last checkpoint`:`Stuck? Press R`,!0):t.steps<40&&t.steps>0?g9(`GO`):!s5&&Q.gravity<1&&t.steps>0&&t.steps<200?g9(`Low gravity today: big jumps!`,!0):t.steps<x9?g9(`You found the secret path!`,!0):v5&&t.steps<600?g9(document.body.classList.contains(`touchy`)?`Touch Left or Right to steer`:`← → to steer, Space to slide`,!0):g9(``):g9(document.body.classList.contains(`touchy`)?`Hold Gas to start`:`Hold the up arrow or W to start`,!0),E7&&t.steps>E7&&(Z(`gap`).hidden=!0,E7=0)}if(f7!==`home`&&f7!==`placing`){let e=p7.car,t=e.finishMs||(p7.started?(e.steps-1+r)*1e3/60:0);Z(`time`).textContent=_9(Math.max(0,t)),c7.frame(n,Math.hypot(e.vx,e.vz),!!(t9.bits&1),e.sliding,!!(t9.bits&2),(e.s-Q.startS)/(Q.finishS-Q.startS))}vS(r,n),yS(n,t);let i=Math.hypot(p7.car.vx,p7.car.vz),a=p7.car.grounded?Math.abs(p7.car.vx*-Math.cos(p7.car.heading)+p7.car.vz*Math.sin(p7.car.heading)):0;s7.frame(i,!!(t9.bits&1)&&f7===`race`,a,f7===`race`||f7===`count`||f7===`finish`);let o=f7===`menu`||f7===`placing`,s=[];if(p7.car.grounded&&!o&&e7.waterAt(p7.car.s,$.y)!==null){let e=Math.sin($.heading),t=Math.cos($.heading);for(let[n,r]of[[1.28,.86],[1.28,-.86],[-1.27,.86],[-1.27,-.86]])s.push({x:$.x+e*n-t*r,z:$.z+t*n+e*r,push:Math.min(1,.2+i/25)})}e7.flames.frame(o?0:n,i,!!(t9.bits&1)&&f7===`race`),e7.frame(o?0:n,s,Math.max(0,$.y-Q.ground($.x,$.z))),function(e,t){if(!(f7!==`race`||e>200)&&(xS+=(e-xS)*.05,!((bS=xS>20.5?bS+t:0)<1.2))){if(bS=0,xS=16,T5>.9)T5=Math.max(.9,T5-.3);else{if(C5!==`low`&&(o9=!0),T5<=.65)return;T5-=.12}t7()}}(e,n),f7===`race`!==nC&&(nC=!nC,tC(nC?`gameplayStart`:`gameplayStop`))}var tC=e=>window.BBArcade?.[e]?.(),nC=!1;a5.has(`drive`)&&(f9=oy(Q,Number(a5.get(`drive`))||1)),Object.assign(window,{__racer:{draw:eC,renderer:y5,begin:y9,goHome:w9,meet:b7,toRealTrack:b9,camera:b5,showCar:i7,get run(){return p7},get mode(){return f7},get view(){return e7},get rival(){return m7},get driver(){return f9},get sharp(){return T5},get hushed(){return s7.hushed},setDriver:e=>f9=e?oy(Q,Number(e)):null,setOthers:e=>y7={day:u5.number,at:Date.now(),list:e},get crowd(){return h7},setInput:e=>f9=e}}),async function(){v9(`load`);let e=await xy(location.hash,u5.number);if(e){let t=sv(ey(e.day)),n=function(e,t){let n=uv(e);for(let r=0;r<t.length;r+=3)for(let i=0;i<t[r+2]&&!n.finishMs;i++)hv(n,{steer:t[r],bits:t[r+1]},e);return n.finishMs}(t,e.tape);n&&(g5={ms:n,tape:e.tape},v5=s5,s5=!1,u5={...u5,number:e.day},Q=t,h5=wy(`best.`+Q.id,null),p7=new ay(Q),p9=oy(Q,.85),f9&&=oy(Q,1))}let t=cb(e=>Z(`bar`).style.width=`${Math.round(e*90)}%`);await f8(u5.key);let n=g8(`load`);n&&(Z(`load-by`).textContent=`Ad: today’s track is brought to you by ${n.name}`),E5=await t,!s5&&b4()&&await i7(b4()),a7(),vS(1,1),function(){let e=y5.getContext(),t=new Uint8Array(4),n=()=>{let n=performance.now();return yS(.016,0),e7.frame(.016,[],0),e.readPixels(0,0,1,1,e.RGBA,e.UNSIGNED_BYTE,t),performance.now()-n};for(;;){if(n(),n(),S5!==`auto`||C5===`low`||[n(),n(),n(),n(),n()].sort((e,t)=>e-t)[2]<13)return;C5=x5[x5.indexOf(C5)-1],Ty(`autoGraphics`,C5),a7()}}(),s5?y9(!1):w9(),tC(`gameLoadingFinished`),TS=performance.now(),requestAnimationFrame(ES)}().catch(e=>{console.error(e),Z(`load-note`).textContent=`Could not load. Reload the page to try again.`});