const qs=window.QUESTIONS;
const labels={"1":"作业 1","1.5":"作业 1.5","2":"作业 2","3":"作业 3","4":"作业 4","5":"作业 5","6":"作业 6","7":"作业 7","8":"作业 8","9":"作业 9"};
let list=[],answers={},index=0,locked=false,session="";
const $=s=>document.querySelector(s),landing=$("#landing"),quiz=$("#quiz"),result=$("#result");
let pool=qs,byAssignment={};
function start(key){if(key==="book")return retry();session=key;list=key==="all"?pool:byAssignment[key];answers={};index=0;locked=false;landing.hidden=true;result.hidden=true;quiz.hidden=false;$("#quizname").textContent=key==="all"?"全部作业":labels[key];render();window.scrollTo(0,0)}
function render(){const q=list[index],key=q.assignment+"-"+q.number,selected=answers[key]||[];$("#counter").textContent=`第 ${index+1} / ${list.length} 题`;
$("#answered").textContent=`已答 ${Object.values(answers).filter(a=>a.length).length} 题`;
$("#bar").style.width=`${(index+1)/list.length*100}%`;
$("#prev").disabled=index===0;$("#next").disabled=index===list.length-1;
$("#dots").innerHTML=list.length<=45?list.map((x,j)=>`<button class="dot ${answers[x.assignment+"-"+x.number]!==undefined?"done":""} ${j===index?"current":""}" aria-label="第 ${j+1} 题" data-i="${j}"></button>`).join(""):"";
const correct=[...q.answer],done=locked||complete(q),right=isRight(q);
const feedback=done
 ? `<div role="status" class="verdict ${right?'good':'bad'}"><b>${!selected.length?'未作答':right?'✓ 答对了':'✗ 答错了'}</b>　${answerLabel(q)}：${q.judge?q.options[q.answer]:q.answer}</div>`
 : correct.length>1?`<p role="status" class="hint">${selected.length?'✓ 选项正确，请继续选择':'多选题，请选出所有正确项'}</p>`:'';
$("#question").innerHTML=[
 `<p class="eyebrow">${labels[q.assignment]}　/　第 ${q.number} 题　/　${q.judge?'判断题':correct.length>1?'多选题':'单选题'}</p><h2>${esc(q.stem)}</h2>`,
 q.figure?`<figure><img src="${q.figure}" alt="题目配图"></figure>`:"",
 ...Object.entries(q.options).map(([k,v])=>{
  const picked=selected.includes(k),good=correct.includes(k)&&(done||picked),bad=picked&&!correct.includes(k);
  return `<button class="option ${good?'correct':bad?'wrong':''}" data-answer="${k}" ${done||picked?'disabled':''}><span class="letter">${k}</span><span>${esc(v)}</span><b>${good?'✓':bad?'✗':''}</b></button>`
 }),feedback].join("");
$("#question").querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{
 if(locked||complete(q)||selected.includes(b.dataset.answer))return;
 answers[key]=[...selected,b.dataset.answer];
 if(complete(q)&&!isRight(q))recordMistake(q);
 render();
 const msg=$(".verdict");
 if(msg&&msg.getBoundingClientRect().bottom>innerHeight)msg.scrollIntoView({block:"nearest"});
});
$("#dots").querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{index=+b.dataset.i;render()})}
function esc(x){return String(x).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]))}
function finish(){if(!locked) list.filter(q=>answers[qid(q)]&&!complete(q)).forEach(recordMistake); locked=true;const total=list.length,done=Object.values(answers).filter(a=>a.length).length,correct=list.filter(q=>{const a=answers[q.assignment+"-"+q.number]||[],b=[...q.answer];return a.length===b.length&&a.every(x=>b.includes(x))}).length;quiz.hidden=true;result.hidden=false;result.innerHTML=`<div class="resulthead"><p class="eyebrow">练习完成　/　${session==="all"?"全部作业":labels[session]}</p><div class="score">${correct}<span style="font-size:20px;color:#6e756b"> / ${total}</span></div><p>已作答 ${done} 题，正确率 ${done?Math.round(correct/done*100):0}%</p><button class="quiet" id="review">查看本次错题</button></div><div id="mistakes"></div><button class="restart" id="again">再做一次</button>`;const misses=list.filter(q=>{const a=answers[q.assignment+"-"+q.number]||[],b=[...q.answer];return a.length!==b.length||a.some(x=>!b.includes(x))});$("#mistakes").innerHTML=misses.length?misses.map(q=>`<div class="mistake"><h3>${labels[q.assignment]} · 第 ${q.number} 题</h3><p>${esc(q.stem)}</p>${q.figure?`<img src="${q.figure}" style="max-width:100%;max-height:220px">`:""}<p>你的答案：${(answers[q.assignment+"-"+q.number]||[]).join("")||"未作答"}</p><p class="correctline">${answerLabel(q)}：${q.answer}　${esc(q.answer.split("").map(k=>q.options[k]).filter(Boolean).join("；"))}</p></div>`).join(""):"<p>全对，做得不错。</p>";
addResultLinks();$("#again").onclick=()=>start(session);$("#review").onclick=()=>{result.hidden=true;quiz.hidden=false;locked=true;const first=list.findIndex(q=>!isRight(q));index=first<0?0:first;render()}}
const order=["1","1.5","2","3","4","5","6","7","8","9"];
function complete(q){
 const a=answers[qid(q)]||[];
 return a.length>=q.answer.length||a.some(k=>!q.answer.includes(k))
}
function answerLabel(q){return q.assignment==='6'?'参考答案':'正确答案'}
function mode(type){
 const modes=[['all','全部题型'],['choice','选择题'],['judge','判断题']];
 const match=(q,t)=>t==='all'||Boolean(q.judge)===(t==='judge');
 pool=qs.filter(q=>match(q,type));
 byAssignment={};
 for(const q of pool)(byAssignment[q.assignment]??=[]).push(q);
 $("#modes").innerHTML=modes.map(([t,name])=>`<button data-type="${t}" aria-pressed="${type===t}">${name} ${qs.filter(q=>match(q,t)).length}</button>`).join("");
 $("#modes").querySelectorAll("button").forEach(b=>b.onclick=()=>mode(b.dataset.type));
 $("#assignments").innerHTML='<div class="assignment-list">'+order.filter(k=>byAssignment[k]).map(k=>{
  const v=byAssignment[k],j=v.filter(q=>q.judge).length;
  const desc=[v.length-j&&'选择 '+(v.length-j),j&&'判断 '+j].filter(Boolean).join(' · ');
  return `<button class="assignment" data-key="${k}"><b>${labels[k]}</b><span>${desc}</span></button>`
 }).join("")+`<button class="assignment all" data-key="all"><b>全部作业</b><span>共 ${pool.length} 题</span></button></div>`;
 $("#assignments").querySelectorAll("[data-key]").forEach(b=>b.onclick=()=>start(b.dataset.key));
}
mode('all');
$("#prev").onclick=()=>{index--;render()};$("#next").onclick=()=>{index++;render()};$("#finish").onclick=$("#finishTop").onclick=finish;$("#back").onclick=()=>{quiz.hidden=true;landing.hidden=false};

const storageKey='se-quiz-cn:mistakes:v1', bookPanel=$('#wrongBook');
const qid=q=>q.assignment+'-'+q.number;
const isRight=q=>(answers[qid(q)]||[]).slice().sort().join('')===[...q.answer].sort().join('');
let memoryBook={},canSave=true,filterKey='all',retryList=[];
labels.book='错题重练';
function readBook(){
 if(canSave)try{
  const data=JSON.parse(localStorage.getItem(storageKey)||'{}');
  if(data&&typeof data==='object'&&!Array.isArray(data)) memoryBook=data;
 }catch(e){canSave=false}
 return memoryBook
}
function writeBook(data){
 memoryBook=data;
 try{localStorage.setItem(storageKey,JSON.stringify(data));canSave=true}catch(e){canSave=false}
 entry()
}
function recordMistake(q){
 const data=readBook(),id=qid(q);
 data[id]={choice:answers[id].slice().sort().join(''),count:(Number(data[id]?.count)||0)+1,time:Date.now()};
 writeBook(data)
}
function saved(){
 const data=readBook();
 return qs.filter(q=>data[qid(q)]).sort((a,b)=>data[qid(b)].time-data[qid(a)].time)
}
function notice(){return canSave?'仅保存在当前浏览器。重练答对后可手动移除。':'浏览器无法保存记录，当前错题只能临时保留。'}
function entry(){
 $('#bookEntry').innerHTML='<button class="booklink" id="openBook">我的错题本　'+saved().length+' 题　›</button>';
 $('#openBook').onclick=showBook
}
function addResultLinks(){
 $('#result').insertAdjacentHTML('afterbegin','<div class="quiztop"><button class="quiet" id="resultHome">← 作业目录</button><button class="booklink" id="resultBook">我的错题本 · '+saved().length+' 题</button></div><p class="booknote">'+notice()+'</p>');
 $('#resultHome').onclick=home;$('#resultBook').onclick=showBook;window.scrollTo(0,0)
}
function home(){
 bookPanel.hidden=quiz.hidden=result.hidden=true;landing.hidden=false;entry();window.scrollTo(0,0)
}
function showBook(){
 landing.hidden=quiz.hidden=result.hidden=true;bookPanel.hidden=false;
 const all=saved(),keys=order.filter(k=>all.some(q=>q.assignment===k));
 if(!keys.includes(filterKey))filterKey='all';
 const rows=all.filter(q=>filterKey==='all'||q.assignment===filterKey);
 bookPanel.innerHTML='<div class="quiztop"><button class="quiet" id="homeBook">← 作业目录</button><span>共 '+all.length+' 题</span></div><h2>我的错题本</h2><p class="booknote">'+notice()+'</p>'+
 (all.length?'<div class="booktools"><select aria-label="按作业筛选" id="filterBook"><option value="all">全部作业</option>'+keys.map(k=>'<option value="'+k+'">'+labels[k]+'</option>').join('')+'</select><button id="retryBook" class="restart">重练这 '+rows.length+' 题</button></div>':'<p>还没有错题。答错的题会出现在这里，未答题不会收录。</p>')+
 rows.map((q,j)=>{
  const d=memoryBook[qid(q)];
  return '<article class="mistake"><div class="quiztop"><b>'+labels[q.assignment]+' · 第 '+q.number+' 题　错 '+Number(d.count)+' 次</b><button class="quiet" data-remove="'+j+'">已掌握，移除</button></div><p>'+esc(q.stem)+'</p>'+(q.figure?'<img src="'+q.figure+'" alt="题目配图" style="max-width:100%">':'')+Object.entries(q.options).map(([k,v])=>'<div>'+k+'. '+esc(v)+'</div>').join('')+'<details><summary>查看上次错选和答案</summary>上次错选 '+esc(d.choice)+'　'+(q.assignment==='6'?'参考答案':'正确答案')+' '+q.answer+'</details></article>'
 }).join('');
 $('#homeBook').onclick=home;
 if(all.length){
  $('#filterBook').value=filterKey;
  $('#filterBook').onchange=e=>{filterKey=e.target.value;showBook()};
  $('#retryBook').onclick=()=>{retryList=rows;retry()};
  bookPanel.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{
   const data=readBook();delete data[qid(rows[+b.dataset.remove])];writeBook(data);showBook()
  })
 }
 window.scrollTo(0,0)
}
function retry(){
 session='book';list=retryList.slice();answers={};index=0;locked=false;
 landing.hidden=result.hidden=bookPanel.hidden=true;quiz.hidden=false;
 $('#quizname').textContent='错题重练';render();window.scrollTo(0,0)
}
$('#back').onclick=()=>session==='book'?showBook():home();
window.addEventListener('storage',e=>{if(e.key===storageKey||e.key===null){entry();if(!bookPanel.hidden)showBook()}});
entry();
