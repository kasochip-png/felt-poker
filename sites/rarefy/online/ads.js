// Ad spots, numbered the way companies see them:
//   1 and 2  left and right of the game, on wide windows only (made here)
//   3        the end screen on phones and small windows (<aside class="ad-slot">)
//   4        a billboard in the Hideout's town square (part of the 3D world)
// The side spots sit in the empty space beside the game. They never cover it,
// never move, and stay away from phones and the Hideout.
//
// Off by default: with no ad set, every spot stays hidden and takes no space.
//   window.RAREFY_ADS = { sample: true }     "Your ad here" in every spot
//   window.RAREFY_ADS = {                    real picture ads, any of the four
//     left:  { tall, short, link, alt },     tall is 300x600, short is 300x250
//     right: { tall, short, link, alt },     (short shows on low windows)
//     end:   { short, link, alt },
//     billboard: { short },                  can't be clicked, it's scenery
//   }
// Adding ?ads=sample to the address shows those too, for pictures.
//
// Nothing here loads outside scripts, sets cookies or tracks anyone. Keep it
// that way while the game is for all ages.
(function () {
  let ads = window.RAREFY_ADS || null;
  if (/[?&]ads=sample\b/.test(location.search)) ads = { sample: true };
  if (!ads) { window.Ads = { fill() {} }; return; }

  // The stand-in shown until a company buys the spot: "Your ad here", the
  // spot's number and its size, so a company sees what it would be getting.
  function blank(n, h) {
    const tall = h > 300, y = tall ? 205 : 68;
    const line = (dy, size, weight, fill, words, font) => `<text x="150" y="${y + dy}" text-anchor="middle" font-family="${font || "Inter"},sans-serif" font-weight="${weight}" font-size="${size}" fill="${fill}">${words}</text>`;
    return `<svg viewBox="0 0 300 ${h}" role="img" aria-label="Your ad here. Ad spot ${n}, 300 by ${h}">
  <rect width="300" height="${h}" fill="#fff4df"/>
  <rect x="12" y="12" width="276" height="${h - 24}" rx="12" fill="none" stroke="#3a2350" stroke-opacity=".45" stroke-width="2.5" stroke-dasharray="9 8"/>
  <circle cx="150" cy="${y}" r="27" fill="#3a2350"/>
  ${line(10, 28, 700, "#ffd166", n, "Fredoka")}
  ${tall
    ? line(100, 54, 700, "#3a2350", "Your ad", "Fredoka") + line(156, 54, 700, "#3a2350", "here", "Fredoka") + line(200, 17, 600, "#6d5068", `300 × ${h}`)
    : line(82, 42, 700, "#3a2350", "Your ad here", "Fredoka") + line(114, 16, 600, "#6d5068", `300 × ${h}`)}
</svg>`;
  }

  const SAMPLE = {
    left: { tall: () => blank(1, 600), short: () => blank(1, 250) },
    right: { tall: () => blank(2, 600), short: () => blank(2, 250) },
    end: { short: () => blank(3, 250) },
  };
  const LABEL = { left: "Ad spot 1", right: "Ad spot 2", end: "Ad spot 3" };

  // Puts one spot's ad into el. Returns false when there's no ad for it.
  function build(el, spot) {
    const ad = ads.sample ? SAMPLE[spot] : ads[spot];
    if (!ad || !ad.short) return false;
    el.innerHTML = `<small>${ads.sample ? LABEL[spot] : "Advertisement"}</small>`;
    const box = document.createElement(ad.link ? "a" : "div");
    box.className = "ad-box";
    if (ad.link) { box.href = ad.link; box.target = "_blank"; box.rel = "sponsored noopener noreferrer"; }
    for (const size of ["tall", "short"]) {
      if (!ad[size]) continue;
      const pic = document.createElement("div");
      pic.className = `ad-${size}`;
      if (ads.sample) pic.innerHTML = ad[size]();
      else {
        const img = new Image(300, size === "tall" ? 600 : 250);
        img.alt = ad.alt || "Advertisement";
        img.referrerPolicy = "no-referrer";
        img.loading = "lazy"; // the size that isn't showing never loads
        img.onerror = () => { el.hidden = true; };
        img.src = ad[size];
        pic.appendChild(img);
      }
      box.appendChild(pic);
    }
    el.classList.toggle("has-tall", !!ad.tall);
    el.appendChild(box);
    el.hidden = false;
    return true;
  }

  let sides = 0;
  for (const spot of ["left", "right"]) {
    const el = document.createElement("aside");
    el.className = `ad-side ad-${spot}`;
    el.dataset.ad = spot;
    if (build(el, spot)) { document.body.appendChild(el); sides++; }
  }
  // On wide windows the sides already hold the ads, so the end screen has none.
  if (sides) document.body.classList.add("has-ad-sides");

  function fill(screen) {
    const slot = screen && screen.querySelector(".ad-slot");
    if (!slot || slot.dataset.ready) return;
    slot.dataset.ready = "1";
    build(slot, "end");
  }

  // Spot 4: a billboard at the south edge of the town square, behind the crate
  // shrine, facing the spot where players arrive in town. The picture is drawn onto a canvas, then hung in the scene.
  function billboard(THREE, scene, C) {
    const ad = ads.sample ? {} : ads.billboard;
    if (!ad || !(ads.sample || ad.short)) return;
    const cv = document.createElement("canvas"), g = cv.getContext("2d");
    cv.width = 900; cv.height = 750;
    const hang = () => {
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      const x = C.TOWN.x0 + 10, z = C.TOWN.z0 + 18.5, y = C.PLAZA;
      const wood = new THREE.MeshLambertMaterial({ color: "#6d4a2f" });
      const box = (w, h, d, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wood); m.position.set(px, py, pz); scene.add(m); };
      box(0.35, 4, 0.35, x - 2.6, y + 2, z); box(0.35, 4, 0.35, x + 2.6, y + 2, z);
      box(7.6, 6.4, 0.3, x, y + 6.6, z);
      const face = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 6), new THREE.MeshBasicMaterial({ map: tex }));
      face.position.set(x, y + 6.6, z - 0.17);
      face.rotation.y = Math.PI;
      scene.add(face);
    };
    if (ads.sample) {
      const words = (font, fill, text, y) => { g.font = font; g.fillStyle = fill; g.fillText(text, 450, y); };
      document.fonts.load("700 140px Fredoka").catch(() => {}).then(() => {
        g.fillStyle = "#fff4df"; g.fillRect(0, 0, 900, 750);
        g.strokeStyle = "#a08d99"; g.lineWidth = 9; g.setLineDash([30, 26]); g.strokeRect(38, 38, 824, 674);
        g.fillStyle = "#3a2350"; g.beginPath(); g.arc(450, 200, 82, 0, 7); g.fill();
        g.textAlign = "center";
        words("700 88px Fredoka, sans-serif", "#ffd166", "4", 231);
        words("700 140px Fredoka, sans-serif", "#3a2350", "Your ad here", 450);
        words("600 48px Inter, sans-serif", "#6d5068", "Hideout billboard", 560);
        hang();
      });
      return;
    }
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => { g.drawImage(img, 0, 0, 900, 750); hang(); };
    img.src = ad.short;
  }
  window.Ads = { fill, billboard };
})();
