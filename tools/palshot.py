# 夥伴 3 級新招的連續照片
from fxsee import *
C=BASE+"t.P.buddy='%s';t.P.bx['%s']=40;G.bd='%s';G.bl=5;t.dressPal('%s');G.pal.x=G.x-1.6;G.pal.z=G.z-.5;W('cloud',6,%g);for(const e of t.E){e.sp=0}G.atk=99;G.palT=0;"
S={'rabbit':[16,33,46,59],'fort':[30,50,69,76],
 'king':[30,46,52,60],'ice':[28,36,60,66],'thunder':[27,32,51,56],'lion':[24,36,48,60],'dragon':[24,28,34,42],'cedar':[28,36,70,76]}
S={k:S[k] for k in (sys.argv[1:] or S)}
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,d=1.5);g.set_default_timeout(120000);g.evaluate("()=>{self.__stop=1}");I=Image.new('RGB',(1600,510*len(S)))
    for y,(k,L) in enumerate(S.items()):
      for x,n in enumerate(L):
        g.evaluate("()=>{"+F+C%(k,k,k,k,3.4 if k in('ice','cedar','dragon','lion','king') else 5.2)+f"go({n})"+"}");g.screenshot(path=OUT+'ps.png');I.paste(Image.open(OUT+'ps.png').convert('RGB').crop((0,90,585,840)).resize((390,500)),(x*400,y*510))
    I.save(OUT+'palshot.png');print(ERR);b.close()
