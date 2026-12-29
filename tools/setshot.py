# 套裝能力截圖
from sets import *
W2=W+"document.getElementById('msg').hidden=true;const rd=n=>{for(let i=0;i<n;i++){t.G.sp=1e9;t.G.palT=1e9;t.G.inv=.3;t.step(.016);if(t.mode==='pick')t.choose(0);t.draw(.016)}};const mob=()=>{for(let i=0;i<8;i++)foe(Math.sin(i*.8)*3,2.6+Math.cos(i*.8)*2.2,900,['cloud','bad'][i%2])};"
A=[('night',"kit(S.night);mob();for(let i=0;i<8;i++)t.draw(.05);t.dash(1,0);rd(13);t.G.x=0;t.G.z=6;t.G.atk=0;rd(9)"),('ice',"kit(S.ice);mob();for(let i=0;i<8;i++)t.draw(.05);const L=[...t.E];L.forEach(e=>e.frz=2);rd(2);for(const e of L.slice(0,3))t.hurt(e,9999);rd(9)"),('thun',"kit(S.thun);mob();for(let i=0;i<8;i++)t.draw(.05);t.torn();rd(23)"),('market',"kit(S.market);mob();for(let i=0;i<8;i++)t.draw(.05);t.dash(0,-1);rd(37)")]
with sync_playwright() as p:
  b,g=page(p,390,760,d=1.5);g.set_default_timeout(200000);g.evaluate("()=>{self.__stop=1;__t.P.plays=5;__t.P.tips=1;for(const k of['win','win1','win2','win3'])__t.P[k]=[1,1,1,0,0];__t.home();__t.post(false)}")
  for k,c in A: g.evaluate("()=>{"+W2+"t.post(false);"+c+";t.post(true);t.draw(.01)}");g.screenshot(path=OUT+f'ss_{k}.png')
  print(ERR);b.close()
from PIL import ImageDraw,ImageFont
F=lambda n:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',n)
I=Image.new('RGB',(1600,1330),(24,14,48));d=ImageDraw.Draw(I);T=lambda x,y,t,n=26,c=(255,236,180):d.text((x,y),t,font=F(n),fill=c)
T(20,12,'裝備頁：看得到湊到幾件、還差哪件',30)
for i,f in enumerate(['st390','st4']): I.paste(Image.open(OUT+f+'.png').convert('RGB').resize((390,760)),(20+i*405,62))
I.paste(Image.open(OUT+'st844.png').convert('RGB').resize((750,346)),(835,62));T(24,828,'湊到 3 件',22);T(430,828,'點圖示換上，湊滿 4 件',22);T(840,414,'橫拿手機',22)
N=[('夜行','衝刺後一刀爆擊加倍'),('冰燈后','凍住的怪碎開炸傷周圍'),('雷公','龍捲風一路劈雷'),('夜市','衝刺丟出三串鞭炮')]
for i,((k,_),(a,b2)) in enumerate(zip(A,N)):
  x=20+i*395;T(x,880,a+'套裝 4 件',26);T(x,916,b2,20,(255,255,255));I.paste(Image.open(OUT+f'ss_{k}.png').convert('RGB').resize((390,760)).crop((0,190,390,560)).resize((380,360)),(x,952))
I.save(OUT+'0.25 套裝效果.png')
