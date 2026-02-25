document.addEventListener('DOMContentLoaded',()=>{
    // Navbar scroll
    const nav=document.getElementById('navbar');
    if(nav&&!nav.classList.contains('navbar-solid'))
        window.addEventListener('scroll',()=>nav.classList.toggle('scrolled',scrollY>50));

    // Schedule tabs
    document.querySelectorAll('.sch-tab').forEach(t=>t.addEventListener('click',()=>{
        document.querySelectorAll('.sch-tab').forEach(x=>x.classList.remove('active'));
        document.querySelectorAll('.sch-panel').forEach(x=>x.classList.remove('active'));
        t.classList.add('active');
        document.getElementById('tab-'+t.dataset.tab).classList.add('active');
    }));

    // Pricing toggle
    const PRICES={
        external:{1:{name:'Alkalmi',price:1500,per:'1 500 Ft/óra',hours:1},5:{name:'5 órás',price:6500,per:'1 300 Ft/óra',hours:5},10:{name:'10 órás',price:11000,per:'1 100 Ft/óra',hours:10,pop:true},20:{name:'20 órás',price:18000,per:'900 Ft/óra',hours:20}},
        team:{1:{name:'Alkalmi',price:800,per:'800 Ft/óra',hours:1},5:{name:'5 órás',price:3500,per:'700 Ft/óra',hours:5},10:{name:'10 órás',price:6000,per:'600 Ft/óra',hours:10,pop:true},20:{name:'20 órás',price:10000,per:'500 Ft/óra',hours:20}}
    };
    function renderPricing(role){
        const g=document.getElementById('pricingGrid');if(!g)return;
        const p=PRICES[role];g.innerHTML='';
        Object.values(p).forEach(pkg=>{
            g.innerHTML+=`<div class="pricing-card${pkg.pop?' pop':''}">
                ${pkg.pop?'<div class="pop-tag">Népszerű</div>':''}
                <h3>${pkg.name}</h3>
                <div class="price">${pkg.price.toLocaleString('hu-HU')} Ft</div>
                <span class="price-sub">${pkg.per}</span>
                <ul><li><i class="fas fa-check"></i> ${pkg.hours} óra</li><li><i class="fas fa-check"></i> Online foglalás</li><li><i class="fas fa-check"></i> Automatikus számla</li></ul>
                <a href="login.html" class="btn ${pkg.pop?'btn-primary':'btn-outline'} btn-block btn-sm">Foglalás</a>
            </div>`;
        });
    }
    renderPricing('external');
    document.querySelectorAll('.pt-btn').forEach(b=>b.addEventListener('click',()=>{
        document.querySelectorAll('.pt-btn').forEach(x=>x.classList.remove('active'));
        b.classList.add('active');renderPricing(b.dataset.role);
    }));

    // Events
    const evGrid=document.getElementById('eventsGrid');
    if(evGrid){
        const evs=JSON.parse(localStorage.getItem('peac_events')||'[]');
        const def=[
            {name:'PTE Egyetemi Bajnokság',cat:'university',date:'2025-03-15',desc:'PTE hallgatók és dolgozók versenye.'},
            {name:'Városi Diákolimpia',cat:'olympiad',date:'2025-04-05',desc:'Városi asztalitenisz diákolimpia.'},
            {name:'Kollégiumi Bajnokság',cat:'college',date:'2025-05-20',desc:'Kollégiumok közötti verseny.'},
            {name:'MEFOB',cat:'national',date:'2025-06-10',desc:'Egyetemi-Főiskolai Országos Bajnokság.'}
        ];
        const all=evs.length?evs:def;
        const MO=['JAN','FEB','MÁR','ÁPR','MÁJ','JÚN','JÚL','AUG','SZE','OKT','NOV','DEC'];
        const CN={university:'Egyetemi',city:'Városi',county:'Megyei',national:'MEFOB',college:'Kollégiumi',open:'Nyílt',olympiad:'Diákolimpia'};
        evGrid.innerHTML=all.map(e=>{const d=new Date(e.date);return`<div class="ev-card"><div class="ev-date"><span class="m">${MO[d.getMonth()]}</span><span class="d">${d.getDate()}</span></div><div class="ev-info"><span class="ev-badge">${CN[e.cat]||e.cat}</span><h4>${e.name}</h4><p>${e.desc||''}</p></div></div>`}).join('');
    }

    // Contact
    const cf=document.getElementById('contactForm');
    if(cf)cf.addEventListener('submit',e=>{e.preventDefault();alert('Köszönjük üzenetét!');cf.reset()});

    // Scroll animation
    const obs=new IntersectionObserver(entries=>{entries.forEach(e=>{if(e.isIntersecting){e.target.style.opacity='1';e.target.style.transform='translateY(0)'}})},{threshold:.1});
    document.querySelectorAll('.card,.ev-card,.tl-item,.pricing-card,.card-dark').forEach(el=>{el.style.opacity='0';el.style.transform='translateY(12px)';el.style.transition='opacity .4s,transform .4s';obs.observe(el)});
});