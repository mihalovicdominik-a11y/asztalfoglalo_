document.addEventListener('DOMContentLoaded',()=>{
    const u=requireAuth();if(!u)return;initBooking(u);
});

let calDate=new Date();
const BS={date:null,table:null,time:null,dur:1};

function getPrices(role){
    const t=role==='team';
    return{1:t?800:1500,2:t?1400:2500,3:t?2000:4000};
}

function initBooking(u){
    const f=freshUser();
    const nm=document.getElementById('bNavName');if(nm)nm.textContent=f.firstName;
    const nh=document.getElementById('bNavHours');if(nh)nh.textContent=f.remainingHours||0;
    document.getElementById('bRemHours').textContent=f.remainingHours||0;

    initCal();initRoom();initSteps();initDur();initConfirm();
    const t=document.getElementById('navToggle'),m=document.getElementById('navMenu');
    if(t&&m)t.addEventListener('click',()=>m.classList.toggle('open'));
}

function initCal(){
    renderCal();
    document.getElementById('calPrev').addEventListener('click',()=>{calDate.setMonth(calDate.getMonth()-1);renderCal()});
    document.getElementById('calNext').addEventListener('click',()=>{calDate.setMonth(calDate.getMonth()+1);renderCal()});
}

function renderCal(){
    const MN=['Január','Február','Március','Április','Május','Június','Július','Augusztus','Szeptember','Október','November','December'];
    const y=calDate.getFullYear(),m=calDate.getMonth();
    document.getElementById('calTitle').textContent=`${MN[m]} ${y}`;
    const first=new Date(y,m,1),last=new Date(y,m+1,0),start=(first.getDay()+6)%7;
    const today=new Date();today.setHours(0,0,0,0);
    const g=document.getElementById('calGrid');g.innerHTML='';
    const pl=new Date(y,m,0).getDate();
    for(let i=start-1;i>=0;i--){const d=document.createElement('div');d.className='cal-day oth dis';d.textContent=pl-i;g.appendChild(d)}
    for(let day=1;day<=last.getDate();day++){
        const d=document.createElement('div');d.className='cal-day';d.textContent=day;
        const dt=new Date(y,m,day),ds=fmt(dt);
        if(dt.getTime()===today.getTime())d.classList.add('today');
        if(dt<today)d.classList.add('dis');
        else d.addEventListener('click',()=>pickDate(ds,d));
        if(BS.date===ds)d.classList.add('sel');
        g.appendChild(d);
    }
    for(let i=1;g.children.length<42;i++){const d=document.createElement('div');d.className='cal-day oth dis';d.textContent=i;g.appendChild(d)}
}

function pickDate(ds,el){
    BS.date=ds;BS.time=null;
    document.querySelectorAll('.cal-day').forEach(d=>d.classList.remove('sel'));el.classList.add('sel');
    const dt=new Date(ds);
    const DN=['Vasárnap','Hétfő','Kedd','Szerda','Csütörtök','Péntek','Szombat'];
    const MN=['jan.','feb.','már.','ápr.','máj.','jún.','júl.','aug.','sze.','okt.','nov.','dec.'];
    document.getElementById('selDate').innerHTML=`<i class="fas fa-calendar-check"></i> <strong>${dt.getFullYear()}. ${MN[dt.getMonth()]} ${dt.getDate()}.</strong> (${DN[dt.getDay()]})`;
    renderRoom();checkS1();
}

function initRoom(){renderRoom()}
function renderRoom(){
    const g=document.getElementById('roomGrid');g.innerHTML='';
    for(let i=1;i<=8;i++){
        const c=document.createElement('div');c.className='t-cell avail';
        c.innerHTML=`<span class="t-num">${i}</span><span class="t-st">Szabad</span>`;
        c.addEventListener('click',()=>pickTable(i,c));
        if(BS.table===i){c.className='t-cell sel';c.querySelector('.t-st').textContent='Kiválasztott'}
        g.appendChild(c);
    }
}
function pickTable(id){BS.table=id;BS.time=null;renderRoom();checkS1()}
function checkS1(){document.getElementById('toS2').disabled=!(BS.date&&BS.table)}

function initSteps(){
    document.getElementById('toS2').addEventListener('click',()=>goStep(2));
    document.getElementById('backS1').addEventListener('click',()=>goStep(1));
    document.getElementById('toS3').addEventListener('click',()=>goStep(3));
    document.getElementById('backS2').addEventListener('click',()=>goStep(2));
}
function goStep(n){
    document.querySelectorAll('.bstep').forEach(s=>s.classList.remove('active'));
    document.getElementById('bstep'+n).classList.add('active');
    document.querySelectorAll('.step').forEach(s=>{const sn=+s.dataset.step;s.classList.remove('active','done');if(sn===n)s.classList.add('active');if(sn<n)s.classList.add('done')});
    if(n===2)renderSlots();if(n===3)renderSummary();
    scrollTo({top:120,behavior:'smooth'});
}

function initDur(){
    document.querySelectorAll('.dur').forEach(b=>b.addEventListener('click',()=>{
        document.querySelectorAll('.dur').forEach(x=>x.classList.remove('active'));b.classList.add('active');
        BS.dur=+b.dataset.d;BS.time=null;document.getElementById('toS3').disabled=true;renderSlots();
    }));
}

function renderSlots(){
    const g=document.getElementById('slotsGrid');g.innerHTML='';
    const dt=new Date(BS.date);
    const DN=['V','H','K','Sz','Cs','P','Szo'];
    document.getElementById('slotDate').textContent=`${BS.date} (${DN[dt.getDay()]})`;
    document.getElementById('slotTable').textContent=`${BS.table}. asztal`;
    const isW=dt.getDay()===0||dt.getDay()===6;
    let slots=[];
    if(isW){for(let h=8;h<=20;h++)for(let m=0;m<60;m+=30){if(h===20&&m>0)continue;slots.push(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`)}}
    else{[[7.5,9],[9,12],[12,14.5],[16.5,19.5],[19.5,21.5]].forEach(([s,e])=>{for(let t=s;t<e;t+=.5){if(t+BS.dur<=e){const h=Math.floor(t),m=(t%1)*60;slots.push(`${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`)}}})}
    const u=freshUser();const pr=getPrices(u.role);
    const hasPkg=u.remainingHours>=BS.dur;const price=hasPkg?0:(pr[BS.dur]||BS.dur*1500);
    slots.forEach(time=>{
        const el=document.createElement('div');el.className='slot';
        const eh=+time.split(':')[0]+BS.dur;
        el.innerHTML=`<div class="slot-t">${time}–${String(eh).padStart(2,'0')}:${time.split(':')[1]}</div><div class="slot-p">${hasPkg?'Csomag':price.toLocaleString('hu-HU')+' Ft'}</div>`;
        el.addEventListener('click',()=>{BS.time=time;document.querySelectorAll('.slot').forEach(s=>s.classList.remove('sel'));el.classList.add('sel');document.getElementById('toS3').disabled=false});
        g.appendChild(el);
    });
    if(!slots.length)g.innerHTML='<div style="grid-column:1/-1;text-align:center;padding:30px;color:var(--g400)">Nincs elérhető időpont.</div>';
}

function renderSummary(){
    const d=new Date(BS.date);
    const MN=['jan.','feb.','már.','ápr.','máj.','jún.','júl.','aug.','sze.','okt.','nov.','dec.'];
    document.getElementById('sumDetails').innerHTML=`
        <div class="sum-item"><span class="lbl">Dátum</span><span class="val">${d.getFullYear()}. ${MN[d.getMonth()]} ${d.getDate()}.</span></div>
        <div class="sum-item"><span class="lbl">Asztal</span><span class="val">${BS.table}. asztal</span></div>
        <div class="sum-item"><span class="lbl">Időpont</span><span class="val">${BS.time}–${String(+BS.time.split(':')[0]+BS.dur).padStart(2,'0')}:${BS.time.split(':')[1]}</span></div>
        <div class="sum-item"><span class="lbl">Időtartam</span><span class="val">${BS.dur} óra</span></div>`;
    const u=freshUser();const pr=getPrices(u.role);
    const hasPkg=u.remainingHours>=BS.dur;
    document.getElementById('payChoice').innerHTML=hasPkg?
        `<div class="pay-opt active"><label><input type="radio" name="pay" value="package" checked> Csomagból (${u.remainingHours} óra elérhető)</label></div><div class="pay-opt"><label><input type="radio" name="pay" value="card"> Bankkártyás fizetés</label></div>`:
        `<div class="pay-opt active"><label><input type="radio" name="pay" value="card" checked> Bankkártyás fizetés</label></div>`;
    document.querySelectorAll('.pay-opt').forEach(o=>o.addEventListener('click',()=>{document.querySelectorAll('.pay-opt').forEach(x=>x.classList.remove('active'));o.classList.add('active');o.querySelector('input').checked=true;updatePrice()}));
    updatePrice();
    document.getElementById('addPaddle').onchange=updatePrice;
    document.getElementById('addBalls').onchange=updatePrice;
}

function updatePrice(){
    const u=freshUser();const pr=getPrices(u.role);
    const pay=document.querySelector('input[name=pay]:checked')?.value||'card';
    const isPkg=pay==='package';
    const base=isPkg?0:(pr[BS.dur]||BS.dur*1500);
    let extras=0;
    if(document.getElementById('addPaddle')?.checked)extras+=500;
    if(document.getElementById('addBalls')?.checked)extras+=300;
    let html=`<div class="price-line"><span>Asztal (${BS.dur}ó)</span><span>${isPkg?'Csomagból':base.toLocaleString('hu-HU')+' Ft'}</span></div>`;
    if(document.getElementById('addPaddle')?.checked)html+=`<div class="price-line"><span>Ütőbérlés</span><span>500 Ft</span></div>`;
    if(document.getElementById('addBalls')?.checked)html+=`<div class="price-line"><span>Labda</span><span>300 Ft</span></div>`;
    html+=`<div class="total-line"><span>Összesen</span><span>${(base+extras).toLocaleString('hu-HU')} Ft${isPkg?' + csomag':''}</span></div>`;
    document.getElementById('sumPrice').innerHTML=html;
}

function initConfirm(){
    document.getElementById('confirmBtn').addEventListener('click',doBook);
}

function doBook(){
    const btn=document.getElementById('confirmBtn');btn.disabled=true;
    btn.innerHTML='<i class="fas fa-spinner fa-spin"></i> Feldolgozás...';
    setTimeout(()=>{
        const u=freshUser();const pr=getPrices(u.role);
        const pay=document.querySelector('input[name=pay]:checked')?.value||'card';
        const isPkg=pay==='package';
        const id='PEAC-'+Date.now().toString(36).toUpperCase();
        const booking={
            id,date:BS.date,table:BS.table,time:BS.time,duration:BS.dur,
            payType:isPkg?'package':'card',
            amount:isPkg?0:(pr[BS.dur]||BS.dur*1500),
            status:'pending',
            createdAt:new Date().toISOString(),
            extras:{paddle:document.getElementById('addPaddle')?.checked,balls:document.getElementById('addBalls')?.checked}
        };
        updateUser(x=>{
            if(!x.bookings)x.bookings=[];x.bookings.push(booking);
            if(isPkg)x.remainingHours-=BS.dur;
        });
        const fu=freshUser();
        sendEmail(fu.email,'Foglalás visszaigazolás',`Kedves ${fu.firstName}!\n\nFoglalása rögzítve.\nAzonosító: ${id}\nDátum: ${BS.date}\nAsztal: ${BS.table}\nIdőpont: ${BS.time} (${BS.dur}ó)\n\nÜdvözlettel,\nPEAC Asztalitenisz`);
        notifyAdmin('booking',{id,name:`${fu.lastName} ${fu.firstName}`,table:BS.table,date:BS.date,time:`${BS.time} (${BS.dur}ó)`,amount:isPkg?'Csomag':booking.amount+' Ft'});

        document.querySelectorAll('.bstep').forEach(s=>s.classList.remove('active'));
        document.querySelectorAll('.step').forEach(s=>s.classList.add('done'));
        const ok=document.getElementById('bstepOk');ok.style.display='block';ok.classList.add('active');
        document.getElementById('bookId').textContent=id;
        scrollTo({top:120,behavior:'smooth'});
    },1500);
}

function fmt(d){return`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}