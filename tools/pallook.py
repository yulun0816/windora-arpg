# 夥伴 5 級造型照：原本和新造型、正面側面背面
from t import *
from PIL import Image
K=sys.argv[1:] or ['rabbit','fort']
J="""(n,ry)=>{self.__stop=1;const t=__t,T=t.T,s=new T.Scene,c=new T.PerspectiveCamera(26,1,.1,60);s.background=new T.Color(0x4a3a78);s.environment=t.S.environment;const l=new T.DirectionalLight(0xfff0dc,2.8);l.position.set(-3,5,7);const r=new T.DirectionalLight(0xffd695,2);r.position.set(3,4,-5);s.add(l,r,new T.HemisphereLight(0xffffff,0x9080b0,1.5));const m=t.make[n]();m.rotation.y=ry;s.add(m);c.position.set(0,.6,13);c.lookAt(0,.25,0);const R=t.rn;R.setRenderTarget(null);R.setPixelRatio(1);R.setSize(520,520,false);R.info.reset();R.render(s,c);return [R.domElement.toDataURL('image/png'),R.info.render.triangles,R.info.render.calls]}"""
import base64,io
B={'rabbit':'rabbit','king':'kingBud','ice':'queenBud','thunder':'thunderBud','lion':'lionBud','dragon':'dragonBud','cedar':'cedarBud','fort':'fortBud'}
with sync_playwright() as p:
    b,g=page(p);I=Image.new('RGB',(520*4,520*len(K)))
    for y,k in enumerate(K):
        for x,(n,r) in enumerate([(B[k],-.25),(k+'5',-.25),(k+'5',-1.2),(k+'5',3.5)]):
            d,t,c=g.evaluate(f"({J})('{n}',{r})");I.paste(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB'),(x*520,y*520));print(n,t,c)
    I.save(OUT+'pallook.png');print(ERR);b.close()
