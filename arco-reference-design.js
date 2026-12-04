/* ARCO reference-layout navigation and homepage dashboard */
(()=>{'use strict';
const top=document.querySelector('#arcoTop');
const gradeGrid=document.querySelector('.grade-grid');
const workspace=document.querySelector('#learning');
if(!top||!gradeGrid||!workspace||document.querySelector('.arco-reference-nav'))return;
const nav=document.createElement('nav');
nav.className='arco-reference-nav';
nav.setAttribute('aria-label','ناوبری اصلی ARCO');
nav.innerHTML='<a class="is-current" href="#arcoTop">⌂ خانه</a><a href="#learning">☑ آزمون‌ها</a><a href="#arcoConsultationDahom">✧ مشاوره</a><a href="#studyTools">▦ ابزارها</a><a href="#arcoAbout">● درباره ما</a>';
top.insertBefore(nav,top.querySelector('.top-actions'));
const heroTitle=document.querySelector('.hero-copy h2');
const heroText=document.querySelector('.hero-copy p');
if(heroTitle)heroTitle.innerHTML='آرکو؛ <span>همراه مسیر موفقیت شما در کنکور</span>';
if(heroText)heroText.textContent='منبعی کامل برای یادگیری، تمرین و پیشرفت در زیست‌شناسی';
const intro=document.querySelector('.arco-intro-film');
if(intro)intro.hidden=true;
const poster=document.querySelector('.arco-feature-poster');
if(poster)poster.hidden=true;
const dashboard=document.createElement('section');
dashboard.className='arco-reference-dashboard';
dashboard.setAttribute('aria-label','دسترسی سریع و امکانات ARCO');
dashboard.innerHTML=
'<article class="arco-ref-panel"><h3>ابزارهای کاربردی ARCO　⌁</h3><div class="arco-ref-shortcuts"><a class="arco-ref-shortcut" href="#studyTools"><b>▦</b><span>ماشین‌حساب و ابزارها</span></a><a class="arco-ref-shortcut" href="#studyTools"><b>♧</b><span>اعلان‌ها و اطلاعیه‌ها</span></a><a class="arco-ref-shortcut" href="#learning"><b>▥</b><span>آمار و منابع آموزشی</span></a></div></article>'+
'<article class="arco-ref-panel arco-ref-center"><h3>یادگیری جامع و کاربردی　✓</h3><p>همه مسیرهای اصلی یادگیری زیست‌شناسی در یک فضای یکپارچه</p><div class="arco-ref-bullets"><span>آزمون‌های متنوع و استاندارد</span><span>مشاوره تخصصی و راهنمای مطالعه</span><span>تمرین، مرور و سنجش آموخته‌ها</span><span>تجربه‌ای منظم برای هر سه پایه</span></div></article>'+
'<article class="arco-ref-panel"><h3>بخش‌های آموزشی ARCO　◈</h3><ul class="arco-ref-list"><li>زیست‌شناسی پایه دهم، یازدهم و دوازدهم</li><li>کتاب‌های درسی، جزوه و خلاصه درس‌ها</li><li>آزمون‌های تستی و تشریحی</li><li>ویدئوهای آموزشی و پشتیبانی</li></ul></article>';
gradeGrid.insertAdjacentElement('afterend',dashboard);
const about=document.createElement('span');about.id='arcoAbout';
const footer=document.querySelector('.footer');
if(footer)footer.insertAdjacentElement('beforebegin',about);
nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{
 nav.querySelectorAll('a').forEach(x=>x.classList.toggle('is-current',x===a));
}));
const consultationLink=nav.querySelector('a[href="#arcoConsultationDahom"]');
if(consultationLink)consultationLink.addEventListener('click',()=>{
 const activeGrade=document.querySelector('.grade.active')||document.querySelector('.grade');
 if(activeGrade)activeGrade.click();
 setTimeout(()=>document.getElementById('arcoConsultation'+({دهم:'Dahom',یازدهم:'Yazdahom',دوازدهم:'Davazdahom'}[activeGrade?.dataset.grade]||'Dahom'))?.scrollIntoView({behavior:'smooth',block:'start'}),180);
});
})();