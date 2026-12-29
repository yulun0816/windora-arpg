# 夜市角色近照
from fxsee import *
L=['lion','lionHappy','lionBud','marble','steam','pom','cart0','cart1','cart2','cart3','crate','lampB','boomB']
JS="""k=>{const t=__t,T=t.T;self.__stop=1;const s=new T.Scene,c=new T.PerspectiveCamera(28,1,.1,60),m=t.make[k](),b=new T.Box3().setFromObject(m),q=b.getBoundingSphere(new T.Sphere),l=new T.DirectionalLight(0xfff0dc,2.4);s.background=new T.Color(0x3a2670);s.environment=t.S.environment;l.position.set(-3,5,6);m.rotation.y=-.35;s.add(m,l,new T.HemisphereLight(0xc0b0ff,0x40306a,1));const d=q.radius*3.9;c.position.set(q.center.x,q.center.y+d*.28,d);c.lookAt(q.center);const cv=t.rn.domElement;t.rn.setPixelRatio(1);t.rn.setSize(400,400,false);t.rn.setRenderTarget(null);t.rn.render(s,c);return cv.toDataURL()}"""
if __name__=='__main__':
  import base64,io
  with sync_playwright() as p:
    b,g=page(p);g.set_default_timeout(200000);I=Image.new('RGB',(2000,1200))
    for i,k in enumerate(L): I.paste(Image.open(io.BytesIO(base64.b64decode(g.evaluate(JS,k).split(',')[1]))).convert('RGB'),(i%5*400,i//5*400))
    I.save(OUT+'market.png');print(ERR);b.close()
