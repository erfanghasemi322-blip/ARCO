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
  nav.innerHTML='<a class="is-current" href="#arcoTop"><span>⌂</span> خانه</a><a href="#learning"><span>☑</span> آزمون‌ها</a><a href="#arcoConsultationDahom"><span>✧</span> مشاوره</a><a href="#studyTools"><span>▦</span> ابزارها</a><a href="#arcoAbout"><span>●</span> درباره ما</a>';
  const actions=top.querySelector('.top-actions');
  if(actions)top.insertBefore(nav,actions);else top.appendChild(nav);
 }
 const hero=document.querySelector('.hero.hero-next');
 if(hero){
  const title=hero.querySelector('.hero-copy h2');
  const desc=hero.querySelector('.hero-copy p');
  if(title)title.innerHTML='آرکو؛ <span>همراه مسیر موفقیت شما در کنکور</span>';
  if(desc)desc.textContent='منبعی کامل برای یادگیری، تمرین و پیشرفت در زیست‌شناسی';
  hero.classList.add('arco-reference-hero');
  if(!hero.querySelector('.arco-reference-cta')){
   const cta=document.createElement('a');
   cta.className='arco-reference-cta';
   cta.href='#learning';
   cta.innerHTML='<span aria-hidden="true">🚀</span> با ARCO، یک قدم جلوتر باش...';
   const desc=hero.querySelector('.hero-copy p');
   if(desc)desc.insertAdjacentElement('afterend',cta);
  }
 }
 const intro=document.querySelector('.arco-intro-film');if(intro)intro.hidden=true;
 const poster=document.querySelector('.arco-feature-poster');if(poster)poster.hidden=true;

 if(gradeGrid&&!document.querySelector('.arco-reference-dashboard')){
  const dashboard=document.createElement('section');
  dashboard.className='arco-reference-dashboard';
  dashboard.setAttribute('aria-label','امکانات و خبرهای ARCO');
  dashboard.innerHTML=
   '<article class="arco-ref-panel arco-ref-tools"><h3>ابزارهای کاربردی <span>🔧</span></h3><div class="arco-ref-shortcuts">'+
   '<a class="arco-ref-shortcut" href="#studyTools"><b>▦</b><span>ماشین‌حساب درصد و تراز</span></a>'+
   '<a class="arco-ref-shortcut" href="#studyTools"><b>♧</b><span>اعلان‌های مهم و اطلاعیه‌ها</span></a>'+
   '<a class="arco-ref-shortcut" href="#learning"><b>▥</b><span>آمار و تحلیل عملکرد</span></a></div></article>'+
   '<article class="arco-ref-panel arco-ref-center"><div class="arco-ref-microscope" aria-hidden="true"><img src="./assets/arco-microscope.svg?v=1" alt=""></div><div class="arco-ref-center-copy"><h3>آموزش جامع و کاربردی <span>✓</span></h3><p>همه مسیرهای اصلی یادگیری زیست‌شناسی در یک فضای یکپارچه</p><ul class="arco-ref-bullets"><li>آزمون‌های متنوع و استاندارد</li><li>مشاوره تخصصی و راهنمای مطالعه</li><li>تمرین، مرور و سنجش آموخته‌ها</li><li>تجربه‌ای متفاوت از یادگیری</li></ul></div></article>'+
   '<article class="arco-ref-panel arco-ref-news"><h3>آخرین اخبار و اطلاعیه‌ها <span>📢</span></h3><ul class="arco-ref-list"><li>اضافه شدن آزمون جدید به بخش تستی</li><li>به‌روزرسانی جزوات و خلاصه درس‌ها</li><li>آغاز تخفیف ویژه برای کاربران ویژه</li></ul><a class="arco-ref-all" href="#learning">مشاهده همه ←</a></article>';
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