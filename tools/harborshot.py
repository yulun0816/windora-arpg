# 海港燈塔截圖：場景、漲退潮、王、小怪、近照
from fxsee import *
N="const t=__t,P=t.P;self.__stop=1;P.plays=5;P.tips=1;P.bag.length=0;P.eq={};for(const k of['win','win1','win2','win3','win4'])P[k]=[1,1,1,0,0];P.diff=0;if(t.world.id!==4){t.home();t.setMap(4)}const run=n=>{for(let i=0;i<n;i++){if(t.mode==='pick'){t.choose(0);continue}t.G.hp=t.G.mhp;t.G.inv=1;t.step(.016)}};const go=()=>{t.start();const G=t.G;G.sp=1e9;G.palT=1e9;return G};const boss=()=>{t.G.lit=3;[0,1,2].forEach(i=>t.world.zones[i].set(true));t.bossIn();run(110);return t.G.boss};"
S=[("home","t.home();t.draw(.05)"),("low","const G=go();G.x=-3;G.z=4;t.spawn('crab',-5.5,1);t.spawn('puff',0,.5);t.spawn('crab',2.5,2.5);run(34)"),("high","const G=go();G.tdT=15.5;G.x=-9.5;G.z=2;t.spawn('puff',-12,-1);t.spawn('crab',-7,-1.5);run(40)"),("lit","const G=go();[0,1,2].forEach(i=>t.world.zones[i].set(true));t.light(3,1);G.lit=2;G.tdT=13.4;G.x=1;G.z=-8;run(6)"),
("surf","const G=go();G.x=0;G.z=6;const b=boss();b.n=9;b.st='surf';t.move(b,false,1);b.hp=b.mhp*.9;run(75)"),("dive","const G=go();G.x=2;G.z=6;const b=boss();b.n=9;b.st='dive';t.move(b,false,1);run(150)"),("spout","const G=go();G.x=1;G.z=6;const b=boss();b.n=9;b.st='spout';t.move(b,false,1);run(80)"),("shield","const G=go();G.x=0;G.z=6;const b=boss();b.hp=b.mhp*.7;b.t=3;run(30)")]
if __name__=='__main__':
 with sync_playwright() as p:
  b,g=page(p,480,760,d=1.2);g.set_default_timeout(300000);I=Image.new('RGB',(1940,1540));print(ERR)
  for i,(n,c) in enumerate(S):
    g.evaluate("()=>{"+N+c+";t.post(false);for(let k=0;k<10;k++)t.draw(.03);t.post(true);t.draw(.001)}");g.screenshot(path=OUT+f'hb_{n}.png');I.paste(Image.open(OUT+f'hb_{n}.png').convert('RGB').resize((480,760)),(i%4*485,i//4*770))
  I.save(OUT+'hb.png');print(ERR);b.close()
