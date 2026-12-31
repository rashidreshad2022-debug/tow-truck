/* Shared demo data and helpers. Requests stay in this browser (localStorage).
   Map pictures, address search and routes come from public OpenStreetMap-based services. */
const I=k=>ICONS[k]||'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const money=n=>(n<0?'-':'')+'$'+Math.abs(n).toFixed(2);
const r2=n=>Math.round(n*100)/100;
const KEY='tow-truck-demo-2',MIN=6e4;
const SERVICES=[['battery','Battery','Boost, test or replace the battery'],['mech','Mechanical problem','Vehicle won’t start or can’t be driven'],['accident','Accident or collision','Tow after a collision'],['stuck','Vehicle stuck','Pulled out of snow, mud or a ditch'],['tire','Flat tire','Put on your spare tire'],['lock','Locked out','Keys lost or inside the vehicle'],['fuel','Out of fuel or power','Fuel delivery, or help for an electric vehicle']];
const sname=k=>SERVICES.find(s=>s[0]===k)[1],isTow=k=>k==='mech'||k==='accident';
/* Distances: road distance when known, otherwise straight line plus 30%. */
const rad=x=>x*Math.PI/180;
const air=(a,b)=>{const h=Math.sin(rad(b[0]-a[0])/2)**2+Math.cos(rad(a[0]))*Math.cos(rad(b[0]))*Math.sin(rad(b[1]-a[1])/2)**2;return 12742*Math.asin(Math.sqrt(h))};
const km=(a,b)=>a&&b?Math.round(air(a,b)*13)/10:null;
const mins=k=>Math.max(3,Math.round(k*1.5+2));
const grab=async(u,ms=8000)=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),ms);try{const r=await fetch(u,{signal:c.signal});if(!r.ok)throw Error(r.status);return await r.json()}finally{clearTimeout(t)}};
const place=f=>{const p=f.properties,st=[p.housenumber,p.street].filter(Boolean).join(' '),t=p.name||st||p.city||'Pinned place';return{t,s:[p.name?st:'',p.district&&!p.city?p.district:'',p.city||p.town||p.village||p.county,p.state].filter(x=>x&&x!==t).join(', '),ll:[f.geometry.coordinates[1],f.geometry.coordinates[0]]}};
const full=p=>p?p.t+(p.s?', '+p.s:''):'';
const NOM='https://nominatim.openstreetmap.org/';
const spot=d=>{const a=d.address||{},st=[a.house_number,a.road].filter(Boolean).join(' '),t=d.name||st||a.suburb||a.city||'Pinned place';return{t,s:[d.name&&d.name!==st?st:'',a.suburb,a.city||a.town||a.village||a.county,a.state].filter((x,i,l)=>x&&x!==t&&l.indexOf(x)===i).join(', '),ll:[r2x(+d.lat),r2x(+d.lon)]}};
/* suggest() runs while typing. find() runs only when the person asks for a search. */
const PHO='https://photon.komoot.io/',wait=ms=>new Promise(r=>setTimeout(r,ms));
const twice=async u=>{try{return await grab(u,6000)}catch{await wait(1500);return grab(u,6000)}};
const pho=async(q,n,x='',ms=4000)=>(await grab(`${PHO}api/?q=${encodeURIComponent(q)}&limit=10&lang=en&lat=${n[0]}&lon=${n[1]}${x}`,ms)).features.filter(f=>f.properties.countrycode==='CA').map(place);
const TOR=[43.7,-79.4];
const geo={
  suggest:(q,near)=>pho(q,near||TOR),
  async find(q,near){try{return(await twice(`${NOM}search?format=jsonv2&addressdetails=1&countrycodes=ca&limit=6&accept-language=en&viewbox=-80.3,44.4,-78.5,43.2&q=${encodeURIComponent(q)}`)).map(spot)}catch{return pho(q,near||TOR)}},
  async shops(n){const [a,o]=n;try{for(const r of [.06,.25]){const l=(await twice(`${NOM}search?format=jsonv2&addressdetails=1&countrycodes=ca&limit=20&accept-language=en&bounded=1&viewbox=${r2x(o-r*1.4)},${r2x(a+r)},${r2x(o+r*1.4)},${r2x(a-r)}&q=car%20repair`)).filter(x=>x.name).map(spot);if(l.length)return l}return[]}catch{return pho('auto',n,'&osm_tag=shop:car_repair')}},
  async at(ll){try{const d=await twice(`${NOM}reverse?format=jsonv2&accept-language=en&lat=${ll[0]}&lon=${ll[1]}`);if(d.address)return{...spot(d),ll}}catch{try{const d=await grab(`${PHO}reverse?lang=en&lat=${ll[0]}&lon=${ll[1]}`,4000);if(d.features[0])return{...place(d.features[0]),ll}}catch{}}return{t:'Location on the map',s:ll.map(x=>x.toFixed(5)).join(', '),ll}},
  async route(a,b){try{const d=await grab(`https://router.project-osrm.org/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=simplified&geometries=geojson`),r=d.routes[0];return{km:Math.round(r.distance/100)/10,min:Math.max(2,Math.round(r.duration/60)),line:r.geometry.coordinates.map(c=>[r2x(c[1]),r2x(c[0])])}}catch{const k=km(a,b);return{km:k,min:mins(k),line:[a,b]}}}};
const r2x=n=>Math.round(n*1e5)/1e5;
const DOCS=['Tow driver certificate (TSSEA)','Tow operator certificate (TSSEA)','CVOR certificate','Insurance'];
const DATES=['2028-02-02','2027-10-25','2028-05-12','2027-07-27'];
const P=(t,s,a,b)=>({t,s,ll:[a,b]});
const PT={union:P('Front Street West','Toronto, Ontario',43.6453,-79.3806),york:P('Dufferin Street','North York, Ontario',43.7255,-79.4522),scar:P('Borough Drive','Scarborough, Ontario',43.7764,-79.2578),north:P('Yonge Street','North York, Ontario',43.7683,-79.4126),air:P('Airport Road','Mississauga, Ontario',43.6877,-79.6148),vaug:P('Bass Pro Mills Drive','Vaughan, Ontario',43.8253,-79.5383),thor:P('Overlea Boulevard','East York, Ontario',43.7045,-79.343),mark:P('Highway 7 East','Markham, Ontario',43.8561,-79.337),miss:P('City Centre Drive','Mississauga, Ontario',43.5931,-79.6424),g1:P('Sample garage A','Lawrence Avenue East, Toronto',43.742,-79.32),g2:P('Sample garage B','Keele Street, North York',43.761,-79.49)};
function seed(old){
  const now=Date.now(),J=(id,s,from,to,k,st,ago,cust,phone,veh,plate,drv)=>({id,s,from:PT[from],to:to?PT[to]:null,km:k,st,at:now-ago*MIN,cust,phone,veh,plate,drv});
  return {v:2,made:now,next:1049,open:0,declined:[],chat:{},notes:[],
    me:old?.me||{name:'',phone:'',ok:false,home:null},
    vehs:old?.vehs||[{id:1,year:'2020',make:'Toyota',model:'RAV4',drive:'All wheel drive',col:'White',plate:'DEMO 555'}],
    price:{battery:[75],mech:[145,4.5],accident:[185,5.5],stuck:[165],tire:[85],lock:[80],fuel:[70]},
    fee:{rate:15,on:false,ref:''},
    drivers:[['d1','Ahmad Karimi','Maple Tow','Flatbed','free',4.9,[43.7,-79.36]],['d2','Daniel Ross','Maple Tow','Wheel-lift','free',4.8,[43.773,-79.27]],['d3','Farid Noori','Lakeshore Towing','Flatbed','job',4.7,[43.679,-79.6]],['d4','Maria Silva','North Star Recovery','Wheel-lift','job',4.9,[43.848,-79.42]],['d5','Omid Haidari','Scarboro Roadside','Service van','free',4.6,[43.72,-79.46]],['d6','James Lee','Lakeshore Towing','Flatbed','off',4.5,[43.62,-79.5]],['d7','Walid Sediqi','Peel Tow','Flatbed','new',0,[43.65,-79.65]],['d8','Nina Patel','York Assist','Service van','new',0,[43.82,-79.45]]]
      .map(([id,name,co,type,st,rate,p],i)=>({id,name,co,type,st,rate,p,phone:'416-555-010'+(i+1),plate:'DEMO 00'+(i+1),docs:DATES.map((d,j)=>id==='d8'&&j===3?'':d)})),
    jobs:[J(1048,'accident','north','g1',12.6,'find',2,'Sara Ahmadi','647-555-0148','2019 Toyota Corolla, White','SMPL 148',''),
      J(1047,'battery','union','',0,'find',9,'Peter Chan','647-555-0147','2018 Honda Civic, Grey','SMPL 147',''),
      J(1046,'mech','vaug','g2',9.6,'way',6,'Laila Rahimi','647-555-0146','2020 Hyundai Tucson, Blue','SMPL 146','d4'),
      J(1045,'mech','air','g2',18.2,'consent',31,'Mark Evans','647-555-0145','2017 Ford Escape, Black','SMPL 145','d3'),
      J(1044,'tire','scar','',0,'due',62,'Amina Yusuf','647-555-0144','2021 Kia Forte, Red','SMPL 144','d2'),
      J(1043,'accident','york','g1',6.5,'paid',182,'John Miller','647-555-0143','2019 Mazda 3, Grey','SMPL 143','d1'),
      J(1042,'lock','thor','',0,'paid',240,'Zahra Karim','647-555-0142','2020 Nissan Rogue, White','SMPL 142','d1'),
      J(1041,'mech','mark','g2',14,'paid',305,'David Wong','647-555-0141','2016 Subaru Outback, Green','SMPL 141','d2'),
      J(1040,'accident','miss','g2',21,'paid',370,'Elena Rossi','647-555-0140','2018 Audi A4, Black','SMPL 140','d3')],
    support:[{id:1,who:'Peter Chan',job:1047,kind:'Question',text:'How long until someone accepts my request?',done:false},{id:2,who:'Amina Yusuf',job:1044,kind:'Payment',text:'Can I pay the invoice by debit?',done:false}],
    ratings:[{job:1043,n:5},{job:1042,n:5},{job:1041,n:4}],
    team:[{n:'Owner',mail:'owner@example.com',role:'Owner',on:true},{n:'Dispatcher',mail:'dispatch@example.com',role:'Dispatcher',on:true},{n:'Accountant',mail:'accounts@example.com',role:'Finance',on:true}],
    exp:[['Server and database',62,1,1],['Maps and SMS',79,1,1],['Business insurance',185,1,1],['Online advertising',250,1,0]].map(([t,a,x,y])=>({t,a,x:!!x,y:!!y}))};
}
let S;
const load=()=>{try{S=JSON.parse(localStorage.getItem(KEY))}catch{S=S||null}
  if(!S||S.v!==2||Date.now()-S.made>24*60*MIN){S=seed(S?.v===2?S:null);save()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const job=id=>S.jobs.find(j=>j.id===id),drv=id=>S.drivers.find(d=>d.id===id);
const act=j=>['find','way','consent','work'].includes(j.st);
/* The price is fixed on the job when it is requested, so later price edits do not change it. */
const quote=(s,k)=>{const p=S.price[s],x=isTow(s)&&k?Math.max(0,Math.round((k-5)*10)/10):0;const e=r2(x*(p[1]||0)),sub=r2(p[0]+e),hst=r2(sub*.13);return{b:p[0],x,e,sub,hst,tot:r2(sub+hst)}};
const bill=j=>j.q||(j.q=quote(j.s,j.km));
const kv=(a,b,c='')=>`<div class="kv ${c}"><span>${esc(a)}</span><span>${esc(b)}</span></div>`;
const lines=q=>kv('Base service',money(q.b))+(q.x?kv(q.x+' km after the first 5 km',money(q.e)):'')+kv('HST 13%',money(q.hst))+kv('Total',money(q.tot),'total');
const ago=t=>{const m=Math.floor((Date.now()-t)/MIN);return m<1?'just now':m<60?m+' min ago':Math.floor(m/60)+' h ago'};
const clock=t=>new Date(t).toLocaleTimeString('en-CA',{hour:'numeric',minute:'2-digit'});
const ST={find:['Finding a driver','y','radar'],way:['Driver on the way','b','std'],consent:['Waiting for consent','y','pen'],work:['Service in progress','b','std'],due:['Payment due','y','bill'],paid:['Paid','','ok'],off:['Cancelled','r','x']};
const pill=([t,c,i])=>`<span class="pill ${c}">${I(i)}${t}</span>`;
const note=(to,text)=>{S.notes.unshift({to,text,at:Date.now(),seen:false});S.notes=S.notes.slice(0,40)};
const setJob=(j,st)=>{j.st=st;j[st+'At']=Date.now();const d=drv(j.drv);if(d&&d.st!=='off')d.st=['way','consent','work'].includes(st)?'job':'free';
  const m={way:d&&`${d.name} accepted request ${j.id} and is on the way.`,consent:'Your driver has arrived. Please read and sign.',work:'The work has started.',due:`Your invoice for request ${j.id} is ready.`,off:`Request ${j.id} was cancelled.`}[st];
  if(j.mine&&m)note('c',m);if(j.drv==='d1'){const n={work:`The customer signed for request ${j.id}.`,paid:`Request ${j.id} is paid.`,off:`Request ${j.id} was cancelled.`}[st];if(n)note('d',n)}save()};
const unseen=r=>S.notes.filter(n=>n.to===r&&!n.seen).length;
const bell=r=>`<button class="icon" data-a="bell" aria-label="Notifications, ${unseen(r)} new">${I('bell')}${unseen(r)?`<span class="n">${unseen(r)}</span>`:''}</button>`;
const notes=r=>{const a=S.notes.filter(n=>n.to===r);return `<div class="pad">${a.length?`<div class="list">${a.map(n=>`<div class="li"><span>${esc(n.text)}<small>${ago(n.at)}</small></span></div>`).join('')}</div>`:'<div class="card empty">No notifications yet.</div>'}</div>`};
/* Messages between the customer and the driver of one job. */
const talk=(j,me)=>`<section class="card"><h2>Messages</h2><div class="chat" id="chat">${(S.chat[j.id]||[]).map(m=>`<p class="${m.by===me?'me':''}">${esc(m.t)}</p>`).join('')||`<span class="mute">No messages yet.</span>`}</div><form class="say" data-say="${j.id}:${me}"><input id="say" aria-label="Message" placeholder="Write a message" autocomplete="off" maxlength="300"><button class="btn ok" aria-label="Send">${I('send')}</button></form></section>`;
const say=(id,by,t)=>{(S.chat[id]=S.chat[id]||[]).push({by,t,at:Date.now()});save()};
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;if(!f.dataset.say)return;const [id,by]=f.dataset.say.split(':'),t=$('#say').value.trim();if(!t)return;say(+id,by,t);$('#say').value='';render();if(window.onSay)onSay(+id)});
let tt;const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2800)};
/* One live map is kept and moved into whichever view needs it. */
let MAP=null,box,lay,fitKey='',spec=null,quiet=false;
const mapSlot=(s,cls='',extra='')=>{spec=s;return `<div class="map ${cls}" data-map>${s.pick?`<div class="cross">${I('place')}</div>`:''}${extra}</div>`};
function drawMap(){const slot=$('[data-map]');if(!slot||!spec)return;
  if(!box){box=document.createElement('div');box.id='mapbox'}
  slot.prepend(box);
  if(!window.L){box.innerHTML='<div class="nomap">The map could not load. Everything else still works.</div>';return}
  if(!MAP){MAP=L.map(box,{zoomControl:false,attributionControl:true}).setView([43.7,-79.4],10);L.control.zoom({position:'bottomright'}).addTo(MAP);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(MAP);lay=L.layerGroup().addTo(MAP);
    MAP.on('moveend',()=>{if(!quiet&&spec?.pick){const c=MAP.getCenter();spec.pick([r2x(c.lat),r2x(c.lng)])}})}
  MAP.invalidateSize({pan:false});lay.clearLayers();
  if(spec.route)L.polyline(spec.route,{color:'#194D75',weight:6}).addTo(lay);
  for(const [ll,ic,c,t] of spec.pins||[])if(ll)L.marker(ll,{icon:L.divIcon({className:'mk '+c,html:I(ic),iconSize:[38,38]}),title:t||'',keyboard:false}).addTo(lay);
  const f=(spec.fit||(spec.pins||[]).map(p=>p[0])).filter(Boolean),k=(spec.key||'')+JSON.stringify(f);
  if(f.length&&k!==fitKey){fitKey=k;quiet=true;f.length>1?MAP.fitBounds(f,{padding:[36,36],maxZoom:15,animate:false}):MAP.setView(f[0],spec.zoom||15,{animate:false});quiet=false}}
const PIN={truck:(p,t)=>[p,'std','truck',t],free:(p,t)=>[p,'std','free',t],car:(p,i='car',t='')=>[p,i,'car',t],shop:p=>[p,'garage','shop','']};
const along=(line,t)=>{let tot=0;const d=line.slice(1).map((p,i)=>{const x=air(line[i],p);tot+=x;return x});let go=tot*t;for(let i=0;i<d.length;i++){if(go<=d[i]){const f=d[i]?go/d[i]:0,a=line[i],b=line[i+1];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}go-=d[i]}return line[line.length-1]};
/* Page runner: view() returns HTML, ACTS handle [data-a] clicks. */
const ACTS={reset(){S=seed();save();fitKey='';if(window.onReset)onReset();toast('Demo reset')}};
let view;
function render(top){const f=document.activeElement,id=f&&f.id,c=id&&f.selectionStart,v=$('#say')?.value;box?.remove();spec=null;$('#app').innerHTML=view();drawMap();if(v&&$('#say'))$('#say').value=v;if(id){const e=document.getElementById(id);if(e){e.focus({preventScroll:true});if(c!=null)try{e.setSelectionRange(c,c)}catch{}}}if(top)scrollTo(0,0)}
function start(v){view=v;load();document.body.insertAdjacentHTML('beforeend','<div id="toast" role="status"></div>');
  document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;ACTS[b.dataset.a](b.dataset.v,b)});
  addEventListener('storage',e=>{if(e.key!==KEY)return;const n=document.activeElement,t=/INPUT|SELECT/.test(n?.tagName||'')&&n.id!=='say';load();if(!t)render()});render()}
const DEMO=t=>`<div class="demo">${t} <button data-a="reset">Reset demo</button></div>`;
let armed=0;const sure=t=>{if(Date.now()-armed<4000){armed=0;return true}armed=Date.now();toast(t);return false};
