// Publishable key only. Never put a secret/service_role key here.
const sb=supabase.createClient('https://npqnpeysdgyayoswyezy.supabase.co','sb_publishable_CySXbjIc_F8xjo_g0gG61g_IRNd2ZV6');
const EMAILS=['newannsimitha3@gmail.com','burhnah0@gmail.com'];
const NAMES={'f67627e6-2158-4ebd-a6b4-1934b58c9db4':'Newan','614dad51-b28f-4f43-a6f1-fa67692a0880':'Shanira'};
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
  app.innerHTML=`<form class="login"><div class="logo">LEVEL UP</div><input type="password" name="p" placeholder="Password" aria-label="Password" autocomplete="current-password" required><button class="pri">Log in</button><p class="mu" role="alert"></p></form>`;
  const f=app.firstChild;
  f.onsubmit=async e=>{
    e.preventDefault();f.querySelector('button').disabled=true;
    let error;
    for(const email of EMAILS){
      const r=await sb.auth.signInWithPassword({email,password:f.p.value});
      error=r.error;
      if(!error){user=r.data.user;return load()}
      if(!/invalid login/i.test(error.message))break;
    }
    f.querySelector('p').textContent=/invalid login/i.test(error.message)?'Wrong password.':error.message;
    f.querySelector('button').disabled=false;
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

function rows(type,k,check){
  const items=[...list(type,k)].sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'));
  return items.map(x=>{
    const on=type==='rules'?(S.done[k]||[]).includes(x.id):x.done;
    return `<div class="row ${check&&on?'done':''}">${check?`<input type="checkbox" data-a="tick" data-type="${type}" data-id="${x.id}" data-k="${k}" ${on?'checked':''} aria-label="Done: ${esc(x.title)}">`:''}<div><b>${esc(x.title)}</b><small>${x.time||'Any time'}${x.time&&x.remind>=0?' 🔔':''}</small></div><button data-a="edit" data-type="${type}" data-id="${x.id}">Edit</button><button data-a="del" data-type="${type}" data-id="${x.id}" aria-label="Delete ${esc(x.title)}">✕</button></div>`;
  }).join('')||'<p class="mu">Nothing here yet. Add one below.</p>';
}

function form(type){
  const x=(edit&&edit.type===type&&list(type,sel).find(i=>i.id===edit.id))||{title:'',time:'',remind:0};
  return `<form class="form" data-type="${type}"><input class="wide" name="title" value="${esc(x.title)}" maxlength="80" placeholder="${type==='rules'?'New rule':'What will you do?'}" aria-label="Title" required><input type="time" name="time" value="${x.time}" aria-label="Time"><select name="remind" aria-label="Reminder">${[[-1,'No reminder'],[0,'Remind on time'],[10,'10 min before'],[30,'30 min before']].map(([v,t])=>`<option value="${v}" ${v===x.remind?'selected':''}>${t}</option>`).join('')}</select><button class="pri wide">${x.id?'Save changes':'Add'}</button></form>`;
}

function render(){
  shown=key();
  if(view==='today')sel=shown;
  let body='';
  if(view==='today'){
    body=`<h1>Hi ${esc(NAMES[user.id]||'there')}</h1><p class="mu">${nice(sel)}</p><div class="two"><section class="card"><h2>Today’s routine</h2>${rows('plan',sel,true)}${form('plan')}</section><section class="card"><h2>My rules</h2>${rows('rules',sel,true)}</section></div>`;
  }else if(view==='month'){
    const y=month.getFullYear(),m=month.getMonth();
    let cells=['S','M','T','W','T','F','S'].map(d=>`<span class="mu">${d}</span>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay());
    for(let i=1;i<=new Date(y,m+1,0).getDate();i++){
      const k=key(new Date(y,m,i));
      cells+=`<button data-a="day" data-id="${k}" aria-label="${nice(k)}" class="${k===sel?'sel':''} ${k===shown?'today':''} ${list('plan',k).length?'has':''}">${i}</button>`;
    }
    body=`<h1>Month plan</h1><div class="bar"><button data-a="day" data-id="${shown}">Today</button><button data-a="day" data-id="${tomorrow()}">Tomorrow</button></div><div class="two"><section class="card"><div class="head"><button data-a="month" data-id="-1" aria-label="Previous month">‹</button><b>${month.toLocaleDateString(undefined,{month:'long',year:'numeric'})}</b><button data-a="month" data-id="1" aria-label="Next month">›</button></div><div class="cal">${cells}</div></section><section class="card"><h2>${nice(sel)}</h2>${rows('plan',sel,sel<=shown)}${form('plan')}<form class="form" data-type="copy"><input type="date" name="to" aria-label="Copy to date" required><button>Copy day to date</button></form></section></div>`;
  }else if(view==='rules'){
    body=`<h1>My rules</h1><p class="mu">Rules repeat every day. Tick them on the Today tab.</p><section class="card">${rows('rules',sel)}${form('rules')}</section>`;
  }else{
    const p='Notification' in window?Notification.permission:'unsupported';
    body=`<h1>Settings</h1><section class="card"><h2>Reminders</h2><p class="mu">Status: ${p}. Keep the app open (it can be in the background) to get reminders. On iPhone or iPad, first use Share, then Add to Home Screen.</p><div class="bar"><button class="pri" data-a="notify">Turn on and test</button></div></section><button data-a="out">Log out</button>`;
  }
  app.innerHTML=`<nav><div class="logo">LEVEL UP</div>${['today','month','rules','settings'].map(v=>`<button data-a="view" data-id="${v}" class="${v===view?'on':''}">${v[0].toUpperCase()+v.slice(1)}</button>`).join('')}</nav><main>${body}</main>`;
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
  const t=e.target.closest('[data-a]');if(!t)return;
  const {a,id,type,k}=t.dataset;
  if(a==='view'){view=id;edit=null;if(id==='month')month=date(sel);render()}
  else if(a==='day'){sel=id;month=date(id);edit=null;render()}
  else if(a==='month'){month=new Date(month.getFullYear(),month.getMonth()+Number(id),1);render()}
  else if(a==='edit'){edit={type,id};render();$(`form[data-type="${type}"] [name=title]`).focus()}
  else if(a==='del'){
    if(!t.dataset.sure){t.dataset.sure=1;t.textContent='Delete?';return}
    if(type==='rules')S.rules=S.rules.filter(x=>x.id!==id);else S.days[sel]=list(type,sel).filter(x=>x.id!==id);
    edit=null;save();
  }else if(a==='tick'){
    if(type==='rules'){const d=S.done[k]||[];S.done[k]=t.checked?[...d,id]:d.filter(x=>x!==id)}
    else list(type,k).find(x=>x.id===id).done=t.checked;
    save();
  }else if(a==='notify'){
    if(!('Notification' in window))return toast('Not supported in this browser. On iPhone, add to Home Screen first.');
    if(await Notification.requestPermission()!=='granted')return toast('Blocked. Allow notifications in your browser settings.');
    render();notify('LEVEL UP','Reminders are working.','test');
  }else if(a==='out'){await queue;await sb.auth.signOut();location.reload()}
});

app.addEventListener('submit',e=>{
  const f=e.target,type=f.dataset.type;if(!type)return;
  e.preventDefault();
  if(type==='copy'){
    const to=f.to.value,from=list('plan',sel);
    if(!from.length||to===sel)return toast('Pick another date, and add something to this day first.');
    S.days[to]=[...list('plan',to),...from.map(x=>({...x,id:crypto.randomUUID(),done:false}))];
    save();return toast('Copied to '+nice(to));
  }
  const title=f.title.value.trim();if(!title)return;
  const items=list(type,sel),old=edit&&edit.type===type&&items.find(x=>x.id===edit.id);
  const v={title,time:f.time.value,remind:Number(f.remind.value)};
  if(old)Object.assign(old,v);
  else{const item={id:crypto.randomUUID(),...v};if(type==='rules')S.rules.push(item);else S.days[sel]=[...items,item]}
  edit=null;save();
});

const typing=()=>/^(INPUT|SELECT)$/.test(document.activeElement.tagName);
setInterval(()=>{if(!user)return;remind();if(shown!==key()&&!typing())render()},15000);
document.addEventListener('visibilitychange',()=>{if(user&&!document.hidden){remind();if(!dirty&&!pending&&!typing())load()}});
addEventListener('online',()=>{if(user&&dirty)save()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');
sb.auth.getSession().then(({data})=>{if(data.session){user=data.session.user;load()}else login()});
