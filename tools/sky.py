# 天色和運鏡：每張地圖黃昏到天亮、王登場、打贏
from fxsee import *
N="const t=__t;self.__stop=1;t.P.win=[1,1,1];t.P.win1=[1,1,1];t.P.win2=[1,1,1];t.P.plays=5;t.P.tips=1;t.P.diff=0;const run=n=>{for(let i=0;i<n;i++){if(t.mode==='pick'){t.choose(0);continue}t.G.hp=t.G.mhp;t.G.inv=1;t.step(.016)}};"
if __name__=='__main__':
  with sync_playwright() as p:
    for w,h in [(390,760),(844,390)]:
      b,g=page(p,w,h,d=1.5);g.set_default_timeout(200000);X=lambda c:g.evaluate("()=>{"+c+"}");g.add_style_tag(content='*{transition:none!important}')
      cw,ch=(260,507) if w==390 else (420,194);I=Image.new('RGB',(cw*7,ch*3))
      for m in (0,1,2):
        X(N+f"t.home();if(t.world.id!=={m})t.setMap({m});t.start();document.getElementById('msg').hidden=true;run(20);t.G.x=0;t.G.z=3")
        for i in range(7):
          if i<4: X(N+f"const G=t.G;for(let k=0;k<{i};k++)t.world.zones[k].set(true);G.lit={i};t.light({i},1);run(8);t.post(true);t.draw(.016)")
          if i==4: X(N+"const G=t.G;t.bossIn();run(110);t.cineGo(G.boss);t.post(false);for(let k=0;k<14;k++)t.draw(.05);t.post(true);t.cine.t=t.cine.T*.45;t.draw(.016)")
          if i==5: X(N+"const G=t.G;t.cine.t=0;t.finish(true);t.post(false);for(let k=0;k<30;k++)t.draw(.05);G.endT=1.5;t.post(true);t.draw(.016)")
          if i==6: X(N+"t.G.endT=0;t.light(4,1);document.getElementById('viewScene').click();t.post(false);for(let k=0;k<14;k++)t.draw(.05);t.post(true);t.draw(.016)")
          g.wait_for_timeout(150);f=OUT+f'sky{w}_{m}{i}.png';g.screenshot(path=f);I.paste(Image.open(f).convert('RGB').resize((cw,ch)),(i*cw,m*ch))
      I.save(OUT+f'sky{w}.png');b.close()
    print(ERR)
