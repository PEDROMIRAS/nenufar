import sys, numpy as np
from PIL import Image
pref=sys.argv[1]
fr=[np.asarray(Image.open(f'{pref}_{i}.png').convert('RGB')).astype(int) for i in range(8)]
for i in range(7):
    a,b=fr[i][150:700],fr[i+1][150:700]
    mask=np.ones(a.shape[1],bool); mask[140:250]=False  # fuera la heroína
    best=None
    for s in range(-25,26):
        if s>=0: x=a[:,s:]; y=b[:,:b.shape[1]-s]; m=mask[s:]
        else: x=a[:,:s]; y=b[:,-s:]; m=mask[:s]
        d=(np.abs(x-y).sum(2)>12)[:,m].mean()
        if best is None or d<best[1]: best=(s,d)
    print(f'{i}->{i+1}: desplazamiento {best[0]:+d} px, píxeles distintos tras alinear {best[1]*100:.1f} %')
