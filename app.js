// Supabase project URL and publishable (public) key. Never put a secret/service_role key in this file.
const SB={url:'https://iakjwrpdpukfvwdnsgkp.supabase.co',key:'sb_publishable_OVNAYKrqY_DNTzC1cTDmrw_sZO1y8id'};
const CATS=['Nutrition','Exercise','Hydration','Sleep','Personal hygiene','Education','Lifestyle','Personal development'];
const DN=['S','M','T','W','T','F','S'];
const TPL={'Morning basics':[['Drink a glass of water','Hydration','07:00'],['Make my bed','Lifestyle','07:15'],['Stretch for 10 minutes','Exercise','07:30']],'Student':[['Study for 1 hour','Education','17:00'],['Read 20 pages','Education','21:00'],['Phone away before bed','Sleep','22:30']],'Fitness':[['Workout for 30 minutes','Exercise','18:00'],['Drink 8 glasses of water','Hydration','20:00'],['In bed by 11 pm','Sleep','23:00']]};
let S={name:'',rules:[],acts:[],done:{},adone:{}},view='dashboard',filt='All';
try{const x=JSON.parse(localStorage.getItem('levelup')||'null');if(x)S=Object.assign(S,x)}catch(e){}
let cloud=null,sync='Local only',st=null,undo=null;
const blank=()=>({name:'',rules:[],acts:[],done:{},adone:{}});
const save=skip=>{if(!skip)S.at=Date.now();try{localStorage.setItem('levelup',JSON.stringify(S))}catch(e){toast('Could not save. Browser storage is unavailable.')}if(!skip)push()};
function push(){if(!cloud)return;clearTimeout(st);sync='Saving…';st=setTimeout(()=>cloud.set({json:JSON.stringify(S),at:S.at||0}).then(()=>{sync='Synced to your account';if(view==='settings')render()}).catch(()=>{sync='Cloud save failed. Changes are kept on this device.';if(view==='settings')render()}),900)}
const $=s=>document.querySelector(s),uid=()=>Math.random().toString(36).slice(2,9);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const K=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const addD=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const nowMin=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};
const mins=t=>{const [h,m]=t.split(':');return +h*60+ +m};
const fmt=t=>{const [h,m]=t.split(':').map(Number);return (h%12||12)+':'+String(m).padStart(2,'0')+(h<12?' am':' pm')};
function toast(t,u){const e=$('#toast');e.textContent=t;e.style.pointerEvents=u?'auto':'none';e.style.cursor=u?'pointer':'';e.onclick=u?()=>A.undo():null;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),u?6000:2200)}
const due=d=>S.rules.filter(r=>r.days.includes(d.getDay())).sort((a,b)=>a.time.localeCompare(b.time));
const isDone=(d,id)=>(S.done[K(d)]||[]).includes(id);
const pct=d=>{const r=due(d);return r.length?Math.round(r.filter(x=>isDone(d,x.id)).length/r.length*100):null};
function streak(r){let d=new Date(),n=0;if(r.days.includes(d.getDay())&&!isDone(d,r.id))d=addD(d,-1);
 for(let i=0;i<400;i++,d=addD(d,-1)){if(!r.days.includes(d.getDay()))continue;if(isDone(d,r.id))n++;else break}return n}
function score(){let s=0,w=0;for(let i=0;i<14;i++){const p=pct(addD(new Date(),-i));if(p!==null){const k=1-i/16;s+=p*k;w+=k}}return w?Math.round(s/w):0}
const actsFor=d=>{const we=d.getDay()%6===0;return S.acts.filter(a=>a.type==='both'||a.type===(we?'weekend':'weekday')).sort((a,b)=>a.start.localeCompare(b.start))};
const aDone=(d,id)=>(S.adone[K(d)]||[]).includes(id);
function astat(a,d){if(aDone(d,a.id))return 'done';const t=K(d),n=K(new Date());if(t<n||(t===n&&mins(a.end)<nowMin()))return 'missed';if(t===n&&mins(a.start)<=nowMin())return 'now';return 'next'}
function flip(o,k,id){const l=o[k]||(o[k]=[]),i=l.indexOf(id);i<0?l.push(id):l.splice(i,1);if(i<0)pop=id;save();render();if(i<0)chk(id)}
function ring(p,sz=96){const r=sz/2-8,c=2*Math.PI*r;return `<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" role="img" aria-label="${p}%"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="#272d31" stroke-width="9"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="#18B879" stroke-width="9" stroke-linecap="round" stroke-dasharray="${c*p/100} ${c}" transform="rotate(-90 ${sz/2} ${sz/2})" class="rp" style="--c:${c*p/100}"/></svg>`}
function week(){const days=[...Array(7)].map((_,i)=>addD(new Date(),i-6));const W=520,H=170;
 const bars=days.map((d,i)=>{const p=pct(d),h=p===null?3:Math.max(3,p/100*120),x=14+i*72;return `<rect x="${x}" y="${140-h}" width="44" height="${h}" rx="9" fill="${p===null?'#272d31':'#18B879'}" opacity="${i===6?1:.7}"/><text x="${x+22}" y="${134-h}" fill="#fff" font-size="12" text-anchor="middle">${p===null?'':p+'%'}</text><text x="${x+22}" y="162" fill="#8f989e" font-size="12" text-anchor="middle">${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]}</text>`}).join('');
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="Rule completion over the last 7 days">${bars}</svg>`}
function rowRule(r,d){const on=isDone(d,r.id);return `<div class="row"><button class="chk ${on?'on':''}" data-a="tog" data-id="${r.id}" aria-label="Toggle ${esc(r.title)}" aria-pressed="${on}">${on?'✓':''}</button><div class="t"><b>${esc(r.title)}</b><span class="mu">${fmt(r.time)} · ${esc(r.cat)}</span></div></div>`}
function rowAct(a,d){const s=astat(a,d),tg={done:'<span class="tag ok">Done</span>',missed:'<span class="tag bad">Missed</span>',now:'<span class="tag now">Now</span>',next:''}[s];
 return `<div class="row"><div class="tm">${fmt(a.start)}<br>${fmt(a.end)}</div><div class="t"><b>${esc(a.title)}</b>${tg}</div><button class="chk ${s==='done'?'on':''}" data-a="atog" data-id="${a.id}" aria-label="Toggle ${esc(a.title)}" aria-pressed="${s==='done'}">${s==='done'?'✓':''}</button></div>`}
const packs=()=>`<div class="empty">No rules yet. Start with a pack, then edit it to fit you.<div class="bar" style="justify-content:center;margin:14px 0 0">${Object.keys(TPL).map(k=>`<button class="sm" data-a="tpl" data-id="${k}">${k}</button>`).join('')}</div></div>`;
function dash(){const d=new Date(),r=due(d),dn=r.filter(x=>isDone(d,x.id)).length,p=pct(d)||0,h=d.getHours(),
 g=h<12?'Good morning':h<18?'Good afternoon':'Good evening',as=actsFor(d),best=[...S.rules].map(x=>[x,streak(x)]).sort((a,b)=>b[1]-a[1])[0],
 up=[...as.filter(a=>!aDone(d,a.id)&&mins(a.start)>nowMin()),...r.filter(x=>!isDone(d,x.id)&&mins(x.time)>nowMin())].slice(0,4);
 return `<h1>${g}${S.name?', '+esc(S.name):''}</h1><p class="sub">${d.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
<div class="grid g4"><div class="card ring">${ring(p)}<div><div class="big">${p}%</div><div class="mu">${dn} of ${r.length} rules done</div></div></div>
<div class="card"><div class="mu">Discipline score</div><div class="big">${score()}</div><div class="mu">Weighted over 14 days. A miss never wipes it out.</div></div>
<div class="card"><div class="mu">Longest streak</div><div class="big">${best?best[1]:0} days</div><div class="mu">${best&&best[1]?esc(best[0].title):'Complete a rule to start one'}</div></div>
<div class="card"><div class="mu">Remaining today</div><div class="big">${r.length-dn}</div><div class="mu">${as.filter(a=>!aDone(d,a.id)).length} activities left</div></div></div>
<div class="grid g2"><div class="card"><h2>Today’s rules</h2>${r.length?r.map(x=>rowRule(x,d)).join(''):(S.rules.length?'<div class="empty">No rules due today.</div>':packs())}</div>
<div class="card tl"><h2>Today’s schedule</h2>${as.length?as.map(a=>rowAct(a,d)).join(''):'<div class="empty">No activities planned for today.</div>'}</div>
<div class="card"><h2>Weekly progress</h2>${week()}</div>
<div class="card"><h2>Coming up</h2>${up.length?up.map(x=>`<div class="row"><div class="tm">${fmt(x.start||x.time)}</div><div class="t"><b>${esc(x.title)}</b><span class="mu">${x.cat||'Routine'}</span></div></div>`).join(''):'<div class="empty">Nothing else scheduled today.</div>'}
<div class="act" style="justify-content:flex-start"><button class="pri" data-a="addRule">New rule</button><button data-a="addAct">New activity</button></div></div></div>`}
function rules(){const list=S.rules.filter(r=>filt==='All'||r.cat===filt),d=new Date();
 return `<h1>My Rules</h1><p class="sub">The standards you hold yourself to. Tick them off for today, or open history to look back.</p>
<div class="bar">${['All',...CATS].map(c=>`<button class="sm ${c===filt?'on':''}" data-a="filt" data-id="${c}">${c}</button>`).join('')}<button class="pri sm" data-a="addRule" style="margin-left:auto">New rule</button></div>
<div class="card">${list.length?list.map(r=>{const t=r.days.includes(d.getDay()),on=isDone(d,r.id),sc=r.days.length===7?'Daily':r.days.map(i=>DN[i]+(i===0?'u':i===6?'a':'')).join(' ');
 return `<div class="row">${t?`<button class="chk ${on?'on':''}" data-a="tog" data-id="${r.id}" aria-label="Toggle ${esc(r.title)} for today" aria-pressed="${on}">${on?'✓':''}</button>`:'<span class="chk" style="border-style:dashed;opacity:.4" title="Not due today"></span>'}
 <div class="t"><b>${esc(r.title)}</b><span class="mu">${esc(r.cat)} · ${fmt(r.time)} · ${sc}${r.remind>=0?' · reminder '+(r.remind?r.remind+' min before':'at time'):''}</span></div>
 <span class="tag ok">${streak(r)}d streak</span><button class="sm" data-a="hist" data-id="${r.id}">History</button><button class="sm" data-a="editRule" data-id="${r.id}">Edit</button><button class="sm dng" data-a="delRule" data-id="${r.id}">Delete</button></div>`}).join(''):(S.rules.length?'<div class="empty">No rules in this category.</div>':packs())}</div>`}
function routine(){const d=new Date(),sec=(t,l)=>{const a=S.acts.filter(x=>x.type===t||x.type==='both').sort((a,b)=>a.start.localeCompare(b.start));
 return `<div class="card tl"><h2>${l}</h2>${a.length?a.map(x=>`<div class="row"><div class="tm">${fmt(x.start)}<br>${fmt(x.end)}</div><div class="t"><b>${esc(x.title)}</b><span class="mu">${x.type==='both'?'Every day':x.type==='weekend'?'Weekends':'Weekdays'}</span></div><button class="sm" data-a="editAct" data-id="${x.id}">Edit</button><button class="sm dng" data-a="delAct" data-id="${x.id}">Delete</button></div>`).join(''):'<div class="empty">No activities yet.</div>'}</div>`};
 const as=actsFor(d);
 return `<h1>My Routine</h1><p class="sub">Your timetable, with separate weekday and weekend plans.</p><div class="bar"><button class="pri sm" data-a="addAct">New activity</button></div>
<div class="card tl"><h2>Today’s timeline (${d.getDay()%6===0?'weekend':'weekday'})</h2>${as.length?as.map(a=>rowAct(a,d)).join(''):'<div class="empty">Nothing planned for today.</div>'}</div>
<div class="grid g2">${sec('weekday','Weekday routine')}${sec('weekend','Weekend routine')}</div>`}
const g=k=>S[k]||(S[k]={}),L=(k,d)=>g(k)[K(d)]||[],lastN=n=>[...Array(n)].map((_,i)=>addD(new Date(),i-n+1)),DS=d=>['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];
const SEL=(n,o,v)=>`<select name="${n}">${o.map(x=>`<option ${x==v?'selected':''}>${x}</option>`).join('')}</select>`;
const EX=['Walking','Running','Cycling','Swimming','Sports','Home workout','Strength'];
const cal={m:(()=>{const d=new Date();d.setDate(1);return d})(),sel:K(new Date())};
function bars(a,unit){const max=Math.max(1,...a.map(x=>x.v)),n=a.length,w=Math.max(8,Math.floor(500/n)-6);
 return `<svg viewBox="0 0 520 170" style="width:100%;height:auto" role="img" aria-label="${unit}">${a.map((x,i)=>{const h=Math.max(2,x.v/max*115),X=10+i*(500/n);return `<rect x="${X}" y="${135-h}" width="${w}" height="${h}" rx="5" fill="${x.v?'#18B879':'#272d31'}"/>${n<=14&&x.v?`<text x="${X+w/2}" y="${129-h}" fill="#fff" font-size="11" text-anchor="middle">${Math.round(x.v*10)/10}</text>`:''}<text x="${X+w/2}" y="158" fill="#8f989e" font-size="${n>14?9:11}" text-anchor="middle">${n>14&&i%5?'':x.l}</text>`}).join('')}</svg><div class="mu">${unit}</div>`}
function best(r){let b=0,c=0,d=addD(new Date(),-400);for(let i=0;i<=400;i++,d=addD(d,1)){if(!r.days.includes(d.getDay()))continue;if(isDone(d,r.id)){c++;b=Math.max(b,c)}else if(K(d)!==K(new Date()))c=0}return b}
function nutrition(){const d=new Date(),f=L('food',d),w=g('water')[K(d)]||0,wk=lastN(7).map(x=>({x,ok:L('food',x).length>=3&&(g('water')[K(x)]||0)>=6}));
 return `<h1>Nutrition</h1><p class="sub">A simple journal. No photos, no calories, no targets to obsess over.</p>
<div class="grid g2" style="margin-top:0"><div class="card"><h2>Log a meal</h2><form class="inl" data-f="food"><label>Meal</label>${SEL('meal',['Breakfast','Lunch','Dinner','Snack'])}<label>What did you eat?</label><input name="text" maxlength="120" placeholder="e.g. Rice, vegetables and chicken"><label>Time</label><input type="time" name="time" value="${new Date().toTimeString().slice(0,5)}"><label>Hunger before (1 very hungry, 5 not hungry)</label>${SEL('hun',[1,2,3,4,5],2)}<label>Fullness after (1 still hungry, 5 very full)</label>${SEL('ful',[1,2,3,4,5],3)}<div class="err"></div><div class="act"><button class="pri">Save meal</button></div></form></div>
<div class="card"><h2>Water</h2><div class="ring"><div class="big">${w}</div><div class="mu">glasses today. Aim for around 8.</div></div><div class="act" style="justify-content:flex-start"><button data-a="w" data-id="-1" aria-label="Remove a glass">−</button><button class="pri" data-a="w" data-id="1">Add a glass</button></div>
<h2 style="margin-top:22px">Balanced eating, last 7 days</h2><div class="dots">${wk.map(o=>`<i class="${o.ok?'y':''}" title="${K(o.x)}"></i>`).join('')}</div><p class="mu">A day counts with 3 or more meals logged and 6 or more glasses of water: ${wk.filter(o=>o.ok).length} of 7.</p></div></div>
<div class="card" style="margin-top:16px"><h2>Today’s meals</h2>${f.length?[...f].sort((a,b)=>a.time.localeCompare(b.time)).map(m=>`<div class="row"><div class="tm">${fmt(m.time)}</div><div class="t"><b>${esc(m.text)}</b><span class="mu">${m.meal} · hunger ${m.hun}, fullness ${m.ful}</span></div><button class="sm dng" data-a="delF" data-id="${m.id}">Delete</button></div>`).join(''):'<div class="empty">Nothing logged yet today.</div>'}</div>`}
function exercise(){const all=Object.entries(g('ex')).flatMap(([k,a])=>a.map(e=>({...e,k}))).sort((a,b)=>b.k.localeCompare(a.k)),mn=lastN(7).map(d=>({l:DS(d),v:L('ex',d).reduce((s,e)=>s+e.min,0)})),act=mn.filter(x=>x.v).length;
 return `<h1>Exercise</h1><p class="sub">Any movement counts. You were active on ${act} of the last 7 days.</p>
<div class="grid g2" style="margin-top:0"><div class="card"><h2>Log activity</h2><form class="inl" data-f="ex"><label>Type</label>${SEL('type',EX)}<label>Duration (minutes)</label><input type="number" name="min" min="1" max="600" value="30"><label>Date</label><input type="date" name="date" value="${K(new Date())}" max="${K(new Date())}"><div class="err"></div><div class="act"><button class="pri">Save activity</button></div></form></div>
<div class="card"><h2>This week</h2>${bars(mn,'Minutes of activity per day')}</div></div>
<div class="card" style="margin-top:16px"><h2>History</h2>${all.length?all.slice(0,15).map(e=>`<div class="row"><div class="tm">${e.k}</div><div class="t"><b>${e.type}</b><span class="mu">${e.min} minutes</span></div><button class="sm dng" data-a="delE" data-id="${e.id}">Delete</button></div>`).join(''):'<div class="empty">No activity logged yet.</div>'}</div>`}
function sleep(){const w=lastN(7),rec=x=>g('sleep')[K(x)],hs=w.map(x=>({l:DS(x),v:rec(x)?rec(x).h:0})),lg=w.map(rec).filter(Boolean),bt=lg.map(r=>{const m=mins(r.bed);return m<720?m+1440:m}),mean=bt.reduce((a,b)=>a+b,0)/(bt.length||1),
 sd=bt.length>1?Math.round(Math.sqrt(bt.reduce((s,v)=>s+(v-mean)**2,0)/bt.length)):null,avg=lg.length?lg.reduce((s,r)=>s+r.h,0)/lg.length:0,rows=Object.entries(g('sleep')).sort((a,b)=>b[0].localeCompare(a[0])).slice(0,7);
 return `<h1>Sleep</h1><p class="sub">${lg.length?`Average ${avg.toFixed(1)} hours over ${lg.length} logged nights. ${avg<7?'Aim for 7 to 9 hours.':'Right in a healthy range.'}`:'Log last night to start seeing trends.'}</p>
<div class="grid g2" style="margin-top:0"><div class="card"><h2>Log a night</h2><form class="inl" data-f="sleep"><label>Woke up on</label><input type="date" name="date" value="${K(new Date())}" max="${K(new Date())}"><label>Bedtime</label><input type="time" name="bed" value="23:00"><label>Wake-up time</label><input type="time" name="wake" value="07:00"><div class="err"></div><div class="act"><button class="pri">Save night</button></div></form></div>
<div class="card"><h2>Hours slept</h2>${bars(hs,'Hours per night, last 7 days')}<p class="mu">${sd===null?'Log two nights to see how consistent your bedtime is.':`Your bedtime varied by about ${sd} minutes. ${sd<=45?'That is a steady rhythm.':'A more regular bedtime helps sleep quality.'}`}</p></div></div>
<div class="card" style="margin-top:16px"><h2>Recent nights</h2>${rows.length?rows.map(([k,r])=>`<div class="row"><div class="tm">${k}</div><div class="t"><b>${r.h} hours</b><span class="mu">${fmt(r.bed)} to ${fmt(r.wake)}</span></div></div>`).join(''):'<div class="empty">No nights logged yet.</div>'}</div>`}
function insight(){const a=[],b=[];lastN(30).forEach(d=>{const p=pct(d),s=(g('sleep')[K(d)]||{}).h;if(p===null||!s)return;(s>=7?a:b).push(p)});const av=x=>x.reduce((s,v)=>s+v,0)/x.length;
 return a.length>1&&b.length>1?`On days after 7+ hours of sleep you completed ${Math.round(av(a))}% of your rules, against ${Math.round(av(b))}% after shorter nights.`:'Log sleep and complete rules for a couple of weeks and patterns will show up here.'}
function analytics(){const n=analytics.r||7,days=lastN(n),lb=d=>n>7?String(d.getDate()):DS(d),sum=a=>a.reduce((s,x)=>s+x,0),
 c=days.map(d=>({l:lb(d),v:pct(d)||0})),e=days.map(d=>({l:lb(d),v:sum(L('ex',d).map(x=>x.min))})),s=days.map(d=>({l:lb(d),v:(g('sleep')[K(d)]||{}).h||0})),w=days.map(d=>({l:lb(d),v:g('water')[K(d)]||0})),mo=days.map(d=>({l:lb(d),v:+((g('rev')[K(d)]||{}).m||0)})),wk=lastN(7),
 ch=[['Complete every rule on 3 days',wk.filter(d=>pct(d)===100).length,3],['Be active on 4 days',wk.filter(d=>L('ex',d).length).length,4],['Drink 6+ glasses on 5 days',wk.filter(d=>(g('water')[K(d)]||0)>=6).length,5]],
 B=badgeList(),
 vals=c.filter((x,i)=>pct(days[i])!==null);
 return `<h1>Analytics</h1><p class="sub">${vals.length?`Average rule completion: ${Math.round(sum(vals.map(x=>x.v))/vals.length)}% over the last ${n} days.`:'Complete some rules to see your trends.'}</p>
<div class="bar"><button class="sm ${n===7?'on':''}" data-a="rng" data-id="7">Weekly</button><button class="sm ${n===30?'on':''}" data-a="rng" data-id="30">Monthly</button></div>
<div class="grid g2" style="margin-top:0"><div class="card"><h2>Rule completion</h2>${bars(c,'Percent of rules done')}</div><div class="card"><h2>Exercise</h2>${bars(e,'Minutes per day')}</div><div class="card"><h2>Sleep</h2>${bars(s,'Hours per night')}</div><div class="card"><h2>Hydration</h2>${bars(w,'Glasses per day')}</div>
<div class="card"><h2>Mood</h2>${bars(mo,'Mood, 1 to 5')}</div><div class="card"><h2>Insight</h2><p>${insight()}</p></div>
<div class="card"><h2>Weekly challenges</h2>${ch.map(x=>`<div class="row"><div class="t"><b>${x[0]}</b><span class="mu">${Math.min(x[1],x[2])} of ${x[2]}</span></div><span class="tag ${x[1]>=x[2]?'ok':''}">${x[1]>=x[2]?'Done':'In progress'}</span></div>`).join('')}</div>
<div class="card"><h2>Streak history</h2>${S.rules.length?S.rules.map(r=>`<div class="row"><div class="t"><b>${esc(r.title)}</b><span class="mu">Current ${streak(r)} days · Best ${best(r)} days</span></div></div>`).join(''):'<div class="empty">Create a rule to track streaks.</div>'}</div></div>
<div class="card" style="margin-top:16px"><h2>Achievements</h2><div class="grid g4">${B.map(b=>`<div class="card" style="box-shadow:none;${b[2]?'border-color:var(--ac)':'opacity:.55'}"><b>${b[0]}</b><div class="mu">${b[1]}</div><span class="tag ${b[2]?'ok':''}">${b[2]?'Earned':'Locked'}</span></div>`).join('')}</div></div>`}
function calendar(){const m=cal.m,y=m.getFullYear(),mo=m.getMonth(),td=K(new Date());let cells=DN.map(x=>`<span class="mu" style="text-align:center">${x}</span>`).join('')+'<span></span>'.repeat(m.getDay());
 for(let i=1;i<=new Date(y,mo+1,0).getDate();i++){const d=new Date(y,mo,i),k=K(d),p=pct(d);cells+=`<button class="cell ${k===cal.sel?'sel':''}" data-a="day" data-id="${k}" aria-label="${k}" style="background:${p===null||k>td?'var(--bg3)':`rgba(24,184,121,${.12+p/100*.6})`}">${i}${g('rev')[k]?'<i></i>':''}</button>`}
 const k=cal.sel,sd=new Date(k+'T00:00:00'),r=due(sd),as=actsFor(sd),f=L('food',sd),ex=L('ex',sd),sl=g('sleep')[k],rv=g('rev')[k],R=(t,s)=>`<div class="row"><div class="t"><b>${t}</b></div>${s}</div>`,none='<div class="mu">Nothing recorded.</div>';
 return `<h1>Calendar</h1><p class="sub">Tap a day to see everything you saved for it. You can also fix a forgotten rule on a past day. Brighter green means a higher completion rate.</p>
<div class="grid g2" style="margin-top:0"><div class="card"><div class="bar" style="justify-content:space-between;align-items:center"><button class="sm" data-a="mo" data-id="-1" aria-label="Previous month">‹</button><b>${m.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button class="sm" data-a="mo" data-id="1" aria-label="Next month">›</button></div><div class="cal">${cells}</div></div>
<div class="card"><h2>${sd.toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'})}</h2>
<div class="mu">Rules</div>${r.length?r.map(x=>R(esc(x.title),k>td?'<span class="tag">Planned</span>':`<button class="sm ${isDone(sd,x.id)?'pri':''}" data-a="ctog" data-id="${x.id}" aria-pressed="${isDone(sd,x.id)}">${isDone(sd,x.id)?'Done':'Mark done'}</button>`)).join(''):none}
<div class="mu" style="margin-top:12px">Routine</div>${as.length?as.map(a=>{const s=astat(a,sd);return R(esc(a.title),s==='done'?'<span class="tag ok">Done</span>':s==='missed'?'<span class="tag bad">Missed</span>':'<span class="tag">Planned</span>')}).join(''):none}
<div class="mu" style="margin-top:12px">Meals and water</div>${f.length||g('water')[k]?f.map(x=>R(esc(x.text),`<span class="tag">${x.meal}</span>`)).join('')+R('Water',`<span class="tag">${g('water')[k]||0} glasses</span>`):none}
<div class="mu" style="margin-top:12px">Exercise</div>${ex.length?ex.map(x=>R(x.type,`<span class="tag">${x.min} min</span>`)).join(''):none}
<div class="mu" style="margin-top:12px">Sleep</div>${sl?R(sl.h+' hours',`<span class="tag">${fmt(sl.bed)} to ${fmt(sl.wake)}</span>`):none}
<div class="mu" style="margin-top:12px">Daily review</div>${rv?`<p>${esc(rv.a||'')}</p>${rv.m?`<span class="tag">Mood ${rv.m} of 5</span>`:''}`:none}</div></div>`}
function review(){const t=new Date(),k=K(t),cur=g('rev')[k]||{},miss=due(t).filter(r=>!isDone(t,r.id)).map(r=>r.title).join(', '),past=Object.entries(g('rev')).filter(([x])=>x!==k).sort((a,b)=>b[0].localeCompare(a[0])),
 Q=[['a','What did I accomplish today?',cur.a||''],['b','Which rules did I fail to complete?',cur.b!==undefined?cur.b:miss],['c','What prevented me from completing them?',cur.c||''],['d','What can I improve tomorrow?',cur.d||'']];
 return `<h1>Daily Review</h1><p class="sub">Take two minutes to look back honestly, then let the day go.</p><div class="card"><form class="inl" data-f="rev">${Q.map(q=>`<label>${q[1]}</label><textarea name="${q[0]}" rows="3" maxlength="500">${esc(q[2])}</textarea>`).join('')}<label>Mood today (1 low, 5 great)</label>${SEL('m',[1,2,3,4,5],cur.m||3)}<div class="err"></div><div class="act"><button class="pri">Save review</button></div></form></div>
<div class="card" style="margin-top:16px"><h2>Previous reviews</h2>${past.length?past.map(([d,v])=>`<details class="row" style="display:block"><summary style="cursor:pointer"><b>${d}</b>${v.m?` <span class="tag">Mood ${v.m}</span>`:''}</summary>${Q.map(q=>`<p class="mu">${q[1]}<br><span style="color:var(--tx)">${esc(v[q[0]]||'No answer')}</span></p>`).join('')}</details>`).join(''):'<div class="empty">Your saved reviews will appear here.</div>'}</div>`}
const V={dashboard:dash,rules,routine,nutrition,exercise,sleep,analytics,calendar,review,settings};
let pop=null,enter=false;
document.querySelectorAll('nav a').forEach((a,i)=>a.style.setProperty('--n',i));
function badgeList(){const sum=a=>a.reduce((s,x)=>s+x,0),td=sum(Object.values(S.done).map(a=>a.length)),bs=Math.max(0,...S.rules.map(best)),ne=Object.values(g('ex')).flat().length,wd=Object.values(g('water')).filter(v=>v>=6).length,nr=Object.keys(g('rev')).length,ns=Object.keys(g('sleep')).length;
 return [['First step','Complete a rule',td>=1],['One week strong','7-day streak on a rule',bs>=7],['Thirty days','30-day streak on a rule',bs>=30],['Fifty done','50 completed rules',td>=50],['Hydrated','6+ glasses on 7 days',wd>=7],['On the move','Log 10 activities',ne>=10],['Reflective','Write 5 daily reviews',nr>=5],['Well rested','Log 7 nights of sleep',ns>=7]]}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function confetti(){if(calm())return;const c=document.createElement('canvas');c.style.cssText='position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:30';c.width=innerWidth;c.height=innerHeight;document.body.append(c);const x=c.getContext('2d'),cols=['#18B879','#c9b37e','#ffffff','#0f8a5c'],P=[...Array(90)].map(()=>({x:innerWidth/2+(Math.random()-.5)*160,y:innerHeight*.55,vx:(Math.random()-.5)*14,vy:-Math.random()*15-5,r:Math.random()*6,s:Math.random()*6+4,c:cols[Math.random()*4|0],l:1}));let t=0;
 (function f(){x.clearRect(0,0,c.width,c.height);P.forEach(p=>{p.vy+=.35;p.x+=p.vx;p.y+=p.vy;p.vx*=.99;p.r+=.2;p.l-=.011;x.save();x.globalAlpha=Math.max(0,p.l);x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore()});if(++t<110)requestAnimationFrame(f);else c.remove()})()}
function chk(id){const r=id&&S.rules.find(x=>x.id===id),old=S.bd||[],e=badgeList().filter(b=>b[2]).map(b=>b[0]),nw=e.filter(x=>!old.includes(x));
 if(nw.length){S.bd=e;save();toast('Badge earned: '+nw[0]);confetti();return}
 if(r){const n=streak(r);if([3,7,14,30,60,100].includes(n)){toast(n+'-day streak: '+r.title);confetti()}}}
function countUp(m){if(calm())return;m.querySelectorAll('.big').forEach(e=>{const mt=e.textContent.match(/^(\d+)(.*)$/);if(!mt)return;const n=+mt[1],sf=mt[2],t0=performance.now();(function f(now){const k=Math.min(1,(now-t0)/1100);e.textContent=Math.round(n*(1-Math.pow(1-k,4)))+sf;if(k<1)requestAnimationFrame(f)})(t0)})}
function settings(){const np='Notification' in window?Notification.permission:'unsupported',ok=sync.startsWith('Synced');
 return `<h1>Settings</h1><p class="sub">Your account, reminders and backup.</p><div class="grid g2" style="margin-top:0">
<div class="card"><h2>Account and sync</h2><p><span class="tag ${ok?'ok':''}">${esc(sync)}</span></p><p class="mu">${cloud?'You are signed in. Your data is stored privately under your account and follows you across devices.':'You are using LEVEL UP on this device only. Sign in with your email to keep your data safe and use it on other devices.'}</p><p class="mu">Display name: <b style="color:var(--tx)">${esc(S.name||'not set')}</b></p><button data-a="name">Change name</button> <button data-a="theme">Light/Dark</button> ${cloud?'<button data-a="out">Sign out</button>':'<button class="pri" data-a="signin">Sign in to sync</button>'}</div>
<div class="card"><h2>Reminders</h2><p class="mu">Browser notifications: <b style="color:var(--tx)">${np}</b>. Reminders fire only while this page is open, using the reminder time set on each rule.</p><button data-a="notify">Enable notifications</button></div>
<div class="card"><h2>Backup</h2><p class="mu">${S.rules.length} rules, ${S.acts.length} activities, ${Object.keys(S.done).length} days of history.</p><div class="act" style="justify-content:flex-start;flex-wrap:wrap"><button class="pri" data-a="export">Download backup</button><button data-a="csv">Export CSV</button><button data-a="pick">Restore backup</button></div><input type="file" id="imp" accept=".json,application/json" hidden></div>
<div class="card"><h2>Reset</h2><p class="mu">Erase every rule, activity and completion record, here and in your account.</p><button class="dng" data-a="reset">Erase all data</button></div></div>`}
function render(){document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('on',a.dataset.v===view));const m=$('#m');m.className=enter?'enter':'';m.innerHTML=V[view]();
 if(pop){m.querySelectorAll('[data-id="'+pop+'"].chk').forEach(b=>b.classList.add('pop'));pop=null}
 if(enter){m.querySelectorAll('.card,h1,.sub,.bar').forEach((c,i)=>c.style.setProperty('--i',i));m.querySelectorAll('.row,.cell').forEach((c,i)=>c.style.setProperty('--j',Math.min(i,24)));m.querySelectorAll('svg rect').forEach((r,i)=>r.style.animationDelay=(400+i*45)+'ms');countUp(m);enter=false}}
function route(en){const h=location.hash.slice(1);view=V[h]?h:'dashboard';enter=en===true;render()}
addEventListener('hashchange',()=>{$('nav').classList.remove('open');$('#m').classList.add('leave');setTimeout(()=>{route(true);scrollTo(0,0)},240)});
const dlg=$('#dlg');
function open(h){dlg.innerHTML=h;dlg.showModal()}
function ruleForm(r){r=r||{title:'',cat:CATS[0],time:'08:00',days:[0,1,2,3,4,5,6],remind:-1};const all=r.days.length===7;
 open(`<form data-f="rule" data-id="${r.id||''}"><h2>${r.id?'Edit rule':'New rule'}</h2><label>Rule</label><input name="title" maxlength="60" value="${esc(r.title)}" placeholder="e.g. Drink 2 litres of water">
<label>Category</label><select name="cat">${CATS.map(c=>`<option ${c===r.cat?'selected':''}>${c}</option>`).join('')}</select>
<label>Complete by</label><input type="time" name="time" value="${r.time}"><label>Schedule</label><select name="sch"><option value="d" ${all?'selected':''}>Daily</option><option value="w" ${all?'':'selected'}>Weekly (choose days)</option></select>
<div class="days" style="margin-top:8px;${all?'display:none':''}" id="dy">${DN.map((n,i)=>`<label><input type="checkbox" name="day" value="${i}" ${r.days.includes(i)?'checked':''}><span>${n}</span></label>`).join('')}</div>
<label>Reminder</label><select name="remind">${[[-1,'None'],[0,'At the time'],[10,'10 minutes before'],[30,'30 minutes before'],[60,'1 hour before']].map(o=>`<option value="${o[0]}" ${o[0]===r.remind?'selected':''}>${o[1]}</option>`).join('')}</select>
<div class="err"></div><div class="act"><button type="button" data-a="close">Cancel</button><button class="pri">Save rule</button></div></form>`);
 dlg.querySelector('[name=sch]').onchange=e=>dlg.querySelector('#dy').style.display=e.target.value==='w'?'flex':'none'}
function actForm(a){a=a||{title:'',start:'07:00',end:'08:00',type:'both'};
 open(`<form data-f="act" data-id="${a.id||''}"><h2>${a.id?'Edit activity':'New activity'}</h2><label>Activity</label><input name="title" maxlength="60" value="${esc(a.title)}" placeholder="e.g. Morning walk">
<label>Start</label><input type="time" name="start" value="${a.start}"><label>End</label><input type="time" name="end" value="${a.end}">
<label>Applies to</label><select name="type">${[['both','Every day'],['weekday','Weekdays'],['weekend','Weekends']].map(o=>`<option value="${o[0]}" ${o[0]===a.type?'selected':''}>${o[1]}</option>`).join('')}</select>
<div class="err"></div><div class="act"><button type="button" data-a="close">Cancel</button><button class="pri">Save activity</button></div></form>`)}
dlg.addEventListener('submit',e=>{e.preventDefault();const f=e.target,fd=new FormData(f),id=f.dataset.id,err=m=>f.querySelector('.err').textContent=m,title=fd.get('title').trim();
 if(!title)return err('Enter a name.');
 if(f.dataset.f==='rule'){if(!fd.get('time'))return err('Choose a time.');const days=fd.get('sch')==='d'?[0,1,2,3,4,5,6]:fd.getAll('day').map(Number);if(!days.length)return err('Pick at least one day.');
  const o={id:id||uid(),title,cat:fd.get('cat'),time:fd.get('time'),days,remind:+fd.get('remind')};id?S.rules=S.rules.map(r=>r.id===id?o:r):S.rules.push(o)}
 else{const s=fd.get('start'),en=fd.get('end');if(!s||!en)return err('Set start and end times.');if(en<=s)return err('End time must be after start time.');
  const o={id:id||uid(),title,start:s,end:en,type:fd.get('type')};id?S.acts=S.acts.map(a=>a.id===id?o:a):S.acts.push(o)}
 save();dlg.close();render();toast('Saved')});
const A={pick:()=>$('#imp').click(),more:()=>$('nav').classList.toggle('open'),
 tpl:id=>{(TPL[id]||[]).forEach(([title,cat,time])=>S.rules.push({id:uid(),title,cat,time,days:[0,1,2,3,4,5,6],remind:-1}));save();render();toast('Rules added')},
 theme:()=>{const n=document.documentElement.dataset.theme==='light'?'dark':'light';document.documentElement.dataset.theme=n;try{localStorage.setItem('lu_theme',n)}catch(e){}},
 ctog:id=>flip(S.done,cal.sel,id),signin:()=>{localStorage.removeItem('levelup_guest');location.reload()},
 undo:()=>{if(!undo)return;S.rules.push(undo.r);Object.keys(undo.h).forEach(k=>(S.done[k]=S.done[k]||[]).push(undo.r.id));undo=null;save();render();toast('Rule restored')},
 csv:()=>{const R=['date,rule,done'];lastN(90).forEach(d=>due(d).forEach(r=>R.push([K(d),'"'+r.title.replace(/"/g,'""')+'"',isDone(d,r.id)?1:0].join(','))));const u=URL.createObjectURL(new Blob([R.join('\n')],{type:'text/csv'})),l=document.createElement('a');l.href=u;l.download='level-up-'+K(new Date())+'.csv';l.click();URL.revokeObjectURL(u)},
 w:id=>{const k=K(new Date()),o=g('water');o[k]=Math.max(0,Math.min(30,(o[k]||0)+ +id));save();render();chk()},
 delF:id=>{const k=K(new Date());g('food')[k]=(g('food')[k]||[]).filter(x=>x.id!==id);save();render()},
 delE:id=>{Object.keys(g('ex')).forEach(k=>g('ex')[k]=g('ex')[k].filter(x=>x.id!==id));save();render()},
 rng:id=>{analytics.r=+id;render()},day:id=>{cal.sel=id;render()},mo:id=>{cal.m=new Date(cal.m.getFullYear(),cal.m.getMonth()+ +id,1);render()},
 export:()=>{const u=URL.createObjectURL(new Blob([JSON.stringify(S,null,2)],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download='level-up-backup-'+K(new Date())+'.json';l.click();URL.revokeObjectURL(u);toast('Backup saved')},
 out:async()=>{try{if(cloud)await cloud.set({json:JSON.stringify(S),at:S.at||0})}catch(e){}try{await window.sb.auth.signOut()}catch(e){}localStorage.removeItem('levelup');localStorage.removeItem('levelup_uid');localStorage.removeItem('levelup_guest');location.reload()},
 reset:()=>{if(confirm('Erase all rules, activities and history? This cannot be undone.')){S=blank();save();render();toast('All data erased')}},
 tog:id=>flip(S.done,K(new Date()),id),atog:id=>flip(S.adone,K(new Date()),id),close:()=>dlg.close(),filt:id=>{filt=id;render()},
 addRule:()=>ruleForm(),editRule:id=>ruleForm(S.rules.find(r=>r.id===id)),addAct:()=>actForm(),editAct:id=>actForm(S.acts.find(a=>a.id===id)),
 delRule:id=>{const r=S.rules.find(x=>x.id===id),h={};Object.keys(S.done).forEach(k=>{if(S.done[k].includes(id))h[k]=1});S.rules=S.rules.filter(x=>x.id!==id);Object.keys(S.done).forEach(k=>S.done[k]=S.done[k].filter(x=>x!==id));undo={r,h};save();render();toast('Rule deleted. Tap to undo.',1)},
 delAct:id=>{if(confirm('Delete this activity?')){S.acts=S.acts.filter(a=>a.id!==id);save();render()}},
 hist:id=>{const r=S.rules.find(x=>x.id===id);let ok=0,tot=0;const dots=[...Array(28)].map((_,i)=>{const d=addD(new Date(),i-27),dd=r.days.includes(d.getDay()),y=isDone(d,id);if(dd){tot++;if(y)ok++}return `<i class="${dd?(y?'y':(i===27?'':'n')):''}" title="${K(d)}" style="${dd?'':'opacity:.25'}"></i>`}).join('');
  open(`<h2>${esc(r.title)}</h2><p class="mu">Last 28 days: ${ok} of ${tot} completed. Green is done, red is missed, faded means not scheduled.</p><div class="dots">${dots}</div><div class="act"><button data-a="close">Close</button></div>`)},
 name:()=>{const n=prompt('What should we call you?',S.name);if(n!==null){S.name=n.trim().slice(0,30);save();render()}},
 notify:()=>{if(!('Notification' in window))return toast('Notifications are not supported here.');Notification.requestPermission().then(p=>toast(p==='granted'?'Reminders on while this tab is open':'Notifications blocked'))}};
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&A[t.dataset.a])A[t.dataset.a](t.dataset.id)});
document.addEventListener('change',e=>{if(e.target.id!=='imp'||!e.target.files[0])return;const f=e.target.files[0];e.target.value='';
 if(f.size>2e6)return toast('That file is too large to be a backup.');
 f.text().then(t=>{const x=JSON.parse(t);if(!Array.isArray(x.rules)||!Array.isArray(x.acts)||typeof x.done!=='object'||typeof x.adone!=='object'||x.rules.some(r=>!r.id||!r.title||!Array.isArray(r.days)||!r.time)||x.acts.some(a=>!a.id||!a.title||!a.start||!a.end))throw 0;
 if(!confirm('Replace your current data with this backup?'))return;S=Object.assign(blank(),x);save();render();toast('Backup restored')}).catch(()=>toast('That file is not a valid LEVEL UP backup.'))});
document.addEventListener('submit',e=>{const f=e.target;if(!f.classList.contains('inl'))return;e.preventDefault();const fd=new FormData(f),err=m=>f.querySelector('.err').textContent=m,k=K(new Date()),t=f.dataset.f,push1=(o,key,v)=>(g(o)[key]=g(o)[key]||[]).push(v);
 if(t==='food'){const x=fd.get('text').trim();if(!x)return err('Describe what you ate.');if(!fd.get('time'))return err('Add the meal time.');push1('food',k,{id:uid(),meal:fd.get('meal'),text:x,time:fd.get('time'),hun:+fd.get('hun'),ful:+fd.get('ful')})}
 else if(t==='ex'){const m=+fd.get('min'),dt=fd.get('date');if(!(m>=1&&m<=600))return err('Duration must be 1 to 600 minutes.');if(!dt||dt>k)return err('Choose a date up to today.');push1('ex',dt,{id:uid(),type:fd.get('type'),min:m})}
 else if(t==='sleep'){const b=fd.get('bed'),w=fd.get('wake'),dt=fd.get('date');if(!b||!w||!dt)return err('Fill in all three fields.');if(dt>k)return err('Choose a date up to today.');if(b===w)return err('Bedtime and wake-up time must differ.');g('sleep')[dt]={bed:b,wake:w,h:Math.round(((mins(w)-mins(b)+1440)%1440)/6)/10}}
 else{g('rev')[k]={a:fd.get('a').trim(),b:fd.get('b').trim(),c:fd.get('c').trim(),d:fd.get('d').trim(),m:+fd.get('m')||3}}
 save();render();toast('Saved');chk()});
document.addEventListener('keydown',e=>{if(e.metaKey||e.ctrlKey||e.altKey||dlg.open||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))return;if(e.key==='n')ruleForm();const v=Object.keys(V)[+e.key-1];if(v)location.hash=v});
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0)navigator.serviceWorker.register('sw.js').catch(()=>{});
const sent={};
setInterval(()=>{const d=new Date(),n=nowMin();due(d).forEach(r=>{if(r.remind<0||isDone(d,r.id))return;const k=K(d)+r.id;if(mins(r.time)-r.remind===n&&!sent[k]){sent[k]=1;toast('Reminder: '+r.title);try{if(Notification.permission==='granted')new Notification('LEVEL UP',{body:r.title})}catch(e){}}});if(!dlg.open&&(view==='dashboard'||view==='routine'))render()},30000);
route(true);
const authUI=sb=>new Promise(res=>{const o=document.createElement('div');o.className='auth';o.style.cssText='position:fixed;inset:0;background:var(--bg);z-index:20;display:grid;place-items:center;padding:20px';
 o.innerHTML=`<form class="card" style="width:min(400px,100%)"><div class="logo" style="padding:0 0 8px">LEVEL<b>UP</b></div><p class="sub" style="margin-bottom:6px">Enter your email and we will send you a sign-in link. No password needed.</p><label>Email</label><input type="email" name="e" required autocomplete="email" inputmode="email" placeholder="you@example.com"><div class="err" role="alert"></div><div class="act" style="flex-direction:column;align-items:stretch"><button class="pri">Email me a link</button><button type="button" data-m="guest">Continue without an account</button></div></form>`;
 document.body.append(o);const f=o.firstChild,er=f.querySelector('.err'),b=f.querySelector('.pri');f.e.focus();
 f.querySelector('[data-m=guest]').onclick=()=>{try{localStorage.setItem('levelup_guest','1')}catch(e){}o.remove();res(null)};
 f.onsubmit=async e=>{e.preventDefault();e.stopPropagation();const em=f.e.value.trim();b.disabled=true;er.textContent='';
  const {error}=await sb.auth.signInWithOtp({email:em,options:{emailRedirectTo:location.origin+location.pathname}});b.disabled=false;
  if(error)return er.textContent=error.message;
  f.innerHTML='<div class="logo" style="padding:0 0 8px">Check your email</div><p class="sub">We sent a link to <b>'+esc(em)+'</b>. Open it on this device and you are in.</p>';
  sb.auth.onAuthStateChange((ev,s)=>{if(s){o.remove();res(s)}})}});
(async()=>{if(!SB.url||!SB.key||!window.supabase){sync='Local only. Add Supabase keys to enable sync.';return}
 try{const sb=window.sb=supabase.createClient(SB.url,SB.key);let {data:{session}}=await sb.auth.getSession();if(!session&&!localStorage.getItem('levelup_guest'))session=await authUI(sb);if(!session){sync='Local only. Sign in from Settings to sync.';if(view==='settings')render();return}
 const uid=session.user.id,prev=localStorage.getItem('levelup_uid');
 if(prev&&prev!==uid)S=blank();localStorage.setItem('levelup_uid',uid);
 const {data:row,error}=await sb.from('user_state').select('data').eq('user_id',uid).maybeSingle();if(error)throw error;
 cloud={set:o=>sb.from('user_state').upsert({user_id:uid,data:JSON.parse(o.json),updated_at:new Date().toISOString()}).then(r=>{if(r.error)throw r.error})};
 if(row&&(row.data.at||0)>(S.at||0)){S=Object.assign(blank(),row.data);save(true);sync='Synced to your account'}else push();
 render()}catch(e){sync='Cloud unavailable: '+(e.message||'error')+'. Using this device only.';if(view==='settings')render()}})();
