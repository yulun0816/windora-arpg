# 技能特效截圖
from see import *
from PIL import Image
BASE="t.start();t.P.tips=1;const G=t.G;G.x=0;G.z=3;t.E.length=0;G.t=30;const W=(k,n,d)=>{for(let i=0;i<n;i++){const e=t.spawn(k,G.x+Math.sin(i*.9-.8)*d,G.z-Math.cos(i*.9-.8)*d);e.born=0;e.hp=e.mhp=900}};document.getElementById('msg').hidden=true;const go=(n)=>{t.post(false);for(let i=0;i<n;i++){G.hp=G.mhp;t.step(.016);if(t.mode=='pick')t.choose(0);if(i>n-34)t.draw(.016)}t.post(true);t.draw(.001)};"
L=[("一般風刃",BASE+"G.up={multi:1};G.up.dmg=2;W('cloud',4,5);go(3);G.cut=0;for(let i=0;i<200&&!G.cut;i++)t.step(.016);go(7)"),
 ("衝刺",BASE+"G.up={dash:1};W('cloud',3,3);go(4);t.dash(1,-.5);go(10)"),
 ("龍捲風",BASE+"W('cloud',4,4.5);go(3);t.torn();go(45)"),
 ("龍捲風 4 級",BASE+"G.up={torn:4};W('cloud',5,4.5);go(3);t.torn();go(60)"),
 ("龍捲風收尾",BASE+"G.up={torn:2};W('cloud',5,4.5);go(3);t.torn();while(t.X.length&&t.X[0].l>.03)t.step(.016);t.draw(.016);go(9)"),
 ("連鎖雷＋巨刃",BASE+"G.up={bolt:3,big:3,dmg:4,multi:2};W('cloud',5,5);G.cut=4;for(let i=0;i<200&&G.cut<5;i++)t.step(.016);go(6)"),
 ("升級",BASE+"const s=t.fx;s.pillar(G.x,G.z,1.3,7,.9,0x70d0ff);s.burst(G.x,G.z,3.4,.6,0x70d0ff);s.sparks(G.x,.6,G.z,18,0xb0f0ff,5,11);go(15)"),
 ("點亮燈塔",BASE+"G.x=-9;G.z=5;G.fight=0;t.lampOn();go(26)")]
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(120000);g.evaluate("()=>{self.__stop=1}")
    I=Image.new('RGB',(1600,1540))
    for i,(n,s) in enumerate(L):
      g.evaluate("()=>{"+F+s+"}");g.screenshot(path=OUT+f'f{i}.png');I.paste(Image.open(OUT+f'f{i}.png').convert('RGB').resize((390,760)),(i%4*400,i//4*780));print(n,g.evaluate("[__t.rn.info.render.calls,__t.rn.info.render.triangles]"))
    I.save(OUT+'f.png');print(ERR);b.close()
