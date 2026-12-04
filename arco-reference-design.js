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
 }
 const intro=document.querySelector('.arco-intro-film');if(intro)intro.hidden=true;
 const poster=document.querySelector('.arco-feature-poster');if(poster)poster.hidden=true;

 if(gradeGrid&&!document.querySelector('.arco-reference-dashboard')){
  const dashboard=document.createElement('section');
  dashboard.className='arco-reference-dashboard';
  dashboard.setAttribute('aria-label','امکانات و خبرهای ARCO');
  dashboard.innerHTML=
   '<article class="arco-ref-panel arco-ref-tools"><h3>ابزارهای کاربردی <span>⌁</span></h3><div class="arco-ref-shortcuts">'+
   '<a class="arco-ref-shortcut" href="#studyTools"><b>▦</b><span>ماشین‌حساب و ابزارها</span></a>'+
   '<a class="arco-ref-shortcut" href="#studyTools"><b>♧</b><span>اعلان‌های مهم و اطلاعیه‌ها</span></a>'+
   '<a class="arco-ref-shortcut" href="#learning"><b>▥</b><span>آمار و تحلیل عملکرد</span></a></div></article>'+
   '<article class="arco-ref-panel arco-ref-center"><div class="arco-ref-microscope" aria-hidden="true"><svg viewBox="0 0 260 190" fill="none"><defs><linearGradient id="arcoMicGlow" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#42eaff"/><stop offset="1" stop-color="#9a4dff"/></linearGradient></defs><path d="M82 23l28-13 42 55-27 19-43-61Z" stroke="url(#arcoMicGlow)" stroke-width="8"/><path d="M143 72l24 18-24 31-25-18 25-31Z" fill="#162b4b" stroke="#68dfff" stroke-width="4"/><path d="M146 116c-4 29-23 45-50 45H64" stroke="url(#arcoMicGlow)" stroke-width="10" stroke-linecap="round"/><path d="M163 92c28 13 38 39 26 63" stroke="#8c5dff" stroke-width="7" stroke-linecap="round"/><path d="M54 163h133l19 14H38l16-14Z" fill="#132745" stroke="#3bd7f2" stroke-width="3"/><path d="M80 144h63" stroke="#a76aff" stroke-width="8" stroke-linecap="round"/><circle cx="128" cy="104" r="7" fill="#d5a2ff"/><path d="M98 23l-17-13M107 15l-15-12" stroke="#55e9ff" stroke-width="5" stroke-linecap="round"/></svg></div><div class="arco-ref-center-copy"><h3>آموزش جامع و کاربردی <span>✓</span></h3><p>همه مسیرهای اصلی یادگیری زیست‌شناسی در یک فضای یکپارچه</p><ul class="arco-ref-bullets"><li>آزمون‌های متنوع و استاندارد</li><li>مشاوره تخصصی و راهنمای مطالعه</li><li>تمرین، مرور و سنجش آموخته‌ها</li><li>تجربه‌ای متفاوت از یادگیری</li></ul></div></article>'+
   '<article class="arco-ref-panel arco-ref-news"><h3>آخرین اخبار و اطلاعیه‌ها <span>◀</span></h3><ul class="arco-ref-list"><li>دسترسی به آزمون‌های تستی و تشریحی پایه‌ها</li><li>به‌روزرسانی جزوه‌ها و خلاصه درس‌های زیست</li><li>راهنماهای جدید در بخش مشاوره ARCO</li></ul><a class="arco-ref-all" href="#learning">مشاهده همه ←</a></article>';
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