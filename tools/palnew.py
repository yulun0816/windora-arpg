# 夥伴 3 級新招、5 級造型：等級不到沒有、到了才有，中途結束不出錯
from t import *
def chk(n,c,x=''): print('✓' if c else '✗',n,x if not c else '')
M="""(k,bl,R)=>{const t=__t,P=t.P;P.tips=1;P.buddy=k;P.bx[k]=t.BLV[bl-1];t.start();const G=t.G;G.x=0;G.z=3;t.E.length=0;G.t=30;G.pal.x=-1.5;G.pal.z=2.5;for(let i=0;i<5;i++){const e=t.spawn('cloud',Math.sin(i*1.2)*R,3-Math.cos(i*1.2)*R);e.born=0;e.hp=e.mhp=9000;e.sp=0}G.palT=0;let j=0,was=0;for(let i=0;i<85;i++){G.hp=G.mhp;G.atk=99;t.step(.016);const on=G.pal.j>0?1+(G.pal.j2||0):0;if(on&&on!=was)j++;was=on}return [j,Math.round(t.E.reduce((s,e)=>s+e.mhp-e.hp,0)*10)/10]}"""
with sync_playwright() as p:
    b,g=page(p);X=g.evaluate;X("self.__stop=1;Math.random=()=>.5")
    r=[X(f"({M})('rabbit',{l},5)") for l in (2,3,5)];chk('月兔 2 級跳一下、3 級跳兩下',r[0][0]==1 and r[1][0]==2 and r[1][1]>r[0][1],r)
    r=[X(f"({M})('fort',{l},5)") for l in (2,3)];chk('小將軍 3 級多一發煙火彈',r[1][1]>r[0][1]*1.3,r)
    for k in('king','ice','thunder','lion','dragon','cedar'):
        r=[X(f"({M})('{k}',{l},3)")[1] for l in (2,3)];chk(k+' 3 級新招有多打到',r[1]>r[0]*1.25,r)
    chk('5 級才換造型',X("Object.keys(__t.pals).map(k=>[4,5].map(l=>{__t.P.bx[k]=__t.BLV[l-1];return __t.palLook(k)}))")==[[0,1]]*8)
    chk('換上、換回都正常',X("(()=>{const t=__t,o=[];for(const x of[0,40,0,300]){t.P.bx.rabbit=x;t.P.buddy='rabbit';t.start();t.step(.016);t.draw(.016);o.push(t.S.children.includes(t.pals.rabbit)&&t.pals.rabbit.visible)}return o.every(Boolean)})()"))
    chk('結算文字',X("[__t.palGain('fort',2,3,7),__t.palGain('fort',4,5,7),__t.palGain('lion',2,3,7)]")==['升到 <b>3 級</b>！招式傷害 ＋24%，學會「煙火彈」','升到 <b>5 級</b>！招式傷害 ＋48%，換上「凱旋戰袍」','升到 <b>3 級</b>！招式傷害 ＋21%，學會「回馬獅」'],X("[__t.palGain('fort',2,3,7),__t.palGain('fort',4,5,7),__t.palGain('lion',2,3,7)]"))
    for k in X('Object.keys(__t.pals)'): chk(k+' 連打王到結束不出錯',X(f"(()=>{{const t=__t,P=t.P;P.buddy='{k}';P.bx.{k}=300;for(let n=0;n<4;n++){{t.start();const G=t.G;G.x=0;G.z=6;G.lit=3;t.bossIn();for(let i=0;i<260;i++){{G.hp=G.mhp;t.step(.016)}}G.boss.hp=3;G.palT=0;G.pal.x=G.boss.x+1;G.pal.z=G.boss.z+3;for(let i=0;i<400;i++){{G.hp=G.mhp;t.step(.016);if(t.mode=='pick')t.choose(0)}}}}return t.mode}})()") is not None)
    print(ERR);b.close()
