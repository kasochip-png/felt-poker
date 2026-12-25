# vault.py wrote vault-raw.glb: shrink the pictures and pack it. T = gltf-transform (npm i @gltf-transform/cli)
T=${T:-gltf-transform}; $T resize vault-raw.glb a.glb --width 1024 --height 1024; $T webp a.glb b.glb --slots 'baseColor*' --quality 78; $T webp b.glb c.glb --slots 'metallic*' --quality 62; $T webp c.glb slim.glb --slots 'normal*' --quality 66
$T optimize slim.glb vault.glb --compress meshopt --texture-compress false --simplify false --palette false --join false --flatten false
