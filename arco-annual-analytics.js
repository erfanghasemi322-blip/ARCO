(function(){
  'use strict';
  const cfg=window.ARCO_SUPABASE_CONFIG;
  const supabaseLib=window.supabase;
  if(!cfg||!supabaseLib?.createClient)return;
  const client=supabaseLib.createClient(cfg.url,cfg.publishableKey);
  const visitorKey='arco-annual-visitor-v1';
  function uuid(){
    if(window.crypto?.randomUUID)return window.crypto.randomUUID();
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});
  }
  function visitorId(){
    try{
      let id=localStorage.getItem(visitorKey);
      if(!id){id=uuid();localStorage.setItem(visitorKey,id)}
      return id;
    }catch{return uuid()}
  }
  async function record(eventType,grade,examCode,attemptId){
    if(!['دهم','یازدهم','دوازدهم'].includes(grade)||! /^[a-z0-9_-]{2,80}$/.test(examCode)||!['started','completed'].includes(eventType))return;
    try{
      await client.from('arco_annual_exam_events').insert({
        visitor_id:visitorId(),attempt_id:attemptId,grade,exam_code:examCode,event_type:eventType
      });
    }catch(_){}
  }
  window.ARCO_ANNUAL_TRACKER=Object.freeze({
    newAttemptId:uuid,
    started:(grade,examCode,attemptId)=>record('started',grade,examCode,attemptId),
    completed:(grade,examCode,attemptId)=>record('completed',grade,examCode,attemptId)
  });
})();