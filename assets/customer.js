const MAKES={Acura:'ILX,Integra,MDX,RDX,TLX',Audi:'A3,A4,A6,Q3,Q5,Q7,e-tron',BMW:'3 Series,5 Series,X1,X3,X5,i4',Buick:'Enclave,Encore,Envision',Cadillac:'CT5,Escalade,XT4,XT5',Chevrolet:'Bolt,Cruze,Equinox,Malibu,Silverado,Tahoe,Trax',Chrysler:'300,Grand Caravan,Pacifica',Dodge:'Challenger,Charger,Durango,Grand Caravan,Journey',Ford:'Bronco,Edge,Escape,Explorer,F-150,Focus,Fusion,Mustang,Transit',Genesis:'G70,G80,GV70,GV80',GMC:'Acadia,Sierra,Terrain,Yukon',Honda:'Accord,Civic,CR-V,Fit,HR-V,Odyssey,Pilot',Hyundai:'Elantra,Ioniq 5,Kona,Palisade,Santa Fe,Sonata,Tucson,Venue',Infiniti:'Q50,QX50,QX60',Jeep:'Cherokee,Compass,Gladiator,Grand Cherokee,Wrangler',Kia:'EV6,Forte,Niro,Rio,Seltos,Sorento,Soul,Sportage,Telluride',LandRover:'Defender,Discovery,Range Rover',Lexus:'ES,IS,NX,RX,UX',Lincoln:'Aviator,Corsair,Nautilus',Mazda:'CX-3,CX-30,CX-5,CX-9,CX-90,Mazda3,Mazda6',MercedesBenz:'C300,E350,GLA,GLC,GLE450,Sprinter',Mini:'Cooper,Countryman',Mitsubishi:'Eclipse Cross,Mirage,Outlander,RVR',Nissan:'Altima,Kicks,Leaf,Micra,Murano,Pathfinder,Qashqai,Rogue,Sentra,Versa',Porsche:'911,Cayenne,Macan,Taycan',Ram:'1500,2500,3500,ProMaster',Subaru:'Ascent,Crosstrek,Forester,Impreza,Legacy,Outback,WRX',Tesla:'Model 3,Model S,Model X,Model Y',Toyota:'4Runner,bZ4X,C-HR,Camry,Corolla,Corolla Cross,Grand Highlander,Highlander,Prius,RAV4,Sienna,Tacoma,Tundra,Venza,Yaris',Volkswagen:'Atlas,Golf,ID.4,Jetta,Passat,Taos,Tiguan',Volvo:'S60,XC40,XC60,XC90'};
const mk=k=>({LandRover:'Land Rover',MercedesBenz:'Mercedes-Benz'}[k]||k);
const COLS='Beige,Black,Blue,Brown,Burgundy,Gold,Green,Grey,Orange,Purple,Red,Silver,White,Yellow'.split(','),DRIVES=['Front wheel drive','Rear wheel drive','All wheel drive','I don’t know'];
const NV={year:'',make:'',model:'',other:'',drive:'',col:'',plate:''};
const R0={s:'',veh:0,from:null,to:null,note:'',route:null,busy:false};
let R={...R0},step='help',tab='home',V={...NV},Q={q:'',res:null,busy:false,err:'',pick:false},code=false,cc='',sig='',stars=5,pay='Card',big=false,sup=false,back2='';
window.onReset=()=>{R={...R0};step='help';tab='home';code=false;big=false;clearQ();render(true)};
const clearQ=()=>{Q={q:'',res:null,busy:false,err:'',pick:false}};
const vname=v=>`${v.year} ${v.make} ${v.model}`,myVeh=()=>S.vehs.find(v=>v.id===R.veh);
const mine=()=>S.jobs.filter(j=>j.mine),cur=()=>mine().find(j=>j.id===S.open);
const li=(a,v,ic,t,s='',end=I('next'))=>`<button class="li" data-a="${a}" data-v="${v}"><span class="ic" style="flex:none">${I(ic)}</span><span>${t}${s?`<small>${s}</small>`:''}</span>${end}</button>`;
/* ---- request steps ---- */
const STEPS={
help:()=>`<div class="pad"><div class="note red">${I('sos')}<p>If anyone is hurt or you are in danger, call 911 first. This app does not replace emergency services.</p></div><h2>How can we help?</h2><div class="list">${SERVICES.map(([k,n,d])=>li('svc',k,k,`<b>${n}</b>`,d)).join('')}</div></div>`,
vehicle:()=>`<div class="pad"><h2>Which vehicle needs help?</h2>${S.vehs.length?`<div class="list">${S.vehs.map(v=>li('veh',v.id,'car',`<b>${esc(v.make+' '+v.model)}</b>`,esc(`${v.year}, ${v.col}${v.plate?', '+v.plate:''}`))).join('')}</div>`:'<div class="card empty">No vehicle saved yet.</div>'}<button class="btn go" data-a="go" data-v="addveh">${I('plus')}Add new vehicle</button></div>`,
addveh(){const sel=(k,l,o,h,dis)=>`<label>${l} *<select id="v-${k}" data-vf="${k}" ${dis?'disabled':''}><option value="">${h}</option>${o.map(x=>`<option ${V[k]===x?'selected':''}>${x}</option>`).join('')}</select></label>`;
  const key=Object.keys(MAKES).find(k=>mk(k)===V.make),ys=[];for(let y=new Date().getFullYear()+1;y>=1985;y--)ys.push(''+y);
  const oth=V.make==='Other'||V.model==='Other';
  return `<div class="pad"><section class="card"><h2>Vehicle information</h2><div class="fields">${sel('year','Year',ys,'Select year')}${sel('make','Make',[...Object.keys(MAKES).map(mk),'Other'],'Select make')}${V.make==='Other'?'':sel('model','Model',key?[...MAKES[key].split(','),'Other']:[],'Select model',!key)}${oth?`<label>${V.make==='Other'?'Make and model':'Model name'} *<input id="v-other" data-vf="other" value="${esc(V.other)}"></label>`:''}${sel('drive','Drive line',DRIVES,'Select drive line')}${sel('col','Colour',COLS,'Select colour')}<label>Licence plate (optional)<input id="v-plate" data-vf="plate" value="${esc(V.plate)}" autocapitalize="characters" maxlength="10"></label></div><p class="mute small" style="margin-top:12px">* Required. The colour helps the driver find you.</p></section><button class="btn go stick" id="vsave" data-a="saveveh" ${vok()?'':'disabled'}>Add vehicle</button></div>`},
where:()=>loc('from'),dest:()=>loc('to'),
contact:()=>`<div class="pad"><section class="card"><h2>${code?'Enter the code':'Your name and phone'}</h2>${code?`<p class="mute">In the finished app, a code goes to ${esc(S.me.phone)} by text message. In this demo, type <b>1234</b>.</p><label style="margin-top:12px">Code<input id="cc" inputmode="numeric" autocomplete="one-time-code" maxlength="4" value="${esc(cc)}"></label><button class="btn go" style="margin-top:14px" data-a="check">Confirm</button><button class="lk" data-a="recode">Change the phone number</button>`:`<p class="mute">The driver needs these to find you and call you.</p>${meFields()}<button class="btn go" style="margin-top:14px" data-a="sendcode">Continue</button>`}</section></div>`,
review(){const v=myVeh(),tow=isTow(R.s),q=R.busy?null:quote(R.s,R.route?.km),un=tow&&!R.busy&&R.route?.km==null;
  const row=(l,t,s)=>`<div class="row"><div><span class="mute small">${l}</span><br><b>${t}</b></div><button class="lk" data-a="edit" data-v="${s}">Change</button></div>`;
  return `${mapSlot({pins:[...(R.to?[PIN.shop(R.to.ll)]:[]),PIN.car(R.from.ll)],route:tow&&R.route?.line,key:'rev'})}<div class="pad"><section class="card">${row('Help needed',sname(R.s),'help')}${row('Vehicle',esc(vname(v)+', '+v.col),'vehicle')}${row('Vehicle is at',esc(full(R.from)),'where')}${tow?row('Take it to',esc(full(R.to)),'dest'):''}</section>
  <section class="card"><label>Anything the driver should know? (optional)<input id="note" value="${esc(R.note)}" maxlength="200" placeholder="For example: underground parking, level 2"></label></section>
  <section class="card"><h2>Estimated price</h2>${R.busy?`<div class="busy"><i class="spin"></i>Working out the distance…</div>`:`<p class="mute small">Sample prices. You pay after the work is done and you have the invoice.</p>${lines(q)}${un?`<p class="small" style="margin-top:8px">The distance is not known, so ${money(S.price[R.s][1])} per km after the first 5 km will be added.</p>`:''}`}</section>
  <button class="btn go stick" data-a="ask" ${R.busy?'disabled':''}>${I('std')}Request help</button></div>`}};
const TITLES={help:'Roadside assistance',vehicle:'Select vehicle',addveh:'Add vehicle',where:'Vehicle location',dest:'Select destination',contact:'Your details',review:'Check and request'};
const meFields=()=>`<div class="fields" style="margin-top:12px"><label>Name *<input id="m-name" data-me="name" value="${esc(S.me.name)}" autocomplete="name"></label><label>Phone *<input id="m-phone" data-me="phone" value="${esc(S.me.phone)}" inputmode="tel" autocomplete="tel" placeholder="416-555-0199"></label></div>`;
const vok=()=>V.year&&V.make&&V.drive&&V.col&&(V.make==='Other'||V.model)&&((V.make!=='Other'&&V.model!=='Other')||V.other.trim());
/* ---- location: share it, type it, or move the map ---- */
function loc(k){const p=R[k],from=k==='from';
  const m=mapSlot(Q.pick?{pick:picked,fit:[p?.ll||R.from?.ll||[43.7,-79.4]],zoom:p?.ll||R.from?.ll?16:11,key:'pick'+k}:{pins:p?.ll?[from?PIN.car(p.ll):PIN.shop(p.ll)]:[...(!from&&R.from?.ll?[PIN.car(R.from.ll)]:[])],fit:p?.ll?[p.ll]:!from&&R.from?.ll?[R.from.ll]:[[43.7,-79.4]],zoom:p?.ll?16:from?10:13,key:k},Q.pick?'tall':'');
  const chosen=p?`<section class="card"><span class="mute small">${from?'Vehicle is at':'Take it to'}</span><h3>${esc(p.t)}</h3><span class="mute">${esc(p.s)}</span>${p.acc?`<p class="small mute" style="margin-top:6px">Accurate to about ${p.acc} m. ${p.acc>100?'Please check it on the map.':''}</p>`:''}${p.ll?'':`<p class="small" style="margin-top:6px">This address is not on the map. The driver will call you to confirm it.</p>`}</section>`:'';
  const ok=`<button class="btn go stick" data-a="okloc" data-v="${k}" ${p&&!Q.busy?'':'disabled'}>Confirm ${from?'location':'destination'}</button>`;
  if(Q.pick)return `${m}<div class="pad"><p class="mute">Move the map until the pin is on the right place.</p><div id="pk">${Q.busy?`<div class="busy"><i class="spin"></i>Finding the address…</div>`:chosen}</div>${ok}<button class="btn" data-a="pick" data-v="0">Type the address instead</button></div>`;
  return `${m}<div class="pad">${from?`<button class="btn go" data-a="gps">${Q.busy==='gps'?'<i class="spin"></i>Finding you…':I('gps')+'Share my current location'}</button><div class="or">or type it</div>`:''}
  <div class="find">${I('search')}<input id="q" value="${esc(Q.q)}" placeholder="${from?'Street address or place':'Garage, dealer or address'}" aria-label="${from?'Vehicle address':'Destination'}" autocomplete="off" enterkeyhint="search"></div>
  ${Q.err?`<p class="err" role="alert">${Q.err}</p>`:''}<div id="res">${results()}</div>${Q.q?'':chosen}
  ${Q.q?'':`<div class="list">${li('pick','1','map','Find on the map')}${S.me.home?li('home','','home','My home',esc(full(S.me.home))):''}${from?'':li('shops','','shop','Repair shops near the vehicle')}</div>`}
  ${from?'<p class="mute small">Your location is used only to look up the address and the route with OpenStreetMap services.</p>':''}${p?ok:''}</div>`}
function results(){if(Q.busy===true)return `<div class="busy"><i class="spin"></i>Searching…</div>`;if(!Q.res)return '';
  const from=step==='where';
  const t=Q.q.trim(),none=Q.how&&!Q.res.length&&!Q.err;
  return `${none?`<p class="mute" style="margin-bottom:8px">${Q.how==='shops'?'No repair shop found near the vehicle.':'No match in Canada. Try the street number and city.'}</p>`:''}<div class="list">${Q.res.map((p,i)=>li('take',i,'place',`<b>${esc(p.t)}</b>`,esc(p.s)+(!from&&R.from?.ll?`, ${km(R.from.ll,p.ll)} km away`:''),'')).join('')}${t.length>2&&Q.how!=='find'?li('find','','search','Search this address',esc(t),''):''}${t.length>3&&Q.how?li('typed','','pen','Use what I typed',esc(t),''):''}</div>`}
let seq=0,deb;
const kind=()=>step==='where'?'from':'to';
function put(p){R[kind()]=p;R.route=null;clearQ();render()}
function picked(ll){const n=++seq,k=kind();Q.busy=true;clearTimeout(deb);const c=$('#pk');if(c)c.innerHTML='<div class="busy"><i class="spin"></i>Finding the address…</div>';const o=$('[data-a=okloc]');if(o)o.disabled=true;deb=setTimeout(async()=>{const p=await geo.at(ll);if(n!==seq||!Q.pick)return;R[k]=p;R.route=null;Q.busy=false;fitKey='pick'+k+JSON.stringify([p.ll]);render()},900)}
async function look(q,how){const n=++seq;clearTimeout(deb);Q.busy=true;Q.err='';Q.how=how;$('#res').innerHTML=results();
  try{const r=how==='shops'?(await geo.shops(R.from.ll)).sort((a,b)=>km(R.from.ll,a.ll)-km(R.from.ll,b.ll)).slice(0,8):how==='find'?await geo.find(q,R.from?.ll):(await geo.suggest(q,R.from?.ll)).slice(0,6);if(n!==seq)return;Q.res=r}
  catch{if(n!==seq)return;Q.res=[];if(how)Q.err=how==='shops'?'The list of shops did not load. Please type the garage.':'The address search is not answering. You can use what you typed.'}
  Q.busy=false;if($('#res'))render()}
async function plan(){step='review';if(!isTow(R.s)||R.route){render(true);return}
  R.busy=true;render(true);const a=R.from.ll,b=R.to.ll,r=a&&b?await geo.route(a,b):{km:null,line:null};R.busy=false;R.route=r;if(step==='review')render()}
const next=()=>{const m=['help','vehicle','where',...(isTow(R.s)?['dest']:[]),'contact'];
  if(!R.s)step='help';else if(!myVeh())step='vehicle';else if(!R.from)step='where';else if(isTow(R.s)&&!R.to)step='dest';else if(!S.me.ok)step='contact';else return plan();clearQ();render(true)};
const prev={vehicle:'help',addveh:'vehicle',where:'vehicle',dest:'where',contact:'where',review:'where'};
/* ---- after the request ---- */
const WAY=45e3,prog=j=>j.manual?0:Math.min(1,(Date.now()-j.wayAt)/WAY);
const left=j=>j.st==='find'?j.eta:Math.max(1,Math.ceil(j.eta*(1-prog(j))));
const tspec=j=>{const a=j.from.ll,d=drv(j.drv),line=j.line,on=j.st==='way'&&line&&a;return{pins:[...(j.to?.ll&&j.st!=='way'?[PIN.shop(j.to.ll)]:[]),...(a?[PIN.car(a)]:[]),...(on?[PIN.truck(along(line,prog(j)),'Driver')]:[])],route:on?line:null,fit:on?[a,line[0]]:a?[a]:[[43.7,-79.4]],key:'t'+j.st+big}};
const who=(j,d)=>`<section class="card"><div class="who">${I('person')}<div><h3>${esc(d.name)}</h3><span class="mute">${esc(d.co)}, ${d.type}</span></div>${d.rate?`<span class="rate">${I('star')}${d.rate}</span>`:''}</div><hr>${kv('Truck plate',d.plate)}${kv('Driver certificate','SAMPLE-'+d.id.toUpperCase())}<button class="btn" data-a="call">${I('phone')}Call the driver</button></section>`;
const SEG={find:['Received',1],way:['Driver on the way',2],consent:['Driver has arrived',3],work:['Service in progress',4],due:['Work is done',5],paid:['Paid',5]};
function stat(j){const [t,n]=SEG[j.st],w=j.st==='find'||j.st==='way';
  return `<div class="stat"><div class="seg" role="img" aria-label="Step ${n} of 5">${[1,2,3,4,5].map(i=>`<i class="${i<=n?'on':''}"></i>`).join('')}</div><h1>${t}</h1>${w?`<p>You can expect help</p><b id="eta">${etaText(j)}</b><div class="est">${I('info')}<span>This time is an estimate and can change.</span></div>`:`<p>${{consent:'Read and sign before the work starts.',work:j.to?'Your vehicle is going to '+esc(j.to.t)+'.':'The driver is working on your vehicle.',due:'Check the invoice, then pay.',paid:'Thank you. Your payment is recorded.'}[j.st]}</p>`}</div>`}
const etaText=j=>{const m=left(j);return `Within ${m} minute${m>1?'s':''} (by ${clock(Date.now()+m*MIN)})`};
const tips=`<section class="card"><h2>While you wait</h2><p>Turn on your hazard lights. On a highway, get out on the side away from traffic if it is safe, and stand well back behind the barrier. If you can’t get out safely, stay in with your seat belt on.</p></section>`;
function open(j){const d=drv(j.drv),q=bill(j),can=`<button class="btn no" data-a="cancel">${I('x')}Cancel request</button>`;
  if(j.st==='off')return `<div class="pad"><section class="sign"><div><b>Request cancelled</b>You were not charged.</div></section><button class="btn go" data-a="again">Ask for help again</button></div>`;
  const done=j.st==='due'||j.st==='paid',m=done?'':mapSlot(tspec(j),big?'tall':'',`<button class="full" data-a="big">${I('grow')}${big?'Smaller map':'View map'}</button>`);
  const sum=`<section class="card"><h2>${sname(j.s)}</h2>${kv('Vehicle',j.veh)}${kv('From',full(j.from))}${j.to?kv('To',full(j.to)):''}${j.note?kv('Your note',j.note):''}${lines(q)}</section>`;
  let b='';
  if(j.st==='find')b=tips+sum+can;
  if(j.st==='way')b=who(j,d)+talk(j,'c')+tips+sum+can;
  if(j.st==='consent')b=who(j,d)+`<section class="card"><h2>${j.to?'Consent to tow':'Consent to service'}</h2>${kv('Tow operator',d.co)}${kv('Service',sname(j.s))}${kv('From',full(j.from))}${j.to?kv('To',full(j.to)):''}${kv('Vehicle',j.veh+(j.plate?', '+j.plate:''))}${lines(q)}<div class="note" style="margin:14px 0">${I('scale')}<p>Your rights: you choose where the vehicle goes, you can ask for the operator’s maximum rates, and you get an itemized invoice before paying.</p></div><label>Type your name to sign<input id="sig" value="${esc(sig)}" autocomplete="off"></label><button class="btn go" id="sigb" style="margin-top:12px" data-a="sign" ${sig.trim()?'':'disabled'}>${I('pen')}Sign and agree</button></section>`+talk(j,'c')+can;
  if(j.st==='work')b=who(j,d)+talk(j,'c')+sum;
  if(done){const p=j.st==='paid';b=`<section class="card"><div class="head"><h2>Invoice ${j.id}</h2>${pill(ST[j.st])}</div>${kv('Tow operator',d.co)}${kv('Service',sname(j.s))}${lines(q)}${p?kv('Paid by',j.pay):`<p class="mute small" style="margin:12px 0 6px">How will you pay?</p><div class="chips">${['Card','E-transfer','Cash'].map(x=>`<button class="chip" data-a="how" data-v="${x}" aria-pressed="${pay===x}">${x}</button>`).join('')}</div><button class="btn go" style="margin-top:14px" data-a="pay">Pay ${money(q.tot)}</button><p class="mute small" style="margin-top:8px;text-align:center">Demo payment. No money moves.</p>`}</section>
   ${p?`<section class="card">${j.rated?`<h3>You gave ${j.rated} of 5 stars.</h3>`:`<h3>How was ${esc(d.name)}?</h3><div class="stars">${[1,2,3,4,5].map(n=>`<button class="${n<=stars?'on':''}" data-a="star" data-v="${n}" aria-label="${n} star${n>1?'s':''}" aria-pressed="${n===stars}">${I('star')}</button>`).join('')}</div><button class="btn ok" data-a="rate">Send rating</button>`}</section><button class="btn" data-a="again">Back to start</button>`:''}`}
  return `${stat(j)}${m}<div class="pad">${b}${support(j.id)}</div>`}
const support=id=>sup?`<section class="card"><h2>Contact support</h2><div class="fields"><label>What is it about?<select id="sk"><option>Question</option><option>Payment</option><option>Complaint</option><option>Safety</option></select></label><label>Message<input id="st" maxlength="300"></label></div><button class="btn ok" style="margin-top:12px" data-a="help2" data-v="${id}">Send to support</button></section>`:`<button class="lk" data-a="sup">Contact support</button>`;
const list=()=>`<div class="pad">${mine().length?`<div class="list">${mine().map(j=>`<button class="job" data-a="open" data-v="${j.id}">${I(j.s)}<span><b>${sname(j.s)}</b><br><span class="mute small">${esc(j.from.t)}, ${ago(j.at)}</span></span>${pill(ST[j.st])}</button>`).join('')}</div>`:'<div class="card empty">You have no requests yet.</div>'}</div>`;
const acct=()=>`<div class="pad"><section class="card"><div class="head"><h2>My details</h2>${S.me.ok?pill(['Phone confirmed','','ok']):''}</div>${meFields()}<button class="btn ok" style="margin-top:14px" data-a="saveme">Save</button></section><section class="card"><h2>My home</h2>${S.me.home?`<p>${esc(full(S.me.home))}</p><button class="lk" data-a="nohome">Remove</button>`:`<p class="mute">Save it to choose it quickly as a destination.</p><button class="btn" style="margin-top:10px" data-a="sethome">Add my home</button>`}</section><h2>My vehicles</h2><div class="list">${S.vehs.map(v=>`<div class="li"><span class="ic" style="flex:none">${I('car')}</span><span><b>${esc(v.make+' '+v.model)}</b><small>${esc(v.year+', '+v.col)}</small></span><button class="lk" data-a="delveh" data-v="${v.id}">Remove</button></div>`).join('')||'<p class="empty">No vehicle saved.</p>'}</div><button class="btn" data-a="newveh">${I('plus')}Add new vehicle</button>${support(0)}</div>`;
let homing=false;
Object.assign(ACTS,{
  svc(v){if(v!==R.s){R.s=v;R.route=null}next()},veh(v){R.veh=+v;next()},go(v){back2='';V={...NV};step=v;render(true)},
  newveh(){tab='home';S.open=0;back2='me';V={...NV};step='addveh';render(true)},
  saveveh(){const id=Date.now(),o=V.other.trim(),make=V.make==='Other'?o.split(' ')[0]:V.make,model=V.make==='Other'?o.split(' ').slice(1).join(' '):V.model==='Other'?o:V.model;S.vehs.unshift({id,year:V.year,make,model,drive:V.drive,col:V.col,plate:V.plate.trim().toUpperCase()});save();toast('Vehicle added.');if(back2){tab=back2;back2='';step='help';return render(true)}R.veh=id;next()},
  delveh(v){if(!sure('Tap Remove again to confirm.'))return;S.vehs=S.vehs.filter(x=>x.id!==+v);if(R.veh===+v)R.veh=0;save();render()},
  edit(v){if(v==='where')R.from=null;if(v==='dest')R.to=null;if(v==='vehicle')R.veh=0;if(v==='where'||v==='dest')R.route=null;step=v;clearQ();render(true)},
  gps(){if(Q.busy)return;if(!navigator.geolocation){Q.err='This phone does not share a location. Please type the address.';return render()}
    Q.busy='gps';Q.err='';render();const n=++seq;
    navigator.geolocation.getCurrentPosition(async g=>{if(n!==seq)return;const p=await geo.at([r2x(g.coords.latitude),r2x(g.coords.longitude)]);if(n!==seq)return;put({...p,acc:Math.round(g.coords.accuracy)})},e=>{if(n!==seq)return;Q.busy=false;Q.err=e.code===1?'Location is blocked for this page. Allow it in your browser settings, or type the address.':'Your location was not found. Please type the address.';render()},{enableHighAccuracy:true,timeout:15000,maximumAge:30000})},
  take(v){put(Q.res[+v])},typed(){put({t:Q.q.trim(),s:'Typed address',ll:null})},home(){put(S.me.home)},
  pick(v){clearQ();Q.pick=v==='1';fitKey='';render(true);if(Q.pick&&MAP){const c=MAP.getCenter();picked([r2x(c.lat),r2x(c.lng)])}},
  shops(){if(!R.from?.ll)return toast('The vehicle’s address is not on the map. Please type the garage.');look('','shops')}
  ,find(){look(Q.q.trim(),'find')},
  okloc(){if(homing){S.me.home=R.to;save();homing=false;R.to=null;step='help';tab='me';clearQ();return render(true)}next()},
  sethome(){homing=true;tab='home';S.open=0;R.to=null;step='dest';clearQ();render(true)},nohome(){S.me.home=null;save();render()},
  sendcode(){if(!okMe())return;code=true;cc='';save();render(true)},recode(){code=false;render()},
  check(){if(cc!=='1234')return toast('That code is not right. In this demo it is 1234.');S.me.ok=true;code=false;save();next()},
  saveme(){if(okMe()){save();toast('Saved.')}},
  ask(){const v=myVeh(),id=S.next++,a=R.from.ll,d=S.drivers.find(x=>x.st==='free');
    S.jobs.unshift({id,s:R.s,from:R.from,to:isTow(R.s)?R.to:null,km:R.route?.km||0,st:'find',at:Date.now(),cust:S.me.name.trim(),phone:S.me.phone.trim(),veh:vname(v)+', '+v.col,drive:v.drive,plate:v.plate,note:R.note.trim(),drv:'',mine:true,eta:19,q:quote(R.s,R.route?.km)});
    S.open=id;note('c',`We received request ${id}.`);note('d',`New request near you: ${sname(R.s)}.`);save();R={...R0};step='help';sig='';stars=5;sup=false;render(true);
    /* The demo driver starts about 6 km from the vehicle, wherever that is. */
    if(a){const s=[r2x(a[0]+.035),r2x(a[1]+.045)];geo.route(s,a).then(r=>{const j=job(id);if(!j||j.manual)return;j.line=r.line;j.eta=Math.max(4,r.min+3);save();if(cur()?.id===id&&j.st==='find')render()})}},
  tab(v){tab=v;homing=false;sup=false;render(true)},open(v){S.open=+v;save();tab='home';render(true)},
  back(){if(tab==='bell'||tab!=='home'){tab='home';return render(true)}if(cur()){S.open=0;save();return render(true)}if(homing){homing=false;tab='me';step='help';return render(true)}if(back2){tab=back2;back2='';step='help';return render(true)}if(Q.pick){clearQ();return render(true)}step=step==='contact'&&isTow(R.s)?'dest':step==='review'&&isTow(R.s)?'dest':prev[step]||'help';clearQ();render(true)},
  quit(){R={...R0};step='help';clearQ();render(true)},
  bell(){tab='bell';render(true);S.notes.forEach(n=>{if(n.to==='c')n.seen=true});save()},
  call(){toast('Demo: no call is made.')},big(){big=!big;render()},
  cancel(){if(!sure('Tap Cancel request again to confirm.'))return;setJob(cur(),'off');render(true)},
  sign(){const j=cur();j.signed=sig.trim();setJob(j,'work');render(true)},how(v){pay=v;render()},
  pay(){const j=cur();j.pay=pay;setJob(j,'paid');render(true)},
  star(v){stars=+v;render()},rate(){const j=cur();j.rated=stars;S.ratings.unshift({job:j.id,n:stars});save();render();toast('Thank you for your rating.')},
  again(){S.open=0;save();step='help';render(true)},
  sup(){sup=true;render()},help2(v){const t=$('#st').value.trim();if(!t)return toast('Please write a message.');S.support.unshift({id:Date.now(),who:S.me.name||'Customer',job:+v||null,kind:$('#sk').value,text:t,done:false});sup=false;save();render();toast('Sent to support (demo).')}});
const okMe=()=>{if(!S.me.name.trim()){toast('Please write your name.');$('#m-name').focus();return false}if(S.me.phone.replace(/\D/g,'').length<10){toast('Please write a 10-digit phone number.');$('#m-phone').focus();return false}return true};
document.addEventListener('input',e=>{const t=e.target,d=t.dataset;
  if(d.me){S.me[d.me]=t.value;if(d.me==='phone')S.me.ok=false}
  if(d.vf&&t.tagName==='INPUT'){V[d.vf]=t.value;$('#vsave').disabled=!vok()}
  if(t.id==='cc')cc=t.value.trim();if(t.id==='note')R.note=t.value;
  if(t.id==='sig'){sig=t.value;$('#sigb').disabled=!sig.trim()}
  if(t.id==='q'){const was=!!Q.q;Q.q=t.value;Q.err='';clearTimeout(deb);seq++;if(Q.q.trim().length<3){Q.res=null;Q.busy=false;$('#res').innerHTML='';if(was!==!!Q.q)render();return}if(!was)render();deb=setTimeout(()=>look(Q.q.trim()),500)}});
document.addEventListener('change',e=>{const t=e.target,k=t.dataset.vf;if(k&&t.tagName==='SELECT'){V[k]=t.value;if(k==='make'){V.model='';V.other=''}render()}});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='q'){e.preventDefault();if(Q.q.trim().length>2){e.target.blur();look(Q.q.trim(),'find')}}});
window.onSay=id=>{const j=job(id);if(j&&!j.manual&&j.st==='way'&&!j.said){j.said=true;save();setTimeout(()=>{say(id,'d','I can see your location. I am on my way.');render()},1800)}};
start(()=>{const j=cur(),t={reqs:'My requests',me:'Account',bell:'Notifications'}[tab]||(j?'Roadside assistance':homing?'Add my home':TITLES[step]),b=tab==='bell'||j||(tab==='home'&&step!=='help');
  return `${DEMO('Demo. No truck will come.')}<header class="bar"><span class="side0">${b?`<button class="icon" data-a="back" aria-label="Back">${I('back')}</button>`:I('std')}</span><span class="title">${t}</span><span class="side1">${tab==='home'&&!j&&step!=='help'&&!homing&&!back2?'<button class="txt" data-a="quit">Cancel</button>':bell('c')}</span></header><main class="phone">${tab==='reqs'?list():tab==='me'?acct():tab==='bell'?notes('c'):j?open(j):STEPS[step]()}</main><nav class="nav">${[['home','std','Roadside'],['reqs','history','My requests'],['me','user','Account']].map(([k,i,n])=>`<button data-a="tab" data-v="${k}" ${tab===k?'aria-current="page"':''}>${I(i)}${n}</button>`).join('')}</nav>`});
/* Plays the driver’s part, unless the driver page in this browser has taken the job. */
setInterval(()=>{const j=cur();if(!j||j.manual)return;const n=Date.now(),sh=()=>{if(tab==='home')render(true)};
  if(j.st==='find'&&n-j.at>7000){const d=S.drivers.find(d=>d.st==='free');if(!d)return;j.drv=d.id;setJob(j,'way');return sh()}
  if(j.st==='way'){if(n-j.wayAt>WAY){setJob(j,'consent');return sh()}if(tab==='home'&&$('#eta')){spec=tspec(j);drawMap();$('#eta').textContent=etaText(j)}}
  if(j.st==='work'&&n-j.workAt>9000){setJob(j,'due');sh()}},1000);
