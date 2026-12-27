# 龍捲風冷卻：修行、銅鈴鐺、大龍捲怎麼疊，都不能一直放
from fxsee import *
with sync_playwright() as p:
  b,g=page(p);g.set_default_timeout(120000)
  for tr in (0,10):
    for bell in (0,16):
      print('修行',tr,'鈴鐺',bell,g.evaluate("([tr,bell])=>{self.__stop=1;const t=__t,o=[];for(let l=0;l<5;l++){t.P.tr.torn=tr;t.start();const G=t.G;G.g.sp.charm0=bell;G.up={torn:l,bolt:2};G.fus=l>1?'storm':'';G.sp=1e9;G.palT=1e9;G.inv=1e9;t.torn();const cd=G.tCd;let life=0;while(t.X.length&&life<20){t.step(.016);life+=.016}o.push((cd-life>.8?'✓':'✗')+l+'級 冷卻'+cd.toFixed(1)+' 持續'+life.toFixed(1))}return o.join('  ')}",[tr,bell]))
  print(ERR);b.close()
