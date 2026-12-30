# 升階、煉獄分層、掉落率
from fxsee import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '',flush=True)
SET="const t=__t,P=t.P;self.__stop=1;P.plays=5;P.tips=1;P.luck=500;P.stone=40;P.wash=null;P.bag.length=0;P.eq={};const A=(k,r,a=[],o={})=>t.addItem({k,r,p:0,a,...o}).i;A('hat7',3,[['hp',0],['atk',2],['df',1]],{p:3,j:1});A('fan7',2,[['cr',3],['as',0]]);A('cape7',1,[['ds',1]]);A('charm3',0);A('hat7',3,[['tn',0],['he',1],['mv',0]]);A('hat7',3,[['bs',3],['cd',1],['lk',0]],{p:2});A('hat7',2,[['bs',0],['cd',1]]);A('hat0',0);A('hat0',0,[],{j:2});P.bag.forEach(i=>i.n=0);"
FIT="s=>[...document.querySelectorAll(s+' button:not(.it):not(#asl button)')].filter(b=>b.offsetParent).filter(b=>{const r=b.getBoundingClientRect(),m=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !b.contains(m)||r.right>innerWidth+1||r.bottom>innerHeight+1||b.scrollWidth>b.clientWidth+2}).map(b=>b.id||b.textContent)"
if __name__=='__main__':
 with sync_playwright() as p:
  b,g=page(p,390,760,d=1.5);g.set_default_timeout(200000);X=lambda c:g.evaluate("()=>{"+c+"}")
  r=g.evaluate("""async()=>{const G=await import('./gear.js');const bad=[];for(const k in G.GEAR)for(let r=0;r<4;r++){const L=[0,1,2,3,4].map(j=>G.specV({k,r,j})),d=G.GEAR[k][2][3]<G.GEAR[k][2][0];for(let j=1;j<5;j++)if(d?L[j]>=L[j-1]:L[j]<=L[j-1])bad.push(k+r+L)}
   const e=[];for(const v of[7,5.6,4.8,8]){let n=0;for(let i=1;i<=5600;i++)n+=G.every(i,v);e.push(n-Math.round(5600/v))}let same=0;for(let i=1;i<500;i++)same+=G.every(i,7)!==(i%7===0);
   const c=[0,0,0,0];for(let i=0;i<60000;i++)c[G.roll(0,1.6+.8,2,true,{},4).r]++;const n=[0,0,0,0];for(let i=0;i<60000;i++)n[G.roll(0,.3,1,false,{},0).r]++;return{bad,e,same,king:c[3]/600,el:n[3]/600}}""")
  chk('32 種 × 4 稀有度，每一階都有變強',not r['bad'],r['bad'][:4]);chk('「每 n 次」有小數也照平均',all(abs(x)<=1 for x in r['e']) and r['same']==0,r);chk('傳說掉落：煉獄王約 16%、普通菁英約 2%',abs(r['king']-16)<1.5 and abs(r['el']-2)<1,r)
  X(SET+"t.home()");B="()=>{const P=__t.P;return P.bag.filter(i=>i.k==='hat7').map(i=>[i.r,i.p,i.j,i.a.length])}"
  g.click('#grb');g.click('.it[data-id="'+str(X("return __t.P.bag[0].id"))+'"]');chk('可升 2 件（稀有的不算）','可升 2' in g.inner_text('#gas'),g.inner_text('#gas'))
  g.click('#gas');t=g.inner_text('#asr');chk('看得到升階前後','2.1 秒' in t and '2.2 秒' in t,t);chk('先挑最沒養過的',X("return +document.querySelector('#asl .on').dataset.m===__t.P.bag[4].id"))
  g.click('#asg');chk('升到 3 階，強化和能力都還在',g.evaluate(B)==[[3,3,2,3],[3,2,0,3],[2,0,0,2]],g.evaluate(B))
  g.click('#asg');chk('養過的材料要按兩次',len(g.evaluate(B))==3);g.click('#asg');chk('再按一次才升',g.evaluate(B)==[[3,3,3,3],[2,0,0,2]],g.evaluate(B));chk('沒材料就不能升',g.is_disabled('#asg') and '再撿到一件' in g.inner_text('#asr'));chk('戰鬥數值跟著變',abs(X("return __t.G.g.sp.hat7")-2.3)<.01,X("return __t.G.g.sp.hat7"));g.click('#asx')
  chk('一鍵換福氣不會換掉升過階的',X("return document.getElementById('gbk').textContent").endswith('（1）'),X("return document.getElementById('gbk').textContent"))
  r=X("const t=__t,P=t.P;P.win=[1,1,1,0,2];P.win1=[1,1,1,0,1];P.win2=[1,1,1,0,0];P.hl=[3,0,9,0];P.hs=[9,2,5,1];const c=t.toCode();t.fromCode(c);const a=[P.hl.join(),P.hs.join(),P.bag[0].j];const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));delete o.hl;delete o.hs;o.bag.forEach(i=>delete i.j);o.bag[1].j=77;t.fromCode('WD1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))));return[...a,P.hl.join(),P.hs.join(),P.bag[0].j,P.bag[1].j]")
  chk('存檔、舊存檔',r==['3,1,0,0,0,0,0','4,2,1,1,1,1,1',3,'1,1,0,0,0,0,0','1,1,1,1,1,1,1',0,4],r)
  X("const t=__t,P=t.P;for(const k of['win','win1','win2','win3'])P[k]=[1,1,1,0,1];P.hl=[1,1,1,1];P.hs=[1,1,1,1];P.map=0;P.diff=4;t.home()");g.click('[data-h="1"]');chk('首頁選到第 2 層，第 3 層還沒開',X("return __t.P.hs[0]")==2 and g.is_disabled('[data-h="1"]'))
  r=X("const t=__t,P=t.P;P.best[4]=50;const o=[];const go=()=>{t.start();const G=t.G;G.sp=1e9;G.lit=3;t.bossIn();for(let i=0;i<110;i++){G.hp=G.mhp;G.inv=1;t.step(.016)}const h=G.boss.mhp;G.boss.shd=0;G.t=99;t.hurtBoss(1e9);return[Math.round(h),document.getElementById('neu').textContent,P.hl[0],P.best[4],G.stn,document.getElementById('trip').textContent]};P.hs[0]=1;o.push(go());P.hs[0]=2;o.push(go());P.hs[0]=1;o.push(go());return o")
  chk('第 2 層王血多 18%',abs(r[1][0]/r[0][0]-1.18)<.03,r);chk('破第 2 層開放第 3 層、名字有寫層數','開放第 3 層' in r[1][1] and r[1][2]==2 and '第 2 層' in r[1][5],r);chk('最快紀錄只記最高層',r[0][3]==50 and r[1][3]>50 and r[2][3]==r[1][3],r);print(ERR);b.close()
  I=Image.new('RGB',(2060,770),(60,60,60));J=I.copy();H=I.copy();PO={(390,760):(0,0),(360,640):(400,0),(320,568):(770,0),(844,390):(1100,0),(667,331):(1100,400)}
  for (w,h),q in PO.items():
    b,g=page(p,w,h);g.set_default_timeout(200000);g.evaluate("()=>{"+SET+"for(const k of['win','win1','win2','win3'])P[k]=[1,1,1,0,1];P.hl=[3,1,1,1];P.hs=[4,1,1,1];P.diff=4;t.home();t.draw(.05)}")
    def sh(im,n): g.screenshot(path=OUT+n);im.paste(Image.open(OUT+n).convert('RGB'),q)
    f0=g.evaluate(FIT,'#start');sh(H,f'ah{w}.png');g.click('#grb');g.evaluate("()=>{for(let i=0;i<6;i++)__t.draw(.05)}");g.wait_for_timeout(250);f=g.evaluate(FIT,'#gear');n=g.evaluate("()=>document.getElementById('gbag').getBoundingClientRect().height|0");sh(I,f'ag{w}.png')
    g.click('.it');g.click('#gas');f2=g.evaluate(FIT,'#asc');sh(J,f'aa{w}.png');chk(f'{w}x{h}（背包高 {n}）',not f0 and not f and not f2,(f0,f,f2));b.close()
  I.save(OUT+'ag.png');J.save(OUT+'aa.png');H.save(OUT+'ah.png');print(ERR)
