# 林鐵截圖
from fxsee import *
N="const t=__t,P=t.P;self.__stop=1;P.plays=5;P.tips=1;P.bag.length=0;P.eq={};for(const k of['win','win1','win2','win3','win4','win5'])P[k]=[1,1,1,0,0];P.diff=0;if(t.world.id!==5){t.home();t.setMap(5)}const run=n=>{for(let i=0;i<n;i++){if(t.mode==='pick'){t.choose(0);continue}t.G.hp=t.G.mhp;t.G.inv=1;t.step(.016)}};const go=()=>{t.start();const G=t.G;G.sp=1e9;G.palT=1e9;return G};const boss=()=>{t.G.lit=3;[0,1,2].forEach(i=>t.world.zones[i].set(true));t.bossIn();run(110);return t.G.boss};"
S=[("home","t.home();t.draw(.05)"),("low","const G=go();G.trT=99;G.x=0;G.z=3;t.spawn('glider',-3,.5);t.spawn('shroom',2.6,-.5);t.spawn('glider',3.5,3);run(34)"),("train","const G=go();G.trT=99;G.x=2;G.z=3;t.spawn('glider',-1,6.4);t.spawn('cloud',1.5,6.6);t.railGo(0);const T=t.TRN[0];T.a=Math.PI/2;T.w=0;T.p=1;run(3)"),("lit","const G=go();[0,1,2].forEach(i=>t.world.zones[i].set(true));t.light(3,1);G.lit=2;G.trT=99;G.x=1;G.z=-7.5;run(6)"),
("cage","const G=go();G.x=0;G.z=6;const b=boss();b.n=9;b.st='cage';t.move(b,false,1);run(80)"),("leaf","const G=go();G.x=2;G.z=6;const b=boss();b.n=9;b.st='leaf';t.move(b,false,1);run(110)"),("call","const G=go();G.x=1;G.z=1;const b=boss();b.n=9;b.st='call';t.move(b,false,1);run(150)"),("shield","const G=go();G.x=0;G.z=9;const b=boss();b.hp=b.mhp*.7;b.t=3;b.sc=9;run(30)")]
if __name__=='__main__':
 with sync_playwright() as p:
  b,g=page(p,480,760,d=1.2);g.set_default_timeout(300000);I=Image.new('RGB',(1940,1540));print(ERR)
  for i,(n,c) in enumerate(S):
    g.evaluate("()=>{"+N+c+";t.post(false);for(let k=0;k<10;k++)t.draw(.03);t.post(true);t.draw(.001)}");g.screenshot(path=OUT+f'tr_{n}.png');I.paste(Image.open(OUT+f'tr_{n}.png').convert('RGB').resize((480,760)),(i%4*485,i//4*770))
  I.save(OUT+'tr.png');print(ERR);b.close()
