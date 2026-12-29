# 洗能力：條數、機率、上限、舊存檔、洗的流程、版面
from fxsee import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '',flush=True)
SET="const t=__t,P=t.P;self.__stop=1;P.plays=5;P.tips=1;P.luck=500;P.stone=40;P.wash=null;P.bag.length=0;P.eq={};const A=(k,r,a,p=0)=>t.addItem({k,r,p,a}).i;A('hat7',3,[['hp',0],['atk',2],['df',1]],3);A('fan7',2,[['cr',3],['as',0]]);A('cape7',1,[['ds',1]]);A('charm3',0,[]);A('hat0',2,[['tn',2],['he',2]]);A('hat1',0,[]);A('fan0',0,[]);A('hat3',3,[['bs',3],['cd',3],['lk',3]]);P.bag.forEach(i=>i.n=0);t.home();"
with sync_playwright() as p:
  b,g=page(p,390,760,d=1.5);g.set_default_timeout(200000);X=lambda c:g.evaluate("()=>{"+c+"}")
  r=g.evaluate("""async()=>{const G=await import('./gear.js');const c=[0,0,0,0],n=[new Set,new Set,new Set,new Set];let dup=0,same=0;for(let i=0;i<40000;i++){const q=G.rollAf(['hp','atk'],['cr',0]);c[q[1]]++;if(q[0]=='hp'||q[0]=='atk')dup++;if(q[0]=='cr'&&q[1]==0)same++}
   for(let i=0;i<4000;i++){const o=G.roll(3,1,0,true,{},4);n[o.r].add(o.a.length);if(new Set(o.a.map(q=>q[0])).size!=o.a.length)dup++}
   const all=Object.keys(G.AF).map(k=>{const L=['hat0','fan1','cape0','charm1'].map(s=>({k:s,r:0,p:0,a:[]})),x=G.total(L),y=G.total(L.map(i=>({...i,a:[[k,3]]}))),w=G.AF[k][5];return Math.round((w in G.SLOT?y[w]-x[w]:(y.sp[w]||0)-(x.sp[w]||0))*10)/10==G.AF[k][2][3]*4});
   return{c:c.map(v=>v/400),n:n.map(s=>[...s]),dup,same,all}}""")
  chk('機率 53/30/12/5',all(abs(a-b)<1 for a,b in zip(r['c'],[53,30,12,5])),r['c']);chk('條數 0/1/2/3',r['n']==[[0],[1],[2],[3]],r['n']);chk('同件不重複、不會洗出一模一樣的',r['dup']==0 and r['same']==0,r);chk('12 種都有作用、四件傳說全部算進去',len(r['all'])==12 and all(r['all']),r['all'])
  r=X("const t=__t,P=t.P;P.bag.length=0;P.eq={};const o={v:1,luck:5,win:[1,0,0],tr:{},gid:9,bag:[{id:3,k:'hat7',r:3,p:2},{id:4,k:'fan1',r:1,p:0},{id:5,k:'cape1',r:0,p:0}],eq:{hat:3}};const c='WD1.'+btoa(JSON.stringify(o));t.fromCode(c);const a=JSON.stringify(P.bag.map(i=>i.a));t.fromCode(c);const b=JSON.stringify(P.bag.map(i=>i.a));const s=t.toCode();t.fromCode(s);const d=JSON.stringify(P.bag.map(i=>i.a));o.bag[0].a=[['zz',3],['hp',99],['hp',1],'x',['constructor',1]];o.wash={id:3,l:7,k:'hp',t:1};o.stone=-4;t.fromCode('WD1.'+btoa(JSON.stringify(o)));return{n:JSON.parse(a).map(x=>x.length),same:a==b&&b==d,bad:P.bag[0].a,w:P.wash,s:P.stone}")
  chk('舊存檔自動補上能力，重搬不會重抽',r['n']==[3,1,0] and r['same'],r);chk('壞資料不當機',len(r['bad'])==3 and r['bad'][0]==['hp',3] and r['w'] is None and r['s']==0,r)
  X(SET);g.click('#grb');B="()=>{const P=__t.P;return{s:P.stone,w:P.wash,a:P.bag[0].a,n:P.bag.length,l:P.luck}}"
  g.click('.it[data-id="'+str(g.evaluate("()=>__t.P.bag[0].id"))+'"]');chk('裝備頁看得到三條',g.locator('.afx span').count()==3)
  g.click('#gws');g.click('#wsl [data-l="1"]');a=g.evaluate(B);g.click('#wsg');c=g.evaluate(B);chk('洗一次扣 4 顆、還沒換',c['s']==a['s']-4 and c['a']==a['a'] and c['w']['l']==1,c)
  g.evaluate("()=>document.getElementById('wst').click()");chk('半秒內連點不會選掉',g.evaluate(B)['w'] is not None)
  g.evaluate("()=>{const P=__t.P;P.wash.k='mv';P.wash.t=0;localStorage.setItem('windora_arpg_save',JSON.stringify(P))}");s=g.evaluate("()=>{const c=__t.toCode();__t.fromCode(c);return __t.P.wash}");chk('關掉再開，洗出來的還在',s and s['k']=='mv',s)
  g.wait_for_timeout(700);g.click('#wst');chk('新的比較低級要按兩次',g.evaluate(B)['w'] is not None);g.click('#wst');c=g.evaluate(B);chk('換成新的，其他條沒變',c['a']==[a['a'][0],['mv',0],a['a'][2]] and c['w'] is None,c)
  g.click('#wsg');g.wait_for_timeout(700);g.click('#wsk');d=g.evaluate(B);chk('留原本的',d['a']==c['a'] and d['s']==c['s']-4,d)
  g.evaluate("()=>{__t.P.stone=3}");g.click('#wsl [data-l="0"]');chk('石頭不夠不能洗、會說去哪拿',g.is_disabled('#wsg') and '打贏王' in g.inner_text('#wsr'));g.click('#wsx')
  g.click('.it[data-id="'+str(g.evaluate("()=>__t.P.bag[4].id"))+'"]');g.click('#gse');chk('拆稀有要按兩次',g.evaluate(B)['n']==8);g.click('#gse');c=g.evaluate(B);chk('拆稀有拿 1 顆',c['s']==4 and c['n']==7,c)
  n=g.evaluate(B)['n'];g.click('.sth [data-g=fan7]');X("__t.P.bag.push({k:'charm7',r:0,p:0,a:[],id:++__t.P.gid,n:0})");g.click('[data-s=hat]');g.click('.sth [data-g=charm7]');chk('點套裝小圖示不會把裝備賣掉',g.evaluate(B)['n']==n+1)
  r=X("const t=__t,o=[];t.P.stone=0;t.home();document.getElementById('gear').hidden=true;for(const w of[0,1]){t.start();if(w){t.G.lit=3;t.bossIn()}t.finish(!!w);o.push(t.G.stn)}return[...o,document.getElementById('lootCount').textContent]");chk('輸了 0 顆、打贏王有洗鍊石、結算看得到',r[0]==0 and r[1]>=1 and '洗鍊石' in r[2],r);print(ERR);b.close()
  I=Image.new('RGB',(2060,1010),(60,60,60));PO={(390,760):(0,0),(360,640):(400,0),(320,568):(770,0),(844,390):(1100,0),(667,331):(1100,400)}
  for (w,h),(x,y) in PO.items():
    b,g=page(p,w,h);g.set_default_timeout(200000);g.evaluate("()=>{"+SET+"}");g.click('#grb');g.evaluate("()=>{for(let i=0;i<6;i++)__t.draw(.05)}");g.wait_for_timeout(250)
    FIT="s=>[...document.querySelectorAll(s+' button:not(.it)')].filter(b=>b.offsetParent).filter(b=>{const r=b.getBoundingClientRect(),m=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !b.contains(m)||r.right>innerWidth+1||r.bottom>innerHeight+1||b.scrollWidth>b.clientWidth+2||b.scrollHeight>b.clientHeight+3}).map(b=>b.id||b.textContent)"
    f=g.evaluate(FIT,'#gear');n=g.evaluate("()=>{const B=document.getElementById('gbag').getBoundingClientRect();return Math.round(Math.min(B.height,innerHeight-B.top))}");g.screenshot(path=OUT+f'wg{w}.png');I.paste(Image.open(OUT+f'wg{w}.png').convert('RGB'),(x,y))
    g.click('.it');g.click('#gws');f2=g.evaluate(FIT,'#wash');g.click('#wsg');g.evaluate("()=>{__t.P.wash.k='mv';__t.P.wash.t=3}");g.wait_for_timeout(600);g.evaluate("()=>document.querySelector('#wsl button').click()");f3=g.evaluate(FIT,'#wash');g.screenshot(path=OUT+f'ww{w}.png')
    chk(f'{w}x{h} 沒有被切掉（背包高 {n}）',not f and not f2 and not f3,(f,f2,f3));b.close()
  I.save(OUT+'wg.png');J=Image.new('RGB',(2060,770),(60,60,60))
  for (w,h),(x,y) in PO.items(): J.paste(Image.open(OUT+f'ww{w}.png').convert('RGB'),(x,y))
  J.save(OUT+'ww.png');print(ERR)
