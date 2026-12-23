(() => {
  'use strict';
  const KEY='chopped-iq-leg16-v1';
  const QUESTIONS=[
    {id:'poll',kind:'poll',tag:'League poll',text:'Should we do a Chopped playoff league?',options:['Yes','No']},
    {id:'tackleMath',tag:'Rules & technicalities',type:'football',text:'A wide receiver records five catches for 80 yards and no touchdowns. How many fantasy points did he/they score in PPR?',options:['8','13','23','33'],correct:'33',right:'Correct. You’re finally catching on to how this league works.',wrong:'WRONG — you forgot to ask if he also recorded a tackle. Which he did.'},
    {id:'doug',tag:'Basic mathematics',type:'lore',text:'Which number falls between 16 and 18?',options:['15','16','18','Fuck you Doug'],correct:'Fuck you Doug',right:'Precisely. A flawless understanding of league mathematics.',wrong:'The correct answer is, of course, Fuck you Doug.'},
    {id:'faab',tag:'Fantasy finance',type:'football',text:'What does FAAB stand for?',options:['Fantasy Auction Allocation Balance','Free Agent Acquisition Budget','Fuck Around And Find Out','Fantasy Annual Auction Budget'],correct:'Free Agent Acquisition Budget',right:'You know what the letters stand for. Whether you know how to spend it is another matter.'},
    {id:'wr',tag:'Tackle industrial complex',type:'football',text:'Excluding Travis Hunter, which of these wide receivers is tied for the second-most defensive tackles this season?',options:['Chris Olave','Ja\'Marr Chase','Malik Nabers','Luther Burden III'],correct:"Ja'Marr Chase",detail:'Ja’Marr Chase, Makai Lemon and Malachi Fields are tied with four tackles each. Drake London leads with seven.'},
    {id:'nonwr',tag:'Tackle industrial complex',type:'football',text:'Which of these non-WRs has recorded the most defensive tackles this season?',options:['Trevor Lawrence','Chase Brown','Trey McBride','Isaiah Likely'],correct:'Trey McBride',detail:'McBride is tied at three tackles with Hunter Henry, T.J. Hockenson and Justin Herbert. Tragically, none of those tackles count for Chopped’s WR bonus.'},
    {id:'bid',tag:'Questionable financial decisions',type:'lore',text:'Some idiot bid $66,417 on which player?',options:['Amon-Ra St. Brown','Christian McCaffrey','Jaxon Smith-Njigba','Justin Jefferson'],correct:'Jaxon Smith-Njigba',detail:'That idiot was Jordon.'},
    {id:'margin',tag:'Near-death experiences',type:'lore',text:'What was the smallest margin of elimination in Chopped II?',options:['0.17 points','0.73 points','2.87 points','4.36 points'],correct:'0.17 points',detail:'In Leg 11, Nick escaped elimination by beating Shane 116.06 to 115.89. A 0.17-point difference.'},
    {id:'draft',tag:'The draft audit',type:'lore',text:'Whose originally drafted players have scored the most points for their original team throughout Chopped II?',options:['Kevin','Rob','Jordon','Cody'],correct:'Jordon',detail:'Original draft picks, starter points through Leg 15. No acquired-player points or captain bonuses.',table:[['Jordon','649.62'],['Kevin','595.78'],['Rob','520.94'],['Cody','482.78'],['Nick','447.42'],['Doug','292.92'],['Nathan','240.58'],['Austin','140.00'],['Shane','105.24']]},
    {id:'baby',tag:'League family history',type:'lore',text:'Who was (technically) the second league baby?',options:['Naomi','Charlie','Michael','Amar'],correct:'Michael',right:'Technically correct. The best kind of correct.'},
    {id:'camp',tag:'Fantasy Camp',type:'lore',text:"Why won't Nick be attending Fantasy Camp this year?",options:['Scared','Brother might have a birthday','Doesn’t like any of us','Busy protesting'],correct:'any',right:'Correct. All answers are correct.'}
  ];
  const byId=Object.fromEntries(QUESTIONS.map(q=>[q.id,q]));
  const total=QUESTIONS.filter(q=>q.kind!=='poll').length;
  const modal=document.getElementById('quiz-modal'), app=document.getElementById('quiz-app'), open=document.getElementById('open-quiz');
  if(!modal||!app||!open)return;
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
  let state=loadState();
  function save(){memoryState=state;try{localStorage.setItem(KEY,JSON.stringify(state))}catch{} updateLaunch()}
  function updateLaunch(){const label=state?.done?'View your result':state?'Continue quiz':'Take the quiz';open.innerHTML=escapeHtml(label)+' <span aria-hidden="true">↗</span>';}
  function good(q, answer){return q.kind!=='poll'&&(q.correct==='any'||answer===q.correct)}
  function points(){return QUESTIONS.filter(q=>q.kind!=='poll'&&Object.hasOwn(state.answers,q.id)&&good(q,state.answers[q.id])).length}
  function bar(){const count=Object.keys(state.answers).length;return '<div class="quiz-steps" aria-label="'+count+' of '+QUESTIONS.length+' answered">'+state.order.map((id,i)=>'<span class="'+(Object.hasOwn(state.answers,id)?'filled':i===state.index?'active':'')+'"></span>').join('')+'</div>';}
  function header(label){return '<div class="quiz-top"><span class="quiz-logo">CHOPPED <i>IQ</i></span><span class="quiz-count">'+escapeHtml(label)+'</span><button type="button" class="quiz-close" aria-label="Close quiz">×</button></div>';}
  function focus(sel){const el=app.querySelector(sel);if(el)el.focus({preventScroll:true});app.scrollTop=0;}
  function render(){
    if(!state){state=newState();save();}
    modal.className='quiz-modal'+(state.done?' quiz-completed':'');
    if(state.done){renderResult();return;}
    const q=byId[state.order[state.index]],answer=state.answers[q.id];
    if(state.phase==='feedback'&&answer!==undefined){renderFeedback(q,answer);return;}
    const pos=q.kind==='poll'?'POLL':('QUESTION '+state.index+' / '+total);
    const options=(state.options[q.id]||q.options).filter(x=>q.options.includes(x));
    app.innerHTML='<section class="quiz-question">'+header(pos)+bar()+'<div class="question-art" aria-hidden="true"><span>?</span><i></i><i></i></div><div class="quiz-question-inner"><p class="quiz-category">'+escapeHtml(q.tag)+'</p><h2 tabindex="-1" class="quiz-question-text">'+escapeHtml(q.text)+'</h2><div class="quiz-options">'+options.map((v,i)=>'<button type="button" class="quiz-option" data-option="'+i+'"><span class="answer-letter">'+String.fromCharCode(65+i)+'</span><span>'+escapeHtml(v)+'</span><span aria-hidden="true" class="option-arrow">↗</span></button>').join('')+'</div></div><p class="quiz-foot">'+(q.kind==='poll'?'Does not affect your score. Your vote stays on this device.':'One point per correct answer. No pressure. Probably.')+'</p></section>';
    app.querySelectorAll('button[data-option]').forEach(b=>b.onclick=()=>choose(q,options[Number(b.dataset.option)]));
    bindClose();focus('.quiz-question-text');
  }
  function choose(q,answer){
    if(!q.options.includes(answer)||state.phase!=='question'||Object.hasOwn(state.answers,q.id))return;
    state.answers[q.id]=answer;state.phase='feedback';save();render();
  }
  function bindClose(){const b=app.querySelector('.quiz-close');if(b)b.onclick=()=>modal.close();}
  function confetti(kind){
    if(kind==='wrong')return '<div class="quiz-sparkle wrong-rays" aria-hidden="true"><span>×</span><span>×</span><span>×</span><span>×</span></div>';
    return '<div class="quiz-sparkle confetti" aria-hidden="true">'+Array.from({length:18},(_,i)=>'<i style="--x:'+((Math.sin(i*2.399)*42+50).toFixed(1))+'%;--r:'+(i*39)+'deg;--d:'+(i%6*38)+'ms;--c:'+['#f7dd75','#d7f5be','#fcf4df','#e9a5e2','#fca98e'][i%5]+'"></i>').join('')+'</div>';
  }
  function renderFeedback(q,answer){
    const poll=q.kind==='poll',correct=good(q,answer),kind=poll?'poll':correct?'correct':'wrong';
    const word=poll?'VOTE IN!':correct?'CORRECT!':'WRONG!';
    const detail=poll?'Your answer: '+answer+'. Saved on this device; shared vote totals are disabled.':(correct?q.right||'You got it!':q.wrong||'Not quite. The correct answer was '+q.correct+'.');
    const last=state.index===state.order.length-1;
    const table=q.table?'<div class="quiz-draft-table">'+q.table.map(([n,p],i)=>'<div class="'+(i===0?'winner':'')+'"><span>'+escapeHtml(n)+'</span><b>'+escapeHtml(p)+'</b></div>').join('')+'</div>':'';
    app.innerHTML='<section class="quiz-feedback '+kind+'">'+header(poll?'POLL COMPLETE':('QUESTION '+state.index+' / '+total))+bar()+'<div class="feedback-scene">'+confetti(kind)+'<div class="feedback-center"><span class="feedback-icon" aria-hidden="true">'+(poll?'✓':correct?'✓':'×')+'</span><h2 tabindex="-1">'+word+'</h2><p>'+escapeHtml(detail)+'</p></div></div><div class="feedback-detail">'+(q.detail?'<p>'+escapeHtml(q.detail)+'</p>':'')+table+'<div class="quiz-answer-stat"><span>'+ (poll?'One very important decision':'SCORE SO FAR')+'</span><b>'+ (poll?'✓':points()+' / '+total)+'</b></div></div><button class="quiz-next" type="button">'+(last?'Reveal my result':'Next question')+' <span aria-hidden="true">→</span></button></section>';
    app.querySelector('.quiz-next').onclick=()=>{
      if(state.index>=state.order.length-1){state.done=true;save();render();return}
      state.index++;state.phase='question';save();render();
    };
    bindClose();focus('.feedback-center h2');
  }
  function persona(score){
    if(score===10)return {name:'Commissioner’s Burner Account',tag:'Certified Chopped Savant',emoji:'🏆',copy:'A deeply concerning amount of league knowledge. You’re either the commissioner or you should start billing for your services.'};
    if(score>=8)return {name:'Fantasy Camp Hall Monitor',tag:'League historian',emoji:'🧠',copy:'You know all the lore, the rules, and the things that should have stayed in the group chat. An impressive and slightly worrying résumé.'};
    if(score>=6)return {name:'Waiver Wire Economist',tag:'Dangerously invested',emoji:'📈',copy:'You appear to understand this league. Most of the time. We’re not entirely sure that was worth the emotional investment.'};
    if(score>=4)return {name:'Group Chat Lurker',tag:'Here for the drama',emoji:'👀',copy:'You read enough messages to know what’s going on, but not enough to get dragged into a twenty-message argument about a tackle.'};
    if(score>=2)return {name:'Fantasy Camp No-Show',tag:'Professionally unbothered',emoji:'🏕️',copy:'Somewhere in your browser there is a league you technically belong to. At least you showed up for the quiz.'};
    return {name:'Sleeper App Uninstalled',tag:'Free from fantasy',emoji:'🪦',copy:'You have achieved the kind of peace the rest of us can only dream about. Please remember us when you go outside.'};
  }
  function renderResult(){
    const score=points(),p=persona(score),football=QUESTIONS.filter(q=>q.type==='football'),lore=QUESTIONS.filter(q=>q.type==='lore');
    const footballScore=football.filter(q=>good(q,state.answers[q.id])).length,loreScore=lore.filter(q=>good(q,state.answers[q.id])).length;
    const identity=score===total?'Suspiciously well-rounded.':footballScore/football.length>loreScore/lore.length?'You came for the football.':'You came for the group chat.';
    const marks=state.order.filter(id=>id!=='poll').map(id=>good(byId[id],state.answers[id])?'🟩':'🟥').join('');
    const shareText='CHOPPED IQ • '+score+'/'+total+'\n'+p.emoji+' '+p.name+'\n'+marks+'\n'+identity+'\nhttps://kscrivano.github.io/chopped-scoreboard/#quiz-promo';
    app.innerHTML='<section class="quiz-result">'+header('YOUR RESULT')+'<div class="result-splash">'+confetti('correct')+'<div class="result-inner"><div class="result-emoji" aria-hidden="true">'+p.emoji+'</div><span class="result-tag">'+escapeHtml(p.tag)+'</span><h2 tabindex="-1">'+escapeHtml(p.name)+'</h2><div class="result-score"><b>'+score+'</b><span>/ '+total+'</span></div><p>'+escapeHtml(p.copy)+'</p></div></div><div class="result-marks" aria-label="'+score+' out of '+total+' correct">'+state.order.filter(id=>id!=='poll').map(id=>'<span class="'+(good(byId[id],state.answers[id])?'yes':'no')+'">'+(good(byId[id],state.answers[id])?'✓':'×')+'</span>').join('')+'</div><div class="result-metrics"><div><span>Football IQ</span><b>'+footballScore+'/'+football.length+'</b></div><div><span>League lore</span><b>'+loreScore+'/'+lore.length+'</b></div></div><p class="result-identity">'+escapeHtml(identity)+'</p><div class="result-actions"><button type="button" id="quiz-share">Share result ↗</button><button type="button" id="quiz-copy">Copy score</button></div><p id="quiz-copy-status" class="quiz-foot" role="status"></p><button type="button" class="quiz-back">Back to scoreboard</button><p class="quiz-foot">Saved privately on this browser · Poll not scored</p></section>';
    const status=app.querySelector('#quiz-copy-status');
    async function copyScore(){
      try{if(!navigator.clipboard?.writeText)throw Error();await navigator.clipboard.writeText(shareText);status.textContent='Copied! Let the group chat judge you.';}
      catch{const area=document.createElement('textarea');area.className='share-fallback';area.value=shareText;area.readOnly=true;status.replaceChildren(document.createTextNode('Select and copy your result:'),area);area.focus();area.select();}
    }
    app.querySelector('#quiz-copy').onclick=copyScore;
    app.querySelector('#quiz-share').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'Chopped IQ',text:shareText});return}catch(e){if(e?.name==='AbortError')return;}}await copyScore();};
    app.querySelector('.quiz-back').onclick=()=>modal.close();
    bindClose();focus('.result-inner h2');
  }
  updateLaunch();
  open.onclick=()=>{state=loadState()||state||newState();save();if(!modal.open)modal.showModal();document.body.classList.add('quiz-open');render();};
  modal.addEventListener('close',()=>{document.body.classList.remove('quiz-open');updateLaunch();open.focus({preventScroll:true})});
})();
