// Publishable key only. Never put a secret/service_role key here.
const sb=supabase.createClient('https://npqnpeysdgyayoswyezy.supabase.co','sb_publishable_CySXbjIc_F8xjo_g0gG61g_IRNd2ZV6');
// Each account is tied to its email AND Supabase user ID
const ACCOUNTS=[
  {name:'Newan',email:'newannsimitha3@gamil.com',uid:'f67627e6-2158-4ebd-a6b4-1934b58c9db4'},
  {name:'Shanira',email:'burhnah0@gmail.com',uid:'614dad51-b28f-4f43-a6f1-fa67692a0880'}
];
const account=u=>ACCOUNTS.find(a=>a.uid===u.id&&a.email===u.email);
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const key=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const date=k=>new Date(k+'T00:00');
const tomorrow=()=>{const d=new Date();d.setDate(d.getDate()+1);return key(d)};
const nice=k=>date(k).toLocaleDateString(undefined,{weekday:'long',day:'numeric',month:'long'});
const blank=()=>({days:{},rules:[],done:{}});
let user,S=blank(),view='today',sel=key(),month=date(sel),edit=null,dirty=false,pending=0,queue=Promise.resolve(),shown=key();

function toast(t){$('#toast').textContent=t;clearTimeout(toast.t);toast.t=setTimeout(()=>$('#toast').textContent='',4000)}

function login(){
  app.innerHTML=`<form class="login card"><div class="logo">LEVEL UP</div><p class="mu">Enter your password</p><input type="password" name="p" placeholder="Password" aria-label="Password" autocomplete="current-password" required><button class="pri">Log in</button><p class="err" role="alert"></p></form>`;
  const f=app.firstChild,b=f.querySelector('button'),er=f.querySelector('.err');
  f.onsubmit=async e=>{
    e.preventDefault();b.disabled=true;b.textContent='Checking…';er.textContent='';
    let msg='Wrong password.';
    for(const a of ACCOUNTS){
      const {data,error}=await sb.auth.signInWithPassword({email:a.email,password:f.p.value});
      if(error){if(!/invalid login/i.test(error.message))msg=error.message;continue}
      if(account(data.user)){user=data.user;return load()}
      msg='This account does not match its user ID.';await sb.auth.signOut();
    }
    er.textContent=msg;b.disabled=false;b.textContent='Log in';
    f.classList.remove('shake');void f.offsetWidth;f.classList.add('shake');
  };
}

async function load(){
  const {data,error}=await sb.from('user_state').select('data').eq('user_id',user.id).maybeSingle();
  if(error){
    // Never render an editable empty app after a failed read: saving would overwrite real data.
    app.innerHTML=`<div class="center"><p>Could not load your data: ${esc(error.message)}</p><button class="pri" onclick="location.reload()">Try again</button></div>`;
    return;
  }
  S=Object.assign(blank(),data&&data.data);render();remind();
}

function save(){
  dirty=true;pending++;render();
  const snap=JSON.parse(JSON.stringify(S));
  queue=queue.then(async()=>{
    const {error}=await sb.from('user_state').upsert({user_id:user.id,data:snap,updated_at:new Date().toISOString()});
    pending--;dirty=!!error;
    if(error)toast('Not saved: '+error.message);
  });
}

const list=(type,k)=>type==='rules'?S.rules:(S.days[k]||[]);

const ICON={today:'M5 12l4 4L19 6',month:'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5',rules:'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01',settings:'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4'};
const TABS={today:['Routine','Rules'],month:['Calendar','Day plan'],rules:['All','Reminders'],settings:['Reminders','Account']};
const cap=v=>v[0].toUpperCase()+v.slice(1);
let tab=0;
const isOn=(type,x,k)=>type==='rules'?(S.done[k]||[]).includes(x.id):x.done;

function rows(type,k,check,only){
  const items=list(type,k).filter(x=>!only||(x.time&&x.remind>=0)).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
  return items.map((x,i)=>{
    const on=check&&isOn(type,x,k);
    return `<article class="item ${on?'done':''}" style="--n:${Math.min(i,8)}">${check?`<input type="checkbox" data-a="tick" data-type="${type}" data-id="${x.id}" data-k="${k}" ${on?'checked':''} aria-label="Done: ${esc(x.title)}">`:''}<div><b>${esc(x.title)}</b><small>${x.time||'Any time'}${x.time&&x.remind>=0?' · reminder on':''}</small></div><button class="ghost" data-a="edit" data-type="${type}" data-id="${x.id}" aria-label="Options for ${esc(x.title)}">⋯</button></article>`;
  }).join('')||'<div class="card empty">Nothing here yet.<br>Tap + to add one.</div>';
}

function progress(type,k){
  const l=list(type,k),n=l.filter(x=>isOn(type,x,k)).length,p=l.length?Math.round(n/l.length*100):0;
  return `<div class="card"><div class="head"><span>${n} of ${l.length} done</span><b>${p}%</b></div><div class="meter"><i style="width:${p}%"></i></div></div>`;
}

function calendar(){
  const y=month.getFullYear(),m=month.getMonth();
  let c=['S','M','T','W','T','F','S'].map(d=>`<span class="mu">${d}</span>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay());
  for(let i=1;i<=new Date(y,m+1,0).getDate();i++){
    const k=key(new Date(y,m,i));
    c+=`<button data-a="day" data-id="${k}" aria-label="${nice(k)}" class="${k===sel?'sel':''} ${k===shown?'today':''} ${list('plan',k).length?'has':''}">${i}</button>`;
  }
  return `<div class="card"><div class="head"><button data-a="month" data-id="-1" aria-label="Previous month">‹</button><b>${month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button data-a="month" data-id="1" aria-label="Next month">›</button></div><div class="cal">${c}</div></div><div class="bar"><button data-a="day" data-id="${shown}">Today</button><button data-a="day" data-id="${tomorrow()}">Tomorrow</button></div>`;
}

function shell(){
  app.innerHTML=`<nav aria-label="Main"><div class="logo">LEVEL UP</div>${Object.keys(ICON).map(v=>`<button data-a="view" data-id="${v}"><svg viewBox="0 0 24 24"><path d="${ICON[v]}"/></svg>${cap(v)}</button>`).join('')}</nav><main><header><h1></h1><p class="mu"></p></header><div class="seg"><button data-a="tab" data-id="0"></button><button data-a="tab" data-id="1"></button></div><div id="view"></div></main><button class="fab" data-a="add" aria-label="Add">+</button><dialog id="sheet"></dialog>`;
}

function render(anim){
  if(!$('#view')){shell();anim=true}
  shown=key();
  if(view==='today')sel=shown;
  app.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.id===view));
  $('h1').textContent=view==='today'?'Hi '+account(user).name:view==='month'?'Month plan':view==='rules'?'My rules':'Settings';
  $('header p').textContent=view==='today'?nice(sel):view==='month'?'Plan each date on its own':view==='rules'?'These repeat every day':'Reminders and account';
  const seg=$('.seg');seg.style.setProperty('--t',tab);seg.className='seg '+view;
  [...seg.children].forEach((b,i)=>{b.textContent=TABS[view][i];b.classList.toggle('on',i===tab)});
  let h;
  if(view==='today'){const type=tab?'rules':'plan';h=progress(type,sel)+rows(type,sel,true)}
  else if(view==='month')h=`<div class="two"><section class="${tab?'off':''}">${calendar()}</section><section class="${tab?'':'off'}"><h2>${nice(sel)}</h2>${rows('plan',sel,sel<=shown)}<form class="card copy" data-type="copy"><label for="to">Copy this day to</label><input id="to" type="date" name="to" required><button>Copy</button></form></section></div>`;
  else if(view==='rules')h=rows('rules',sel,false,tab===1);
  else if(tab===0)h=`<div class="card"><h2>Notifications</h2><p class="mu">Status: ${'Notification' in window?Notification.permission:'unsupported'}. Keep the app open or in the background. On iPhone or iPad, first add it to your Home Screen.</p><button class="pri" data-a="notify">Turn on and test</button></div>`;
  else h=`<div class="card"><h2>${account(user).name}</h2><p class="mu">${esc(user.email)}</p><button class="danger" data-a="out">Log out</button></div>`;
  const v=$('#view');v.innerHTML=h;
  $('.fab').hidden=view==='settings';
  v.classList.remove('enter');
  if(anim){void v.offsetWidth;v.classList.add('enter')}
}

function sheet(type,id){
  edit=id?{type,id}:null;
  const x=(id&&list(type,sel).find(i=>i.id===id))||{title:'',time:'',remind:0};
  const d=$('#sheet');
  d.innerHTML=`<form class="form" data-type="${type}"><h2>${id?'Edit':'Add'} ${type==='rules'?'rule':'routine'}</h2><input name="title" value="${esc(x.title)}" maxlength="80" placeholder="Name" aria-label="Name" required><input type="time" name="time" value="${x.time}" aria-label="Time"><select name="remind" aria-label="Reminder">${[[-1,'No reminder'],[0,'Remind on time'],[10,'10 min before'],[30,'30 min before']].map(([v,t])=>`<option value="${v}" ${v===x.remind?'selected':''}>${t}</option>`).join('')}</select><button class="pri">Save</button>${id?`<button type="button" class="danger" data-a="del" data-type="${type}" data-id="${id}">Delete</button>`:''}<button type="button" data-a="close">Cancel</button></form>`;
  d.showModal();
}

async function notify(title,body,tag){
  toast(title+': '+body);
  if(!('Notification' in window)||Notification.permission!=='granted')return;
  try{const r=await navigator.serviceWorker.ready;await r.showNotification(title,{body,tag,icon:'icon.svg'})}
  catch(e){toast('Notification failed: '+e.message)}
}

const sent=new Set();
function remind(){
  if(!user)return;
  const now=new Date(),k=key(now),n=now.getHours()*60+now.getMinutes();
  for(const x of [...list('plan',k),...S.rules]){
    if(!x.time||x.remind<0||x.done||(S.done[k]||[]).includes(x.id))continue;
    const [h,m]=x.time.split(':').map(Number),late=n-(h*60+m-x.remind),tag=k+x.id+x.time+x.remind;
    // 10 minute window catches reminders delayed by a sleeping or throttled tab
    if(late>=0&&late<10&&!sent.has(tag)){sent.add(tag);notify(x.title,'Scheduled for '+x.time,tag)}
  }
}

app.addEventListener('click',async e=>{
  if(e.target.id==='sheet')return e.target.close();
  const t=e.target.closest('[data-a]');if(!t)return;
  const {a,id,type,k}=t.dataset;
  if(a==='view'){view=id;tab=0;if(id==='month')month=date(sel);render(true);scrollTo(0,0)}
  else if(a==='tab'){tab=Number(id);render(true)}
  else if(a==='day'){sel=id;month=date(id);tab=1;render(true)}
  else if(a==='month'){month=new Date(month.getFullYear(),month.getMonth()+Number(id),1);render(true)}
  else if(a==='add')sheet(view==='rules'||(view==='today'&&tab===1)?'rules':'plan');
  else if(a==='edit')sheet(type,id);
  else if(a==='close')$('#sheet').close();
  else if(a==='del'){
    if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Tap again to delete';return}
    if(type==='rules')S.rules=S.rules.filter(x=>x.id!==id);else S.days[sel]=list(type,sel).filter(x=>x.id!==id);
    $('#sheet').close();save();
  }else if(a==='tick'){
    if(type==='rules'){const d=S.done[k]||[];S.done[k]=t.checked?[...d,id]:d.filter(x=>x!==id)}
    else list(type,k).find(x=>x.id===id).done=t.checked;
    save();
  }else if(a==='notify'){
    if(!('Notification' in window))return toast('Not supported here. On iPhone, add to Home Screen first.');
    if(await Notification.requestPermission()!=='granted')return toast('Blocked. Allow notifications in browser settings.');
    render();notify('LEVEL UP','Reminders are working.','test');
  }else if(a==='out'){await queue;await sb.auth.signOut();location.reload()}
});

app.addEventListener('submit',e=>{
  const f=e.target,type=f.dataset.type;if(!type)return;
  e.preventDefault();
  if(type==='copy'){
    const to=f.to.value,from=list('plan',sel);
    if(!from.length||to===sel)return toast('Pick another date and add something to this day first.');
    S.days[to]=[...list('plan',to),...from.map(x=>({...x,id:crypto.randomUUID(),done:false}))];
    save();return toast('Copied to '+nice(to));
  }
  const title=f.title.value.trim();if(!title)return;
  const items=list(type,sel),old=edit&&items.find(x=>x.id===edit.id);
  const v={title,time:f.time.value,remind:Number(f.remind.value)};
  if(old)Object.assign(old,v);
  else{const item={id:crypto.randomUUID(),...v};if(type==='rules')S.rules.push(item);else S.days[sel]=[...items,item]}
  $('#sheet').close();edit=null;save();toast('Saved');
});

const typing=()=>/^(INPUT|SELECT)$/.test(document.activeElement.tagName);
setInterval(()=>{if(!user)return;remind();if(shown!==key()&&!typing())render()},15000);
document.addEventListener('visibilitychange',()=>{if(user&&!document.hidden){remind();if(!dirty&&!pending&&!typing())load()}});
addEventListener('online',()=>{if(user&&dirty)save()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
sb.auth.getSession().then(({data})=>{if(data.session&&account(data.session.user)){user=data.session.user;load()}else login()});
