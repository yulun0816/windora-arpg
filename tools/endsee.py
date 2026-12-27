# 橫向結算：內容最多的時候，各種手機大小有沒有被切到
from see import *
from PIL import Image
SZ=[(568,320),(667,331),(740,360),(844,340),(844,390),(932,430),(360,640),(390,760)]
CHK="""()=>{const o=[];const v=[...document.querySelectorAll('#et,#ew,#neu,#es>div,#lootl>div,#luck,#again,#end .row button')].filter(e=>e.offsetParent);for(const e of v){const r=e.getBoundingClientRect();if(r.left<0||r.top<0||r.right>innerWidth||r.bottom>innerHeight)o.push('切到 '+(e.id||e.textContent.slice(0,6))+' '+[r.left,r.top,r.right,r.bottom].map(Math.round));for(const f of v)if(f!==e){const q=f.getBoundingClientRect();if(r.left<q.right-1&&q.left<r.right-1&&r.top<q.bottom-1&&q.top<r.bottom-1)o.push('重疊 '+(e.id||e.textContent.slice(0,5))+'/'+(f.id||f.textContent.slice(0,5)))}}return [...new Set(o)]}"""
if __name__=='__main__':
  with sync_playwright() as p:
    n=0;sh=[]
    for w,h in SZ:
      b,g=page(p,w,h,touch=True);g.set_default_timeout(120000)
      for win in (1,0):
        g.evaluate("win=>{self.__stop=1;"+F+"t.P.tips=1;t.P.plays=3;t.P.win=[1,1,0];t.P.best=[999,999,0];t.home();t.start();t.G.lit=3;t.world.zones.forEach(z=>z.set(true));t.G.x=0;t.G.z=4;t.G.fight=0;t.G.lit=2;t.lampOn();t.G.late=[];t.bossIn();run(60);for(const k of['hat2','cape0','charm2','fan1'])t.loot?t.G.loot.push({k,r:2,p:0}):0;if(win){t.G.boss.hp=1;for(let i=0;i<400&&t.mode!='end';i++)run(1)}else{t.finish(false)}run(300);show(12,.1);const e=document.getElementById('neu');if(win){e.hidden=false;e.textContent='新紀錄！最快 2:41'}}",win)
        r=g.evaluate(CHK);print('✗' if r else '✓',(w,h),'贏' if win else '輸',r)
        if (w,h) in ((667,331),(844,340),(390,760)): g.screenshot(path=OUT+f'e{n}.png');sh.append((n,w,h));n+=1
      b.close()
    print(ERR)
  I=Image.new('RGB',(1540,1460));y=0
  for i,(k,w,h) in enumerate(sh):
    if h<700: I.paste(Image.open(OUT+f'e{k}.png').convert('RGB'),((i%2)*(w+10),y));y+=(h+10)*(i%2)
    else: I.paste(Image.open(OUT+f'e{k}.png').convert('RGB'),((i%2)*(w+10),y))
  I.save(OUT+'e.png')
