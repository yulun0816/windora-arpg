# 主角近照：正面一排、背面一排。用法 heroes.py [輸出名] [f 正面|b 背面|3 側面]
from t import *
import base64
JS=r"""([rot,W,H])=>{const t=__t,T=t.T;self.__stop=1;t.start();t.S.children.filter(o=>o.visible&&!o.isLight).forEach(o=>o.visible=false);const g=new T.Group;t.S.add(g);const out={};
const bg=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x4a6a72,roughness:1}));bg.rotation.x=-Math.PI/2;bg.position.y=-.62;g.add(bg);
['feng','tan','yu','dong','yan','mo','ou'].forEach((n,i)=>{const h=new T.Group,b=t.make[n]();h.add(b);[-1,1].forEach(s=>{const a=(t.make[n=='feng'?'arm':n+'Arm'])();a.position.set(s*(n=='feng'?.8:.86),.66,.5);if(n=='dong'){a.position.set(s*1.32,.72,.75);a.rotation.z=-s*.3}if(s==1&&i!=3)a.position.set(s*1.02,1.2,.5);h.add(a)});if(n=='feng')h.add(t.make.scarf());let c=0;h.traverse(o=>{if(o.isMesh)c+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3});out[n]=c|0;h.position.set((i-1.5)*3.75,0,0);h.rotation.y=rot-(i-1.5)*.05;g.add(h)});
t.C.aspect=W/H;t.C.fov=22;t.C.position.set(0,2.6,19.5);t.C.lookAt(0,1.22,0);t.C.updateProjectionMatrix();t.rn.setPixelRatio(1);t.rn.setSize(W,H,false);t.rn.shadowMap.needsUpdate=true;t.rn.render(t.S,t.C);return[out,t.rn.domElement.toDataURL()]}"""
if __name__=='__main__':
    with sync_playwright() as p:
        b,g=page(p,1000,500);v=sys.argv[2] if len(sys.argv)>2 else 'f'
        for q in v:
            r=g.evaluate(JS,[{'f':.12,'b':3.3,'3':.75}[q],1500,560]);open(f'{OUT}{sys.argv[1] if len(sys.argv)>1 else "h"}_{q}.png','wb').write(base64.b64decode(r[1].split(',')[1]));print(q,r[0],ERR)
        b.close()
