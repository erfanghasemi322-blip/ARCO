/* ARCO Consultation section | isolated module */
(function(){
  'use strict';
  if(document.getElementById('arcoConsultationSection')) return;
  const stylesheet=document.createElement('link');
  stylesheet.rel='stylesheet';
  stylesheet.href='./arco-consultation.css?v=20261130b';
  document.head.appendChild(stylesheet);
  const actions=document.querySelector('#arcoTop .top-actions');
  const footer=document.querySelector('main.shell > .footer');
  if(!actions || !footer) return;
  const topics=[
    {id:'study',icon:'🧬',eyebrow:'STUDY SMARTER',title:'چگونه زیست را بخوانیم',desc:'روش مطالعه مفهومی، متن‌خوانی دقیق کتاب و ارتباط‌دادن فصل‌ها.'},
    {id:'tests',icon:'🎯',eyebrow:'TEST STRATEGY',title:'چگونه تست بزنیم',desc:'تکنیک‌های تست‌زنی، مدیریت زمان و تحلیل گزینه‌ها.'},
    {id:'memory',icon:'🧠',eyebrow:'LONG-TERM MEMORY',title:'چگونه یادمان نرود',desc:'مرور فاصله‌دار، بازیابی فعال و تثبیت آموخته‌ها.'},
    {id:'packages',icon:'📚',eyebrow:'LEARNING RESOURCES',title:'از چه پکیج‌هایی استفاده کنیم',desc:'راهنمای انتخاب منابع و پکیج‌های آموزشی متناسب با نیازت.'},
    {id:'teachers',icon:'🏅',eyebrow:'BIOLOGY TEACHERS',title:'اساتید برتر زیست‌شناسی پایه تا دوازدهم',desc:'معرفی و مقایسه دبیران زیست‌شناسی برای پایه‌های دهم، یازدهم و دوازدهم.'}
  ];
  const trigger=document.createElement('button');
  trigger.type='button';trigger.className='ghost arco-consultation-trigger';trigger.id='arcoConsultationBtn';
  trigger.setAttribute('aria-controls','arcoConsultationSection');
  trigger.setAttribute('aria-label','رفتن به مرکز مشاوره زیست‌شناسی');
  trigger.setAttribute('title','مرکز مشاوره و راهنمای زیست‌شناسی');
  trigger.innerHTML='<svg class="arco-consultation-nav-icon" viewBox="0 0 64 64" fill="none" aria-hidden="true"><path d="M12 27.5c0-9.1 7.4-16.5 16.5-16.5h17C54.6 11 62 18.4 62 27.5S54.6 44 45.5 44H34l-13 9v-11.2A16.4 16.4 0 0 1 12 27.5Z" transform="translate(-5 -1) scale(.92)" stroke="url(#arcoGuideStroke)" stroke-width="2.8" stroke-linejoin="round"/><path d="m31 15 4.1 10.9L46 30l-10.9 4.1L31 45l-4.1-10.9L16 30l10.9-4.1L31 15Z" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 22c18 4 18 16 0 20M40 22c-18 4-18 16 0 20M25 25h12M23 32h16M25 39h12" stroke="#83f2f1" stroke-width="1.7" stroke-linecap="round"/><defs><linearGradient id="arcoGuideStroke" x1="8" y1="8" x2="58" y2="56" gradientUnits="userSpaceOnUse"><stop stop-color="#b99aff"/><stop offset="1" stop-color="#4ce6ed"/></linearGradient></defs></svg><span class="arco-consultation-nav-label">مشاوره</span>';
  actions.appendChild(trigger);
  const section=document.createElement('section');
  section.className='arco-consultation-section';section.id='arcoConsultationSection';
  section.setAttribute('aria-labelledby','arcoConsultationTitle');
  const cards=topics.map((topic,index)=>
    '<button type="button" class="arco-consultation-card'+(index===0?' is-active':'')+'" data-consult-topic="'+topic.id+'" aria-controls="arcoConsultationDetail" aria-expanded="'+(index===0?'true':'false')+'">'+
    '<span class="arco-consultation-card-icon" aria-hidden="true">'+topic.icon+'</span>'+
    '<span class="arco-consultation-card-title">'+topic.title+'</span><span class="arco-consultation-card-arrow" aria-hidden="true">←</span></button>'
  ).join('');
  section.innerHTML=
    '<div class="arco-consultation-heading"><div><span class="arco-consultation-kicker">ARCO · GUIDANCE SPACE</span>'+
    '<h2 class="arco-consultation-title" id="arcoConsultationTitle">مرکز مشاوره و راهنمای زیست‌شناسی</h2>'+
    '<p class="arco-consultation-lead">از روش مطالعه تا انتخاب منابع؛ موضوع موردنظرت را انتخاب کن و وارد راهنمای اختصاصی آن شو.</p></div>'+
    '<div class="arco-consultation-mark" aria-hidden="true">✧</div></div>'+
    '<div class="arco-consultation-divider"></div><div class="arco-consultation-grid" aria-label="موضوعات مشاوره">'+cards+'</div>'+
    '<div class="arco-consultation-detail" id="arcoConsultationDetail" aria-live="polite"></div>';
  footer.parentNode.insertBefore(section,footer);
  const detail=section.querySelector('#arcoConsultationDetail');
  function showTopic(topic){
    detail.innerHTML='<span class="arco-consultation-detail-kicker">'+topic.eyebrow+'</span>'+
      '<h3>'+topic.title+'</h3><p>'+topic.desc+'</p>'+
      '<div class="arco-consultation-coming">محتوای این راهنما در همین قسمت قرار می‌گیرد.</div>';
  }
  showTopic(topics[0]);
  section.querySelectorAll('[data-consult-topic]').forEach(button=>{
    button.addEventListener('click',()=>{
      const topic=topics.find(item=>item.id===button.dataset.consultTopic);
      if(!topic)return;
      section.querySelectorAll('[data-consult-topic]').forEach(card=>{
        const active=card===button;card.classList.toggle('is-active',active);card.setAttribute('aria-expanded',String(active));
      });
      showTopic(topic);
    });
  });
  trigger.addEventListener('click',()=>section.scrollIntoView({
    behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'
  }));
})();