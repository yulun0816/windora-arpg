# 燕燕、墨墨、偶偶：11 把武器的樣子（首頁實際畫面）和戰鬥畫面
from t import *
from hero import PRE
from PIL import Image
W=[None]+['fan'+c for c in '0123456789a']
with sync_playwright() as p:
    b,g=page(p,390,844);g.evaluate(PRE);g.add_style_tag(content='#msg,#tip{display:none!important}')
    o=Image.new('RGB',(6*260,6*300))
    for i,k in enumerate(sys.argv[1:] or ['yan','mo','ou']):
        for j,f in enumerate(W):
            g.evaluate("([k,f])=>{const t=__t;fresh(k);t.P.bag.length=0;t.P.eq={};if(f)t.addItem({k:f,r:2,p:0});t.home();for(let i=0;i<3;i++)t.draw(.05)}",[k,f]);g.screenshot(path=OUT+'_w.png');im=Image.open(OUT+'_w.png').convert('RGB');o.paste(im.crop((30,120,300,431)).resize((260,300)),(j%6*260,(i*2+j//6)*300))
    o.save(OUT+'two.png')
    print(ERR[:3]);b.close()
