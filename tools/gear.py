# 裝備：掉寶、自動穿上、背包、強化、換福氣、背包滿、壞存檔；加截圖
from see import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
with sync_playwright() as p:
    b,g=page(p,w=390,h=760,d=1.5,touch=True);g.set_default_timeout(120000);X=lambda c:g.evaluate(c);S="JSON.parse(localStorage.getItem('windora_arpg_save'))"
    def shot(n): X("()=>{"+F+"show(1,.03)}");g.screenshot(path=OUT+n+'.png')
    X("()=>{self.__stop=1;__t.P.plays=2;__t.P.tips=1;__t.home()}");g.tap('#grb');chk('沒裝備也能開',g.is_visible('#gear') and '還沒有' in g.inner_text('#gdt'));g.tap('#gx');chk('關掉回首頁',g.is_visible('#start'))
    X("()=>{const t=__t;t.start();const G=t.G;G.x=0;G.z=5;G.sp=99;t.drop(0,2,2);for(let i=0;i<50;i++){G.sp=99;t.step(.016)}}");shot('r0');X("()=>{const t=__t,G=t.G;G.x=0;G.z=2.2;for(let i=0;i<5;i++)t.step(.016)}");s=X(S)
    chk('走過去就撿起、空的部位自動穿上',len(s['bag'])==1 and len(s['eq'])==1 and X("__t.D.length")==0,s);chk('掉落稀有度不低於指定',s['bag'][0]['r']>=2);shot('r1')
    r=X("()=>{const t=__t;t.start();const G=t.G;G.x=0;G.z=8;const e=t.spawn('bad',0,4,0,1);e.born=0;const hp=e.hp;e.hp=.1;G.atk=0;G.sp=99;for(let i=0;i<60;i++){G.sp=99;G.hp=G.mhp;t.step(.016)}return [hp>140,t.E.includes(e),t.D.length+G.loot.length]}");chk('菁英怪血多、打倒一定掉',r[0] and not r[1] and r[2]>=1,r)
    X("()=>{const t=__t;t.start();const G=t.G;G.x=0;G.z=6;G.t=30;for(let i=0;i<4;i++){const e=t.spawn(i?'cloud':'bad',-3+i*2,1,0,i==0);e.born=0;e.mhp=e.hp*2}document.getElementById('msg').hidden=true;G.atk=9;for(let i=0;i<12;i++)t.step(.016)}");shot('r2')
    X("()=>{const t=__t;t.P.bag.length=0;t.P.eq={};let n=0;for(const k of['hat0','hat1','hat2','hat3','fan0','fan1','fan2','fan3','cape0','cape1','cape2','cape3','charm0','charm1','charm2','charm3','hat0','hat1','fan0'])t.addItem({k,r:n++%4,p:n%5==0?2:0});t.P.luck=200;t.P.eq={};for(const i of t.P.bag)if(['hat2','fan2','cape1','charm2'].includes(i.k))t.P.eq[i.k.slice(0,-1)]=i.id;t.home()}");shot('r3');g.tap('#grb');shot('r4')
    chk('頁面沒超出',X("[...document.querySelectorAll('#gear button:not([hidden])')].every(b=>{const r=b.getBoundingClientRect();return r.right<=innerWidth+1&&r.left>=-1})"))
    g.tap('[data-s=cape]');q=X("(()=>{const i=__t.P.bag.find(i=>i.k=='cape3');return i.id})()");g.tap(f'#gbag [data-id="{q}"]');g.tap('#gon');chk('換穿',X(S)['eq']['cape']==q);l=X("__t.P.luck");g.tap('#gup');chk('強化扣福氣',X(S)['bag'][11]['p']==1 and X("__t.P.luck")<l);chk('穿著的不能換福氣',g.is_disabled('#gse'));shot('r5')
    n=X("__t.P.bag.length");g.tap('#gbk');chk('整批換要按兩次',X("__t.P.bag.length")==n);g.tap('#gbk');chk('只換普通、沒穿、沒強化的',X("__t.P.bag.length")<n and X("__t.P.bag.every(i=>i.r||i.p||Object.values(__t.P.eq).includes(i.id))"))
    X("()=>{for(let i=0;i<60;i++)__t.addItem({k:'hat0',r:1,p:0})}");chk('背包最多 40，身上的不會不見',X("__t.P.bag.length")==40 and X("Object.values(__t.P.eq).every(v=>__t.P.bag.some(i=>i.id==v))"))
    g.tap('#gx');X("()=>{const t=__t;t.P.bag.splice(20);t.P.buddy='rabbit';t.start();const G=t.G;G.lit=3;G.x=0;G.z=4;t.world.zones.forEach(z=>z.set(true));t.bossIn();for(let i=0;i<120;i++){G.hp=G.mhp;t.step(.016)}t.finish(true);for(let i=0;i<300;i++)t.step(.016)}");chk('打贏王一定掉精良以上、結算看得到',X("__t.G.loot.some(i=>i.r>0)") and g.is_visible('#lootl'));X("()=>{"+F+"show(12,.1)}");g.screenshot(path=OUT+'r6.png')
    e=X("(()=>{const t=__t;const o={};for(const k of['hat0','fan0','cape1','charm0']){t.P.bag.length=0;t.P.eq={};t.addItem({k,r:3,p:5});t.start();t.torn();o[k]=[t.G.mhp,t.gearSum().fan,t.G.dMax,t.G.tMax]}return o})()");chk('數值有作用',e['hat0'][0]==133 and e['fan0'][1]==27 and e['cape1'][2]<1.7 and e['charm0'][3]<7.7 and e['fan0'][3]<8.2,e)
    for bad in ['{"bag":"x","eq":5}','{"bag":[null,{"k":"zzz"},{"k":"constructor","id":1},{"k":"hat0","id":3,"r":99,"p":-4},{"k":"fan1","id":3}],"eq":{"hat":3,"fan":77}}']:
        g.evaluate("v=>localStorage.setItem('windora_arpg_save',v)",bad);g.reload();g.wait_for_function("!document.getElementById('play').disabled");chk('壞存檔不當機',X("__t.P.bag.length")<=1 and X("__t.P.bag.every(i=>i.r<=3&&i.p>=0)"))
    print(ERR);b.close()
from PIL import Image
I=Image.new('RGB',(2800,760))
for i in range(7): I.paste(Image.open(OUT+f'r{i}.png').convert('RGB').resize((390,760)),(i*400,0))
I.save(OUT+'r.png')
