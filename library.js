const choose=s=>document.querySelector(s),list=s=>Array.from(document.querySelectorAll(s));
const termNav=list('.controls nav a'), subjects=list('.subjects a'), sections=list('.term'), input=choose('input'), state=choose('#status'), last=choose('#last');
function getLast(){
 try{
  last.hidden=true;const [href,h]=JSON.parse(localStorage.getItem(window.readerKey?.()||'grade5-last-v1')||'[]');
  if(/^(?:[ksc][12]-)?(concept|work|solutions)2?\.html\?unit=[1-8]#[a-zA-Z0-9-]+$/.test(href)){last.hidden=false;last.href=href;last.textContent=h}
 }catch{}
}
function render(){
 const norm=x=>x.normalize('NFC').replace(/\s/g,'').toLowerCase();
 const key=norm(input.value);
 const [subject,semester]=(sections.find(b=>b.id===location.hash.slice(1))||sections[0]).dataset.code;
 function set(a,code,active){
  a.href='#'+sections.find(b=>b.dataset.code===code).id;
  if(!key&&active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 }
 subjects.forEach(a=>set(a,a.dataset.sub+semester,subject===a.dataset.sub));
 termNav.forEach((a,i)=>set(a,subject+(i+1),semester==i+1));
 let matches=0;
 sections.forEach(box=>{
  let seen=0;
  box.querySelectorAll('article').forEach(card=>{
   const hit=!key||norm(card.textContent+' '+(card.dataset.tags||'')).includes(key);
   card.hidden=!hit;if(hit)seen++;
   card.querySelector('details').open=!!key&&hit;
  });
  box.hidden=key?!seen:box.dataset.code!==subject+semester;
  box.querySelector('.library').hidden=!!key;
  matches+=seen;
 });
 state.textContent=key?(matches?'네 과목에서 '+matches+'개 단원과 활동을 찾았어요.':'찾는 단원이 없어요. 검색어를 짧게 써 보세요.'):'';
}
[...subjects,...termNav].forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;
 e.preventDefault();input.value='';
 try{history.pushState(null,'',a.hash)}catch{location.hash=a.hash}
 render()
}));
window.addEventListener('hashchange',render);
window.addEventListener('popstate',()=>{input.value='';render()});
window.addEventListener('pageshow',()=>{getLast();render()});
input.addEventListener('input',render);
getLast();render();
