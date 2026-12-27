# 冰雪村莊截圖
from fxsee import *
R="t.P.tips=1;t.P.plays=4;t.P.win=[1,0,0];t.P.win1=[1,0,0];t.P.diff=0;"
S1="t.start();const G=t.G;G.t=30;const W=(k,n,d,a0=0)=>{for(let i=0;i<n;i++){const e=t.spawn(k,G.x+Math.sin(i*.9-.8+a0)*d,G.z-Math.cos(i*.9-.8+a0)*d);e.born=0;e.hp=e.mhp=900;e.t=.2}};document.getElementById('msg').hidden=true;const go=(n,d=30)=>{t.post(false);for(let i=0;i<n;i++){G.hp=G.mhp;t.step(.016);if(t.mode=='pick')t.choose(0);if(i>n-d)t.draw(.016)}t.post(true);t.draw(.001)};"
BB=S1+"t.world.zones.forEach(z=>z.set(true));G.x=0;G.z=6;G.fight=0;G.lit=2;t.lampOn();G.late=[];t.E.length=0;t.bossIn();run(200);const b=G.boss;b.n=9;t.E.length=0;G.x=b.x;G.z=b.z+5.5;G.atk=9;G.palT=9;"
L=[R+"t.P.win1=[0,0,0];t.setMap(1);show(1)",R+"t.P.win1=[1,0,0];t.P.buddy='ice';t.home();show(1)",
 S1+"G.x=0;G.z=6.6;G.atk=9;G.palT=9;W('snow',3,5);t.E[1].st=2;t.E[1].ax=.1;t.E[1].az=1;t.E[1].t=2;t.E[1].v=6;t.E[1].hs=new Set;t.E[1].gr=1.5;go(16)",
 S1+"G.x=-9;G.z=-3;W('frost',2,4.5);t.E.forEach(e=>e.t=0);G.atk=9;G.palT=9;go(118);",
 S1+"G.x=0;G.z=5;G.fz=.9;G.chill=0;W('cloud',4,3.4);G.bd='ice';G.palT=0;G.atk=9;go(34)",
 BB+"b.st='spike';b.ph=0;b.t=.01;go(66)",BB+"b.shd=2;b.sc=9;b.sn=2;b.st='walk';b.t=3;W('snow',2,4,1.2);go(20)",
 BB+"b.hp=b.mhp*.49;b.sn=2;b.st='ice8';b.ph=0;b.t=.01;go(60,58)",BB+"b.st='freeze';b.t=.05;go(60,50)",
 "t.start();document.getElementById('msg').hidden=true;t.world.zones.forEach(z=>z.set(true));t.G.lit=3;t.G.x=0;t.G.z=4;t.bossIn();run(200);t.G.boss.hp=0;t.finish(true);run(300);show(14,.1)"]
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(120000);g.evaluate("()=>{self.__stop=1}");I=Image.new('RGB',(2000,1540));ids=[int(x) for x in sys.argv[1:]] or range(len(L))
    for i in range(len(L)):
      if i not in ids and i not in (0,1): continue
      g.evaluate("()=>{"+F+L[i]+"}");g.screenshot(path=OUT+f'n{i}.png');print(i,g.evaluate("[__t.rn.info.render.calls,__t.rn.info.render.triangles,__t.rn.info.memory.geometries,__t.rn.info.memory.textures]"))
    for i in range(len(L)):
      if os.path.exists(OUT+f'n{i}.png'): I.paste(Image.open(OUT+f'n{i}.png').convert('RGB').resize((390,760)),(i%5*400,i//5*780))
    g.evaluate("()=>{for(let i=0;i<4;i++){__t.setMap(i%2);__t.draw(.01)}}");print('換四次地圖後',g.evaluate("[__t.rn.info.memory.geometries,__t.rn.info.memory.textures]"))
    I.save(OUT+'n.png');print(ERR);b.close()
