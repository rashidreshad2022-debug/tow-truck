const ME='d1';let tab='jobs',sg='';
window.onReset=()=>{tab='jobs';sg='';render(true)};
const me=()=>drv(ME),now=()=>S.jobs.find(j=>j.drv===ME&&['way','consent','work'].includes(j.st));
const offers=()=>S.jobs.filter(j=>j.st==='find'&&!S.declined.includes(j.id));
const net=j=>{const s=bill(j).sub;return r2(s-(S.fee.on?s*S.fee.rate/100:0))};
const mins=k=>Math.round(k*1.6);
const sign=(l,b,x)=>`<section class="sign"><div>${l}<b>${b}</b>${x}</div></section>`;
function jobs(){const j=now(),d=me();
  if(j)return current(j);
  if(d.st==='off')return `<div class="pad"><div class="card empty"><h2>You are offline</h2><p>Go online to see requests near you.</p><button class="btn ok" style="margin-top:14px" data-a="online">Go online</button></div></div>`;
  const o=offers();
  return `<div class="map">${map([PIN.truck(d.p),...o.map(j=>PIN.car(PT[j.from],j.s))],frame([d.p,...o.map(j=>PT[j.from])]))}</div><div class="pad"><h2>Requests near you</h2>${o.length?o.map(j=>`<section class="card"><div class="head"><div class="who">${I(j.s)}<div><h3>${sname(j.s)}</h3><span class="mute small">${ago(j.at)}</span></div></div><div style="text-align:right"><h2>${money(net(j))}</h2><span class="mute small">You earn, before tax</span></div></div><hr>${kv('Vehicle',j.veh)}${kv('Pickup',j.from+', '+mins(km(d.p,PT[j.from]))+' min away')}${j.to?kv('Drop-off',j.to+', '+j.km+' km'):''}<div class="acts"><button class="btn go" data-a="accept" data-v="${j.id}">${I('check')}Accept</button><button class="btn" data-a="decline" data-v="${j.id}">Decline</button></div></section>`).join(''):'<div class="card empty">No new requests right now.</div>'}</div>`}
function current(j){const d=me(),a=PT[j.from],b=j.to&&PT[j.to],k=km(d.p,a),n={way:0,consent:1,work:2}[j.st],go=j.st==='work'&&b;
  return `<div class="map">${j.st==='way'?map([...(b?[PIN.shop(b)]:[]),PIN.car(a),PIN.truck(d.p)],{route:[d.p,a],...frame([d.p,a,...(b?[b]:[])])}):map([...(b?[PIN.shop(b)]:[]),PIN.truck(a)],{route:go?[a,b]:null,...frame(b?[a,b]:[a])})}</div><div class="pad">
  ${go?sign('Drop-off',esc(j.to),`<div class="head"><b class="am">${mins(j.km)} min</b><b>${j.km} km</b></div>`):j.st==='way'?sign('Pickup',esc(j.from),`<div class="head"><b class="am">${mins(k)} min</b><b>${k} km</b></div>`):sign('At the vehicle',esc(j.from),'')}
  <div class="steps">${['On the way','Consent','Service','Invoice'].map((t,i)=>`<span class="${i<=n?'on':''}">${t}</span>`).join('')}</div>
  ${j.st==='way'?`<button class="btn go" data-a="arrive">${I('pin')}I have arrived</button>`:''}
  ${j.st==='consent'?`<section class="card"><h2>Customer’s consent</h2><p class="mute small">Show this to the customer before you start. The total is ${money(bill(j).tot)} with tax.</p><label style="margin-top:12px">Customer types their name to sign<input id="sg" value="${esc(sg)}" autocomplete="off"></label><button class="btn ok" id="sgb" style="margin-top:12px" data-a="signed" ${sg.trim()?'':'disabled'}>${I('pen')}Customer agrees</button></section>`:''}
  ${j.st==='work'?`<button class="btn go" data-a="finish">${I('bill')}Finish and send invoice</button>`:''}
  <section class="card"><h3>${esc(j.cust)}</h3>${kv('Service',sname(j.s))}${kv('Vehicle',j.veh)}${kv('Plate',j.plate)}${kv('Price with tax',money(bill(j).tot))}<button class="btn" style="margin-top:8px" data-a="call">${I('phone')}Call the customer</button></section></div>`}
function earn(){const a=S.jobs.filter(j=>j.drv===ME&&['due','paid'].includes(j.st)),p=a.filter(j=>j.st==='paid'),sum=(x,f)=>x.reduce((t,j)=>t+f(j),0);
  return `<div class="pad"><section class="card"><span class="mute">Paid earnings, before tax</span><div class="big">${money(sum(p,net))}</div><hr>${kv('Paid jobs',p.length)}${kv('Waiting for customer payment',money(sum(a,net)-sum(p,net)))}${kv('Platform commission',money(sum(a,j=>bill(j).sub-net(j))))}</section><section class="card"><h2>Completed jobs</h2>${a.map(j=>`<div class="row"><div><b>${sname(j.s)}</b><br><span class="mute">${esc(j.from)}, ${ago(j.at)}</span></div><div style="text-align:right"><b>${money(net(j))}</b><br>${pill(ST[j.st])}</div></div>`).join('')}</section></div>`}
function docs(){const d=me();return `<div class="pad"><div class="note">${I('badge')}<p>Carry both your driver certificate and the operator certificate while working.</p></div><section class="card"><h2>My documents</h2>${DOCS.map((t,i)=>`<div class="row"><div><b>${t}</b><br><span class="mute">Until ${d.docs[i]}</span></div>${pill(['Valid','','ok'])}</div>`).join('')}</section><section class="card"><h2>My truck</h2>${kv('Company',d.co)}${kv('Type',d.type)}${kv('Plate','DEMO 001')}${kv('Certificate number','SAMPLE-D001')}</section></div>`}
Object.assign(ACTS,{tab(v){tab=v;render(true)},
  online(){const d=me();if(now())return toast('Finish the current job first.');d.st=d.st==='off'?'free':'off';save();render()},
  accept(v){const j=job(+v);if(!j||j.st!=='find'){toast('This request is no longer open.');return render()}j.drv=ME;j.manual=true;sg='';setJob(j,'way');render(true)},
  decline(v){S.declined.push(+v);save();render();toast('Request declined.')},
  arrive(){setJob(now(),'consent');render(true)},signed(){const j=now();j.signed=sg.trim();setJob(j,'work');render(true)},
  finish(){setJob(now(),'due');tab='earn';render(true);toast('Invoice sent (demo).')},call(){toast('Demo: no call is made.')}});
document.addEventListener('input',e=>{if(e.target.id==='sg'){sg=e.target.value;$('#sgb').disabled=!sg.trim()}});
start(()=>{const on=me().st!=='off',o=on&&!now()?offers().length:0;return `${DEMO('Demo with sample data.')}<header class="bar">${I('std')}<span class="grow">${me().name}</span><button class="sw" role="switch" aria-checked="${on}" data-a="online">${on?'Online':'Offline'}<i></i></button></header><main class="phone">${{jobs,earn,docs}[tab]()}</main><nav class="nav">${[['jobs','std','Jobs'],['earn','money','Earnings'],['docs','doc','Documents']].map(([k,i,t])=>`<button data-a="tab" data-v="${k}" ${tab===k?'aria-current="page"':''}>${I(i)}${t}${k==='jobs'&&o?`<span class="n">${o}</span>`:''}</button>`).join('')}</nav>`});
