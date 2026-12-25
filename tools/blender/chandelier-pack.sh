# chandelier.py wrote chandelier-raw.glb: pack it. T = gltf-transform (npm i @gltf-transform/cli)
T=${T:-gltf-transform}; $T optimize chandelier-raw.glb chandelier.glb --compress meshopt --texture-compress false --simplify false --palette false --join false --flatten false --instance false
