# 用遊戲裡的小風模型拍主畫面圖示：python3 tools/icon.py
from t import *
import base64,io
from PIL import Image,ImageDraw,ImageFilter
JS="""()=>{const t=__t,T=t.T;self.__stop=1;t.start();t.S.children.filter(o=>o.visible&&!o.isLight).forEach(o=>o.visible=false);t.S.background=null;t.S.fog=null;const g=new T.Group;t.S.add(g);const m=t.make.feng();m.position.set(0,.05,0);m.rotation.y=-.16;g.add(m);for(const s of[-1,1]){const a=t.make.arm();a.position.set(s*.86,s>0?1.05:.62,.5);m.add(a)}m.add(t.make.scarf());m.f.a.value.set(.3,1.2,0,1);
const R=t.rn;R.setClearColor(0,0);t.C.aspect=1;t.C.fov=22;t.C.position.set(0,1.5,13.6);t.C.lookAt(.05,.9,0);t.S.add(new T.AmbientLight(0xfff0e0,1.1));t.C.updateProjectionMatrix();R.setPixelRatio(1);R.setSize(1024,1024,false);R.setRenderTarget(null);R.clear();R.render(t.S,t.C);return R.domElement.toDataURL()}"""
with sync_playwright() as p:
    b,g=page(p,600,600);im=Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS).split(',')[1]))).convert('RGBA');b.close()

im=im.crop(im.getbbox());_=Image.new('RGBA',(im.width+80,im.height+80));_.paste(im,(40,40));im=_;print(im.size,ERR)
N=1024;import math
bg=Image.new('RGB',(1,N))
for y in range(N):
    k=y/N;a,c=((26,16,64),(92,54,150)) if k<.6 else ((92,54,150),(236,128,84));q=k/.6 if k<.6 else (k-.6)/.4;bg.putpixel((0,y),tuple(round(a[i]+(c[i]-a[i])*q) for i in range(3)))
bg=bg.resize((N,N)).convert('RGBA')
def glow(x,y,r,c,a):
    L=Image.new('RGBA',(N,N),c+(0,));m=Image.new('L',(N,N));ImageDraw.Draw(m).ellipse([x-r,y-r,x+r,y+r],fill=a);L.putalpha(m.filter(ImageFilter.GaussianBlur(r*.45)));bg.alpha_composite(L)
glow(512,560,400,(255,196,110),190)
for x,y,s in((190,210,1),(842,170,.8),(120,560,.55),(912,520,.6)):
    glow(x,y,int(110*s),(255,170,70),200);d=ImageDraw.Draw(bg);w,h=46*s,62*s;d.polygon([(x-w*.8,y-h),(x+w*.8,y-h),(x+w,y+h*.4),(x+w*.6,y+h),(x-w*.6,y+h),(x-w,y+h*.4)],fill=(255,214,130));d.ellipse([x-w*.4,y+h*.2,x+w*.4,y+h],fill=(255,248,214))
h=860;c=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
if c.width>900: c=im.resize((900,round(im.height*900/im.width)),Image.LANCZOS)
x=(N-c.width)//2;y=(N-c.height)//2+10;al=c.getchannel('A').filter(ImageFilter.GaussianBlur(14));sh=Image.new('RGBA',c.size,(40,14,70,0));sh.putalpha(al.point(lambda v:v*.6));bg.alpha_composite(sh,(x,y+16));bg.alpha_composite(c,(x,y))
for n,z in(('icon-512',512),('icon-192',192),('apple-touch-icon',180)): bg.convert('RGB').resize((z,z),Image.LANCZOS).save(D+'/'+n+'.png')
