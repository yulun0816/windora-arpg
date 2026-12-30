# 裝備圖鑑：記錄、黑影、收滿領獎只能一次、舊存檔補上、搬進度、直橫畫面
from see import *
from PIL import Image
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
FIT="[...document.querySelectorAll('#dex .gh *,#dxd,#dxl')].every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=0&&r.left>=0})"
with sync_playwright() as p:
  L=[]
  for w,h in [(390,760),(360,640),(844,340),(667,331)]:
    b,g=page(p,w,h,touch=True);g.set_default_timeout(25000);X=g.evaluate
    X("()=>{self.__stop=1;"+F+"t.P.plays=3;t.P.tips=1;t.P.win=[1,0,0];t.home();for(const[k,r]of[['hat0',1],['hat2',2],['fan0',0],['fan1',3],['fan2',1],['cape0',0],['cape3',1],['charm0',2],['charm1',0],['charm2',1],['charm3',0],['charm4',1],['charm5',3],['charm6',0],['charm7',0],['charm8',0],['charm9',0],['charma',0]])t.addItem({k,r,p:0});t.home();show(1)}")
    g.tap('#grb');chk('按鈕有數量','18/44' in g.inner_text('#dxb'));X("()=>{"+F+"show(1)}");g.screenshot(path=OUT+f'd_g{w}.png');g.tap('#dxb');g.wait_for_selector('.dg button');chk(f'{w}x{h} 沒超出',X(FIT));(g.tap('#dexTabs button:nth-child(2)'),g.tap('#dxl [data-k=fan1]'));chk('拿過的看得到能力','鐵骨扇' in g.inner_text('#dxd') and '60%' in g.inner_text('#dxd'),g.inner_text('#dxd'));g.screenshot(path=OUT+f'd{w}.png');L.append((w,h))
    (g.tap('#dexTabs button:nth-child(1)'),g.tap('#dxl [data-k=hat4]'));d=g.inner_text('#dxd');chk('沒拿過的只寫地點','雲上雷廟' in d and '雷公冠' not in g.inner_text('#dex'),d)
    if w==390:
      n=X("__t.P.luck");(g.tap('#dexTabs button:nth-child(4)'),g.tap('[data-c=charm]'));chk('收滿可以領',X("__t.P.luck")==n+150);chk('領完改追傳說','傳說 1 / 11' in g.inner_text('#dxl'));chk('只能領一次',not g.query_selector('[data-c]') and X("(async()=>{const m=await import('./save.js');return !m.claim('charm')&&!m.claim('hat')})()"))
      X("()=>{for(let i=0;i<11;i++)__t.P.dex['charm'+(i>9?'a':i)]=4}");(g.tap('#dexTabs button:nth-child(4)'),g.tap('#dxl [data-k=charm0]'));n=X('__t.P.luck');g.tap('[data-c=charm]');chk('傳說收滿領 500，只有一次',X('__t.P.luck')==n+500 and '傳說全收滿' in g.inner_text('#dxl') and not g.query_selector('[data-c]'));(g.tap('#dexTabs button:nth-child(1)'),g.tap('#dxl [data-k=hat6]'));chk('新裝備寫難度','噩夢難度會掉' in g.inner_text('#dxd'),g.inner_text('#dxd'));X("()=>{for(let i=0;i<11;i++)__t.P.dex['charm'+(i>9?'a':i)]=2}")
      g.tap('#dxx');chk('回到裝備頁',g.is_visible('#gear') and not g.is_visible('#dex'));X("()=>{const t=__t;t.P.bag.filter(i=>i.k=='charm4').forEach(i=>{t.P.eq={};t.P.bag.splice(t.P.bag.indexOf(i),1)});localStorage.setItem('windora_arpg_save',JSON.stringify(t.P))}");g.reload();g.wait_for_function("!document.getElementById('play').disabled");X("()=>{self.__stop=1}");chk('賣掉後圖鑑還在',X("__t.P.dex.charm4==2&&__t.P.set.charm==1"),X('JSON.stringify([__t.P.dex,__t.P.set])'))
      c=X("__t.toCode()");chk('搬進度帶得走',X("c=>{const t=__t;t.P.dex={};t.P.set={};return t.fromCode(c)&&t.P.dex.charm4==2&&t.P.set.charm==1}",c))
      X("()=>localStorage.setItem('windora_arpg_save',JSON.stringify({v:1,bag:[{id:1,k:'hat1',r:2,p:0}],eq:{},dex:{evil:9,hat0:99,fan0:'x'},set:{hat:1,zz:1}}))");g.reload();g.wait_for_function("!document.getElementById('play').disabled");X("()=>{self.__stop=1}");chk('舊存檔和壞資料',X("JSON.stringify([__t.P.dex,__t.P.set])")=='[{"hat0":4,"hat1":3},{}]',X("JSON.stringify([__t.P.dex,__t.P.set])"))
    if w in(390,844):
      X("()=>{"+F+"t.P.tips=1;t.home();t.start();t.G.x=0;t.G.z=4;t.G.fight=0;t.G.lit=2;t.lampOn();t.G.late=[];t.bossIn();run(60);t.G.boss.hp=1;for(let i=0;i<400&&t.mode!='end';i++)run(1);run(300);show(10,.1)}");chk('結算第一次拿到有「新！」',X("document.querySelectorAll('#lootl u').length===[...__t.G.loot.slice(-6)].filter(i=>__t.G.fst?.has(i.id)).length"));g.screenshot(path=OUT+f'd_e{w}.png');print('新的',X("document.querySelectorAll('#lootl u').length"),'/',X("__t.G.loot.length"))
    b.close()
  print(ERR)
I=Image.new('RGB',(2060,1110),(0,0,0));x=0
for f in ('d_g390','d390','d_e390','d360'): im=Image.open(OUT+f+'.png').convert('RGB');I.paste(im,(x,0));x+=im.width+10
I.paste(Image.open(OUT+'d844.png').convert('RGB'),(0,770));I.paste(Image.open(OUT+'d_e844.png').convert('RGB'),(854,770));I.save(OUT+'dex.png')
