# 雲上雷廟截圖，加規則檢查和搬進度
from fxsee import *
from snow import S1
R="t.P.tips=1;t.P.plays=4;t.P.win=[1,1,0];t.P.win1=[1,0,0];t.P.diff=0;"
BB=S1+"t.world.zones.forEach(z=>z.set(true));G.x=0;G.z=4;G.fight=0;G.lit=2;t.lampOn();G.late=[];t.E.length=0;t.D.length=0;t.bossIn();run(200);const b=G.boss;b.n=9;b.sc=99;t.E.length=0;G.x=b.x;G.z=b.z+5.5;G.atk=9;G.palT=9;"
L=[R+"t.P.win2=[0,0,0];t.setMap(2);show(1)",R+"t.P.win2=[1,0,0];t.P.buddy='thunder';t.home();show(1)",
 S1+"G.x=-6;G.z=-2.6;G.bt=99;G.atk=9;G.palT=9;W('cloud',4,3.2,-.6);const o=t.bolt(-6,-4.2,1.7,.4,1);go(29)",
 S1+"G.x=0;G.z=3;G.bt=99;G.atk=9;G.palT=9;W('drum',3,3);t.pair(0,-3);t.E.slice(-2).forEach(e=>{e.born=0;e.hp=900;e.mhp=901});t.E[0].st=1;t.E[0].t=.5;go(4);t.E.forEach(e=>{if(e.bm!=null)e.bm=2.5});go(6,6)",
 BB+"b.st='beat';b.ph=0;b.t=.01;go(56)",BB+"b.st='net';b.ph=0;b.t=.01;go(73,30)",BB+"b.shd=3;b.sn=2;b.st='walk';b.t=3;G.x=-5;G.z=-3.4;go(20)",BB+"b.hp=b.mhp*.4;b.sn=2;b.st='chase';b.ph=0;b.t=.01;go(78)",
 "t.start();document.getElementById('msg').hidden=true;t.world.zones.forEach(z=>z.set(true));t.G.lit=3;t.G.x=0;t.G.z=4;t.bossIn();run(200);t.G.boss.hp=0;t.finish(true);run(300);show(14,.1)",
 "t.P.bag.length=0;t.P.eq={};for(const k of['hat4','fan4','cape4','charm4'])t.addItem({k,r:3,p:0});t.home();t.openGear();show(1)"]
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(180000);X=lambda c:g.evaluate(c);X("()=>{self.__stop=1}");I=Image.new('RGB',(2000,1540))
    X("()=>{__t.P.plays=2;__t.P.win=[1,0,0];__t.home()}");chk('只打贏普通燈籠王：雷廟還鎖著、有寫怎麼開',X("document.querySelectorAll('#maps :disabled').length")==1 and '困難' in g.inner_text('#rec'));X("()=>{__t.P.win=[1,1,0];__t.home()}");chk('平溪困難打贏就開放',X("document.querySelectorAll('#maps :disabled').length")==0)
    for i,s in enumerate(L):
      X("()=>{"+F+s+"}");g.screenshot(path=OUT+f't{i}.png');I.paste(Image.open(OUT+f't{i}.png').convert('RGB').resize((390,760)),(i%5*400,i//5*780));print(i,X("[__t.rn.info.render.calls,__t.rn.info.render.triangles]"))
    I.save(OUT+'t.png')
    Q="const t=__t;t.P.eq={};t.start();const G=t.G;G.bt=99;G.sp=99;G.x=9;G.z=14;"
    chk('落雷會劈到怪',X("(()=>{"+Q+"const e=t.spawn('cloud',0,0);e.born=0;const h=e.hp=900;t.bolt(0,0,1.7,.1,1);for(let i=0;i<12;i++){G.sp=99;t.step(.016)}return e.hp<h})()"))
    chk('落雷敲到大鼓，遠一點的怪也被震到',X("(()=>{"+Q+"const [x,z]=t.DRUMS[0],e=t.spawn('cloud',x+5,z);e.born=0;const h=e.hp=900;t.bolt(x+1.5,z,1.7,.1,1);for(let i=0;i<12;i++){G.sp=99;t.step(.016)}return e.hp<h&&e.frz>0})()"))
    chk('大鼓破雷盾',X("(()=>{"+Q+"G.lit=3;G.x=0;G.z=6;t.bossIn();for(let i=0;i<120;i++){G.hp=G.mhp;t.step(.016)}const b=G.boss;b.sn=2;b.shd=3;b.sc=99;t.drumHit(0);const a=b.shd;t.drumHit(1);return a==1&&b.shd==0&&b.dizzy>0})()"))
    chk('水窪整灘有電',X("(()=>{"+Q+"const w=t.ICE[0],o=t.bolt(w[0]+1,w[1],1.7,.5,5);return o.r==w[2]})()"))
    chk('鼓圈中間安全',X("(()=>{"+Q+"G.lit=3;G.x=0;G.z=6;t.bossIn();for(let i=0;i<120;i++){G.hp=G.mhp;t.step(.016)}const b=G.boss;b.x=0;b.z=0;b.st='beat';b.ph=1;b.bx=0;b.bz=0;b.t=.001;b.sc=99;G.inv=0;G.pal.x=30;G.x=0;G.z=2.9;b.x=0;const h=G.hp=G.mhp;for(let i=0;i<63;i++){b.x=8;b.z=8;G.x=0;G.z=2.9;t.step(.016);if(b.ph>2)break}return G.hp==h})()"))
    c=X("(()=>{const t=__t;t.P.luck=321;t.P.tr.hp=4;t.P.buddy='thunder';return t.toCode()})()");X("()=>{const t=__t;t.P.luck=0;t.P.tr.hp=0;t.P.bag.length=0;t.home()}");X("document.getElementById('stb').click();document.getElementById('mvb').click();document.getElementById('mvIn').click()");g.fill('#mvt','亂打');X("document.getElementById('mvi').click()");chk('壞的碼不會蓋掉進度',g.is_visible('#mvm') and not g.is_visible('#comparePane') and X("__t.P.luck")==0,g.inner_text('#mvm'))
    g.fill('#mvt',' '+c[:60]+'\n'+c[60:]);X("document.getElementById('mvi').click()");chk('先比對、還沒蓋掉',g.is_visible('#comparePane') and X("__t.P.luck")==0);X("document.getElementById('mvConfirm').click()");chk('搬進度成功',X("__t.P.luck==321&&__t.P.tr.hp==4&&__t.P.bag.length==4&&__t.P.buddy=='thunder'"))
    print(ERR);b.close()
