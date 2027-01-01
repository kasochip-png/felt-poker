/* ---------- Photo mode: everything on the screen goes away, you turn to the camera, and the round button takes the picture ----------
   Drag to go around yourself, scroll or pinch to zoom, walk to another spot if you like. The picture is made in the browser and never sent anywhere. */
var PHO = { on: false, i: 0, img: null }, PHO_POSES = [['stand', 'Just stand'], ['wave', 'Wave'], ['cheer', 'Cheer'], ['clap', 'Clap'], ['hold', 'Cool'], ['dart', 'Take aim'], ['deal', 'Deal']];
function phoOpen(){
  var C = window.FELT_CASINO; if(!C || !C.photo || PHO.on) return; if(CP.modal || CZ.sheet) fnShut();
  if(!C.photo(true)) return toast('Stand up first, then take your picture.'); PHO.on = true; PHO.i = 1; PHO.img = null; C.photoPose(PHO_POSES[1][0]); document.documentElement.classList.add('phm'); phoPaint();
}
function phoClose(){ var C = window.FELT_CASINO; PHO.on = false; PHO.img = null; if(C && C.photo) C.photo(false); document.documentElement.classList.remove('phm'); var e = $('phm'); if(e) e.remove(); }
function phoPaint(){
  var e = $('phm'); if(!e){ e = document.createElement('div'); e.id = 'phm'; document.body.appendChild(e); }
  e.innerHTML = PHO.img ? '<figure><img alt="Your picture from FELT" src="'+PHO.img+'"><figcaption><button data-pho="again">Take another</button><button class="g" data-pho="save">Save</button><button data-pho="x">Done</button></figcaption></figure>'
    : '<nav><button data-pho="pose">'+PHO_POSES[PHO.i][1]+'</button><button class="sh" data-pho="snap" aria-label="Take the picture"></button><button data-pho="x">Done</button></nav>';
}
function phoSnap(){
  var C = window.FELT_CASINO, im = new Image(); sound('chip');
  im.onload = function(){
    var c = document.createElement('canvas'), W = c.width = im.width, H = c.height = im.height, x = c.getContext('2d'), s = Math.max(22, Math.round(Math.min(W, H)*0.06)); x.drawImage(im, 0, 0);
    x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = s*0.4; x.fillStyle = '#ffffff'; x.textBaseline = 'alphabetic'; x.font = '700 '+s+'px "Cormorant Garamond", Georgia, serif'; x.fillText('F E L T', s*0.7, H - s*0.7);
    PHO.img = c.toDataURL('image/jpeg', 0.92); if(PHO.on) phoPaint(); var f = $('phm'); if(f) f.classList.add('fl'); setTimeout(function(){ if(f) f.classList.remove('fl'); }, 350);
  };
  im.src = C.snapshot();
}
function phoSave(){
  var b = atob(PHO.img.split(',')[1]), n = b.length, u = new Uint8Array(n); while(n--) u[n] = b.charCodeAt(n); var f = null; try{ f = new File([u], 'felt-photo.jpg', {type:'image/jpeg'}); }catch(e){}
  if(f && czTouch() && navigator.canShare && navigator.canShare({files:[f]})) return void navigator.share({files:[f]}).catch(function(){});
  var a = document.createElement('a'); a.href = PHO.img; a.download = 'felt-photo.jpg'; document.body.appendChild(a); a.click(); a.remove(); toast('Saved. If nothing came, press and hold the picture.');
}
document.addEventListener('click', function(e){
  var b = e.target.closest && e.target.closest('[data-pho]'); if(!b) return; e.stopPropagation(); e.preventDefault(); var a = b.getAttribute('data-pho'), C = window.FELT_CASINO;
  if(a==='open') phoOpen(); else if(a==='x') phoClose(); else if(a==='snap') phoSnap(); else if(a==='again'){ PHO.img = null; phoPaint(); } else if(a==='save') phoSave();
  else if(a==='pose'){ PHO.i = (PHO.i+1) % PHO_POSES.length; C.photoPose(PHO_POSES[PHO.i][0]); phoPaint(); }
}, true);
document.addEventListener('keydown', function(e){ if(PHO.on && e.key==='Escape'){ e.stopPropagation(); phoClose(); } }, true);
