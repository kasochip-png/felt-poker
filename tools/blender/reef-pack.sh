cd ~/work/reef; T=~/gt/node_modules/.bin/gltf-transform
$T resize reef-raw.glb a.glb --pattern 'base' --width 1024 --height 1024 >/dev/null; $T resize a.glb a2.glb --pattern 'normal' --width 512 --height 512 >/dev/null; $T webp a2.glb b.glb --slots 'baseColor*' --quality 66 >/dev/null; $T webp b.glb slim.glb --slots 'normal*' --quality 55 >/dev/null
$T optimize slim.glb reef.glb --compress meshopt --texture-compress false --simplify false --palette false --join false --flatten false| tail -1
