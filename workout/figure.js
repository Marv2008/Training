/* ---------- moving figure: a small 3D mannequin that shows each exercise ----------
   Metres. x = the figure's left, y = up, z = the way it faces. MOVES says where the hips, feet and hands go;
   knees and elbows are worked out from fixed bone lengths, so a foot or hand that is planted stays planted. */
const FIG=(()=>{
const A=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],D=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],M=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]),U=a=>M(a,1/(len(a)||1)),mix=(a,b,t)=>A(M(a,1-t),M(b,t));
const sin=d=>Math.sin(d*Math.PI/180),cos=d=>Math.cos(d*Math.PI/180),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>.5-.5*Math.cos(Math.PI*clamp(t)),step=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v);},lerp=(a,b,t)=>a+(b-a)*t;
const LEN={thigh:.43,shin:.43,arm:.29,fore:.30,spine:.50,hip:.09,sho:.185};
const BODY=[.95,.91,.92],SHORT=[.17,.13,.15],SHOE=[1,1,1],WORK=[.88,.05,.43],IRON=[.24,.20,.22],STEEL=[.70,.69,.72],PAD=[.27,.20,.24],FRAME=[.46,.40,.43],FLOOR=[1,.80,.89],BACK=[1,.69,.816];

/* mesh */
let V=[],I=[],VB=new Float32Array(0),IB=new Uint16Array(0);
const vert=(p,n,c)=>{V.push(p[0],p[1],p[2],n[0],n[1],n[2],c[0],c[1],c[2]);return V.length/9-1;};
// rings: {c centre, u, v axes, a, b radii}. col(i, cos, sin) gives the colour, cos=1 on the u side.
// This runs about 7,000 times a frame, so it works on plain numbers and keeps its scratch space instead of making small arrays.
const circles={},circle=N=>circles[N]||(circles[N]=Array.from({length:N},(_,j)=>[Math.cos(2*Math.PI*j/N),Math.sin(2*Math.PI*j/N)]));
let P=new Float64Array(6000);
function loft(R,col,N=18){
  const K=R.length,T=circle(N),base=V.length/9,ax=U(D(R[K-1].c,R[0].c));if(P.length<K*N*3)P=new Float64Array(K*N*3);
  let k=0;
  for(let i=0;i<K;i++){const {c,u,v,a,b}=R[i];for(let j=0;j<N;j++){const x=a*T[j][0],y=b*T[j][1];P[k++]=c[0]+(u[0]*x+v[0]*y);P[k++]=c[1]+(u[1]*x+v[1]*y);P[k++]=c[2]+(u[2]*x+v[2]*y);}}
  for(let i=0;i<K;i++){
    const c=R[i].c,row=i*N*3,up=Math.min(i+1,K-1)*N*3,dn=Math.max(i-1,0)*N*3,s=i===0?-1:1;
    for(let j=0;j<N;j++){
      const q=j*3,p=row+q,l=row+(j+1)%N*3,m=row+(j+N-1)%N*3,px=P[p],py=P[p+1],pz=P[p+2];let nx,ny,nz;
      if(i===0||i===K-1){nx=ax[0]*s;ny=ax[1]*s;nz=ax[2]*s;} // the two ends face along the shape
      else{
        const ex=P[up+q]-P[dn+q],ey=P[up+q+1]-P[dn+q+1],ez=P[up+q+2]-P[dn+q+2],fx=P[l]-P[m],fy=P[l+1]-P[m+1],fz=P[l+2]-P[m+2];
        nx=fy*ez-fz*ey;ny=fz*ex-fx*ez;nz=fx*ey-fy*ex;
        const g=(nx*(px-c[0])+ny*(py-c[1])+nz*(pz-c[2])<0?-1:1)/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);nx*=g;ny*=g;nz*=g; // always outwards
      }
      const h=col(i,T[j][0],T[j][1]);V.push(px,py,pz,nx,ny,nz,h[0],h[1],h[2]);
    }
  }
  for(let i=0;i<K-1;i++)for(let j=0;j<N;j++){const a=base+i*N+j,b=base+i*N+(j+1)%N;I.push(a,b,a+N,b,b+N,a+N);}
}
const flat=c=>()=>c;
const capT=[[-1,.02],[-.92,.39],[-.7,.71],[-.38,.92]]; // a rounded end
// limb from a to b. f = the side that muscles bulge to. prof = [t, radius, bulge towards f]
function limb(a,b,f,prof,col,ends=[1,1]){
  const ax=U(D(b,a)),L=len(D(b,a)),v=U(X(ax,f)),u=X(v,ax),R=[],T=[],p0=prof[0],p1=prof[prof.length-1];
  const add=(t,r,o,s)=>{R.push({c:A(A(a,M(ax,t*L+s)),M(u,o)),u,v,a:r,b:r});T.push(t);};
  capT.forEach(([s,k])=>add(p0[0],p0[1]*k,p0[2]||0,s*p0[1]*ends[0]));
  prof.forEach(([t,r,o])=>add(t,r,o||0,0));
  capT.slice().reverse().forEach(([s,k])=>add(p1[0],p1[1]*k,p1[2]||0,-s*p1[1]*ends[1]));
  loft(R,(i,c,s)=>col(T[i],c,s));
}
function ball(c,u,v,w,a,b,h,col,N=20){const R=[];const K=N>24?20:12;for(let i=0;i<=K;i++){const t=Math.PI*i/K,s=Math.max(.02,Math.sin(t));R.push({c:A(c,M(w,-h*Math.cos(t))),u,v,a:a*s,b:b*s});}loft(R,(i,x,y)=>col(-Math.cos(Math.PI*i/K),x,y),N);}
const perp=ax=>{const t=Math.abs(ax[1])>.9?[1,0,0]:[0,1,0],v=U(X(ax,t));return [X(v,ax),v];};
function rod(a,b,r,c,N=16){const ax=U(D(b,a)),[u,v]=perp(ax),q=(p,r)=>({c:p,u,v,a:r,b:r});
  loft([q(a,r),q(b,r)],flat(c),N); // sides, then flat ends
  const V0=V.length/9-2*N;for(let j=0;j<2*N;j++){const k=(V0+j)*9,p=[V[k],V[k+1],V[k+2]],n=U(D(p,j<N?a:b));V[k+3]=n[0];V[k+4]=n[1];V[k+5]=n[2];}
  for(const [p,n] of [[a,M(ax,-1)],[b,ax]]){const o=vert(p,n,c),s=V.length/9;for(let j=0;j<N;j++){const t=2*Math.PI*j/N;vert(A(p,A(M(u,r*Math.cos(t)),M(v,r*Math.sin(t)))),n,c);}for(let j=0;j<N;j++)I.push(o,s+j,s+(j+1)%N);}}
function box(c,ux,uy,uz,h,col){const E=[M(ux,h[0]),M(uy,h[1]),M(uz,h[2])];
  for(let k=0;k<3;k++)for(const s of [1,-1]){const n=M(U(E[k]),s),o=A(c,M(E[k],s)),p=E[(k+1)%3],q=E[(k+2)%3];const i=[[1,1],[-1,1],[-1,-1],[1,-1]].map(([a,b])=>vert(A(o,A(M(p,a),M(q,b))),n,col));I.push(i[0],i[1],i[2],i[0],i[2],i[3]);}}
const cube=(x,y,z,a,b,c,col)=>box([x,y,z],[1,0,0],[0,1,0],[0,0,1],[a,b,c],col);
function dumbbell(c,ax){ax=U(ax);const p=t=>A(c,M(ax,t));rod(p(-.08),p(.08),.016,STEEL);for(const s of [1,-1]){rod(p(.065*s),p(.15*s),.062,IRON,6);rod(p(.15*s),p(.156*s),.03,STEEL,12);}}

/* bones */
let slack=0; // largest distance by which a hand or foot could not reach its target, for the tests
function joint(a,t,l1,l2,pole){
  let d=len(D(t,a)),ax=U(D(t,a));if(d>l1+l2-.0005){slack=Math.max(slack,d-l1-l2);d=l1+l2-.0005;}
  const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x)),f=U(D(pole,M(ax,dot(pole,ax))));
  return {k:A(A(a,M(ax,x)),M(f,h)),e:A(a,M(ax,d)),f};
}
// pose: {hip, lean (degrees forward of upright), nod, foot:[left,right] {a ankle, d toe direction, p knee points to}, hand:[left,right] {g grip, p elbow points to}}
function skeleton(p){
  const d=[0,cos(p.lean),sin(p.lean)],f=[0,-sin(p.lean),cos(p.lean)],S=A(p.hip,M(d,LEN.spine)),J={hip:p.hip,d,f,S,leg:[],arm:[]};
  [1,-1].forEach((s,i)=>{
    const h=A(p.hip,[LEN.hip*s,0,0]),F=p.foot[i],l=joint(h,F.a,LEN.thigh,LEN.shin,F.p);J.leg.push({h,k:l.k,a:l.e,f:l.f,toe:U(F.d)});
    const o=A(A(S,[LEN.sho*s,0,0]),M(d,p.shrug||0)),H=p.hand[i],a=joint(o,H.g,LEN.arm,LEN.fore,H.p);J.arm.push({s:o,e:a.k,g:a.e,f:a.f,grip:H.h});});
  const n=(p.lean-(p.nod||0));J.hd=[0,cos(n),sin(n)];J.hf=[0,-sin(n),cos(n)];return J;
}
function drawBody(J,w,breath=0){
  let side='';const on=(k,c,m)=>w[k]||w[k+side]?[lerp(c[0],WORK[0],m),lerp(c[1],WORK[1],m),lerp(c[2],WORK[2],m)]:c,{d,f,S,hip}=J,x=[1,0,0];
  // trunk: t, half width, half depth, forward shift
  const T=[[-.10,.004,.004,0],[-.095,.10,.075,-.005],[-.06,.145,.105,-.01],[0,.163,.122,-.014],[.06,.158,.115,-.01],[.13,.142,.098,0],[.20,.136,.095,.004],[.28,.15,.106,.006],[.36,.166,.118,.008],[.42,.176,.116,.006],[.47,.178,.102,0],[.505,.168,.084,-.006],[.53,.132,.07,-.01],[.555,.09,.062,-.01],[.58,.058,.056,-.004]];
  loft(T.map(([t,a,b,o],i)=>({c:A(A(hip,M(d,t)),M(f,o+(i>6&&i<11?breath*.004:0)+(t>0&&t<.5?(J.arch||0)*16*t*(.5-t):0))),u:f,v:x,a:b+(i>6&&i<11?breath*.005:0),b:a})),(i,c,s)=>{const t=T[i][0];let k=t<.07?SHORT:BODY;
    if(t<.07)return on('glute',k,step(.05,.5,-c)*step(-.1,-.05,t));
    k=on('chest',k,step(.1,.55,c)*step(.27,.33,t)*(1-step(.45,.5,t)));k=on('abs',k,step(-.1,.45,c)*(1-step(.27,.31,t)));k=on('back',k,step(-.05,.45,-c)*step(.16,.24,t)*(1-step(.46,.52,t)));return k;},28);
  // neck and head
  const n0=A(S,M(d,.03)),hc=A(A(S,M(d,.05)),A(M(J.hd,.128),M(J.hf,.02)));limb(n0,hc,J.hf,[[0,.056],[.4,.05],[.8,.05]],flat(BODY));
  ball(hc,J.hf,x,J.hd,.094,.076,.118,flat(BODY));ball(A(hc,A(M(J.hf,.026),M(J.hd,-.055))),J.hf,x,J.hd,.056,.05,.058,flat(BODY),16); // skull, jaw
  ball(A(hc,A(M(J.hf,-.02),M(J.hd,.026))),U(A(J.hf,M(J.hd,.35))),x,U(A(J.hd,M(J.hf,-.35))),.092,.084,.1,flat(SHORT),40);if(Math.abs(J.hd[1])>.35)ball(A(hc,A(M(J.hf,-.115),M(J.hd,.05))),J.hf,x,J.hd,.045,.045,.045,flat(SHORT),14); // hair and bun
  for(const s of [1,-1])ball(A(hc,A([.078*s,0,0],A(M(J.hf,-.004),M(J.hd,-.018)))),J.hf,x,J.hd,.016,.009,.025,flat(BODY),10); // ears
  ball(A(hc,A(M(J.hf,.094),M(J.hd,-.022))),J.hf,x,J.hd,.016,.011,.02,flat(BODY),10); // nose
  J.leg.forEach((l,i)=>{side=i;
    limb(l.h,l.k,l.f,[[0,.088,-.004],[.15,.088,.004],[.35,.083,.01],[.55,.076,.01],[.6,.075,.009],[.61,.069,.009],[.8,.058,.005],[.93,.054,.002],[1,.05,0]],(t,c,q)=>{let k=t<.605?SHORT:BODY;k=on('inner',k,step(.05,.6,i?-q:q)*step(.04,.2,t)*(1-step(.86,.97,t)));k=on('ham',k,step(-.1,.5,-c)*step(.2,.34,t)*(1-step(.86,.97,t)));return on('quad',on('glute',k,step(.1,.6,-c)*(1-step(.12,.3,t))),step(-.05,.45,c)*step(.04,.2,t)*(1-step(.86,.97,t)));});
    limb(l.k,l.a,l.f,[[0,.05,0],[.12,.052,-.006],[.28,.058,-.014],[.42,.055,-.013],[.62,.043,-.006],[.85,.034,0],[1,.035,0]],(t,c)=>on('calf',BODY,step(-.1,.5,-c)*step(.03,.15,t)*(1-step(.6,.8,t))));
    const u=l.toe,up=U(D([0,1,0],M(u,u[1])).map((v,i)=>v+(Math.abs(u[1])>.95?M(l.f,-1)[i]*0+[0,0,1][i]:0))),q=U(X(up,u)),v2=X(u,q); // shoe
    const sh=(t,h,a,b)=>({c:A(A(l.a,M(u,t)),M(v2,h)),u:v2,v:q,a,b});
    loft([sh(-.075,-.035,.008,.01),sh(-.07,-.035,.032,.028),sh(-.045,-.028,.05,.038),sh(0,-.028,.052,.041),sh(.05,-.04,.04,.044),sh(.1,-.05,.03,.049),sh(.14,-.055,.025,.046),sh(.17,-.06,.02,.034),sh(.182,-.062,.005,.008)],flat(SHOE));});
  J.arm.forEach((a,i)=>{side=i;const b=M(a.f,-1);
    limb(a.s,a.e,b,[[0,.062,0],[.14,.063,0],[.3,.055,.003],[.5,.05,.003],[.75,.043,0],[1,.037,0]],(t,c)=>on('delt',on('tri',on('bi',BODY,step(0,.5,c)*step(.3,.45,t)*(1-step(.8,.95,t))),step(0,.5,-c)*step(.25,.42,t)*(1-step(.8,.95,t))),1-step(.22,.38,t)));
    limb(a.e,a.g,b,[[0,.037,0],[.2,.043,.002],[.4,.04,.001],[.7,.029,0],[.84,.026,0],[.9,.028,0]],t=>on('fore',BODY,step(.02,.12,t)*(1-step(.6,.8,t))));
    const w=U(D(a.g,a.e)),[u,v]=perp(w);
    const G=a.grip?U(D(a.grip,M(w,dot(a.grip,w)))):u,q=X(w,G); // fist closed around the handle, knuckles along it
    ball(A(a.g,M(w,.004)),G,q,w,.047,.034,.043,flat(BODY),16);for(let k=0;k<4;k++)ball(A(a.g,A(M(G,-.032+k*.0213),M(w,.022))),q,G,w,.036,.0125,.021,flat(BODY),10);});
}

/* the exercises. u goes 0 to 1 and back; seq = [target, seconds]. alt = change legs each rep. Checked against the app's own HOW text. */
const both=f=>[f(1),f(-1)],bench=(z0,z1,top,x=0)=>{const cube0=cube;{const cube=(a,...r)=>cube0(a+x,...r);cube(0,top-.035,(z0+z1)/2,.14,.035,(z1-z0)/2,PAD);cube(0,(top-.07)/2+.02,(z0+z1)/2,.03,(top-.07)/2,.03,FRAME);cube(0,.025,(z0+z1)/2,.03,.025,(z1-z0)/2*.86,FRAME);cube(0,.02,z0+.14,.2,.02,.03,FRAME);cube(0,.02,z1-.14,.2,.02,.03,FRAME);}};
const MOVES={
'Barbell back squat':{work:['quad','glute'],says:'Thighs and glutes',yaw:52,seq:[[1,2.2],[1,.35],[0,1.3],[0,.7]],
  pose(u){u=.09+.91*u;const sh=33*sin(90*u),th=90*u,k=[0,.08+LEN.shin*cos(sh),LEN.shin*sin(sh)],hip=[0,k[1]+LEN.thigh*cos(th),k[2]-LEN.thigh*sin(th)];
    // lean just enough to keep the bar over the middle of the foot
    const mid=.045,off=l=>hip[2]+(LEN.spine-.02)*sin(l)-.112*cos(l)-mid;let a=-5,b=60;for(let i=0;i<20;i++){const m=(a+b)/2;off(m)<0?a=m:b=m;}
    const lean=a,d=[0,cos(lean),sin(lean)],f=[0,-sin(lean),cos(lean)],bar=A(A(hip,M(d,LEN.spine-.02)),M(f,-.112));
    return {hip,lean,nod:lean*.65,bar,foot:both(s=>({a:[.155*s,.08,0],d:[.3*s,0,1],p:[lerp(.6,.32,u)*s,0,1]})),hand:both(s=>({h:[1,0,0],g:A(bar,[.33*s,0,0]),p:A(M(d,-1),[.25*s,0,-.25])}))};},
  gear(p){const y=p.bar[1],z=p.bar[2],r=(a,b,q,c,n)=>rod([a,y,z],[b,y,z],q,c,n);r(-.92,.92,.014,STEEL);for(const s of [1,-1]){r(.66*s,.71*s,.18,IRON,32);r(.71*s,.716*s,.12,PAD,32);r(.71*s,.75*s,.03,STEEL);}}},
'Dumbbell bench press':{work:['chest','tri'],says:'Chest and triceps',yaw:64,pitch:20,seq:[[1,2],[1,.25],[0,1.2],[0,.6]],
  pose(u){return {hip:[0,.565,0],lean:-90,nod:4,foot:both(s=>({a:[.21*s,.08,.42],d:[.25*s,0,1],p:[.1*s,1,.3]})),hand:both(s=>({h:[1,0,-.55*s],g:mix([.18*s,1.135,-.47],[.37*s,.70,-.33],u),p:mix([.7*s,-.3,.7],[.7*s,-.75,.6],u)}))};},
  gear(p){bench(-.86,.14,.45);p.hand.forEach(h=>dumbbell(h.g,h.h));}},
'Seated cable row':{work:['back','bi'],says:'Back and biceps',yaw:118,pitch:16,seq:[[1,1.1],[1,1],[0,1.9],[0,.3]],
  pose(u){return {u,hip:[0,.43,0],lean:lerp(5,-4,u),nod:0,foot:both(s=>({a:[.16*s,.36,.82],d:[.1*s,1,.12],p:[.12*s,1,0]})),hand:both(s=>({h:[0,1,0],g:mix([.055*s,.74,.585],[.055*s,.60,.185],u),p:[.42*s,-.5,-1]}))};},
  gear(p){bench(-.2,.3,.32);cube(0,.02,.6,.03,.02,.6,FRAME);box([0,.33,.925],[1,0,0],[0,1,0],[0,0,1],[.27,.15,.012],FRAME); // seat, rail, foot plate
    const h=mix(p.hand[0].g,p.hand[1].g,.5),w=[0,.40,1.17];for(const s of [1,-1])rod([.055*s,h[1]-.06,h[2]],[.055*s,h[1]+.06,h[2]],.014,STEEL);rod([.055,h[1],h[2]+.045],[-.055,h[1],h[2]+.045],.012,STEEL);rod(h,w,.006,STEEL,8);
    rod([-.03,.40,1.2],[.03,.40,1.2],.05,STEEL,20);cube(0,.03,1.36,.26,.03,.17,FRAME);for(const s of [1,-1])cube(.2*s,.58,1.36,.02,.55,.03,FRAME);cube(0,1.13,1.36,.22,.03,.05,FRAME); // pulley and tower
    const up=.38*p.u;for(let i=0;i<9;i++){const lift=i>4?up:0;cube(0,.1+i*.062+lift,1.36,.15,.027,.07,i>4?IRON:PAD);}}},
'Dumbbell reverse lunge':{work:['quad','glute'],says:'Thighs and glutes',yaw:62,alt:true,seq:[[1,2],[1,.3],[0,1.4],[0,.6]],
  pose(u,side){const back=ease(u/.62),low=ease((u-.12)/.88),z=lerp(lerp(0,-.12,back),-.40,low),y=lerp(.936,.545,low),lift=Math.sin(Math.PI*clamp(u/.62))*.05,i=side?1:0,lean=lerp(1,7,low);
    const hip=[0,y,z],foot=both(s=>({a:[.1*s,.08,0],d:[.12*s,0,1],p:[.1*s,.1,1]})),s=i?-1:1,heel=back;
    foot[i]={a:[lerp(.1,.115,back)*s,lerp(.08,.195,heel)+lift,lerp(0,-.86,back)],d:[.08*s,lerp(0,-1.5,heel),1],p:[.08*s,-.5*low,1]};
    const S=A(hip,M([0,cos(lean),sin(lean)],LEN.spine));return {hip,lean,nod:lean,foot,hand:both(s=>({h:[0,0,1],g:A(S,[.235*s,-.575,.03]),p:[.3*s,0,-1]}))};},
  gear(p){p.hand.forEach(h=>dumbbell(A(h.g,[0,-.01,0]),[0,0,1]));}},
'Seated dumbbell shoulder press':{work:['delt','tri'],says:'Shoulders and triceps',yaw:34,pitch:10,seq:[[1,1.3],[1,.3],[0,2],[0,.4]],
  pose(u){return {hip:[0,.565,0],lean:-6,nod:-6,shrug:.035*u,foot:both(s=>({a:[.2*s,.08,.42],d:[.25*s,0,1],p:[.15*s,1,.3]})),hand:both(s=>({h:[1,0,0],g:mix([.36*s,1.10,.06],[.21*s,1.678,-.03],u).map((v,i)=>i?v:v+.05*s*Math.sin(Math.PI*u)),p:[1*s,-.9,.35]}))};},
  gear(p){bench(-.16,.36,.45);const l=-8,d=[0,cos(l),sin(l)],f=[0,-sin(l),cos(l)];box(A([0,.80,-.215],[0,0,0]),[1,0,0],d,f,[.14,.34,.03],PAD);rod([0,.62,-.24],[0,.04,-.36],.022,FRAME);cube(0,.02,-.34,.2,.02,.03,FRAME);p.hand.forEach(h=>dumbbell(h.g,[1,0,0]));}},
'Plank':{work:['abs'],says:'Stomach',yaw:66,pitch:7,hold:4,
  pose(u){const sy=.325,ay=.165,L=LEN.spine+LEN.thigh+LEN.shin-.001,t=Math.asin((sy-ay)/L)*180/Math.PI,lean=90-t,d=[0,cos(lean),sin(lean)],S=[0,sy,.5],hip=A(S,M(d,-LEN.spine)); // one straight line, shoulders to heels
    return {hip,lean,nod:0,breath:u,foot:both(s=>({a:A(A(hip,[LEN.hip*s,0,0]),M(d,-(L-LEN.spine))),d:[0,-1,.12],p:[0,-1,0]})),hand:both(s=>({g:[LEN.sho*s*.8,.042,.5+.295],p:[0,-1,-.05]}))};},
  gear(){cube(0,.004,0,.32,.004,.98,PAD);}},
};

/* drawing */
const cv=document.createElement('canvas');let gl=null,pr,vb,ib,loc={},name='',t0=0,yaw=0,fit=null,held=false,paused=false,raf=0,last=0,box0=null;
const VS='precision mediump float;attribute highp vec3 p;attribute vec3 n,c;uniform highp mat4 m;uniform float sh;uniform vec3 L;varying vec3 N,C,W;void main(){highp vec3 q=p;if(sh>.5)q=vec3(p.x-L.x/L.y*p.y,.009,p.z-L.z/L.y*p.y);gl_Position=m*vec4(q,1.);N=n;C=c;W=q;}';
const FS='precision mediump float;varying vec3 N,C,W;uniform float sh;uniform vec3 L,E,B;void main(){if(sh>.5){gl_FragColor=vec4(.45,.05,.25,.30);return;}if(sh<-.5){float r=length(W.xz-L.xz)/L.y;gl_FragColor=vec4(mix(C,B,smoothstep(.35,1.,r)),1.);return;}vec3 n=normalize(N);if(dot(n,E)<0.)n=-n;float k=max(dot(n,L),0.),s=pow(max(dot(n,normalize(L+E)),0.),28.),r=pow(1.-max(dot(n,E),0.),3.);vec3 c=C*(.34+.12*n.y+.70*k)+.10*s+.16*r;gl_FragColor=vec4(c,1.);}';
function start(){
  if(gl)return true;gl=cv.getContext('webgl',{antialias:true,stencil:true,alpha:false,preserveDrawingBuffer:false});if(!gl)return false;
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;};pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.log('figure: '+gl.getProgramInfoLog(pr));gl=null;return false;}
  gl.useProgram(pr);vb=gl.createBuffer();ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
  ['p','n','c'].forEach((k,i)=>{const a=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12);});
  ['m','sh','L','E','B'].forEach(k=>loc[k]=gl.getUniformLocation(pr,k));gl.enable(gl.DEPTH_TEST);return true;
}
let cur=null;
function phase(m,t){if(m.cycle)return {u:(t/m.cycle)%1,side:m.alt?Math.floor(t/m.cycle)%2:0};if(m.hold)return {u:.5-.5*Math.cos(2*Math.PI*t/m.hold),side:0};const T=m.seq.reduce((s,x)=>s+x[1],0),n=Math.floor(t/T);let r=t-n*T,from=m.seq[m.seq.length-1][0];
  for(const [to,s] of m.seq){if(r<=s)return {u:lerp(from,to,ease(r/s)),side:m.alt?n%2:0};r-=s;from=to;}return {u:from,side:0};}
function mesh(m,u,side){V=[];I=[];const p=m.pose(u,side),J=skeleton(p);J.arch=p.arch;drawBody(J,Object.fromEntries(m.work.map(k=>[k,1])),p.breath||0);if(m.side)for(let i=0;i<V.length;i+=9){const x=V[i],y=V[i+1],a=V[i+3],b=V[i+4];V[i]=-y;V[i+1]=x+m.side;V[i+3]=-b;V[i+4]=a;}m.gear(p);return J;}
const eye=(y,p)=>{const e=[sin(y)*cos(p),sin(p),cos(y)*cos(p)],r=U(X([0,1,0],e));return {e,r,up:X(e,r)};};
function frame(m){ // the part of the room this exercise needs, from this side
  const {r,up}=eye(yaw,m.pitch||13),b=[9,-9,9,-9];for(const s of m.alt?[0,1]:[0])for(const u of m.cycle?[0,.1,.2,.3,.4,.5,.6,.7,.8,.9]:[0,.25,.5,.75,1]){mesh(m,u,s);for(let i=0;i<V.length;i+=9){const p=[V[i],V[i+1],V[i+2]],x=dot(p,r),y=dot(p,up);b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],y);b[3]=Math.max(b[3],y);}}return b;}
function paint(u,side){
  const m=MOVES[name],w=cv.width,h=cv.height;if(!m||!w||!h)return;if(!fit)fit=frame(m);
  const {e,r,up}=eye(yaw,m.pitch||13),b=fit,cx=(b[0]+b[1])/2,pad=Math.min(.2,34*(window.devicePixelRatio||1)/h), // room for the label below the feet
   half=Math.max((b[1]-b[0])/2/(w/h),(b[3]-b[2])/2/(1-pad))*1.05,cy=(b[2]+b[3])/2-half*pad,sx=1/(half*w/h),sy=1/half,z=-.12;
  const mat=[r[0]*sx,up[0]*sy,e[0]*z,0,r[1]*sx,up[1]*sy,e[1]*z,0,r[2]*sx,up[2]*sy,e[2]*z,0,-cx*sx,-cy*sy,0,1];
  mesh(m,u,side);const n=I.length,L=U(A(A(M(r,-.45),[0,1.15,0]),M(U([e[0],0,e[2]]),.6)));
  const o=V.length/9,c=[0,0,0];let lo=9,hi=-9,l2=9,h2=-9;for(let i=0;i<V.length;i+=9){lo=Math.min(lo,V[i]);hi=Math.max(hi,V[i]);l2=Math.min(l2,V[i+2]);h2=Math.max(h2,V[i+2]);}c[0]=(lo+hi)/2;c[2]=(l2+h2)/2;const R=1.7;
  for(const [a,q] of [[-1,-1],[1,-1],[1,1],[-1,1]])vert([c[0]+a*R,0,c[2]+q*R],[0,1,0],FLOOR);I.push(o,o+1,o+2,o,o+2,o+3);
  gl.viewport(0,0,w,h);gl.clearColor(...BACK,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT|gl.STENCIL_BUFFER_BIT);
  if(VB.length<V.length)VB=new Float32Array(V.length*1.2|0);if(IB.length<I.length)IB=new Uint16Array(I.length*1.2|0);VB.set(V);IB.set(I);gl.bufferData(gl.ARRAY_BUFFER,VB.subarray(0,V.length),gl.DYNAMIC_DRAW);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,IB.subarray(0,I.length),gl.DYNAMIC_DRAW);
  gl.uniformMatrix4fv(loc.m,false,mat);gl.uniform3fv(loc.E,e);gl.uniform3fv(loc.B,BACK);
  gl.uniform1f(loc.sh,-1);gl.uniform3f(loc.L,c[0],R,c[2]);gl.drawElements(gl.TRIANGLES,6,gl.UNSIGNED_SHORT,n*2);
  gl.uniform3fv(loc.L,L);gl.uniform1f(loc.sh,1);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.STENCIL_TEST);gl.stencilFunc(gl.EQUAL,0,255);gl.stencilOp(gl.KEEP,gl.KEEP,gl.INCR);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);
  gl.disable(gl.STENCIL_TEST);gl.disable(gl.BLEND);gl.uniform1f(loc.sh,0);gl.drawElements(gl.TRIANGLES,n,gl.UNSIGNED_SHORT,0);
}
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function size(){const d=Math.min(2,window.devicePixelRatio||1),w=Math.round(cv.clientWidth*d),h=Math.round(cv.clientHeight*d);if(w!==cv.width||h!==cv.height){cv.width=w;cv.height=h;return true;}}
function loop(now){
  raf=0;if(!cv.isConnected||!name)return; // stops by itself when the screen changes
  if(now-last>=30){const dt=last?Math.min(100,now-last):0;last=now;if(!paused)t0+=dt/1000;const b=cv.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight){const z=size(),p=phase(MOVES[name],t0),k=[name,p.u,p.side,yaw].join();if(z||k!==cur){cur=k;paint(p.u,p.side);}}}
  raf=requestAnimationFrame(loop);
}
const flipPause=()=>{paused=!paused;FIG.onpause?.(paused);};
let drag=null;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:yaw,far:0};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.far=Math.max(drag.far,Math.abs(d));if(drag.far>5){yaw=drag.y-d*.6;fit=null;}});
cv.addEventListener('pointerup',()=>{if(drag&&drag.far<=5)flipPause();drag=null;});
cv.addEventListener('pointercancel',()=>{drag=null;});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;name='';});cv.addEventListener('webglcontextrestored',()=>{if(cv.parentNode&&FIG.last)FIG.show(cv.parentNode,FIG.last);});
cv.style.touchAction='pan-y';cv.setAttribute('role','img');
return {toggle:flipPause,MOVES,kit:{skeleton,perp,both,mix,add:A,sub:D,mul:M,unit:U,lerp,ease,clamp,sin,cos,LEN,rod,box,cube,ball,limb,dumbbell,bench,flat,IRON,STEEL,PAD,FRAME,SHOE,SHORT,BODY,WORK},has:n=>!!MOVES[n],
  // puts the figure in el. The same exercise carries on where it was.
  show(el,n){FIG.last=n;cur=null;if(!MOVES[n]||!start())return false;if(n!==name){name=n;t0=0;yaw=MOVES[n].yaw;fit=null;paused=still();if(paused)t0=MOVES[n].seq?MOVES[n].seq[0][1]:(MOVES[n].cycle||0)*.4;}
    cv.setAttribute('aria-label','Moving figure: '+n+'. Tap to pause, drag sideways to turn.');el.prepend(cv);FIG.onpause?.(paused);last=0;if(!raf)raf=requestAnimationFrame(loop);return true;},
  // for tests and stills
  at(n,u,side=0,y){start();name=n;yaw=y===undefined?MOVES[n].yaw:y;fit=null;size();slack=0;paint(u,side);},
  bones(n,u,side=0){slack=0;const p=MOVES[n].pose(u,side),J=skeleton(p);return {...J,pose:p,slack};},canvas:cv,ok:()=>{try{return !!start();}catch(e){return false;}}};
})();
/* ---------- the rest of the strength exercises, for figure.js ---------- */
{const {skeleton,both,mix,add,sub,mul,unit,lerp,ease,clamp,sin,cos,LEN,rod,box,cube,ball,limb,dumbbell,bench,flat,IRON,STEEL,PAD,FRAME,SHORT}=FIG.kit,M=FIG.MOVES,WOOD=[.60,.45,.28],PI=Math.PI;
const dir=l=>[0,cos(l),sin(l)],front=l=>[0,-sin(l),cos(l)],ARM=LEN.arm+LEN.fore-.006,top=(hip,l)=>add(hip,mul(dir(l),LEN.spine));
// hips over planted feet from the shin and thigh angles; also the knee, seen from the side
const legs=(sh,th)=>{const k=[0,.08+LEN.shin*cos(sh),LEN.shin*sin(sh)];return {k,hip:[0,k[1]+LEN.thigh*cos(th),k[2]-LEN.thigh*sin(th)]};};
const feet=(w,toe,out=toe)=>both(s=>({a:[w*s,.08,0],d:[toe*s,0,1],p:[out*s,0,1]}));
const squat=u=>{u=.09+.91*u;return legs(33*sin(90*u),90*u);};
// a straight arm hanging in front of the legs, touching them all the way: returns [y, z]
function hang(S,g,dx,gap){const at=y=>{const {k,hip}=g;return y>k[1]?lerp(k[2]+.055,hip[2]+.09,clamp((y-k[1])/(hip[1]-k[1]))):lerp(.045,k[2]+.055,clamp((y-.08)/(k[1]-.08)));};let y=S[1]-.5;
  for(let i=0;i<12;i++){const z=at(y)+gap-S[2];y=S[1]-Math.sqrt(Math.max(.01,ARM*ARM-dx*dx-z*z));}return [y,at(y)+gap];}
const barbell=(y,z,r=.18,half=.92)=>{rod([-half,y,z],[half,y,z],.014,STEEL);for(const s of [1,-1]){rod([.66*s,y,z],[.71*s,y,z],r,IRON,32);rod([.71*s,y,z],[.716*s,y,z],r*.66,PAD,32);rod([.71*s,y,z],[.75*s,y,z],.03,STEEL);}};
const bell=(g,d,k=1)=>{d=unit(d);const c=add(g,mul(d,.155*k));ball(c,[1,0,0],unit([0,d[2],-d[1]]),d,.098*k,.098*k,.095*k,flat(IRON));for(const s of [1,-1])rod(add(g,[.055*s,0,0]),add(c,[.06*s,0,0]),.015,STEEL,10);rod(add(g,[-.06,0,0]),add(g,[.06,0,0]),.016,STEEL,10);};
// the Marcy's frame and weight stack. z = distance in front, or to the figure's left when side is true
function marcy(z,h,lift,side){const c=(x,y,q,a,b,d,col)=>side?cube(q,y,x,d,b,a,col):cube(x,y,q,a,b,d,col);c(0,.03,z,.26,.03,.17,FRAME);for(const s of [1,-1])c(.2*s,h/2,z,.02,h/2,.03,FRAME);c(0,h-.02,z,.22,.03,.05,FRAME);
  for(let i=0;i<9;i++)c(0,.1+i*.062+(i>4?lift:0),z,.15,.027,.07,i>4?IRON:PAD);}
const pulley=(p,side)=>side?rod(add(p,[0,0,-.03]),add(p,[0,0,.03]),.05,STEEL,20):rod(add(p,[-.03,0,0]),add(p,[.03,0,0]),.05,STEEL,20);
const cable=(a,b)=>rod(a,b,.006,STEEL,8);
const seated=w=>both(s=>({a:[w*s,.08,.42],d:[.25*s,0,1],p:[.15*s,1,.3]}));
const forearm=(E,a,x)=>{const dx=x-E[0],r=Math.sqrt(Math.max(.01,LEN.fore**2-dx*dx));return [x,E[1]-r*cos(a),E[2]+r*sin(a)];};

M['Goblet squat']={work:['quad','glute'],says:'Thighs and glutes',yaw:44,seq:[[1,2.2],[1,.35],[0,1.3],[0,.6]],
  pose(u){const g=squat(u),lean=lerp(1,27,ease(u)),S=top(g.hip,lean),c=add(S,[0,-.13,.215]);return {hip:g.hip,lean,nod:lean*.8,c,foot:feet(.17,.34,lerp(.65,.42,u)),hand:both(s=>({h:[0,1,0],g:add(c,[.045*s,.03,0]),p:[.25*s,-1,.1]}))};},
  gear(p){dumbbell(p.c,[0,1,0]);}};

M['Barbell bench press (safeties set)']={work:['chest','tri'],says:'Chest and triceps',yaw:60,pitch:20,seq:[[1,2],[1,.25],[0,1.2],[0,.6]],
  pose(u){const bar=mix([0,1.125,-.49],[0,.715,-.36],u);return {bar,hip:[0,.565,0],lean:-90,nod:4,foot:both(s=>({a:[.21*s,.08,.42],d:[.25*s,0,1],p:[.1*s,1,.3]})),hand:both(s=>({h:[1,0,0],g:[.30*s,bar[1],bar[2]],p:[.8*s,-.7,.6]}))};},
  gear(p){bench(-.86,.14,.45);barbell(p.bar[1],p.bar[2],.115,.86);for(const s of [1,-1]){cube(.54*s,.62,-.86,.03,.62,.03,FRAME);cube(.54*s,.63,-.50,.025,.03,.36,STEEL);cube(.54*s,.02,-.6,.03,.02,.38,FRAME);}cube(0,.05,-.95,.54,.03,.03,FRAME);}};

M['Split squat (hold rack upright)']={work:['quad','glute'],says:'Thighs and glutes',yaw:62,seq:[[1,2],[1,.3],[0,1.4],[0,.5]],
  pose(u){const hip=[0,lerp(.79,.545,u),lerp(-.38,-.40,u)],lean=lerp(1,5,u),S=top(hip,lean);return {hip,lean,nod:lean,foot:[{a:[.1,.08,0],d:[.12,0,1],p:[.1,.1,1]},{a:[-.115,.195,-.86],d:[-.08,-1.5,1],p:[-.08,-.5,1]}],
    hand:[{h:[0,0,1],g:add(S,[.24,-.565,.06]),p:[.3,0,-1]},{h:[0,1,0],g:[-.46,1.12,-.16],p:[-.5,-1,-.4]}]};},
  gear(){cube(-.46,.78,-.16,.028,.78,.028,FRAME);cube(-.46,.02,-.25,.04,.02,.4,FRAME);}};

M['Plank with shoulder taps']={work:['abs','delt'],says:'Stomach and shoulders',yaw:62,pitch:9,alt:true,seq:[[1,.6],[1,.35],[0,.6],[0,.35]],
  pose(u,side){const sy=.627,ay=.165,L=1.352,t=Math.asin((sy-ay)/L)*180/PI,lean=90-t,d=dir(lean),S=[0,sy,.55],hip=add(S,mul(d,-LEN.spine)),i=side?1:0;
    const hand=both(s=>({g:[.185*s,.042,.55],p:[.25*s,0,-1],h:[1,0,0]})),s=i?-1:1;hand[i]={g:add(mix(hand[i].g,[-.12*s,sy-.10,.60],u),[0,0,.06*Math.sin(PI*u)]),p:[.6*s,-1,.1],h:[1,0,0]};
    return {hip,lean,nod:0,foot:both(s=>({a:add(add(hip,[.155*s,0,0]),mul(d,-.8555)),d:[0,-1,.12],p:[0,-1,0]})),hand};},
  gear(){cube(0,.004,0,.36,.004,1.0,PAD);}};

const hinge=(u,low)=>{const g=legs(lerp(2,low.sh,u),lerp(3,low.th,u)),lean=lerp(0,low.lean,u);return {g,lean,S:top(g.hip,lean)};};
const RDL={sh:5,th:40,lean:68};
M['Dumbbell Romanian deadlift']={work:['ham','glute'],says:'Hamstrings and glutes',yaw:112,seq:[[1,2.4],[1,.4],[0,1.3],[0,.6]],
  pose(u){const {g,lean,S}=hinge(u,RDL),[y,z]=hang(S,g,.02,.07);return {hip:g.hip,lean,nod:lean*.35,foot:feet(.10,.1),hand:both(s=>({h:[1,0,0],g:[.205*s,y,z],p:[.3*s,.2,-1]}))};},gear(p){p.hand.forEach(h=>dumbbell(h.g,[1,0,0]));}};
M['Barbell Romanian deadlift']={work:['ham','glute'],says:'Hamstrings and glutes',yaw:114,seq:[[1,2.4],[1,.4],[0,1.3],[0,.6]],
  pose(u){const {g,lean,S}=hinge(u,RDL),[y,z]=hang(S,g,.065,.018);return {bar:[0,y,z],hip:g.hip,lean,nod:lean*.35,foot:feet(.10,.1),hand:both(s=>({h:[1,0,0],g:[.25*s,y,z],p:[.3*s,.2,-1]}))};},gear(p){barbell(p.bar[1],p.bar[2],.16);}};
M['Barbell deadlift from floor']={work:['ham','glute','back'],says:'Hamstrings, glutes and back',yaw:116,seq:[[1,1.8],[1,.5],[0,2],[0,.7]],
  pose(u){const v=1-u,g=legs(lerp(1,15,v),lerp(2,71,v)),lean=70*Math.pow(v,.75),S=top(g.hip,lean),[y,z]=hang(S,g,.085,.018);return {bar:[0,y,z],hip:g.hip,lean,nod:lean*.35,foot:feet(.12,.15,.2),hand:both(s=>({h:[1,0,0],g:[.27*s,y,z],p:[.3*s,.2,-1]}))};},gear(p){barbell(p.bar[1],p.bar[2],.21);}};

M['Lat pulldown']={work:['back','bi'],says:'Back and biceps',yaw:128,pitch:12,seq:[[1,1.3],[1,.4],[0,2.2],[0,.3]],
  pose(u){const lean=lerp(-4,-13,u),hip=[0,.565,0],S=top(hip,lean),low=add(S,add(mul(front(lean),.15),mul(dir(lean),-.05))),bar=mix([0,S[1]+.565,.06],low,u);return {u,bar,hip,lean,nod:-6*(1-u)-6,shrug:.035*(1-u),foot:seated(.17),hand:both(s=>({h:[1,0,0],g:[.40*s,bar[1],bar[2]],p:[.45*s,-1,-.25]}))};},
  gear(p){bench(-.17,.2,.45);marcy(.86,1.98,.5*p.u);cube(0,1.99,.5,.03,.03,.38,FRAME);const w=[0,1.92,.2];pulley(w);cable(w,p.bar);rod([-.5,p.bar[1],p.bar[2]],[.5,p.bar[1],p.bar[2]],.014,STEEL);for(const s of [1,-1])rod([.5*s,p.bar[1],p.bar[2]],[.57*s,p.bar[1]-.05,p.bar[2]],.014,STEEL);
    rod([-.24,.70,.26],[.24,.70,.26],.05,PAD);cube(0,.36,.5,.025,.36,.025,FRAME);cube(0,.70,.40,.025,.02,.12,FRAME);cube(0,.02,.45,.03,.02,.45,FRAME);}};

M['Pull-up (feet-assisted) or pulldown']={work:['back','bi'],says:'Back and biceps',yaw:140,pitch:8,seq:[[1,1.4],[1,.4],[0,2.2],[0,.4]],
  pose(u){const lean=lerp(-2,-9,u),S=[0,lerp(1.362,1.70,u),lerp(-.02,-.13,u)],hip=add(S,mul(dir(lean),-LEN.spine));return {hip,lean,nod:-8*u,shrug:.04*(1-u),foot:both(s=>({a:[.11*s,.38,.10],d:[.1*s,0,1],p:[.15*s,.1,1]})),hand:both(s=>({h:[1,0,0],g:[.36*s,1.95,0],p:[.6*s,-1,-.15]}))};},
  gear(){rod([-.6,1.95,0],[.6,1.95,0],.017,STEEL);for(const s of [1,-1]){cube(.6*s,1.0,0,.03,1.0,.03,FRAME);cube(.6*s,.02,0,.04,.02,.35,FRAME);}cube(0,.15,.14,.26,.15,.19,WOOD);}};

M['Incline dumbbell press']={work:['chest','delt','tri'],says:'Upper chest and shoulders',yaw:58,pitch:14,seq:[[1,2],[1,.25],[0,1.2],[0,.6]],
  pose(u){return {hip:[0,.565,.04],lean:-60,nod:2,foot:both(s=>({a:[.2*s,.08,.44],d:[.25*s,0,1],p:[.12*s,1,.3]})),hand:both(s=>({h:[1,0,-.4*s],g:mix([.18*s,1.39,-.36],[.37*s,.93,-.29],u),p:mix([.7*s,-.6,.5],[.8*s,-1,.25],u)}))};},
  gear(p){bench(-.14,.24,.45);const d=dir(-60),f=front(-60),c=add([0,.565,.04],add(mul(f,-.155),mul(d,.42)));box(c,[1,0,0],d,f,[.14,.40,.03],PAD);rod(add(c,add(mul(f,-.03),mul(d,.12))),[0,.03,-.42],.024,FRAME);cube(0,.02,-.42,.2,.02,.03,FRAME);p.hand.forEach(h=>dumbbell(h.g,h.h));}};

{const anchor=[0,2.0,.25],body=t=>{const lean=-t,d=dir(lean);return {lean,hip:add([0,.095,0],mul(d,.8565)),S:add([0,.095,0],mul(d,.8565+LEN.spine))};},gap=g=>Math.hypot(...sub(g,anchor));
 const hand=(b,u)=>{const reach=add(b.S,mul(unit(sub(anchor,b.S)),.575)),pull=add(b.S,add(mul(front(b.lean),.17),mul(dir(b.lean),-.16)));return mix(reach,pull,u);},R=gap(hand(body(40),0));
M['TRX row']={work:['back','bi'],says:'Back and biceps',yaw:112,pitch:10,seq:[[1,1.2],[1,.6],[0,2],[0,.3]],
  pose(u){let a=0,b=60;for(let i=0;i<24;i++){const m=(a+b)/2;gap(hand(body(m),u))>R?b=m:a=m;}const q=body(a),g=hand(q,u);return {hip:q.hip,lean:q.lean,nod:0,foot:both(s=>({a:[.09*s,.095,0],d:[.1*s,.55,1],p:[.05*s,0,1]})),hand:both(s=>({h:[u<.02?1:.6,0,u*s],g:[lerp(.10,.19,u)*s,g[1],g[2]],p:[.25*s,-1,-.8]}))};},
  gear(p){p.hand.forEach(h=>{rod(h.g,anchor,.009,[.85,.68,.2],8);rod(add(h.g,mul(unit(h.h),-.065)),add(h.g,mul(unit(h.h),.065)),.016,PAD);});rod(anchor,add(anchor,[0,.05,0]),.03,STEEL);}};}

M['Leg curl']={work:['ham'],says:'Hamstrings',yaw:100,pitch:18,seq:[[1,1.2],[1,1],[0,3],[0,.3]],
  pose(u){const a=lerp(6,100,u),y=.575;return {a,hip:[0,y,0],lean:90,nod:0,foot:both(s=>({a:[.09*s,y+LEN.shin*sin(a),-LEN.thigh-LEN.shin*cos(a)],d:[0,-cos(a),-sin(a)],p:[0,-1,-.01]})),hand:both(s=>({h:[0,1,0],g:[.205*s,.40,.70],p:[1*s,-.6,-.2]}))};},
  gear(p){bench(-.38,.86,.45);const c=mix(p.foot[0].a,p.foot[1].a,.5),t=p.foot[0].d,o=add(c,mul(t,-.085)),k=[0,.53,-LEN.thigh],q=add(o,mul(unit(sub(k,c)),.05));rod(add(q,[-.23,0,0]),add(q,[.23,0,0]),.045,PAD);for(const s of [1,-1]){rod(add(q,[.25*s,0,0]),add(k,[.25*s,-.06,0]),.017,FRAME);rod([.25*s,.47,-.43],[.12*s,.40,-.36],.017,FRAME);for(const [z,y] of [[.70,.40]])rod([.205*s,y-.07,z],[.205*s,y+.07,z],.014,FRAME);}}};

{const swing={work:['glute','ham'],says:'Glutes and hamstrings',yaw:108,seq:[[1,.75],[1,.12],[0,.85],[0,.08]],
  pose(u){const v=1-Math.min(1,u*1.25),g=legs(lerp(5,12,v),lerp(10,46,v)),lean=lerp(-2,60,v),S=top(g.hip,lean),a=lerp(-33,82,Math.pow(u,1.15)),r=.551;return {dir:[0,-cos(a),sin(a)],hip:g.hip,lean,nod:lean*.4,foot:feet(.21,.3,.45),hand:both(s=>({h:[1,0,0],g:[.035*s,S[1]-r*cos(a),S[2]+r*sin(a)],p:[.6*s,-.4,-.6]}))};},
  gear(p){bell(mix(p.hand[0].g,p.hand[1].g,.5),p.dir);}};
M['Kettlebell swing']=swing;M['Kettlebell swing (learn the hinge)']={...swing,seq:[[1,1.1],[1,.15],[0,1.3],[0,.15]]};}

M['Pallof press']={work:['abs'],says:'Core',yaw:-34,pitch:11,seq:[[1,1.1],[1,2],[0,1.1],[0,.5]],
  pose(u){const g=legs(6,10),S=top(g.hip,2),z=lerp(S[2]+.19,S[2]+.54,u);return {u,hip:g.hip,lean:2,nod:0,foot:feet(.19,.15,.3),hand:both(s=>({h:[0,1,0],g:[.03*s,S[1]-.13+.025*s,z],p:[1*s,-.8,-.1]}))};},
  gear(p){const h=mix(p.hand[0].g,p.hand[1].g,.5),w=[.98,h[1],.22];rod(add(h,[0,-.07,0]),add(h,[0,.07,0]),.014,STEEL);marcy(1.15,1.6,.10*p.u,true);pulley(w,true);cable(h,w);cube(1.05,h[1],.22,.08,.02,.02,FRAME);}};

M['Box step-up']={work:['quad','glute'],says:'Thighs and glutes',yaw:-58,pitch:11,seq:[[1,1.5],[1,.5],[0,1.7],[0,.5]],
  pose(u){const z=lerp(.12,.485,u),y=lerp(.895,1.325,u),lean=lerp(14,2,u)+6*Math.sin(PI*u),hip=[0,y,z],S=top(hip,lean),up=ease(u/.72),on=ease((u-.38)/.62),sw=Math.sin(PI*u);
    return {hip,lean,nod:lean*.7,foot:[{a:[.1,lerp(.08,.48,up)+.09*Math.sin(PI*clamp(u*1.05)),lerp(0,.50,on)],d:[.1,-.45*sw,1],p:[.12,.1,1]},{a:[-.1,.48,.50],d:[-.1,0,1],p:[-.12,.1,1]}],hand:both(s=>({h:[0,0,1],g:add(S,[.23*s,-.54,.08+.10*sw*s]),p:[.3*s,0,-1]}))};},
  gear(){cube(0,.20,.60,.32,.20,.21,WOOD);cube(0,.405,.60,.325,.006,.215,[.70,.54,.35]);}};

M['Pec deck fly']={work:['chest'],says:'Chest',yaw:32,pitch:16,seq:[[1,1.3],[1,1],[0,2.2],[0,.3]],
  pose(u){const lean=-3,hip=[0,.565,0],S=top(hip,lean),a=lerp(82,-24,u),E=both(s=>[(LEN.sho+LEN.arm*sin(a))*s,S[1]-.03,S[2]+LEN.arm*cos(a)]);return {a,E,hip,lean,nod:0,foot:seated(.2),hand:E.map((e,i)=>{const s=i?-1:1;return {h:[0,1,0],g:add(e,[0,.295,0]),p:[sin(a)*s,-1,cos(a)]};})};},
  gear(p){bench(-.14,.3,.45);cube(0,.86,-.20,.15,.36,.03,PAD);cube(0,.80,-.30,.035,.80,.035,FRAME);cube(0,1.62,-.18,.24,.03,.05,FRAME);cube(0,.02,-.3,.24,.02,.12,FRAME);
    p.E.forEach((e,i)=>{const s=i?-1:1,t=[-cos(p.a)*s,0,sin(p.a)],r=[sin(p.a)*s,0,cos(p.a)],c=add(e,add([0,.14,0],mul(t,.075)));box(c,t,[0,1,0],r,[.022,.15,.05],PAD);const o=add(c,mul(t,.04)),v=[.185*s,1.62,-.13];rod(add(o,[0,-.1,0]),[o[0],1.62,o[2]],.016,FRAME);rod([o[0],1.62,o[2]],v,.018,FRAME);});}};

M['One-arm dumbbell row']={work:['back','bi'],says:'Back and biceps',yaw:-58,pitch:14,seq:[[1,1.1],[1,.5],[0,1.8],[0,.3]],
  pose(u){const hip=[0,.895,0],lean=80,S=top(hip,lean);return {hip,lean,nod:12,foot:[{a:[.1,.505,-.40],d:[0,-.05,-1],p:[0,-.3,1]},{a:[-.21,.08,-.04],d:[-.12,0,1],p:[-.1,0,1]}],hand:[{h:[1,0,0],g:[.17,.492,.48],p:[.3,0,-1]},{h:[0,0,1],g:mix([-.235,S[1]-.565,.46],[-.25,.875,.17],u),p:[-.12,1,-.9]}]};},
  gear(p){bench(-.56,.72,.45,.13);dumbbell(p.hand[1].g,[0,0,1]);}};

M['Leg extension']={work:['quad'],says:'Front of the thighs',yaw:62,pitch:12,seq:[[1,1.3],[1,1],[0,2.2],[0,.3]],
  pose(u){const a=lerp(4,82,u),hip=[0,.675,0];return {hip,lean:-8,nod:-8,foot:both(s=>({a:[.09*s,hip[1]-LEN.shin*cos(a),LEN.thigh+LEN.shin*sin(a)],d:[.05*s,sin(a),cos(a)],p:[0,1,.3]})),hand:both(s=>({h:[0,0,1],g:[.24*s,.62,-.02],p:[.4*s,0,-1]}))};},
  gear(p){bench(-.14,.37,.56);const d=dir(-8),f=front(-8);box([0,.94,-.225],[1,0,0],d,f,[.14,.32,.03],PAD);cube(0,.40,-.25,.03,.38,.03,FRAME);cube(0,.02,-.25,.22,.02,.05,FRAME);
    const c=mix(p.foot[0].a,p.foot[1].a,.5),t=p.foot[0].d,k=[0,.60,LEN.thigh+.01],o=add(add(c,mul([0,t[1],t[2]],.082)),mul(unit(sub([0,.675,LEN.thigh],c)),.06));rod(add(o,[-.21,0,0]),add(o,[.21,0,0]),.045,PAD);for(const s of [1,-1]){rod(add(o,[.225*s,0,0]),add(k,[.225*s,0,0]),.016,FRAME);rod(add(k,[.225*s,0,0]),[.12*s,.52,.33],.016,FRAME);rod([.24*s,.62,-.09],[.24*s,.62,.06],.014,STEEL);rod([.24*s,.62,-.09],[.12*s,.53,-.09],.012,FRAME);}}};

M['Dumbbell curl']={work:['bi'],says:'Biceps',yaw:40,seq:[[1,1.2],[1,.3],[0,2],[0,.4]],
  pose(u){const g=legs(3,4),S=top(g.hip,0),a=lerp(13,142,u);return {hip:g.hip,lean:0,nod:0,foot:feet(.12,.15),hand:both(s=>{const E=add(S,[.235*s,-.285,-.015]);return {h:[1,0,0],g:forearm(E,a,lerp(.335,.29,u)*s),p:[.12*s,-.25-u,-1.1+u]};})};},
  gear(p){p.hand.forEach(h=>dumbbell(h.g,[1,0,0]));}};

M['Rope pushdown']={work:['tri'],says:'Back of the arms',yaw:112,pitch:10,seq:[[1,1.1],[1,.5],[0,1.8],[0,.3]],
  pose(u){const g=legs(8,16),lean=9,S=top(g.hip,lean);return {u,hip:g.hip,lean,nod:lean,foot:feet(.12,.15),hand:both(s=>{const E=add(S,[.03*s,-.285,-.01]);return {h:[0,1,-.2],g:forearm(add(E,[LEN.sho*s,0,0]),lerp(112,10,u),lerp(.075,.17,u)*s),p:[.12*s,-.2-1.6*(1-u),-1]};})};},
  gear(p){marcy(.86,1.95,.40*p.u);const w=[0,1.86,.55];cube(0,1.93,.68,.03,.03,.2,FRAME);pulley(w);const h=mix(p.hand[0].g,p.hand[1].g,.5),k=add(h,mul(unit(sub(w,h)),lerp(.20,.17,p.u)));cable(k,w);p.hand.forEach(q=>{rod(q.g,k,.013,[.82,.80,.74],10);const e=add(q.g,mul(unit(sub(q.g,k)),.05));rod(q.g,e,.02,PAD,10);});}};

M['Farmer carry']={work:['fore','back'],says:'Grip, back and core',yaw:40,cycle:1.05,
  pose(u){const st=.13,foot=both(s=>{const q=(u+(s>0?0:.5))%1,sw=q>=.5,w=(q-.5)*2;return {a:[.09*s,.08+(sw?.075*Math.sin(PI*w):0),sw?lerp(-st,st,ease(w)):lerp(st,-st,q*2)],d:[.08*s,sw?-.25*Math.sin(PI*w):0,1],p:[.1*s,.05,1]};}),hip=[0,.918+.004*Math.cos(4*PI*u),0],S=top(hip,2);
    return {u,hip,lean:2,nod:2,foot,hand:both(s=>({h:[0,0,1],g:add(S,[.245*s,-.575,.01]),p:[.3*s,0,-1]}))};},
  gear(p){p.hand.forEach(h=>dumbbell(add(h.g,[0,-.01,0]),[0,0,1]));for(let i=-1;i<3;i++){const z=i*.52-p.u*.52+.0;if(z>-.62&&z<.95)cube(0,.003,z,.34,.003,.02,[.30,.30,.31]);}}};

M['Battle ropes: 20 s on / 40 s off']={work:['delt','fore','abs'],says:'Shoulders, arms and core',yaw:58,pitch:15,cycle:.7,
  pose(u){const g=squat(.45),lean=24,S=top(g.hip,lean),w=s=>Math.sin(2*PI*u+(s>0?0:PI));return {u,hip:[0,g.hip[1]+.01*Math.cos(4*PI*u),g.hip[2]],lean,nod:lean*.8,foot:feet(.2,.3,.45),hand:both(s=>({h:[0,.3,1],g:[.21*s,S[1]-.22+.17*w(s),S[2]+.42-.03*Math.abs(w(s))],p:[.35*s,-1,-.3]}))};},
  gear(p){p.hand.forEach((h,i)=>{const s=i?-1:1,end=[.05*s,.04,1.95];let a=h.g;for(let k=1;k<=16;k++){const t=k/16,b=mix(h.g,end,t);b[1]=Math.max(.03,lerp(h.g[1]-.17*Math.sin(2*PI*p.u+(s>0?0:PI)),.03,Math.pow(t,.6))+.16*(1-t)*Math.sin(2*PI*(p.u-t*1.6)+(s>0?0:PI)));rod(a,b,.02,[.30,.28,.26],8);a=b;}});cube(0,.05,1.98,.12,.05,.05,FRAME);}};

// one slam, then one goblet squat, over and over
M['Slam ball x10 + kettlebell goblet squat x10']={work:['quad','glute','abs'],says:'Whole body',yaw:50,cycle:3.6,alt:true,
  pose(u,side){if(side){const q=.5+.5*Math.cos(2*PI*u),g=squat(q),lean=lerp(1,27,q),S=top(g.hip,lean),c=add(S,[0,-.10,.20]);return {side,c,hip:g.hip,lean,nod:lean*.8,foot:feet(.19,.34,lerp(.65,.45,q)),hand:both(s=>({h:[0,1,0],g:add(c,[.062*s,0,0]),p:[.25*s,-1,.1]}))};}
    // key moments: ball on the floor, overhead, thrown, back down to the ball
    const K=[[0,.95,66,0],[.36,0,-3,1],[.46,0,-5,1],[.60,.38,44,2],[1,.95,66,0]];let i=0;while(i<3&&u>K[i+1][0])i++;const t=ease((u-K[i][0])/(K[i+1][0]-K[i][0])),q=lerp(K[i][1],K[i+1][1],t),lean=lerp(K[i][2],K[i+1][2],t),g=squat(q),S=top(g.hip,lean);let h;
    const R=[()=>[0,.205,.33],()=>[0,S[1]+.55,S[2]+.08],()=>[0,S[1]-.42,S[2]+.33]],arc=i===0||i===2?.20*Math.sin(PI*t):0;h=add(mix(R[K[i][3]](),R[K[i+1][3]](),t),[0,0,arc]);const far=sub(h,S),len=Math.hypot(...far);if(len>.58)h=add(S,mul(far,.58/len));
    const fall=clamp((u-.535)/.09),ball=u<.535?h:u>.93?h:[0,lerp(h[1],.12,fall*fall),lerp(h[2],.33,fall)];if(u>=.625)ball[1]=.12+.06*Math.abs(Math.sin(PI*clamp((u-.625)/.16)))*(u<.785?1:0),ball[2]=.33;
    return {side,c:u>.93?[0,.13,.33]:u<.06?[0,Math.max(.13,h[1]-.03),h[2]]:ball,hip:g.hip,lean,nod:lean*.6,foot:feet(.17,.3,lerp(.65,.45,q)),hand:both(s=>({h:[0,1,0],g:[.125*s,h[1],h[2]],p:[.7*s,-.5,-.4]}))};},
  gear(p){const f=(c,r)=>ball(c,[1,0,0],[0,0,1],[0,1,0],r,r,r,flat([.27,.28,.31]));if(p.side){f([-.62,.12,.1],.12);bell(add(p.c,[0,.02,0]),[0,-1,0],.85);}else{f(p.c,.12);bell([-.62,.235,.1],[0,-1,0]);}}};

M['Rower: 250 m hard / 1 min easy']={work:['quad','back','glute'],says:'Legs, then back',yaw:74,pitch:12,cycle:2.5,
  pose(u){const drive=(a,b)=>ease((u-a)/(b-a)),back=(a,b)=>1-ease((u-a)/(b-a)),leg=u<.45?drive(0,.24):back(.62,.98),bod=u<.45?drive(.12,.32):back(.52,.74),arm=u<.42?drive(.22,.38):back(.42,.58),lean=lerp(24,-18,bod),hip=[0,.40,lerp(.20,-.10,leg)],S=top(hip,lean);
    const far=[0,S[1]-.17,S[2]+.548],near=add(S,add(mul(front(lean),.17),mul(dir(lean),-.24)));return {hip,lean,nod:lean*.8,foot:both(s=>({a:[.11*s,.30,.735],d:[.05*s,.75,.8],p:[.12*s,1,0]})),hand:both(s=>({h:[1,0,0],g:add(mix(far,near,arm),[lerp(.12,.15,arm)*s,0,0]),p:[.5*s,-.5,-1]}))};},
  gear(p){cube(0,.2,.2,.03,.03,.95,FRAME);cube(0,.262,p.hip[2],.14,.02,.13,PAD);cube(0,.09,-.7,.2,.09,.03,FRAME);box([0,.23,.80],[1,0,0],unit([0,.75,.8]),unit([0,.8,-.75]),[.18,.16,.012],PAD);const h=mix(p.hand[0].g,p.hand[1].g,.5),w=[0,.60,1.08];rod(p.hand[0].g,p.hand[1].g,.015,STEEL);rod(add(h,[-.24,0,0]),add(h,[.24,0,0]),.015,STEEL);cable(h,w);
    rod([-.11,.34,1.24],[.11,.34,1.24],.29,[.16,.30,.40],36);rod([-.12,.34,1.24],[.12,.34,1.24],.06,STEEL,20);for(const s of [1,-1])cube(.15*s,.32,1.12,.015,.32,.03,FRAME);pulley(w);cube(0,.02,1.24,.2,.02,.2,FRAME);cube(0,.76,1.1,.09,.06,.015,IRON);}};

M['Dead bug']={work:['abs'],says:'Core',yaw:66,pitch:18,alt:true,seq:[[1,1.8],[1,.5],[0,1.5],[0,.3]],
  // right arm with left leg, then the other pair
  pose(u,side){const hy=.135,hip=[0,hy,0],leg=side?1:0,arm=1-leg;return {hip,lean:-90,nod:4,foot:both(s=>{const v=(s>0?0:1)===leg?u:0,k=lerp(0,72,v),b=lerp(90,14,v),K=[.1*s,hy+LEN.thigh*cos(k),LEN.thigh*sin(k)],sh=lerp(90,83,v);return {a:add(K,[0,-LEN.shin*cos(sh)*(v?1:0),LEN.shin*sin(sh)]),d:[0,1,.25],p:[0,1,-.1]};}),
    hand:both(s=>{const v=(s>0?0:1)===arm?u:0,a=lerp(2,84,v);return {h:[0,0,1],g:[.19*s,hy+.578*cos(a),-.5-.578*sin(a)],p:[.5*s,-.2,.6]};})};},
  gear(){cube(0,.004,-.1,.34,.004,1.0,PAD);}};

/* cardio machines. Bike and treadmill come from the page for two (gym-for-two/source/moves.js). */
const withS=(p,f)=>{const S=top(p.hip,p.lean);p.hand=both(s=>f(S,s));return p;};
const DECK=.17,INC=6; // the belt slopes up ahead
M['Treadmill']=({work:['glute','quad'],says:'Glutes and thighs',yaw:58,cycle:1.1,pose(u){const y0=z=>DECK+z*Math.tan(INC*Math.PI/180),hip=[0,.875+DECK+.012*Math.cos(4*Math.PI*u),-.03],lean=6,foot=both(s=>{let q=(u+(s>0?0:.5))%1;const on=q<.58,r=on?q/.58:(q-.58)/.42,z=on?lerp(.29,-.33,r):lerp(-.33,.29,ease(r)),off=on?clamp((r-.62)/.38):1-clamp(r/.55),toe=on?clamp(1-r/.12):clamp((r-.6)/.4);
   return {a:[.09*s,.08+y0(z)+.10*off*off+(on?0:.07*Math.sin(Math.PI*r)),z],d:[.06*s,sin(INC)-.85*off+.28*toe,1],p:[.05*s,.15,1]};});
  return withS({hip,lean,nod:4,foot},(S,s)=>{const w=Math.cos(2*Math.PI*u)*(s>0?-1:1);return {h:[0,.4,1],g:[.23*s,S[1]-.36+.09*Math.max(0,w),S[2]+.18+.20*w],p:[.35*s,-.5,-1]};});},
  gear(){const t=INC,y=[0,cos(t),-sin(t)],z=[0,sin(t),cos(t)],at=(x,a,b)=>add([x,DECK,0],add(mul(y,a),mul(z,b)));box(at(0,-.03,0),[1,0,0],y,z,[.24,.03,.82],PAD);for(const s of [1,-1]){box(at(.29*s,-.03,0),[1,0,0],y,z,[.05,.045,.84],FRAME);rod(at(.33*s,0,.74),[.33*s,1.30,.80],.025,FRAME);rod([.33*s,1.12,.78],[.33*s,1.06,.34],.018,STEEL);}
   box([0,1.34,.80],[1,0,0],unit([0,1,.35]),unit([0,-.35,1]),[.34,.11,.025],IRON);}});
const CR=[0,.36,.10];
M['Bike']=({work:['quad','glute'],says:'Thighs and glutes',yaw:64,cycle:.95,pose(u){const hip=[0,1.01,-.22];return withS({u,hip,lean:38,nod:20,foot:both(s=>{const a=360*u+(s>0?0:180);return {a:[.12*s,CR[1]+.17*cos(a)+.075,CR[2]+.17*sin(a)-.09],d:[0,-.18-.12*sin(a),1],p:[.05*s,.4,1]};})},(S,s)=>({h:[0,.3,1],g:[.2*s,1.10,.50],p:[.5*s,-1,-.4]}));},
  gear(p){for(const s of [1,-1]){const a=360*p.u+(s>0?0:180),q=add(CR,[.075*s,.17*cos(a),.17*sin(a)]);rod(add(CR,[.075*s,0,0]),q,.014,STEEL,8);cube(.12*s,q[1],q[2],.05,.012,.045,IRON);rod([.2*s,1.09,.36],[.2*s,1.11,.58],.017,PAD,10);}
   rod([-.09,CR[1],CR[2]],[.09,CR[1],CR[2]],.045,FRAME,20);rod([-.025,.34,.60],[.025,.34,.60],.24,IRON,36);rod([-.03,.34,.60],[.03,.34,.60],.05,STEEL,16);rod([0,.10,-.42],CR,.03,FRAME);rod(CR,[0,.88,-.24],.026,FRAME);rod(CR,[0,.66,.40],.03,FRAME);for(const s of [1,-1])rod([.05*s,.10,.66],[.05*s,.70,.42],.02,FRAME);rod([0,.62,.44],[0,1.09,.40],.024,FRAME);rod([-.2,1.09,.40],[.2,1.09,.40],.017,PAD,10);
   rod([-.26,.05,-.42],[.26,.05,-.42],.035,FRAME);rod([-.26,.05,.72],[.26,.05,.72],.035,FRAME);rod([0,.06,-.42],[0,.06,.72],.025,FRAME);box([0,.895,-.25],[1,0,0],[0,1,0],[0,0,1],[.09,.03,.13],PAD);}});

/* Tabata without a machine: nothing to hold, and one foot always on the floor */
M['Bodyweight squat']={work:['quad','glute'],says:'Thighs and glutes',yaw:44,seq:[[1,1.1],[1,.15],[0,.9],[0,.2]],
  pose(u){const g=squat(u),lean=lerp(1,29,ease(u)),S=top(g.hip,lean);return {hip:g.hip,lean,nod:lean*.8,foot:feet(.17,.34,lerp(.65,.42,u)),hand:both(s=>({h:[1,0,.2*s],g:add(S,[.09*s,lerp(-.30,-.08,ease(u)),lerp(.24,.44,ease(u))]),p:[.4*s,-1,-.1]}))};},gear(){}};
M['High-knee march']={work:['quad','abs'],says:'Thighs and stomach',yaw:58,alt:true,seq:[[1,.38],[1,.08],[0,.38],[0,.04]],
  pose(u,side){const up=side?1:0,g=legs(3,4),hip=g.hip;return withS({hip,lean:2,nod:2,foot:both(s=>{const v=(s>0?0:1)===up?ease(u):0,th=lerp(4,82,v),q=lerp(3,14,v);return {a:[.1*s,hip[1]-LEN.thigh*cos(th)-LEN.shin*cos(q),hip[2]+LEN.thigh*sin(th)-LEN.shin*sin(q)],d:[.06*s,-.25*v,1],p:[.08*s,.3,1]};})},
    (S,s)=>{const w=((s>0?0:1)===up?-1:1)*ease(u);return {h:[0,.4,1],g:[.23*s,S[1]-.36+.09*Math.max(0,w),S[2]+.18+.20*w],p:[.35*s,-.5,-1]};});},gear(){}};
/* ---------- moves added for this plan ---------- */
const mine=(n,o)=>{M[n]={...o,mine:1};},post=(x,z,h)=>cube(x,h/2,z,.02,h/2,.02,FRAME);
const chair=(z,back)=>{cube(0,.44,z,.23,.02,.22,WOOD);for(const s of [1,-1])for(const q of [1,-1])post(.2*s,z+.19*q,.42);if(back){for(const s of [1,-1])cube(.2*s,.68,z-.2,.02,.24,.02,FRAME);cube(0,.82,z-.2,.22,.1,.015,WOOD);}};
const mat=(z,l)=>cube(0,.004,z,.36,.004,l,[.97,.42,.68]);

mine('Leg press',{work:['quad','glute'],yaw:68,pitch:14,seq:[[1,2],[1,.3],[0,1.4],[0,.5]],
  pose(u){const z=lerp(.80,.44,u);return {z,u,hip:[0,.50,0],lean:-32,nod:-22,foot:both(s=>({a:[.14*s,.66,z],d:[.15*s,1,.1],p:[.22*s,1,0]})),hand:both(s=>({h:[0,0,1],g:[.27*s,.44,.06],p:[.5*s,0,-1]}))};},
  gear(p){const d=dir(-32),f=front(-32);cube(0,.34,.04,.2,.035,.2,PAD);box(add([0,.50,0],add(mul(d,.30),mul(f,-.155))),[1,0,0],d,f,[.19,.36,.035],PAD);cube(0,.16,.0,.05,.16,.05,FRAME);cube(0,.02,.45,.05,.02,.95,FRAME);
    box([0,.68,p.z+.10],[1,0,0],[0,1,0],[0,0,1],[.30,.22,.015],IRON);cube(0,.25,p.z+.14,.03,.22,.03,FRAME);for(const s of [1,-1])rod([.27*s,.44,-.03],[.27*s,.44,.15],.014,STEEL);marcy(1.3,1.25,.3*(1-p.u));}});
mine('Chest press machine',{work:['chest','tri'],yaw:48,pitch:12,seq:[[1,1.4],[1,.3],[0,2],[0,.4]],
  pose(u){return {u,hip:[0,.565,0],lean:-6,nod:-6,foot:seated(.2),hand:both(s=>({h:[1,0,0],g:mix([.31*s,.95,.16],[.22*s,.98,.50],u),p:[1*s,-.35,-.5]}))};},
  gear(p){bench(-.16,.34,.45);const d=dir(-6),f=front(-6);box([0,.84,-.20],[1,0,0],d,f,[.15,.34,.03],PAD);marcy(-.62,1.6,.3*p.u);for(const s of [1,-1]){const g=p.hand[s>0?0:1].g,o=[.42*s,g[1],g[2]-.02];rod(add(g,[-.07*s,0,0]),o,.015,STEEL);rod(o,[.42*s,1.45,-.5],.018,FRAME);rod([.42*s,1.45,-.5],[.2*s,1.45,-.6],.018,FRAME);}}});
mine('Glute bridge',{work:['glute','ham'],yaw:68,pitch:15,seq:[[1,1.5],[1,1],[0,1.9],[0,.4]],
  pose(u){const lean=lerp(-90,-115,u),hip=sub([0,.125,-.5],mul(dir(lean),LEN.spine));return {hip,lean,nod:lean+90,foot:both(s=>({a:[.12*s,.08,.34],d:[.12*s,0,1],p:[.12*s,1,0]})),hand:both(s=>({g:[.28*s,.045,-.02],p:[1*s,-.1,-.2],h:[1,0,0]}))};},gear(){mat(-.2,.85);}});
mine('Chair squat',{work:['quad','glute'],yaw:58,pitch:11,seq:[[1,2],[1,.3],[0,1.4],[0,.6]],
  pose(u){const g=legs(lerp(1,26,u),lerp(2,72,u)),lean=lerp(0,31,u),S=top(g.hip,lean);return {hip:g.hip,lean,nod:lean*.7,foot:feet(.16,.25,.35),hand:both(s=>({h:[1,0,0],g:mix(add(S,[.06*s,-.55,.1]),add(S,[-.12*s,-.1,.5]),ease(u*1.3)),p:[.5*s,-1,0]}))};},gear(){chair(-.34,true);}});
mine('Desk push-up',{work:['chest','tri'],yaw:72,pitch:9,seq:[[1,2],[1,.25],[0,1.3],[0,.5]],
  pose(u){const t=lerp(52,40.5,u),L=1.358,lean=90-t,S=add([0,.165,0],mul(dir(lean),L)),hip=sub(S,mul(dir(lean),LEN.spine));return {hip,lean,nod:lean*.15,foot:both(s=>({a:add(sub(hip,mul(dir(lean),L-LEN.spine)),[.09*s,0,0]),d:[0,-.45,1],p:[0,0,1]})),hand:both(s=>({h:[1,0,0],g:[.25*s,.80,1.19],p:[.7*s,-.3,-.7]}))};},
  gear(){cube(0,.745,1.40,.55,.02,.29,WOOD);for(const s of [1,-1])for(const z of [1.16,1.64])post(.5*s,z,.73);}});
mine('Clamshell',{work:['glute'],yaw:-52,pitch:24,side:.25,seq:[[1,1.4],[1,.6],[0,1.7],[0,.4]],
  pose(u){const a=62*u;return {hip:[0,0,0],lean:-90,nod:0,foot:[{a:[.0,0,.606],d:[0,.7,.7],p:[sin(a),cos(a),0]},{a:[-.13,0,.606],d:[0,.7,.7],p:[-.05,1,0]}],hand:[{h:[0,0,1],g:[-.18,.36,-.36],p:[.6,.2,.8]},{h:[0,0,1],g:[-.17,.14,-.80],p:[0,1,.1]}]};},gear(){cube(-.12,.004,-.1,.42,.004,.95,[.97,.42,.68]);cube(0,.07,-.72,.17,.065,.12,SHOE_());}});
function SHOE_(){return [1,.95,.97];}
mine('Bird dog',{work:['abs','glute'],yaw:68,pitch:12,alt:true,seq:[[1,1.6],[1,1],[0,1.5],[0,.4]],
  pose(u,side){const hip=[0,.485,0],lean=74,leg=side?1:0,arm=1-leg,on=s=>s>0?0:1;return {hip,lean,nod:4,foot:both(s=>{const v=on(s)===leg?u:0;return {a:add(mix([.1*s,.06,-.425],[.09*s,.47,-.85],v),[0,.04*Math.sin(PI*v),0]),d:mix([0,-.1,-1],[0,-1,-.35],v),p:[0,-1,.7]};}),
    hand:both(s=>{const v=on(s)===arm?u:0;return {h:[1,0,0],g:mix([.185*s,.042,.48],[.19*s,.66,1.05],v),p:[.3*s,-.3,-1]};})};},gear(){mat(.0,.85);}});
mine('Calf raise',{work:['calf'],yaw:112,pitch:9,seq:[[1,1.1],[1,.8],[0,1.9],[0,.4]],
  pose(u){const y=.08+.085*u;return {hip:[0,y+.855,.02+.01*u],lean:2,nod:2,foot:both(s=>({a:[.1*s,y,.02*u],d:[.1*s,-.55*u,1],p:[.1*s,0,1]})),hand:both(s=>({h:[1,0,0],g:[.2*s,1.27,.42],p:[.4*s,-1,-.1]}))};},gear(){cube(0,.8,.49,.5,.8,.02,[1,.88,.94]);}});
mine('Face pull',{work:['back','delt'],yaw:142,pitch:10,seq:[[1,1.2],[1,.8],[0,1.9],[0,.3]],
  pose(u){const g=legs(6,10),S=top(g.hip,-2);return {u,hip:g.hip,lean:-2,nod:-2,foot:feet(.15,.15,.3),hand:both(s=>({h:[0,1,0],g:mix([.06*s,S[1]+.03,S[2]+.555],[.24*s,S[1]+.13,S[2]+.17],u),p:[1*s,-.05,-.35]}))};},
  gear(p){const a=p.hand[0].g,c=[0,a[1]+.01,a[2]+lerp(.14,.22,p.u)],w=[0,1.56,1.28];marcy(1.5,1.8,.38*p.u);pulley(w);cable(c,w);p.hand.forEach(h=>{rod(h.g,c,.011,PAD,8);ball(add(h.g,[0,0,-.03]),[1,0,0],[0,1,0],[0,0,1],.022,.022,.022,flat(PAD),10);});}});
mine('Low step-up',{work:['quad','glute'],yaw:-58,pitch:11,seq:[[1,1.5],[1,.5],[0,1.7],[0,.5]],
  pose(u){const z=lerp(.10,.455,u),y=lerp(.90,1.125,u),lean=lerp(11,2,u)+5*Math.sin(PI*u),hip=[0,y,z],S=top(hip,lean),up=ease(u/.72),on=ease((u-.38)/.62),sw=Math.sin(PI*u);
    return {hip,lean,nod:lean*.7,foot:[{a:[.1,lerp(.08,.28,up)+.09*Math.sin(PI*clamp(u*1.05)),lerp(0,.47,on)],d:[.1,-.45*sw,1],p:[.12,.1,1]},{a:[-.1,.28,.47],d:[-.1,0,1],p:[-.12,.1,1]}],hand:both(s=>({h:[0,0,1],g:add(S,[.23*s,-.54,.08+.10*sw*s]),p:[.3*s,0,-1]}))};},
  gear(){cube(0,.10,.57,.32,.10,.21,WOOD);cube(0,.205,.57,.325,.006,.215,[.70,.54,.35]);}});
{const c=M['Farmer carry'];if(c)mine('Easy walk',{...c,work:[],gear(){}});}

const KEEP=['Seated cable row', 'Seated dumbbell shoulder press', 'Dumbbell Romanian deadlift', 'Lat pulldown', 'Leg curl', 'Pallof press', 'One-arm dumbbell row', 'Dead bug'];for(const k in M)if(!KEEP.includes(k)&&!M[k].mine)delete M[k];
}
/* ---------- stretches and gentle yoga, for figure.js ----------
   Each one with a left and a right is drawn once, for the left, and mirrored. In work, quad0 colours the left thigh only and quad1 the right.
   No pose goes upside down. */
{const {both,mix,add,mul,lerp,sin,cos,LEN,rod,box,cube,bench,FRAME,PAD}=FIG.kit,M=FIG.MOVES,BRICK=[1,.88,.94];
const top=(hip,l)=>add(hip,mul([0,cos(l),sin(l)],LEN.spine)),flip=v=>[-v[0],v[1],v[2]];
const mat=(z=0,half=1)=>cube(0,.004,z,.36,.004,half,[.97,.42,.68]);
const still=(says,work,yaw,pitch,pose,gear,more)=>({says,work,yaw,pitch,hold:7,pose,gear:gear||(()=>{}),...more});
function pair(name,m){
  M[name+', left']=m;
  const limbs=a=>[a[1],a[0]].map(o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,flip(v)])));
  M[name+', right']={...m,yaw:-m.yaw,work:m.work.map(k=>k.replace(/0$/,'1')),pose(u,s){const p=m.pose(u,s);return {...p,hip:flip(p.hip),foot:limbs(p.foot),hand:limbs(p.hand)};}};
}
/* after strength */
pair('Calf stretch',still('Back of the lower leg',['calf0'],108,10,u=>{const hip=[0,.775,lerp(-.07,-.04,u)],lean=lerp(12,17,u);
  return {hip,lean,nod:lean*.8,foot:[{a:[.1,.08,-.55],d:[0,0,1],p:[0,0,1]},{a:[-.1,.08,.24],d:[0,0,1],p:[0,.1,1]}],hand:both(s=>({h:[1,0,0],g:[.19*s,1.20,.59],p:[.35*s,-1,-.2]}))};},()=>cube(0,.85,.67,.5,.85,.04,BRICK)));
const kneel=u=>{const t=lerp(12,24,u),K=[.1,.07,-.17],hip=[0,K[1]+LEN.thigh*cos(t),K[2]+LEN.thigh*sin(t)];return {hip,foot:[{a:[.1,.07,K[2]-LEN.shin+.002],d:[0,-.12,-1],p:[0,-1,.6]},{a:[-.1,.08,.42],d:[0,0,1],p:[-.05,1,.7]}]};};
pair('Kneeling hip stretch',still('Front of the hip',['quad0'],68,12,u=>{const k=kneel(u),lean=-3,z=k.hip[2];return {...k,lean,nod:-3,hand:[{h:[1,0,0],g:[-.02,k.hip[1]+.14,z+.31],p:[.8,-.6,-.3]},{h:[1,0,0],g:[-.13,k.hip[1]+.14,z+.31],p:[-.8,-.6,-.3]}]};},()=>mat(0,.85)));
pair('Hamstring stretch',still('Back of the thigh',['ham0'],96,12,u=>{const lean=lerp(39,49,u),hip=[0,.80,-.18],S=top(hip,lean);
  return {hip,lean,nod:lean*.35,foot:[{a:[.1,.075,.265],d:[.05,.85,.55],p:[0,1,.6]},{a:[-.1,.08,0],d:[-.1,0,1],p:[-.1,0,1]}],hand:both(s=>({h:[1,0,0],g:[-.10+.045*s,.655,.075],p:[.7*s,.1,-.8]}))};}));
pair('Shoulder stretch',still('Back of the shoulder',['delt0'],24,8,u=>{const hip=[0,.936,0],S=top(hip,0),y=S[1]-.06;
  return {hip,lean:0,nod:0,foot:both(s=>({a:[.13*s,.08,0],d:[.15*s,0,1],p:[.1*s,.1,1]})),hand:[{h:[0,1,0],g:[lerp(-.27,-.32,u),y,lerp(.25,.20,u)],p:[.2,-.3,1]},{h:[.4,1,0],g:[lerp(.0,-.03,u),y-.01,lerp(.31,.27,u)],p:[-.8,-1,.1]}]};}));
M['Doorway chest stretch']=still('Chest and front of the shoulders',['chest'],148,10,u=>{const z=lerp(-.02,.07,u),hip=[0,.885,z],S=top(hip,3);
  return {hip,lean:3,nod:3,foot:[{a:[.1,.08,.26],d:[0,0,1],p:[.05,.1,1]},{a:[-.1,.08,-.20],d:[0,0,1],p:[-.05,.1,1]}],hand:both(s=>({h:[1,0,0],g:[.475*s,S[1]+.27,.06],p:[1*s,-.75,-.2]}))};},
  ()=>{for(const s of [1,-1])cube(.52*s,1.03,.15,.05,1.03,.045,FRAME);cube(0,2.08,.15,.57,.05,.045,FRAME);});
/* Sunday yoga */
M['Easy seat']=still('Slow, deep breaths',[],28,14,u=>({hip:[0,.165,0],lean:2,nod:2,breath:u*1.5,foot:[{a:[-.10,.065,.30],d:[-1,-.05,.35],p:[1,.25,.3]},{a:[.10,.065,.40],d:[1,-.05,.35],p:[-1,.25,.3]}],hand:both(s=>({h:[1,0,0],g:[.34*s,.29,.24],p:[.5*s,-.5,-.8]}))}),()=>{mat(.1,.75);cube(0,.03,-.02,.2,.026,.14,[1,.95,.97]);});
M['Butterfly']=still('Inner thighs',['inner'],34,18,u=>{const lean=lerp(12,24,u),hip=[0,.135,0];return {hip,lean,nod:lean*.5,foot:both(s=>({a:[.055*s,.075,.32],d:[.02*s,0,1],p:[1*s,lerp(.35,.2,u),.1]})),hand:both(s=>({h:[1,0,0],g:[.06*s,.16,.40],p:[.8*s,.0,-.5]}))};},()=>mat(.1,.75));
M['Seated forward fold']=still('Back of the thighs, lower back',['ham','back'],76,14,u=>{const lean=lerp(26,42,u);return {hip:[0,.135,0],lean,nod:lean*.35,foot:both(s=>({a:[.1*s,.08,.845],d:[.05*s,1,.12],p:[0,1,.05]})),hand:both(s=>({h:[1,0,0],g:[.12*s,lerp(.21,.19,u),lerp(.60,.74,u)],p:[.6*s,-.2,-.5]}))};},()=>mat(.35,.95));
M['Cat-cow']={...still('Spine and stomach',['abs','back'],82,12,u=>{const lean=79;return {hip:[0,.50,-.25],lean,nod:lerp(-28,52,u),arch:lerp(-.075,.055,u),foot:both(s=>({a:[.1*s,.07,-.678],d:[0,-.12,-1],p:[0,-1,.9]})),hand:both(s=>({h:[1,0,0],g:[.185*s,.045,.25],p:[.2*s,0,-1]}))};},()=>mat(-.1,.85)),hold:0,seq:[[1,3.5],[1,.8],[0,3.5],[0,.8]]};
pair('Low lunge',still('Front of the hip',['quad0'],64,10,u=>{const k=kneel(u),lean=-3,S=top(k.hip,lean);return {...k,lean,nod:-6,shrug:.03,foot:k.foot,hand:both(s=>({h:[1,0,0],g:[.17*s,S[1]+.59,S[2]+.01],p:[1*s,0,.3]}))};},()=>mat(0,.85)));
M['Standing reach']=still('Shoulders and sides',['delt','back'],28,8,u=>{const hip=[0,.936,0],S=top(hip,-1);return {hip,lean:-1,nod:-5*u,shrug:.045*u,breath:u,foot:both(s=>({a:[.1*s,.08,0],d:[.08*s,0,1],p:[.05*s,.1,1]})),hand:both(s=>({h:[0,0,1],g:[.15*s,S[1]+.55+.045*u,.01],p:[1*s,0,.3]}))};});
pair('Warrior two',still('Thighs, hips and shoulders',['quad0','glute','delt'],14,10,u=>{const hip=[lerp(.09,.13,u),lerp(.735,.695,u),0],S=top(hip,0);return {hip,lean:0,nod:0,foot:[{a:[.62,.08,0],d:[1,0,.05],p:[1,.5,.08]},{a:[-.54,.08,-.02],d:[-.35,0,1],p:[0,.2,1]}],hand:both(s=>({h:[1,0,0].map((v,i)=>i===2?1:0),g:[S[0]+.765*s,S[1]-.01,0],p:[0,-1,-.4]}))};},()=>box([.03,.004,0],[1,0,0],[0,1,0],[0,0,1],[.95,.004,.34],[.97,.42,.68])));
M['Sphinx']=still('Stomach and front of the body',['abs'],72,14,u=>{const lean=lerp(68,64,u),hip=[0,.135,-.1],S=top(hip,lean);return {hip,lean,nod:lean-14,arch:.05,foot:both(s=>({a:[.1*s,.08,-.955],d:[0,-.08,-1],p:[0,-1,0]})),hand:both(s=>({h:[1,0,0],g:[.19*s,.045,S[2]+.30],p:[.1*s,-1,-.25]}))};},()=>mat(-.15,1.05));
M['Bridge']={...still('Glutes and front of the hips',['glute','ham'],76,12,u=>{const a=lerp(0,27,u);return {hip:[0,.13+LEN.spine*sin(a),-.44+LEN.spine*cos(a)],lean:-90-a,nod:-a,foot:both(s=>({a:[.12*s,.08,.40],d:[.03*s,0,1],p:[.02*s,1,.3]})),hand:both(s=>({h:[1,0,0],g:[.27*s,.05,.10],p:[.5*s,.2,-.2]}))};},()=>mat(-.1,.95)),hold:0,seq:[[1,2],[1,4],[0,2],[0,1]]};
pair('Seated figure four',still('Outer hip',['glute0'],36,16,u=>{const lean=lerp(6,24,u);
  return {hip:[0,.565,0],lean,nod:lean*.5,foot:[{a:[-.17,.625,.37],d:[-1,.12,.35],p:[1,-.05,.45]},{a:[-.12,.08,.42],d:[-.1,0,1],p:[-.05,1,.3]}],hand:[{h:[1,0,0],g:[.22,.685,.36],p:[.9,-.3,-.5]},{h:[1,0,0],g:[-.13,.715,.36],p:[-.9,-.3,-.5]}]};},()=>bench(-.17,.2,.45)));
M['Knees to chest']=still('Lower back and glutes',['glute','back'],70,16,u=>{const t=lerp(118,128,u),k=[0,.13+LEN.thigh*sin(t),LEN.thigh*cos(t)];return {hip:[0,.13,0],lean:-90,nod:3,foot:both(s=>({a:[.09*s,k[1]-.06,k[2]+.425],d:[0,.3,1],p:[0,.6,-1]})),hand:both(s=>({h:[1,0,0],g:[.10*s,k[1]+.045,k[2]+.09],p:[1*s,.1,.2]}))};},()=>mat(-.15,1));
M['Rest']=still('Let everything go',[],58,24,u=>({hip:[0,.13,0],lean:-90,nod:0,breath:u*2,foot:both(s=>({a:[.17*s,.08,.848],d:[.5*s,1,.25],p:[.2*s,1,0]})),hand:both(s=>({h:[1,0,0],g:[.42*s,.05,.02],p:[.5*s,.1,-.1]}))}),()=>mat(0,1.1));
}
