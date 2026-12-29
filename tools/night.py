# 夜市：開放條件、打壞東西、鞭炮桶、彈珠反彈、蒸籠、舞獅燈每一招、護體、夥伴、截圖
from fxsee import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
N="const t=__t;self.__stop=1;t.P.win=[1,1,1];t.P.win1=[1,1,1];t.P.win2=[1,1,1];t.P.plays=5;t.P.tips=1;const go=(d=0)=>{if(t.world.id!==3){t.home();t.setMap(3)}t.P.diff=d;t.start();const G=t.G;G.sp=1e9;return G};const run=(n,god=1)=>{for(let i=0;i<n;i++){if(t.mode==='pick'){t.choose(0);continue}if(god){t.G.hp=t.G.mhp;t.G.inv=1}t.step(.016)}};const boss=()=>{const G=t.G;G.lit=3;t.bossIn();run(110);return G.boss};"
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(300000);X=lambda c:g.evaluate("()=>{"+c+"}")
    chk('沒打贏雷公燈不開放',X("const t=__t;self.__stop=1;t.P.plays=3;t.P.win=[1,1,1];t.P.win1=[1,1,1];t.P.win2=[0,0,0];t.home();const a=document.querySelectorAll('#maps button')[3].disabled;t.P.win2=[1,0,0];t.home();return a&&!document.querySelectorAll('#maps button')[3].disabled"))
    r=X(N+"const G=go();const o=t.BK.find(o=>o.kk==='cart'),n=t.solids.length;t.hitProp(o);const a=o.dead;t.hitProp(o,9);return[t.BK.length,a,o.dead,n-t.solids.length]");chk('攤車要打幾下，壞了就不擋路',r[1:]==[0,1,1],r);print('可以打壞',r[0])
    chk('再玩一次全部補回來',X(N+"const G=go();return t.BK.every(o=>!o.dead)&&new Set(t.solids).size===t.solids.length"))
    r=X(N+"const G=go();const o=t.BK.find(o=>o.kk==='boomB');G.x=o.x+8;G.z=o.z;const e=t.spawn('cloud',o.x+1.5,o.z);e.born=0;e.sp=0;e.frz=9;const h=e.hp;t.hitProp(o);run(60);const a=o.dead,k=t.E.includes(e);run(1000);return[a,k,e.hp<h,o.dead]");chk('鞭炮桶會炸到怪，之後補回來',r[0]==1 and r[2] and r[3]==0,r)
    r=X(N+"const G=go();const o=t.BK.find(o=>o.kk==='cart');G.x=o.x;G.z=o.z+2.4;G.atk=0;for(let i=0;i<200&&!o.dead;i++)t.step(.016);return o.dead");chk('沒有怪時會自動打旁邊的攤子',r==1,r)
    r=X(N+"const G=go();const o=t.BK.find(o=>o.kk==='crate');G.x=o.x;G.z=o.z+3;G.atk=9;t.dash(0,-1);run(14);return o.dead");chk('衝刺撞壞木箱',r==1,r)
    r=X(N+"const G=go();G.atk=1e9;G.palT=1e9;G.x=0;G.z=0;const e=t.spawn('marble',19,0);e.born=0;e.st=2;e.t=9;e.v=10;e.bn=0;e.ax=1;e.az=.3;let b=0,m=0;for(let i=0;i<500;i++){G.hp=G.mhp;G.inv=1;t.step(.016);m=Math.max(m,Math.hypot(e.x,e.z));if(e.st===3&&!b)b=e.bn}return[b,m]");chk('彈珠撞牆反彈、三次後頭昏、不會出界',r[0]>=1 and r[1]<=21,r)
    for k in ['charge','toss','sway','slam','crack','rain','wave']:
      r=X(N+f"const G=go(2);G.atk=1e9;G.palT=1e9;G.x=0;G.z=6;const b=boss();b.n=9;b.st='{k}';b.last='{k}';b.ph=0;b.t=.3;b.aim=0;b.sh=0;if('{k}'==='slam'){{b.sx=b.x;b.sz=b.z;b.tx=0;b.tz=6;b.T=.3}}let m=0,q=0;for(let i=0;i<900&&b.st==='{k}';i++){{G.hp=G.mhp;G.inv=1;t.step(.016);m=Math.max(m,Math.hypot(b.x,b.z));q=Math.max(q,t.B.length)}}return[b.st,+m.toFixed(1),q]");chk(f'舞獅燈 {k}',r[0]!=k and r[1]<=20,r);print(k,r)
    r=X(N+"const G=go();G.atk=1e9;G.palT=1e9;const b=boss();b.st='walk';b.t=99;b.dizzy=0;b.hp=b.mhp*.6;t.step(.016);const s=b.shd,h=b.hp;t.hurtBoss(50);const a=b.hp===h;const o=t.BK.find(o=>o.kk==='boomB');b.x=o.x+2;b.z=o.z;G.x=-o.x;G.z=o.z;b.t=99;if(o.dead)run(50);b.x=o.x+2;b.z=o.z;t.hitProp(o);run(45);return[s,a,b.shd,b.dizzy>0]");chk('護體擋傷害，鞭炮桶炸得破',r[0]==3 and r[1] and r[2]==0 and r[3],r)
    r=X(N+"t.P.win3=[1,0,0];t.P.buddy='lion';const G=go();G.atk=1e9;G.palT=.01;const L=[1.5,3,4.5].map(d=>{const e=t.spawn('cloud',G.x-1.2,G.z-d);e.born=0;e.sp=0;e.st=0;e.t=99;return e}),h=L.map(e=>e.hp);run(70);t.P.buddy='rabbit';return L.filter((e,i)=>e.hp<h[i]).length");chk('小舞獅撞到一整排',r>=2,r)
    r=X(N+"t.P.win3=[0,0,0];const G=go();const b=boss();G.boss.shd=0;t.hurtBoss(1e9);const m=t.mode,k=G.loot.map(i=>i.k);return[m,G.win,t.P.win3[0]>0,k]");chk('打贏有紀錄、有掉寶',r[0]=='end' and r[1] and r[2] and all(r[3]),r);print(r)
    r=X(N+"t.P.diff=3;const o=[];for(const m of[0,1,2,3]){t.home();if(t.world.id!==m)t.setMap(m);t.P.diff=3;t.start();const G=t.G;G.dw=19;G.dst='rest';G.dt=0;let k=[];for(const w of[5,10,15,20]){G.dw=w-1;G.dst='rest';G.dt=0;G.late.length=0;run(200);const b=G.boss;k.push(b?b.bk:-1);if(b){G.boss.shd=0;b.hit=true;run(400);if(G.boss){G.boss.shd=0;G.boss.hit=true;t.hurtBoss(1e9)}run(300)}if(t.mode==='camp'){G.pickAt=-1e9;t.campGo(true)}if(t.mode==='pick')t.choose(0)}o.push(k.join(''))}return o");chk('夜市開放後，無盡四隻王輪流',r==['0123','1230','2301','3012'],r)
    r=X(N+"t.P.win2=[0,0,0];t.home();t.setMap(0);t.P.diff=3;t.start();const G=t.G;G.dw=19;G.dst='rest';G.dt=0;run(200);t.P.win2=[1,1,1];return G.boss&&G.boss.bk");chk('夜市還沒開放，無盡不會出現舞獅燈',r==0,r)
    r=X(N+"t.P.nick='小風';t.P.deep=[5,5,5,9];t.openRank(3);t.rkTop=[[],[],[]];t.rankUI();const a=document.getElementById('rkUp').disabled,b=document.getElementById('rkList').textContent;t.rkTop=[[],[],[],[]];t.rankUI();const c=document.getElementById('rkUp').disabled;document.getElementById('rank').hidden=true;return[a,b,c]");chk('廣場程式沒更新時，夜市成績不會傳錯地方',r[0] and '準備中' in r[1] and not r[2],r)
    c=X("const t=__t,c=t.toCode();const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));for(const k of['win3','best3','top3'])delete o[k];o.deep=[5,6,7];o.dsec=[1,2,3];o.sent=[0,0,0];o.bx={rabbit:1,king:2,ice:3,thunder:4};o.map=2;const q=t.fromCode('WD1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))));return[q,t.P.deep.join(),t.P.win3.join(),t.P.bx.lion,t.P.map]");chk('0.21 的舊存檔照常',c==[True,'5,6,7,0','0,0,0,0,0',0,2],c)
    b.close()
    for w,h in [(390,760),(844,390)]:
      b,g=page(p,w,h,d=1.5);g.set_default_timeout(300000);X=lambda c:g.evaluate("()=>{"+c+"}");g.add_style_tag(content='*{transition:none!important}')
      SH=["const G=go();run(30);G.x=0;G.z=6","const G=t.G;G.x=-7;G.z=3;run(8);for(const[k,x,z]of[['marble',-4,0],['steam',-9,-1],['marble',-10,4],['steam',-4.5,5.5]]){const e=t.spawn(k,x,z);e.born=0;e.t=.05}run(38)","const G=go();G.lit=2;t.world.zones[0].set(true);t.world.zones[1].set(true);t.light(2,1);G.x=8;G.z=0;run(5);t.hitProp(t.BK.find(o=>o.kk==='boomB'&&o.x>8));t.hitProp(t.BK.find(o=>o.k==='cart1'),9);run(44)",
        "const G=go(2);G.x=0;G.z=4;for(const z of t.world.zones)z.set(true);t.light(3,1);const b=boss();b.st='toss';b.ph=0;b.t=.1;b.rage=1;b.hp=b.mhp*.4;b.sn=2;run(110)","const G=t.G,b=G.boss;b.st='charge';b.ph=0;b.aim=0;b.t=.02;b.dizzy=0;run(30)","const G=t.G;t.cineGo(G.boss);t.cine.t=t.cine.T*.45","t.cine.t=0;t.B.forEach(q=>q.l=0);t.G.boss.shd=0;t.finish(true);t.step(.016);t.draw(.016);t.G.endT=1.5;t.light(4,1)"]
      cw,ch=(280,546) if w==390 else (700,323);I=Image.new('RGB',(cw*(7 if w==390 else 2),ch*(1 if w==390 else 4)))
      for i,s in enumerate(SH):
        X(N+"document.getElementById('msg').hidden=true;"+s+";t.post(false);for(let k=0;k<12;k++)t.draw(.05);t.post(true);t.draw(.001)");f=OUT+f'nm{w}_{i}.png';g.screenshot(path=f);print(X("return[__t.rn.info.render.calls,__t.rn.info.render.triangles]"));q=Image.open(f).convert('RGB').resize((cw,ch));I.paste(q,(i*cw,0) if w==390 else (i%2*cw,i//2*ch))
      I.save(OUT+f'nm{w}.png');b.close()
    FIT="q=>[...document.querySelectorAll(q)].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=-1&&r.left>=-1&&b.scrollWidth<=b.clientWidth+1})"
    I=Image.new('RGB',(2000,1200));x=0
    for w,h in [(390,760),(360,640),(320,568),(844,390),(667,331)]:
      b,g=page(p,w,h);g.set_default_timeout(300000)
      for j,(win3,s) in enumerate([(0,''),(1,"document.getElementById('bdb').click()"),(1,"t.openRank(3);t.rkTop=[[],[],[],[{n:'小風',w:12,t:300,me:1}]];t.rankUI()")]):
        g.evaluate("([a,s])=>{const t=__t;self.__stop=1;t.P.win=[1,1,1];t.P.win1=[1,1,1];t.P.win2=[1,1,1];t.P.win3=[a,0,0];t.P.plays=5;t.P.tips=1;document.querySelectorAll('#bud,#rank').forEach(e=>e.hidden=true);t.home();if(t.world.id!==3)t.setMap(3);new Function('t',s)(t);t.post(false);t.draw(.016)}",[win3,s])
        chk(f'{w}x{h} 畫面 {j}',g.evaluate(FIT,['#maps button,#diffs button,#play,#dyb','#bdx','#rkMaps button,#rkUp,#rkx'][j]));f=OUT+f'nh{w}{j}.png';g.screenshot(path=f);q=Image.open(f).convert('RGB');q.thumbnail((400,590));I.paste(q,(x*0+[390,360,320,844,667].index(w)*400,0 if j==0 else 0)) if j==0 else I.paste(q.resize((q.width*2//3,q.height*2//3)),([390,360,320,844,667].index(w)*400+(j-1)*200 if w<500 else [390,360,320,844,667].index(w)*400,600 if w<500 else 600+(j-1)*200))
      b.close()
    I.save(OUT+'nh.png')
    print(ERR)
