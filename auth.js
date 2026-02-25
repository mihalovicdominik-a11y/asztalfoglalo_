const AUTH='peac_user',USERS='peac_users';
function getUsers(){return JSON.parse(localStorage.getItem(USERS)||'[]')}
function saveUsers(u){localStorage.setItem(USERS,JSON.stringify(u))}
function getUser(){const d=localStorage.getItem(AUTH);return d?JSON.parse(d):null}
function setUser(u){localStorage.setItem(AUTH,JSON.stringify(u))}
function logout(){localStorage.removeItem(AUTH);window.location.href='index.html'}
function requireAuth(){const u=getUser();if(!u){window.location.href='login.html';return null}if(!u.verified){window.location.href='verify.html';return null}return u}
function freshUser(){const u=getUser();if(!u)return null;const all=getUsers();return all.find(x=>x.id===u.id)||u}
function updateUser(fn){const all=getUsers();const u=getUser();const i=all.findIndex(x=>x.id===u.id);if(i<0)return;fn(all[i]);saveUsers(all);setUser(all[i])}

function updateNav(){
    const u=getUser();
    ['navLoginBtn','navRegBtn'].forEach(id=>{const el=document.getElementById(id);if(el)el.style.display=u?'none':''});
    document.querySelectorAll('.nav-auth-btn').forEach(el=>el.style.display=u?'':'none');
    const nm=document.getElementById('navUserName');if(nm&&u)nm.textContent=u.firstName;
    const hero=document.getElementById('heroRegBtn');
    if(hero&&u){hero.href='foglalas.html';hero.innerHTML='<i class="fas fa-calendar-plus"></i> Foglalás'}
}

document.addEventListener('DOMContentLoaded',()=>{
    updateNav();
    // Mobile menu
    const t=document.getElementById('navToggle'),m=document.getElementById('navMenu');
    if(t&&m)t.addEventListener('click',()=>m.classList.toggle('open'));

    // Login
    const lf=document.getElementById('loginForm');
    if(lf)lf.addEventListener('submit',e=>{
        e.preventDefault();
        const email=document.getElementById('loginEmail').value.trim();
        const pass=document.getElementById('loginPass').value;
        const users=getUsers();
        const user=users.find(u=>u.email===email&&u.password===pass);
        if(user){setUser(user);window.location.href=user.verified?'profil.html':'verify.html'}
        else{const err=document.getElementById('loginErr');err.textContent='Hibás e-mail vagy jelszó!';err.classList.add('show');setTimeout(()=>err.classList.remove('show'),3000)}
    });

    // Register
    const rf=document.getElementById('regForm');
    if(rf)rf.addEventListener('submit',e=>{
        e.preventDefault();
        const p1=document.getElementById('regPass').value,p2=document.getElementById('regPass2').value;
        const err=document.getElementById('regErr');
        if(p1!==p2){err.textContent='A jelszavak nem egyeznek!';err.classList.add('show');setTimeout(()=>err.classList.remove('show'),3000);return}
        const email=document.getElementById('regEmail').value.trim();
        const users=getUsers();
        if(users.find(u=>u.email===email)){err.textContent='Ez az e-mail már regisztrálva!';err.classList.add('show');setTimeout(()=>err.classList.remove('show'),3000);return}
        const code=String(Math.floor(100000+Math.random()*900000));
        const nu={
            id:'U'+Date.now(),
            lastName:document.getElementById('regLast').value.trim(),
            firstName:document.getElementById('regFirst').value.trim(),
            email,phone:document.getElementById('regPhone').value.trim(),
            password:p1,role:document.getElementById('regRole').value,
            billingName:document.getElementById('regBillName').value.trim(),
            billingAddress:document.getElementById('regBillAddr').value.trim(),
            taxNumber:document.getElementById('regTax').value.trim(),
            verified:false,verifyCode:code,
            registeredAt:new Date().toISOString(),
            remainingHours:0,activePackage:null,bookings:[],packageHistory:[]
        };
        users.push(nu);saveUsers(users);setUser(nu);
        if(typeof sendEmail==='function'){
            sendEmail(email,`PEAC – E-mail megerősítés`,`Kedves ${nu.firstName}!\n\nMegerősítő kódja: ${code}\n\nÜdvözlettel,\nPEAC Asztalitenisz`);
            sendEmail('mihalovic.dominik@gmail.com','Új regisztráció',`Új felhasználó: ${nu.lastName} ${nu.firstName}\nE-mail: ${email}\nJogosultság: ${nu.role}`);
        }
        window.location.href='verify.html';
    });

    // Verify
    const vb=document.getElementById('verifyBtn');
    // handled by verifyEmail function
});

function verifyEmail(){
    const code=document.getElementById('verifyCode').value.trim();
    const u=getUser();
    if(!u)return;
    if(code===u.verifyCode){
        updateUser(x=>{x.verified=true});
        window.location.href='profil.html';
    } else {
        const err=document.getElementById('verifyErr');
        err.textContent='Hibás kód!';err.classList.add('show');
        setTimeout(()=>err.classList.remove('show'),3000);
    }
}
function resendCode(){
    const u=getUser();if(!u)return;
    const code=String(Math.floor(100000+Math.random()*900000));
    updateUser(x=>{x.verifyCode=code});
    if(typeof sendEmail==='function')sendEmail(u.email,'PEAC – Új megerősítő kód',`Kódja: ${code}`);
    toast('Új kód elküldve!');
}