# 三張地圖的美術截圖：python3 tools/art.py 輸出名 [地圖編號…]，存到 /tmp/arpg/art
import sys;OUTN=sys.argv[1]
from see import *
from PIL import Image
P0="t.P.plays=4;t.P.tips=1;t.P.win=[1,1,1];t.P.win1=[1,1,1];t.P.win2=[1,0,0];"
def shots(m):
  return [("home",P0+f"t.setMap({m});t.home();show(3)"),
   ("dark",P0+f"t.setMap({m});t.start();document.getElementById('msg').hidden=true;run(20);show(6)"),
   ("tower",f"t.start();document.getElementById('msg').hidden=true;const l=t.LAMPS[0];t.G.x=l[0]+1;t.G.z=l[1]+4;t.G.lit=0;run(4);t.E.length=0;show(20)"),
   ("lit",f"t.world.zones.forEach(z=>z.set(true));t.G.lit=3;t.light&&t.light(3);t.G.x=0;t.G.z=7;run(4);show(20)"),
   ("litT",f"const l=t.LAMPS[0];t.G.x=l[0]+1;t.G.z=l[1]+4.5;run(4);show(20)"),
   ("north",f"t.G.x=0;t.G.z=-10;run(4);show(20)")]
os.makedirs(OUT+'art',exist_ok=True)
with sync_playwright() as p:
  for m in [int(x) for x in sys.argv[2:]] or (1,2):
    b,g=page(p,390,760,d=1.5);g.set_default_timeout(120000);g.evaluate("()=>{self.__stop=1}")
    I=Image.new('RGB',(6*400,760))
    for i,(n,s) in enumerate(shots(m)):
      g.evaluate("()=>{"+F+s+"}");f=OUT+f'art/{OUTN}_{m}_{n}.png';g.screenshot(path=f);I.paste(Image.open(f).convert('RGB').resize((390,760)),(i*400,0))
      print(m,n,g.evaluate("[__t.rn.info.render.calls,__t.rn.info.render.triangles]"),flush=True)
    I.save(OUT+f'art/{OUTN}_{m}.png');b.close()
  print(ERR[:4])
