const ADMIN_EMAIL='mihalovic.dominik@gmail.com';

function sendEmail(to,subject,body){
    console.log(`📧 E-mail → ${to}\nTárgy: ${subject}\n${body}\n---`);
    // Valós implementáció: EmailJS (emailjs.com) vagy backend API
    // emailjs.send('service_id','template_id',{to_email:to,subject,body});
}

function notifyAdmin(type,data){
    let subj='',body='';
    switch(type){
        case'booking':subj=`Új foglalás: ${data.id}`;body=`Név: ${data.name}\nAsztal: ${data.table}\nDátum: ${data.date} ${data.time}\nÖsszeg: ${data.amount}`;break;
        case'cancel':subj=`Lemondás: ${data.id}`;body=`Név: ${data.name}`;break;
        case'modify':subj=`Módosítás: ${data.id}`;body=`Változás: ${data.changes}`;break;
        case'register':subj=`Új regisztráció`;body=`Név: ${data.name}\nE-mail: ${data.email}\nJogosultság: ${data.role}`;break;
        case'package':subj=`Csomag vásárlás`;body=`Név: ${data.name}\nCsomag: ${data.pkg}\nÖsszeg: ${data.price} Ft`;break;
    }
    sendEmail(ADMIN_EMAIL,subj,body);
}

function toast(msg){
    const t=document.createElement('div');t.className='toast';
    t.innerHTML=`<i class="fas fa-check-circle"></i> ${msg}`;
    document.body.appendChild(t);
    setTimeout(()=>{t.style.opacity='0';t.style.transition='opacity .3s';setTimeout(()=>t.remove(),300)},3000);
}