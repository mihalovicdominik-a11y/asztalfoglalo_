document.addEventListener('DOMContentLoaded',()=>{
    const u=requireAuth();if(!u)return;
    initProfileNav();loadProfile();initSettings();initPassChange();initBookingTabs();
    const s=localStorage.getItem('profileSection');
    if(s){showSec(s);localStorage.removeItem('profileSection')}
});

function initProfileNav(){
    document.querySelectorAll('.sn[data-s]').forEach(l=>l.addEventListener('click',e=>{e.preventDefault();showSec(l.dataset.s)}));
}
function showSec(s){
    document.querySelectorAll('.sn').forEach(l=>l.classList.remove('active'));
    document.querySelectorAll('.psec').forEach(p=>p.classList.remove('active'));
    const link=document.querySelector(`.sn[data-s="${s}"]`);if(link)link.classList.add('active');
    const sec=document.getElementById('ps-'+s);if(sec)sec.classList.add('active');
}

function loadProfile(){
    const u=freshUser();
    document.getElementById('pName').textContent=`${u.lastName} ${u.firstName}`;
    const nm=document.getElementById('navName');if(nm)nm.textContent=u.firstName;
    const nh=document.getElementById('navHours');if(nh)nh.textContent=u.remainingHours||0;
    const roles={external:'Külső',team:'PEAC Csapattag',student:'PTE Hallgató',employee:'PTE Dolgozó'};
    document.getElementById('pRole').textContent=roles[u.role]||'Felhasználó';
    document.getElementById('sHours').textContent=u.remainingHours||0;
    const upcoming=(u.bookings||[]).filter(b=>b.status!=='cancelled'&&b.status!=='rejected'&&new Date(b.date)>=new Date());
    document.getElementById('sUpcoming').textContent=upcoming.length;
    document.getElementById('sTotal').textContent=(u.bookings||[]).length;

    // Active package
    const ap=document.getElementById('activePkg');
    if(u.activePackage&&u.remainingHours>0){
        const tot=u.activePackage.totalHours||u.activePackage.hours;
        const pct=Math.round((u.remainingHours/tot)*100);
        ap.innerHTML=`<div style="display:flex;align-items:center;gap:14px"><div style="text-align:center;min-width:60px"><div style="font-family:var(--font-h);font-size:32px;font-weight:700">${u.remainingHours}</div><div style="font-size:10px;color:var(--g500)">ÓRA</div></div><div style="flex:1"><strong>${u.activePackage.name||tot+' órás csomag'}</strong><div class="hours-bar"><div class="hours-bar-fill" style="width:${pct}%"></div></div><div style="font-size:10px;color:var(--g500);margin-top:4px">Felhasznált: ${tot-u.remainingHours}/${tot}</div></div></div>`;
    } else ap.innerHTML=`<p style="color:var(--g400);font-size:12px">Nincs aktív csomag. <a href="#" onclick="showSec('packages')" style="color:var(--black);font-weight:600">Vásároljon!</a></p>`;

    // Upcoming
    const ul=document.getElementById('upcomingList');
    const MO=['JAN','FEB','MÁR','ÁPR','MÁJ','JÚN','JÚL','AUG','SZE','OKT','NOV','DEC'];
    if(upcoming.length===0)ul.innerHTML='<p style="color:var(--g400);font-size:12px">Nincs közelgő foglalás.</p>';
    else ul.innerHTML=upcoming.slice(0,3).map(b=>{const d=new Date(b.date);return`<div class="bk-item"><div class="bk-date"><span class="bk-m">${MO[d.getMonth()]}</span><span class="bk-d">${d.getDate()}</span></div><div class="bk-info"><h4>${b.table}. asztal – ${b.time}</h4><p>${b.duration}ó · ${b.payType==='package'?'Csomagból':((b.amount||0).toLocaleString('hu-HU')+' Ft')}</p></div></div>`}).join('');

    renderBookings('upcoming',u);
    loadPackages(u);
    loadSettings(u);
}

function initBookingTabs(){
    document.querySelectorAll('.ft').forEach(t=>t.addEventListener('click',()=>{
        document.querySelectorAll('.ft').forEach(x=>x.classList.remove('active'));
        t.classList.add('active');renderBookings(t.dataset.f,freshUser());
    }));
}

function renderBookings(filter,u){
    const c=document.getElementById('bookingsList');
    const now=new Date();let bks=u.bookings||[];
    if(filter==='upcoming')bks=bks.filter(b=>b.status!=='cancelled'&&b.status!=='rejected'&&new Date(b.date)>=now);
    else if(filter==='past')bks=bks.filter(b=>b.status!=='cancelled'&&new Date(b.date)<now);
    else if(filter==='cancelled')bks=bks.filter(b=>b.status==='cancelled'||b.status==='rejected');
    const MO=['JAN','FEB','MÁR','ÁPR','MÁJ','JÚN','JÚL','AUG','SZE','OKT','NOV','DEC'];
    const ST={confirmed:'badge-ok',pending:'badge-pending',cancelled:'badge-cancel',rejected:'badge-reject'};
    const STL={confirmed:'Elfogadott',pending:'Függőben',cancelled:'Lemondott',rejected:'Elutasított'};
    if(!bks.length){c.innerHTML='<p style="color:var(--g400);font-size:12px;text-align:center;padding:16px">Nincs ilyen foglalás.</p>';return}
    c.innerHTML=bks.map(b=>{const d=new Date(b.date);const canAct=filter==='upcoming';
    return`<div class="bk-item"><div class="bk-date"><span class="bk-m">${MO[d.getMonth()]}</span><span class="bk-d">${d.getDate()}</span></div><div class="bk-info"><h4>${b.table}. asztal – ${b.time} <span class="badge ${ST[b.status]||'badge-pending'}">${STL[b.status]||b.status}</span></h4><p>${b.duration}ó · ${b.id} · ${b.payType==='package'?'Csomag':((b.amount||0).toLocaleString('hu-HU')+' Ft')}</p></div><div class="bk-actions">${canAct?`<button class="btn btn-sm btn-ghost" onclick="openModify('${b.id}')"><i class="fas fa-edit"></i></button><button class="btn btn-sm btn-primary" onclick="openCancel('${b.id}')"><i class="fas fa-times"></i></button>`:''}</div></div>`}).join('');
}

function openModify(id){
    const u=freshUser();const b=u.bookings.find(x=>x.id===id);if(!b)return;
    document.getElementById('modifyBody').innerHTML=`<p style="margin-bottom:12px"><strong>${b.id}</strong></p><div class="fg"><label>Új dátum</label><input type="date" id="mDate" value="${b.date}"></div><div class="fg"><label>Új időpont</label><input type="time" id="mTime" value="${b.time}"></div>`;
    document.getElementById('modifyFoot').innerHTML=`<button class="btn btn-ghost" onclick="closeM('modifyModal')">Mégsem</button><button class="btn btn-primary" onclick="doModify('${id}')">Mentés</button>`;
    document.getElementById('modifyModal').classList.add('open');
}
function doModify(id){
    const nd=document.getElementById('mDate').value,nt=document.getElementById('mTime').value;
    updateUser(u=>{const b=u.bookings.find(x=>x.id===id);if(b){b.date=nd;b.time=nt;b.status='pending'}});
    const u=freshUser();
    sendEmail(u.email,'Foglalás módosítva',`Foglalása (${id}) módosítva.\nÚj: ${nd} ${nt}`);
    notifyAdmin('modify',{id,name:`${u.lastName} ${u.firstName}`,changes:`→ ${nd} ${nt}`});
    closeM('modifyModal');loadProfile();toast('Módosítva!');
}

function openCancel(id){
    const u=freshUser();const b=u.bookings.find(x=>x.id===id);if(!b)return;
    document.getElementById('cancelBody').innerHTML=`<p>Biztosan lemondja?</p><div style="padding:10px;background:var(--g50);border-radius:8px;margin:10px 0;font-size:12px"><strong>${b.id}</strong><br>${b.date} · ${b.table}. asztal · ${b.time} (${b.duration}ó)</div><p style="font-size:11px;color:var(--g500)"><i class="fas fa-info-circle"></i> Csomag esetén az óra visszakerül.</p>`;
    document.getElementById('confirmCancelBtn').onclick=()=>doCancel(id);
    document.getElementById('cancelModal').classList.add('open');
}
function doCancel(id){
    updateUser(u=>{const b=u.bookings.find(x=>x.id===id);if(b){b.status='cancelled';if(b.payType==='package')u.remainingHours+=b.duration}});
    const u=freshUser();
    sendEmail(u.email,'Foglalás lemondva',`Foglalása (${id}) lemondva.`);
    notifyAdmin('cancel',{id,name:`${u.lastName} ${u.firstName}`});
    closeM('cancelModal');loadProfile();toast('Lemondva!');
}

function loadPackages(u){
    const cur=document.getElementById('curPkgCard');
    if(u.activePackage&&u.remainingHours>0){
        cur.innerHTML=`<div class="p-card-head"><h3>Aktív csomag</h3></div><div class="p-card-body"><strong>${u.activePackage.name||'Csomag'}</strong> – ${u.remainingHours} óra maradt</div>`;
    }else cur.innerHTML=`<div class="p-card-head"><h3>Aktív csomag</h3></div><div class="p-card-body"><p style="color:var(--g400);font-size:12px">Nincs aktív csomag.</p></div>`;

    const role=u.role;
    const isTeam=role==='team';
    const pkgs=[
        {h:5,price:isTeam?3500:6500,per:isTeam?'700':'1 300'},
        {h:10,price:isTeam?6000:11000,per:isTeam?'600':'1 100',pop:true},
        {h:20,price:isTeam?10000:18000,per:isTeam?'500':'900'}
    ];
    const grid=document.getElementById('pkgBuyGrid');
    if(grid)grid.innerHTML=pkgs.map(p=>`<div class="pkg-card${p.pop?' pop':''}">
        ${p.pop?'<div class="pop-tag">Népszerű</div>':''}
        <h4>${p.h} órás csomag</h4>
        <div class="pkg-price">${p.price.toLocaleString('hu-HU')} Ft</div>
        <span class="pkg-sub">${p.per} Ft/óra</span>
        <button class="btn ${p.pop?'btn-primary':'btn-outline'} btn-block btn-sm" onclick="buyPkg(${p.h},${p.price})">Vásárlás</button>
    </div>`).join('');

    const hist=document.getElementById('pkgHistory');
    if(hist){
        const h=u.packageHistory||[];
        hist.innerHTML=h.length?h.map(x=>`<tr><td>${x.date}</td><td>${x.name}</td><td>${x.price.toLocaleString('hu-HU')} Ft</td><td><span class="badge badge-ok">Kifizetve</span></td></tr>`).join(''):'<tr><td colspan="4" style="text-align:center;color:var(--g400)">Nincs előzmény.</td></tr>';
    }
}

function buyPkg(hours,price){
    if(!confirm(`Megvásárolja a ${hours} órás csomagot (${price.toLocaleString('hu-HU')} Ft)?`))return;
    updateUser(u=>{
        u.remainingHours=(u.remainingHours||0)+hours;
        u.activePackage={name:`${hours} órás csomag`,hours,totalHours:hours,price,at:new Date().toISOString()};
        if(!u.packageHistory)u.packageHistory=[];
        u.packageHistory.push({date:new Date().toISOString().split('T')[0],name:`${hours} órás csomag`,price,status:'paid'});
    });
    const u=freshUser();
    sendEmail(u.email,'Csomag megvásárolva',`${hours} órás csomag megvásárolva (${price} Ft).`);
    notifyAdmin('package',{name:`${u.lastName} ${u.firstName}`,pkg:`${hours} óra`,price});
    loadProfile();toast(`${hours} órás csomag megvásárolva!`);
}

function loadSettings(u){
    document.getElementById('sLast').value=u.lastName;
    document.getElementById('sFirst').value=u.firstName;
    document.getElementById('sEmail').value=u.email;
    document.getElementById('sPhone').value=u.phone;
    const roles={external:'Külső',team:'PEAC Csapattag',student:'PTE Hallgató',employee:'PTE Dolgozó'};
    document.getElementById('sRole').value=roles[u.role]||u.role;
    document.getElementById('sBillName').value=u.billingName||'';
    document.getElementById('sBillAddr').value=u.billingAddress||'';
}

function initSettings(){
    const f=document.getElementById('settingsForm');
    if(f)f.addEventListener('submit',e=>{
        e.preventDefault();
        updateUser(u=>{
            u.lastName=document.getElementById('sLast').value;
            u.firstName=document.getElementById('sFirst').value;
            u.phone=document.getElementById('sPhone').value;
            u.billingName=document.getElementById('sBillName').value;
            u.billingAddress=document.getElementById('sBillAddr').value;
        });
        loadProfile();toast('Mentve!');
    });
}

function initPassChange(){
    const f=document.getElementById('passForm');
    if(f)f.addEventListener('submit',e=>{
        e.preventDefault();
        const cur=document.getElementById('curPass').value;
        const n1=document.getElementById('newPass').value;
        const n2=document.getElementById('newPass2').value;
        const u=freshUser();
        if(cur!==u.password){alert('Hibás jelenlegi jelszó!');return}
        if(n1!==n2){alert('Az új jelszavak nem egyeznek!');return}
        updateUser(x=>{x.password=n1});
        f.reset();toast('Jelszó módosítva!');
    });
}

function closeM(id){document.getElementById(id).classList.remove('open')}