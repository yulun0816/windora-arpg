# 每個主角拿武器的照片：herowp.py 武器編號…（預設火冰雷）
from t import *
from hero import PRE
from PIL import Image
F=sys.argv[1:] or ['fan2','fan3','fan4']
with sync_playwright() as p:
    b,g=page(p,390,844);g.evaluate(PRE);H=['feng','tan','yu','dong','yan','mo','ou'];o=Image.new('RGB',(4*340,len(F)*330))
    for j,f in enumerate(F):
        for i,k in enumerate(H):
            g.evaluate("([k,f])=>{const t=__t;fresh(k);t.P.bag.length=0;t.P.eq={};t.addItem({k:f,r:2,p:0});t.home();for(let i=0;i<3;i++)t.draw(.05)}",[k,f]);g.screenshot(path=OUT+'_w.png');o.paste(Image.open(OUT+'_w.png').convert('RGB').crop((30,120,300,382)).resize((340,330)),(i*340,j*330))
    o.save(OUT+'herowp.png');print(ERR[:3]);b.close()
