# Packs glyph outlines (glyphs.json), Glint's voxels (glint.json) and the Sunlap car (car.bin, one mesh with colours, plus a wheel) for the 3D page.
import json,struct,base64,numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
O='/home/user/felt-poker/sites/kason/3d/'
f=TTFont('/tmp/f/anybody900x.ttf'); gs=f.getGlyphSet(); cm=f.getBestCmap(); g={}
for ch in 'KASONGMETUDI':
    p=DecomposingRecordingPen(gs); gs[cm[ord(ch)]].draw(p); c=[]
    for op,a in p.value:
        if op=='moveTo': c.append([['M',*a[0]]]); 
        elif op=='lineTo': c[-1].append(['L',*a[0]])
        elif op=='qCurveTo':
            pts=list(a)
            for i in range(len(pts)-1):
                q=pts[i]; e=pts[i+1] if i==len(pts)-2 else ((q[0]+pts[i+1][0])/2,(q[1]+pts[i+1][1])/2); c[-1].append(['Q',*q,*e])
        elif op=='curveTo': c[-1].append(['C',*[v for q in a for v in q]])
    g[ch]={'w':gs[cm[ord(ch)]].width,'c':c}
json.dump(g,open(O+'glyphs.json','w'),separators=(',',':'))
v=json.load(open('/tmp/w/glint.json')); json.dump([[q['x'],q['y'],q['z'],q['c']] for q in v],open(O+'glint.json','w'),separators=(',',':'))
b=open('/tmp/f/car-d.glb','rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); B=b[20+n+8:]
def acc(i):
    a=j['accessors'][i]; bv=j['bufferViews'][a['bufferView']]; dt={5126:'<f4',5123:'<u2',5125:'<u4',5120:'i1'}[a['componentType']]; k={'SCALAR':1,'VEC3':3}[a['type']]; o=bv.get('byteOffset',0)+a.get('byteOffset',0); st=bv.get('byteStride'); sz=np.dtype(dt).itemsize*k
    if st and st!=sz: return np.stack([np.frombuffer(B,dt,k,o+st*r) for r in range(a['count'])]).astype(float)
    r=np.frombuffer(B,dt,a['count']*k,o); return r.reshape(-1,k) if k>1 else r
col={'gt_Body':0,'gt_Cabin':0,'gt_Trim':1,'gt_Dark':2,'gt_Seat':2,'gt_Rim':3,'gt_Head':4,'gt_Tail':5,'gt_Cal':6,'gt_Glass':7,'wheel2_Tyre':8,'wheel2_Rim':3,'wheel2_Disc':2}
def pack(pref):
    P=[];N=[];I=[];M=[];base=0
    for nd in j['nodes']:
        if not nd['name'].startswith(pref): continue
        pr=j['meshes'][nd['mesh']]['primitives'][0]; p=acc(pr['attributes']['POSITION'])*np.array(nd.get('scale',[1]*3))+np.array(nd.get('translation',[0]*3)); nn=acc(pr['attributes']['NORMAL'])
        P.append(p);N.append(nn);I.append(acc(pr['indices']).astype(int)+base);M.append(np.full(len(p),col[nd['name']])); base+=len(p)
    P=np.concatenate(P);N=np.concatenate(N);N=N/np.maximum(1e-6,np.linalg.norm(N,axis=1,keepdims=True)); I=np.concatenate(I);M=np.concatenate(M)
    print(pref,len(P),len(I)//3,P.min(0),P.max(0))
    # int16 position (/8192 units), int8 normal + material, uint16 index
    d=struct.pack('<II',len(P),len(I))+(P*8192).round().astype('<i2').tobytes()+np.concatenate([(N*127).round(),M[:,None]],1).astype('i1').tobytes()
    if len(d)%2: d+=b'\0'
    d+=I.astype('<u2').tobytes(); return d+b'\0'*(-len(d)%4)
A=pack('gt_');W=pack('wheel2_'); open(O+'car.bin','wb').write(struct.pack('<I',len(A))+A+W)
