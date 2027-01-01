# 換地圖：讀取畫面不黑、地圖畫好才打開、鐵路不會在切換後消失（0.44 出過）。stage.py
from t import *
from PIL import Image, ImageStat
import io
bad=[]
def ck(n,ok,r=''):
    print('✓' if ok else '✗',n,r); 
    if not ok: bad.append(n)
pic=lambda g:Image.open(io.BytesIO(g.screenshot())).convert('RGB')
OPEN="()=>{const P=__t.P;for(const k of['win','win1','win2','win3','win4','win5','win6'])P[k]=[1,1,1,0,1];P.plays=5;P.tips=1}"
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,390,844);g.evaluate(OPEN)
    # 1 讀取畫面：七站整張都不能是黑的
    im=[]
    g.evaluate("()=>document.getElementById('veil').classList.add('on')");g.wait_for_timeout(500)
    for i in range(7):
        g.evaluate("i=>document.getElementById('veil').style.setProperty('--strip',i/6*100+'%')",i);g.wait_for_timeout(120);q=pic(g);im.append(q)
        L=q.convert('L');e=[ImageStat.Stat(L.crop(c)).mean[0] for c in [(0,0,390,280),(0,560,390,844)]];ck(f'第 {i+1} 站讀取畫面上下都不黑',min(e)>38,[round(x) for x in e])
    g.evaluate("()=>document.getElementById('veil').classList.remove('on')")
    o=Image.new('RGB',(390*7,844));[o.paste(x,(390*i,0)) for i,x in enumerate(im)];o.resize((1365,422)).save(OUT+'veil.png')
    # 2 真的切換：換地圖時讀取畫面一定蓋著，打開時新地圖已經畫好
    g.evaluate("()=>{const t=__t;t.home();t.setMap(0)}");g.wait_for_timeout(600)
    for i in (5,4,5,0):
        r=g.evaluate("""async i=>{const t=__t,v=document.getElementById('veil'),T0=performance.now();let cov=null,from=t.world.id,shown=0;const p=t.travel(i,()=>{cov=getComputedStyle(v).visibility==='visible'&&getComputedStyle(v).opacity==='1';t.setMap(i)});shown=v.classList.contains('on');await p;return{cov,shown,id:t.world.id,off:!v.classList.contains('on'),ms:Math.round(performance.now()-T0)}}""",i)
        g.wait_for_timeout(500);m=ImageStat.Stat(pic(g).crop((0,0,390,300)).convert('L')).mean[0]
        ck(f'切到第 {i+1} 站',r['cov'] and r['shown'] and r['off'] and r['id']==i and m>25,(r,round(m)))
    # 3 鐵路：直接進、從每一張切過來，都要看得到枕木
    def rail(seq):
        g.evaluate("""s=>{const t=__t;t.home();for(const m of s){t.setMap(m);for(let k=0;k<3;k++)t.draw(.016)}t.start();t.G.x=0;t.G.z=0;for(let k=0;k<60;k++){t.step(1/60);t.G.x=t.G.z=0}for(let k=0;k<4;k++)t.draw(.016);for(const q of['msg','tip','toast'])document.getElementById(q).style.visibility='hidden'}""",seq)
        q=pic(g);c=[q.getpixel((x,y)) for y in range(568,620,3) for x in [*range(0,100,3),*range(290,390,3)]]
        return round(sum(1 for r,gg,bb in c if gg>r)/len(c),2),q   # 鐵路那條帶子有多少是草地
    RI=[]
    for s in ([5],[0,5],[1,5],[2,5],[3,5],[4,5],[6,5]):
        n,q=rail(s);RI.append(q);ck(f'{"→".join(str(x+1) for x in s)} 站看得到鐵路',n<.2,f'草地 {n}')
    o=Image.new('RGB',(390*len(RI),844));[o.paste(x,(390*i,0)) for i,x in enumerate(RI)];o.resize((195*len(RI),422)).save(OUT+'rail.png')
    print(ERR[:3],'全過' if not bad else bad);b.close()
