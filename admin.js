document.addEventListener('DOMContentLoaded',()=>{
    initAdminLogin();initAdminNav();initAdminSections();
});

function initAdminLogin(){
    const f=document.getElementById('aLoginForm');
    if(f)f.addEventListener('submit',e=>{
        e.preventDefault();
        if(document.getElementById('aUser').value==='admin'&&document.getElementById('aPass').value==='admin123'){
            document.getElementById('aLogin').style.display='none';
            document.getElementById('aShell').style.display='grid';
            loadDash();
        }else{const err=document.getElementById('aLoginErr');err.textContent='Hibás adatok!';err.classList.add('show');setTimeout(()=>err.classList.remove('show'),3000)}
    });
    document.getElementById('aLogout')?.addEventListener('click',()=>{
        document.getElementById('aShell').style.display='none';
        document.getElementById('aLogin').style.display='flex';
    });
    document.getElementById('mobToggle')?.addEventListener('click',()=>document.getElementById('aSide').classList.toggle('open'));
}

function initAdminNav(){
    const titles={dash:'Irányítópult',bookings:'Foglalások',tables:'Asztalok',blocks:'Letiltások',events:'Események',users:'Felhasználók',packages:'Csomagok',stats:'Statisztikák',settings:'Beállítások'};
    document.querySelectorAll('.an[data-s]').forEach(l=>l.addEventListener('click',e=>{
        e.preventDefault();const s=l.dataset.s;
        document.querySelectorAll('.an').forEach(x=>x.classList.remove('active'));l.classList.add('active');
        document.querySelectorAll('.asec').forEach(x=>x.classList.remove('active'));
        document.getElementById('as-'+s)?.classList.add('active');
        document.getElementById('aTitle').textContent=titles[s]||s;
        document.getElementById('aSide').classList.remove('open');
    }));
}

function initAdminSections(){
    // Bookings filter
    ['bSearch','bFilter','bDateFilter'].forEach(id=>{
        document.getElementById(id)?.addEventListener('input',renderAdminBookings);
        document.getElementById(id)?.addEventListener('change',renderAdminBookings);
    });
    // Block form
    document.getElementById('blockForm')?.addEventListener('submit',e=>{
        e.preventDefault();
        const blocks=JSON.parse(localStorage.getItem('peac_blocks')||'[]');
        blocks.push({id:Date.now(),table:document.getElementById('blkTable').value==='all'?'Összes':document.getElementById('blkTable').value+'.',date:document.getElementById('blkDate').value,start:document.getElementById('blkStart').value,end:document.getElementById('blkEnd').value,reason:document.getElementById('blkReason').value,note:document.getElementById('blkNote').value,recur:document.getElementById('blkRecur').checked});
        localStorage.setItem('peac_blocks',JSON.stringify(blocks));
        document.getElementById('blockForm').reset();renderBlocks();toast('Letiltás hozzáadva!');
    });
    // Event form
    document.getElementById('eventForm')?.addEventListener('submit',e=>{
        e.preventDefault();
        const evs=JSON.parse(localStorage.getItem('peac_events')||'[]');
        evs.push({name:document.getElementById('evName').value,cat:document.getElementById('evCat').value,date:document.getElementById('evDate').value,time:document.getElementById('evTime').value,desc:document.getElementById('evDesc').value});
        localStorage.setItem('peac_events',JSON.stringify(evs));
        document.getElementById('eventForm').reset();renderEvents();toast('Esemény hozzáadva!');
    });
    // Table occupancy
    document.getElementById('occForm')?.addEventListener('submit',e=>{e.preventDefault();toast('Asztal státusz frissítve!')});
}

function loadDash(){
    const users=getUsers();const allBookings=users.flatMap(u=>u.bookings||[]);
    document.getElementById('dBookings').textContent=allBookings.filter(b=>b.date===new Date().toISOString().split('T')[0]).length;
    document.getElementById('dRevenue').textContent=allBookings.filter(b=>b.date===new Date().toISOString().split('T')[0]).reduce((s,b)=>s+(b.amount||0),0).toLocaleString('hu-HU')+' Ft';
    document.getElementById('dUsers').textContent=users.length;

    // Recent
    const recent=allBookings.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).slice(0,5);
    const ST={confirmed:'badge-ok',pending:'badge-pending',cancelled:'badge-cancel',rejected:'badge-reject'};
    const STL={confirmed:'Elfogadott',pending:'Függőben',cancelled:'Lemondott',rejected:'Elutasított'};
    document.getElementById('dRecent').innerHTML=recent.map(b=>{
        const user=users.find(u=>(u.bookings||[]).find(x=>x.id===b.id));
        const name=user?`${user.lastName} ${user.firstName}`:'?';
        return`<tr><td><code>${b.id}</code></td><td>${name}</td><td>${b.table}.</td><td>${b.date}</td><td>${b.time}</td><td><span class="badge ${ST[b.status]||'badge-pending'}">${STL[b.status]||b.status}</span></td><td><button class="btn btn-sm btn-ghost" onclick="viewBooking('${b.id}')"><i class="fas fa-eye"></i></button></td></tr>`}).join('');

    // Room
    const rv=document.getElementById('dRoom');
    rv.innerHTML='';for(let i=1;i<=8;i++){const s=['free','busy','free','free','free','busy','free','free'][i-1];const sl={free:'Szabad',busy:'Foglalt',inuse:'Használatban'};rv.innerHTML+=`<div class="rv ${s}">${i}. asztal<br><small>${sl[s]}</small></div>`}

    renderAdminBookings();renderBlocks();renderEvents();renderUsers();renderAdminPkgs();renderStats();renderAdminTables();
}

function renderAdminBookings(){
    const users=getUsers();const allBookings=[];
    users.forEach(u=>(u.bookings||[]).forEach(b=>allBookings.push({...b,user:u})));
    let filtered=[...allBookings];
    const search=(document.getElementById('bSearch')?.value||'').toLowerCase();
    const status=document.getElementById('bFilter')?.value||'all';
    const date=document.getElementById('bDateFilter')?.value||'';
    if(search)filtered=filtered.filter(b=>(b.user.lastName+' '+b.user.firstName).toLowerCase().includes(search)||b.user.email.toLowerCase().includes(search)||b.id.toLowerCase().includes(search));
    if(status!=='all')filtered=filtered.filter(b=>b.status===status);
    if(date)filtered=filtered.filter(b=>b.date===date);
    const ST={confirmed:'badge-ok',pending:'badge-pending',cancelled:'badge-cancel',rejected:'badge-reject'};
    const STL={confirmed:'Elfogadott',pending:'Függőben',cancelled:'Lemondott',rejected:'Elutasított'};
    const RL={external:'Külső',team:'Csapat',student:'Hallgató',employee:'Dolgozó'};
    document.getElementById('aBookings').innerHTML=filtered.sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt)).map(b=>`<tr>
        <td><code>${b.id}</code></td><td>${b.user.lastName} ${b.user.firstName}</td><td>${b.user.email}</td><td>${b.table}.</td><td>${b.date}</td><td>${b.time} (${b.duration}ó)</td>
        <td><span class="badge ${b.user.role==='team'?'badge-team':'badge-ok'}">${RL[b.user.role]||b.user.role}</span></td>
        <td>${b.payType==='package'?'Csomag':(b.amount||0).toLocaleString('hu-HU')+' Ft'}</td>
        <td><span class="badge ${ST[b.status]||'badge-pending'}">${STL[b.status]||b.status}</span></td>
        <td>
            ${b.status==='pending'?`<button class="btn btn-sm btn-primary" onclick="adminAction('${b.user.id}','${b.id}','confirm')"><i class="fas fa-check"></i></button><button class="btn btn-sm btn-ghost" onclick="adminAction('${b.user.id}','${b.id}','reject')"><i class="fas fa-times"></i></button>`:''}
            <button class="btn btn-sm btn-ghost" onclick="viewBooking('${b.id}')"><i class="fas fa-eye"></i></button>
        </td></tr>`).join('');
}

function adminAction(userId,bookingId,action){
    const users=getUsers();const ui=users.findIndex(u=>u.id===userId);
    if(ui<0)return;const bi=users[ui].bookings.findIndex(b=>b.id===bookingId);if(bi<0)return;
    if(action==='confirm')users[ui].bookings[bi].status='confirmed';
    else if(action==='reject'){users[ui].bookings[bi].status='rejected';if(users[ui].bookings[bi].payType==='package')users[ui].remainingHours+=users[ui].bookings[bi].duration}
    saveUsers(users);
    const u=users[ui],b=users[ui].bookings[bi];
    sendEmail(u.email,action==='confirm'?'Foglalás elfogadva':'Foglalás elutasítva',`Foglalása (${bookingId}) ${action==='confirm'?'elfogadva':'elutasítva'}.`);
    renderAdminBookings();loadDash();toast(action==='confirm'?'Elfogadva!':'Elutasítva!');
}

function viewBooking(id){
    const users=getUsers();let booking,user;
    users.forEach(u=>(u.bookings||[]).forEach(b=>{if(b.id===id){booking=b;user=u}}));
    if(!booking)return;
    const STL={confirmed:'Elfogadott',pending:'Függőben',cancelled:'Lemondott',rejected:'Elutasított'};
    document.getElementById('amTitle').textContent='Foglalás: '+id;
    document.getElementById('amBody').innerHTML=`<div class="sum-grid"><div class="sum-item"><span class="lbl">Név</span><span class="val">${user.lastName} ${user.firstName}</span></div><div class="sum-item"><span class="lbl">E-mail</span><span class="val">${user.email}</span></div><div class="sum-item"><span class="lbl">Asztal</span><span class="val">${booking.table}.</span></div><div class="sum-item"><span class="lbl">Dátum</span><span class="val">${booking.date}</span></div><div class="sum-item"><span class="lbl">Idő</span><span class="val">${booking.time} (${booking.duration}ó)</span></div><div class="sum-item"><span class="lbl">Státusz</span><span class="val">${STL[booking.status]||booking.status}</span></div><div class="sum-item"><span class="lbl">Fizetés</span><span class="val">${booking.payType==='package'?'Csomag':(booking.amount||0)+' Ft'}</span></div></div>`;
    document.getElementById('amFoot').innerHTML=`<button class="btn btn-ghost" onclick="closeM('adminModal')">Bezárás</button>`;
    document.getElementById('adminModal').classList.add('open');
}

function renderBlocks(){
    const blocks=JSON.parse(localStorage.getItem('peac_blocks')||'[]');
    document.getElementById('blkList').innerHTML=blocks.map(b=>`<tr><td>${b.table}</td><td>${b.date}</td><td>${b.start}–${b.end}</td><td>${b.reason}</td><td>${b.note||'-'}</td><td>${b.recur?'✓':'-'}</td><td><button class="btn btn-sm btn-ghost" onclick="delBlock(${b.id})"><i class="fas fa-trash"></i></button></td></tr>`).join('');
}
function delBlock(id){
    let blocks=JSON.parse(localStorage.getItem('peac_blocks')||'[]');
    blocks=blocks.filter(b=>b.id!==id);localStorage.setItem('peac_blocks',JSON.stringify(blocks));renderBlocks();toast('Törölve!');
}

function renderEvents(){
    const evs=JSON.parse(localStorage.getItem('peac_events')||'[]');
    const CN={university:'Egyetemi',city:'Városi',county:'Megyei',national:'MEFOB',college:'Kollégiumi',open:'Nyílt',olympiad:'Diákolimpia'};
    document.getElementById('evList').innerHTML=evs.map((e,i)=>`<tr><td>${e.date}</td><td>${e.name}</td><td>${CN[e.cat]||e.cat}</td><td>${e.time||'-'}</td><td><button class="btn btn-sm btn-ghost" onclick="delEvent(${i})"><i class="fas fa-trash"></i></button></td></tr>`).join('');
}
function delEvent(i){
    let evs=JSON.parse(localStorage.getItem('peac_events')||'[]');
    evs.splice(i,1);localStorage.setItem('peac_events',JSON.stringify(evs));renderEvents();toast('Törölve!');
}

function renderUsers(){
    const users=getUsers();const s=(document.getElementById('uSearch')?.value||'').toLowerCase();
    let filtered=users;if(s)filtered=filtered.filter(u=>(u.lastName+' '+u.firstName).toLowerCase().includes(s)||u.email.toLowerCase().includes(s));
    const RL={external:'Külső',team:'Csapat',student:'Hallgató',employee:'Dolgozó'};
    document.getElementById('uList').innerHTML=filtered.map(u=>`<tr><td>${u.lastName} ${u.firstName}</td><td>${u.email}</td><td><span class="badge ${u.role==='team'?'badge-team':'badge-ok'}">${RL[u.role]||u.role}</span></td><td>${u.activePackage?u.activePackage.name:'-'}</td><td>${u.remainingHours||0}</td><td>${(u.bookings||[]).length}</td><td>${u.verified?'✓':'✗'}</td><td><button class="btn btn-sm btn-ghost" onclick="viewUser('${u.id}')"><i class="fas fa-eye"></i></button></td></tr>`).join('');
    document.getElementById('uSearch')?.addEventListener('input',renderUsers);
}
function viewUser(id){
    const u=getUsers().find(x=>x.id===id);if(!u)return;
    const RL={external:'Külső',team:'Csapat',student:'Hallgató',employee:'Dolgozó'};
    document.getElementById('amTitle').textContent=`${u.lastName} ${u.firstName}`;
    document.getElementById('amBody').innerHTML=`<div class="sum-grid"><div class="sum-item"><span class="lbl">E-mail</span><span class="val">${u.email}</span></div><div class="sum-item"><span class="lbl">Telefon</span><span class="val">${u.phone}</span></div><div class="sum-item"><span class="lbl">Jogosultság</span><span class="val">${RL[u.role]||u.role}</span></div><div class="sum-item"><span class="lbl">Elérhető órák</span><span class="val">${u.remainingHours||0}</span></div><div class="sum-item"><span class="lbl">Igazolt</span><span class="val">${u.verified?'Igen':'Nem'}</span></div><div class="sum-item"><span class="lbl">Regisztráció</span><span class="val">${u.registeredAt?.split('T')[0]||'-'}</span></div></div>`;
    document.getElementById('amFoot').innerHTML=`<button class="btn btn-ghost" onclick="closeM('adminModal')">Bezárás</button>`;
    document.getElementById('adminModal').classList.add('open');
}

function renderAdminPkgs(){
    const isTeam=false;
    const pkgs=[{h:5,ext:6500,team:3500},{h:10,ext:11000,team:6000},{h:20,ext:18000,team:10000}];
    document.getElementById('pkgAdminGrid').innerHTML=pkgs.map(p=>`<div class="pkg-admin-card"><h4>${p.h} órás</h4><div class="p-price">${p.ext.toLocaleString('hu-HU')} Ft</div><div class="p-sub">Csapat: ${p.team.toLocaleString('hu-HU')} Ft</div></div>`).join('');
    const users=getUsers();const purchases=[];
    users.forEach(u=>(u.packageHistory||[]).forEach(p=>purchases.push({...p,user:`${u.lastName} ${u.firstName}`})));
    document.getElementById('pkgPurchases').innerHTML=purchases.map(p=>`<tr><td>${p.date}</td><td>${p.user}</td><td>${p.name}</td><td>${p.price.toLocaleString('hu-HU')} Ft</td></tr>`).join('');
}

function renderStats(){
    const users=getUsers();const all=users.flatMap(u=>u.bookings||[]);
    document.getElementById('stMonth').textContent=all.length;
    document.getElementById('stRev').textContent=all.reduce((s,b)=>s+(b.amount||0),0).toLocaleString('hu-HU')+' Ft';
    document.getElementById('stOcc').textContent=Math.round(all.length/(8*6*4)*100)+'%';
    document.getElementById('stPkg').textContent=users.filter(u=>u.remainingHours>0).length;
    const chart=document.getElementById('chartBars');
    if(chart){const days=['H','K','Sz','Cs','P','Szo','V'];const vals=[60,75,45,80,90,55,40];chart.innerHTML=days.map((d,i)=>`<div class="chart-col"><div class="chart-bar" style="height:${vals[i]}%"></div><span class="chart-lbl">${d}</span></div>`).join('')}
}

function renderAdminTables(){
    const g=document.getElementById('aTablesGrid');if(!g)return;g.innerHTML='';
    for(let i=1;i<=8;i++){g.innerHTML+=`<div class="rm-cell free">${i}. asztal<br><small>Aktív</small></div>`}
}

function closeM(id){document.getElementById(id).classList.remove('open')}