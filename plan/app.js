{
const KEY='dailyplan.v1', $=s=>document.querySelector(s), app=$('#app'), sheet=$('#sheet'), runD=$('#run');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// ---------- saved data ----------
const blank=()=>({v:1,name:'',start:'',unit:'km',pace:0,avoid:[],dislike:'',hide:[],days:{},groc:{},bake:[],rem:{},family:true,cardio:[...DAYS0.cardio],yday:DAYS0.yoga,people:1,run:null,setup:false});
let S=blank(), canSave=true;
try{const t=JSON.parse(localStorage.getItem(KEY)||'null');if(t&&t.days)S={...S,...t}}catch{canSave=false}
const okDays=s=>{const c=Array.isArray(s.cardio)?[...new Set(s.cardio)].filter(x=>Number.isInteger(x)&&x>=0&&x<7).sort():[];s.yday=Number.isInteger(s.yday)&&s.yday>=0&&s.yday<7?s.yday:DAYS0.yoga;s.cardio=c.filter(x=>x!==s.yday).slice(0,3);return s};okDays(S);
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S));canSave=true}catch{canSave=false}};
// ---------- dates (always local) ----------
const iso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const dt=i=>{const[y,m,d]=i.split('-').map(Number);return new Date(y,m-1,d,12)};
const add=(i,n)=>{const d=dt(i);d.setDate(d.getDate()+n);return iso(d)};
const diff=(a,b)=>Math.round((dt(a)-dt(b))/864e5);
const dow=i=>(dt(i).getDay()+6)%7, wk=i=>add(i,-dt(i).getDay()), bySun=(p,q)=>(p+1)%7-(q+1)%7, today=()=>iso(new Date());
const fmt=(i,o)=>dt(i).toLocaleDateString(undefined,o);
const late=(p,q)=>p>q?p:q;
function setStart(s){const t=today(),w=wk(t),ok=x=>/^\d{4}-\d\d-\d\d$/.test(x||'');
 if(!ok(s.start)){s.first=late(w,PLAN0);s.start=w<PLAN0?PLAN0:dt(t).getDay()>3?add(w,7):w}   // opened late in a week: week 1 runs on through the next one
 s.start=wk(s.start);if(!ok(s.first))s.first=late(s.start,PLAN0)>t?PLAN0:late(wk(t),PLAN0);return s}
setStart(S);
const weekNo=i=>Math.max(1,Math.floor(diff(wk(i),S.start)/7)+1), step=i=>Math.min(5,Math.floor((weekNo(i)-1)/2));
const before=i=>i<S.first, ref=()=>late(today(),S.first);
const day=i=>S.days[i]||{}, edit=i=>S.days[i]??={};
// ---------- walking plan ----------
const speed=k=>{k+=S.pace*.5;const f=x=>(S.unit==='mi'?x/1.609:x).toFixed(1);return f(k-.3)+' to '+f(k+.3)};
const unit=()=>S.unit==='mi'?'mph':'km/h';
const seg=(n,m,k,inc,tip)=>({n,t:Math.round(m*60),k,inc,tip});
const WARM=()=>seg('Warm up',3,3.8,0,'Nice and slow. Let your arms swing.'), COOL=()=>seg('Cool down',3,3.5,0,'Slow right down. Breathe.');
function plan(type,i){
 const s=step(i);
 if(CALM[type])return CALM[type].map(([fig,n,t,tip])=>({n,t,tip,fig}));
 if(type==='extra')return EXTRA.flatMap(([n,tip],x)=>[{n,t:40,tip},...(x<4?[{n:'Rest',t:20,tip:'Next: '+EXTRA[x+1][0]}]:[])]);
 if(type==='after'||type==='rest')return[{n:'After-meal walk',t:600,tip:'Easy pace. Bring someone if you like.'}];
 if(type==='ball')return BALL.map(([n,tip],x)=>({n,tip,t:x%5?STEPS.ball[s]*60:180,e:x%5?5:3.5}));
 if(type==='row'){const[r,b,e]=STEPS.row[s],o=[{n:'Warm up',t:180,rate:'18',e:3.8,tip:'Easy pulls. Push with your legs, lean back a little, then pull your arms in.'}];for(let x=0;x<r;x++)o.push({n:'Row',t:b*60,rate:'20 to 24',e:5.4,tip:'Strong legs, smooth return. Short sentences only.'},{n:'Easy',t:e*60,rate:'16 to 18',e:3.8,tip:'Light pulls, or just rest.'});return[...o,{n:'Cool down',t:180,rate:'16 to 18',e:3.5,tip:'Slow right down. Breathe.'}]}
 if(type==='walk'||type==='long'){const m=STEPS[type][s];return[{n:'Easy start',t:180,tip:'Settle in.'},{n:'Comfortable pace',t:(m-6)*60,tip:'You can chat, but singing would be hard.'},{n:'Easy finish',t:180,tip:'Slow down on the way home.'}]}
 if(type==='steady')return[WARM(),seg('Comfortable pace',STEPS.steady[s],4.8,0,'You can chat, but singing would be hard.'),COOL()];
 const a=[WARM()];
 if(type==='mix'){const[r,b,e]=STEPS.mix[s];for(let x=0;x<r;x++)a.push(seg('Brisk',b,5.7,0,'Short sentences only. Still a walk, not a run.'),seg('Easy',e,4.2,0,'Catch your breath.'))}
 if(type==='hill'){const[r,inc]=STEPS.hill[s];for(let x=0;x<r;x++)a.push(seg('Hill',3,4.3,inc,'Small steps. Try not to hang on to the rails.'),seg('Flat',2,4.3,0,'Bring the incline back to 0.'))}
 a.push(COOL());return a}
const mins=segs=>Math.round(segs.reduce((a,x)=>a+x.t,0)/60);
const typeFor=i=>{if(day(i).type)return day(i).type;if(before(i))return'rest';const g=dow(i),x=[...S.cardio].sort(bySun).indexOf(g);return g===S.yday?'yoga':x<0?'rest':CARDIO[x][(weekNo(i)-1)%CARDIO[x].length]};
const SMALL=['after','stretch','flex','extra'], worked=i=>(day(i).done||[]).some(x=>!SMALL.includes(x.type)), inWeek=m=>[0,1,2,3,4,5,6].filter(x=>worked(add(m,x))).length, goal=()=>S.cardio.length+1;
const moved=i=>(day(i).done||[]).reduce((a,x)=>a+x.min,0);
const pose=(k,c='')=>POSE[k]?`<svg class="pose ${c}" viewBox="0 0 120 92" aria-hidden="true"><path class="fl" d="M4 90H116"/><path d="${POSE[k][2]}"/><circle cx="${POSE[k][0]}" cy="${POSE[k][1]}" r="8"/></svg>`:'';
// ---------- meals ----------
const SLOT={b:'Breakfast',l:'Lunch',d:'Dinner',s:'Snack'};
const cooked=id=>Object.values(S.days).reduce((n,d)=>n+(d.cook||[]).filter(x=>x===id).length,0);
const ALL={};for(const k in MEALS)MEALS[k]=MEALS[k].map(([id,name,min,ing,how,makes])=>ALL[id]={id,name,min,fam:id[0]==='f',makes:makes||(k==='d'?'Serves 4':'Serves 1'),slot:k,how:how.split('|'),ing:ing.split(';').map(x=>{const[a,q]=x.trim().split(':');return{k:a,q,n:ING[a][0],aisle:ING[a][1],tags:ING[a][2]}})});
const words=()=>S.dislike.toLowerCase().split(/[,\n]/).map(x=>x.trim().replace(/(?<=\w\w)(es|s)$/,'')).filter(x=>x.length>2);
const safe=m=>!m.ing.some(x=>S.avoid.some(t=>x.tags.includes(t)))&&!words().some(w=>m.name.toLowerCase().includes(w)||m.ing.some(x=>x.n.toLowerCase().includes(w)));
const pool=k=>MEALS[k].filter(m=>safe(m)&&!S.hide.includes(m.id));
const meal=(i,k)=>{const c=day(i).meals?.[k];if(c?.own)return{id:'own',name:esc(c.own),min:0,makes:'',slot:k,ing:[],how:[]};if(c&&ALL[c.id]&&(c.ate||(safe(ALL[c.id])&&!S.hide.includes(c.id))))return ALL[c.id];
 if(S.family){const g=dow(i),w=((Math.floor(diff(i,FAM0)/7)%4)+4)%4,m=ALL[(k==='b'?FAM.b[g>3?1:0]:k==='s'?FAM.s[g%4]:k==='l'?FAM.l[w]:FAM[FAMKIND[g]][w])[0]];if(safe(m)&&!S.hide.includes(m.id))return m}
 const q=pool(k).filter(m=>!m.fam),p=q.length?q:pool(k),n=diff(i,'2026-01-05'),w=Math.floor(n/7);
 // dinners change daily; the other meals repeat 3 ideas a week, which keeps the shopping list short
 const x=k==='d'?n:w*3+(n-w*7)%3;return p.length?p[((x%p.length)+p.length)%p.length]:null};
// ---------- view state ----------
let tab='today',sel=today(),fday=today(),ftab='meals',shown=today();
const TABS=[['today','Today','<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>'],['move','Move','<circle cx="13" cy="4" r="2"/><path d="M12 8l-2 6 4 3v5M10 14l-3 7M12 8l4 4h3M12 8l-5 2-1 4"/>'],['food','Food','<path d="M6 3v7a2 2 0 004 0V3M8 12v9M17 3c-2 1-3 4-3 7 0 2 1 3 3 3v8"/>'],['progress','Progress','<path d="M5 20v-6M12 20V5M19 20v-10"/>'],['more','More','<path d="M4 7h16M4 12h16M4 17h16"/>']];
const a=(act,v='')=>`data-a="${act}" data-v="${esc(v)}"`, pr=b=>`aria-pressed="${!!b}"`;
const chips=(act,list,on)=>`<div class="wrap">${list.map(([v,l])=>`<button class="chip" ${a(act,v)} ${pr(on(v))}>${l}</button>`).join('')}</div>`;
const barsFor=segs=>{const big=Math.max(...segs.map(x=>(x.k||x.e||4)+(x.inc||0)*.5));return`<div class="bar" aria-hidden="true">${segs.map(x=>{const v=(x.k||x.e||4)+(x.inc||0)*.5;return`<i class="${v>=4.6?'hi':''}" style="flex:${x.t};height:${Math.round(v/big*100)}%"></i>`}).join('')}</div>`};
// ---------- Today ----------
const PY=[62,74,60,72,56,68,54];
function hero(){const m=wk(sel),h=new Date().getHours(),t=today();
 return`<section class="hero"><i class="sun"></i><svg viewBox="0 0 700 190" preserveAspectRatio="none" aria-hidden="true"><path fill="var(--h1)" d="M0 75C120 10 210 20 320 70S560 20 700 55V190H0z"/><path fill="var(--h2)" d="M0 100C140 60 260 110 390 85S600 50 700 80V190H0z"/><path fill="var(--h3)" d="M0 165C180 130 300 185 460 160S640 140 700 150V190H0z"/><path fill="none" stroke="var(--path)" stroke-width="24" vector-effect="non-scaling-stroke" d="M-20 105 L50 ${y(0)} ${PY.slice(1).map((_,x)=>`C${100+x*100} ${y(x)} ${100+x*100} ${y(x+1)} ${150+x*100} ${y(x+1)}`).join(' ')} L720 70"/></svg>
 <div class="t"><h1>${h<12?'Good morning':h<18?'Good afternoon':'Good evening'}${S.name?', '+esc(S.name):''}</h1><p>${before(sel)?'Your plan starts '+fmt(S.first,{weekday:'long',month:'long',day:'numeric'}):(sel===t?'Today':fmt(sel,{weekday:'long'}))+', week '+(weekNo(sel)>12?'12 and beyond':weekNo(sel)+' of 12')+'. '+inWeek(m)+' of '+goal()+' workouts done'}</p></div>
 ${PY.map((p,x)=>{const i=add(m,x),n=moved(i);return`<button class="st ${n?'ok':typeFor(i)==='rest'?'rst':''} ${i===sel?'sel':''}" style="left:${(x+.5)*100/7}%;top:${p+8}%" ${a('sel',i)} aria-label="${fmt(i,{weekday:'long',month:'long',day:'numeric'})}${n?', moved '+n+' minutes':''}" ${pr(i===sel)}>${fmt(i,{weekday:'short'}).slice(0,3)}<b>${dt(i).getDate()}</b></button>`}).join('')}</section>`}
// stones sit at a % of the 300px hero; the same height inside the 190px drawing:
const y=x=>Math.round(((PY[x]+8)/100*300)-110);
function moveCard(i){const t=typeFor(i),p=plan(t,i),d=day(i).done||[],n=moved(i),fut=i>today();
 if(t==='rest')return`<section class="move"><div><h2>${before(i)?'Get ready':KIND.rest[0]}</h2><p class="s" style="color:var(--ink)">${before(i)?'Workouts start '+fmt(S.first,{weekday:'long'})+'. Until then, try a short walk after a meal.':KIND.rest[1]}</p></div>${d.length?`<p><b>${n} minutes done.</b> ${d.map(x=>esc(x.name)).join(', ')}.</p>`:''}<div class="wrap">${fut?'':`<button class="btn" ${a('start','after')}>Take a 10-minute walk</button>`}<button class="btn b2" ${a('swapmove',i)}>Do a workout instead</button></div></section>`;
 return`<section class="move"><div><h2>${KIND[t][0]}</h2><p class="s" style="color:var(--ink)">${mins(p)} minutes. ${KIND[t][1]}</p></div>${barsFor(p)}
 ${d.length?`<p><b>${n} minutes done.</b> ${d.map(x=>esc(x.name)).join(', ')}.</p>`:''}
 <div class="wrap">${fut?'<p class="s">You can start this one on the day.</p>':`<button class="btn" ${a('start',t)}>${d.length?'Go again':'Start'}</button>${d.some(x=>x.type===t)?'':`<button class="btn b2" ${a('did',t)}>I did it</button>`}`}<button class="btn b2" ${a('swapmove',i)}>Swap</button></div></section>`}
function mealRows(i){return Object.keys(SLOT).map(k=>{const m=meal(i,k),c=day(i).meals?.[k];return m?`<div class="item"><button class="g" ${a('meal',i+'|'+k)}><span class="s">${SLOT[k]}</span><span><b>${m.name}</b></span></button><button class="ck" ${a('ate',i+'|'+k)} ${pr(c?.ate)} aria-label="Had ${SLOT[k].toLowerCase()}"></button></div>`:`<div class="item"><span class="g"><span class="s">${SLOT[k]}</span><span>No ideas left with your food settings. <button class="link" ${a('tab','more')}>Change them</button></span></span></div>`}).join('')}
function vToday(){const d=day(sel),fut=sel>today();
 return hero()+`<div class="in">
 ${canSave?'':'<div class="warn"><b>This browser is not saving your progress.</b><span>Open the page in Safari, outside a private tab, then add it to your Home Screen.</span></div>'}
 ${S.setup?'':`<section class="warn" style="background:var(--soft)"><h3>Make it yours first</h3><p>Add your name and any foods you avoid. It takes a minute, and the meals change to match.</p><button class="btn sm" ${a('tab','more')}>Set it up</button></section>`}
 ${S.run?`<button class="btn" ${a('resume')}>Back to your workout</button>`:''}
 ${moveCard(sel)}
 <div class="row"><p class="g s">Played volleyball, danced, had gym class? It all counts.</p>${fut?'':`<button class="link" ${a('other')}>Add it</button>`}</div>
 <h2>Food</h2><div class="list">${mealRows(sel)}</div>
 ${fut?'':`<button class="btn b2" ${a('startx','after')}>Start a 10-minute after-meal walk</button><h2>Small wins</h2><div class="list">${HABITS.map(([k,n,s])=>`<button class="item" ${a('hab',k)} ${pr(d.hab?.[k])}><span class="g"><span>${n}</span><span class="s">${s}</span></span><span class="ck"></span></button>`).join('')}</div>
 <h2>How's your energy?</h2><div class="feel">${['Low','Okay','Good','Great'].map((l,x)=>`<button class="chip" ${a('feel',x+1)} ${pr(d.feel===x+1)}>${l}</button>`).join('')}</div>`}</div>`}
// ---------- Move ----------
const dayName=x=>fmt(add('2026-01-05',x),{weekday:'short'});
const dayChips=(act,on)=>`<div class="dch">${[6,0,1,2,3,4,5].map(x=>`<button class="chip" ${a(act,x)} ${pr(on(x))}>${dayName(x)}</button>`).join('')}</div>`;
function vMove(){const t=ref(),m=wk(t),w=weekNo(t);
 return`<div class="in top"><h1>Your moving plan</h1><p>${before(today())?'Starts '+fmt(S.first,{weekday:'long',month:'long',day:'numeric'})+'. ':''}Week ${Math.min(w,12)} of 12. ${inWeek(m)} of ${goal()} workouts done this week. Sessions get a little longer every two weeks.</p>
 <div class="list">${[0,1,2,3,4,5,6].map(x=>{const i=add(m,x),k=typeFor(i),n=moved(i);return`<button class="item" ${a('goto',i)}><span style="width:44px"><b>${fmt(i,{weekday:'short'})}</b></span><span class="g"><span><b>${KIND[k][0]}</b></span><span class="s">${n?n+' minutes done':k==='rest'?'Short walks after meals':mins(plan(k,i))+' minutes'}</span></span>${n?'<span class="ck" aria-hidden="true"></span>':''}</button>`.replace('<button class="item"',n?'<button class="item" aria-pressed="true"':'<button class="item"')}).join('')}</div>
 <p class="s">Tap a day to change what you do. Team practice counts too.</p>
 <h2>Pick your days</h2><h3>Three active days</h3>${dayChips('cday',x=>S.cardio.includes(x))}<h3>Yoga day</h3>${dayChips('yday',x=>S.yday===x)}<p class="s">Every other day is a rest day. Try to leave a rest day between active days.</p>
 <h2>Change the level</h2><div class="wrap"><button class="btn b2 sm" ${a('repeat')}>Repeat this week</button><button class="btn b2 sm" ${a('ahead')}>Skip ahead a week</button></div>
 <h2>Yoga and stretching</h2><p>Helps you feel loose and relaxed. One yoga session a week is part of the plan. The rest are extras for after a workout or before bed.</p><div class="list">${Object.keys(CALM).map(k=>`<button class="item" ${a('calm',k)}>${pose({yoga:'child',yoga2:'warrior',sleep:'wall',flex:'side',stretch:'quad'}[k],'sm')}<span class="g"><span><b>${KIND[k][0]}</b></span><span class="s">${mins(plan(k,t))} minutes. ${KIND[k][1]}</span></span></button>`).join('')}</div><p class="s">A stretch should feel mild, never sharp. Ease off or skip any pose that hurts, and keep breathing.</p>
 <h2>How hard should it feel?</h2><p>Use the talk test, not the number on the screen.</p>
 <div class="swap"><div class="h">Pace</div><div class="h">You can</div><div>Easy</div><div>Chat and sing</div><div>Comfortable</div><div>Chat, but not sing</div><div>Brisk</div><div>Say short sentences</div></div>
 <h3>Treadmill pace</h3>${chips('pace',[[-1,'Gentle'],[0,'Middle'],[1,'Faster']],v=>S.pace===v)}<p class="s">Comfortable is now ${speed(4.8)} ${unit()}, and brisk is ${speed(5.7)} ${unit()}.</p>
 <h2>Treadmill basics</h2><ul><li>Clip on the safety key. Stand on the side rails until the belt is moving slowly.</li><li>Wear proper shoes, tied. Phone on the shelf, not in your hand.</li><li>Hold the rails to get on and off, then let go and swing your arms.</li><li>Wait for the belt to stop before you step off.</li></ul>
 <h2>Rowing basics</h2><ul><li>Strap your feet in across the widest part. Set the resistance low, around 3 to 5 out of 10.</li><li>Push with your legs first, then lean back a little, then pull the handle to your ribs.</li><li>Go back the other way: arms, body, knees. Take twice as long coming back.</li><li>Keep your back tall. If it aches, stop and switch to a walk.</li></ul>
 <div class="warn"><h3>Stop and tell an adult</h3><p>Stop if you feel dizzy, faint or sick, or have chest pain or trouble breathing. Skip the workout when you have a fever.</p></div>
 <h2>Optional extra</h2><div class="row"><p class="g"><b>Five easy moves</b><br><span class="s">5 minutes, no weights. Skip it any time.</span></p><button class="btn b2 sm" ${a('startx','extra')}>Start</button></div>
</div>`}
// ---------- Food ----------
const PLATE=`<svg class="plate" viewBox="0 0 260 260" role="img" aria-label="A plate: half vegetables, a quarter protein, a quarter whole grains or starch"><circle cx="130" cy="130" r="126" fill="var(--line)"/><path d="M128 22a108 108 0 000 216z" fill="#2c7a45"/><path d="M133 22a108 108 0 01108 106H133z" fill="#a83a58"/><path d="M133 133h108a108 108 0 01-108 105z" fill="#8a5a13"/><text x="80" y="126">Half</text><text x="80" y="144">vegetables</text><text x="180" y="86">Protein</text><text x="180" y="176">Grains</text><text x="180" y="192">or starch</text></svg>`;
function groceries(){const g={};for(let x=0;x<7;x++)for(const k in SLOT){const i=add(today(),x),m=meal(i,k);m?.ing.forEach(q=>{const o=((g[q.aisle]??={})[q.k]??={n:q.n,u:{}});const c=o.u[q.q+'|'+m.name]??={q:q.q,m:m.name,c:0};c.c+=k==='d'&&!m.fam?Math.ceil(S.people/4):S.people})}S.bake.forEach(id=>ALL[id]?.ing.forEach(q=>{const o=((g[q.aisle]??={})[q.k]??={n:q.n,u:{}});o.u[q.q+'|'+id]={q:q.q,m:ALL[id].name,c:1}}));return g}
const recipe=m=>`<button class="item" ${a('recipe',m.id)}><span class="g"><span><b>${m.name}</b></span><span class="s">${m.min} min, ${m.makes.toLowerCase()}${cooked(m.id)?', made '+cooked(m.id)+(cooked(m.id)>1?' times':' time'):''}</span></span><span class="s">Open</span></button>`;
function vFood(){const head=`<div class="in top"><h1>Food</h1><div class="seg">${[['meals','Meals'],['cook','Cook'],['shop','Shop'],['guide','Guide']].map(([v,l])=>`<button ${a('ftab',v)} ${pr(ftab===v)}>${l}</button>`).join('')}</div>`;
 if(ftab==='meals')return head+`${chips('family',[[1,'Family menu'],[0,'My own mix']],v=>!!v===S.family)}<div class="days">${[0,1,2,3,4,5,6].map(x=>{const i=add(today(),x);return`<button ${a('fday',i)} ${pr(i===fday)}>${x?fmt(i,{weekday:'short'}):'Today'}<b>${dt(i).getDate()}</b></button>`}).join('')}</div><div class="list">${Object.keys(SLOT).map(k=>{const m=meal(fday,k);return m?`<button class="item" ${a('meal',fday+'|'+k)}><span class="g"><span class="s">${SLOT[k]}, ${m.min} min</span><span><b>${m.name}</b></span></span><span class="s">Open</span></button>`:`<p class="item">${SLOT[k]}: no ideas left with your food settings.</p>`}).join('')}</div><p class="s">${S.family?'This is what the family is cooking, so there is one set of groceries. The <a href="https://marv2008.github.io/Training/for-two/" style="color:var(--go)">family page</a> has the batch recipes. Swap any meal you like.':'Dinners feed 4. Everything else makes 1.'} Still hungry? Have more.</p></div>`;
 if(ftab==='cook')return head+`<h2>Bake</h2><p>Whole grains, fruit, beans and nuts, with much less sugar than the usual versions. They are still treats, so have one after a meal and share the rest.</p><div class="list">${pool('x').map(recipe).join('')||'<p>No bakes fit your food settings.</p>'}</div><h2>Cook dinner for everyone</h2><div class="list">${pool('d').filter(m=>!m.fam).map(recipe).join('')||'<p>No dinners fit your food settings.</p>'}</div><p class="s">New to knives, the oven or raw meat? Have an adult nearby the first few times. Wash your hands after touching raw meat.</p></div>`;
 if(ftab==='shop'){const g=groceries(),n=Object.values(g).reduce((s,x)=>s+Object.keys(x).length,0);return head+`<p>The next 7 days of meals${S.bake.length?', plus '+S.bake.map(x=>ALL[x]?.name).join(', '):''}. Tap what you have or have bought.</p><h3>Shopping for</h3>${chips('people',[[1,'Just me'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']],v=>S.people===v)}<p class="s">One list for everyone who eats these meals. ${S.family?'The family menu is counted one portion at a time, so this is what to add to the family shop for the people you pick here.':'Dinners already feed 4.'}</p><div class="wrap"><button class="btn b2 sm" ${a('copyshop')}>Copy list</button><button class="btn b2 sm" ${a('clearshop')}>Start over</button></div>${n?['Produce','Meat and fish','Dairy and eggs','Grains','Pantry','Baking','Frozen'].filter(x=>g[x]).map(x=>`<h2>${x}</h2><div class="list">${Object.entries(g[x]).sort((p,q)=>p[1].n.localeCompare(q[1].n)).map(([k,o])=>`<button class="item" ${a('got',k)} ${pr(S.groc[k])}><span class="g"><span><b>${o.n}</b></span><span class="s">${Object.values(o.u).map(u=>`${u.q} for ${u.m}${u.c>1?' (×'+u.c+')':''}`).join('; ')}</span></span><span class="ck"></span></button>`).join('')}</div>`).join(''):'<p>No meals match your food settings.</p>'}</div>`}
 return head+`<h2>Build a plate</h2>${PLATE}<p>No counting needed. Add water, and have fruit, yogurt or nuts when you want more.</p>
 <h2>Easy swaps</h2><div class="swap"><div class="h">Most days</div><div class="h">Sometimes</div>${[['Water, or sparkling water with fruit','Pop, slushies, energy drinks'],['Whole fruit','Juice'],['Milk or a small unsweetened latte','Sweet coffee drinks'],['Whole-grain bread, brown rice, oats','White bread, sugary cereal'],['Popcorn, nuts, hummus and veg','Chips, candy'],['Baked or grilled','Deep fried']].map(r=>`<div>${r[0]}</div><div>${r[1]}</div>`).join('')}</div>
 <h2>Out with friends</h2><ul><li>Pizza: have a slice or two with a salad or veggie toppings.</li><li>Burgers: get the burger you like, and choose water and a small fries.</li><li>Subs and wraps: whole-grain, double the vegetables, add protein.</li><li>Bubble tea: smallest size, least sugar, and make it an occasional treat.</li></ul>
 <h2>Three things that help most</h2><ul><li><b>Swap sugary drinks.</b> They raise blood sugar fastest.</li><li><b>Don't skip meals.</b> Regular meals keep your energy steady.</li><li><b>Add fibre or protein to carbs.</b> Apple with peanut butter beats apple juice.</li></ul><p>No food is banned. Birthday cake is for eating. What you do most days is what counts.</p></div>`}
// ---------- Progress ----------
function hist(){return Object.keys(S.days).sort().reverse().flatMap(i=>(S.days[i].done||[]).map((x,n)=>({...x,i,n})))}
function vProg(){const h=hist(),tot=h.reduce((s,x)=>s+x.min,0),dset=new Set(h.map(x=>x.i)),m=wk(today()),w=[5,4,3,2,1,0].map(x=>{const s=add(m,-7*x);let v=0;for(let q=0;q<7;q++)v+=moved(add(s,q));return[s,v,x]}),mx=Math.max(60,...w.map(x=>x[1]));
 const cnt=k=>Object.values(S.days).filter(d=>d.hab?.[k]).length, has=t=>h.some(x=>x.type===t),num=(...t)=>h.filter(x=>t.includes(x.type)).length,made=Object.values(S.days).reduce((n,d)=>n+(d.cook||[]).length,0),ate=Object.values(S.days).reduce((s,d)=>s+Object.values(d.meals||{}).filter(x=>x.ate).length,0);
 const B=[['1','First session',h.length>0],['5','Five days moving',dset.size>=5],['100','100 minutes',tot>=100],['Row','First row',has('row')],['Up','First hill walk',has('hill')],['Ace','Volleyball 5 times',h.filter(x=>x.type==='ball'||x.name==='Volleyball').length>=5],['Chef','Made 5 recipes',made>=5],['10','Ten meal walks',cnt('walk')>=10],['20','20 meals from the plan',ate>=20],['7','Seven water days',cnt('water')>=7],['500','500 minutes',tot>=500],['4','A full week of workouts',[...new Set(h.map(x=>wk(x.i)))].some(x=>inWeek(x)>=4)],['Yoga','Yoga 5 times',num('yoga','yoga2','sleep')>=5],['Flex','10 stretches',num('flex','stretch')>=10],['Zzz','Bedtime yoga 3 times',num('sleep')>=3]];
 const f=Object.keys(S.days).sort().filter(i=>S.days[i].feel),av=l=>l.reduce((s,i)=>s+S.days[i].feel,0)/l.length, mv=f.filter(i=>moved(i)),no=f.filter(i=>!moved(i));
 return`<div class="in top"><h1>Look how far you've come</h1><div class="nums"><div><b>${tot}</b><span class="s">minutes moved</span></div><div><b>${dset.size}</b><span class="s">days moved</span></div><div><b>${ate}</b><span class="s">plan meals</span></div></div>
 <h2>Minutes each week</h2><div style="display:grid;gap:8px">${w.map(([s,v,x])=>`<div class="wk"><span>${x?fmt(s,{month:'short',day:'numeric'}):'This week'}</span><i style="width:${v/mx*100}%"></i><span>${v} min</span></div>`).join('')}</div><p class="s">Missed a day, or a week? Nothing resets. Just pick up today's session.</p>
 ${mv.length>2&&no.length>2?`<p>On days you moved, your energy averaged ${av(mv).toFixed(1)} out of 4. On other days it was ${av(no).toFixed(1)}.</p>`:''}
 <h2>Badges</h2><div class="bdg">${B.map(b=>`<div class="${b[2]?'on':''}"><i aria-hidden="true">${b[0]}</i>${b[1]}${b[2]?'':'<br><small>Not yet</small>'}</div>`).join('')}</div>
 <h2>Share your week</h2><p>Nobody sees this app's data unless you share it. This copies a short message you can paste into a text.</p><button class="btn b2" ${a('copyweek')}>Copy my week</button>
 <h2>History</h2>${h.length?`<div class="list">${h.slice(0,60).map(x=>`<div class="item"><span class="g"><span>${esc(x.name)}</span><span class="s">${fmt(x.i,{weekday:'short',month:'short',day:'numeric'})}, ${x.min} min</span></span><button class="link" ${a('undo',x.i+'|'+x.n)}>Remove</button></div>`).join('')}</div>`:'<p>Your sessions will show up here after the first one.</p>'}</div>`}
// ---------- reminders ----------
const rem=k=>{const r=REMIND.find(x=>x[0]===k),o=S.rem[k]||{};return{k,title:r[1],time:/^\d\d:\d\d$/.test(o.time)?o.time:r[2],min:r[3],days:k==='work'?[...S.cardio,S.yday].sort(bySun).map(x=>DOW[x]).join(','):r[4],on:o.on??r[5]}};
const DOW=['MO','TU','WE','TH','FR','SA','SU'], NOTE='Open your daily plan app and tap Start.';
const when=r=>{let i=r.k==='work'?ref():today();while(!r.days.split(',').includes(DOW[dow(i)]))i=add(i,1);const[H,M]=r.time.split(':').map(Number),s=dt(i);s.setHours(H,M,0,0);const e=new Date(s.getTime()+r.min*6e4),f=d=>iso(d).replace(/-/g,'')+'T'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+'00';return[f(s),f(e)]};
const gcal=r=>{const[s,e]=when(r);return'https://calendar.google.com/calendar/render?'+Object.entries({action:'TEMPLATE',text:r.title,details:NOTE,dates:s+'/'+e,recur:'RRULE:FREQ=WEEKLY;BYDAY='+r.days,ctz:Intl.DateTimeFormat().resolvedOptions().timeZone}).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&')};
const ics=()=>['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//My daily plan//EN',...REMIND.map(r=>rem(r[0])).filter(r=>r.on).flatMap(r=>{const[s,e]=when(r);return['BEGIN:VEVENT','UID:dailyplan-'+r.k+'@my-plan','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+s,'DTEND:'+e,'RRULE:FREQ=WEEKLY;BYDAY='+r.days,'SUMMARY:'+r.title,'DESCRIPTION:'+NOTE,'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+r.title,'TRIGGER:PT0M','END:VALARM','END:VEVENT']}),'END:VCALENDAR',''].join('\r\n');
const dayTxt=d=>{const l=d.split(',');return l.length===7?'Every day':l.map(x=>dayName(DOW.indexOf(x))).join(', ')};
const vRem=()=>`<h2>Reminders</h2><p>Set each time for about when you finish eating. Then add it to Google Calendar, which sends the alert to your phone.</p><div class="list">${REMIND.map(x=>{const r=rem(x[0]);return`<div style="padding:12px 0;display:grid;gap:8px"><button class="item" style="min-height:48px;padding:0" ${a('remon',r.k)} ${pr(r.on)}><span class="g"><span><b>${r.title}</b></span><span class="s">${dayTxt(r.days)}</span></span><span class="ck"></span></button>${r.on?`<div class="row"><input type="time" class="g" id="t-${r.k}" data-rem="${r.k}" value="${r.time}" aria-label="Time for ${r.title.toLowerCase()}"><a class="btn sm gc" id="g-${r.k}" style="display:grid;place-items:center;text-decoration:none" target="_blank" rel="noopener" href="${esc(gcal(r))}">Add to Google</a></div>`:''}</div>`}).join('')}</div><p class="s">In Google Calendar, check that it repeats, set the notification to 0 minutes before, then save. Turn on notifications for Google Calendar on the iPhone. If you change a time or your workout days later, delete the old event in the calendar and add it again.</p>${dl!==false?`<button class="btn b2" ${a('ics')}>Use Apple Calendar instead</button><p class="s">This makes one file with all the reminders you ticked, alerts included.</p>`:''}`;
let dl=window.claude?.use?false:null;   // false: this view cannot save files
if(window.claude?.use)window.claude.use('downloads').then(x=>{if(x){dl=x;if(tab==='more')render()}}).catch(()=>{});
// ---------- More ----------
function vMore(){return`<div class="in top"><h1>Your settings</h1>
 <label>Name<input id="name" maxlength="30" autocomplete="off" value="${esc(S.name)}"></label>
 <h2>Foods to avoid</h2><p>Tap any allergies or foods you don't eat. Meals with them disappear.</p>${chips('avoid',AVOID,v=>S.avoid.includes(v))}
 <button class="link" ${a('veg')}>Make it vegetarian</button>
 <label>Foods I don't like<textarea id="dislike" rows="2" placeholder="mushrooms, zucchini">${esc(S.dislike)}</textarea></label>
 <p class="s" id="left">${left()}</p><p class="s">With an allergy, still read every label. Packaged foods such as bread, sauce and broth can contain allergens that this app can't know about.</p>
 ${S.hide.length?`<h3>Hidden meals</h3>${S.hide.filter(x=>ALL[x]).map(x=>`<div class="row"><span class="g">${ALL[x].name}</span><button class="link" ${a('unhide',x)}>Bring back</button></div>`).join('')}`:''}
 <h2>Treadmill shows</h2>${chips('unit',[['km','km/h'],['mi','mph']],v=>S.unit===v)}
 ${vRem()}
 <button class="btn" ${a('ready')}>${S.setup?'Back to today':'Done, show my plan'}</button>
 <h2>Keep it on your iPhone</h2><ol><li>Open this page in Safari.</li><li>Tap Share, then Add to Home Screen.</li><li>Open it from the new icon, and do your setup there.</li></ol>
 <h2>For parents</h2>
 <details><summary>Before week 1</summary><div><ul><li>Show this plan to the doctor or a registered dietitian. It is general guidance and was not written by a clinician.</li><li>Tell them about any medicine, injury, asthma or heart condition. Some diabetes medicines can cause low blood sugar during exercise.</li><li>Ask which blood test they will repeat, and when.</li></ul></div></details>
 <details><summary>What helps at home</summary><div><ul><li>Everyone eats the same dinner and drinks the same drinks.</li><li>Join the after-dinner walk. Ten minutes is enough.</li><li>Praise the effort. Leave weight, looks and "good" or "bad" food out of it.</li><li>Teens are still growing, so no dieting or calorie limits unless the doctor says so.</li><li>Skipping meals, eating in secret or guilt about food are reasons to call the doctor.</li></ul></div></details>
 <details><summary>When to get medical help</summary><div><p><b>Call the doctor soon</b> about strong thirst, peeing a lot, blurry vision, unusual tiredness, or losing weight without trying.</p><p><b>Get emergency care</b> if those signs come with vomiting, belly pain, fast or deep breathing, fruity-smelling breath, confusion or trouble staying awake.</p></div></details>
 <details><summary>Where the advice comes from</summary><div><p>Teens do best with 60 minutes of movement a day in total. This plan has 4 workouts a week, so school, chores, volleyball and the walks after meals fill in the rest. Guidelines also suggest muscle work 3 days a week. Hill walks and the optional moves cover only part of that, so ask the doctor what else would suit.</p><ul><li><a href="https://cdc.gov/diabetes/prevention-type-2/type-2-diabetes-in-kids.html">CDC: preventing type 2 diabetes in kids</a></li><li><a href="https://www.niddk.nih.gov/health-information/weight-management/take-charge-health-guide-teenagers">NIDDK: a health guide for teenagers</a></li><li><a href="https://www.childrensmn.org/educationmaterials/childrensmn/article/21909/adolescent-health-clinic-prediabetes/">Children's Minnesota: adolescent health clinic</a></li></ul></div></details>
 <h2>Backup</h2><p class="s">Everything stays on this phone. Copy a backup into Notes before changing phones.</p><div class="wrap"><button class="btn b2 sm" ${a('backup')}>Copy backup</button><button class="btn b2 sm" ${a('restore')}>Restore</button></div></div>`}
const left=()=>`Meals that fit: ${Object.keys(SLOT).map(k=>pool(k).length+' '+{b:'breakfasts',l:'lunches',d:'dinners',s:'snacks'}[k]).join(', ')}.`;
// ---------- render ----------
function render(top){const f=document.activeElement?.dataset;const key=f?.a&&app.contains(document.activeElement)?[f.a,f.v]:null,dx=$('.days')?.scrollLeft;
 app.innerHTML={today:vToday,move:vMove,food:vFood,progress:vProg,more:vMore}[tab]();
 $('#tabs').innerHTML=TABS.map(([k,l,p])=>`<a href="#${k}" ${k===tab?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${l}</a>`).join('');
 if(dx&&$('.days'))$('.days').scrollLeft=dx;
 if(key)[...app.querySelectorAll('[data-a]')].find(e=>e.dataset.a===key[0]&&e.dataset.v===key[1])?.focus({preventScroll:true});
 if(top)scrollTo(0,0)}
const go=t=>{if(location.hash==='#'+t){tab=t;render(true)}else location.hash=t};
const route=()=>{const t=location.hash.slice(1);tab=TABS.some(x=>x[0]===t)?t:'today';if(sheet.open)sheet.close();render(true)};
let tt;const toast=m=>{$('#toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',2600)};
const open=h=>{sheet.innerHTML=`<div class="in">${h}</div>`;if(!sheet.open)sheet.showModal();sheet.scrollTop=0};
const copy=async(t,ok)=>{try{await navigator.clipboard.writeText(t);toast(ok)}catch{open(`<h2>Copy this</h2><label>Select all, then copy<textarea rows="8" readonly>${esc(t)}</textarea></label><button class="btn" ${a('close')}>Close</button>`)}};
const log=(i,type,min,name)=>{(edit(i).done??=[]).push({type,min,name:name||KIND[type][0]});save()};
const body=m=>`<h3>You need</h3><ul>${m.ing.map(x=>`<li>${x.n}, ${x.q}</li>`).join('')}</ul><h3>Make it</h3><ol>${m.how.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const more=m=>`<div class="wrap"><button class="btn b2 sm" ${a('cooked',m.id)}>I made this${cooked(m.id)?' ('+cooked(m.id)+')':''}</button><button class="btn b2 sm" ${a('hide',m.id)}>Never suggest this</button><button class="btn b2 sm" ${a('close')}>Close</button></div>`;
function mealSheet(i,k){const m=meal(i,k);if(!m)return;const c=day(i).meals?.[k];if(m.id==='own')return open(`<p class="s">${SLOT[k]}</p><h2>${m.name}</h2><p>Aim for about half the plate vegetables, a quarter protein and a quarter grains or starch. Take as much as you're hungry for, and have water with it.</p><p class="s">Its ingredients are not on the shopping list or checked against your foods to avoid.</p><div class="wrap">${i>today()?'':`<button class="btn" ${a('ate2',i+'|'+k)}>${c.ate?"Undo: didn't have it":'I had this'}</button>`}<button class="btn b2" ${a('swapmeal',i+'|'+k)}>Swap it</button><button class="btn b2" ${a('close')}>Close</button></div>`);open(`<p class="s">${SLOT[k]}, ${m.min} minutes, ${m.makes.toLowerCase()}</p><h2>${m.name}</h2>${body(m)}<div class="wrap">${i>today()?'':`<button class="btn" ${a('ate2',i+'|'+k)}>${c?.ate?"Undo: didn't have it":'I had this'}</button>`}<button class="btn b2" ${a('swapmeal',i+'|'+k)}>Swap it</button></div>${more(m)}`)}
function recipeSheet(id){const m=ALL[id];open(`<p class="s">${m.min} minutes, ${m.makes.toLowerCase()}</p><h2>${m.name}</h2>${body(m)}<button class="btn" ${a('addshop',id)}>${S.bake.includes(id)?'Take off the shopping list':'Add to the shopping list'}</button>${more(m)}`)}
const ate=(i,k)=>{const m=meal(i,k);if(!m||i>today())return toast('You can tick this on the day.');const o=(edit(i).meals??={}),was=o[k]?.ate;o[k]={id:m.id,ate:!was,...(m.id==='own'?{own:o[k].own}:{})};save()};
// ---------- timer ----------
let tick,lastSeg=-1,ac,wake;
const el=()=>{const r=S.run;return Math.min(r.base+(r.at?(Date.now()-r.at)/1000:0),r.segs.reduce((s,x)=>s+x.t,0))};
const beep=n=>{try{for(let x=0;x<n;x++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+x*.28;o.frequency.value=n>1?880:660;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.22);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.24)}}catch{}};
const stay=async()=>{try{wake=await navigator.wakeLock?.request('screen')}catch{}};
const clock=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function begin(type,i){S.run={type,i,segs:plan(type,i),base:0,skip:0,at:Date.now()};save();showRun()}
function showRun(){if(!S.run)return;try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}lastSeg=-1;if(sheet.open)sheet.close();if(!runD.open)runD.showModal();stay();clearInterval(tick);tick=setInterval(paint,250);paint()}
function paint(){const r=S.run;if(!r)return;const e=el(),tot=r.segs.reduce((s,x)=>s+x.t,0);if(e>=tot)return finish();
 let n=0,s=0;while(e>=s+r.segs[n].t)s+=r.segs[n++].t;const g=r.segs[n],nx=r.segs[n+1],paused=!r.at;
 const id=n+'|'+paused;if(id!==lastSeg){if(lastSeg!==-1&&!String(lastSeg).startsWith(n+'|'))beep(2);lastSeg=id;
 runD.innerHTML=`<div class="in"><div><p class="s">${KIND[r.type][0]}</p><p class="s">Part ${n+1} of ${r.segs.length}</p></div><div style="display:grid;gap:14px"><h2 style="font-size:32px">${g.n}</h2>${g.fig?pose(g.fig):''}<div class="big${g.fig?' mid':''}" id="clk"></div>${g.k?`<div class="pace"><div><b>${speed(g.k)}</b><span class="s">${unit()}</span></div><div><b>${g.inc}%</b><span class="s">incline</span></div></div>`:g.rate?`<div class="pace"><div><b>${g.rate}</b><span class="s">strokes a minute</span></div></div>`:''}<p>${g.tip}</p></div><div style="display:grid;gap:12px"><div class="prog"><i id="pg"></i></div><p class="s">${nx?'Next: '+nx.n+', '+clock(nx.t)+(nx.inc?', incline '+nx.inc+'%':''):'Last part'}. <span id="lft"></span> left in total.</p><button class="btn" ${a('pause')}>${paused?'Keep going':'Pause'}</button><div class="row"><button class="btn b2 g" ${a('skip')}>Skip part</button><button class="btn b2 g" ${a('end')}>End</button></div></div></div>`}
 $('#clk').textContent=clock(s+g.t-e);$('#lft').textContent=clock(tot-e);$('#pg').style.width=e/tot*100+'%'}
function finish(){const r=S.run;if(!r)return;const sec=el()-r.skip,m=Math.round(sec/60);clearInterval(tick);S.run=null;if(sec>=30){log(r.i,r.type,Math.max(1,m));if(r.type==='after')(edit(r.i).hab??={}).walk=true}save();try{wake?.release()}catch{}beep(3);
 runD.innerHTML=`<div class="in" style="align-content:center"><h1>${sec>=30?'Nice work':'Stopped'}</h1><p>${sec>=30?`${Math.max(1,m)} minutes, saved to your day. Have some water.`:'That was under 30 seconds, so nothing was saved.'}</p>${sec>=30&&!CALM[r.type]&&!['extra','after'].includes(r.type)?`<button class="btn b2" ${a('startx','stretch')}>Stretch for 4 minutes</button>`:''}<button class="btn" ${a('donerun')}>Done</button></div>`;render()}
runD.addEventListener('cancel',e=>{e.preventDefault();if(S.run)toast('Tap End to stop the workout.');else runD.close()});
// ---------- actions ----------
const two=v=>v.split('|');let oth=['Volleyball',60];
const otherSheet=()=>open(`<h2>What did you do?</h2>${chips('onm',['Volleyball','Dancing','Gym class','Bike ride','Swimming','Sport','Walk','Active chores','Yoga','Something else'].map(x=>[x,x]),v=>v===oth[0])}<h3>For how long?</h3>${chips('omin',[10,15,20,30,45,60,90].map(x=>[x,x+' min']),v=>v===oth[1])}<button class="btn" ${a('oadd')}>Add it</button><button class="link" ${a('close')}>Cancel</button>`);
const A={
 tab:go, sel:v=>{sel=v;render()}, goto:v=>{sel=v;go('today')},
 start:v=>begin(v,sel), startx:v=>{sel=today();begin(v,sel)}, resume:showRun,
 did:v=>{log(sel,v,mins(plan(v,sel)));toast('Saved. Nice work.');render()},
 swapmove:v=>open(`<h2>Pick something else</h2><div class="list">${Object.keys(KIND).map(k=>`<button class="item" ${a('setmove',v+'|'+k)}><span class="g"><span><b>${KIND[k][0]}</b></span><span class="s">${k==='rest'?'':mins(plan(k,v))+' minutes. '}${KIND[k][1]}</span></span></button>`).join('')}</div><button class="link" ${a('close')}>Cancel</button>`),
 setmove:v=>{const[i,k]=two(v);edit(i).type=k;save();sheet.close();render()},
 meal:v=>mealSheet(...two(v)), ate:v=>{ate(...two(v));render()}, ate2:v=>{ate(...two(v));sheet.close();render()},
 swapmeal:v=>{const[i,k]=two(v),c=meal(i,k);open(`<h2>Swap ${SLOT[k].toLowerCase()}</h2><label>Having what the family is having? Type it<input id="own" maxlength="60" placeholder="Grandma's stew"></label><button class="btn b2" ${a('own',v)}>Use this</button><h3>Or pick another idea</h3><div class="list">${pool(k).filter(m=>m!==c).map(m=>`<button class="item" ${a('setmeal',v+'|'+m.id)}><span class="g"><span><b>${m.name}</b></span><span class="s">${m.min} minutes</span></span></button>`).join('')||'<p>No other ideas fit your food settings.</p>'}</div><button class="link" ${a('close')}>Cancel</button>`)},
 own:v=>{const[i,k]=two(v),n=$('#own').value.trim();if(!n)return toast('Type a meal first.');(edit(i).meals??={})[k]={id:'own',own:n,ate:false};save();sheet.close();render()},
 family:v=>{S.family=v==='1';save();render()},
 people:v=>{S.people=+v;save();render()},
 setmeal:v=>{const[i,k,id]=two(v);(edit(i).meals??={})[k]={id,ate:false};save();render();mealSheet(i,k)},
 hide:v=>{S.hide.push(v);save();sheet.close();toast('Hidden. Bring it back in More.');render()}, unhide:v=>{S.hide=S.hide.filter(x=>x!==v);save();render()},
 recipe:recipeSheet, cooked:v=>{(edit(today()).cook??=[]).push(v);save();sheet.close();toast('Nice, chef. Saved.');render()},
 addshop:v=>{S.bake=S.bake.includes(v)?S.bake.filter(x=>x!==v):[...S.bake,v];save();render();recipeSheet(v)},
 hab:v=>{const h=(edit(sel).hab??={});h[v]=!h[v];save();render()}, feel:v=>{const d=edit(sel);d.feel=d.feel===+v?0:+v;save();render()},
 cday:v=>{v=+v;if(S.cardio.includes(v)){if(S.cardio.length<2)return toast('Keep at least one active day.');S.cardio=S.cardio.filter(x=>x!==v)}else{if(v===S.yday)return toast('That is your yoga day. Move yoga first.');if(S.cardio.length>2)return toast('Three is the plan. Turn one off first.');S.cardio=[...S.cardio,v].sort()}save();toast('Saved. Update your calendar reminder too.');render()},
 yday:v=>{v=+v;const o=S.yday;if(v===o)return;if(S.cardio.includes(v))S.cardio=S.cardio.map(x=>x===v?o:x).sort();S.yday=v;save();toast('Saved. Update your calendar reminder too.');render()},
 calm:v=>open(`<h2>${KIND[v][0]}</h2><p>${mins(plan(v,today()))} minutes. ${KIND[v][1]}</p><button class="btn" ${a('startx',v)}>Start</button><div class="list">${CALM[v].map(([f,n,t,tip])=>`<div class="item">${pose(f,'sm')}<span class="g"><span><b>${n}</b></span><span class="s">${tip}</span></span></div>`).join('')}</div><button class="link" ${a('close')}>Close</button>`),
 other:otherSheet, onm:v=>{oth[0]=v;otherSheet()}, omin:v=>{oth[1]=+v;otherSheet()}, oadd:()=>{log(sel,'other',oth[1],oth[0]);sheet.close();toast('Added. It all counts.');render()},
 close:()=>sheet.close(), repeat:()=>{S.start=add(S.start,7);save();toast('Okay, one more week at this level.');render()},
 ahead:()=>{const r=wk(ref());if(weekNo(r)>=12)return toast("You're already at the top level.");S.start=add(S.start<=r?S.start:r,-7);save();render()},
 pace:v=>{S.pace=+v;save();render()}, unit:v=>{S.unit=v;save();render()},
 ftab:v=>{ftab=v;render(true)}, fday:v=>{fday=v;render()}, got:v=>{S.groc[v]=!S.groc[v];save();render()}, clearshop:()=>{S.groc={};S.bake=[];save();render()},
 copyshop:()=>{const g=groceries();copy(Object.entries(g).map(([x,o])=>x+'\n'+Object.entries(o).filter(([k])=>!S.groc[k]).map(([,q])=>'- '+q.n+' ('+Object.values(q.u).map(u=>u.q+(u.c>1?' ×'+u.c:'')).join(', ')+')').join('\n')).join('\n\n'),'List copied. Paste it in a text or Notes.')},
 avoid:v=>{S.avoid=S.avoid.includes(v)?S.avoid.filter(x=>x!==v):[...S.avoid,v];save();render()}, veg:()=>{S.avoid=[...new Set([...S.avoid,...'fskbc'])];save();render()},
 ready:()=>{S.setup=true;save();go('today')},
 remon:v=>{const r=rem(v);S.rem[v]={time:r.time,on:!r.on};save();render()},
 ics:async()=>{try{if(dl)await dl.save({filename:'my-plan-reminders.ics',data:ics()});else{const u=URL.createObjectURL(new Blob([ics()],{type:'text/calendar'})),l=document.createElement('a');l.href=u;l.download='my-plan-reminders.ics';l.click();setTimeout(()=>URL.revokeObjectURL(u),6e4)}toast('Open the file to add the reminders.')}catch{toast("The file didn't save. Try Google Calendar.")}},
 undo:v=>{const[i,n]=two(v);S.days[i].done.splice(+n,1);save();toast('Removed.');render()},
 copyweek:()=>{const m=wk(today());let t=0,d=0;for(let x=0;x<7;x++){const n=moved(add(m,x));t+=n;d+=n>0}copy(`My week: ${t} minutes of movement over ${d} ${d===1?'day':'days'}.`,'Copied. Paste it in a text.')},
 backup:()=>copy(JSON.stringify(S),'Backup copied. Paste it in Notes.'),
 restore:()=>open(`<h2>Restore a backup</h2><label>Paste it here<textarea id="bk" rows="5"></textarea></label><p class="s">This replaces what is on this phone.</p><button class="btn" ${a('dorestore')}>Restore</button><button class="link" ${a('close')}>Cancel</button>`),
 dorestore:()=>{try{const t=JSON.parse($('#bk').value);if(!t||t.v!==1||typeof t.days!=='object'||!Array.isArray(t.avoid)||!Array.isArray(t.hide)||typeof t.dislike!=='string')throw 0;if(!Array.isArray(t.bake))t.bake=[];t.people=Math.min(6,Math.max(1,+t.people||1));if(!t.rem||typeof t.rem!=='object')t.rem={};if(!t.groc||typeof t.groc!=='object')t.groc={};S=setStart(okDays({...blank(),...t,run:null}));save();sheet.close();toast('Restored.');render()}catch{toast("That doesn't look like a backup.")}},
 pause:()=>{const r=S.run;if(r.at){r.base=el();r.at=0}else{r.at=Date.now();stay()}save();paint()},
 skip:()=>{const r=S.run,e=el();let s=0;for(const g of r.segs){s+=g.t;if(s>e)break}r.skip+=s-e;r.base=s;if(r.at)r.at=Date.now();save();paint()},
 end:finish, donerun:()=>{runD.close();render()}
};
document.addEventListener('click',e=>{if(e.target===sheet)return sheet.close();const b=e.target.closest('[data-a]');if(b)A[b.dataset.a]?.(b.dataset.v)});
document.addEventListener('input',e=>{if(e.target.id==='name')S.name=e.target.value.trim();else if(e.target.id==='dislike'){S.dislike=e.target.value;$('#left').textContent=left()}else if(e.target.dataset.rem&&e.target.value){const k=e.target.dataset.rem;S.rem[k]={time:e.target.value,on:true};$('#g-'+k).href=gcal(rem(k))}else return;save()});
addEventListener('hashchange',route);
document.addEventListener('visibilitychange',()=>{if(document.hidden)return;if(shown!==today()){shown=sel=fday=today();if(!sheet.open)render()}if(S.run?.at&&runD.open)stay()});
route();
if(S.run){if(S.run.at&&(Date.now()-S.run.at)>6*36e5){S.run=null;save();render()}else if(runD.showModal)showRun()}
if('serviceWorker'in navigator&&/^https?:/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
}
