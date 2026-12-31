# 11 把武器的照片，加上四個主角拿在手上
from t import *
import base64
from hero import PRE
from PIL import Image,ImageDraw,ImageFont
JS=r"""()=>{const t=__t,T=t.T;self.__stop=1;t.start();t.S.children.filter(o=>o.visible&&!o.isLight).forEach(o=>o.visible=false);const bg=new T.Mesh(new T.PlaneGeometry(60,60),new T.MeshBasicMaterial({color:0x3a2670}));bg.position.z=-3;t.S.add(bg);
for(let i=0;i<11;i++){const m=t.make['fan'+(i>9?'a':i)](),w=new T.Group,q=new T.Box3().setFromObject(m).getBoundingSphere(new T.Sphere);m.position.sub(q.center);w.add(m);w.scale.setScalar(1.25/q.radius);w.rotation.set(.1,-.35,-.25);w.position.set((i%6-2.5)*2.75+(i>5?1.375:0),i<6?1.6:-1.6,0);t.S.add(w)}
t.C.aspect=1500/640;t.C.fov=20;t.C.position.set(0,0,19.5);t.C.lookAt(0,0,0);t.C.updateProjectionMatrix();t.rn.setPixelRatio(1);t.rn.setSize(1500,640,false);t.rn.render(t.S,t.C);return t.rn.domElement.toDataURL()}"""
with sync_playwright() as p:
    b,g=page(p,1000,500);names=g.evaluate("Object.keys(__t.GEAR||{}).filter(k=>k.startsWith('fan')).map(k=>__t.GEAR[k][0])");open(OUT+'wp.png','wb').write(base64.b64decode(g.evaluate(JS).split(',')[1]));print(names,ERR);b.close()
    b,g=page(p,390,844);g.evaluate(PRE);L=[]
    for k,f in [('feng','fan1'),('tan','fan2'),('yu','fan8'),('dong','fan4'),('feng','fan9'),('tan','fan7'),('yu','fan3'),('dong','fan6')]:
        g.evaluate("([k,f])=>{fresh(k);const t=__t;t.P.bag.length=0;t.P.eq={};t.addItem({k:f,r:2,p:0});t.home();for(let i=0;i<3;i++)t.draw(.05)}",[k,f]);g.screenshot(path=OUT+f'wh_{f}.png');L.append(OUT+f'wh_{f}.png')
    print(ERR);b.close()
W=Image.open(OUT+'wp.png').convert('RGB');o=Image.new('RGB',(1500,640+600),(26,15,56));o.paste(W,(0,0))
for i,f in enumerate(L): o.paste(Image.open(f).convert('RGB').crop((70,150,290,370)).resize((300,300)),(150+i%4*300,640+i//4*300))
o.save(OUT+'weapons.png')
