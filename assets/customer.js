const F0={s:'flat',from:'Union Station',to:'Lawrence Auto Repair',name:'Sample customer',phone:'416-555-0199',veh:'Toyota RAV4 2020',col:'White',plate:'DEMO 555',sign:'',stars:5};
let F={...F0},tab='help';
window.onReset=()=>{F={...F0};tab='help';render(true)};
const mine=()=>S.jobs.filter(j=>j.mine);
const cur=()=>mine().find(j=>j.id===S.open);
const WAY=30e3;
const prog=j=>j.manual?.35:Math.min(1,(Date.now()-j.wayAt)/WAY);
const eta=j=>Math.max(1,Math.ceil(12*(1-prog(j))));
function track(j){const a=PT[j.from],d=drv(j.drv),pins=[],pts=[a];let route;
  if(j.to){pins.push(PIN.shop(PT[j.to]));pts.push(PT[j.to])}
  if(d&&j.st==='way'){const t=lerp(d.p,a,prog(j)*.94);route=[t,a];pins.push(PIN.car(a),PIN.truck(t));pts.push(d.p)}else pins.push(PIN.car(a));
  return map(pins,{route,...frame(pts)})}
const who=d=>`<section class="card"><div class="who">${I('person')}<div><h3>${d.name}</h3><span class="mute">${d.co}</span></div><span class="rate">${I('star')}${d.rate}</span></div><hr>${kv('Truck plate','DEMO 00'+d.id[1])}${kv('Driver certificate','SAMPLE-D00'+d.id[1])}<button class="btn" data-a="call">${I('phone')}Call the driver</button></section>`;
const sign=(b,t)=>`<section class="sign" role="status"><div><b>${b}</b>${t}</div></section>`;
function form(){const tow=isTow(F.s),k=tow?km(PT[F.from],PT[F.to]):0,q=quote(F.s,k),p=PT[F.from];
  const chips=(o,k)=>`<div class="chips">${Object.keys(o).map(x=>`<button class="chip" data-a="set" data-v="${k}:${x}" aria-pressed="${F[k]===x}">${x}</button>`).join('')}</div>`;
  const inp=(k,l,x='')=>`<label>${l}<input id="f-${k}" data-f="${k}" value="${esc(F[k])}" ${x}></label>`;
  return `<div class="map">${map([PIN.car(p),...S.drivers.filter(d=>d.st==='free').map(d=>PIN.free(d.p))],frame([p,...S.drivers.filter(d=>d.st==='free').map(d=>d.p)]))}</div><div class="pad">
  <div class="note red">${I('sos')}<p>If anyone is hurt or you are in danger, call 911 first. This app does not replace emergency services.</p></div>
  <section class="card"><h2>What do you need?</h2><div class="opts">${SERVICES.map(([k,n])=>`<button class="opt" data-a="set" data-v="s:${k}" aria-pressed="${F.s===k}">${I(k)}<span>${n}</span></button>`).join('')}</div></section>
  <section class="card"><h2>Where is the vehicle?</h2><p class="mute small" style="margin-bottom:12px">In the final version, your phone’s GPS finds you.</p>${chips(PLACES,'from')}</section>
  ${tow?`<section class="card"><h2>Where should it go?</h2>${chips(DEST,'to')}</section>`:''}
  <section class="card"><h2>You and your vehicle</h2><p class="mute small" style="margin-bottom:12px">Sample details are filled in. Nothing you type leaves this phone.</p><div class="fields"><div class="two">${inp('name','Name')}${inp('phone','Phone','inputmode="tel"')}</div>${inp('veh','Make, model, year')}<div class="two">${inp('col','Colour')}${inp('plate','Licence plate')}</div></div></section>
  <section class="card"><h2>Estimated price</h2><p class="mute small">You pay nothing until the work is done and you have the invoice.</p>${lines(q)}</section>
  <button class="btn go" data-a="ask">${I('std')}Request help</button></div>`}
function open(j){const d=drv(j.drv),q=bill(j),cancel=`<button class="btn no" data-a="cancel">${I('x')}Cancel request</button>`;
  const top=`<div class="map" id="map">${track(j)}</div><div class="pad">`;
  if(j.st==='find')return top+sign('Finding a driver','We are asking the nearest drivers.')+`<section class="card"><h2>${sname(j.s)}</h2>${kv('From',j.from)}${j.to?kv('To',j.to):''}${lines(q)}</section>${cancel}</div>`;
  if(j.st==='way')return top+sign(`<span id="eta">${eta(j)}</span> min`,'until your driver arrives')+who(d)+cancel+'</div>';
  if(j.st==='consent')return top+sign('Your driver is here','Read and sign before the work starts.')+who(d)+`<section class="card"><h2>${j.to?'Consent to tow':'Consent to service'}</h2>${kv('Tow operator',d.co)}${kv('Service',sname(j.s))}${kv('From',j.from)}${j.to?kv('To',j.to):''}${kv('Vehicle',j.veh+', '+j.plate)}${lines(q)}
   <div class="note" style="margin:14px 0">${I('scale')}<p>Your rights: you choose where the vehicle goes, you can ask for the operator’s maximum rates, and you get an itemized invoice before paying.</p></div>
   <label>Type your name to sign<input id="f-sign" data-f="sign" value="${esc(F.sign)}" autocomplete="off"></label><button class="btn ok" id="signb" style="margin-top:12px" data-a="sign" ${F.sign.trim()?'':'disabled'}>${I('pen')}Sign and agree</button></section>${cancel}</div>`;
  if(j.st==='work')return top+sign('Work in progress',j.to?'Your vehicle is being towed to '+j.to+'.':'Your driver is working on your vehicle.')+who(d)+'</div>';
  if(j.st==='off')return `<div class="pad">${sign('Request cancelled','You were not charged.')}<button class="btn go" data-a="again">Ask for help again</button></div>`;
  const paid=j.st==='paid';
  return `<div class="pad">${sign(paid?'Thank you':'The work is done',paid?'Your payment is recorded.':'Check the invoice, then pay.')}${who(d)}<section class="card"><div class="head"><h2>Invoice</h2>${pill(ST[j.st])}</div>${kv('Service',sname(j.s))}${lines(q)}
   ${paid?(j.rated?`<p><b>You gave ${j.rated} of 5 stars.</b></p><button class="btn ok" style="margin-top:12px" data-a="again">Close</button>`:`<h3>How was your driver?</h3><div class="stars">${[1,2,3,4,5].map(n=>`<button class="${n<=F.stars?'on':''}" data-a="star" data-v="${n}" aria-label="${n} star${n>1?'s':''}" aria-pressed="${n===F.stars}">${I('star')}</button>`).join('')}</div><button class="btn ok" data-a="rate">Send rating</button>`):`<button class="btn go" style="margin-top:8px" data-a="pay">Pay ${money(q.tot)}</button><p class="mute small" style="margin-top:8px;text-align:center">Demo payment. No card is needed.</p>`}</section></div>`}
const list=()=>`<div class="pad"><h2>My requests</h2>${mine().length?`<section class="card" style="padding:8px">${mine().map(j=>`<button class="job" data-a="open" data-v="${j.id}">${I(j.s)}<span><b>${sname(j.s)}</b><br><span class="mute">${esc(j.from)}, ${ago(j.at)}</span></span>${pill(ST[j.st])}</button>`).join('')}</section>`:'<div class="card empty">You have no requests yet.</div>'}</div>`;
Object.assign(ACTS,{
  set(v){const i=v.indexOf(':');F[v.slice(0,i)]=v.slice(i+1);render()},
  tab(v){tab=v;render(true)},open(v){S.open=+v;save();tab='help';render(true)},
  back(){if(tab==='list')tab='help';else S.open=0;save();render(true)},
  call(){toast('Demo: no call is made.')},
  ask(){for(const k of ['name','phone','veh','plate'])if(!F[k].trim()){toast('Please fill in every field.');$('#f-'+k).focus();return}
    const tow=isTow(F.s),k=tow?km(PT[F.from],PT[F.to]):0,id=newId();
    S.jobs.unshift({id,s:F.s,from:F.from,to:tow?F.to:'',km:k,st:'find',at:Date.now(),cust:F.name.trim(),phone:F.phone.trim(),veh:F.veh.trim()+(F.col.trim()?', '+F.col.trim():''),plate:F.plate.trim(),drv:'',mine:true,q:quote(F.s,k)});S.open=id;F.sign='';F.stars=5;save();render(true)},
  cancel(){if(confirm2())return;setJob(cur(),'off');render(true)},
  sign(){const j=cur();j.signed=F.sign.trim();setJob(j,'work');render(true)},
  pay(){setJob(cur(),'paid');render(true)},
  star(v){F.stars=+v;render()},rate(){const j=cur();j.rated=F.stars;S.ratings.unshift({job:j.id,n:F.stars});save();render();toast('Thank you for your rating.')},
  again(){S.open=0;save();render(true)}});
/* Cancel needs a second tap. */
let armed=0;const confirm2=()=>{if(Date.now()-armed<4000){armed=0;return false}armed=Date.now();toast('Tap Cancel request again to confirm.');return true};
document.addEventListener('input',e=>{const k=e.target.dataset.f;if(!k)return;F[k]=e.target.value;if(k==='sign')$('#signb').disabled=!F.sign.trim()});
start(()=>{const j=cur();return `${DEMO('Demo with sample data. No truck will come.')}<header class="bar">${j||tab==='list'?`<button class="icon" data-a="back" aria-label="Back">${I('back')}</button>`:I('std')}<span class="grow">${tab==='list'?'My requests':j?'Request '+j.id:'Roadside help'}</span></header><main class="phone">${tab==='list'?list():j?open(j):form()}</main><nav class="nav"><button data-a="tab" data-v="help" ${tab==='help'?'aria-current="page"':''}>${I('help')}Help</button><button data-a="tab" data-v="list" ${tab==='list'?'aria-current="page"':''}>${I('history')}My requests</button></nav>`});
/* Plays the driver’s part, unless the driver page in this browser has taken the job. */
setInterval(()=>{const j=cur();if(!j)return;const n=Date.now();
  if(j.st==='find'&&n-j.at>5000){const d=S.drivers.find(d=>d.id==='d1'&&d.st==='free')||S.drivers.find(d=>d.st==='free');if(!d)return;j.drv=d.id;setJob(j,'way');render(true);return}
  if(j.st==='way'){if(!j.manual&&n-j.wayAt>WAY){setJob(j,'consent');render(true);return}if(tab==='help'){$('#map').innerHTML=track(j);$('#eta').textContent=eta(j)}}
  if(j.st==='work'&&!j.manual&&n-j.workAt>7000){setJob(j,'due');render(true)}},1000);
