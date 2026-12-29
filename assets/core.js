/* Shared demo data and helpers. Everything stays in this browser (localStorage); nothing is sent anywhere. */
const I=k=>ICONS[k]||'';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const $=s=>document.querySelector(s);
const money=n=>(n<0?'-':'')+'$'+Math.abs(n).toFixed(2);
const r2=n=>Math.round(n*100)/100;
const KEY='tow-truck-demo-1',MIN=6e4;
const SERVICES=[['std','Standard tow'],['flat','Flatbed tow'],['winch','Winch out'],['boost','Battery boost'],['tire','Flat tire'],['lock','Locked out'],['fuel','Out of fuel']];
const sname=k=>SERVICES.find(s=>s[0]===k)[1],isTow=k=>k==='std'||k==='flat';
const PLACES={'Union Station':[585,663],'Yorkdale Mall':[442,441],'Scarborough Town Centre':[830,300],'North York Centre':[521,325],'Pearson Airport':[140,510],'Vaughan Mills':[271,167]};
const DEST={'Lawrence Auto Repair':[700,358],'Keele Street Garage':[390,330],'Kingston Road Motors':[800,440]};
const PT={...PLACES,...DEST,'Thorncliffe Park':[660,462],'Markham Civic Centre':[740,75],'Square One, Mississauga':[60,640]};
const km=(a,b)=>Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])*.531)/10;
const DOCS=['Tow driver certificate (TSSEA)','Tow operator certificate (TSSEA)','CVOR certificate','Insurance'];
const DATES=['2028-02-02','2027-10-25','2028-05-12','2027-07-27'];
function seed(){
  const now=Date.now(),J=(id,s,from,to,k,st,ago,cust,phone,veh,plate,drv,x={})=>({id,s,from,to,km:k,st,at:now-ago*MIN,cust,phone,veh,plate,drv,...x});
  return {v:1,made:now,online:true,next:1049,declined:[],
    price:{std:[145,4.5],flat:[185,5.5],winch:[165],boost:[75],tire:[85],lock:[80],fuel:[70]},
    fee:{rate:15,on:false,ref:''},
    drivers:[['d1','Ahmad Karimi','Maple Tow','Flatbed','free',4.9,[640,545]],['d2','Daniel Ross','Maple Tow','Wheel-lift','free',4.8,[830,304]],['d3','Farid Noori','Lakeshore Towing','Flatbed','job',4.7,[125,558]],['d4','Maria Silva','North Star Recovery','Wheel-lift','job',4.9,[610,64]],['d5','Omid Haidari','Scarboro Roadside','Service van','free',4.6,[442,441]],['d6','James Lee','Lakeshore Towing','Flatbed','off',4.5,[300,600]],['d7','Walid Sediqi','Peel Tow','Flatbed','new',0,[90,600]],['d8','Nina Patel','York Assist','Service van','new',0,[500,200]]]
      .map(([id,name,co,type,st,rate,p],i)=>({id,name,co,type,st,rate,p,phone:'416-555-010'+(i+1),docs:DATES.map((d,j)=>id==='d8'&&j===3?'':d)})),
    jobs:[J(1048,'flat','North York Centre','Lawrence Auto Repair',12.6,'find',2,'Sara Ahmadi','647-555-0148','Toyota Corolla 2019, White','SMPL 148',''),
      J(1047,'boost','Union Station','',0,'find',9,'Peter Chan','647-555-0147','Honda Civic 2018, Grey','SMPL 147',''),
      J(1046,'std','Vaughan Mills','Keele Street Garage',9.6,'way',6,'Laila Rahimi','647-555-0146','Hyundai Tucson 2020','SMPL 146','d4',{hold:1}),
      J(1045,'std','Pearson Airport','Keele Street Garage',18.2,'consent',31,'Mark Evans','647-555-0145','Ford Escape 2017','SMPL 145','d3',{hold:1}),
      J(1044,'tire','Scarborough Town Centre','',0,'due',62,'Amina Yusuf','647-555-0144','Kia Forte 2021','SMPL 144','d2'),
      J(1043,'flat','Yorkdale Mall','Lawrence Auto Repair',6.5,'paid',182,'John Miller','647-555-0143','Mazda 3 2019','SMPL 143','d1'),
      J(1042,'lock','Thorncliffe Park','',0,'paid',240,'Zahra Karim','647-555-0142','Nissan Rogue 2020','SMPL 142','d1'),
      J(1041,'std','Markham Civic Centre','Keele Street Garage',14,'paid',305,'David Wong','647-555-0141','Subaru Outback 2016','SMPL 141','d2'),
      J(1040,'flat','Square One, Mississauga','Keele Street Garage',21,'paid',370,'Elena Rossi','647-555-0140','Audi A4 2018','SMPL 140','d3')],
    support:[{id:1,who:'Peter Chan',job:1047,text:'How long until someone accepts my request?',done:false},{id:2,who:'Amina Yusuf',job:1044,text:'Can I pay the invoice by debit?',done:false}],
    ratings:[{job:1043,n:5},{job:1042,n:5},{job:1041,n:4}],
    exp:[['Server and database',62,1,1],['Maps and SMS',79,1,1],['Business insurance',185,1,1],['Online advertising',250,1,0]].map(([t,a,x,y])=>({t,a,x:!!x,y:!!y}))};
}
let S;
const load=()=>{try{S=JSON.parse(localStorage.getItem(KEY))}catch{S=S||null}
  if(!S||S.v!==1||Date.now()-S.made>12*60*MIN){S=seed();save()}};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const job=id=>S.jobs.find(j=>j.id===id),drv=id=>S.drivers.find(d=>d.id===id);
const act=j=>['find','way','consent','work'].includes(j.st);
/* The price is fixed on the job when it is requested, so later price edits do not change it. */
const quote=(s,k)=>{const p=S.price[s],x=isTow(s)?Math.max(0,Math.round((k-5)*10)/10):0;const e=r2(x*(p[1]||0)),sub=r2(p[0]+e),hst=r2(sub*.13);return{b:p[0],x,e,sub,hst,tot:r2(sub+hst)}};
const bill=j=>j.q||(j.q=quote(j.s,j.km));
const kv=(a,b,c='')=>`<div class="kv ${c}"><span>${esc(a)}</span><span>${esc(b)}</span></div>`;
const lines=q=>kv('Base service',money(q.b))+(q.x?kv(q.x+' extra km',money(q.e)):'')+kv('HST 13%',money(q.hst))+kv('Total',money(q.tot),'total');
const ago=t=>{const m=Math.floor((Date.now()-t)/MIN);return m<1?'just now':m<60?m+' min ago':Math.floor(m/60)+' h ago'};
const ST={find:['Finding a driver','y','radar'],way:['Driver on the way','b','std'],consent:['Waiting for consent','y','pen'],work:['Service in progress','b','std'],due:['Payment due','y','bill'],paid:['Paid','','ok'],off:['Cancelled','r','x']};
const pill=([t,c,i])=>`<span class="pill ${c}">${I(i)}${t}</span>`;
const setJob=(j,st)=>{j.st=st;j[st+'At']=Date.now();const d=drv(j.drv);if(d&&d.st!=='off')d.st=['way','consent','work'].includes(st)?'job':'free';save()};
const newId=()=>S.next++;
let tt;const toast=m=>{const e=$('#toast');e.textContent=m;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),2600)};
/* Simplified drawing of the Toronto area. */
const ROADS=['M232 0 262 150 312 473','M0 460 150 318 285 273 640 100 850 70 956 50','M596 0 620 110 656 235 676 325 676 470 630 540 646 645','M40 182 84 380 208 594 230 727','M0 680 180 594 290 490 430 437 525 352 676 325 830 305 956 265','M300 727 388 695 510 682 600 666 646 645'];
const GRID=(()=>{let d='';for(let i=-14;i<34;i++)d+=`M${i*44} -20l210 780M-20 ${i*44}l1000 -260`;return d})();
function map(pins,o={}){
  const [x,y,w,h]=o.box||[0,0,956,727],u=o.u||1;
  return `<svg class="m" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Sample map of the Toronto area"><path d="${GRID}" stroke="#fff" stroke-width="2" fill="none"/><path d="M956 405 850 537 665 665 380 700 378 727 200 900H1200V200z" fill="#CADDE7"/>
  ${['#C79A3A" stroke-width="9','#F0C766" stroke-width="6'].map(s=>`<path d="${ROADS.join('')}" fill="none" stroke-linejoin="round" stroke="${s}"/>`).join('')}
  ${[['400',248,99],['404',616,99],['407',308,264],['401',526,355],['427',89,401],['DVP',676,456],['QEW',388,695]].map(([t,a,b])=>`<g transform="translate(${a} ${b}) scale(${u})"><rect x="-21" y="-13" width="42" height="26" rx="6" fill="#fff" stroke="#8A9992"/><text text-anchor="middle" y="5" font-size="14" font-weight="700">${t}</text></g>`).join('')}
  ${[['Vaughan',338,95],['Markham',760,30],['Toronto',547,567],['Scarborough',885,385],['Mississauga',70,690]].map(([t,a,b])=>`<text x="${a}" y="${b}" text-anchor="middle" font-size="${16*u}" fill="#52615A">${t}</text>`).join('')}
  ${o.route?`<path d="M${o.route.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#fff" stroke-width="${10*u}"/><path d="M${o.route.map(p=>p.join(' ')).join('L')}" fill="none" stroke="#0B5D3B" stroke-width="${6*u}"/>`:''}
  ${pins.map(([p,ic,bg,fg])=>`<g transform="translate(${p[0]} ${p[1]}) scale(${u})"><circle r="23" fill="${bg}" stroke="${bg==='#fff'?'#0B5D3B':'#fff'}" stroke-width="3"/><g transform="translate(-13 -13)" style="color:${fg}">${I(ic).replace('class="i"','width="26" height="26"')}</g></g>`).join('')}</svg><small>Sample map</small>`}
const PIN={truck:p=>[p,'std','#0B5D3B','#fff'],free:p=>[p,'std','#fff','#0B5D3B'],car:(p,i='car')=>[p,i,'#FFB21A','#13211B'],shop:p=>[p,'garage','#13211B','#fff']};
const lerp=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
/* Frames the given points so they all stay visible. */
const frame=ps=>{const xs=ps.map(p=>p[0]),ys=ps.map(p=>p[1]),w=Math.max(330,Math.max(...xs)-Math.min(...xs)+150,(Math.max(...ys)-Math.min(...ys)+130)*1.6),h=w/1.6;return{box:[(Math.max(...xs)+Math.min(...xs)-w)/2,(Math.max(...ys)+Math.min(...ys)-h)/2,w,h],u:w/440}};
/* Page runner: view() returns HTML, ACTS handle [data-a] clicks. */
const ACTS={reset(){S=seed();save();location.hash='';scrollTo(0,0);if(window.onReset)onReset();toast('Demo reset')}};
let view;
function render(top){const f=document.activeElement,id=f&&f.id,c=id&&f.selectionStart;$('#app').innerHTML=view();if(id){const e=document.getElementById(id);if(e){e.focus({preventScroll:true});if(c!=null)try{e.setSelectionRange(c,c)}catch{}}}if(top)scrollTo(0,0)}
function start(v){view=v;load();document.body.insertAdjacentHTML('beforeend','<div id="toast" role="status"></div>');
  document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;ACTS[b.dataset.a](b.dataset.v,b);});
  addEventListener('storage',e=>{if(e.key!==KEY)return;const t=/INPUT/.test(document.activeElement?.tagName||'');load();if(!t)render()});render()}
const DEMO=t=>`<div class="demo">${t} <button data-a="reset">Reset demo</button></div>`;
