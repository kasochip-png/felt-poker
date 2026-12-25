# cars.py wrote cars-raw.glb: pack it. T = gltf-transform (npm i @gltf-transform/cli)
T=${T:-gltf-transform}; $T optimize cars-raw.glb cars.glb --compress meshopt --texture-compress false --simplify false --palette false --join false --flatten false --instance false
