# 16 件裝備的近照，和穿在小風身上的樣子
from t import *
import base64
JS="""()=>{const t=__t,T=t.T;self.__stop=1;t.start();t.S.children.filter(o=>o.visible&&!o.isLight).forEach(o=>o.visible=false);const g=new T.Group;t.S.add(g);t.S.fog.near=99;t.S.fog.far=999;t.S.background.set(0x3a2c6c);
const cen=(m,x,y,s)=>{const b=new T.Box3().setFromObject(m),r=b.getBoundingSphere(new T.Sphere);const h=new T.Group;m.position.sub(r.center);h.add(m);h.scale.setScalar(s/r.radius);h.position.set(x,y,0);g.add(h);return h};
['hat','fan','charm','cape'].forEach((n,j)=>{for(let i=0;i<4;i++){const m=t.make[n+i]();const h=cen(m,-8+i*2.4+(j>1?9.6:0),j%2?-3.6:-1.2,1.05);if(n=='cape')h.rotation.y=Math.PI-.4;if(n=='hat')h.rotation.x=.35}});
for(let i=0;i<4;i++){for(const back of[0,1]){const f=t.make.fengHat(),P=t.PLACE;for(const n of['hat','cape','charm','fan']){const m=t.make[n+i]();P[n](m);f.add(m)}f.scale.setScalar(.7);f.position.set(-7.9+i*4.5+back*2.25,1.6,0);f.rotation.y=back?Math.PI-.5:.3;g.add(f)}}
t.C.clearViewOffset();t.C.aspect=1600/800;t.C.fov=28;t.C.position.set(0,1.2,19);t.C.lookAt(0,-.1,0);t.C.updateProjectionMatrix();t.rn.setRenderTarget(null);t.rn.setPixelRatio(1);t.rn.setSize(1600,800,false);t.rn.render(t.S,t.C);return t.rn.domElement.toDataURL()}"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,1600,800);u=g.evaluate(JS);open(OUT+'gear.png','wb').write(base64.b64decode(u.split(',')[1]));print(ERR);b.close()
