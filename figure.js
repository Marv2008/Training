/* ---------- moving figure: a small 3D mannequin that shows each exercise ----------
   Metres. x = the figure's left, y = up, z = the way it faces. MOVES says where the hips, feet and hands go;
   knees and elbows are worked out from fixed bone lengths, so a foot or hand that is planted stays planted. */
const FIG=(()=>{
const A=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],D=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],M=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
 X=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.sqrt(a[0]*a[0]+a[1]*a[1]+a[2]*a[2]),U=a=>M(a,1/(len(a)||1)),mix=(a,b,t)=>A(M(a,1-t),M(b,t));
const sin=d=>Math.sin(d*Math.PI/180),cos=d=>Math.cos(d*Math.PI/180),clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=t=>.5-.5*Math.cos(Math.PI*clamp(t)),step=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v);},lerp=(a,b,t)=>a+(b-a)*t;
const LEN={thigh:.43,shin:.43,arm:.29,fore:.30,spine:.50,hip:.09,sho:.185};
const BODY=[.80,.80,.78],SHORT=[.27,.28,.30],SHOE=[.95,.95,.94],WORK=[1,.33,.19],IRON=[.36,.37,.40],STEEL=[.66,.68,.71],PAD=[.30,.31,.34],FRAME=[.44,.45,.49],FLOOR=[.13,.15,.19],TURF=[.09,.27,.16],BACK=[.078,.094,.129];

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
  const d=[0,cos(p.lean),sin(p.lean)],f=[0,-sin(p.lean),cos(p.lean)],S=A(p.hip,M(d,LEN.spine)),tw=p.twist||0,tx=A(M([1,0,0],cos(tw)),M(X(d,[1,0,0]),sin(tw))),J={hip:p.hip,d,f,S,leg:[],arm:[],tw,only:p.only};
  [1,-1].forEach((s,i)=>{
    const h=A(p.hip,[LEN.hip*s,0,0]),F=p.foot[i],l=joint(h,F.a,LEN.thigh,LEN.shin,F.p);J.leg.push({h,k:l.k,a:l.e,f:l.f,toe:U(F.d)});
    const o=A(A(S,M(tx,LEN.sho*s)),M(d,p.shrug||0)),H=p.hand[i],a=joint(o,H.g,LEN.arm,LEN.fore,H.p);J.arm.push({s:o,e:a.k,g:a.e,f:a.f,grip:H.h});});
  const n=(p.lean-(p.nod||0));J.hd=[0,cos(n),sin(n)];{const y=tw+(p.look||0),h=[0,-sin(n),cos(n)];J.hf=A(M(h,cos(y)),[sin(y),0,0]);J.hx=X(J.hd,J.hf);}return J;
}
const turn=({d,f,tw},t)=>{const q=tw*clamp(t/.42);return {u:A(M(f,cos(q)),M(X(d,f),sin(q))),v:A(M([1,0,0],cos(q)),M(X(d,[1,0,0]),sin(q)))};};
function drawBody(J,w,breath=0){
  const on=(k,c,m)=>w[k]?[lerp(c[0],WORK[0],m),lerp(c[1],WORK[1],m),lerp(c[2],WORK[2],m)]:c,{d,f,S,hip}=J,x=[1,0,0];
  // trunk: t, half width, half depth, forward shift
  const T=[[-.10,.03,.03,0],[-.095,.10,.075,-.005],[-.06,.145,.105,-.01],[0,.163,.122,-.014],[.06,.158,.115,-.01],[.13,.142,.098,0],[.20,.136,.095,.004],[.28,.15,.106,.006],[.36,.166,.118,.008],[.42,.176,.116,.006],[.47,.178,.102,0],[.505,.168,.084,-.006],[.53,.132,.07,-.01],[.555,.09,.062,-.01],[.58,.058,.056,-.004]];
  loft(T.map(([t,a,b,o],i)=>({c:A(A(hip,M(d,t)),M(f,o+(i>6&&i<11?breath*.004:0))),...turn(J,t),a:b+(i>6&&i<11?breath*.005:0),b:a})),(i,c,s)=>{const t=T[i][0];let k=t<.07?SHORT:BODY;
    if(t<.07)return on('glute',k,step(.05,.5,-c)*step(-.1,-.05,t));
    k=on('chest',k,step(.1,.55,c)*step(.27,.33,t)*(1-step(.45,.5,t)));k=on('abs',k,step(-.1,.45,c)*(1-step(.27,.31,t)));k=on('back',k,step(-.05,.45,-c)*step(.16,.24,t)*(1-step(.46,.52,t)));return k;},28);
  // neck and head
  const n0=A(S,M(d,.03)),hc=A(A(S,M(d,.05)),A(M(J.hd,.128),M(J.hf,.02)));limb(n0,hc,J.hf,[[0,.056],[.4,.05],[.8,.05]],flat(BODY));
  ball(hc,J.hf,J.hx,J.hd,.094,.076,.118,flat(BODY));ball(A(hc,A(M(J.hf,.026),M(J.hd,-.055))),J.hf,J.hx,J.hd,.056,.05,.058,flat(BODY),16); // skull, jaw
  ball(A(hc,A(M(J.hf,-.02),M(J.hd,.026))),U(A(J.hf,M(J.hd,.35))),J.hx,U(A(J.hd,M(J.hf,-.35))),.092,.084,.1,flat(SHORT),40); // hair
  for(const s of [1,-1])ball(A(hc,A(M(J.hx,.078*s),A(M(J.hf,-.004),M(J.hd,-.018)))),J.hf,J.hx,J.hd,.016,.009,.025,flat(BODY),10); // ears
  ball(A(hc,A(M(J.hf,.094),M(J.hd,-.022))),J.hf,J.hx,J.hd,.016,.011,.02,flat(BODY),10); // nose
  const on1=on;J.leg.forEach((l,li)=>{const on=(k,c,m)=>J.only===undefined||J.only===li?on1(k,c,m):c,inn=li?-1:1;
    limb(l.h,l.k,l.f,[[0,.088,-.004],[.15,.088,.004],[.35,.083,.01],[.55,.076,.01],[.6,.075,.009],[.61,.069,.009],[.8,.058,.005],[.93,.054,.002],[1,.05,0]],(t,c,q)=>{let k=t<.605?SHORT:BODY;k=on('inner',k,step(.05,.65,q*inn)*step(.05,.2,t)*(1-step(.8,.95,t)));k=on('ham',k,step(-.1,.5,-c)*step(.2,.34,t)*(1-step(.86,.97,t)));return on('quad',on('glute',k,step(.1,.6,-c)*(1-step(.12,.3,t))),step(-.05,.45,c)*step(.04,.2,t)*(1-step(.86,.97,t)));});
    limb(l.k,l.a,l.f,[[0,.05,0],[.12,.052,-.006],[.28,.058,-.014],[.42,.055,-.013],[.62,.043,-.006],[.85,.034,0],[1,.035,0]],(t,c)=>on('calf',BODY,step(-.1,.5,-c)*step(.04,.16,t)*(1-step(.55,.75,t))));
    const u=l.toe,up=U(D([0,1,0],M(u,u[1])).map((v,i)=>v+(Math.abs(u[1])>.95?M(l.f,-1)[i]*0+[0,0,1][i]:0))),q=U(X(up,u)),v2=X(u,q); // shoe
    const sh=(t,h,a,b)=>({c:A(A(l.a,M(u,t)),M(v2,h)),u:v2,v:q,a,b});
    loft([sh(-.075,-.035,.008,.01),sh(-.07,-.035,.032,.028),sh(-.045,-.028,.05,.038),sh(0,-.028,.052,.041),sh(.05,-.04,.04,.044),sh(.1,-.05,.03,.049),sh(.14,-.055,.025,.046),sh(.17,-.06,.02,.034),sh(.182,-.062,.005,.008)],flat(SHOE));});
  J.arm.forEach(a=>{const b=M(a.f,-1);
    limb(a.s,a.e,b,[[0,.062,0],[.14,.063,0],[.3,.055,.003],[.5,.05,.003],[.75,.043,0],[1,.037,0]],(t,c)=>on('delt',on('tri',on('bi',BODY,step(0,.5,c)*step(.3,.45,t)*(1-step(.8,.95,t))),step(0,.5,-c)*step(.25,.42,t)*(1-step(.8,.95,t))),1-step(.22,.38,t)));
    limb(a.e,a.g,b,[[0,.037,0],[.2,.043,.002],[.4,.04,.001],[.7,.029,0],[.84,.026,0],[.9,.028,0]],t=>on('fore',BODY,step(.02,.12,t)*(1-step(.6,.8,t))));
    const w=U(D(a.g,a.e)),[u,v]=perp(w);
    const G=a.grip?U(D(a.grip,M(w,dot(a.grip,w)))):u,q=X(w,G); // fist closed around the handle, knuckles along it
    ball(A(a.g,M(w,.004)),G,q,w,.047,.034,.043,flat(BODY),16);for(let k=0;k<4;k++)ball(A(a.g,A(M(G,-.032+k*.0213),M(w,.022))),q,G,w,.036,.0125,.021,flat(BODY),10);});
}

/* the exercises. u goes 0 to 1 and back; seq = [target, seconds]. alt = change legs each rep. Checked against the app's own HOW text. */
const both=f=>[f(1),f(-1)],bench=(z0,z1,top,x=0)=>{const cube0=cube;{const cube=(a,...r)=>cube0(a+x,...r);cube(0,top-.035,(z0+z1)/2,.14,.035,(z1-z0)/2,PAD);cube(0,(top-.07)/2+.02,(z0+z1)/2,.03,(top-.07)/2,.03,FRAME);cube(0,.025,(z0+z1)/2,.03,.025,(z1-z0)/2*.86,FRAME);cube(0,.02,z0+.14,.2,.02,.03,FRAME);cube(0,.02,z1-.14,.2,.02,.03,FRAME);}};
const MOVES={
'Dumbbell reverse lunge':{work:['quad','glute'],says:'Thighs and glutes',yaw:62,alt:true,seq:[[1,2],[1,.3],[0,1.4],[0,.6]],
  pose(u,side){const back=ease(u/.62),low=ease((u-.12)/.88),z=lerp(lerp(0,-.12,back),-.40,low),y=lerp(.936,.545,low),lift=Math.sin(Math.PI*clamp(u/.62))*.05,i=side?1:0,lean=lerp(1,7,low);
    const hip=[0,y,z],foot=both(s=>({a:[.1*s,.08,0],d:[.12*s,0,1],p:[.1*s,.1,1]})),s=i?-1:1,heel=back;
    foot[i]={a:[lerp(.1,.115,back)*s,lerp(.08,.195,heel)+lift,lerp(0,-.86,back)],d:[.08*s,lerp(0,-1.5,heel),1],p:[.08*s,-.5*low,1]};
    const S=A(hip,M([0,cos(lean),sin(lean)],LEN.spine));return {hip,lean,nod:lean,foot,hand:both(s=>({h:[0,0,1],g:A(S,[.235*s,-.575,.03]),p:[.3*s,0,-1]}))};},
  gear(p){p.hand.forEach(h=>dumbbell(A(h.g,[0,-.01,0]),[0,0,1]));}},
'Plank':{work:['abs'],says:'Stomach',yaw:66,pitch:7,hold:4,
  pose(u){const sy=.325,ay=.165,L=LEN.spine+LEN.thigh+LEN.shin-.001,t=Math.asin((sy-ay)/L)*180/Math.PI,lean=90-t,d=[0,cos(lean),sin(lean)],S=[0,sy,.5],hip=A(S,M(d,-LEN.spine)); // one straight line, shoulders to heels
    return {hip,lean,nod:0,breath:u,foot:both(s=>({a:A(A(hip,[LEN.hip*s,0,0]),M(d,-(L-LEN.spine))),d:[0,-1,.12],p:[0,-1,0]})),hand:both(s=>({g:[LEN.sho*s*.8,.042,.5+.295],p:[0,-1,-.05]}))};},
  gear(){cube(0,.004,0,.32,.004,.98,PAD);}},
};

/* drawing */
const cv=document.createElement('canvas');let gl=null,pr,vb,ib,loc={},name='',t0=0,yaw=0,fit=null,held=false,paused=false,raf=0,last=0,box0=null;
const VS='precision mediump float;attribute highp vec3 p;attribute vec3 n,c;uniform highp mat4 m;uniform float sh;uniform vec3 L;varying vec3 N,C,W;void main(){highp vec3 q=p;if(sh>.5)q=vec3(p.x-L.x/L.y*p.y,.009,p.z-L.z/L.y*p.y);gl_Position=m*vec4(q,1.);N=n;C=c;W=q;}';
const FS='precision mediump float;varying vec3 N,C,W;uniform float sh;uniform vec3 L,E,B;void main(){if(sh>.5){gl_FragColor=vec4(0.,0.,0.,.42);return;}if(sh<-.5){float r=length(W.xz-L.xz)/L.y;gl_FragColor=vec4(mix(C,B,smoothstep(.35,1.,r)),1.);return;}vec3 n=normalize(N);if(dot(n,E)<0.)n=-n;float k=max(dot(n,L),0.),s=pow(max(dot(n,normalize(L+E)),0.),28.),r=pow(1.-max(dot(n,E),0.),3.);vec3 c=C*(.34+.12*n.y+.70*k)+.10*s+.16*r;gl_FragColor=vec4(c,1.);}';
function start(){
  if(gl)return true;gl=cv.getContext('webgl',{antialias:true,stencil:true,alpha:false,preserveDrawingBuffer:false});if(!gl)return false;
  const mk=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o;};pr=gl.createProgram();gl.attachShader(pr,mk(gl.VERTEX_SHADER,VS));gl.attachShader(pr,mk(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
  if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.log('figure: '+gl.getProgramInfoLog(pr));gl=null;return false;}
  gl.useProgram(pr);vb=gl.createBuffer();ib=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);
  ['p','n','c'].forEach((k,i)=>{const a=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12);});
  ['m','sh','L','E','B'].forEach(k=>loc[k]=gl.getUniformLocation(pr,k));gl.enable(gl.DEPTH_TEST);return true;
}
function phase(m,t){if(m.cycle)return {u:(t/m.cycle)%1,side:m.alt?Math.floor(t/m.cycle)%2:0};if(m.hold)return {u:.5-.5*Math.cos(2*Math.PI*t/m.hold),side:0};const T=m.seq.reduce((s,x)=>s+x[1],0),n=Math.floor(t/T);let r=t-n*T,from=m.seq[m.seq.length-1][0];
  for(const [to,s] of m.seq){if(r<=s)return {u:lerp(from,to,ease(r/s)),side:m.alt?n%2:0};r-=s;from=to;}return {u:from,side:0};}
const aim=(t,v)=>A(A(M(t.x,v[0]),M(t.y,v[1])),M(t.z,v[2])),place=(t,v)=>A(t.o,aim(t,v));
function mesh(m,u,side){V=[];I=[];const p=m.pose(u,side),J=skeleton(p);drawBody(J,Object.fromEntries(m.work.map(k=>[k,1])),p.breath||0);if(p.tf)for(let i=0;i<V.length;i+=9){const g=place(p.tf,[V[i],V[i+1],V[i+2]]),n=aim(p.tf,[V[i+3],V[i+4],V[i+5]]);for(let k=0;k<3;k++){V[i+k]=g[k];V[i+3+k]=n[k];}}m.gear(p);return J;}
const eye=(y,p)=>{const e=[sin(y)*cos(p),sin(p),cos(y)*cos(p)],r=U(X([0,1,0],e));return {e,r,up:X(e,r)};};
function frame(m){ // the part of the room this exercise needs, from this side
  if(!m.pts){m.pts=[];for(const q of m.alt?[0,1]:[0])for(let k=0;k<(m.cycle?20:9);k++){mesh(m,m.cycle?k/20:k/8,q);for(let i=0;i<V.length;i+=45)m.pts.push([V[i],V[i+1],V[i+2]]);}}
  const {r,up}=eye(yaw,m.pitch||13),b=[9,-9,9,-9];for(const p of m.pts){const x=dot(p,r),y=dot(p,up);b[0]=Math.min(b[0],x);b[1]=Math.max(b[1],x);b[2]=Math.min(b[2],y);b[3]=Math.max(b[3],y);}return b;}
function paint(u,side){
  const m=MOVES[name],w=cv.width,h=cv.height;if(!m||!w||!h)return;if(!fit)fit=frame(m);
  const {e,r,up}=eye(yaw,m.pitch||13),b=fit,cx=(b[0]+b[1])/2,pad=Math.min(.2,34*(window.devicePixelRatio||1)/h), // room for the label below the feet
   half=Math.max((b[1]-b[0])/2/(w/h),(b[3]-b[2])/2/(1-pad))*1.05,cy=(b[2]+b[3])/2-half*pad,sx=1/(half*w/h),sy=1/half,z=-.12;
  const mat=[r[0]*sx,up[0]*sy,e[0]*z,0,r[1]*sx,up[1]*sy,e[1]*z,0,r[2]*sx,up[2]*sy,e[2]*z,0,-cx*sx,-cy*sy,0,1];
  mesh(m,u,side);const n=I.length,L=U(A(A(M(r,-.45),[0,1.15,0]),M(U([e[0],0,e[2]]),.6)));
  const o=V.length/9,c=[0,0,0];let lo=9,hi=-9,l2=9,h2=-9;for(let i=0;i<V.length;i+=9){lo=Math.min(lo,V[i]);hi=Math.max(hi,V[i]);l2=Math.min(l2,V[i+2]);h2=Math.max(h2,V[i+2]);}c[0]=(lo+hi)/2;c[2]=(l2+h2)/2;const R=1.7;
  for(const [a,q] of [[-1,-1],[1,-1],[1,1],[-1,1]])vert([c[0]+a*R,0,c[2]+q*R],[0,1,0],m.turf?TURF:FLOOR);I.push(o,o+1,o+2,o,o+2,o+3);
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
let cur='',lastName='',drag=null;
cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:yaw,far:0};cv.setPointerCapture(e.pointerId);});
cv.addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;drag.far=Math.max(drag.far,Math.abs(d));if(drag.far>5){yaw=drag.y-d*.6;fit=null;}});
cv.addEventListener('pointerup',()=>{if(drag&&drag.far<=5)paused=!paused;drag=null;});
cv.addEventListener('pointercancel',()=>{drag=null;});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;name='';});cv.addEventListener('webglcontextrestored',()=>{if(cv.parentNode&&lastName)FIG.show(cv.parentNode,lastName);});
cv.style.touchAction='pan-y';cv.setAttribute('role','img');
return {MOVES,kit:{skeleton,perp,both,mix,add:A,sub:D,mul:M,unit:U,lerp,ease,clamp,sin,cos,LEN,rod,box,cube,ball,limb,dumbbell,bench,flat,cross:X,dot,len,step,IRON,STEEL,PAD,FRAME,SHOE,SHORT,BODY,WORK},has:n=>!!MOVES[n],
  // puts the figure in el. The same exercise carries on where it was.
  ok(){return start();}, // false without WebGL
  show(el,n){lastName=n;cur='';if(!MOVES[n]||!start())return false;if(n!==name){name=n;t0=0;yaw=MOVES[n].yaw;fit=null;paused=still();if(paused)t0=MOVES[n].seq?MOVES[n].seq[0][1]:(MOVES[n].cycle||0)*.4;}
    cv.setAttribute('aria-label','Moving figure: '+(MOVES[n].title||n)+'. Tap to pause, drag sideways to turn.');el.prepend(cv);last=0;if(!raf)raf=requestAnimationFrame(loop);return true;},
  // for tests and stills
  at(n,u,side=0,y){start();name=n;yaw=y===undefined?MOVES[n].yaw:y;fit=null;size();slack=0;paint(u,side);},
  bones(n,u,side=0){slack=0;const p=MOVES[n].pose(u,side),J=skeleton(p),t=p.tf,g=v=>t?place(t,v):v;if(t){J.S=g(J.S);J.hip=g(J.hip);J.leg.forEach(l=>{l.h=g(l.h);l.k=g(l.k);l.a=g(l.a);});J.arm.forEach(a=>{a.s=g(a.s);a.e=g(a.e);a.g=g(a.g);});}return {...J,pose:p,slack};},canvas:cv};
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
const seated=w=>both(s=>({a:[w*s,.08,.42],d:[.25*s,0,1],p:[.15*s,1,.3]}));

M['Goblet squat']={work:['quad','glute'],says:'Thighs and glutes',yaw:44,seq:[[1,2.2],[1,.35],[0,1.3],[0,.6]],
  pose(u){const g=squat(u),lean=lerp(1,27,ease(u)),S=top(g.hip,lean),c=add(S,[0,-.13,.215]);return {hip:g.hip,lean,nod:lean*.8,c,foot:feet(.17,.34,lerp(.65,.42,u)),hand:both(s=>({h:[0,1,0],g:add(c,[.045*s,.03,0]),p:[.25*s,-1,.1]}))};},
  gear(p){dumbbell(p.c,[0,1,0]);}};
const hinge=(u,low)=>{const g=legs(lerp(2,low.sh,u),lerp(3,low.th,u)),lean=lerp(0,low.lean,u);return {g,lean,S:top(g.hip,lean)};};
const RDL={sh:5,th:40,lean:68};
M['Dumbbell Romanian deadlift']={work:['ham','glute'],says:'Hamstrings and glutes',yaw:112,seq:[[1,2.4],[1,.4],[0,1.3],[0,.6]],
  pose(u){const {g,lean,S}=hinge(u,RDL),[y,z]=hang(S,g,.02,.07);return {hip:g.hip,lean,nod:lean*.35,foot:feet(.10,.1),hand:both(s=>({h:[1,0,0],g:[.205*s,y,z],p:[.3*s,.2,-1]}))};},gear(p){p.hand.forEach(h=>dumbbell(h.g,[1,0,0]));}};
M['Box step-up']={work:['quad','glute'],says:'Thighs and glutes',yaw:-58,pitch:11,seq:[[1,1.5],[1,.5],[0,1.7],[0,.5]],
  pose(u){const z=lerp(.12,.485,u),y=lerp(.895,1.325,u),lean=lerp(14,2,u)+6*Math.sin(PI*u),hip=[0,y,z],S=top(hip,lean),up=ease(u/.72),on=ease((u-.38)/.62),sw=Math.sin(PI*u);
    return {hip,lean,nod:lean*.7,foot:[{a:[.1,lerp(.08,.48,up)+.09*Math.sin(PI*clamp(u*1.05)),lerp(0,.50,on)],d:[.1,-.45*sw,1],p:[.12,.1,1]},{a:[-.1,.48,.50],d:[-.1,0,1],p:[-.12,.1,1]}],hand:both(s=>({h:[0,0,1],g:add(S,[.23*s,-.54,.08+.10*sw*s]),p:[.3*s,0,-1]}))};},
  gear(){cube(0,.20,.60,.32,.20,.21,WOOD);cube(0,.405,.60,.325,.006,.215,[.70,.54,.35]);}};
M['One-arm dumbbell row']={work:['back','bi'],says:'Back and biceps',yaw:-58,pitch:14,seq:[[1,1.1],[1,.5],[0,1.8],[0,.3]],
  pose(u){const hip=[0,.895,0],lean=80,S=top(hip,lean);return {hip,lean,nod:12,foot:[{a:[.1,.505,-.40],d:[0,-.05,-1],p:[0,-.3,1]},{a:[-.21,.08,-.04],d:[-.12,0,1],p:[-.1,0,1]}],hand:[{h:[1,0,0],g:[.17,.492,.48],p:[.3,0,-1]},{h:[0,0,1],g:mix([-.235,S[1]-.565,.46],[-.25,.875,.17],u),p:[-.12,1,-.9]}]};},
  gear(p){bench(-.56,.72,.45,.13);dumbbell(p.hand[1].g,[0,0,1]);}};
M['Leg extension']={work:['quad'],says:'Front of the thighs',yaw:62,pitch:12,seq:[[1,1.3],[1,1],[0,2.2],[0,.3]],
  pose(u){const a=lerp(4,82,u),hip=[0,.675,0];return {hip,lean:-8,nod:-8,foot:both(s=>({a:[.09*s,hip[1]-LEN.shin*cos(a),LEN.thigh+LEN.shin*sin(a)],d:[.05*s,sin(a),cos(a)],p:[0,1,.3]})),hand:both(s=>({h:[0,0,1],g:[.24*s,.62,-.02],p:[.4*s,0,-1]}))};},
  gear(p){bench(-.14,.37,.56);const d=dir(-8),f=front(-8);box([0,.94,-.225],[1,0,0],d,f,[.14,.32,.03],PAD);cube(0,.40,-.25,.03,.38,.03,FRAME);cube(0,.02,-.25,.22,.02,.05,FRAME);
    const c=mix(p.foot[0].a,p.foot[1].a,.5),t=p.foot[0].d,k=[0,.60,LEN.thigh+.01],o=add(add(c,mul([0,t[1],t[2]],.082)),mul(unit(sub([0,.675,LEN.thigh],c)),.06));rod(add(o,[-.21,0,0]),add(o,[.21,0,0]),.045,PAD);for(const s of [1,-1]){rod(add(o,[.225*s,0,0]),add(k,[.225*s,0,0]),.016,FRAME);rod(add(k,[.225*s,0,0]),[.12*s,.52,.33],.016,FRAME);rod([.24*s,.62,-.09],[.24*s,.62,.06],.014,STEEL);rod([.24*s,.62,-.09],[.12*s,.53,-.09],.012,FRAME);}}};
M['Dead bug']={work:['abs'],says:'Core',yaw:66,pitch:18,alt:true,seq:[[1,1.8],[1,.5],[0,1.5],[0,.3]],
  // right arm with left leg, then the other pair
  pose(u,side){const hy=.135,hip=[0,hy,0],leg=side?1:0,arm=1-leg;return {hip,lean:-90,nod:4,foot:both(s=>{const v=(s>0?0:1)===leg?u:0,k=lerp(0,72,v),b=lerp(90,14,v),K=[.1*s,hy+LEN.thigh*cos(k),LEN.thigh*sin(k)],sh=lerp(90,83,v);return {a:add(K,[0,-LEN.shin*cos(sh)*(v?1:0),LEN.shin*sin(sh)]),d:[0,1,.25],p:[0,1,-.1]};}),
    hand:both(s=>{const v=(s>0?0:1)===arm?u:0,a=lerp(2,84,v);return {h:[0,0,1],g:[.19*s,hy+.578*cos(a),-.5-.578*sin(a)],p:[.5*s,-.2,.6]};})};},
  gear(){cube(0,.004,-.1,.34,.004,1.0,PAD);}};
}

/* ---------- DJ's own moves: warm-up, power, core, speed, ball drills and stretches ----------
   Same format as MOVES above. Extra here: twist = shoulders turned to the left, look = head turned to the left (degrees),
   tf = the whole body placed in the room (side planks, turns), turf = green floor, title = name read aloud. */
{const {both,mix,add,sub,mul,unit,lerp,ease,clamp,sin,cos,LEN,rod,box,cube,ball,limb,cross,dot,len,step,flat,IRON,STEEL,PAD,FRAME,SHORT}=FIG.kit,M=FIG.MOVES,PI=Math.PI,TAU=2*PI;
const CONE=[1,.48,.10],RED=[.89,.23,.23],BLUE=[.18,.61,1],WOOD=[.60,.45,.28],LINE=[.82,.86,.88],up=l=>[0,cos(l),sin(l)],front=l=>[0,-sin(l),cos(l)],sho=(hip,l)=>add(hip,mul(up(l),LEN.spine));
const mat=(z0,z1,w=.32)=>cube(0,.004,(z0+z1)/2,w,.004,(z1-z0)/2,PAD);
// value of a track [[u, number or list], ...] at u, easing between the points
const track=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const [a,p]=K[i],[b,q]=K[i+1],t=ease((u-a)/(b-a));return Array.isArray(p)?p.map((v,k)=>lerp(v,q[k],t)):lerp(p,q,t);};
const line=(K,u)=>{let i=0;while(i<K.length-2&&u>K[i+1][0])i++;const [a,p]=K[i],[b,q]=K[i+1];return mix(p,q,clamp((u-a)/(b-a)));};
const hump=(u,a,b)=>u<=a||u>=b?0:Math.sin(PI*(u-a)/(b-a));
/* a foot on the floor; heel = how far the heel is up, in degrees */
const flatY=h=>Math.max(.08*cos(h)+.10*sin(h),.155*sin(h)+.065*cos(h),.08);
const planted=(x,z,o={})=>{const h=o.heel||0,s=x<0?-1:1,t=o.toe===undefined?.12*s:o.toe;return {a:[x,flatY(h)+(o.y||0),z],d:[t,-Math.tan(Math.min(80,h)*PI/180)*Math.hypot(t,1),1],p:o.p||[.12*s,.1,1]};};
const stand=(w=.1,z=0)=>both(s=>planted(w*s,z));
/* arms from angles: up = upper arm forward of hanging down, bend = elbow bend, out = elbow away from the body */
const swing=(S,s,a,bend=90,out=.05,tw=0)=>{const o=add(S,[LEN.sho*s*cos(tw),0,-LEN.sho*s*sin(tw)]),e=add(o,mul(unit([out*s*4,-cos(a),sin(a)]),LEN.arm)),g=add(e,mul(unit([-.12*s,-cos(a+bend),sin(a+bend)]),LEN.fore-.004));return {h:[0,.35,1],g,p:sub(e,mix(o,g,.5))};};
const onHip=(hip,lean,s)=>({h:[0,.3,1],g:add(add(hip,mul(up(lean),.10)),add([.185*s,0,0],mul(front(lean),.05))),p:[1*s,-.1,-.7]});
/* legs from angles: th = thigh forward of straight down, kn = knee bend, ft = toes up or down. The lowest foot sits on the floor. */
function strides(L,air=0){const R=L.map(([th,kn,ft],i)=>{const s=i?-1:1,K=[LEN.hip*s,-LEN.thigh*cos(th),LEN.thigh*sin(th)],sh=th-kn,A=add(K,[0,-(LEN.shin-.002)*cos(sh),(LEN.shin-.002)*sin(sh)]);return {A,K,low:A[1]-flatY(Math.max(0,-ft)),ft};}),y=-Math.min(R[0].low,R[1].low)+air;
  return {hip:[0,y,0],foot:R.map(q=>({a:add(q.A,[0,y,0]),d:[0,sin(q.ft),cos(q.ft)],p:add(sub(q.K,mul(q.A,.5)),[0,0,.02])}))};}
const opp=u=>(u+.5)%1;
// something that slides past on the floor: gives the z of every item, fading in and out at the ends
const passing=(gap,off,z0,z1,f)=>{for(let z=Math.ceil((z0-off)/gap)*gap+off;z<z1;z+=gap){const k=Math.min(1,(z-z0)/.18,(z1-z)/.18);if(k>.03)f(z,k);}};
const cone=(x,z,c=CONE,k=1)=>{const r=(y,q)=>({c:[x,y*k,z],q:q*k});for(const [a,b] of [[r(0,.10),r(.22,.022)]])limb(a.c,b.c,[0,0,1],[[0,a.q],[1,b.q]],flat(c),[.01,.3]);cube(x,.006,z,.115*k,.006,.115*k,c);};
// a soccer ball. roll = degrees it has rolled forward, side = degrees to the figure's left
const G=(1+Math.sqrt(5))/2,DOTS=[];for(const a of [1,-1])for(const b of [G,-G])DOTS.push(unit([0,a,b]),unit([a,b,0]),unit([b,0,a]));
const R0=.11;
const soccer=(c,roll=0,side=0)=>{const sp=v=>{const [x,y,z]=v,a=[x,y*cos(roll)-z*sin(roll),y*sin(roll)+z*cos(roll)];return [a[0]*cos(side)+a[1]*sin(side),-a[0]*sin(side)+a[1]*cos(side),a[2]];};
  ball(c,sp([1,0,0]),sp([0,1,0]),sp([0,0,1]),R0,R0,R0,(w,x,y)=>{const q=Math.sqrt(Math.max(0,1-w*w)),n=[q*x,q*y,w];let m=0;for(const d of DOTS)m=Math.max(m,dot(n,d));const k=step(.90,.945,m);return [lerp(.95,.10,k),lerp(.95,.11,k),lerp(.94,.13,k)];},30);};
const rebounder=(z,tilt=12)=>{const y=[0,cos(tilt),sin(tilt)],at=(x,h)=>add([x,.05,z],mul(y,h));for(const s of [1,-1]){rod(at(.55*s,0),at(.55*s,1),.022,FRAME);rod(at(.55*s,.85),[.55*s,.03,z+.55],.018,FRAME);rod(at(.55*s,0),[.55*s,.03,z+.55],.018,FRAME);}rod(at(-.55,1),at(.55,1),.022,FRAME);rod(at(-.55,0),at(.55,0),.022,FRAME);
  for(let i=1;i<8;i++)rod(at(-.55+i*.1375,0),at(-.55+i*.1375,1),.005,LINE,6);for(let i=1;i<7;i++)rod(at(-.55,i/7),at(.55,i/7),.005,LINE,6);};
const E=(id,o)=>{M[id]=o;};

/* ---- warm-up ---- */
E('Skipping rope',{work:['calf'],says:'Warms up your legs and ankles',yaw:36,pitch:9,cycle:.62,pose(u){const j=hump(u,.24,.76),y=.905+.075*j-.02*(1-j),heel=lerp(18,38,j);
  const hip=[0,y,0],S=sho(hip,2);return {u,hip,lean:2,nod:2,foot:both(s=>planted(.085*s,-.02,{heel,y:.075*j})),hand:both(s=>({h:[1,0,0],g:[.40*s,S[1]-.40+.012*Math.sin(TAU*u),S[2]+.16],p:[.35*s,-.3,-1]}))};},
  gear(p){const a=360*(.5-p.u),L=p.hand[0].g,Q=p.hand[1].g,R=L[1]-.012;let prev=null;for(let i=0;i<=22;i++){const t=i/22,r=R*Math.pow(Math.sin(PI*t),.55),x=lerp(L[0]+.10,Q[0]-.10,t)*(1+.12*Math.sin(PI*t)),c=[x,L[1]-r*cos(a),L[2]-.10*Math.sin(PI*t)+r*sin(a)];if(prev)rod(prev,c,.009,CONE,7);prev=c;}for(const s of [1,-1]){const g=p.hand[s>0?0:1].g;rod(add(g,[-.05*s,0,0]),add(g,[.10*s,0,0]),.015,IRON,10);}}});
E('Band walk',{work:['glute'],says:'Hips and glutes',yaw:20,pitch:8,cycle:4,pose(u){ // two steps left, two steps right
  const X0=[[0,-.36],[.125,-.12],[.25,-.12],[.375,.14],[.5,.14],[.625,-.10],[.75,-.10],[.875,-.36],[1,-.36]],X1=[[0,-.62],[.125,-.62],[.25,-.38],[.375,-.38],[.5,-.14],[.625,-.38],[.75,-.38],[.875,-.62],[1,-.62]];
  const L=[[0,-.36+.24],[.125,.12],[.25,.12],[.375,.36],[.5,.36],[.625,.36],[.75,.12],[.875,.12],[1,-.12]],R=[[0,-.36],[.125,-.36],[.25,-.12],[.375,-.12],[.5,.12],[.625,-.12],[.75,-.12],[.875,-.36],[1,-.36]];
  const l=track(L,u),r=track(R,u),up1=hump(u,0,.125)+hump(u,.25,.375)+hump(u,.625,.75)+hump(u,.875,1),up2=hump(u,.125,.25)+hump(u,.375,.5)+hump(u,.5,.625)+hump(u,.75,.875);
  const x=(l+r)/2,hip=[x,.80,-.13],lean=22,S=sho(hip,lean);return {hip,lean,nod:18,foot:[planted(l+.0,0,{y:.045*up1,toe:.08,p:[.32,0,1]}),planted(r,0,{y:.045*up2,toe:-.08,p:[-.32,0,1]})],hand:both(s=>({h:[0,1,0],g:[x+.05*s,S[1]-.17,S[2]+.32],p:[.7*s,-.8,-.3]}))};},
  gear(p){const k=FIG.kit.skeleton(p).leg.map(l=>mix(l.k,l.a,.12)),r=.062,n=20,at=i=>{const t=TAU*i/n,c=Math.cos(t)>0?k[0]:k[1];return add(c,[r*Math.cos(t)*1.05,0,r*Math.sin(t)]);};for(let i=0;i<n;i++)for(const y of [-.016,0,.016])rod(add(at(i),[0,y,0]),add(at(i+1),[0,y,0]),.010,BLUE,6);}});
E('Leg swings',{work:['ham','glute'],says:'Loosens your hips',yaw:62,pitch:8,cycle:1.9,pose(u){const a=16+44*Math.sin(TAU*u),hip=[0,.932,0],lean=2-.10*(a-16),S=sho(hip,lean),K=[-.09,-LEN.thigh*cos(a),LEN.thigh*sin(a)],kn=a<16?(16-a)*.7:4,sh=a-kn,A=add(K,[0,-.428*cos(sh),.428*sin(sh)]);
  return {hip,lean,nod:lean,foot:[planted(.075,0),{a:add(hip,A),d:[0,sin(sh)*1,cos(sh)],p:add(sub(K,mul(A,.5)),mul([0,sin(a),cos(a)],.1))}],hand:[{h:[0,1,0],g:[.50,1.08,.10],p:[.4,-1,-.3]},{...swing(S,-1,-(a-16)*.55,28)}]};},
  gear(){rod([.50,0,.10],[.50,1.30,.10],.022,FRAME);cube(.50,.015,.10,.13,.015,.13,FRAME);}});
E('Lunge with a twist',{work:['quad','glute'],says:'Legs and hips',yaw:44,alt:true,seq:[[.6,1.1],[1,.7],[1,.2],[.6,.5],[0,1],[0,.3]],pose(u,side){const a=side?-1:1,i=side?1:0,go=ease(u/.55),low=ease((u-.05)/.5),tw=ease((u-.6)/.4)*42*a,hip=[0,lerp(.93,.555,low),lerp(0,.34,go)],lean=3,S=sho(hip,lean),f=[];
  f[i]=planted(.10*a,lerp(0,.74,go),{y:.10*hump(u,0,.5)});f[1-i]=planted(-.10*a,0,{heel:lerp(0,57,ease((u-.08)/.45)),toe:-.06*a,p:[-.08*a,-.5*low,1]});
  const c=add(S,add([sin(tw)*.36,0,cos(tw)*.36],[0,-.20,0]));return {hip,lean,nod:3,twist:tw,foot:f,hand:both(s=>({h:[0,1,0],g:add(c,[.045*s*cos(tw),0,-.045*s*sin(tw)]),p:[(.8*s)*cos(tw)-.2*sin(tw),-.7,-.8*s*sin(tw)-.2*cos(tw)]}))};},gear(){}});

/* ---- strength and power ---- */
E('Push-ups',{work:['chest','tri'],says:'Chest and triceps',yaw:62,pitch:10,seq:[[1,1.5],[1,.15],[0,.9],[0,.3]],pose(u){const hy=.045,ay=.165,L=LEN.spine+LEN.thigh+LEN.shin-.001,ang=y=>Math.asin((y-ay)/L)*180/PI,y=lerp(hy+.57,hy+.17,u),t=ang(y),lean=90-t,S=[0,y,L*cos(t)-.72],hip=sub(S,mul(up(lean),LEN.spine)),z=L*cos(ang(hy+.57))-.72+.02;
  return {hip,lean,nod:6,foot:both(s=>({a:add(add(hip,[LEN.hip*s,0,0]),mul(up(lean),-(L-LEN.spine))),d:[0,-1,.12+.5*sin(t)],p:[0,-1,0]})),hand:both(s=>({h:[1,0,0],g:[.22*s,hy,z],p:[.45*s,.25,-1]}))};},gear(){mat(-.85,.85);}});
const LYE=.125,brg=(u,top)=>{const S=[0,LYE,-.5],lean=-90-top*u,hip=sub(S,mul(up(lean),LEN.spine));return {hip,lean,nod:lean+90};};
E('Single-leg glute bridge',{work:['glute'],says:'Glutes',yaw:66,pitch:12,alt:true,seq:[[1,1],[1,1],[0,1.4],[0,.3]],pose(u,side){const p=brg(u,25),i=side?0:1,s=i?-1:1,a0=[-.12*s,.08,.40],v=[0,a0[1]-p.hip[1],a0[2]-p.hip[2]],l=len(v),x=l/2,q=Math.sqrt(LEN.thigh**2-x*x),d=unit(add(mul(unit(v),x),mul(unit([0,v[2],-v[1]]),q)));
  p.foot=[];p.foot[1-i]={a:a0,d:[-.1*s,0,1],p:[-.05*s,1,.3]};p.foot[i]={a:add(p.hip,add([.1*s,0,0],mul(d,.855))),d:unit(add(mul(d,.45),[0,d[2],-d[1]])),p:[0,d[2],-d[1]]};p.hand=both(s=>({h:[1,0,0],g:[.30*s,.05,.03],p:[1*s,.1,0]}));return p;},gear(){mat(-.95,.62);}});
// the body on its side: local up runs along the room's x, local left points at the floor
const onSide=(o,t)=>({o,x:[sin(t),-cos(t),0],y:[cos(t),sin(t),0],z:[0,0,1]}),into=(t,v)=>{const q=sub(v,t.o);return [dot(q,t.x),dot(q,t.y),dot(q,t.z)];};
E('Side plank',{work:['abs'],says:'Side of your stomach',yaw:-14,pitch:10,hold:4,pose(u){const Sy=.512,A=.105,L=1.355,t=Math.asin((Sy-A)/L)*180/PI,hip=[0,Sy-LEN.spine*sin(t),0],tf=onSide(hip,t),S=add(hip,mul(tf.y,LEN.spine)),el=add(S,mul(tf.x,LEN.sho));
  return {hip:[0,0,0],lean:0,nod:0,breath:u,tf,foot:[{a:[.05,-.852,.02],d:[0,-.1,1],p:[0,0,1]},{a:[-.055,-.852,-.0],d:[0,-.1,1],p:[0,0,1]}],hand:[{h:into({...tf,o:[0,0,0]},[1,0,0]),g:into(tf,[el[0]+.02,.045,.293]),p:into({...tf,o:[0,0,0]},[0,-1,-.2])},{h:[0,.3,1],g:[-.195,.06,.07],p:[-1,-.05,-.7]}]};},
  gear(){cube(-.18,.004,.06,.98,.004,.34,PAD);}});
E('Copenhagen plank',{work:['inner','abs'],says:'Inner thighs and stomach',yaw:-14,pitch:12,seq:[[1,1.1],[1,3],[0,1.2],[0,.4]],pose(u){const Sy=lerp(.507,.532,u),ky=.512,D=LEN.spine+LEN.thigh,hy=lerp(.345,.455,u);
  // hips lift until shoulders, hips and the knee on the bench are in one line
  const t=Math.asin((Sy-hy)/LEN.spine)*180/PI,hip=[0,hy,0],tf=onSide(hip,t),S=add(hip,mul(tf.y,LEN.spine)),el=add(S,mul(tf.x,LEN.sho)),dirw=v=>into({...tf,o:[0,0,0]},v);
  const h1=add(hip,mul(tf.x,-LEN.hip)),kx=h1[0]-Math.sqrt(LEN.thigh**2-(ky-h1[1])**2),top=[kx-LEN.shin+.003,ky-.005,0],h0=add(hip,mul(tf.x,LEN.hip)),low=lerp(.10,.215,u),bot=[h0[0]-Math.sqrt(.8575**2-(h0[1]-low)**2-.0004),low,.02];
  return {hip:[0,0,0],lean:0,nod:0,tf,top,only:1,foot:[{a:into(tf,bot),d:dirw([-.1,0,1]),p:[0,0,1]},{a:into(tf,top),d:dirw([-.1,0,1]),p:dirw([0,-.02,1])}],hand:[{h:dirw([1,0,0]),g:into(tf,[el[0]+.02,.045,.293]),p:dirw([0,-1,-.2])},{h:[0,.3,1],g:[-.195,.06,.07],p:[-1,-.05,-.7]}]};},
  gear(){cube(.18,.004,.08,.62,.004,.34,PAD);cube(-.72,.415,0,.36,.035,.14,PAD);for(const x of [-1.02,-.42])for(const s of [1,-1])rod([x,.38,.12*s],[x,0,.17*s],.018,FRAME);}});
const sq=u=>{const sh=33*sin(90*u),th=90*u,k=[0,.08+LEN.shin*cos(sh),LEN.shin*sin(sh)];return {hip:[0,k[1]+LEN.thigh*cos(th),k[2]-LEN.thigh*sin(th)],lean:lerp(0,38,Math.pow(u,.8))};};
E('Squat jumps',{work:['quad','glute'],says:'Leg power, soft landings',yaw:48,pitch:9,cycle:2.8,pose(u){const q=track([[0,.12],[.24,.62],[.30,.62],[.375,.02],[.57,.02],[.70,.58],[.80,.58],[1,.12]],u),f=clamp((u-.38)/.19),air=u>.38&&u<.57?4*.30*f*(1-f):0,g=sq(q),heel=track([[0,0],[.30,0],[.38,48],[.53,42],[.585,16],[.63,0],[1,0]],u),lift=flatY(heel)-.08;
  const hip=add(g.hip,[0,air+lift*(q<.3?1:.5),0]),S=sho(hip,g.lean),a=track([[0,6],[.20,-48],[.25,-48],[.43,150],[.55,120],[.70,38],[.80,38],[1,6]],u);return {hip,lean:g.lean,nod:g.lean*.7,foot:both(s=>planted(.14*s,0,{heel,y:air,toe:.2*s,p:[lerp(.45,.32,q)*s,0,1]})),hand:both(s=>swing(S,s,a+g.lean*.4,28))};},gear(){}});
E('Skater bounds',{work:['quad','glute'],says:'Side-to-side power',yaw:10,pitch:9,alt:true,seq:[[1,.62],[1,1],[1,0.01]],title:'Skater bounds',pose(u,side){const a=side?-1:1; // from the foot on side a to the other foot
  const X=.52,f=clamp((u-.16)/.62),air=.17*4*f*(1-f)*(u>.16&&u<.78?1:0),x=lerp(X,-X,ease(clamp((u-.04)/.80))),bend=track([[0,.40],[.14,.30],[.45,.12],[.78,.30],[1,.40]],u),g=sq(bend),hip=[a*(x*.92),g.hip[1]+air-.055,-.13*bend*2],lean=track([[0,24],[.45,14],[1,24]],u),S=sho(hip,lean),F=[],i=side?1:0;
  F[i]=(()=>{const t=ease((u-.16)/.72),pt=add(mix([X*a,.08,0],[-(X-.20)*a,.32,-.42],t),[0,.10*hump(u,.16,.8)+air*.6*(1-t),0]);return {a:pt,d:[.1*a,-.75*Math.min(1,t*2)-.7*hump(u,.1,.4),1],p:[.15*a,-.2*t,1]};})();
  F[1-i]=(()=>{const t=ease(u/.78),pt=add(mix([-(X-.20)*-a*1,.32,-.42],[-X*a,.08,0],t),[0,.06*hump(u,.1,.7),0]);return {a:pt,d:[-.1*a,-.75*(1-t),1],p:[-.12*a,-.2*(1-t),1]};})();
  const w=lerp(1,-1,ease(u))*a;return {hip,lean,nod:lean*.8,twist:-16*w,foot:F,hand:both(s=>swing(S,s,s*w>0?lerp(10,-38,Math.abs(w)):lerp(10,42,Math.abs(w)),75,.10))};},gear(){}});
E('Nordic hamstring lowers',{work:['ham'],says:'Hamstrings',yaw:66,pitch:10,seq:[[1,4],[1,.4],[0,1.3],[0,.7]],pose(u){const K=[0,.065,-.35],a=66*Math.pow(u,1.1),d=up(a),hip=add(K,mul(d,LEN.thigh)),S=sho(hip,a),Se=add(K,mul(up(66),.93)),floor=[0,.045,Se[2]+.13],t=ease((u-.55)/.42);
  return {hip,lean:a,nod:4,foot:both(s=>({a:add(K,[LEN.hip*s,.025,-.428]),d:[0,-.18,-1],p:[0,-1,.12]})),hand:both(s=>({h:[1,0,0],g:mix(add(S,add([.17*s,0,0],add(mul(d,-.10),mul(front(a),.30)))),[.21*s,floor[1],floor[2]],t),p:[.7*s,-.8,-.5]}))};},
  gear(){mat(-.95,.75);cube(0,.035,-.33,.22,.03,.12,SHORT);rod([-.26,.175,-.765],[.26,.175,-.765],.045,PAD,20);for(const s of [1,-1]){rod([.25*s,.175,-.765],[.25*s,.02,-.765],.018,FRAME);cube(.25*s,.012,-.765,.05,.012,.16,FRAME);}}});
E('Single-leg calf raises',{work:['calf'],says:'Calves',yaw:66,pitch:9,alt:true,seq:[[1,1],[1,1],[0,2],[0,.5]],pose(u,side){const i=side?1:0,s=i?-1:1,h=lerp(-20,42,u),st=.16,B=[.06*s,st,.06],an=[B[0],B[1]+.08*cos(h)+.10*sin(h),B[2]-.10*cos(h)+.08*sin(h)],hip=[0-.02*s,an[1]+.853,-.03],S=sho(hip,1),F=[];
  F[i]={a:an,d:[0,-sin(h),cos(h)],p:[.03*s,.05,1]};F[1-i]={a:[-.09*s,an[1]+.17,-.27],d:[0,-1,.55],p:[-.05*s,-.3,1]};return {hip,only:i,lean:1,nod:1,foot:F,hand:[{h:[1,0,0],g:[.2,1.36,.40],p:[.4,-1,-.3]},{h:[1,0,0],g:[-.2,1.36,.40],p:[-.4,-1,-.3]}]};},
  gear(){cube(0,.08,.20,.32,.08,.16,WOOD);cube(0,.95,.475,.5,.95,.03,[.24,.27,.32]);}});

/* ---- running ---- */
const ANG=(K,u,air,w=1)=>strides([track(K,u),track(K,opp(u))],air);
const SPR=[[0,[26,18,2]],[.14,[2,26,0]],[.32,[-27,14,-52]],[.46,[-8,88,-60]],[.60,[42,112,-20]],[.74,[78,98,4]],[.88,[56,42,6]],[1,[26,18,2]]];
const JOG=[[0,[18,16,2]],[.16,[2,24,0]],[.38,[-18,14,-42]],[.55,[4,72,-40]],[.75,[42,66,0]],[.90,[32,28,4]],[1,[18,16,2]]];
const HIGH=[[0,[8,14,0]],[.18,[0,16,0]],[.36,[-6,12,-34]],[.48,[24,80,-30]],[.66,[88,98,4]],[.80,[72,86,4]],[1,[8,14,0]]];
const running=(K,o)=>u=>{const g=ANG(K,u,(o.air||0)*Math.max(0,Math.cos(2*TAU*(u-o.at||0)))),lean=o.lean,S=sho(g.hip,lean),w=Math.cos(TAU*(u-(o.ph===undefined?.02:o.ph)));return {u,hip:g.hip,lean,nod:lean*.7,twist:-10*w*(o.tw===undefined?1:o.tw),foot:g.foot,hand:both(s=>swing(S,s,(o.mid||-8)-w*s*(o.arm||42)+lean*.5,90))};};
const stripes=(gap,v,w=.42)=>p=>passing(gap,-((p.u*v)%gap),-.75,1.35,(z,k)=>cube(0,.007,z,w*k,.007,.022,LINE));
E('Sprint',{work:['quad','glute','ham'],says:'Drive your knees and arms',yaw:62,pitch:7,cycle:.72,turf:true,pose:running(SPR,{lean:13,air:.05,at:.42,arm:50}),gear:stripes(.7,1.4)});
E('High knees',{work:['quad','abs'],says:'Knees up, stay tall',yaw:52,pitch:7,cycle:.62,turf:true,pose:running(HIGH,{lean:2,air:.02,at:.42,arm:38,ph:.16}),gear:stripes(.6,.6)});
E('A-skip',{work:['quad','glute'],says:'Knee to hip height, opposite arm',yaw:56,pitch:7,cycle:1.15,turf:true,pose(u){const K=[[0,[6,10,0]],[.14,[2,14,-20]],[.26,[0,10,-30]],[.38,[0,16,0]],[.50,[0,8,-18]],[.60,[30,64,-10]],[.74,[88,96,4]],[.84,[70,82,2]],[1,[6,10,0]]],g=ANG(K,u,.055*Math.max(0,Math.sin(2*TAU*(u-.14)))),S=sho(g.hip,1),w=Math.cos(TAU*(u-.24));return {u,hip:g.hip,lean:1,nod:1,twist:-8*w,foot:g.foot,hand:both(s=>swing(S,s,w*s*46,88))};},gear:stripes(.6,.6)});
// quick feet: each foot lands flat in its box and the ladder slides back underneath
const steps=(u,f,L,lift,off=[0,0])=>both(s=>{const i=s>0?0:1,q=(u+(i?.5:0))%1,on=q<f,r=on?q/f:(q-f)/(1-f),z=on?lerp(L*f/2,-L*f/2,r):lerp(-L*f/2,L*f/2,ease(r));return planted(.10*s,z+off[i],{y:on?0:lift*Math.sin(PI*r),heel:on?0:34*Math.sin(PI*Math.min(1,r*1.4))});});
const ladder=(L,at)=>p=>{passing(.45,((at-.225-p.u*L)%.45),-.75,1.35,(z,k)=>cube(0,.007,z,.27*k,.007,.016,CONE));for(const s of [1,-1])cube(.27*s,.007,.30,.012,.007,1.02,LINE);};
const quick=(L,f,lift,off,y=.875)=>u=>{const hip=[0,y+.012*Math.cos(2*TAU*u),0],lean=9,S=sho(hip,lean),w=Math.cos(TAU*(u-.05));return {u,hip,lean,nod:-6,twist:-7*w,foot:steps(u,f,L,lift,off),hand:both(s=>swing(S,s,-2-w*s*30,92))};};
E('One foot in each box',{work:[],says:'Quick, light feet',yaw:40,pitch:20,cycle:.62,turf:true,pose:quick(.90,.46,.15),gear:ladder(.90,.90*.23+.08)});
E('Two feet in each box',{work:[],says:'Quick, light feet',yaw:40,pitch:20,cycle:.56,turf:true,pose:quick(.45,.5,.12,[.1125,-.1125]),gear:ladder(.45,.45*.25+.1125+.08)});
const hurdle=(z,k,h=.18)=>{for(const s of [1,-1]){rod([.30*s,0,z],[.30*s,h*k,z],.014,RED,10);cube(.30*s,.008,z,.012,.008,.10,RED);}rod([-.30,h*k,z],[.30,h*k,z],.014,RED,10);};
E('Two-foot hops',{work:['quad','glute'],says:'Soft, quiet landings',yaw:58,pitch:9,cycle:1.0,turf:true,pose(u){const f=clamp((u-.32)/.50),air=u>.32&&u<.82?4*.20*f*(1-f):0,q=track([[0,.40],[.18,.44],[.33,.05],[.55,.22],[.80,.12],[1,.40]],u),g=sq(q),tuck=.13*hump(u,.36,.80),heel=track([[0,0],[.22,0],[.34,46],[.60,20],[.80,14],[.90,0],[1,0]],u);
   const hip=add(g.hip,[0,air+(flatY(heel)-.08)*.7,0]),S=sho(hip,g.lean),a=track([[0,4],[.20,-42],[.40,70],[.80,40],[1,4]],u);return {u,hip,lean:g.lean,nod:g.lean*.7,foot:both(s=>planted(.10*s,.04*hump(u,.3,.85),{heel,y:air+tuck,p:[.14*s,0,1]})),hand:both(s=>swing(S,s,a,60))};},
  gear(p){const v=.7*ease((p.u-.30)/.54);passing(.7,(.35-v),-.85,1.5,(z,k)=>hurdle(z,Math.min(1,k*1.5)));}});
E('Quick feet over hurdles',{work:['quad'],says:'Knees up, arms moving',yaw:58,pitch:9,cycle:.74,turf:true,pose(u){return quick(1.0,.44,.40,[0,0],.885)(u);},gear(p){passing(.5,((1.0*.22+.25-p.u*1.0)%.5),-.85,1.5,(z,k)=>hurdle(z,Math.min(1,k*1.5),.16));}});

/* the whole body turned to face a direction: hands and feet are given in the room */
const facing=(o,y)=>({o,x:[cos(y),0,-sin(y)],y:[0,1,0],z:[sin(y),0,cos(y)]});
const place=(c,y,p)=>{const t=facing([c[0],0,c[2]],y),v0={...t,o:[0,0,0]},dv=v=>into(t0(v0),v);function t0(q){return q;}
  return {...p,hip:[0,c[1],0],tf:t,foot:p.foot.map(f=>({a:into(t,f.a),d:into(v0,f.d),p:into(v0,f.p)})),hand:p.hand||both(s=>p.arms(sho([0,c[1],0],p.lean),s))};};
const footAt=(x,z,y,o={})=>{const h=o.heel||0,k=y+(o.out||0);return {a:[x,flatY(h)+(o.y||0),z],d:[sin(k),-Math.tan(Math.min(80,h)*PI/180),cos(k)],p:[sin(k),.1,cos(k)]};};
E('Touch the line',{work:['quad','glute'],says:'Stay low, push off hard',yaw:14,pitch:12,alt:true,seq:[[.5,.75],[1,.55],[1,.12]],turf:true,pose(u,side){const a=side?-1:1; // from the line on side -a to the line on side a
   const x=track([[0,-.46],[.12,-.44],[.55,.12],[.86,.44],[1,.46]],u)*a,yaw=track([[0,-52],[.30,70],[.62,78],[1,52]],u)*a,low=track([[0,1],[.22,.45],[.48,0],[.70,.35],[1,1]],u),y=lerp(.86,.50,low),lean=lerp(16,72,low);
   // outside foot on the line, inside foot steps through
   const O=track([[0,-.42],[.34,-.42],[.80,.86],[1,.86]],u)*a,Q=track([[0,-.86],[.12,-.86],[.60,.42],[1,.42]],u)*a,oz=track([[0,-.16],[.34,-.16],[.80,.12],[1,.12]],u),qz=track([[0,.12],[.12,.12],[.60,-.16],[1,-.16]],u),lo=hump(u,.34,.80),lq=hump(u,.12,.60),F=[],i=side?1:0;
   F[i]=footAt(O,oz,yaw*.75,{y:.16*lo,heel:30*lo});F[1-i]=footAt(Q,qz,yaw*.75,{y:.16*lq,heel:40*lq});
   const p=place([x,y,-.12*low],yaw,{u,lean,nod:lean*.6,foot:F,arms:(S,s)=>swing(S,s,(s*a>0?1:-1)*-34*Math.cos(PI*u)+lean*.3,80)}),t=p.tf,hit=(w,l,sd)=>{const g=into(t,[l*a,.06,.24]),k=sd>0?0:1;p.hand[k]={h:[0,0,1],g:mix(p.hand[k].g,g,w),p:mix(p.hand[k].p,[.4*sd,.2,-.6],w)};};
   const w1=ease((u-.80)/.20),w0=1-ease(u/.18);if(w1>0)hit(w1,.93,a);if(w0>0)hit(w0,-.93,-a);return p;},
  gear(){for(const s of [1,-1])cube(.98*s,.007,.1,.025,.007,.55,LINE);}});
E('Get up and go',{work:['quad','glute','tri'],says:'React, then explode',yaw:64,pitch:9,seq:[[1,1.25],[1,.7],[0,2.2],[0,.9]],turf:true,pose(u){
   const hip=track([[0,[0,.14,0]],[.28,[0,.38,-.10]],[.55,[0,.62,.02]],[.80,[0,.80,.16]],[1,[0,.86,.34]]],u),lean=track([[0,90],[.28,76],[.55,66],[.80,36],[1,20]],u),S=sho(hip,lean);
   const l=track([[0,[.10,.17,-.84]],[.26,[.10,.17,-.84]],[.55,[.10,.10,.06]],[1,[.10,.10,.06]]],u),r=track([[0,[-.10,.17,-.84]],[.50,[-.10,.175,-.70]],[.62,[-.10,.19,-.60]],[.82,[-.10,.42,-.12]],[1,[-.10,.52,.42]]],u),k=ease((u-.72)/.28),lh=hump(u,.26,.55);
   const down=ease((u-.34)/.24),G=both(s=>({h:[1,0,0],g:[.25*s,.045,.47],p:[.6*s,.35,-1]})),run=both(s=>swing(S,s,s>0?52:-38,88));
   return {hip,lean,nod:lerp(10,lean*.7+10,u),foot:[{a:add(l,[0,.07*lh,0]),d:[0,lerp(-1.6,-.18,ease((u-.26)/.29)),1],p:[.35,lerp(-1,.15,ease((u-.05)/.3)),lerp(.25,1,ease((u-.05)/.3))]},{a:r,d:[0,lerp(-1.6,-.1,k),1],p:[-.05,lerp(-1,.4,k),lerp(.25,1,ease(u/.6))]}],hand:G.map((g,i)=>({h:mix(g.h,run[i].h,down),g:add(mix(g.g,run[i].g,down),[0,0,0]),p:mix(g.p,run[i].p,down)}))};},
  gear(){mat(-1.0,.80,.36);}});

/* ---- ball drills ---- */
const light=(y,lean,o={})=>(S,s)=>swing(S,s,(o.a||0)+(o.w||0)*s,o.b||62,.14);
E('Toe taps',{work:[],says:'Quick taps, eyes up',yaw:46,pitch:14,cycle:.80,turf:true,pose(u){const w=Math.cos(TAU*(u-.25)),hip=[0,.865+.012*Math.cos(2*TAU*u),-.02],lean=11,S=sho(hip,lean);return {hip,lean,nod:-4,twist:7*w,foot:both(s=>{const q=(u+(s>0?0:.5))%1,k=q<.60?Math.pow(Math.sin(PI*q/.60),.8):0,z=ease(clamp((k-.25)/.75));return {a:[lerp(.11,.045,k)*s,lerp(.08,.330,k),lerp(-.05,.185,z)],d:[0,-.22*k,1],p:[.12*s,.1,1]};}),hand:both(s=>swing(S,s,w*s*26+4,72,.10))};},gear(){soccer([0,R0,.30]);}});
E('Sole rolls',{work:[],says:'Roll it under your sole',yaw:26,pitch:14,cycle:2.4,turf:true,pose(u){const X=.17,half=u<.5,q=(half?u:u-.5)*2,a=half?-1:1,b=track([[0,-X],[.18,-X],[.80,X],[1,X]],q)*-a*-1; // the right foot rolls it to the left, then back
   const from=a*X,to=-a*X,bx=track([[0,from],[.18,from],[.80,to],[1,to]],q),sway=lerp(from,to,ease(q))*.10,F=[],i=half?1:0,on=q<.80?ease(q/.18):1-ease((q-.80)/.20),off=lerp(.05,-.04,ease((q-.18)/.62))*a;
   F[i]={a:mix([.13*a,.08,0],[bx+off,.325,.185],on),d:[0,-.12*on,1],p:[.25*a,.1,1]};F[1-i]=planted(-.13*a,0);const hip=[-.05*a*Math.sin(PI*q)*1,.875,-.02],lean=9,S=sho(hip,lean);return {bx,hip,lean,nod:-2,foot:F,hand:both(s=>swing(S,s,8+10*Math.sin(TAU*u)*s,55,.16))};},gear(p){soccer([p.bx,R0,.29],0,p.bx/R0*180/PI);}});
E('Inside to inside',{work:[],says:'Between the insides of both feet',yaw:18,pitch:13,cycle:.86,turf:true,pose(u){const c=Math.cos(TAU*u),bx=.075*c,hip=[.035*c,.855,-.02],lean=11,S=sho(hip,lean);return {bx,hip,lean,nod:-2,foot:both(s=>{const q=(u+(s>0?0:.5))%1,near=Math.max(0,Math.cos(TAU*q)),lift=.055*Math.max(0,Math.cos(TAU*(q-.02)));return planted((.075+.165+.035*(1-near)-.0)*s,0,{y:lift,toe:.10*s,p:[.12*s,.1,1]});}),hand:both(s=>swing(S,s,8-14*c*s,66,.14))};},gear(p){soccer([p.bx,R0,.07],0,p.bx/R0*180/PI);}});
E('Pull and push',{work:[],says:'Sole back, laces forward',yaw:58,pitch:12,alt:true,cycle:1.7,turf:true,pose(u,side){const a=side?1:-1,i=side?0:1,bz=track([[0,.52],[.16,.52],[.46,.20],[.60,.20],[1,.52]],u),x=.06*a,F=[],fz=track([[0,-.02],[.16,.42],[.44,.09],[.56,-.12],[.68,.075],[.80,.22],[1,-.02]],u),fy=track([[0,.08],[.16,.33],[.42,.325],[.56,.13],[.68,.13],[.80,.17],[1,.08]],u),pt=track([[0,0],[.16,.1],[.44,-.1],[.56,-.7],[.72,-.7],[1,0]],u);
   F[i]={a:[x+.03*a,fy,fz],d:[0,pt,1],p:[.12*a,.1,1]};F[1-i]=planted(-.12*a,-.02);const hip=[-.04*a,.87,-.04],lean=lerp(9,5,hump(u,0,.5)),S=sho(hip,lean),w=Math.sin(TAU*u);return {bz,x,hip,lean,nod:-3,foot:F,hand:both(s=>swing(S,s,6+20*w*s*a,60,.14))};},gear(p){soccer([p.x,R0,p.bz],p.bz/R0*180/PI);}});
E('Keep-ups',{work:[],says:'Small touches, toes up',yaw:58,pitch:7,cycle:1.5,turf:true,pose(u){const q=(u*2)%1,h=4*q*(1-q),a=u<.5?1:-1,n=u<.5?-1:1,bx=lerp(.07*a,.07*n,q),by=.50+.52*h,hip=[-.045*Math.cos(TAU*u),.905,-.03],lean=5,S=sho(hip,lean),k=s=>{const r=((u+(s>0?0:.5))%1+.5)%1-.5;return Math.pow(Math.max(0,Math.cos(PI*clamp(r/.30,-1,1)/2)),1.3);};
   return {q,bx,by,hip,lean,nod:lerp(16,-2,h),foot:both(s=>{const w=k(s);return {a:mix([.10*s,.08,-.01],[.072*s,.355,.33],w),d:[0,.16*w,1],p:[.12*s,.15,1]};}),hand:both(s=>swing(S,s,14+10*Math.cos(TAU*u)*s,58,.26))};},gear(p){soccer([p.bx,p.by,.43],-p.q*40);}});
/* passes against a rebounder. side a kicks, the ball comes back to the other foot */
const RZ=1.72,insideKick=(a,q,o={})=>{ // q: 0 = foot ready behind, .5 = contact, 1 = back on the floor
   const z=track([[0,0],[.28,-.32],[.5,.115],[.68,.34],[1,0]],q),y=track([[0,.08],[.28,.20],[.5,.125],[.68,.20],[1,.08]],q),t=track([[0,0],[.28,1],[.68,1],[1,0]],q);return {a:[lerp(.12,.115,t)*a,y,z],d:[lerp(.12,1.6,t)*a,0,lerp(1,.45,t)],p:[lerp(.12,.75,t)*a,.1,1]};};
const passing2=(u,a,K,o={})=>{ // K: contact time of the kick, ball reaches the net, ball is back
   const [c,n,b]=K,k0=c-.13*o.r,q=clamp((u-k0)/(.26*o.r)),i=a>0?0:1,F=[],spot=[.13*a,R0,.28],back=[-.13*a,R0,.28];let B=u<c?spot:u<n?mix(spot,[0,R0+.06,RZ-.10],(u-c)/(n-c)):u<b?mix([0,R0+.06,RZ-.10],back,(u-n)/(b-n)):back;
   F[i]=insideKick(a,q);F[1-i]=planted(-.12*a,.02);return {F,B,q};};
E('Pass and look back',{work:[],says:'Look over your shoulder',yaw:52,pitch:10,alt:true,cycle:2.9,turf:true,pose(u,side){const a=side?1:-1,{F,B,q}=passing2(u,a,[.13,.30,.66],{r:1}),i=a>0?0:1,look=track([[0,0],[.20,0],[.36,-104*a],[.50,-104*a],[.62,0],[1,0]],u),r=ease((u-.52)/.10)*(1-ease((u-.80)/.18));
   // receive with the other foot, open to the side, and set the ball for the next pass
   if(r>0){const g=insideKick(-a,.5),z=track([[0,.10],[.66,.12],[.74,.02],[1,.02]],u);F[1-i]={a:mix(F[1-i].a,[-.125*a,.135,z],r),d:mix(F[1-i].d,g.d,r),p:mix(F[1-i].p,g.p,r)};}
   if(u>.66){const z=track([[.66,.28],[.76,.20],[1,.28]],u);B[2]=z;}
   const tw=track([[0,0],[.08,20*a],[.18,-14*a],[.36,-46*a],[.50,-46*a],[.66,14*a],[1,0]],u),hip=[-.035*a*(hump(u,0,.28)-hump(u,.5,.95)),.875,-.02],lean=8,S=sho(hip,lean);return {u,B,hip,lean,nod:0,twist:tw,look:look*.62,foot:F,hand:both(s=>swing(S,s,6+tw*.5*s,56,.16,tw))};},
  gear(p){soccer(p.B,p.u<.66?p.B[2]*500:0);rebounder(RZ);}});
const oneTouch=(cyc,same)=>({work:[],yaw:52,pitch:10,alt:!same,cycle:cyc,turf:true,pose(u,side){const a=same?1:side?1:-1,k=same?a:-a; // ball leaves foot a, comes back to foot k
   const i=a>0?0:1,j=k>0?0:1,n=.46,spot=x=>[.13*x,R0,.28],B=u<n?mix(spot(a),[0,R0+.06,RZ-.10],u/n):mix([0,R0+.06,RZ-.10],spot(k),(u-n)/(1-n)),F=[],q1=.5+u/.30*.5,q0=(u-.70)/.30*.5,out=insideKick(a,Math.min(1,q1)),inn=insideKick(k,clamp(q0));F[0]=planted(.12,0);F[1]=planted(-.12,0);if(q1<1)F[i]=out;if(u>.70)F[j]=inn;
   const tw=track([[0,-6*a],[.14,-14*a],[.50,0],[.82,18*k],[1,-6*k]],u),hip=[lerp(-.03*a,-.03*k,ease((u-.3)/.4)),.868+.012*Math.abs(Math.sin(TAU*u)),-.02],lean=10,S=sho(hip,lean);return {u,B,hip,lean,nod:3,twist:tw,foot:F,hand:both(s=>swing(S,s,6+tw*.7*s,60,.16,tw))};},gear(p){soccer(p.B,p.B[2]*(p.u<.46?500:-500));rebounder(RZ);}});
E('One-touch passes',{...oneTouch(1.35),says:'Inside of the foot, first time'});E('Weak-foot passes',{...oneTouch(1.75,true),says:'Same foot every time'});
E('Touch it away',{work:[],says:'First touch past the cone',yaw:38,pitch:14,alt:true,cycle:2.7,turf:true,pose(u,side){const a=side?-1:1,X=.36,i=a>0?0:1; // comes in on side -a, leaves past the cone to side a
   const N=[0,R0+.06,RZ-.10],p0=[-X*a,R0,.30],p1=[(X+.13)*a,R0,.28],B=line([[0,mix(N,p0,.45)],[.20,p0],[.46,[(X*.7)*a,R0,.36]],[.60,p1],[.86,N],[1,mix(N,[X*a,R0,.30],.45)]],u),x=track([[0,-X],[.18,-X],[.52,X],[1,X]],u)*a,F=[];
   // touch with the far foot, two quick side steps, pass with the near foot
   const T=track([[0,0],[.08,0],[.20,1],[.27,1.15],[.36,0],[1,0]],u),fx=track([[0,-X-.12],[.27,-X-.02],[.44,X-.12],[1,X-.12]],u)*a,gx=track([[0,-X+.12],[.24,-X+.12],[.40,X+.12],[1,X+.12]],u)*a;
   F[1-i]={a:[fx-.06*a*Math.min(1,T),.08+.05*T+.07*hump(u,.30,.46),lerp(0,.24,clamp(T))],d:[lerp(-.12,-1.3,clamp(T))*a,0,1],p:[-.4*a,.1,1]};F[i]=planted(gx,0,{y:.08*hump(u,.24,.40)});
   const q=clamp((u-.46)/.28);if(q>0&&q<1){const k=insideKick(a,q);k.a[0]+=X*a;F[i]=k;}
   const tw=track([[0,0],[.20,10*a],[.36,0],[.53,18*a],[.66,-14*a],[1,0]],u),hip=[x,.865,-.02],lean=11,S=sho(hip,lean);return {u,B,hip,lean,nod:0,twist:tw,foot:F,hand:both(s=>swing(S,s,8+(tw*.6)*s,62,.16,tw))};},gear(p){cone(0,.42);soccer(p.B,p.B[2]*500);rebounder(RZ);}});
const N1=[0,.62,RZ+.02],hop=(a,b,h,t)=>add(mix(a,b,t),[0,4*h*t*(1-t),0]);
E('Thigh control',{work:[],says:'Cushion it, let it drop, pass',yaw:56,pitch:7,alt:true,cycle:2.8,turf:true,pose(u,side){const a=side?1:-1,i=a>0?0:1,T=[.10*a,.985,.26],D=[.13*a,R0,.30],k=track([[0,0],[.10,0],[.27,1],[.33,.90],[.46,0],[1,0]],u),hip=[-.045*a,.905,-.03],lean=lerp(4,-3,k),F=[];
   const B=u<.28?hop(add(N1,[0,0,-.1]),T,.38,u/.28):u<.36?hop(T,add(T,[0,-.02,.04]),.05,(u-.28)/.08):u<.52?mix(add(T,[0,-.02,.04]),D,Math.pow((u-.36)/.16,1.8)):u<.665?D:u<.82?mix(D,[0,.18,RZ-.10],(u-.665)/.155):mix([0,.18,RZ-.10],add(N1,[0,0,-.1]),ease((u-.82)/.18));
   const K=add([.09*a,hip[1],hip[2]],[0,lerp(-.43,-.03,k),lerp(.02,.428,k)]);F[1-i]=planted(-.11*a,0);F[i]=k>0?{a:mix([.11*a,.08,0],[.09*a,.49,.33],k),d:[0,-.25*k,1],p:[.06*a,.5,1]}:planted(.11*a,0);
   const q=clamp((u-.52)/.29);if(q>0&&q<1)F[i]=insideKick(a,q);const S=sho(hip,lean);return {B,hip,lean,nod:lerp(0,10,k),foot:F,hand:both(s=>swing(S,s,16+14*k,50,lerp(.18,.40,k)))};},gear(p){soccer(p.B,p.B[2]*300);rebounder(RZ,28);}});
const volley=(laces)=>({work:[],yaw:56,pitch:7,alt:true,cycle:1.9,turf:true,pose(u,side){const a=side?1:-1,i=a>0?0:1,P=[(laces?.10:.13)*a,.47,.50],Q=[-P[0],.47,.50],n=[0,.66,RZ-.02],c=.16,B=u<c?hop(n,P,.26,lerp(.62,1,u/c)):u<.46?hop(P,n,.10,(u-c)/(.46-c)):hop(n,Q,.26,(u-.46)/(1-.46)*.62),F=[]; // the next rep starts with the ball on its way down
   const k=track([[0,.55],[.05,.55],[c,1],[.27,1.12],[.50,0],[.86,0],[1,0]],u),pre=ease((u-.84)/.16),A0=[.11*a,.08,0],hit=laces?[.10*a,.40,.375]:[.105*a,.40,.36],bk=[.11*a,.26,-.20];
   const pa=track([[0,bk],[c,hit],[.27,[.09*a,.47,.47]],[.52,A0],[1,A0]],u),t=track([[0,1],[.27,1],[.50,0],[1,0]],u);F[i]={a:pa,d:laces?[0,-1.1*t,1]:[lerp(.12,1.5,t)*a,.1*t,lerp(1,.5,t)],p:laces?[.10*a,.35,1]:[lerp(.12,.7,t)*a,.3,1]};
   F[1-i]=pre>0?{a:mix([-.11*a,.08,0],[-.11*a,.26,-.20],pre),d:mix([-.0,0,1],laces?[0,-1.1,1]:[-1.5*a,.1,.5],pre),p:mix([-.12*a,.1,1],laces?[-.10*a,.35,1]:[-.7*a,.3,1],pre)}:planted(-.11*a,0);
   const w=track([[0,1],[c,-.4],[.27,-.6],[.6,0],[.86,0],[1,-1]],u)*a,hip=[track([[0,-.05],[.35,-.05],[.80,.0],[1,.05]],u)*a,.90,-.03],lean=track([[0,4],[c,8],[.4,4],[1,4]],u),S=sho(hip,lean);return {B,hip,lean,nod:4,twist:16*w,foot:F,hand:both(s=>swing(S,s,12+22*w*s,50,.30,16*w))};},gear(p){soccer(p.B,p.B[2]*300);rebounder(RZ,28);}});
E('Volley with the laces',{...volley(true),says:'Laces, toes pointed down'});E('Volley with the inside',{...volley(false),says:'Inside of the foot'});
/* dribbling on the spot while the cones come past */
const dribble=(gap,gear,o={})=>({work:[],yaw:34,pitch:17,cycle:o.t||2.6,turf:true,pose(u){const n=2,v=n*gap*u,c=Math.cos(TAU*u),bx=o.x*c,r=(u*n*(o.k||2))%1,hx=o.x*.72*Math.cos(TAU*(u-.06)),lean=13,hip=[hx,.855+.012*Math.cos(2*TAU*r),0],S=sho(hip,lean),w=Math.cos(TAU*(r-.05)),yw=-20*Math.sin(TAU*(u+.0));
   const F=steps(r,.52,.50,.09).map((f,i)=>{const s=i?-1:1;return {...f,a:add(f.a,[hx,0,-.02]),d:[f.d[0]+sin(yw)*.8,f.d[1],f.d[2]]};});return {u,v,B:[bx,R0,.40+.035*Math.cos(2*TAU*r)],hip,lean,nod:-12,twist:yw*.6-6*w,foot:F,hand:both(s=>swing(S,s,2-w*s*24,74,.12))};},
  gear(p){gear(p);soccer(p.B,p.v/R0*180/PI);}});
E('Cone weave',{...dribble(.95,p=>passing(.95,((.40+.2375*2-p.v)%.95),-.8,2.0,(z,k)=>cone(0,z,CONE,Math.min(1,k*1.4))),{x:.27}),says:'Small touches, eyes up'});
E('Gate dribble',{...dribble(1.05,p=>{for(const q of [0,1])passing(2.1,((.40+q*1.05-p.v)%2.1),-.8,2.2,(z,k)=>{const x=q?-.27:.27;for(const s of [1,-1])cone(x+.34*s,z,BLUE,.85*Math.min(1,k*1.4));});},{x:.27,t:3}),says:'Head up, pick the next gate'});
E('Step-over and burst',{work:[],says:'Fake one way, go the other',yaw:16,pitch:13,alt:true,cycle:2.5,turf:true,pose(u,side){const a=side?1:-1,X=.40,i=a>0?0:1; // foot a circles the ball from the inside out, then the other foot takes it away to side -a
   const x=track([[0,X*.75],[.18,X*.75],[.46,X*.98],[.60,X*.70],[.88,-X*.75],[1,-X*.75]],u)*a,bx=track([[0,X*.75],[.60,X*.75],[.90,-X*.75],[1,-X*.75]],u)*a,bz=.33,c=X*.75*a,F=[];
   const pa=track([[0,[c+.12*a,.08,0]],[.10,[c-.02*a,.16,.05]],[.20,[c-.20*a,.24,.26]],[.30,[c+.02*a,.30,.50]],[.38,[c+.24*a,.20,.36]],[.46,[c+.34*a,.08,.10]],[.66,[c+.34*a,.08,.10]],[.84,[-c+.12*a,.08,0]],[1,[-c+.12*a,.08,0]]],u);pa[1]+=.10*hump(u,.66,.84);
   const pb=track([[0,[c-.12*a,.08,-.02]],[.48,[c-.12*a,.08,-.02]],[.57,[c+.10*a,.14,.18]],[.62,[c+.13*a,.13,.26]],[.80,[-c-.12*a,.08,.02]],[1,[-c-.12*a,.08,-.02]]],u);pb[1]+=.07*hump(u,.64,.80);
   F[i]={a:pa,d:[.25*a,0,1],p:[.35*a,.1,1]};F[1-i]={a:pb,d:[(.12-.0)*-a+(-.5*a)*hump(u,.52,.72),-.25*hump(u,.50,.72),1],p:[-.15*a,.1,1]};
   const tw=track([[0,0],[.30,14*a],[.46,22*a],[.70,-26*a],[1,0]],u),lean=track([[0,10],[.46,20],[.70,20],[1,10]],u),y=track([[0,.865],[.46,.79],[.70,.82],[1,.865]],u),hip=[x,y,-.05],S=sho(hip,lean);return {B:[bx,R0,bz],bx,hip,lean,nod:0,twist:tw,look:-tw*.4,foot:F,hand:both(s=>swing(S,s,10+tw*.9*s,60,.20,tw))};},gear(p){cone(0,.86,RED);soccer(p.B,0,p.bx/R0*180/PI);}});
/* turns: the ball goes from in front to behind and the body follows it round. way: 1 turns left, -1 turns right (kicking with the right foot) */
const turnBall=(K,foot,way,o={})=>({work:[],yaw:54,pitch:14,alt:true,cycle:2.6,turf:true,pose(u,side){const m=side?180:0,rot=v=>side?[-v[0],v[1],-v[2]]:v,B=line(K.map(([t,b])=>[t,[b[0],R0,b[1]]]),u),yaw=track([[0,0],[o.y0||.34,0],[o.y1||.76,180*way],[1,180*way]],u);
   // each foot steps round to where it stands after the turn
   const st=(s,t0,t1)=>{const e=ease((u-t0)/(t1-t0)),ph=180*way*e,r=lerp(.13,.13,e)+.06*Math.sin(PI*e);return {...footAt(s*r*cos(ph),-s*r*sin(ph),ph,{y:.075*Math.sin(PI*e)})};};
   const R=st(-1,o.r0||.46,o.r1||.72),L=st(1,o.l0||.56,o.l1||.82),w=ease((u-.02)/.12)*(1-ease((u-(o.off||.40))/.10)),k=foot(u,B);if(w>0){R.a=mix(R.a,k.a,w);R.d=mix(R.d,k.d,w);R.p=mix(R.p,k.p,w);}
   const lean=track([[0,9],[.25,o.lean||16],[.60,15],[1,9]],u),c=[.045*(1-ease((u-.5)/.2))-.0,track([[0,.87],[.25,.835],[.70,.85],[1,.87]],u),-.01],F=[L,R].map(f=>({a:rot(f.a),d:rot(f.d),p:rot(f.p)})),tw=clamp(track([[0,0],[.22,10*way],[.45,26*way],[.76,0],[1,0]],u),-30,30);
   return {...place(rot(c),yaw+m,{lean,nod:2,twist:tw,foot:F,arms:(S,s)=>swing(S,s,12+tw*.6*s,58,.22,tw)}),B:rot(B),u};},gear(p){soccer(p.B,p.B[2]/R0*180/PI,p.B[0]/R0*180/PI);}});

E('Drag-back',{...turnBall([[0,[-.13,.36]],[.14,[-.13,.36]],[.42,[-.13,-.04]],[.72,[0.13,-.36]],[1,[.13,-.36]]],(u,B)=>({a:[-.12,.33,B[2]-.10+.05*ease((u-.14)/.28)],d:[0,-.12,1],p:[-.12,.1,1]}),-1,{y0:.30,y1:.72,off:.36,r0:.40,r1:.62,l0:.54,l1:.78}),says:'Sole on top, pull it back, turn'});
E('Inside hook',{...turnBall([[0,[-.13,.34]],[.16,[-.13,.36]],[.40,[.20,.30]],[.60,[.34,-.06]],[.78,[.13,-.36]],[1,[.13,-.36]]],(u,B)=>({a:[B[0]-.15,.125,B[2]+.02],d:[1,0,.75],p:[-.1,.1,1]}),1,{y0:.22,y1:.76,off:.34,r0:.36,r1:.62,l0:.58,l1:.82}),says:'Cut it back with the inside'});
E('Outside hook',{...turnBall([[0,[-.13,.34]],[.16,[-.13,.36]],[.40,[-.36,.24]],[.60,[-.36,-.10]],[.78,[.13,-.36]],[1,[.13,-.36]]],(u,B)=>({a:[B[0]+.14,.125,B[2]-.03],d:[.35,-.1,1],p:[.0,.1,1]}),-1,{y0:.22,y1:.76,off:.34,r0:.36,r1:.60,l0:.54,l1:.80}),says:'Cut it back with the outside'});
E('Cruyff turn',{...turnBall([[0,[-.15,.30]],[.20,[-.15,.32]],[.42,[-.03,-.10]],[.58,[.16,-.30]],[.76,[.13,-.38]],[1,[.13,-.38]]],(u,B)=>{const f=1-ease((u-.10)/.12);return {a:mix([B[0]-.05,.125,B[2]+.16],[-.16,.20,-.18],f),d:[1,-.1,.15],p:[-.35,.1,1]};},1,{y0:.36,y1:.80,off:.40,r0:.42,r1:.68,l0:.62,l1:.86,lean:14}),says:'Fake a pass, drag it behind you'});

/* ---- stretches ---- */
E('Hip flexor stretch',{work:['quad'],says:'Front of your hip',yaw:66,pitch:9,alt:true,hold:5,pose(u,side){const a=side?1:-1,i=side?0:1,b=lerp(8,26,u),K=[.09*a,.06,-.25],hip=[0,K[1]+LEN.thigh*cos(b),K[2]+LEN.thigh*sin(b)],F=[];F[i]={a:add(K,[0,.018,-.427]),d:[0,-.12,-1],p:[0,-1,.10]};F[1-i]=planted(-.11*a,.30);const lean=lerp(3,-2,u);return {hip,only:i,lean,nod:0,breath:u,foot:F,hand:both(s=>onHip(hip,lean,s))};},gear(){mat(-.85,.62);}});
E('Hamstring stretch',{work:['ham'],says:'Back of your leg',yaw:64,pitch:9,hold:5,pose(u){const hip=[0,.92,-.10],lean=lerp(12,42,u),S=sho(hip,lean);return {hip,only:0,lean,nod:lean*.4,breath:u,foot:[{a:[.10,.535,.655],d:[0,1,.15],p:[0,1,.2]},planted(-.10,-.09)],hand:both(s=>({h:[1,0,0],g:mix([.12*s,.88,.20],[.12*s,.76,.42],u),p:[.6*s,-.2,-.8]}))};},gear(){cube(0,.415,.70,.45,.035,.14,PAD);for(const s of [1,-1])cube(.34*s,.19,.70,.03,.19,.10,FRAME);}});
E('Side lunge stretch',{work:['inner'],says:'Groin and inner thigh',yaw:12,pitch:8,alt:true,seq:[[1,1.4],[1,2.4],[0,1.2],[0,.2]],pose(u,side){const a=side?-1:1,hip=[lerp(0,.27,u)*a,lerp(.80,.575,u),lerp(-.03,-.20,u)],lean=lerp(5,34,u),S=sho(hip,lean);return {hip,only:side?0:1,lean,nod:lean*.7,foot:both(s=>planted(.47*s,0,{toe:.22*s,p:[.45*s,.05,1]})),hand:both(s=>({h:[0,1,0],g:[hip[0]+.05*s,S[1]-.22,S[2]+.25],p:[.7*s,-.8,-.3]}))};},gear(){}});
E('Calf stretch',{work:['calf'],says:'Calf: back heel stays down',yaw:66,pitch:9,alt:true,hold:5,pose(u,side){const a=side?1:-1,i=side?0:1,hip=[0,.825,lerp(-.16,-.10,u)],lean=lerp(12,17,u),S=sho(hip,lean),F=[];F[i]=planted(.10*a,-.50,{toe:0});F[1-i]=planted(-.10*a,.06);return {hip,only:i,lean,nod:lean*.8,breath:u,foot:F,hand:both(s=>({h:[1,0,0],g:[.2*s,1.30,.44],p:[.4*s,-1,-.2]}))};},gear(){cube(0,.90,.52,.5,.90,.03,[.24,.27,.32]);}});
E('Quad stretch',{work:['quad'],says:'Front of your thigh',yaw:66,pitch:8,alt:true,hold:4.5,pose(u,side){const i=side?0:1,a=i?-1:1,hip=[0,.932,0],S=sho(hip,0),F=stand(.085),H=[],an=[.11*a,lerp(.87,.90,u),-.19];F[i]={a:an,d:[0,.93,-.36],p:[0,-1,-.08]};H[i]={h:[1,0,0],g:add(an,[.03*a,.03,-.03]),p:[.5*a,.1,-1]};H[1-i]={h:[0,1,0],g:[-.36*a,1.22,.36],p:[-.5*a,-1,-.2]};return {hip,only:i,lean:0,nod:0,breath:u,foot:F,hand:H,a};},gear(p){rod([-.36*p.a,0,.36],[-.36*p.a,1.42,.36],.022,FRAME);cube(-.36*p.a,.015,.36,.13,.015,.13,FRAME);}});
E('Figure-4 stretch',{work:['glute'],says:'Glutes',yaw:58,pitch:20,alt:true,hold:5,pose(u,side){const a=side?-1:1,i=side?1:0,th=lerp(100,112,u),hip=[0,.125,0],K=[-.09*a,hip[1]+LEN.thigh*sin(th),LEN.thigh*cos(th)],F=[];F[1-i]={a:add(K,[0,.02,.4285]),d:[0,1,.2],p:[0,1,.0]};F[i]={a:add(K,[.01*a,.02,.10]),d:[-1*a,.25,.15],p:[1*a,.35,.45]};const m=add(mix([-.09*a,hip[1],0],K,.55),[0,-.0,-.085]);return {hip,only:i,lean:-90,nod:3,breath:u,foot:F,hand:both(s=>({h:[1,0,0],g:add(m,[.09*s+0,0,-.0]),p:[1*s,-.5,.1]}))};},gear(){mat(-.95,.55);}});

/* which figures each exercise in the app shows. More than one: the player picks with the buttons under the figure */
FIG.DEMO={'Warm-up':[['Rope','Skipping rope'],['Band walks','Band walk'],['Leg swings','Leg swings'],['Lunges','Lunge with a twist']],'Goblet squat':0,'Push-ups':0,'Reverse lunge':'Dumbbell reverse lunge','One-arm dumbbell row':0,'Single-leg glute bridge':0,'Plank and side plank':[['Plank','Plank'],['Side plank','Side plank']],'Copenhagen plank':0,
 'Squat jumps':0,'Skater bounds':0,'Dumbbell Romanian deadlift':0,'Bench step-ups':'Box step-up','Nordic hamstring lowers':0,'Single-leg calf raises':0,'Dead bug':0,'Leg extension (optional)':'Leg extension',
 'Fast feet':[['Toe taps','Toe taps'],['Sole rolls','Sole rolls'],['Inside-inside','Inside to inside'],['Pull-push','Pull and push']],'Cone weave':0,'Rebounder passes with a scan':'Pass and look back','One-touch rebounder':'One-touch passes','Turns':[['Drag-back','Drag-back'],['Inside hook','Inside hook'],['Outside hook','Outside hook'],['Cruyff','Cruyff turn']],'Keep-ups':0,
 'Touch away, then pass':'Touch it away','Thigh and chest control':[['Thigh','Thigh control']],'Volleys':[['Laces','Volley with the laces'],['Inside','Volley with the inside']],'Check and decide':'Pass and look back','Weak foot only':'Weak-foot passes','A-skips and high knees':[['A-skip','A-skip'],['High knees','High knees']],
 'Fast feet over tape lines':[['One foot','One foot in each box'],['Two feet','Two feet in each box']],'Agility ladder':[['One foot','One foot in each box'],['Two feet','Two feet in each box']],'5-10-5 shuttle':'Touch the line','Reaction starts':'Get up and go','10 m sprints':'Sprint','2 km run':0,
 'Stretch 10 min':[['Hip','Hip flexor stretch'],['Hamstring','Hamstring stretch'],['Groin','Side lunge stretch'],['Calf','Calf stretch'],['Quad','Quad stretch'],['Glute','Figure-4 stretch']],'Hurdles':[['Hops','Two-foot hops'],['Quick feet','Quick feet over hurdles']],'Gate dribble':0,'Move and burst':'Step-over and burst','Box touches':'Toe taps'};
FIG.demo=n=>{const d=FIG.DEMO[n];if(d===undefined)return null;const l=Array.isArray(d)?d:[['',d||n]];return l.every(x=>FIG.has(x[1]))?l:null;};
}
