# Kason Game Studios site

- The page is `sites/kason/`, plain files with no build step. It is its own free Render static site, separate from the Blueprint in `sites/render.yaml`. A push to the branch Render follows goes live by itself.
- `scene.py` makes the 3D picture (`pip install bpy==5.3.1`): `python scene.py 1800 1012 40 out.png wide "[[-0.58,0.87],[0.58,0.87],[-0.58,-0.86],[0.58,-0.86]]"`, or `1000 1000 28 out.png tall` for phones.
- It reads `/tmp/w/glint.json` (made by `glint.js` from Rarefy's mascot.js), `/tmp/f/car-d.glb` (Sunlap's car.glb run through `gltf-transform dequantize`) and `/tmp/f/anybody900x.ttf` (Google Fonts, Anybody 900, width 125).

## The moving 3D page
`sites/kason/3d/` runs behind the page: `main.js` picks the world for the section on screen, `worlds.js` holds the five worlds, `kit.js` the letters, chips and characters. `pack.py` made `car.bin`, `glint.json` and `glyphs.json`. three.js r170 is copied in with its licence.
Add `?still` to see the page without 3D (also used for reduced motion, no WebGL, or a failed load). Add `?check` to stop the loop and draw single frames with `studio.frame(seconds)`.
