# 三個新主角：解鎖、換人、每種普攻、絕招破盾、衝刺、升級卡文字、存檔搬移
from t import *
def ck(n,v,x=''): print('✓' if v else '✗',n,'' if v else x)
PRE="""()=>{self.__stop=1;const t=__t;self.fresh=(k,m=0)=>{t.P.win=[1,1,1,0,1];t.P.win1=[1,0,0,0,0];t.P.win2=[1,0,0,0,0];t.P.win3=[1,0,0,0,0];t.P.win4=[1,0,0,0,0];t.P.win6=[1,0,0,0,0];t.P.plays=5;t.P.hero=k;if(t.world.id!=m)t.setMap(m);t.start();t.G.mhp=t.G.hp=1e5;t.G.sp=1e9;t.G.fight=-1;t.G.lit=3;t.G.late.length=0;t.G.bd=null;t.G.x=t.G.z=0;t.E.length=0};self.put=(x,z,hp=1e6)=>{const e=t.spawn('cloud',x,z);e.born=0;e.hp=e.mhp=hp;e.sp=0;e.t=99;return e};self.run=(n,f)=>{for(let i=0;i<n;i++){t.step(1/60);f&&f(i);while(t.mode=='pick')t.choose(0)}}}"""
if __name__=='__main__':
  with sync_playwright() as p:
    b,g=page(p,390,844);g.evaluate(PRE)
    r=g.evaluate("""()=>{const t=__t,o=[];t.P.win=[0,0,0,0,0];o.push(t.setHero('tan'));t.P.win=[1,0,0,0,0];o.push(t.setHero('tan'),t.P.hero,t.setHero('yu'));t.P.win4=[1,0,0,0,0];o.push(t.setHero('yu'));t.P.win3=[0,1,0,0,0];o.push(t.setHero('dong'));return o}""");ck('解鎖條件',r==[False,True,'tan',False,True,True],r)
    for k in ['feng','tan','yu','dong','yan','mo','ou']:
      r=g.evaluate("""k=>{fresh(k);const t=__t,a=put(0,2),b=put(1.6,1.9),c=put(-1.3,-1.8);run(150);return[a,b,c].map(e=>Math.round(1e6-e.hp))}""",k);ck(k+' 普攻有打到 '+str(r),sum(r)>40,r)
      r=g.evaluate("""k=>{fresh(k);const t=__t,L=[put(0,3.5),put(1,4),put(-1,4.2)];t.G.atk=1e9;t.torn();run(300,()=>{t.G.atk=1e9});return[L.map(e=>Math.round(1e6-e.hp)),t.FD.length,t.G.tCd>0,t.G.jmp||0]}""",k);ck(k+' 絕招有打到、會收掉 '+str(r[0]),min(r[0])>12 and r[1]==0,r)
      r=g.evaluate("""k=>{fresh(k);const t=__t;t.bossIn();run(260,()=>{t.cineSkip&&t.cineSkip()});const b=t.G.boss;if(!b)return'沒有王';b.hit=true;b.st='walk';b.t=99;b.shd=3;b.x=0;b.z=4;t.G.x=0;t.G.z=1;t.G.tCd=0;t.G.atk=1e9;t.torn();let q=0;run(200,()=>{b.x=0;b.z=4;t.G.atk=1e9;t.G.boss&&(b.t=99);if(b.shd<=0)q=1});return[q,b.shd]}""",k);ck(k+' 絕招能破盾',r[0]==1,r)
      r=g.evaluate("""k=>{fresh(k);const t=__t,e=put(0,1.8);t.G.atk=1e9;t.dash(0,1);run(40,()=>{t.G.atk=1e9});return[Math.round(1e6-e.hp),t.FD.length]}""",k);ck(k+' 衝刺 '+str(r),r[0]>5 and (k!='yu' or r[1]>1),r)
      r=g.evaluate("""k=>{fresh(k,3);const t=__t,o=t.BK.find(q=>q.kk=='crate');t.G.x=o.x;t.G.z=o.z+1.5;let n=0;run(240,()=>{t.G.x=o.x;t.G.z=o.z+1.5;if(o.dead)n=1});return n}""",k);ck(k+' 打得壞木箱',r==1,r)
      r=g.evaluate("""k=>{fresh(k);const t=__t;for(const q of['multi','big','split','torn','bolt','dmg','rate','still'])t.G.up[q]=3;t.G.fus='storm';for(const q of['charm7','fan5','charm6','fan2','fan6','charm2'])t.G.g.sp[q]=20;t.G.g.st.thun=4;t.G.g.st.night=4;t.G.nx=1;let mx=0;for(let i=0;i<14;i++)put(Math.sin(i)*3,Math.cos(i)*3,900);run(900,i=>{t.G.tCd=Math.min(t.G.tCd,1);t.torn();if(i%90==0)t.dash(Math.sin(i),Math.cos(i));mx=Math.max(mx,t.K.length+t.FD.length+t.WD.length);if(t.E.length<8)put(Math.sin(i)*4,Math.cos(i)*4,900)});t.draw(.016);return[t.mode,mx]}""",k);ck(k+' 全部能力一起開也不出錯 '+str(r),r[0]=='play',r)
    r=g.evaluate("""()=>{const t=__t;fresh('tan');t.G.up={};t.G.offRare=0;const n=[];for(let i=0;i<14;i++){t.showPick(false);n.push(document.getElementById('cards').innerText);t.choose(0)}return n.join('|')}""");ck('炭炭的卡片沒有風刃、龍捲風',not re.search('風刃|龍捲|巨刃|分裂刃',r) if (re:=__import__('re')) else 0,r[:300])
    r=g.evaluate("""()=>{const t=__t;t.P.hero='yu';const c=t.toCode();t.P.hero='feng';t.fromCode(c);const a=t.P.hero;return a}""");ck('進度碼會帶主角',r=='yu',r)
    print(ERR[:6]);b.close()
