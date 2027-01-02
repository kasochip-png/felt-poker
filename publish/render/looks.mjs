// How each game's front page looks. `css` is on top of the shared rules in make.mjs, `hero` is the first screen,
// `show` sits between the ad and "How to play". Pictures and fonts are in pics/<game>/, or shared with the game in play/.
const cover = (alt, w, h) => `<picture><source media="(max-aspect-ratio: 1/1)" srcset="pics/hero-tall.webp"><img class="cover" src="pics/hero.webp" width="${w}" height="${h}" alt="${alt}" fetchpriority="high"></picture>`;
const top = g => `<div class="title"><h1>${g.name}</h1><p>${g.line}</p></div>`;
const play = g => `<div class="go"><a class="play" href="play/">${g.button}</a>${g.online ? `<a class="online" href="online/">${g.online}</a>` : ''}</div>`;

export default {
  felt: {
    theme: '#0b2a20',
    hero: g => `${cover('Players walking past a rocket, a prize wheel and card tables in the FELT casino', 1600, 900)}${top(g)}${play(g)}`,
    show: () => `<section class="tables">${[['poker', 'Poker', 'Two players at a poker table with chips in the middle'], ['roulette', 'Roulette', 'A roulette wheel and a table full of chips'], ['darts', 'Darts', 'A dartboard with two score boards']]
      .map(([f, t, alt]) => `<figure><img src="pics/${f}.webp" width="720" height="413" loading="lazy" alt="${alt}"><figcaption>${t}</figcaption></figure>`).join('')}</section>`,
    css: `@font-face{font-family:Cinzel;src:url(play/fonts/Cinzel-2.woff2) format("woff2");font-weight:400 900;font-display:swap}
body{background:#0b2a20;color:#f3ead6}
h1,h2,.play,figcaption{font-family:Cinzel,Georgia,serif}a{color:#efcf86}
.cover{object-position:22% 60%}
.hero::after{background:linear-gradient(#120608d9,#12060859 38%,#12060800 58%,#0b2a2000 72%,#0b2a20)}
h1{font-size:clamp(72px,min(17vw,23vh),190px);font-weight:600;letter-spacing:.14em;margin-right:-.14em;background:linear-gradient(#fdf3d3,#dfb862 58%,#a8782f);-webkit-background-clip:text;background-clip:text;color:transparent}
.title p{color:#fff4dc;text-shadow:0 1px 12px #120608}
.play{background:linear-gradient(#f8e2a6,#dcb257 55%,#c0923b);color:#2a1206;border-radius:999px;box-shadow:inset 0 0 0 3px #fff3cf66,0 5px 0 #7d5a20,0 16px 34px #0009;letter-spacing:.03em}
h2{color:#efcf86;font-weight:600}
.tables{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;max-width:1240px}
figure{margin:0}figure img{display:block;width:100%;height:auto;border-radius:14px;box-shadow:0 0 0 2px #c0923b,0 14px 30px #0007}
figcaption{margin-top:12px;font-size:21px;color:#efcf86;text-align:center}
@media(max-width:700px){.tables{grid-template-columns:1fr;gap:26px}}`,
  },
  rarefy: {
    theme: '#7cc8f5',
    hero: g => `<i class="cloud"></i><i class="cloud two"></i>${top(g)}<img class="glint" src="pics/glint.webp" width="255" height="345" alt="Glint, a small blue digging robot" fetchpriority="high">${play(g)}`,
    show: () => `<section class="dig"><h2>Name a pizza topping</h2><ol>${[['gem0', 'Pepperoni', 'Everyone says it', 100], ['gem2', 'Artichokes', 'Good pick', 158], ['gem3', 'Goji berry', 'Deep cut', 252]]
      .map(([f, a, t, m]) => `<li><img src="pics/${f}.webp" width="104" height="116" loading="lazy" alt=""><span><b>${a}</b>${t}</span><strong>${m} m</strong></li>`).join('')}</ol></section>`,
    css: `@font-face{font-family:Fredoka;src:url(play/fonts/fredoka.woff2) format("woff2");font-weight:300 700;font-display:swap}
body{color:#f5f0ff;background:#3d1e1d url(pics/magma.png) 50% 0/768px auto;image-rendering:pixelated}
h1,h2,.play,b,strong,.title p{font-family:Fredoka,system-ui,sans-serif}a{color:#ffd85e}
.hero{background:linear-gradient(#58b4f0,#bfe6fb);justify-content:flex-start}
.hero::before{content:"";position:absolute;inset:auto 0 0;height:30%;border-top:16px solid #57b947;background:url(pics/topsoil.png) 50% 0/768px auto;box-shadow:inset 0 8px 0 #3e8f35}
h1{font-size:clamp(76px,min(17vw,20vh),176px);font-weight:700;color:#fff;text-shadow:0 .035em 0 #6a3fe0,0 .07em 0 #4a27ad}
.title p{color:#1c1147;font-weight:600;margin-top:22px}
.glint{position:absolute;bottom:calc(30% + 6px);left:50%;height:min(28%,345px);width:auto;transform:translateX(-50%);animation:hop 2.6s ease-in-out infinite}
@keyframes hop{0%,60%,100%{transform:translate(-50%,0)}75%{transform:translate(-50%,-22px)}88%{transform:translate(-50%,0)}93%{transform:translate(-50%,-6px)}}
.go{margin-top:auto}.play{background:linear-gradient(#ffdc62,#ffb52b);color:#33186b;border-radius:18px;box-shadow:0 6px 0 #b36a10,0 14px 28px #0006}
.cloud{position:absolute;z-index:-1;top:38%;left:8%;width:128px;height:32px;background:#fff;box-shadow:32px -32px 0 -0px #fff,64px 0 0 #fff}
.cloud.two{left:auto;right:16%;top:26%;transform:scale(.7)}
main{padding:0}main>*{max-width:none;margin:0;padding:72px max(24px,calc(50% - 390px));background:var(--rock) 50% 0/768px auto;box-shadow:inset 0 10px 0 #0003}
main>*>*{position:relative;z-index:1}main>.words,main>.dig{position:relative}
main>.words::before,main>.dig::before{content:"";position:absolute;inset:0 max(0px,calc(50% - 430px));background:#140a2ee0}
.about{--rock:url(pics/clay.png)}.ad{--rock:url(pics/clay.png)}.dig{--rock:url(pics/stone.png)}.play-how{--rock:url(pics/deep.png)}.more{--rock:url(pics/caverns.png)}
.dig ol{list-style:none;margin:26px 0 0;padding:0}.dig li{display:flex;align-items:center;gap:20px;padding:14px 0}
.dig li:nth-child(2){margin-left:7%}.dig li:nth-child(3){margin-left:14%}
.dig li img{width:64px;height:auto}.dig span{flex:1}.dig b{display:block;font-size:26px;line-height:1.2;font-weight:600}.dig strong{font-size:30px;color:#ffd85e}
footer{background:#140a2ee0!important;padding-block:28px!important}`,
  },
  sunlap: {
    theme: '#e9d9b4',
    hero: g => `${cover('A red race car heading into a bend at sunrise', 1600, 900)}${top(g)}${play(g)}`,
    show: () => '',
    css: `@font-face{font-family:"Inter Black";src:url(pics/inter-900.woff2) format("woff2");font-weight:900;font-display:swap}
body{background:#fdf5e4;color:#29233f}
h1,h2,.play{font-family:"Inter Black",system-ui,sans-serif;font-weight:900}a{color:#b8341a}
.cover{object-position:50% 100%}
.hero::after{background:linear-gradient(#fff0cc99,#fff0cc99 34%,#fff0cc00 50%)}
h1{font-size:clamp(76px,min(18vw,25vh),210px);letter-spacing:-.055em;line-height:.95;color:#fff8e8;text-shadow:0 .035em 0 #f0603a,0 .05em .12em #7a2a1259}
.title p{color:#29233f;font-weight:700;margin-top:clamp(14px,3.6vh,34px)}
.play{background:#ef4b2b;color:#fff;border-radius:14px;box-shadow:0 6px 0 #9c2410,0 16px 30px #0007;letter-spacing:-.01em}
.hero{margin-bottom:22px}.hero::before{content:"";position:absolute;inset:100% 0 auto;height:22px;z-index:2;background:repeating-linear-gradient(100deg,#e2472a 0 64px,#fff 64px 128px)}
h2{letter-spacing:-.03em}`,
  },
};
