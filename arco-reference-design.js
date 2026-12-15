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
   '<a class="arco-ref-shortcut" href="#studyTools"><b>▦</b><span>ماشین‌حساب</span></a>'+
   '<a class="arco-ref-shortcut" href="#studyTools"><b>%</b><span>ماشین‌حساب درصد</span></a>'+
   '<a class="arco-ref-shortcut" href="#studyTools"><b>♧</b><span>اعلان‌ها</span></a></div></article>'+
   '<article class="arco-ref-panel arco-ref-consult"><h3>مشاوره <span>●</span></h3><a class="arco-ref-consult-card" href="#arcoConsultationDahom"><img src="./assets/arco-brain.svg" alt="" onerror="this.style.display=\'none\'"><span><b>چگونه زیست را بخوانیم؟</b><small>بهترین روش مطالعه برای کنکور</small></span></a><div class="arco-ref-dots" aria-hidden="true"><i></i><i></i><i></i></div></article>'+
   '<article class="arco-ref-panel arco-ref-extra"><h3>امکانات بیشتر <span>★</span></h3><div class="arco-ref-shortcuts">'+
   '<a class="arco-ref-shortcut" href="#learning"><b>▣</b><span>آزمون‌های نهایی</span></a>'+
   '<a class="arco-ref-shortcut" href="#learning"><b>▤</b><span>آزمون‌های شبه‌نهایی</span></a>'+
   '<a class="arco-ref-shortcut" href="#learning"><b>▶</b><span>فیلم‌های آموزشی</span></a></div></article>';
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
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();