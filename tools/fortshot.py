# 林鐵截圖
from fxsee import *
N="const t=__t,P=t.P;self.__stop=1;P.plays=5;P.tips=1;P.bag.length=0;P.eq={};for(const k of['win','win1','win2','win3','win4','win5','win6'])P[k]=[1,1,1,0,0];P.diff=0;if(t.world.id!==6){t.home();t.setMap(6)}const run=n=>{for(let i=0;i<n;i++){if(t.mode==='pick'){t.choose(0);continue}t.G.hp=t.G.mhp;t.G.inv=1;t.step(.016)}};const go=()=>{t.start();const G=t.G;G.sp=1e9;G.palT=1e9;return G};const boss=()=>{t.G.lit=3;[0,1,2].forEach(i=>t.world.zones[i].set(true));t.bossIn();run(110);return t.G.boss};"
S=[("home","t.home();t.draw(.05)"),("low","const G=go();G.foT=99;G.x=0;G.z=4;t.spawn('helm',-3,1.5);t.spawn('bee',2.6,-.5);t.spawn('helm',3.6,3);run(34)"),("aim","const G=go();G.foT=99;G.x=-4;G.z=3;t.lightFort(t.FO[0]);G.atk=99;run(50)"),("turn","const G=go();G.foT=99;G.x=-6.4;G.z=6.4;for(const q of[[0,2],[1.5,3],[-.5,.5],[2,1]])t.spawn('cloud',...q);t.lightFort(t.FO[0]);G.atk=0;run(62)"),
("rows","const G=go();G.foT=99;G.x=0;G.z=7;const b=boss();b.n=9;b.st='rows';t.move(b,false,1);run(85)"),("mortar","const G=go();G.foT=99;G.x=2;G.z=6;const b=boss();b.n=9;b.st='mortar';t.move(b,false,1);run(112)"),("chain","const G=go();G.foT=99;G.x=1;G.z=6;const b=boss();b.n=9;b.st='chain';t.move(b,false,1);run(58)"),("wheel","const G=go();G.foT=99;G.x=0;G.z=8;const b=boss();b.n=9;b.st='wheel';t.move(b,false,1);run(140)")]
if __name__=='__main__':
 with sync_playwright() as p:
  b,g=page(p,480,760,d=1.2);g.set_default_timeout(300000);I=Image.new('RGB',(1940,1540));print(ERR)
  for i,(n,c) in enumerate(S):
    g.evaluate("()=>{"+N+c+";t.post(false);for(let k=0;k<10;k++)t.draw(.03);t.post(true);t.draw(.001)}");g.screenshot(path=OUT+f'fo_{n}.png');I.paste(Image.open(OUT+f'fo_{n}.png').convert('RGB').resize((480,760)),(i%4*485,i//4*770))
  I.save(OUT+'fo.png');print(ERR);b.close()
