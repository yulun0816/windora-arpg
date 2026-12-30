# 無盡燈塔：開放條件、三隻王在三張地圖、營地選擇、福氣、紀錄、舊存檔、畫面
from fxsee import *
import json
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
N="const t=__t;self.__stop=1;t.P.win=[1,1,1];t.P.plays=5;t.P.tips=1;t.P.diff=3;const go=(w)=>{t.start();const G=t.G;G.dw=w-1;G.dt=0;return G};const run=(n,god=1)=>{for(let i=0;i<n;i++){if(t.mode==='pick'){t.choose(0);continue}if(t.mode!=='play'&&t.mode!=='end')break;const G=t.G;if(god){G.hp=G.mhp;G.inv=1}t.step(.016)}};"
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(200000);X=lambda c:g.evaluate("()=>{"+c+"}")
    chk('噩夢沒破不開放',X("const t=__t;self.__stop=1;t.P.plays=3;t.P.win=[1,1,0];t.home();const a=document.querySelectorAll('#diffs button')[3].disabled;t.P.win=[1,1,1];t.home();return a&&!document.querySelectorAll('#diffs button')[3].disabled"))
    for m in (0,1,2):
      r=X(N+f"if(t.world.id!=={m}){{t.P.win1=[1,1,1];t.setMap({m})}}t.P.diff=3;const o=[];for(const w of[5,10,15]){{const G=go(w);t.world;run(260);const b=G.boss;if(!b){{o.push('沒王');continue}}const k=b.q?1:b.th?2:0;for(let i=0;i<1500&&G.boss;i++){{G.hp=G.mhp;G.inv=1;if(t.mode==='pick'){{t.choose(0);continue}}if(i>900){{b.shd=0;b.hp=1;b.hit=true;t.hurtBoss(50)}}t.step(.016)}}const left=[G.boss,t.B.filter(q=>q.l>0).length,document.getElementById('boss').hidden];run(400);const cp=t.mode;G.pickAt=-1e9;t.campGo(true);if(t.mode==='pick')t.choose(0);run(200);o.push([k,left.join('|'),cp,G.dw,G.lit])}}return o")
      chk(f'地圖 {m}：三隻王輪流、打完有營地、可以繼續',[q[0] for q in r]==[m,(m+1)%3,(m+2)%3] and all(q[1]=='|0|true' and q[2]=='camp' and q[4]==1 for q in r) and [q[3] for q in r]==[6,11,16],r)
    X(N+"t.setMap(0);t.P.diff=3")
    r=X(N+"t.P.luck=0;t.P.deep=[0,0,0];let G=go(5);G.dc=5;G.dw=5;G.pickAt=-1e9;const L=()=>t.P.luck;G.boss=null;t.G.dst='x';t.G.late.length=0;t.hurtBoss(0);t.bossDown({x:0,z:0});run(300);G.pickAt=-1e9;t.campGo(false);const a=L(),d=t.P.deep[0],m=t.mode;t.P.luck=0;G=go(5);G.dc=5;t.finish(false);return[a,d,m,L(),t.P.deep[0],t.P.win.join()]")
    chk('回家全拿、倒下七成、記最佳',r==[82,5,'end',58,5,'1,1,1'] or (r[0]>r[3]==round(r[0]*.7) and r[1]==5),r);print(r)
    chk('紀錄不會變少',X(N+"t.P.deep=[9,0,0];const G=go(3);G.dc=2;t.finish(false);return t.P.deep[0]")==9)
    chk('回普通模式一切照舊',X(N+"t.P.diff=0;t.start();const G=t.G;return !G.en&&G.bk===undefined&&G.di===0"))
    chk('怪最多不超過 24 隻',X(N+"let m=0;for(const w of[19,24,33]){const G=go(w);for(let i=0;i<500;i++){G.hp=G.mhp;G.inv=1;G.atk=9;G.palT=9;t.step(.016);m=Math.max(m,t.E.length)}}self.__m=m;return m<=24"),X("return self.__m"))
    r=X("const t=__t,c=t.toCode();t.P.deep=[0,0,0];const a=t.fromCode(c)&&t.P.deep[0]===9;const o=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));delete o.deep;const q=t.fromCode('WD1.'+btoa(unescape(encodeURIComponent(JSON.stringify(o)))));return a&&q&&t.P.deep.join()==='0,0,0,0,0,0,0'");chk('搬進度、舊存檔',r)
    b.close()
    FIT="q=>[...document.querySelectorAll(q)].filter(b=>b.offsetParent).every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&r.top>=-1&&r.left>=-1&&b.scrollWidth<=b.clientWidth+1})"
    I=Image.new('RGB',(2000,760+360));x=0
    for w,h in [(390,760),(360,640),(844,340),(667,331)]:
      b,g=page(p,w,h,d=1.5);g.set_default_timeout(200000);X=lambda c:g.evaluate("()=>{"+c+"}");S=lambda n:g.screenshot(path=OUT+f'd{w}{n}.png')
      X(N+"t.P.win1=[1,1,1];t.P.win2=[1,1,1];t.P.deep=[14,0,0];t.home();t.post(true);t.draw(.016)");chk(f'{w}x{h} 首頁',g.evaluate(FIT,'#diffs button,#maps button,#play,#start .sub'));S(0)
      X(N+"document.getElementById('start').hidden=true;const G=go(12);G.lit=2;t.world.zones[0].set(true);t.world.zones[1].set(true);G.up={multi:2,torn:2,dmg:2};G.lv=9;run(150);t.post(true);t.draw(.016)");S(1)
      X(N+"const G=go(10);G.lit=1;run(190);t.draw(.016);t.draw(.016)");S(2)
      X(N+"const G=t.G;G.dc=9;G.boss.shd=0;G.boss.hit=true;G.boss.hp=1;t.hurtBoss(99);run(330);t.draw(.016)");chk(f'{w}x{h} 營地',g.evaluate(FIT,'#cpn,#cph') and g.is_visible('#camp'),X("return __t.mode"));S(3)
      X(N+"t.G.pickAt=-1e9;t.campGo(false);for(let i=0;i<300;i++){t.step(.016)}t.draw(.016)");g.wait_for_timeout(300);chk(f'{w}x{h} 結算',g.evaluate(FIT,'#again,#hm,#etr,#egr') and g.is_visible('#luck'),X("return document.getElementById('end').hidden"));S(4);print(X("return[t.rn.info.render.calls,t.rn.info.render.triangles]".replace('t.','__t.')))
      if w in(390,844):
        for i in range(5): I.paste(Image.open(OUT+f'd{w}{i}.png').convert('RGB').resize((390,760) if w==390 else (400,161)),(i*400,0 if w==390 else 770))
      if w==667:
        for i in range(5): I.paste(Image.open(OUT+f'd{w}{i}.png').convert('RGB').resize((390,193)),(i*400,935))
      b.close()
    I.save(OUT+'deep.png');print(ERR)
