# 修行 20 級：舊等級保留、加成不變少、價錢、畫面（直橫）
from t import *
from PIL import Image
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
with sync_playwright() as p:
  import json
  shots=[]
  for w,h in [(390,760),(360,640),(844,340),(667,331)]:
    b,g=page(p,w=w,h=h,touch=True);g.set_default_timeout(90000)
    g.evaluate("v=>localStorage.setItem('windora_arpg_save',v)",json.dumps({'v':1,'luck':900,'plays':9,'tips':1,'win':[1,1,1],'tr':dict(hp=10,atk=10,move=10,dash=10,torn=10)}))
    g.reload();g.wait_for_function("!document.getElementById('play').disabled");X=g.evaluate;X("self.__stop=1")
    if w==390:
      chk('10 級都還在、生命一樣 130',X("Object.values(__t.P.tr).every(l=>l===10)&&(__t.start(),__t.G.mhp)")==130);X("__t.home()")
    g.tap('#trb');g.tap('#trl [data-k=torn]') if g.locator('#trl button[data-k=torn]').count()==0 else g.tap('#trl button[data-k=torn]');g.tap('#trl button[data-k=atk]')
    if w==390: chk('10→11 花 152、11 級有了',X("[__t.P.luck,__t.P.tr.torn,__t.P.tr.atk]")==[900-304,11,11],X("[__t.P.luck,__t.P.tr.torn,__t.P.tr.atk]"))
    f=OUT+f'tr{w}.png';g.screenshot(path=f);shots.append((w,h,f))
    chk(f'{w}x{h} 文字沒超出',X("[...document.querySelectorAll('.tr')].every(e=>{const r=e.getBoundingClientRect();return r.right<=innerWidth&&[...e.querySelectorAll('*')].every(q=>{const a=q.getBoundingClientRect();return a.right<=r.right+1})})"))
    if w==390:
      X("()=>{const t=__t;t.P.tr.hp=19;t.P.luck=9999}");g.tap('#trx');g.tap('#trb');g.tap('#trl button[data-k=hp]');chk('20 級滿級、按不了',X("__t.P.tr.hp")==20 and g.is_disabled('#trl button[data-k=hp]'));X("__t.start()");chk('生命 140',X("__t.G.mhp")==140)
      r=X("()=>{const t=__t,o=[];for(const l of[0,5,10,11,15,20]){t.P.tr.torn=t.P.tr.atk=l;t.start();t.G.sp=1e9;t.torn();o.push([l,+t.G.tCd.toFixed(2),+t.X[0].d.toFixed(2)])}return o}");print(r);chk('越點越強',all(a[2]<=c[2] and a[1]>=c[1] for a,c in zip(r,r[1:])))
    print(ERR);b.close()
  I=Image.new('RGB',(1250,1130))
  for (w,h,f),(x,y) in zip(shots,[(0,0),(400,0),(0,770),(860,770)]): I.paste(Image.open(f).convert('RGB').resize((w,h)) if w!=667 else Image.open(f).convert('RGB').resize((390,193)),(x,y))
  I.save(OUT+'tr.png')
