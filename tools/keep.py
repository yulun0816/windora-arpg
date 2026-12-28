# 進度：結算給福氣、修行、重開還在、壞掉的存檔、清除要按兩次、提示只出現一次
from t import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
with sync_playwright() as p:
    b,g=page(p,w=360,h=640,touch=True);g.set_default_timeout(60000);X=lambda c:g.evaluate(c);S="JSON.parse(localStorage.getItem('windora_arpg_save')||'null')"
    def again(): g.reload();g.wait_for_function("!document.getElementById('play').disabled")
    chk('第一次有操作說明',g.is_visible('#how') and not g.is_visible('#diffs'));g.tap('#play');X("()=>{const t=__t;self.__stop=1;t.G.moved=9;t.G.lit=2;t.G.kills=45;t.finish(false);for(let i=0;i<200;i++)t.step(.016)}")
    chk('輸了也有福氣 22',X(S)['luck']==22,X(S));chk('結算看得到',g.is_visible('#luck'));g.screenshot(path=OUT+'k0.png')
    X("__t.P.luck=100");g.tap('#etr');chk('結算可直接去修行',g.is_visible('#train') and not g.is_visible('#end'));g.tap('[data-k=hp]');g.tap('[data-k=hp]');chk('修行扣福氣',X(S)['luck']==62 and X(S)['tr']['hp']==2,X(S));g.screenshot(path=OUT+'k1.png');g.tap('#trx')
    again();chk('重開後還在',X("__t.P.luck")==62 and X("__t.P.tr.hp")==2);chk('說明不再出現',not g.is_visible('#how'));chk('困難還鎖著',X("document.querySelectorAll('#diffs :disabled').length")==2)
    X("self.__stop=1");g.tap('#play');chk('生命 106',X("__t.G.mhp")==106);X("()=>{const t=__t;t.G.lit=3;t.bossIn();t.G.t=150.4;t.finish(true)}");s=X(S);chk('打贏開放困難、記最快',s['win'][0]==1 and s['best'][0]==150,s);X("()=>{for(let i=0;i<300;i++)__t.step(.016)}");g.tap('#hm');chk('困難可選',X("document.querySelectorAll('#diffs :disabled').length")==1);g.tap('#diffs button >> nth=1');g.screenshot(path=OUT+'k2.png');g.tap('#play');chk('用困難開局',X("__t.G.di")==1)
    g.tap('#pz');g.screenshot(path=OUT+'k3.png');g.tap('#snd');chk('聲音記住',X(S)['snd']==0);g.tap('#quit');chk('結束要按兩次',X("__t.mode")=='pause');g.tap('#quit');chk('結束這局',X("__t.mode")=='end');again();chk('重開聲音仍關、難度仍困難',X("__t.P.snd")==0 and X("__t.P.diff")==1)
    X("self.__stop=1");g.tap('#stb');g.tap('#fine');g.tap('#fine');chk('省電記住',X(S)['fine']==0);g.screenshot(path=OUT+'k4.png');g.tap('#hand');chk('按鈕換到左邊並記住',X(S)['left']==1 and X("document.body.classList.contains('left')"));g.tap('#wipe');chk('按一次不清',X("__t.P.win[0]")==1);g.tap('#wipe');chk('按兩次清掉',X("__t.P.win[0]")==0 and X(S)['luck']==0)
    for bad in ['{壞掉','null','{"luck":-5,"tr":{"hp":99},"win":"x","diff":2}']:
        g.evaluate("v=>localStorage.setItem('windora_arpg_save',v)",bad);again();chk('壞存檔不當機 '+bad[:8],X("__t.P.luck")==0 and X("__t.P.diff")==0 and X("__t.P.tr.hp")<=20)
    g.add_init_script("Object.defineProperty(self,'localStorage',{get(){throw new Error('no')}})");again();g.tap('#play');chk('不能存也能玩',X("__t.mode")=='play');print(ERR);b.close()
from PIL import Image
I=Image.new('RGB',(1800,640))
for i in range(5): I.paste(Image.open(OUT+f'k{i}.png').convert('RGB'),(i*360,0))
I.save(OUT+'k.png')
