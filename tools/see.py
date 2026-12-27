# 各階段截圖。軟體繪圖很慢，所以只畫要看的那幾格
from t import *
F="const t=__t;const show=(n=3,d=.05)=>{t.post(false);for(let i=0;i<n;i++)t.draw(d);t.post(true);t.draw(.016)};const run=(n,hp=1)=>{for(let i=0;i<n;i++){if(hp)t.G.hp=t.G.mhp;t.step(.016);if(t.mode=='pick')t.choose(0)}};"
STEPS=[
 "t.home();show()",
 "t.start();run(60);show()",
 "t.G.x=-7;t.G.z=-6;t.G.up={multi:2,lan:3,pal:1};run(150);t.torn();run(40);show(8)",
 "t.G.fight=0;t.lampOn();run(30);show(6)",
 "run(60);t.showPick(true);show(1)",
 "t.start();t.P.tips=1;t.G.lit=3;t.world.zones.forEach(z=>z.set(true));t.G.x=0;t.G.z=4;t.G.fight=0;t.G.lit=2;t.lampOn();t.G.late=[];t.bossIn();run(235);show(8)",
 "t.G.boss.hp=5;for(let i=0;i<400&&t.mode!='end';i++)run(1);run(260);show(20,.12)",
 "t.home();t.P.plays=3;t.P.luck=88;t.home();show(1);document.getElementById('trb').click()",
]
if __name__=='__main__':
  from PIL import Image
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(120000);g.evaluate("()=>{self.__stop=1}")
    for i,s in enumerate(STEPS):
      g.evaluate("()=>{"+F+s+"}");g.screenshot(path=OUT+f's{i}.png');print(i,g.evaluate("JSON.stringify([__t.mode,__t.rn.info.render.calls,__t.rn.info.render.triangles])"),flush=True)
    print(ERR[:5]);b.close()
  I=Image.new('RGB',(1600,1560))
  for i in range(len(STEPS)):
    m=Image.open(OUT+f's{i}.png').convert('RGB').resize((390,760));I.paste(m,(i%4*400,i//4*780))
  I.save(OUT+'see.png');print('看圖：',OUT+'see.png')
