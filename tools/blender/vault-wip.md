# Vault door: draft, paused Dec 24, about 9:23 AM ET (Kason)
- Not in the game. vault.glb is a draft: Door 7,004 + Hub 1,415 + Frame 1,728 triangles, 152 KB. Rebuild with go.sh (paths assume ~/work/vault).
- Left to fix: the plaque shows stripes instead of FELT CHIP BANK (its picture is read from a coordinate that is wrong at bake time, check the object coords), brass bleeding into thin lines at the slice seams (more island margin), light/dark patches at the seams, sharper engine-turned pattern. The Hub was missing from the preview, check where it sits.
- Then: fit into src/bank6.js (vault6; hinge at VR, door group at (-VR,0,.35), hub at z .75), try in the casino, compare, keep the coded door as backup.
- After it: statues, entrance chandelier, supercars.
