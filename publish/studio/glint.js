// voxels of Glint, from the game's own code
const fs=require('fs');let s=fs.readFileSync('/home/user/felt-poker/sites/rarefy/play/mascot.js','utf8');
const a=s.indexOf('function buildGlint'),b=s.indexOf('function buildGem(');
fs.writeFileSync('/tmp/w/glint.json',JSON.stringify(eval('('+s.slice(a,b).trim()+')')({}).voxels));
