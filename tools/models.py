# 角色近照和三角形數量
from t import *
JS="""(names)=>{const t=__t,T=t.T;self.__stop=1;t.start();const hid=t.S.children.filter(o=>o.visible&&!o.isLight);hid.forEach(o=>o.visible=false);const out={};const g=new T.Group;t.S.add(g);const bg=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x3c6a58,roughness:1}));bg.rotation.x=-Math.PI/2;bg.position.y=-1.9;g.add(bg);
names.forEach((n,i)=>{const m=t.make[n]();let c=0;m.traverse(o=>{if(o.isMesh)c+=(o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count)/3});out[n]=c|0;const F=(self.POSE||{})[n];if(F){m.f.a.value.set(...F.slice(0,4));m.f.b.value.set(...F.slice(4),0,3)}m.scale.setScalar(n.startsWith('king')?.72:1);m.position.set((i%4-1.5)*3.7,i<4?3.6:0,0);if(n=='feng')m.position.y-=.8;m.rotation.y=(i%4-1.5)*-.12+.2;g.add(m)});
t.C.aspect=1200/760;t.C.fov=30;t.C.position.set(0,2.6,17);t.C.lookAt(0,1.6,0);t.C.updateProjectionMatrix();t.rn.setPixelRatio(1);t.rn.setSize(1200,760,false);t.rn.render(t.S,t.C);const u=t.rn.domElement.toDataURL();return [out,u]}"""
import base64,json
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,1200,760);g.evaluate("v=>{self.POSE=v}",json.loads(sys.argv[2]) if len(sys.argv)>2 else {});r=g.evaluate(JS,(sys.argv[1] if len(sys.argv)>1 else 'feng,king,kingHappy,rabbit,cloud,bad,cracker,sky').split(','));print(r[0],ERR);open(OUT+(sys.argv[3] if len(sys.argv)>3 else 'm')+'.png','wb').write(base64.b64decode(r[1].split(',')[1]));b.close()
