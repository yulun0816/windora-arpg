from t import *
import json,statistics as st
BOT=r"""(sk)=>{const t=__t;self.__stop=1;const he=sk.he||'feng',DST={feng:4,tan:2.2,yu:4.6,dong:2.7,yan:2.1,mo:3.6,ou:5}[he],NR={feng:2.2,tan:1.4,yu:2.4,dong:1.5,yan:1.3,mo:2,ou:2.6}[he];t.P.hero=he;if(sk.map){t.P.win=[1,1,1];t.P.win1=[1,1,1];t.P.win2=[1,1,1];t.P.win3=[1,1,1,0,1];t.P.win4=[1,1,1,0,1];t.P.win5=[1,1,1,0,1];t.P.win6=[1,1,1,0,1];if(t.world.id!=sk.map)t.setMap(sk.map)}else if(t.world.id)t.setMap(0);t.P.diff=sk.d||0;if(sk.d==3){t.P.win=[1,1,1];t.P.deep=[0,0,0]}t.P.bag.length=0;t.P.eq={};t.P.gid=9;if(sk.gr>=0)for(const s of['hat','fan','cape','charm'])t.addItem({k:s+(Math.random()*(s=='hat'?2:4)|0),r:sk.gr,p:sk.gp||0});if(sk.kit){t.P.bag.length=0;t.P.eq={};for(const k of sk.kit)t.addItem({k,r:sk.gr,p:sk.gp||0})}for(const k in t.P.tr)t.P.tr[k]=sk.tr||0;if(t.RULES)t.DAY=sk.day?{k:1,rule:sk.day,map:sk.map||0,di:sk.d}:null;t.start();if(sk.bd!=null){t.G.bd=sk.bd=='none'?null:sk.bd;t.G.bl=sk.bl||1}const inp=t.inp;let fz='',ft=null;
// 選卡：rand 亂選、best 挑強的、fuse 一心湊合體技（會用換一批）
const O1=['multi','dmg','rate','torn','bolt','split','lan','pop','big','still','pal','trail','heal','ward','cold','dash','move'];
const choose=G=>{const m=sk.pk||'rand';if(G.offRare||m=='rand')return Math.random()*G.offer.length|0;const go=()=>{let b=0,q=-1e9;G.offer.forEach((k,i)=>{let v=-O1.indexOf(k)*.05;if(m=='fuse'&&!G.fus&&t.FUSE){const f=Object.values(t.FUSE).find(f=>f[0]==k||f[1]==k);if(f&&(G.up[k]||0)<2)v+=2+(G.up[k]||0)+2*(G.up[f[0]==k?f[1]:f[0]]||0)}if(v>q){q=v;b=i}});return[b,q]};let r=go();if(m=='fuse'&&t.FUSE&&!G.fus&&G.rr>0&&r[1]<(G.lv<3?1:2.9)){t.reroll();r=go()}return r[0]};
let n=0,dec=0,ph={l:[],b:0};const DT=1/60;
while(n++<60*(sk.d==3?1800:600)&&t.mode!='end'){const G=t.G;if(t.mode=='camp'){(ph.w||=[]).push([G.dc,G.t|0,G.lv,+(G.hp/G.mhp).toFixed(2)]);G.pickAt=-1e9;t.campGo(!(sk.home&&G.dc>=sk.home));continue}if(t.mode=='pick'){t.choose(choose(G));if(G.fus&&!fz){fz=G.fus;ft=[G.lit,G.boss?1:0,G.lv]}continue}
 if(!ph.l[G.lit])ph.l[G.lit]=G.t|0;if(G.boss&&!ph.b)ph.b=G.t|0;
 if(--dec<=0){dec=sk.re*60*(0.7+Math.random()*.6)|0;const b=G.boss;let best=-1e9,bx=0,bz=0,dang0=0;let goal=null;
  if(G.en){}else if(!t.E.length&&!b){let q=99;t.LAMPS.forEach((l,i)=>{if(!t.world.zones[i].lit.visible){const d=Math.hypot(l[0]-G.x,l[1]-G.z);if(d<q){q=d;goal=l}}})}
  else if(G.fight<0&&!b){let q=99;t.LAMPS.forEach((l,i)=>{if(!t.world.zones[i].lit.visible){const d=Math.hypot(l[0]-G.x,l[1]-G.z);if(d<q){q=d;goal=l}}})}
  for(let i=0;i<=16;i++){const a=i/16*6.283,m=i==16?0:1,x=G.x+Math.cos(a)*2*m,z=G.z+Math.sin(a)*2*m;let s=Math.random()*sk.nz,dg=0;
   for(const Z of t.Z){if(Z.zap){const X=Math.sin(Z.a),Y=Math.cos(Z.a);if(Math.abs((x-Z.x)*Y-(z-Z.z)*X)<1.15)dg+=12}else if(Z.line){const L=Math.hypot(x-Z.x,z-Z.z),r=Z.m.rotation.y,cx=Z.x+Math.sin(r)*L,cz=Z.z+Math.cos(r)*L;if(Math.hypot(x-cx,z-cz)<(Z.wd?Z.wd/2+.6:1))dg+=Z.wd?13:8}else{const q=Math.hypot(x-Z.x,z-Z.z);if(q<Z.r+.5&&!(Z.ri&&q<Z.ri-.4))dg+=14}}for(const e of t.E)if(e.k=='spark'&&e.mate&&e.ph>e.mate.ph&&e.bm>1.3){const m=e.mate,L=Math.hypot(m.x-e.x,m.z-e.z)||1,q=Math.max(0,Math.min(1,((x-e.x)*(m.x-e.x)+(z-e.z)*(m.z-e.z))/(L*L)));if(L<8&&Math.hypot(x-e.x-(m.x-e.x)*q,z-e.z-(m.z-e.z)*q)<1.1)dg+=9}
   if(sk.see)for(const B of t.B)for(const q of[.15,.3,.45])if(Math.hypot(x-B.x-B.vx*q,z-B.z-B.vz*q)<1)dg+=5;for(const B of t.RK||[])if(!B.own)for(const q of[.1,.25,.4])if(Math.hypot(x-B.x-Math.sin(B.a)*B.s*q,z-B.z-Math.cos(B.a)*B.s*q)<1)dg+=5;for(const o of t.FO||[])if(o.st&&!o.own){const D=Math.hypot(x-o.x,z-o.z),q=Math.atan2(x-o.x,z-o.z)-o.ta;if(D<14&&Math.cos(q)>.9)dg+=4}for(const T of t.TRN||[])if(!T.own&&T.w<=0&&Math.abs((x-T.x)*Math.cos(T.a)-(z-T.z)*Math.sin(T.a))<1.7)dg+=12;
   for(const w of t.W){const D=Math.hypot(x-w.x,z-w.z),q=Math.atan2(x-w.x,z-w.z)-w.a,safe=Math.abs(Math.atan2(Math.sin(q),Math.cos(q)))<t.GAP-.12;if(!safe&&D>w.r-.5&&D<w.r+2.4)dg+=9;if(!safe&&w.w>0)dg+=3}
   for(const f of t.F)if(Math.hypot(x-f.x,z-f.z)<f.r+.4)dg+=7;const cb=t.G.boss;if(cb&&cb.st=='charge'&&cb.ph%2){const L=(x-cb.x)*Math.sin(cb.ca)+(z-cb.z)*Math.cos(cb.ca),c=Math.abs((x-cb.x)*Math.cos(cb.ca)-(z-cb.z)*Math.sin(cb.ca));if(L>-1&&L<14&&c<2.8)dg+=14}for(const e of t.E)if((e.k=='snow'||e.k=='marble'||e.k=='crab'||e.k=='helm')&&e.st==2){const L=(x-e.x)*e.ax+(z-e.z)*e.az,c=Math.abs((x-e.x)*e.az-(z-e.z)*e.ax);if(L>-.5&&L<7&&c<e.r*(e.gr||1)+.7)dg+=9}
   let nd=99;for(const e of t.E){const d=Math.hypot(e.x-x,e.z-z);nd=Math.min(nd,d);if(d<NR)dg+=(NR+.2-d)*4}if(b){const d=Math.hypot(b.x-x,b.z-z);nd=Math.min(nd,d-1.5);if(d<3.6)dg+=(3.8-d)*4}
   s-=dg;if(nd<90)s-=Math.abs(nd-DST)*(b||G.en||G.fight>=0?1.2:.4);if(goal)s-=Math.hypot(goal[0]-x,goal[1]-z)*1.1;for(const o of t.O){const d=Math.hypot(o.x-x,o.z-z);if(d<5)s+=(5-d)*.12}
   if(Math.hypot(x,z)>19)s-=6;for(const q of t.solids)if(Math.hypot(q[0]-x,q[1]-z)<q[2]+.5)s-=5;if(i==16)dang0=dg;if(s>best){best=s;bx=Math.cos(a)*m;bz=Math.sin(a)*m}}
  inp.x=bx;inp.z=bz;if(dang0>7&&Math.random()<sk.dash)t.dash(bx,bz);if((t.E.filter(e=>Math.hypot(e.x-G.x,e.z-G.z)<7).length>2||b&&b.hit)&&Math.random()<sk.torn||sk.day=='torn'&&t.E.length&&G.tCd<=0)t.torn();if(sk.day=='dash'&&Math.random()<sk.dash*.5&&t.E.length)t.dash(bx,bz)}
 t.step(DT)}
const G=t.G;return{dc:G.dc,dw:G.dw,w:ph.w,fus:fz,ft,loot:G.loot.length,luck:t.P.luck,win:!!G.win,t:G.t|0,lit:G.lit,l:ph.l,boss:ph.b,lv:G.lv,k:G.kills,hurt:G.taken|0,bh:G.boss?+(G.boss.hp/G.boss.mhp).toFixed(2):null}}"""
SK={'新手':{'re':.42,'nz':5,'see':0,'dash':.12,'torn':.3},'一般':{'re':.25,'nz':2,'see':1,'dash':.4,'torn':.6},'高手':{'re':.1,'nz':.5,'see':1,'dash':.9,'torn':1}}
if __name__=='__main__':
  # 局數、難度（0 普通 1 困難 2 噩夢）、每項修行幾級、夥伴（none rabbit king）、夥伴等級、地圖（0 平溪村 1 冰雪村莊）、整套裝備稀有度（-1 沒穿）、強化
  n,d,tr=[int(x) for x in (sys.argv[1:4]+['12','0','0'][len(sys.argv[1:4]):])][:3];bd=sys.argv[4] if len(sys.argv)>4 else 'rabbit';bl=int(sys.argv[5]) if len(sys.argv)>5 else 1;mp=int(sys.argv[6]) if len(sys.argv)>6 else 0;gr=int(sys.argv[7]) if len(sys.argv)>7 else -1;gp=int(sys.argv[8]) if len(sys.argv)>8 else 0;print('裝備',gr,gp,'地圖',mp,'難度',d,'修行',tr,'夥伴',bd,bl)
  with sync_playwright() as p:
    b,g=page(p)
    for k,s in SK.items():
      r=[g.evaluate(BOT,{**s,'d':d,'tr':tr,'bd':bd,'bl':bl,'map':mp,'gr':gr,'gp':gp}) for _ in range(n)];w=[x for x in r if x['win']];m=lambda q,L=r:round(st.median([x[q] for x in L])) if L else '-'
      print(k,'贏',len(w),'/',n,'時間',m('t'),'贏時',m('t',w),'王開始',m('boss'),'等級',m('lv'),'打倒',m('k'),'受傷',m('hurt'),'掉寶',m('loot'),'輸在',[(x['lit'],x['bh']) for x in r if not x['win']][:9],'燈',r[0]['l'])
    print(ERR[:4]);b.close()
