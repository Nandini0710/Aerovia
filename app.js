const $ = selector => document.querySelector(selector);
const paths = {
 heart:'M12 21 3 12C-3 4 7 0 12 7 17 0 27 4 21 12Z',
 pin:'M12 22S4 14 4 10a8 8 0 1 1 16 0q0 5-8 12ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 date:'M3 5h18v16H3zM7 2v6m10-6v6M3 11h18',
 people:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M3 21a8 7 0 0 1 16 0M18 5q5 3 0 6m1 3q4 2 3 7',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 moon:'M21 14A9 9 0 0 1 10 3Q7 16 21 14Z'
};
function icon(key){
 return '<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
}
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
$('#heart').innerHTML=icon('heart');
const trips=[
 ['The Dolomites','Italy','Mountains',6,84900,'Follow alpine trails to still lakes and timber cabins beneath the peaks of northern Italy.','Lago di Braies, a guided ridge walk and two nights in Cortina.'],
 ['Maldives','Maldives','Beach',4,68900,'Spend slow mornings on white sand and snorkel through bright coral gardens.','A lagoon cruise, a guided reef swim and a beach dinner.'],
 ['Kyoto','Japan','Culture',5,79400,'Wander lantern-lit lanes, quiet temple gardens and the bamboo paths of Arashiyama.','A Gion walk, a tea ceremony and a day in Arashiyama.'],
 ['Santorini','Greece','Beach',5,84900,'Explore whitewashed villages above the blue Aegean.','An Oia sunset walk, caldera cruise and swim at Perissa.'],
 ['Cinque Terre','Italy','Culture',4,61900,'Trace the Ligurian coast between colourful fishing villages.','Village rail passes, a pesto workshop and a harbour walk.'],
 ['Lake Braies','Italy','Mountains',3,42500,'Slow down beside a mountain lake in South Tyrol.','A lakeside hike, a rowing session and a picnic in the valley.'],
 ['Bali','Indonesia','Culture',5,48900,'Discover island temples, rice terraces and coastal sunsets.','An Ubud tour, a cooking class and sunset at Tanah Lot.']
];
const money=n=>'₹'+n.toLocaleString('en-IN');
const options=Array.from({length:8},(_,i)=>'<option value="'+(i+1)+'">'+(i+1)+' traveller'+(i?'s':'')+'</option>').join('');
$('#guests').innerHTML=options;
$('#places').innerHTML=[...new Set(trips.flatMap(t=>t.slice(0,2)))].map(v=>'<option value="'+v+'"></option>').join('');
function today(){
 const now=new Date();
 return new Date(now-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
}
$('#date').min=today();
function read(key,fallback){
 try{return JSON.parse(localStorage.getItem('aerovia-'+key))??fallback}catch{return fallback}
}
function save(key,value){
 try{localStorage.setItem('aerovia-'+key,JSON.stringify(value))}catch{alert('Browser storage is disabled. Changes will last for this page only.')}
}
let slide=0, filter='All', term='',saved=read('saved',[]), bookings=read('trips',[]);
function theme(dark){
 document.body.classList.toggle('dark',dark);
 $('#theme').innerHTML=dark?'☀ Light':icon('moon');
}
theme(read('dark',false));
$('#theme').onclick=()=>{const dark=!document.body.classList.contains('dark');theme(dark);save('dark',dark)};
function feature(n){
 slide=(n+3)%3;
 const t=trips[slide];
 $('header').style.setProperty('--image','url('+slide+'.jpg)');
 $('#country').textContent=t[1]+' · '+t[3]+' days';
 $('#title').textContent=t[0];
 $('#tagline').textContent=t[5];
 $('#number').textContent='0'+(slide+1);
 $('i').style.setProperty('--progress',(slide+1)*100/3+'%');
}

// Each entry matches its destination and the number of days in the trip.
const routes = [
 ['Arrive in Cortina and stroll the old town','Walk the shores of Lago di Braies','Hike a ridge with a local guide','Ride the cable car to the viewpoints','Picnic in a mountain meadow','A final espresso and departure'],
 ['Arrive by boat and settle in','Snorkel the reef with a guide','Cruise the lagoon and dine on the beach','Sunrise swim and departure'],
 ['Explore the lanes of Gion','Join a tea ceremony','Walk through Arashiyama bamboo grove','Visit a temple garden','Breakfast at Nishiki Market and departure'],
 ['Check in overlooking the caldera','Walk through Oia at sunset','Sail around the caldera','Swim at Perissa beach','Bakery stop and departure'],
 ['Explore the harbour at Riomaggiore','Ride the village train to Vernazza','Make pesto in a local kitchen','Morning in Manarola and departure'],
 ['Arrive and stroll by the lake','Row across the lake and picnic in the valley','Sunrise walk and departure'],
 ['Settle into Ubud','Explore the rice terraces','Cook a Balinese lunch','Watch sunset at Tanah Lot','Morning market and departure']
];
let compared=[], lastPick=-1, toastTimer;
function note(message){
 const box=$('#toast');
 box.textContent=message;
 box.classList.add('visible');
 clearTimeout(toastTimer);
 toastTimer=setTimeout(()=>box.classList.remove('visible'),2200);
}
function surprise(){
 const choices=trips.map((_,i)=>i).filter(i=>i!==lastPick);
 lastPick=choices[Math.floor(Math.random()*choices.length)];
 details(lastPick);
}
function selectFilter(value){filter=value;render()}
function resetAll(){
 $('#budget').value=85000;
 $('#sort').value=0;
 term=$('#place').value='';
 selectFilter('All');
}
function savedOnly(){
 resetAll();selectFilter('Saved');$('#discover').scrollIntoView();
}
function toggle(i){
 const adding=!saved.includes(i);
 saved=adding?[...saved,i]:saved.filter(x=>x!==i);
 save('saved',saved);render();
 note(adding?'♥  '+trips[i][0]+' saved':'Removed from saved trips');
 const btn=$('#heart'+i);
 if(btn){btn.focus({preventScroll:true});if(adding)btn.classList.add('pop')}
}
$('#search').onsubmit=e=>{
 e.preventDefault();filter='All';term=$('#place').value.trim().toLowerCase();
 render();$('#discover').scrollIntoView();
};
$('#budget').oninput=$('#sort').onchange=render;
function render(){
 const cap=Number($('#budget').value);
 $('#limit').textContent=cap===85000?'Any':money(cap);
 $('#count').textContent=saved.length||'';
 $('#heading').textContent=filter==='Saved'?'Saved escapes':term?'Search results':'Popular escapes';
 $('#filters').innerHTML=['All','Beach','Mountains','Culture'].map(v=>
  `<button class="${filter===v?'chosen':''}" onclick="selectFilter('${v}')">${v}</button>`).join('');
 const results=trips.map((t,i)=>i).filter(i=>{
  const [name,country,category,days,price]=trips[i];
  const group=filter==='Saved'?saved.includes(i):filter==='All'||filter===category;
  return price<=cap && group && [name,country,category].some(s=>s.toLowerCase().includes(term));
 });
 const order=Number($('#sort').value);
 if(order)results.sort((a,b)=>trips[a][order]-trips[b][order]);
 $('#matches').textContent=results.length+(results.length===1?' trip':' trips');
 $('#cards').innerHTML=results.map(card).join('')||
 '<div><p>No trips here yet. Try another budget or save a trip with the heart.</p><button class="lime" onclick="resetAll()">See all trips</button></div>';
 const tray=$('#tray');
 tray.hidden=!compared.length;
 tray.innerHTML=`<button onclick="compareTrips()">${compared.length===2?'Compare trips ↗':'Choose another trip · 1/2'}</button><button aria-label="Clear comparison" onclick="compared=[];render()">×</button>`;
}
function card(i){
 const [name,country,category,days,price]=trips[i];
 const liked=saved.includes(i), chosen=compared.includes(i);
 return `<figure class="col-12 col-md-6 col-lg-4"><div style="position:relative">
 <button class="photo" onclick="details(${i})"><img loading="lazy" src="${i}.jpg" alt="Explore ${name}"><span class="badge">${days} days</span></button>
 <button id="heart${i}" class="like ${liked?'on':''}" aria-label="Save ${name}" aria-pressed="${liked}" onclick="toggle(${i})">${icon('heart')}</button></div>
 <div class="meta">${country} · ${category}<strong>${money(price)} / person</strong></div>
 <div class="line"><button onclick="details(${i})"><h3>${name}</h3></button>
 <button class="pick" aria-pressed="${chosen}" onclick="pick(${i})">${chosen?'✓ Added':'+ Compare'}</button></div></figure>`;
}
function pick(i){
 if(compared.includes(i))compared=compared.filter(n=>n!==i);
 else if(compared.length===2)return note('Remove one trip to compare another');
 else compared.push(i);
 render();
 if(compared.length===2)compareTrips();
}
function compareTrips(){
 if(compared.length<2)return note('Tap + Compare on a second destination');
 const people=Number($('#guests').value);
 openPanel(`<h3>Side by side</h3><p>Totals for ${people} travelling</p><div class="duo">${compared.map(i=>{
  const [name,country,type,days,price]=trips[i];
  return `<div><img src="${i}.jpg" alt=""><b>${name}</b><p>${country}<br>${type} · ${days} days<br>${money(price)} each</p><p>Total<br><b>${money(price*people)}</b></p><button class="solid" onclick="details(${i})">View trip</button></div>`;
 }).join('')}</div>`);
}
const modal=$('dialog');
function openPanel(html){
 $('article').innerHTML=html;
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;
}
function details(i){
 const [name,country,category,days,price,desc,plan]=trips[i];
 openPanel(`<img src="${i}.jpg" alt=""><h3>${name}</h3><p>${days} days · ${money(price)} per person</p>
 <p>${plan} Includes accommodation and breakfast. Flights excluded.</p>
 <details><summary>See your ${days}-day itinerary</summary>${routes[i].map((stop,d)=>`<p><b>Day ${d+1}</b> · ${stop}</p>`).join('')}</details>
 <form id="booking"><label>Departure<input id="start" type="date" required min="${today()}"></label>
 <label>Travellers<select id="group">${options}</select></label>
 <p>Demo only · No charge or real reservation.</p><button class="solid" id="total"></button></form>`);
 $('#start').value=$('#date').value;
 $('#group').value=$('#guests').value;
 const update=()=>$('#total').textContent='Book trip · '+money(price*Number($('#group').value));
 $('#group').onchange=update;update();
 $('#booking').onsubmit=e=>{
  e.preventDefault();
  const date=$('#start').value,people=Number($('#group').value);
  if(bookings.some(b=>b.i===i&&b.date===date))return showTrips('Already saved for that date');
  bookings.unshift({i,date,people,packed:[]});save('trips',bookings);
  showTrips('Your trip is saved!');
  $('article').insertAdjacentHTML('afterbegin','<div class="spark" aria-hidden="true">✦　✧　✈　✧　✦</div>');
 };
}
function removeTrip(index){
 bookings.splice(index,1);save('trips',bookings);showTrips();
}
function packing(i){
 const extra={Beach:'Swimwear',Mountains:'Walking boots',Culture:'Walking shoes'};
 return ['Travel documents','Phone charger','Sunscreen',extra[trips[i][2]],'Reusable bottle'];
}
function pack(index,k,checked){
 const b=bookings[index];
 const set=new Set(b.packed);
 if(checked)set.add(k);else set.delete(k);
 b.packed=[...set];save('trips',bookings);
 $('#packed'+index).textContent=set.size+'/'+packing(b.i).length;
}
function downloadPlan(index){
 const {i,date,people,packed=[]}=bookings[index];
 const lines=['AEROVIA | Demo itinerary',trips[i][0]+' · '+date,people+' travelling · '+money(people*trips[i][4]),'Accommodation and breakfast included. Flights excluded.','',
 ...routes[i].map((s,d)=>'Day '+(d+1)+' — '+s),'','Packing list',...packing(i).map((s,k)=>(packed.includes(k)?'[x] ':'[ ] ')+s),'','Demo only. No reservation was made.'];
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
 a.download='Aerovia-'+date+'.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000);
}
function showTrips(title='My trips'){
 openPanel(`<h3>${title}</h3><p>bookings · Saved on this device</p>`+
 (bookings.map(({i,date,people,packed=[]},index)=>{
  const left=(Date.parse(date)-Date.parse(today()))/86400000;
  return `<div class="ticket"><div class="line"><b>${trips[i][0]}</b><small>${left<0?'Past departure':left===0?'Today':left===1?'Tomorrow':left+' days to go'}</small></div>
  <p>${date} · ${people} travelling · ${money(people*trips[i][4])}</p>
  <details><summary>Packing list · <span id="packed${index}">${packed.length}/${packing(i).length}</span></summary>
  ${packing(i).map((s,k)=>`<label><input type="checkbox" ${packed.includes(k)?'checked':''} onchange="pack(${index},${k},this.checked)">${s}</label>`).join('')}</details>
  <div class="line"><button onclick="downloadPlan(${index})">Download plan ↓</button><button onclick="removeTrip(${index})">Remove</button></div></div>`;
 }).join('')||'<p>Your first trip will appear here.</p>')+
 `<button class="solid" onclick="modal.close();resetAll();document.querySelector('#discover').scrollIntoView()">Browse trips</button>`);
}
feature(0);render();
