# 0.9 新裝備的 8 個能力有沒有作用
from see import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x)
W="const t=__t;const kit=(k,r=3)=>{t.P.bag.length=0;t.P.eq={};if(k)t.addItem({k,r,p:0});t.P.diff=0;t.start();t.G.sp=99;t.G.x=0;t.G.z=6;t.G.inv=0};const foe=(x,z,h=9999,k='cloud')=>{const e=t.spawn(k,x,z);e.born=0;e.hp=e.mhp=h;return e};const run=(n,f)=>{for(let i=0;i<n;i++){t.G.sp=99;f&&f();t.step(.016)}};"
with sync_playwright() as p:
    b,g=page(p,390,760);g.set_default_timeout(120000);X=lambda c:g.evaluate("()=>{"+W+c+"}");g.evaluate("()=>{self.__stop=1;__t.P.plays=2;__t.P.tips=1}")
    r=X("const o=[];for(const k of['', 'hat5']){kit(k);const e=foe(3,6);let n=0;for(let i=0;i<10;i++){const q=foe(0,16,1);t.G.atk=9;t.die(q)}run(12,()=>{t.G.atk=9;t.G.inv=1});o.push(9999-e.hp)}return o");chk('舞獅帽：第 10 隻震開',r[0]==0 and r[1]>5,r)
    r=X("const o=[];for(const k of['','hat6']){kit(k);t.G.hp=1;t.harm(50);const a=[t.mode,t.G.hp/t.G.mhp];t.G.inv=0;t.G.hp=1;t.harm(50);o.push([...a,t.mode])}return o");chk('鳳凰冠：救一次，第二次就倒',r[0][0]=='end' and r[1][0]=='play' and abs(r[1][1]-.6)<.01 and r[1][2]=='end',r)
    r=X("const o=[];for(const k of['','fan5']){kit(k);foe(0,2);t.torn();o.push([t.X.length,t.X.map(x=>x.d)])}return o");chk('芭蕉扇：兩個龍捲風',r[0][0]==1 and r[1][0]==2 and abs(r[1][1][1]/r[1][1][0]-.55)<.01,r)
    r=X("kit('fan6');const e=foe(0,1.5);let m=0,h0=0;run(400,()=>{t.G.inv=1;t.G.x=0;t.G.z=6;e.x=0;e.z=1.5;e.kx=e.kz=0;m=Math.max(m,t.FL.length)});return [m,t.G.cut,t.FL.length]");chk('月輪扇：飛出去會收回',r[0]>=1 and r[2]<=1,r)
    r=X("const o=[];for(const k of['','cape5']){kit(k);const e=foe(1.6,7.4);t.G.atk=9;t.dash(0,-1);run(50,()=>{t.G.atk=9;t.G.inv=1});o.push(9999-e.hp)}return o");chk('殘影披風：原地爆開',r[0]==0 and r[1]>5,r)
    r=X("const o=[];for(const k of['','cape6']){kit(k);foe(0,4.5);foe(.3,4);t.G.hp=50;t.dash(0,-1);run(10,()=>{t.G.atk=9});o.push(t.G.hp)}return o");chk('星河披風：撞到回血一次',r[0]==50 and r[1]==54,r)
    r=X("const o=[];for(const k of['','charm5']){kit(k);const e=foe(5,6);run(260,()=>{t.G.atk=9;t.G.inv=1;t.G.x=0;t.G.z=6;e.x=5;e.z=6});o.push(9999-e.hp)}return o");chk('小天燈：自己飛去炸',r[1]>r[0]+10,r)
    r=X("const o=[];for(const k of['','charm6']){kit(k);const e=foe(5,2);t.torn();o.push(e.slow)}return o");chk('時光沙漏：小怪變慢',r[0]==0 and r[1]==3.5,r)
    # 真的畫面
    from PIL import Image
    sh=[]
    for i,(k,c) in enumerate([('hat5',"for(let i=0;i<10;i++){const q=foe(0,17,1);t.die(q)}run(7)"),('hat6',"t.G.hp=1;t.harm(50);run(12)"),('fan5',"t.torn();run(34)"),('fan6',"t.G.cut=5;run(1);t.G.atk=0;run(20)"),('cape5',"t.dash(-1,-.4);run(36)"),('cape6',"t.G.hp=60;t.dash(.1,-1);run(9)"),('charm5',"t.G.lt=0;run(1);t.G.lt=9;run(44)"),('charm6',"t.torn();run(10)")]):
        X(f"kit('{k}');t.P.tips=1;document.getElementById('msg').style.opacity=0;for(let i=0;i<7;i++)foe(Math.sin(i*.9)*4,3+Math.cos(i*.9)*3.4,400,i%3?'cloud':'bad');t.post(false);for(let i=0;i<30;i++)t.draw(.02);t.G.atk=9;"+c.replace('run(','rd(').join(["const rd=(n)=>{for(let i=0;i<n;i++){t.G.sp=99;t.G.inv=.3;t.step(.016);t.draw(.016)}};",""])+";t.post(true);t.draw(.01)");g.screenshot(path=OUT+f'n{i}.png');sh.append(Image.open(OUT+f'n{i}.png').convert('RGB').crop((0,190,390,600)))
    I=Image.new('RGB',(1590,830));[I.paste(m,((i%4)*400,(i//4)*420)) for i,m in enumerate(sh)];I.save(OUT+'new.png');print(ERR);b.close()
