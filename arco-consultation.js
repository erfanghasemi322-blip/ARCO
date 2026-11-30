/* ARCO Consultation section | isolated module */
(function(){
  'use strict';
  if(document.getElementById('arcoConsultationSection')) return;

  const stylesheet=document.createElement('link');
  stylesheet.rel='stylesheet';
  stylesheet.href='./arco-consultation.css?v=20261130a';
  document.head.appendChild(stylesheet);

  const actions=document.querySelector('#arcoTop .top-actions');
  const footer=document.querySelector('main.shell > .footer');
  if(!actions || !footer) return;

  const trigger=document.createElement('button');
  trigger.type='button';
  trigger.className='ghost arco-consultation-trigger';
  trigger.id='arcoConsultationBtn';
  trigger.setAttribute('aria-controls','arcoConsultationSection');
  trigger.textContent='✦ مشاوره';
  actions.appendChild(trigger);

  const section=document.createElement('section');
  section.className='arco-consultation-section';
  section.id='arcoConsultationSection';
  section.setAttribute('aria-labelledby','arcoConsultationTitle');
  section.innerHTML=`
    <div class="arco-consultation-heading">
      <div>
        <span class="arco-consultation-kicker">ARCO · GUIDANCE SPACE</span>
        <h2 class="arco-consultation-title" id="arcoConsultationTitle">فضای مشاوره ARCO</h2>
        <p class="arco-consultation-lead">اینجا اتاق اختصاصی راهنمایی و مشاوره ماست؛ هر مطلب، راهنما یا امکانی که در آینده برای این بخش مشخص کنی، در همین فضا قرار می‌گیرد.</p>
      </div>
      <div class="arco-consultation-mark" aria-hidden="true">✧</div>
    </div>
    <div class="arco-consultation-divider"></div>
    <div class="arco-consultation-empty">
      <div class="arco-consultation-empty-icon" aria-hidden="true">✦</div>
      <div>
        <strong>این فضا برای ایده‌های بعدی آماده است</strong>
        <p>فعلاً محتوایی به آن اضافه نشده است. بخش‌های جدید، بدون تغییر در قسمت‌های دیگر سایت، همین‌جا نمایش داده خواهند شد.</p>
      </div>
    </div>
    <div class="arco-consultation-content" id="arcoConsultationContent" aria-live="polite"></div>
  `;
  footer.parentNode.insertBefore(section,footer);

  trigger.addEventListener('click',function(){
    section.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  });
})();