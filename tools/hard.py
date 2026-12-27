# 困難和噩夢的王：天燈雨、火環，還有首頁各狀態
from see import *
from PIL import Image
with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(120000);g.evaluate("()=>{self.__stop=1}")
    B="t.P.win=[1,1,0];t.P.best=[163,0,0];t.P.top=[11,8,0];t.P.plays=5;t.P.luck=57;t.P.tips=1;t.P.tr.hp=4;t.P.tr.atk=3;t.P.diff=2;"
    L=[B+"t.home();show(1)",
     "t.start();t.world.zones.forEach(z=>z.set(true));t.G.x=0;t.G.z=4;t.G.fight=0;t.G.lit=2;t.lampOn();t.G.late=[];t.bossIn();run(200);const q=t.G.boss;q.st='rain';q.t=.1;q.sh=0;t.G.late=[];run(95);show(1)",
     "const q=t.G.boss;q.st='wave';q.t=.1;q.ph=0;t.G.x=q.x;t.G.z=q.z+6;run(50);show(1)","run(52);show(1)"]
    for i,s in enumerate(L):
        g.evaluate("()=>{"+F+s+"}");g.screenshot(path=OUT+f'h{i}.png')
    print(ERR);b.close()
I=Image.new('RGB',(1600,760))
for i in range(4): I.paste(Image.open(OUT+f'h{i}.png').convert('RGB').resize((390,760)),(i*400,0))
I.save(OUT+'h.png')
