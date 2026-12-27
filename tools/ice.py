# 冰雪村莊規則檢查：開放、冰面會滑、凍住連點掙脫、雪球撞盾、換地圖會記住
from t import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
with sync_playwright() as p:
    b,g=page(p,w=360,h=640,touch=True);g.set_default_timeout(60000);X=lambda c:g.evaluate(c);W="g=>0"
    X("()=>{self.__stop=1;__t.P.plays=2;__t.home()}");chk('沒打贏燈籠王時鎖著',X("document.querySelectorAll('#maps :disabled').length")==2)
    X("()=>{__t.P.win=[1,1,0];__t.P.diff=2;__t.home()}");g.tap('#maps button >> nth=1');g.wait_for_function("__t.world.id==1");chk('打贏後可以去，難度回到已開放的',X("__t.P.map==1&&__t.P.diff==0"));g.wait_for_timeout(700)
    g.screenshot(path=OUT+'i0.png');chk('按鈕沒有超出畫面',X("[...document.querySelectorAll('#start button')].every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight+1&&r.right<=innerWidth+1})"))
    slide="(z)=>{const t=__t;t.start();const G=t.G;t.G.lit=0;G.sp=99;G.x=0;G.z=z;G.vx=5;t.inp.x=0;const x=G.x;for(let i=0;i<40;i++){G.sp=99;t.step(.016)}return G.x-x}"
    a,c=g.evaluate(slide,0),g.evaluate(slide,12);chk('冰上會滑、路上馬上停',a>1.2 and c<.6,(a,c))
    fr="(tap)=>{const t=__t;t.start();const G=t.G;G.x=0;G.z=12;G.fz=1;G.inv=9;let n=0;while(G.fz>0&&n<200){if(tap&&n%6==5)t.torn();G.sp=99;t.step(.016);n++}return n}"
    a,c=g.evaluate(fr,0),g.evaluate(fr,1);chk('凍住約 1 秒，連點更快掙脫',55<a<70 and c<32,(a,c))
    chk('寒氣待 0.9 秒才凍住、離開不會',X("(()=>{const t=__t;t.start();const G=t.G;G.x=0;G.z=12;const m={visible:1};let r=[];for(const stay of [30,75]){G.chill=0;G.fz=0;G.sp=99;t.F.length=0;const o=t.S.children[0];t.F.push({x:0,z:12,r:2,t:9,m:new t.T.Object3D});for(let i=0;i<stay;i++){G.sp=99;G.inv=9;t.step(.016)}r.push(G.fz>0)}t.F.length=0;return !r[0]&&r[1]})()"))
    sh="(()=>{const t=__t;t.start();const G=t.G;G.lit=3;G.x=0;G.z=6;t.bossIn();for(let i=0;i<120;i++){G.hp=G.mhp;t.step(.016)}const b=G.boss;b.sn=2;b.shd=3;b.st='walk';b.t=9;b.x=0;b.z=0;t.E.length=0;const h=b.hp;for(let i=0;i<60;i++){G.x=0;G.z=4;G.hp=G.mhp;b.t=9;t.step(.016)}const blocked=b.hp==h&&b.shd==3;const e=t.spawn('snow',0,8);e.born=0;e.st=2;e.t=3;e.v=8;e.gr=1.4;e.ax=0;e.az=-1;e.hs=new Set;G.x=8;for(let i=0;i<60;i++){G.x=9;G.z=8;G.hp=G.mhp;G.atk=9;t.step(.016)}return [blocked,b.shd,b.dizzy>0,e.st]})()"
    r=X(sh);chk('冰盾擋攻擊、雪球撞破、王頭昏、雪球碎開',r[0] and r[1]==0 and r[2] and r[3]==3,r)
    X("()=>{const t=__t;t.finish(true);for(let i=0;i<300;i++)t.step(.016)}");chk('打贏收服冰燈后',X("document.getElementById('neu').textContent").startswith('冰燈后加入') and X("__t.P.win1[0]")==1);g.screenshot(path=OUT+'i1.png')
    g.reload();g.wait_for_function("!document.getElementById('play').disabled");chk('重開還在冰雪村莊、兩張地圖紀錄分開',X("__t.world.id==1&&__t.P.best1[0]>0&&__t.P.best[0]==0"));print(ERR);b.close()
