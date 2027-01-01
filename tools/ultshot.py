# 絕招照片：八把新武器 × 四個主角（收尾那一刻）
from t import *
from hero import PRE
from PIL import Image
W=sys.argv[1:] or ['fan0','fan1','fan5','fan6','fan7','fan8','fan9','fana']
with sync_playwright() as p:
    b,g=page(p,300,430);g.evaluate(PRE);g.add_style_tag(content='#msg,#tip,#msgs,.msg,.tip{display:none!important}');o=Image.new('RGB',(4*300,len(W)*300))
    for j,f in enumerate(W):
        for i,k in enumerate(['feng','tan','yu','dong','yan','mo','ou']):
            g.evaluate("""([k,f])=>{const t=__t;t.P.bag.length=0;t.P.eq={};t.addItem({k:f,r:2,p:0});fresh(k);t.G.up.torn=2;t.G.x=0;t.G.z=0;const L=[[0,2.6],[1.5,3],[-1.5,3],[.8,4.2],[-.8,4.2]].map(q=>put(...q));t.torn();const n={feng:192,tan:30,yu:216,dong:46}[k],m=f=='fan9'?14:f=='fana'?12:k=='yu'?-20:4;for(let q=0;q<n+m;q++){t.G.atk=1e9;t.step(1/60);if(q>n+m-14)t.draw(1/60)}}""",[k,f]);g.screenshot(path=OUT+'_u.png');im=Image.open(OUT+'_u.png').convert('RGB');o.paste(im.crop((0,65,300,365)),(i*300,j*300))
    o.save(OUT+'ult.png');print(ERR[:3]);b.close()
