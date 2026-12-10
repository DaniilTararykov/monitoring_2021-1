import json
from PIL import Image
F=json.load(open('faces.json'))
seq=[('n1_party.jpg',0),('n3_beach.jpg',0),('n4_boat.jpg',0),('n5_grad.jpg',0),
     ('scanC-1.jpg',0),('scanB-5.jpg',0),('fotoprinol-02.jpg',0),('p2017.jpg',0),('fotoprinol-07.jpg',(0.52,0.31,0.06)),
     ('fotoprinol-05.jpg',(0.60,0.39,0.09)),('scanA-7.jpg',(0.455,0.23,0.075)),('scanA-8.jpg',(0.545,0.33,0.05)),('scanA-4.jpg','lowest'),
     ('scanA-6.jpg','leftmost'),('scanA-3.jpg',0,2.0,0.06,-0.04),('s7976.jpg',0,2.1,0,0.08),('scanA-2.jpg',(0.49,0.425,0.14))]
for i,item in enumerate(seq):
    f,sel=item[0],item[1]; K,DX,DY=(item[2:]+(2.7,0,0)[len(item)-2:]) if len(item)>2 else (2.7,0,0)
    im=Image.open('hq/'+f).convert('RGB'); W,H=im.size
    if isinstance(sel,tuple): cx,cy,fw=sel
    else:
        b=F[f]
        x0,y0,x1,y1 = max(b,key=lambda q:q[1]) if sel=='lowest' else min(b,key=lambda q:q[0]) if sel=='leftmost' else b[0]
        cx,cy,fw=(x0+x1)/2,(y0+y1)/2,(x1-x0)
    side=min(fw*W*K, W, H); cxp, cyp = cx*W + DX*side, cy*H + (0.10+DY)*side
    l=max(0,min(W-side,cxp-side/2)); t=max(0,min(H-side,cyp-side/2))
    im.crop((int(l),int(t),int(l+side),int(t+side))).resize((620,620),Image.LANCZOS).save(f'crops/{i:02d}_{f}',quality=93)
