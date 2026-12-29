# 廣場按鈕：直拿、橫拿，用真的觸控各種按法都要一次就有反應
from t import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
with sync_playwright() as p:
  for w,h in [(390,700),(360,640),(320,568),(844,390),(667,331)]:
    b,g=page(p,w=w,h=h,d=.5,touch=True);X=lambda c:g.evaluate(c);cd=g.context.new_cdp_session(g);F={}
    def down(i,x,y): F[i]=(x,y);cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':a,'y':c,'id':k} for k,(a,c) in F.items()]})
    def move(i,x,y): F[i]=(x,y);cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':a,'y':c,'id':k} for k,(a,c) in F.items()]})
    def up(i): x,y=F.pop(i);cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[{'x':x,'y':y,'id':i}]})
    wt=lambda ms:g.wait_for_timeout(ms)
    X("()=>{const t=__t;t.setApi&&t.setApi('http://127.0.0.1:8799/');t.P.plays=9;t.P.tips=1;t.P.nick='小風';t.P.win=[1,1,1,0,0];t.post(false);self.SH=0;navigator.share=async()=>{SH++};t.home()}")
    def enter(): X("()=>{document.getElementById('rank').hidden=true;document.getElementById('sendLink').hidden=true;__t.home();__t.plaza();SH=0}");wt(350)
    DONE={'#pzx':"document.getElementById('plz').hidden&&__t.mode==='menu'",'#pzr':"!document.getElementById('rank').hidden",'#invite':"!document.getElementById('sendLink').hidden"}
    NM={'#pzx':'離開','#pzr':'排行榜','#invite':'邀朋友'};bad=[]
    for q,ok in DONE.items():
      enter();r=g.locator(q).bounding_box();cx,cy=r['x']+r['width']/2,r['y']+r['height']/2
      top=X(f"(()=>{{const b=document.querySelector('{q}'),r=b.getBoundingClientRect();return[[.5,.5],[.1,.3],[.9,.3],[.1,.7],[.9,.7],[.5,.05],[.5,.95]].filter(([x,y])=>!b.contains(document.elementFromPoint(r.x+r.width*x,r.y+r.height*y))).map(String)}})()")
      if top: bad.append((NM[q],'被擋住',top))
      def go(n,f):
        enter();f();wt(500)
        if not X(ok) or X("['set','bud','gear','train','nick','daily'].some(i=>!document.getElementById(i).hidden)"): bad.append((NM[q],n))
        while F: up(list(F)[0])
      def tap(): down(1,cx,cy);wt(50);up(1)
      def slip(d): down(1,cx-d/2,cy);wt(30);move(1,cx,cy+1);wt(16);move(1,cx+d/2,cy+3);wt(30);up(1)
      def two(): down(1,w*.3,h*.65);wt(40);move(1,w*.3,h*.65-40);wt(150);down(2,cx,cy);wt(50);up(2)
      def two_slip(): down(1,w*.3,h*.65);wt(40);move(1,w*.3,h*.65-40);wt(150);down(2,cx,cy);wt(20);move(2,cx+7,cy+4);wt(30);up(2)
      def long(): down(1,cx,cy);wt(700);up(1)
      def edge(): down(1,cx,r['y']+r['height']+6);wt(50);up(1)
      for n,f in [('普通點一下',tap),('手指滑 8 像素',lambda:slip(8)),('手指滑 20 像素',lambda:slip(20)),('一手走路一手按',two),('一手走路一手按、滑一點',two_slip),('按久一點',long)]: go(n,f)
    enter();r=g.locator('#pzx').bounding_box();down(1,r['x']+20,r['y']+20);wt(40);move(1,r['x']-60,r['y']+160);wt(60);up(1);wt(300)
    if X(DONE['#pzx']): bad.append('按住後滑走要能反悔')
    enter();r=g.locator('.pze button').nth(3).bounding_box();k=X("(()=>{let n=0;const b=document.querySelectorAll('.pze button')[3];b.addEventListener('click',()=>self.EM=(self.EM||0)+1);self.EM=0})()");down(1,r['x']+15,r['y']+20);wt(20);move(1,r['x']+30,r['y']+26);wt(30);up(1);wt(200)
    if X("EM")!=1: bad.append(('表情按鈕',X("EM")))
    chk(f'{w}x{h}',not bad,bad)
    b.close()
  print([e for e in ERR if 'Failed to load' not in e and 'touchmove' not in e])
