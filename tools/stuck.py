# 怪會不會被燈塔旁的燈柱、房子卡住：每座燈塔旁放小風，怪從 16 個方向走過來，算 7 秒內走不到的比例
from t import *
J=r"""(m)=>{const t=__t;self.__stop=1;for(const k of['win','win1','win2','win3','win4','win5','win6'])t.P[k]=[1,1,1,0,1];t.setMap(m);t.P.diff=0;t.start();const G=t.G;let bad=0,n=0,where={};
for(const L of t.LAMPS)for(const[px,pz]of[[0,2.6],[2.6,0],[-2.6,0],[0,-2.6]])for(let i=0;i<16;i++){const a=i/16*6.283,x=L[0]+Math.sin(a)*7,z=L[1]+Math.cos(a)*7,X=L[0]+px,Z=L[1]+pz;if(Math.hypot(x,z)>19.5||Math.hypot(X,Z)>19.5||t.solids.some(q=>Math.hypot(q[0]-x,q[1]-z)<q[2]+.9||Math.hypot(q[0]-X,q[1]-Z)<q[2]+.45))continue;
 t.E.slice().forEach(e=>{e.hp=0});t.E.length=0;const e=t.spawn('cloud',x,z);e.born=0;e.hp=e.mhp=1e9;let ok=0;for(let k=0;k<420&&!ok;k++){G.x=X;G.z=Z;G.vx=G.vz=0;G.hp=G.mhp=1e6;G.inv=9;G.fight=-1;G.lit=3;G.late.length=0;G.boss=null;e.kx=e.kz=0;e.t=9;e.st=0;t.step(1/60);if(t.mode!='play')t.choose(0);t.K.forEach(b=>b.l=0);if(Math.hypot(e.x-X,e.z-Z)<1.75)ok=1}
 n++;if(!ok){bad++;const k=t.LAMPS.indexOf(L);where[k]=(where[k]||0)+1}}
return[n,bad,where]}"""
if __name__=='__main__':
    with sync_playwright() as p:
        b,g=page(p);tot=0
        for m in range(7):
            r=g.evaluate(J,m);tot+=r[1];print('地圖',m,'走不到',r[1],'/',r[0],r[2])
        print('✓' if tot<6 else '✗','怪不會卡住（舊版 95 次，剩下的都在夜市打得壞的攤車旁）',tot,ERR[:3]);b.close()
