/* ARCO homepage reference layout - robust initialization */
(()=>{'use strict';
function init(){
 const top=document.querySelector('#arcoTop');
 const gradeGrid=document.querySelector('.grade-grid');
 const workspace=document.querySelector('#learning');
 if(!top)return;

 let nav=document.querySelector('.arco-reference-nav');
 if(!nav){
  nav=document.createElement('nav');
  nav.className='arco-reference-nav';
  nav.setAttribute('aria-label','ناوبری اصلی ARCO');
  nav.innerHTML='<a class="is-current" href="#arcoTop"><span>⌂</span> خانه</a><a href="#arcoAbout"><span>●</span> درباره ما</a><a href="#arcoConsultationDahom"><span>✧</span> مشاوره</a>';
  const actions=top.querySelector('.top-actions');
  if(actions)top.insertBefore(nav,actions);else top.appendChild(nav);
 }
 const hero=document.querySelector('.hero.hero-next');
 if(hero){
  const title=hero.querySelector('.hero-copy h2');
  const desc=hero.querySelector('.hero-copy p');
  if(title)title.innerHTML='آرکو؛ <span>همراه هوشمند تو در مسیر کنکور</span>';
  if(desc)desc.textContent='با آرکو، زیست را عمیق‌تر یاد بگیر و یک قدم جلوتر باش...';
  hero.classList.add('arco-reference-hero');
  if(!hero.querySelector('.arco-reference-cta')){
   const cta=document.createElement('a');
   cta.className='arco-reference-cta';
   cta.href='#learning';
   cta.innerHTML='<span aria-hidden="true">›</span> شروع کنید';
   const desc=hero.querySelector('.hero-copy p');
   if(desc)desc.insertAdjacentElement('afterend',cta);
  }
 }
 const intro=document.querySelector('.arco-intro-film');if(intro)intro.hidden=true;
 const poster=document.querySelector('.arco-feature-poster');if(poster)poster.hidden=true;

 if(gradeGrid&&!document.querySelector('.arco-reference-dashboard')){
  const dashboard=document.createElement('section');
  dashboard.className='arco-reference-dashboard';
  dashboard.setAttribute('aria-label','ابزارها و امکانات ARCO');
  dashboard.innerHTML=
   '<article class="arco-ref-panel arco-ref-tools"><h3>ابزارهای کاربردی <span>⚒</span></h3><div class="arco-ref-shortcuts">'+
   '<a class="arco-ref-shortcut" href="#studyTools"><b class="arco-icon-calculator" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="9" y="5" width="30" height="38" rx="5"/><path d="M15 12h18v7H15zM16 26h3m6 0h3m6 0h0M16 34h3m6 0h3m6 0h0"/></svg></b><span>ماشین‌حساب</span></a>'+
   '<a class="arco-ref-shortcut" href="#studyTools"><b class="arco-icon-percent" aria-hidden="true">%</b><span>ماشین‌حساب درصد</span></a>'+
   '<a class="arco-ref-shortcut" href="#studyTools"><b class="arco-icon-bell" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M24 5c-8 0-13 6-13 15v8l-4 7h34l-4-7v-8c0-9-5-15-13-15ZM19 40c1 4 9 4 10 0"/></svg></b><span>اعلان‌ها</span></a></div></article>'+
   '<article class="arco-ref-panel arco-ref-consult"><h3>مشاوره <span>●</span></h3><a class="arco-ref-consult-card" href="#arcoConsultationDahom"><span class="arco-ref-brain" aria-hidden="true"><img src="./assets/arco-brain-neon.svg?v=20261216g" alt="" loading="lazy"></span><span><b>چگونه زیست را بخوانیم؟</b><small>بهترین روش مطالعه برای کنکور</small></span></a><div class="arco-ref-dots" aria-hidden="true"><i></i><i></i><i></i></div></article>'+
   '<article class="arco-ref-panel arco-ref-extra"><h3>امکانات بیشتر <span>★</span></h3><div class="arco-ref-shortcuts">'+
   '<a class="arco-ref-shortcut" href="#learning"><b class="arco-icon-exam" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M13 5h17l8 8v30H13zM29 5v9h9M19 23h13M19 30h13M19 37h9"/></svg></b><span>آزمون‌های نهایی</span></a>'+
   '<a class="arco-ref-shortcut" href="#learning"><b class="arco-icon-paper" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="8" y="6" width="32" height="36" rx="3"/><path d="M15 16h18M15 23h18M15 30h18M15 37h12"/></svg></b><span>آزمون‌های شبه‌نهایی</span></a>'+
   '<a class="arco-ref-shortcut" href="#learning"><b class="arco-icon-video" aria-hidden="true"><svg viewBox="0 0 48 48"><rect x="4" y="9" width="40" height="30" rx="6"/><path d="m20 17 13 7-13 7z"/></svg></b><span>فیلم‌های آموزشی</span></a></div></article>';
  gradeGrid.insertAdjacentElement('afterend',dashboard);
 }
 let about=document.getElementById('arcoAbout');
 if(!about){about=document.createElement('span');about.id='arcoAbout';const footer=document.querySelector('.footer');if(footer)footer.insertAdjacentElement('beforebegin',about);}
 nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
  nav.querySelectorAll('a').forEach(x=>x.classList.toggle('is-current',x===a));
  if(a.getAttribute('href')==='#arcoConsultationDahom'){
   const active=document.querySelector('.grade.active')||document.querySelector('.grade');
   if(active)active.click();
   const grade=active?.dataset.grade||'دهم';
   const suffix=({'دهم':'Dahom','یازدهم':'Yazdahom','دوازدهم':'Davazdahom'})[grade]||'Dahom';
   setTimeout(()=>document.getElementById('arcoConsultation'+suffix)?.scrollIntoView({behavior:'smooth',block:'start'}),180);
  }
 }));
 const footer=document.querySelector('.footer');
 if(footer&&!footer.querySelector('.arco-ghadir-dedication')){
  const dedication=document.createElement('div');
  dedication.className='arco-ghadir-dedication';
  dedication.textContent='تقدیم به همه بچه‌های تجربی مدرسه غدیر ❤️';
  dedication.style.cssText='margin-top:12px;padding:12px 16px;border-top:1px solid #344765;color:#d9ccff;font-size:13px;font-weight:700;letter-spacing:0;line-height:2;text-align:center';
  footer.appendChild(dedication);
 }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();