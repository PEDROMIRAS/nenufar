import sys, glob, numpy as np
from PIL import Image
fs=sorted(glob.glob(sys.argv[1]+'_*.png'))
fr=[np.asarray(Image.open(f).convert('RGB')).astype(int) for f in fs]
zonas={'borde arriba (copas)':(130,260,0,1280),'sala (suelo y árboles)':(400,560,100,1180),'borde abajo (copas)':(640,800,0,1280)}
for nom,(y0,y1,x0,x1) in zonas.items():
    c=[ (np.abs(fr[i][y0:y1,x0:x1]-fr[i+1][y0:y1,x0:x1]).sum(2)>12).mean()*100 for i in range(len(fr)-1)]
    print(f'{nom:24s} cambia por paso: media {np.mean(c):4.1f} %, máx {max(c):4.1f} %')
