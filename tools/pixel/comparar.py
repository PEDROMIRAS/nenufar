# python comparar.py salida.png titulo1=img1 titulo2=img2 ...  (rejilla de 3 columnas, con recorte ampliado debajo)
import sys
from PIL import Image, ImageDraw, ImageFont
salida=sys.argv[1]; pares=[a.split('=',1) for a in sys.argv[2:]]
try: f=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial Bold.ttf',22)
except OSError: f=ImageFont.truetype('arialbd.ttf',22)  # Windows
W,H=640,400; Z=(380,330,780,530)
cols=3; filas=(len(pares)+cols-1)//cols
o=Image.new('RGB',(cols*(W+10),filas*(H+40+H+10)),(25,25,30)); d=ImageDraw.Draw(o)
for k,(t,p) in enumerate(pares):
  im=Image.open(p); x=(k%cols)*(W+10); y=(k//cols)*(2*H+50)
  d.text((x+6,y+8),t,fill=(255,255,255),font=f)
  o.paste(im.resize((W,H)),(x,y+40)); o.paste(im.crop(Z).resize((W,H),Image.NEAREST),(x,y+40+H+10))
o.save(salida)
