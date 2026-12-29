# 裝備頁版面：每種尺寸背包看得到幾件、按鈕有沒有被切掉；首頁沒開放的字是灰的
from fxsee import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
J="""()=>{const t=__t;self.__stop=1;t.P.plays=5;t.P.tips=1;t.P.luck=500;t.P.bag.length=0;t.P.eq={};for(let i=0;i<8;i++)for(const s of['hat','fan','cape','charm'])t.addItem({k:s+i,r:(i*3+1)%4,p:i%3});t.P.bag.forEach(i=>i.n=0);t.P.eq={};for(const k of['hat7','fan7','cape7','charm3'])t.P.eq[k.slice(0,-1)]=t.P.bag.find(i=>i.k===k).id;t.home()}"""
with sync_playwright() as p:
  I=Image.new('RGB',(2060,1010),(60,60,60));P={(390,760):(0,0,1),(360,640):(400,0,1),(320,568):(770,0,1),(844,390):(1100,0,1),(667,331):(1100,400,1),(1180,820):(1100,740,.33),(768,1024):(1500,740,.26)}
  for (w,h),(x,y,k) in P.items():
    b,g=page(p,w,h);g.set_default_timeout(200000);g.evaluate(J)
    c=g.evaluate("[...document.querySelectorAll('#diffs button:disabled,#maps button:disabled')].map(b=>getComputedStyle(b).color)")
    g.click('#grb');g.evaluate("()=>{for(let i=0;i<6;i++)__t.draw(.05)}");g.wait_for_timeout(250)
    r=g.evaluate("()=>{const B=document.getElementById('gbag').getBoundingClientRect(),v=e=>{const r=e.getBoundingClientRect();return Math.max(0,Math.min(r.bottom,B.bottom,innerHeight)-Math.max(r.top,B.top))/r.height};const L=[...document.querySelectorAll('.it')],bad=[...document.querySelectorAll('#gear button:not(.it)')].filter(b=>b.offsetParent).filter(b=>{const r=b.getBoundingClientRect(),m=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !b.contains(m)||r.right>innerWidth+1||r.bottom>innerHeight+1||b.scrollWidth>b.clientWidth+2}).map(b=>b.id||b.textContent);return{seen:+L.reduce((a,e)=>a+v(e),0).toFixed(1),n:L.length,bad}}")
    chk(f'{w}x{h} 看得到 {r["seen"]} 件 / {r["n"]}',r['seen']>=(5 if w<=320 else 6.5) and not r['bad'],r);chk('  沒開放的是灰字',len(set(c))==1 and 'rgb(255' not in c[0],c)
    g.screenshot(path=OUT+f'gp{w}.png');q=Image.open(OUT+f'gp{w}.png').convert('RGB');I.paste(q.resize((int(w*k),int(h*k))),(x,y));b.close()
  I.save(OUT+'gp.png');print(ERR)
