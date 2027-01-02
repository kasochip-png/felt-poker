# statues.py wrote statues-marble-raw.glb and statues-gold-raw.glb: pack them. T = gltf-transform (npm i @gltf-transform/cli)
T=${T:-gltf-transform}; for k in marble gold; do $T webp statues-$k-raw.glb a.glb --slots 'baseColor*' --quality 72; $T webp a.glb b.glb --slots 'normal*' --quality 72
$T optimize b.glb statues-$k.glb --compress meshopt --texture-compress false --simplify false --palette false --join false --flatten false; done
