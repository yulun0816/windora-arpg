# 夥伴 10 級和陪伴加成：門檻、每隻的加成真的有作用、沒出戰的不算、舊進度直接算進去、畫面
from t import *
from PIL import Image
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
with sync_playwright() as p:
    b,g=page(p);X=g.evaluate;X("self.__stop=1")
    chk('各級門檻',X("[0,3,4,39,40,69,70,299,300,999].map(n=>__t.blv('rabbit',n))")==[1,1,2,4,5,5,6,9,10,10])
    chk('5 級以前沒有加成、10 級滿',X("['rabbit','king','ice','thunder','lion','dragon','cedar','fort'].map(k=>[__t.perkV(k,5),__t.perkV(k,10)])")==[[0,5],[0,6],[0,5],[0,4],[0,6],[0,15],[0,12],[0,5]])
    # 每隻各量一次：沒滿級（40）和滿級（300），再換別隻出戰確認不算
    M="""(k,f)=>{const t=__t,P=t.P,r=[];for(const [bd,x] of [[k,40],[k,300],[k=='rabbit'?'king':'rabbit',300]]){for(const q in P.bx)P.bx[q]=q==k?x:0;P.buddy=bd;t.start();t.G.inv=0;r.push(f(t,t.G))}return r}"""
    F={'cedar':"(t,G)=>G.mhp",'lion':"(t,G)=>G.dMax",'fort':"(t,G)=>t.tornCd(0)",
     'dragon':"(t,G)=>{G.hp=10;t.heal(10);return G.hp-10}",'ice':"(t,G)=>{const h=G.hp;t.harm(10);return h-G.hp}",
     'thunder':"(t,G)=>{const R=Math.random;let n=0;for(let i=0;i<1000;i++){Math.random=()=>i/1000;n+=t.crit()?1:0}Math.random=R;return n/1000}",
     'king':"(t,G)=>{G.x=0;G.z=6;G.lit=3;t.bossIn();for(let i=0;i<200;i++){G.hp=G.mhp;t.step(.016)}const b=G.boss;b.shd=0;b.dizzy=0;b.hit=1;const R=Math.random;Math.random=()=>.99;const h=b.hp;t.hurtBoss(10);Math.random=R;return h-b.hp}",
     'rabbit':"(t,G)=>{G.x=0;G.z=6;t.inp.x=1;t.inp.z=0;for(let i=0;i<40;i++){G.fight=-1;t.step(.016)}const v=Math.hypot(G.vx,G.vz);t.inp.x=0;return v}"}
    want={'cedar':('+',12),'lion':('*',.94),'fort':('*',.95),'dragon':('*',1.15),'ice':('*',.95),'thunder':('+',.04),'king':('*',1.06),'rabbit':('*',1.05)}
    for k,f in F.items():
        a,c,o=X(f"()=>({M})('{k}',{f})");w=a+want[k][1] if want[k][0]=='+' else a*want[k][1]
        chk(f'{k} 滿級有作用、沒出戰不算',abs(c-w)<abs(w)*.006+.002 and abs(o-a)<abs(a)*.006+.002,[a,c,o,w])
    chk('5 級以後招式傷害不再加',X("['rabbit','fort'].map(k=>[5,10].map(l=>__t.palUp(k,l)))")==[[50,50],[48,48]])
    chk('結算文字',X("[__t.palGain('lion',5,6,7),__t.palGain('lion',1,2,7),__t.palGain('lion',10,10,7),__t.palGain('lion',6,6,7)]")==['升到 <b>6 級</b>！衝刺冷卻 －1.2%','升到 <b>2 級</b>！招式傷害 ＋11%','已滿級','熟練度 ＋7'],X("[5,1].map(l=>__t.palGain('lion',l,l+1,7))"))
    b.close();ims=[]
    for w,h in [(390,760),(360,640),(780,360),(320,568)]:
        b,g=page(p,w,h);X=g.evaluate
        X("const t=__t,P=t.P;P.win=P.win1=P.win2=P.win3=P.win4=[1,0,0,0,0];P.bx.rabbit=130;P.bx.king=18;P.bx.ice=300;P.bx.thunder=999;P.bx.lion=70;P.buddy='rabbit';t.home()")
        X("document.getElementById('bdb').click()");g.wait_for_timeout(7000);g.screenshot(path=OUT+f'pk{w}a.png');ims.append(Image.open(OUT+f'pk{w}a.png'))
        X("document.querySelector('#bdl [data-photo=rabbit]').click()");g.wait_for_timeout(1800);g.screenshot(path=OUT+f'pk{w}b.png');ims.append(Image.open(OUT+f'pk{w}b.png'))
        r=X("(()=>{const o=[...document.querySelectorAll('.palSteps li')].some(e=>e.scrollWidth>e.clientWidth+1),d=document.getElementById('iskill');return [o,d.scrollHeight-d.clientHeight,document.documentElement.scrollWidth,document.getElementById('palJoin').getBoundingClientRect().bottom<=innerHeight&&document.getElementById('palJoin').getBoundingClientRect().height>40]})()")
        chk(f'{w}×{h} 出戰按鈕看得到',r[3]);chk(f'{w}×{h} 格子沒超出',not r[0] and r[2]<=w,r);print('  需捲動',r[1]);b.close()
    W=max(ims[0].width*2+ims[2].width*2,ims[4].width*2+ims[6].width*2)+40;I=Image.new('RGB',(W,1150));x=0
    for i in ims[:4]: I.paste(i,(x,0));x+=i.width+10
    x=0
    for i in ims[4:]: I.paste(i,(x,780) if i.height<400 else (x,780));x+=i.width+10
    I.save(OUT+'perk.png');print(ERR)
