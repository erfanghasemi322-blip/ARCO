/* ARCO Consultation | grade-specific guidance spaces */
(function(){
  'use strict';
  const mainPanel=document.querySelector('#learning .main-panel');
  const gradeButtons=[...document.querySelectorAll('.grade[data-grade]')];
  const resourceList=document.getElementById('resourceList');
  if(!mainPanel || !gradeButtons.length || !resourceList || document.getElementById('arcoConsultationDahom')) return;

  const stylesheet=document.createElement('link');
  stylesheet.rel='stylesheet';
  stylesheet.href='./arco-consultation.css?v=20261130d';
  document.head.appendChild(stylesheet);

  const baseTopics=[
    {id:'study',icon:'🧬',eyebrow:'STUDY SMARTER',title:'چگونه زیست را بخوانیم',desc:'روش مطالعه مفهومی، متن‌خوانی دقیق کتاب و ارتباط‌دادن فصل‌ها.'},
    {id:'tests',icon:'🎯',eyebrow:'TEST STRATEGY',title:'چگونه تست بزنیم',desc:'تکنیک‌های تست‌زنی، مدیریت زمان و تحلیل گزینه‌ها.'},
    {id:'memory',icon:'🧠',eyebrow:'LONG-TERM MEMORY',title:'چگونه یادمان نرود',desc:'مرور فاصله‌دار، بازیابی فعال و تثبیت آموخته‌ها.'},
    {id:'packages',icon:'📚',eyebrow:'LEARNING RESOURCES',title:'از چه پکیج‌هایی استفاده کنیم',desc:'راهنمای انتخاب منابع و پکیج‌های آموزشی متناسب با نیازت.'},
    {id:'teachers',icon:'🏅',eyebrow:'BIOLOGY TEACHERS',title:'اساتید برتر زیست‌شناسی',desc:'معرفی و مقایسه دبیران زیست‌شناسی و روش انتخاب استاد مناسب.'}
  ];
  const gradeDetails={
    'دهم':{
      lead:'راهنمای اختصاصی پایه دهم؛ از ساختن پایه مفهومی زیست تا شروع اصولی تست‌زنی.',
      desc:{
        study:'برای زیست دهم، شکل‌ها، متن کتاب و ارتباط ساختار و عملکرد را کنار هم یاد بگیر؛ هر گفتار را پس از مطالعه با توضیح‌دادن از حافظه جمع‌بندی کن.',
        tests:'ابتدا تست آموزشی بدون زمان بزن، پاسخ هر گزینه را با متن و شکل کتاب بررسی کن و بعد از تسلط، تست زمان‌دار را شروع کن.',
        memory:'نکته‌ها و شکل‌های هر گفتار را در فاصله‌های منظم مرور کن و پیش از دیدن پاسخ، مطالب را از حافظه بازیابی کن.',
        packages:'منبع اصلی را کتاب درسی قرار بده و فقط یک منبع کمک‌آموزشی متناسب با سطح فعلی‌ات انتخاب کن؛ تعدد منابع جای یادگیری را نمی‌گیرد.',
        teachers:'دبیری را انتخاب کن که مفاهیم پایه، شکل‌خوانی و متن کتاب را دقیق آموزش دهد و برای حل تست‌های آموزشی فرصت بگذارد.'
      }
    },
    'یازدهم':{
      lead:'راهنمای اختصاصی پایه یازدهم؛ برای فهم پیوسته دستگاه‌های بدن، تنظیم و ارتباط بین فصل‌ها.',
      desc:{
        study:'در هر مبحث، مسیرها و ارتباط اندام‌ها را مرحله‌به‌مرحله بفهم و شکل‌های کتاب را همراه متن بررسی کن؛ حفظ جداگانه جزئیات کافی نیست.',
        tests:'پس از یادگیری هر گفتار، تست‌ها را بر اساس مبحث دسته‌بندی کن و علت رد هر گزینه را از متن کتاب پیدا کن.',
        memory:'برای مباحث مرتبط، جدول مقایسه‌ای و نقشه مفهومی بساز و آن‌ها را با مرور فاصله‌دار و پرسش از خود تثبیت کن.',
        packages:'منبعی انتخاب کن که آموزش مفهومی و تست‌های طبقه‌بندی‌شده داشته باشد و با کتاب درسی یازدهم هماهنگ باشد.',
        teachers:'استادی مناسب است که ارتباط فصل‌ها و دستگاه‌های بدن را روشن کند و روی قیدها، شکل‌ها و مقایسه‌های کتاب حساس باشد.'
      }
    },
    'دوازدهم':{
      lead:'راهنمای اختصاصی پایه دوازدهم؛ برای جمع‌بندی مفهومی، ترکیب مباحث و آمادگی آزمون‌ها.',
      desc:{
        study:'مفاهیم مولکولی، ژنتیک و تغییر را با دقت در متن و شکل کتاب بخوان و ارتباط آن‌ها با آموخته‌های پایه‌های قبل را مشخص کن.',
        tests:'تست‌های ترکیبی و چندمفهومی را تحلیل کن؛ بعد از هر آزمون، علت خطاها را به مبحث و عبارت دقیق کتاب وصل کن.',
        memory:'مرورهای کوتاه و منظم را با آزمونک‌های بازیابی ترکیب کن و مباحث فرّار و پرتکرار را در برنامه مرور نگه دار.',
        packages:'برای این پایه، منبعی هماهنگ با کتاب و نیاز آزمونی خودت برگزین؛ در دوره جمع‌بندی از پراکنده‌کاری و شروع منابع متعدد پرهیز کن.',
        teachers:'دبیری را انتخاب کن که تسلط ترکیبی، تحلیل گزینه‌ها و جمع‌بندی منظم داشته باشد و آموزش را با متن کتاب پیوند بزند.'
      }
    }
  };

  function escapeHtml(value){
    return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
  }

  function buildSection(grade){
    const data=gradeDetails[grade];
    const section=document.createElement('section');
    section.className='arco-consultation-section';
    section.id='arcoConsultation'+(grade==='دهم'?'Dahom':grade==='یازدهم'?'Yazdahom':'Davazdahom');
    section.dataset.consultGrade=grade;
    section.setAttribute('aria-labelledby',section.id+'Title');
    const cards=baseTopics.map((topic,index)=>
      '<button type="button" class="arco-consultation-card'+(index===0?' is-active':'')+'" data-consult-topic="'+topic.id+'" aria-controls="'+section.id+'Detail" aria-expanded="'+(index===0?'true':'false')+'">'+
      '<span class="arco-consultation-card-icon" aria-hidden="true">'+topic.icon+'</span>'+
      '<span class="arco-consultation-card-title">'+topic.title+'</span><span class="arco-consultation-card-arrow" aria-hidden="true">←</span></button>'
    ).join('');
    section.innerHTML=
      '<div class="arco-consultation-heading"><div><span class="arco-consultation-kicker">ARCO · GRADE '+(grade==='دهم'?'10':grade==='یازدهم'?'11':'12')+' GUIDANCE</span>'+
      '<h2 class="arco-consultation-title" id="'+section.id+'Title">مشاوره و راهنمای زیست '+grade+'</h2>'+
      '<p class="arco-consultation-lead">'+data.lead+'</p></div>'+
      '<div class="arco-consultation-mark" aria-hidden="true">✧</div></div>'+
      '<div class="arco-consultation-divider"></div><div class="arco-consultation-grid" aria-label="موضوعات مشاوره پایه '+grade+'">'+cards+'</div>'+
      '<div class="arco-consultation-detail" id="'+section.id+'Detail" aria-live="polite"></div>';
    const detail=section.querySelector('#'+section.id+'Detail');
    function showTopic(topic){
      detail.innerHTML='<span class="arco-consultation-detail-kicker">'+topic.eyebrow+'</span>'+
        '<h3>'+topic.title+' · زیست '+grade+'</h3><p>'+data.desc[topic.id]+'</p>';
    }
    showTopic(baseTopics[0]);
    section.querySelectorAll('[data-consult-topic]').forEach(button=>{
      button.addEventListener('click',()=>{
        const topic=baseTopics.find(item=>item.id===button.dataset.consultTopic);
        if(!topic)return;
        section.querySelectorAll('[data-consult-topic]').forEach(card=>{
          const active=card===button;
          card.classList.toggle('is-active',active);
          card.setAttribute('aria-expanded',String(active));
        });
        showTopic(topic);
      });
    });
    return section;
  }

  const sections={};
  ['دهم','یازدهم','دوازدهم'].forEach(grade=>{
    sections[grade]=buildSection(grade);
    mainPanel.appendChild(sections[grade]);
  });

  function showGradeConsultation(grade){
    Object.entries(sections).forEach(([name,section])=>{
      section.hidden=name!==grade;
    });
  }
  gradeButtons.forEach(button=>{
    button.addEventListener('click',()=>showGradeConsultation(button.dataset.grade));
  });
  const selected=gradeButtons.find(button=>button.classList.contains('active'));
  showGradeConsultation(selected?.dataset.grade||'دهم');
})();