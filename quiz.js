(() => {
  'use strict';
  const KEY='chopped-iq-leg16-v1';
  const QUESTIONS=[
    {id:'poll',kind:'poll',tag:'League poll',text:'Should we do a Chopped playoff league?',options:['Yes','No']},
    {id:'tackleMath',tag:'Rules & technicalities',type:'football',text:'A wide receiver records five catches for 80 yards and no touchdowns. How many fantasy points did he/they score in PPR?',options:['8','13','23','33'],correct:'33',right:'33 points: 13 receiving points plus 20 for the tackle.',wrong:'WRONG - you forgot to ask if they also recorded a tackle which they did. The correct answer is 33.'},
    {id:'doug',tag:'Basic mathematics',type:'lore',text:'Which number falls between 16 and 18?',options:['15','16','18','Fuck you Doug'],correct:'Fuck you Doug',wrong:'The correct answer is Fuck you Doug.'},
    {id:'faab',tag:'Fantasy finance',type:'football',text:'What does FAAB stand for?',options:['Fantasy Auction Allocation Balance','Free Agent Acquisition Budget','Fuck Around And Find Out','Fantasy Annual Auction Budget'],correct:'Free Agent Acquisition Budget'},
    {id:'wr',tag:'Tackle industrial complex',type:'football',text:'Excluding Travis Hunter, which of these wide receivers is tied for the second-most defensive tackles this season?',options:['Chris Olave','Ja\'Marr Chase','Malik Nabers','Luther Burden III'],correct:"Ja'Marr Chase",detail:'Ja’Marr Chase, Makai Lemon and Malachi Fields are tied with four tackles each. Drake London leads with seven.'},
    {id:'nonwr',tag:'Tackle industrial complex',type:'football',text:'Which of these non-WRs has recorded the most defensive tackles this season?',options:['Trevor Lawrence','Chase Brown','Trey McBride','Isaiah Likely'],correct:'Trey McBride',detail:'McBride is tied at three tackles with Hunter Henry, T.J. Hockenson and Justin Herbert. Non-WR tackles do not count toward the Chopped tackle bonus.'},
    {id:'bid',tag:'Questionable financial decisions',type:'lore',text:'Some idiot bid $66,417 on which player?',options:['Amon-Ra St. Brown','Christian McCaffrey','Jaxon Smith-Njigba','Justin Jefferson'],correct:'Jaxon Smith-Njigba',detail:'Jordon made the $66,417 bid.'},
    {id:'margin',tag:'Near-death experiences',type:'lore',text:'What was the smallest margin of elimination in Chopped II?',options:['0.17 points','0.73 points','2.87 points','4.36 points'],correct:'0.17 points',detail:'In Leg 11, Nick escaped elimination by beating Shane 116.06 to 115.89. A 0.17-point difference.'},
    {id:'draft',tag:'The draft audit',type:'lore',text:'Whose originally drafted players have scored the most points for their original team throughout Chopped II?',options:['Kevin','Rob','Jordon','Cody'],correct:'Jordon',detail:'Original draft picks, starter points through Leg 15. No acquired-player points or captain bonuses.',table:[['Jordon','649.62'],['Kevin','595.78'],['Rob','520.94'],['Cody','482.78'],['Nick','447.42'],['Doug','292.92'],['Nathan','240.58'],['Austin','140.00'],['Shane','105.24']]},
    {id:'baby',tag:'League family history',type:'lore',text:'Who was (technically) the second league baby?',options:['Naomi','Charlie','Michael','Amar'],correct:'Michael'},
    {id:'camp',tag:'Fantasy Camp',type:'lore',text:"Why won't Nick be attending Fantasy Camp this year?",options:['Scared','Brother might have a birthday','Doesn’t like any of us','Busy protesting'],correct:'any',right:'All answers are correct.'}
  ];
  const byId=Object.fromEntries(QUESTIONS.map(q=>[q.id,q]));
  const total=QUESTIONS.filter(q=>q.kind!=='poll').length;
  const app=document.getElementById('quiz-app');
  if(!app)return;
  function shuffle(values){
    const a=[...values];for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a;
  }
  function escapeHtml(x){return String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;')}
  function newState(){return {order:['poll',...shuffle(QUESTIONS.filter(q=>q.kind!=='poll').map(q=>q.id))],options: Object.fromEntries(QUESTIONS.map(q=>[q.id,q.kind==='poll'?q.options:shuffle(q.options)])),index:0,answers:{},phase:'question',done:false}}
  let memoryState=null;
  function loadState(){
    try{const s=JSON.parse(localStorage.getItem(KEY)||'null');
      if(s&&Array.isArray(s.order)&&s.order.length===QUESTIONS.length&&s.order[0]==='poll'&&new Set(s.order).size===QUESTIONS.length&&s.order.every(id=>byId[id])&&s.options&&s.answers&&Number.isInteger(s.index)&&s.index>=0&&s.index<QUESTIONS.length&&['question','feedback'].includes(s.phase))return s;
    }catch{}
    return memoryState;
  }
  let state=loadState()||newState();
  // Preserve in-progress answers from the former modal. Poll is unscored.
  if(state.phase==='feedback'&&state.order[state.index]==='poll'){state.index++;state.phase='question';}
  function save(){memoryState=state;try{localStorage.setItem(KEY,JSON.stringify(state))}catch{}}
  function good(q, answer){return q.kind!=='poll'&&(q.correct==='any'||answer===q.correct)}
  function points(){return QUESTIONS.filter(q=>q.kind!=='poll'&&Object.hasOwn(state.answers,q.id)&&good(q,state.answers[q.id])).length}
  function bar(){const count=Object.keys(state.answers).length;return '<div class="quiz-steps" aria-label="'+count+' of '+QUESTIONS.length+' answered">'+state.order.map((id,i)=>'<span class="'+(Object.hasOwn(state.answers,id)?'filled':i===state.index?'active':'')+'"></span>').join('')+'</div>';}
  function header(label){return '<div class="quiz-top"><span class="quiz-logo">Chopped II Quiz</span><span class="quiz-count">'+escapeHtml(label)+'</span></div>';}
  function focus(sel){const el=app.querySelector(sel);if(el)el.focus({preventScroll:true});}
  function bringIntoView(){if(app.getBoundingClientRect().top<0||app.getBoundingClientRect().top>innerHeight-180)app.scrollIntoView({block:'start',behavior:'auto'});}
  function render(moveFocus=false){
    if(state.done){renderResult();if(moveFocus){bringIntoView();focus('.result-inner h2')}return;}
    const q=byId[state.order[state.index]],answer=state.answers[q.id];
    if(state.phase==='feedback'&&answer!==undefined){renderFeedback(q,answer);if(moveFocus){bringIntoView();focus('.feedback-center h2')}return;}
    const pos=q.kind==='poll'?'Poll':('Question '+state.index+' of '+total);
    const options=(state.options[q.id]||q.options).filter(x=>q.options.includes(x));
    app.innerHTML='<section class="quiz-question">'+header(pos)+bar()+'<div class="quiz-question-inner"><h2 tabindex="-1" class="quiz-question-text">'+escapeHtml(q.text)+'</h2><div class="quiz-options">'+options.map((v,i)=>'<button type="button" class="quiz-option" data-option="'+i+'"><span class="answer-letter">'+String.fromCharCode(65+i)+'</span><span>'+escapeHtml(v)+'</span></button>').join('')+'</div></div>'+(q.kind==='poll'?'<p class="quiz-foot">Your vote stays on this device and does not count toward your score.</p>':'')+'</section>';
    app.querySelectorAll('button[data-option]').forEach(b=>b.onclick=()=>choose(q,options[Number(b.dataset.option)]));
    if(moveFocus){bringIntoView();focus('.quiz-question-text')}
  }
  function choose(q,answer){
    if(!q.options.includes(answer)||state.phase!=='question'||Object.hasOwn(state.answers,q.id))return;
    state.answers[q.id]=answer;
    if(q.kind==='poll'){state.index++;state.phase='question'}else state.phase='feedback';
    save();render(true);
  }
  function confetti(){
    return '<div class="quiz-sparkle confetti" aria-hidden="true">'+Array.from({length:24},(_,i)=>'<i style="--x:'+((Math.sin(i*2.399)*42+50).toFixed(1))+'%;--r:'+(i*39)+'deg;--d:'+(i%6*32)+'ms;--c:'+['#498666','#b6cea9','#ba9757','#a9c8b3'][i%4]+'"></i>').join('')+'</div>';
  }
  function renderFeedback(q,answer){
    const correct=good(q,answer),kind=correct?'correct':'wrong';
    const word=correct?'Correct':'Wrong';
    const detail=correct?(q.correct==='any'?'All answers are correct.':q.correct):(q.wrong||'Correct answer: '+q.correct);
    const explain=correct?(q.right||detail):detail;
    const last=state.index===state.order.length-1;
    const table=q.table?'<div class="quiz-draft-table">'+q.table.map(([n,p],i)=>'<div class="'+(i===0?'winner':'')+'"><span>'+escapeHtml(n)+'</span><b>'+escapeHtml(p)+'</b></div>').join('')+'</div>':'';
    app.innerHTML='<section class="quiz-feedback '+kind+'">'+header('Question '+state.index+' of '+total)+bar()+'<div class="feedback-scene">'+(correct?confetti():'')+'<div class="feedback-center"><span class="feedback-icon" aria-hidden="true">'+(correct?'✓':'×')+'</span><h2 tabindex="-1">'+word+'</h2><p>'+escapeHtml(explain)+'</p></div></div><div class="feedback-detail">'+(q.detail?'<p>'+escapeHtml(q.detail)+'</p>':'')+table+'<div class="quiz-answer-stat"><span>Score so far</span><b>'+points()+' / '+total+'</b></div></div><button class="quiz-next" type="button">'+(last?'View results':'Next question')+' →</button></section>';
    app.querySelector('.quiz-next').onclick=()=>{
      if(last){state.done=true;save();render(true);return}
      state.index++;state.phase='question';save();render(true);
    };
  }
  function renderResult(){
    const score=points(),football=QUESTIONS.filter(q=>q.type==='football'),lore=QUESTIONS.filter(q=>q.type==='lore');
    const footballScore=football.filter(q=>good(q,state.answers[q.id])).length,loreScore=lore.filter(q=>good(q,state.answers[q.id])).length;
    const marks=state.order.filter(id=>id!=='poll').map(id=>good(byId[id],state.answers[id])?'🟩':'🟥').join('');
    const shareText='Chopped II Quiz · '+score+'/'+total+'\n'+marks+'\nFootball: '+footballScore+'/'+football.length+' · League: '+loreScore+'/'+lore.length+'\nhttps://kscrivano.github.io/chopped-scoreboard/#quiz-promo';
    app.innerHTML='<section class="quiz-result">'+header('Results')+bar()+'<div class="result-splash">'+(score===total?confetti():'')+'<div class="result-inner"><h2 tabindex="-1">Your score</h2><div class="result-score"><b>'+score+'</b><span>/ '+total+'</span></div></div></div><div class="result-marks" aria-label="'+score+' out of '+total+' correct">'+state.order.filter(id=>id!=='poll').map(id=>'<span class="'+(good(byId[id],state.answers[id])?'yes':'no')+'">'+(good(byId[id],state.answers[id])?'✓':'×')+'</span>').join('')+'</div><div class="result-metrics"><div><span>Football</span><b>'+footballScore+'/'+football.length+'</b></div><div><span>League</span><b>'+loreScore+'/'+lore.length+'</b></div></div><div class="result-actions"><button type="button" id="quiz-share">Share result</button><button type="button" id="quiz-copy">Copy score</button></div><p id="quiz-copy-status" class="quiz-foot" role="status"></p><a href="#standings" class="quiz-back">Back to standings</a></section>';
    const status=app.querySelector('#quiz-copy-status');
    async function copyScore(){try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(shareText);status.textContent='Score copied.';}
      catch{const area=document.createElement('textarea');area.className='share-fallback';area.value=shareText;area.readOnly=true;status.replaceChildren(document.createTextNode('Select and copy your score:'),area);area.focus();area.select();}}
    app.querySelector('#quiz-copy').onclick=copyScore;
    app.querySelector('#quiz-share').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Chopped II Quiz',text:shareText});return}catch(e){if(e?.name==='AbortError')return;}}await copyScore();};
  }
  render();
})();
