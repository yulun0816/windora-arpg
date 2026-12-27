# 王的表情和火焰近照（把鏡頭拉近）
from fxsee import *
B="t.C.clearViewOffset();t.start();t.P.tips=1;t.world.zones.forEach(z=>z.set(true));const G=t.G;G.x=0;G.z=5;G.lit=3;t.bossIn();document.getElementById('msg').hidden=true;run(190);const b=G.boss;b.hit=false;t.E.length=0;const pose=(st,T,n,x={})=>{b.st=st;b.t=T;b.T=T;b.ph=0;b.fan=[];b.sx=b.x;b.sz=b.z;b.tx=b.x;b.tz=b.z;Object.assign(b,x);G.x=b.x;G.z=b.z+4.5;for(let i=0;i<n;i++){G.hp=G.mhp;G.inv=0;G.atk=9;G.palT=9;t.step(.016);if(i>n-14)t.draw(.016)}t.C.setViewOffset(390,760,85,0,220,429);for(const i of ['hud','boss','dash','torn','tip'])document.getElementById(i).hidden=true;t.post(true);t.draw(.001)};"
L=["pose('walk',3,30)","pose('fan',.85,42)","pose('slam',1.15,9)","pose('walk',3,20,{dizzy:3})","pose('walk',3,60,{rage:1})","pose('crack',2,30,{rage:1})"]
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1);g.set_default_timeout(120000);g.evaluate("()=>{self.__stop=1}");I=Image.new('RGB',(2400,760))
    for i,s in enumerate(L): g.evaluate("()=>{"+F+B+"t.post(false);"+s+"}");g.screenshot(path=OUT+f'q{i}.png');I.paste(Image.open(OUT+f'q{i}.png').convert('RGB').resize((390,760)),(i*400,0))
    I.save(OUT+'q.png');print(ERR);b.close()
