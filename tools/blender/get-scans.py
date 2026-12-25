import json,os,sys,urllib.request as u
H={'User-Agent':'game-tools'}
g=lambda x:u.urlopen(u.Request(x,headers=H),timeout=60).read()
for k in sys.argv[1:]:
    d=json.loads(g('https://api.polyhaven.com/files/'+k))['gltf']['1k']['gltf']; r='/tmp/ph/'+k; os.makedirs(r+'/textures',exist_ok=True)
    open(r+'/m.gltf','wb').write(g(d['url'])); n=0
    for p,f in d['include'].items():
        assert '..' not in p and p[0]!='/'; os.makedirs(os.path.dirname(r+'/'+p) or r,exist_ok=True); b=g(f['url']); n+=len(b); open(r+'/'+p,'wb').write(b)
    print(k,n)
