# 夥伴：首頁、選夥伴、月兔踩、小燈籠王噴火、結算；存檔檢查
from fxsee import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
R="t.P.tips=1;t.P.plays=4;"
L=[R+"t.home();show(1)",
 R+"t.P.win=[1,0,0];t.P.bx.rabbit=9;t.P.bx.king=2;t.home();show(1);document.getElementById('bdb').click();show(0)",
 R+"t.P.buddy='king';t.home();show(1)",
 BASE+"G.bd='king';G.up={pal:2};W('cloud',5,4);G.atk=9;G.palT=0;go(38)",
 BASE+"G.bd='rabbit';G.up={pal:2};W('bad',5,4);G.atk=9;G.palT=0;go(33)",
 "t.P.win=[0,0,0];t.P.buddy='rabbit';t.start();t.G.moved=9;t.world.zones.forEach(z=>z.set(true));t.G.lit=3;t.G.x=0;t.G.z=4;t.bossIn();run(200);document.getElementById('msg').hidden=true;t.G.boss.hp=0;t.finish(true);run(300);show(14,.1)"]
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(120000);X=lambda c:g.evaluate(c);X("()=>{self.__stop=1}");S="JSON.parse(localStorage.getItem('windora_arpg_save'))"
    chk('一開始是月兔、王還沒加入',X("__t.P.buddy")=='rabbit');X("document.getElementById('bdb').click()");chk('王鎖著',X("document.querySelector('.selectPal[data-k=king]').disabled"));X("document.getElementById('bdx').click()")
    I=Image.new('RGB',(2400,760))
    for i,s in enumerate(L):
      g.evaluate("()=>{"+F+s+"}");g.screenshot(path=OUT+f'b{i}.png');I.paste(Image.open(OUT+f'b{i}.png').convert('RGB').resize((390,760)),(i*400,0))
    chk('打贏收服',X("document.getElementById('neu').textContent").startswith('燈籠王加入夥伴'));s=X(S);chk('熟練度＋7',s['bx']['rabbit']==16,s)
    X("document.getElementById('hm').click()");X("document.getElementById('bdb').click()");X("document.querySelector('.selectPal[data-k=king]').click()");chk('換夥伴會存',X(S)['buddy']=='king');g.reload();g.wait_for_function("!document.getElementById('play').disabled");X("self.__stop=1;document.getElementById('play').click()");chk('重開後帶小燈籠王',X("__t.G.bd")=='king')
    X("localStorage.setItem('windora_arpg_save','{\"luck\":50,\"win\":[1,1,0],\"fine\":1,\"tr\":{\"hp\":3}}')");g.reload();g.wait_for_function("!document.getElementById('play').disabled");chk('舊存檔能用，福氣還在、王已加入',X("__t.P.luck==50&&__t.P.tr.hp==3&&__t.P.buddy=='rabbit'") and X("(()=>{self.__stop=1;document.getElementById('bdb').click();return !document.querySelector('.selectPal[data-k=king]').disabled})()"))
    I.save(OUT+'b.png');print(ERR);b.close()
