/* The answer keys stay on this site. Only the selected browser keeps a child's work. */
(() => {
  "use strict";
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const element = (tag, cls = '', text = '') => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    e.textContent = text;
    return e;
  };
  const button = (text, cls = 'light') => {
    const e = element('button', cls, text);
    e.type = 'button';
    return e;
  };
  const profiles = ['새싹', '햇살', '바다', '별빛'];
  const prefix = 'math-grade5:v1:';
  const data = window.mathData || {};
  const notes = document.body.classList.contains('notes');
  const term = document.body.dataset.term;
  const practice = document.body.classList.contains('work');
  const all = new Map();
  let available = true, currentTab = 'todo';
  const cache = new Map();
  const read = key => {
    if (cache.has(key)) return cache.get(key);
    try { return localStorage.getItem(prefix + key); }
    catch { available = false; return null; }
  };
  function put(key, text) {
    cache.set(key, text);
    try { localStorage.setItem(prefix + key, text); }
    catch { available = false; warn(); }
  }
  const profile = profiles[Number(read('who'))] ? Number(read('who')) : 0;
  const key = 'student' + profile;
  window.readerKey = () => 'grade5-last-v1' + (profile ? '-' + profile : '');
  function load() {
    try {
      const parsed = JSON.parse(read(key) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch { return {}; }
  }
  let records = load();
  function save() { put(key, JSON.stringify(records)); }
  function warn() {
    if (available || $('#storageWarn')) return;
    const el = element('div', 'screen', '저장이 차단되었거나 공간이 부족해요. 지금 채점은 가능하지만 페이지를 떠나면 기록이 사라질 수 있어요.');
    el.id = 'storageWarn';
    el.role = 'alert';
    document.body.prepend(el);
  }
  try { localStorage.setItem(prefix+'test','1'); localStorage.removeItem(prefix+'test'); }
  catch { available = false; }
  warn();
  $$('.person').forEach(host => {
    const select = element('select');
    select.setAttribute('aria-label','학습자 선택');
    profiles.forEach((v,i)=> select.add(new Option(v,i)));
    select.value = String(profile);
    select.addEventListener('change', () => {
      if (!available) {
        select.value = String(profile);
        warn();
        return;
      }
      put('who', select.value);
      location.reload();
    });
    host.append(element('span','','학습자'),select);
  });
  function counts() {
    const vals = Object.values(records);
    const wrong = vals.filter(r=>r?.miss && r.state === 'wrong').length;
    $$('[data-wrong]').forEach(b=>b.textContent=wrong);
    if (notes) {
      for (const e of $$('.noteTabs button')) {
        const done = e.dataset.view === 'done';
        $('b',e).textContent = done ? vals.filter(r=>r?.miss && r.state==='correct').length : wrong;
        e.setAttribute('aria-pressed',String(e.dataset.view === currentTab));
      }
    } else {
      const out = $('.scopeProgress');
      if (!out || !all.size) return;
      const ids = [...all].filter(([,v])=>!v.host.closest('.sheet').hidden).map(([id])=>id);
      const done = ids.filter(id=>records[id]?.state==='correct').length;
      const wrongN = ids.filter(id=>records[id]?.state==='wrong').length;
      out.textContent = ids.length ? '맞힌 답 '+done+' / '+ids.length+'　·　다시 풀기 '+wrongN :
        '심화 풀이 다음에는 도전 응용 문제를 풀어 보세요.';
    }
  }

  // Parse only unsigned decimal numbers and fractions. Never run a pupil's input as code.
  function tidy(s) {
    return s.trim().replace(/[½⅓⅔¼¾⅛⅜⅝⅞]/g, c => ' '+({
      '½':'1/2','⅓':'1/3','⅔':'2/3','¼':'1/4','¾':'3/4','⅛':'1/8','⅜':'3/8','⅝':'5/8','⅞':'7/8'
    })[c]).normalize('NFKC').replace(/[⁄∕]/g,'/').replace(/\s*\/\s*/g,'/').trim();
  }
  function quantity(s) {
    s = s.replace(/^(\d+)분의\s*(\d+)$/,'$2/$1').replace(/^(\d+)\s*(?:과|와)\s*(\d+)분의\s*(\d+)$/,'$1~$3/$2');
    const m = s.match(/^(?:(\d+)(?:\s*[~과와]\s*|\s+))?(\d+)\/(\d+)$/);
    if (m) {
      const a=BigInt(m[1]||0), b=BigInt(m[2]), d=BigInt(m[3]);
      if (d===0n || (m[1]!==undefined && (b>=d || b===0n || a===0n))) return null;
      return {n:a*d+b,d,form:(m[1]?String(a)+'~':'')+b+'/'+d};
    }
    if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(s)) return null;
    const digits = (s.split('.')[1]||'').length;
    return {n:BigInt(s.replace('.','')), d:10n**BigInt(digits), form:s};
  }
  function check(field, answer) {
    if(field.text){
      const word=v=>v.normalize('NFC').replace(/\s+/gu,'');
      return {ok:field.answers.some(a=>word(a)===word(answer))};
    }
    if (field.choices) return {ok:answer===field.answers[0]};
    let raw = tidy(answer);
    const multiple = field.answers.length>1;
    const suffix = tidy(field.unit || '').replace(/²/g,'2');
    const clean = part => {
      let v=part.trim();
      if(suffix && v.endsWith(suffix)) v=v.slice(0,-suffix.length).trim();
      if(suffix==='°')v=v.replace(/도$/,'').trim();
      if(suffix.endsWith('2'))v=v.replace(/\^2$/,'2').replace(new RegExp(suffix+'$'),'').trim();
      return v;
    };
    if (!multiple && /^\d{1,3}(,\d{3})+(?:\.\d+)?(?:\s*[^\d\s,]+)?$/.test(raw)) raw=raw.replace(/,/g,'');
    let items=multiple ? raw.split(/\s*(?:[,、·;<]|과|와)\s*/).filter(Boolean) : [raw];
    if (multiple && items.length===1 && /\s/.test(raw)) items=raw.split(/\s+/);
    const input=items.map(x=>quantity(clean(x)));
    if (input.some(x=>!x) || input.length===0) return {error:'숫자나 분수로 써 보세요. 분모는 0이 될 수 없어요.'};
    const targets=field.answers.map(quantity);
    if (targets.length!==input.length) return {ok:false,tip:'조건에 맞는 수를 빠뜨리거나 더 적지 않았는지 살펴봐요.'};
    let tip='';
    for (const v of input) {
      const i=targets.findIndex(w => w.n*v.d===v.n*w.d);
      if (i<0 || (field.mode==='>' && i!==0))return {ok:false,tip:field.mode==='>'?'수의 크기와 순서를 모두 확인해요.':''};
      const w=targets.splice(i,1)[0];
      if (field.mode==='!' && w.form!==v.form)tip='값은 같아요. 문제가 요구한 분모, 약분 또는 대분수 모양으로 다시 써 보세요.';
      if (field.mode==='?' && (!v.form.includes('/') || v.form===w.form))tip='처음 분수와 다른 분자와 분모를 가진 분수로 써 보세요.';
    }
    return {ok:!tip,tip};
  }
  function fieldInput(f) {
    const label=element('label','entry');
    const name=element('span','entryName',f.label);
    const answerBox=element('span','answerBox');
    let control;
    if (f.choices) {
      control=element('select');
      control.add(new Option('선택하세요',''));
      f.choices.forEach(s=>control.add(new Option(s,s)));
    } else {
      control=element('input');
      control.type='text';
      control.maxLength=110;
      control.autocomplete='off';
      control.spellcheck=false;
      const many=f.answers.length>1;
      const fraction=f.answers.some(v=>v.includes('/'));
      control.inputMode=f.text?'text':'decimal';
      control.placeholder=f.text?'낱말 입력':many ? (f.mode==='>'?'순서대로 쉼표로 구분':'쉼표로 구분') :
        f.answers[0].includes('~')?'자연수 분자/분모':fraction?'분자/분모':'숫자 입력';
      if(many)label.classList.add('wide');
    }
    control.setAttribute('aria-label',f.label+(f.unit?' ('+f.unit+')':''));
    answerBox.append(control);
    if (f.unit) answerBox.append(element('span','measure',f.unit));
    label.append(name,answerBox);
    // Put the symbols missing from a tablet's numeric keyboard beside the field.
    const wrap=element('div','fieldWrap');
    wrap.append(label);
    if (!f.choices && !f.text && (f.answers.length>1 || f.answers.some(v=>v.includes('/')))) {
      const keys=element('div','inputKeys');
      const insert=(text,title)=>{
        const b=button(title);
        b.addEventListener('mousedown',event=>event.preventDefault());
        b.addEventListener('click',()=>{
          control.focus({preventScroll:true});
          if(control.value.length+text.length>control.maxLength)return;
          control.setRangeText(text,control.selectionStart,control.selectionEnd,'end');
          control.dispatchEvent(new Event('input',{bubbles:true}));
        });
        keys.append(b);
      };
      if(f.answers.some(v=>v.includes('/'))){
        insert('/','분수 /');
        if(f.answers.length===1)insert(' ','한 칸 띄기');
      }
      if(f.answers.length>1)insert(', ','쉼표 ,');
      wrap.append(keys);
    }
    return {label:wrap,control};
  }
  function message(box,msg,type) {
    box.className='gradeFeedback '+type;
    box.textContent=msg;
  }
  const tag=q=>({k:'국어',s:'사회',c:'과학'}[q.subject]||'수학')+' '+q.t+'학기 '+(q.u==7?'독서':q.u==8?'매체':q.u+'단원');
  function attach(host,id) {
    const item=data[id], r=records[id] || {};
    const form=element('form','answerForm screen');
    form.dataset.question=id;
    form.autocomplete='off';
    form.setAttribute('aria-label',tag(item)+' '+item.label+' 답안');
    const row=element('div','answerRow'), fields=item.f.map(fieldInput);
    const inputs=fields.map(e=>e.control);
    const feedback=element('div','gradeFeedback');
    feedback.role='status';
    const solution=element('details','mySolution');
    const heading=element('summary','','풀이와 정답 확인');
    const answer=element('div','explanation');
    // Published lesson HTML is the only content rendered as markup.
    answer.innerHTML=item.explain;
    if (item.rubric)answer.innerHTML+='<p class="rubric">내 설명 확인　'+item.rubric+'</p>';
    const link=element('a','',item.level==='starter'?'첫걸음 풀이 열기':'해설지 열기');
    link.href=item.solution;
    solution.append(heading,answer,link);
    fields.forEach(v=>row.append(v.label));
    const grade=button('채점','grade');
    grade.type='submit';
    const retry=button('다시 풀기');
    const tools=element('div','gradeTools');
    tools.append(grade,retry);
    let reasoning;
    if(item.rubric) {
      reasoning=element('textarea','reasoning');
      reasoning.placeholder=item.subject?'자료에서 찾은 근거와 내 생각을 적어 보세요.':'식과 이유를 내 말로 적어 보세요.';
      reasoning.setAttribute('aria-label','내 풀이');
      reasoning.maxLength=1000;
      form.append(element('p','essayNote','핵심 답은 자동 채점해요. 설명은 예시 풀이와 비교해요.'),reasoning);
    }
    row.append(tools);
    const pad=element('div','accessories');
    for (const field of fields) {
      const keys=$('.inputKeys',field.label);
      if(!keys)continue;
      keys.hidden=true;
      field.control.addEventListener('focus',()=>{
        for(const prev of $$('.inputKeys',pad))prev.hidden=true;
        keys.hidden=false;
      });
      pad.append(keys);
    }
    const tail=element('div','answerTail');
    const lesson=element('a','lessonLink',item.level==='challenge'?'관련 심화 읽기':'개념 보기');
    lesson.href=item.lesson;
    if(item.level!=='starter'||notes)tail.append(lesson);
    tail.append(solution);
    form.append(row,pad,feedback,tail);
    const entry=()=> records[id] || (records[id]={});
    const values=()=>inputs.map(el=>el.value.trim());
    const status=ok=>ok?(item.rubric?'핵심 답이 맞아요. 아래 기준과 내 풀이를 비교하세요.':'정답이에요!'):
      '한 번 더 생각해 봐요. 오답노트에 담았어요.';
    const clearMarks=()=>inputs.forEach(e=>e.removeAttribute('aria-invalid'));
    function showResult(ok,tip='') {
      message(feedback,tip?(tip+' 오답노트에 담았어요.'):status(ok),ok?'right':'incorrect');
      grade.disabled=true;
      retry.hidden=false;
      if(ok&&item.rubric)solution.open=true;
    }
    function draft() {
      const rec=entry();
      rec[notes?'retryDraft':'draft']=values();
      if(reasoning)rec[notes?'retryReason':'reason']=reasoning.value;
      save();
      grade.disabled=false;
      retry.hidden=false;
      feedback.textContent='';
      clearMarks();
    }
    function resetForm() {
      inputs.forEach(el=>el.value='');
      if(reasoning)reasoning.value='';
      solution.open=false;
      draft();
      retry.hidden=true;
      inputs[0].focus();
    }
    const restore=notes?r.retryDraft:(r.draft||r.last);
    if(restore)inputs.forEach((el,i)=>el.value=restore[i]||'');
    if(reasoning)reasoning.value=(notes?r.retryReason:r.reason)||'';
    retry.hidden=!restore;
    if(!notes && !r.draft && r.state)showResult(r.state==='correct');
    if(notes&&r.miss){
      const prev=element('details','prior');
      prev.append(element('summary','','지난 오답 보기 · '+r.miss+'회'),
        element('p','',item.f.map((f,i)=>f.label+' '+(r.lastWrong?.[i]||'')).join('　·　')));
      if(r.wrongReason)prev.append(element('p','',r.wrongReason));
      form.prepend(prev);
    }
    form.addEventListener('input',draft);
    retry.addEventListener('click',resetForm);
    function submit() {
      if (grade.disabled) return;
      const vals=values();
      clearMarks();
      const empty=vals.findIndex(v=>!v);
      if(empty>=0) {
        message(feedback,'빈칸에 답을 먼저 써 주세요.','notice');
        inputs[empty].focus();
        return;
      }
      const results=item.f.map((f,i)=>check(f,vals[i]));
      const invalid=results.findIndex(r=>r.error);
      if(invalid>=0) {
        message(feedback,results[invalid].error,'notice');
        inputs[invalid].focus();
        return;
      }
      const ok=results.every(r=>r.ok);
      for(const keys of $$('.inputKeys',pad))keys.hidden=true;
      const rec=entry();
      rec.last=vals;
      rec.attempts=(rec.attempts||0)+1;
      rec.state=ok?'correct':'wrong';
      rec.updated=Date.now();
      if(reasoning)rec.reason=reasoning.value;
      if(!ok) {
        rec.lastWrong=vals;
        rec.wrongReason=reasoning?.value||'';
        rec.miss=(rec.miss||0)+1;
        const prior=$('.prior',form);
        if(prior){
          $('summary',prior).textContent='지난 오답 보기 · '+rec.miss+'회';
          $$('p',prior).forEach(p=>p.remove());
          prior.append(element('p','',item.f.map((f,i)=>f.label+' '+vals[i]).join('　·　')));
          if(rec.wrongReason)prior.append(element('p','',rec.wrongReason));
        }
        results.forEach((r,i)=>{if(!r.ok)inputs[i].setAttribute('aria-invalid','true');});
      }
      delete rec.draft;
      delete rec.retryDraft;
      delete rec.retryReason;
      save();
      showResult(ok,results.find(r=>r.tip)?.tip);
      counts();
      if(notes && ((currentTab==='todo')===ok)){
        const article=host.closest('article');
        const next=article.nextElementSibling;
        const top=article.getBoundingClientRect().top;
        const banner=element('div','resolved screen');
        banner.role='status';
        banner.append(element('span','',tag(item)+' '+item.label+(ok?' 정답! 해결한 문제로 옮겼어요.':'다시 풀기에 담았어요.')));
        const back=element('a','','풀이 확인');back.href=item.solution;banner.append(back);
        if(item.rubric)banner.append(element('p','',answer.textContent));
        article.replaceWith(banner);
        if(top<0)banner.scrollIntoView({block:'nearest'});
        if(next)next.setAttribute('tabindex','-1');
        updatePrint();
      }
    }
    form.addEventListener('submit',e=>{e.preventDefault();submit();});
    host.append(form);
if(item.subject && fields.length===1 && item.f[0].choices){
      const zone=(item.level==='starter'&&!notes)?host.previousElementSibling:host;
      const choices=Array.from(zone.querySelectorAll('.picks>span'));
      const control=inputs[0];
      const sync=()=>choices.forEach(el=>el.setAttribute('aria-pressed',String(el.firstElementChild.textContent===control.value)));
      for(const el of choices){
        el.role='button';el.tabIndex=0;
        el.addEventListener('click',()=>{
          control.value=el.firstElementChild.textContent;
          control.dispatchEvent(new Event('input',{bubbles:true}));
          control.dispatchEvent(new Event('change',{bubbles:true}));
        });
        el.addEventListener('keydown',ev=>{if(ev.key===' '||ev.key==='Enter'){ev.preventDefault();el.click()}});
      }
      control.addEventListener('input',sync);
      control.addEventListener('change',sync);
      retry.addEventListener('click',sync);
      sync();
    }
    all.set(id,{host,inputs,submit});
  }
  function updatePrint() {
    const length=$$('#questions article').length;
    $('#printNote').disabled=!length;
    $('#notice').textContent=length ? (currentTab==='todo'?'다시 풀 문제 ':'해결한 문제 ')+length+'개' :
      '이 조건에 남은 문제가 없어요.';
  }
  function viewNotes() {
    const root=$('#questions');
    root.replaceChildren();
    all.clear();
    const cards=Object.entries(records).filter(([id,r])=>{
      const q=data[id];
      return q && r.miss && r.state===(currentTab==='todo'?'wrong':'correct') &&
        (!$('#ns')?.value||(q.subject||'m')===$('#ns').value) &&
        (!$('#nt').value||q.t===$('#nt').selectedIndex) &&
        (!$('#nu').value||q.u===$('#nu').selectedIndex) &&
        (!$('#nk').value||q.level===$('#nk').value);
    }).sort((a,b)=>b[1].updated-a[1].updated);
    for (const [id,r] of cards) {
      const q=data[id], card=element('article','reviewCard');
      const caption=element('div','caption');
      caption.append(element('h2','',tag(q)+'　'+q.label));
      const src=element('a','screen','교재에서 열기 ↗');src.href=q.source;
      caption.append(src);
      const question=element('div','prompt');question.innerHTML=q.q;
      card.append(caption,question);
      attach(card,id);
      const work=element('div','scratch');
      for(let i=0;i<(q.rubric?5:3);i++)work.append(element('div'));
      card.append(work);
      const memo=element('textarea','memo screen');
      memo.setAttribute('aria-label','오답 메모');
      memo.maxLength=500;
      memo.placeholder='나만의 메모 · 어떤 부분을 놓쳤나요?';
      memo.value=r.memo||'';
      memo.addEventListener('input',()=>{r.memo=memo.value;save();});
      card.append(memo);
      root.append(card);
    }
    if(!cards.length) {
      const empty=element('div','empty');
      empty.append(element('h2','',currentTab==='todo'?'다시 풀 문제가 없어요.':'아직 해결한 문제가 없어요.'),
        element('p','','다른 학기나 단원을 골라 보세요. 문제를 풀고 채점하면 기록이 여기에 모여요.'));
      const a=element('a','','단원 고르기 →');a.href='index.html';empty.append(a);root.append(empty);
    }
    counts();
    updatePrint();
  }
  $$('.thought').forEach(el=>{
    const key='activity:'+profile+':'+document.body.dataset.subject+term+':'+el.closest('.sheet').id;
    el.value=read(key)||'';
    el.addEventListener('input',()=>put(key,el.value));
  });
  if (notes) {
    $$('.noteTabs button').forEach(b=>b.addEventListener('click',()=>{currentTab=b.dataset.view;viewNotes();}));
    $$('.filters select').forEach(el=>el.addEventListener('change',viewNotes));
    $('#printNote').addEventListener('click',()=>window.print());
    viewNotes();
  } else if (term && Object.keys(data).length) {
    for (const [id,q] of Object.entries(data)) {
      if (String(q.t)!==term || (q.level==='starter')===practice)continue;
      const host=practice?$('#'+q.ref+' .txt'):$$('#'+q.ref+' .problem')[q.j];
      if(host) {
        if(practice)attach(host,id);
        else {
          const box=element('div','inlineTry screen');
          host.after(box);
          attach(box,id);
        }
      }
    }
    if (practice) {
      for(const s of $$('.sheet')) {
        const btn=button('이 쪽 채점','gradePage screen');
        btn.addEventListener('click',()=>{
          for(const {host,inputs,submit} of all.values())if(s.contains(host)&&inputs.every(x=>x.value.trim()))submit();
          const count=$$('.answerForm',s).filter(f=>$$('input,select',f).some(el=>!el.value.trim())).length;
          const report=$('.pageSummary',s);
          report.textContent=count?'빈칸이 있는 '+count+'문제는 건너뛰었어요.':'각 문제의 채점 결과를 확인해요.';
        });
        const report=element('span','pageSummary screen');
        report.role='status';
        $('.items',s).after(btn,report);
      }
    }
    new MutationObserver(counts).observe($('main'),{subtree:true,attributes:true,attributeFilter:['hidden']});
  }
  counts();
  window.addEventListener('pageshow',ev=>{if(ev.persisted)location.reload();});
  window.addEventListener('storage',ev=>{
    if(ev.key===prefix+'who') location.reload();
    if(ev.key===prefix+key) {
      cache.delete(key);
      records=load();
      if(notes)viewNotes();else counts();
    }
  });
})();
