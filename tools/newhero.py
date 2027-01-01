# 新主角造型照：正面、側面、背面。newhero.py [f3b]
from t import *
import base64
JS=r"""([rot,W,H])=>{const t=__t,T=t.T;self.__stop=1;if(!self.gg)t.start();t.S.children.filter(o=>o.visible&&!o.isLight).forEach(o=>o.visible=false);self.gg?.removeFromParent();const g=self.gg=new T.Group;t.S.add(g);const out={};
const bg=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x3b4a78,roughness:1}));bg.rotation.x=-Math.PI/2;bg.position.y=-.62;g.add(bg);
['yan','mo','ou'].forEach((n,i)=>{const h=new T.Group,b=t.make[n]();h.add(b);const put=(m,x,y,z,rx=0,rz=0,s=1)=>{m.position.set(x,y,z);m.rotation.set(rx,0,rz);m.scale.setScalar(s);h.add(m);return m};
const A=s=>t.make[n+'Arm']();
if(n=='yan'){put(A(),-1.02,.72,.5,0,.3);put(A(),1.02,.72,.5,0,-.3);put(t.make.featherK(),-1.2,.72,.74,.5,.75,1.05);put(t.make.featherK(),1.2,.72,.74,.5,-.75,1.05)}
if(n=='mo'){put(A(),-.98,.6,.5);put(A(),1.14,.86,.62);put(t.make.brushW(),1.34,.95,.8,.12,-.34,1.05)}
if(n=='ou'){put(A(),-1.16,.9,.5);put(A(),1.16,.9,.5);put(t.make.pup0(),-1.5,1.12,.72,0,.12,.95);put(t.make.pup1(),1.5,1.12,.72,0,-.12,.95)}
let c=0;h.traverse(o=>{if(o.isMesh)c+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3});out[n]=c|0;h.position.set((i-1)*4.35,0,0);h.rotation.y=rot-(i-1)*-.1;g.add(h)});
t.C.aspect=W/H;const fg=t.S.fog;t.S.fog=null;t.S.background=new T.Color(0x3b3a78);t.C.fov=16.5;t.C.position.set(0,2.6,19.5);t.C.lookAt(0,1.3,0);t.C.updateProjectionMatrix();t.rn.setPixelRatio(1);t.rn.setSize(W,H,false);t.rn.shadowMap.needsUpdate=true;t.rn.render(t.S,t.C);t.S.fog=fg;return[out,t.rn.domElement.toDataURL()]}"""
if __name__=='__main__':
    with sync_playwright() as p:
        b,g=page(p,1000,500)
        for q in (sys.argv[1] if len(sys.argv)>1 else 'f3b'):
            r=g.evaluate(JS,[{'f':.1,'b':3.5,'3':.75}[q],1560,640]);open(f'{OUT}nh_{q}.png','wb').write(base64.b64decode(r[1].split(',')[1]));print(q,r[0],ERR)
        b.close()
    from PIL import Image
    L=[Image.open(f'{OUT}nh_{q}.png').convert('RGB') for q in (sys.argv[1] if len(sys.argv)>1 else 'f3b')];o=Image.new('RGB',(1560,640*len(L)));[o.paste(x,(0,640*i)) for i,x in enumerate(L)];o.save(OUT+'nh.png')
