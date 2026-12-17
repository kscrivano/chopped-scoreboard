(() => {
  const host = document.getElementById('chopped-extras');
  if (!host) return;
  const db = 'https://chopped-ii-default-rtdb.firebaseio.com/graveyard_v2/arcade_v1';
  const memory = {
    get(key) { try { return localStorage.getItem('respects.' + key) || ''; } catch { return ''; } },
    set(key, value) { try { localStorage.setItem('respects.' + key, value); } catch {} }
  };
  const css = document.createElement('style');
  css.textContent = `
    .burial{background:linear-gradient(#263c36,#496454 94%,#263c36 94%);border-radius:14px;padding:22px 3% 18px;margin-bottom:24px;text-align:center}
    .burial h2{color:#faf4df;font: bold 26px Georgia;margin:0 0 18px}
    .plots{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px 2%}
    .plots article{background:linear-gradient(110deg,#e8e7de,#c4c6bd);color:#253632;border-radius:50% 50% 3px 3px / 34px 34px 3px 3px;padding:22px 3px 14px;box-shadow:inset 0 0 0 4px #ffffff42,0 5px #91988e,0 9px #213a31;line-height:1.5;font-size:13px}
    .plots strong,.plots b,.plots em{display:block;font-family:Georgia,serif}
    .plots strong{font-size:22px}.plots b{font-size:16px}.plots em{margin:10px 7% 2px;border-top:1px solid #849389;padding-top:7px}
    @media(max-width:760px){.plots{grid-template-columns:repeat(2,minmax(0,1fr))}}

    #chopped-extras{margin:32px auto;color:#eee9d8}
    .memorial{background:#25382e;border-radius:14px;overflow:hidden;border:1px solid #405546}
    .memorial header{padding:16px 20px;border:0;display:flex;justify-content:space-between;align-items:center;gap:10px}
    .memorial h2{font:italic bold clamp(25px,5vw,38px)/1.1 Georgia,serif;margin:0;color:#fff6df}
    .memorial canvas{display:block;width:100%;height:clamp(245px,42vw,375px);touch-action:manipulation}
    .memorial canvas.active{cursor:crosshair}.memorial canvas:focus-visible{outline:3px solid #e0b35f;outline-offset:-4px}
    .memorial .foot{padding:14px 18px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
    .memorial button{background:#f3dfb3;color:#25382e;font-weight:750}
    .memorial .hud{font-size:13px;text-align:right}.shells{display:flex;justify-content:flex-end;gap:3px;margin-top:5px}
    .shells i{width:5px;height:10px;background:#dc9168;border-bottom:3px solid #e4c483;border-radius:2px}.shells i.spent{opacity:.2}
    .memorial .results{padding:0 18px 18px}.memorial h3{font-family:Georgia,serif;margin:10px 0}
    .memorial ol{margin:8px 0;padding:0;list-style:none}.memorial li{display:flex;gap:12px;padding:6px;border-bottom:1px solid #536454}
    .memorial li strong{margin-left:auto}.memorial .mine{background:#415545;color:#ffe1a1}
    .memorial form{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.memorial input{max-width:12em}
    .memorial [hidden]{display:none!important}
  `;
  document.head.append(css);
  const graves = [
    ['Shane',11,'115.89','Michael Mayer','1.90'],
    ['Austin',12,'104.49','Colston Loveland','0.00'],
    ['Nathan',13,'120.20','Jayden Daniels','0.40'],
    ['Doug',14,'140.58','Tee Higgins','6.10']
  ];
  host.innerHTML = `<section class="burial"><h2>The Graveyard</h2><div class="plots">${graves.map(([name,leg,total,player,pts])=>`<article><small>R.I.P.</small><strong>${name}</strong>Out in Week ${leg}<br>${total} pts<em>Cause of death</em><b>${player}</b>${pts} pts</article>`).join('')}</div></section><section class="memorial"><header><h2>Chopped Arcade</h2><div class="hud" hidden><span></span><div class="shells" aria-hidden="true"></div></div></header>
    <canvas aria-label="Arcade field with flying birds"></canvas>
    <div class="foot"><button type="button" class="start">Start round</button><span class="message" role="status"></span></div>
    <section class="results" hidden><h3>League leaderboard</h3><form hidden><label>Name <input required maxlength="24" autocomplete="nickname"></label><button>Save score</button></form>
    <div class="notice" role="status"></div><ol></ol></section></section>`;
  const el = s => host.querySelector(s);
  const canvas = el('canvas'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  let mode = 'idle', shells = 10, score = 0,  birds = [], effects = [];
  let width = 680, height = 300, elapsed = 0, waveAt = 0, last = 0, frame = 0, sound;
  let round = 0, handle = memory.get('name'), keyboard = false, aim = {x:0,y:0};
  let entries = {}, pendingSave = false;
  const form = el('form'), input = el('input');
  function tone(freq, end, duration, delay = 0, type = 'triangle', volume = .055) {
    if (!sound || sound.state !== 'running') return;
    const osc = sound.createOscillator(), gain = sound.createGain(), t = sound.currentTime + delay;
    osc.type = type; osc.frequency.setValueAtTime(freq,t); osc.frequency.exponentialRampToValueAtTime(end,t+duration);
    gain.gain.setValueAtTime(volume,t); gain.gain.exponentialRampToValueAtTime(.001,t+duration);
    osc.connect(gain); gain.connect(sound.destination); osc.start(t); osc.stop(t+duration);
  }
  const rect = (x,y,w,h,color) => {ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
  function polygon(points,color) {
    ctx.fillStyle=color;ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fill();
  }
  function drawBird(b) {
    const y = birdY(b), flap = Math.sin(elapsed*12+b.phase)>0 ? -9 : 6;
    ctx.save();ctx.translate(b.x,y);ctx.scale(b.dir,1);
    polygon([[-12,-2],[-6,0],[-2,-2],[7,-2],[8,2],[3,5],[-5,4]],'#483d32');
    polygon([[-5,0],[0,flap],[5,flap+2],[3,2]],'#816245');
    rect(4,-6,7,7,'#244d40');rect(9,-3,5,2,'#dda655');rect(8,-5,1.5,1.5,'#fff1c4');ctx.restore();
  }
  function draw() {
    const sky=ctx.createLinearGradient(0,0,0,height);sky.addColorStop(0,'#82999e');sky.addColorStop(.72,'#e9cf99');sky.addColorStop(1,'#b7af80');
    ctx.fillStyle=sky;ctx.fillRect(0,0,width,height);
    ctx.fillStyle='#efe0ad';ctx.beginPath();ctx.arc(width*.81,height*.27,19,0,2*Math.PI);ctx.fill();
    for(let layer=0;layer<2;layer++){const line=[[0,height]];for(let x=-5;x<=width+6;x+=5)line.push([x,height*(.58+layer*.09)+Math.sin(x/67+layer*3)*10+Math.cos(x/31)*3]);line.push([width,height]);polygon(line,layer?'#788b73':'#99a592')}
    for(let i=0;i<22;i++){const x=width*i/21,y=height*.71,h=14+(i*17%29);if(i%8<4)polygon([[x-h*.35,y],[x,y-h],[x+h*.35,y]],'#667c68')}
    rect(0,height*.71,width,height*.29,'#87956b');
    for(let i=0;i<85;i++){let x=(i*137.7)%width,y=height*(.73+((i*47)%26)/100);rect(x,y,3+i%5,1,'#71825f')}
    birds.forEach(drawBird);
    for(const e of effects){const age=elapsed-e.t;ctx.globalAlpha=Math.max(0,1-age/.55);ctx.strokeStyle='#fff2cc';ctx.beginPath();ctx.arc(e.x,e.y,9+age*55,0,Math.PI*2);ctx.stroke();
      if(e.hits){ctx.fillStyle='#fff';ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.fillText('×'+e.hits,e.x,e.y-13-age*20)}}
    ctx.globalAlpha=1;
    if(keyboard&&mode==='play'){ctx.strokeStyle='#fff';ctx.beginPath();ctx.arc(aim.x,aim.y,14,0,Math.PI*2);ctx.stroke()}
  }
  function resize() {
    const box=canvas.getBoundingClientRect(), ratio=Math.min(2,window.devicePixelRatio||1);
    const oldWidth=width,oldHeight=height;width=box.width||680;height=box.height||300;
    for(const b of birds){b.x*=width/oldWidth;b.y*=height/oldHeight;b.v*=width/oldWidth}
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);ctx.setTransform(ratio,0,0,ratio,0,0);draw();
  }
  function wave(first=false) {
    const lane=height*(.18+Math.random()*.31), speed=width*(.16+Math.random()*.04);
    for(const dir of [1,-1])for(let i=0;i<3;i++){
      const offset=(first?width*.18:0)-i*22;
      birds.push({x:dir===1?offset:width-offset,y:lane+(i-1)*9+(dir===1?0:5),dir,v:speed,phase:Math.random()*Math.PI*2});
    }
  }
  const birdY=b=>b.y+Math.sin(elapsed*3+b.phase)*5;
  function animate(now) {
    const dt=last?Math.min((now-last)/1000,.05):0;last=now;elapsed+=dt;
    if(mode==='play'){
      if(elapsed>=waveAt){wave();waveAt=elapsed+2.3}
      birds.forEach(b=>b.x+=b.dir*b.v*dt);birds=birds.filter(b=>b.dir===1?b.x<width+65:b.x>-65);
    }
    effects=effects.filter(e=>elapsed-e.t<.55);draw();
    if(mode==='play'||effects.length)frame=requestAnimationFrame(animate);
  }
  function hud() {
    el('.hud span').textContent=score+' bird'+(score===1?'':'s')+' · '+shells+' shots left';
    el('.shells').innerHTML=Array.from({length:10},(_,i)=>i<shells?'<i></i>':'<i class="spent"></i>').join('');
  }
  async function start() {
    if(mode==='play'||pendingSave)return;
    mode='play';round++;shells=10;score=0;birds=[];effects=[];elapsed=0;last=0;keyboard=false;waveAt=2.3;
    aim={x:width/2,y:height*.35};el('.results').hidden=true;el('.start').hidden=true;el('.hud').hidden=false;hud();
    canvas.tabIndex=0;canvas.classList.add('active');canvas.focus({preventScroll:true});
    canvas.setAttribute('aria-label','Tap the birds or use arrow keys to aim and Space to fire.');
    el('.message').textContent='Tap the birds. Time your shot to hit a flock.';
    wave(true);cancelAnimationFrame(frame);frame=requestAnimationFrame(animate);
    try{sound ||= new (window.AudioContext||window.webkitAudioContext)();await sound.resume();
      for(let i=0;i<7;i++)tone(160,48,.075,i*.055,'triangle');tone(520,210,.16,.41,'sawtooth',.026);
    }catch{}
  }
  function fire(x,y) {
    if(mode!=='play')return;
    const before=birds.length;birds=birds.filter(b=>Math.hypot(b.x-x,birdY(b)-y)>24);
    const hits=before-birds.length;score+=hits;shells--;
    effects.push({x,y,t:elapsed,hits});tone(105,32,.1);hud();draw();
    if(shells===0)finish();
  }
  canvas.addEventListener('pointerdown',e=>{if(e.button!==0)return;const b=canvas.getBoundingClientRect();keyboard=false;fire(e.clientX-b.left,e.clientY-b.top)});
  canvas.addEventListener('keydown',e=>{if(mode!=='play')return;const arrows={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]};
    if(arrows[e.key]){e.preventDefault();keyboard=true;const [dx,dy]=arrows[e.key];aim.x=Math.max(0,Math.min(width,aim.x+dx));aim.y=Math.max(0,Math.min(height,aim.y+dy))}
    else if(e.code==='Space'||e.key==='Enter'){e.preventDefault();if(!e.repeat)fire(aim.x,aim.y)}});
  const nameKey=n=>Array.from(new TextEncoder().encode(n.trim().toLowerCase()),b=>b.toString(16).padStart(2,'0')).join('');
  function list() {
    const ol=el('ol');ol.replaceChildren();
    const rows=Object.entries(entries).filter(([,v])=>v && typeof v.name==='string' && Number.isInteger(v.score)).sort((a,b)=>b[1].score-a[1].score||a[1].name.localeCompare(b[1].name));
    rows.forEach(([key,v],i)=>{const li=document.createElement('li'),points=document.createElement('strong');
      if(key===nameKey(handle))li.className='mine';li.append((i+1)+'. '+v.name);points.textContent=String(v.score);li.append(points);ol.append(li)});
  }
  async function loadBoard(token) {
    const r=await fetch(db+'.json',{cache:'no-store'});if(!r.ok)throw Error();
    const data=await r.json();if(token===round){entries=data||{};list()}
  }
  async function save(name) {
    if(pendingSave||!name)return;
    pendingSave=true;form.querySelector('button').disabled=true;el('.start').disabled=true;
    const key=nameKey(name),url=db+'/'+key+'.json',token=round;
    const best=Math.max(score, Number(memory.get('best.'+key)) || 0);
    memory.set('best.'+key,String(best));handle=name;memory.set('name',name);
    try{
      // Preserve the higher score even if two devices finish together.
      let stored=false;
      for(let i=0;i<4&&!stored;i++){
        const r=await fetch(url,{cache:'no-store',headers:{'X-Firebase-ETag':'true'}});if(!r.ok)throw Error();
        const prior=await r.json();if(prior && prior.score>=best){entries[key]=prior;stored=true;break}
        const tag=r.headers.get('ETag');if(!tag)throw Error();
        const entry={name,score:best};const w=await fetch(url,{method:'PUT',headers:{'If-Match':tag,'Content-Type':'application/json'},body:JSON.stringify(entry)});
        if(w.status===412)continue;if(!w.ok)throw Error();entries[key]=entry;stored=true;
      }
      if(!stored)throw Error();form.hidden=true;list();el('.notice').textContent='Personal best: '+entries[key].score;
      try{await loadBoard(token)}catch{el('.notice').textContent+=' · Leaderboard refresh unavailable.'}
    }catch{form.hidden=false;input.value=name;el('.notice').textContent='Best on this device: '+best+' · League score sync unavailable. Retry to publish.'}
    finally{pendingSave=false;form.querySelector('button').disabled=false;el('.start').disabled=false}
  }
  function finish() {
    mode='done';birds=[];canvas.classList.remove('active');canvas.tabIndex=-1;
    el('.message').textContent='Round over. '+score+(score===1?' bird was':' birds were')+' harmed.';
    el('.start').textContent='Play again';el('.start').hidden=false;el('.results').hidden=false;
    el('.notice').textContent='';form.hidden=Boolean(handle);const token=round;list();
    if(handle)save(handle);else loadBoard(token).catch(()=>{if(token===round)el('.notice').textContent='Leaderboard unavailable.'});
  }
  form.onsubmit=e=>{e.preventDefault();const n=input.value.trim();if(n)save(n);else input.focus()};
  el('.start').onclick=start;
  new ResizeObserver(resize).observe(canvas);resize();
})();


// League history below the memorial, independent of the selected scoreboard week.
(() => {
  const arcade=document.querySelector('#chopped-extras .memorial');
  if(!arcade)return;
  const root=document.createElement('section');
  root.className='ledger';arcade.before(root);
  const style=document.createElement('style');
  style.textContent=`
  .ledger{color:var(--forest);margin:30px 0;font-variant-numeric:tabular-nums}
  .ledger h2{font:700 30px Georgia;margin:5px 0}
  .ledger h3{font:700 21px Georgia;margin:24px 0 5px}
  .ledger p,.ledger summary{font-size:13px;line-height:1.55;margin:6px 0 12px;color:var(--muted)}
  .ledger summary{cursor:pointer;font-weight:650;padding:8px 0}
  .ledger details{padding:0 12px;background:var(--paper);border:1px solid var(--line);border-radius:10px;margin:8px 0}
  .ledger details summary{margin:0}
  .ledger .records{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(158px,100%),1fr));gap:8px;margin:16px 0}
  .ledger .records div{background:var(--forest);color:var(--paper);padding:14px;border-radius:12px;font-size:12px}
  .ledger .records b{display:block;font:700 25px Georgia;margin:8px 0;color:#f1cd83}
  .ledger .scroll{overflow:auto;border-radius:10px;border:1px solid var(--line);margin-bottom:10px}
  .ledger table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:13px;background:var(--paper)}
  .ledger td,.ledger th{padding:10px;text-align:right;border-bottom:1px solid var(--line)}
  .ledger th{font-size:11px;background:#e5e7dc;color:var(--green)}
  .ledger :is(th,td):first-child{text-align:left;position:sticky;left:0;background:#efeee5;font-weight:650}
  .ledger td:last-child{font-weight:750;color:var(--green)}
  .ledger .tag{display:block;color:var(--muted);font-size:11px;font-weight:450}
  .ledger .warn{color:var(--red)}
  @media(max-width:510px){.ledger td,.ledger th{padding:8px 6px}.ledger .records{grid-template-columns:1fr 1fr}}
  `;document.head.append(style);
  const table=(labels,rows)=>'<div class="scroll"><table><thead><tr>'+labels.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const sub=(a,b)=>a+'<span class="tag">'+b+'</span>';
  const detail=(title,html)=>'<details><summary>'+title+'</summary>'+html+'</details>';
  const sum=a=>a.reduce((s,x)=>s+x,0), avg=a=>a.length?sum(a)/a.length:null;
  const num=x=>x==null?'—':x.toFixed(2);
  const rateText=x=>x==null?'—':x===0?'0.00':String(+x.toPrecision(4));
  const money=x=>'$'+x.toLocaleString('en-US');
  const base='https://api.sleeper.app/v1/league/'+league;
  const cached=new Map();
  function once(url){
    if(!cached.has(url))cached.set(url,get(url).catch(e=>{cached.delete(url);throw e}));
    return cached.get(url);
  }
  async function build(){
    const now=currentScoreboardLeg(),last=Date.now()>=Date.UTC(2027,0,12,8)?18:now-1;
    const weeks=Array.from({length:last-10},(_,i)=>11+i);
    const [rosters,config,picks]=await Promise.all([get(base+'/rosters'),once(base),get('./captains.json')]);
    const known={11:4,12:3,13:6,14:2},out=new Set(),byId={},history={},rounds=[],decisions=[];
    const name=id=>esc(byId[id]?.name||samplePlayers[id]?.name||('Player '+id));
    if(+config.scoring_settings.idp_tkl!==20)throw Error('Tackle rules changed');
    const data=await Promise.all(weeks.map(async w=>{
      const [matches,raw]=await Promise.all([once(base+'/matchups/'+w),once('https://api.sleeper.com/stats/nfl/'+config.season+'/'+w+'?season_type=regular&grouping=week')]);
      if(!matches?.length||!raw?.length)throw Error('Missing historical scores');
      const stats={};
      for(const a of raw){
        const p=a.player||{},id=String(a.player_id);
        stats[id]={pos:p.position,stats:a.stats||{}};
        if(p.last_name)byId[id]={name:p.first_name+' '+p.last_name,pos:p.position};
      }
      return {w,matches,stats};
    }));
    for(const {w,matches,stats} of data){
      const teams=[],seen=new Set();
      for(const m of matches){
        const r=+m.roster_id;if(out.has(r)||!names[r])continue;
        const points={};
        for(const [id,value] of Object.entries(m.players_points||{})){
          const p=stats[id];
          if(w>=12&&value&&!p?.pos){
            if(m.starters.includes(id))throw Error('Unverified player score');
            continue;
          }
          points[id]=scoreTackles(+value,p?.pos,p?.stats,w>=12).score;
          if(!seen.has(id)&&value!=null&&(value!==0||p?.stats.gp>0)){
            (history[id]??=[]).push(points[id]);seen.add(id);
          }
        }
        const ids=m.starters.filter(id=>id!=='0').map(String);
        const cap=String(picks[w]?.[r]||''),score=id=>points[id]??0;
        if(!ids.includes(cap)||m.custom_points!=null)throw Error('Incomplete results');
        const rank=1+ids.filter(id=>score(id)>score(cap)).length;
        const bonus=score(cap)/2,total=sum(ids.map(score))+bonus;
        const tackles=w<12?0:sum(ids.map(id=>stats[id]?.pos==='WR'?Number(stats[id].stats.idp_tkl||0)*20:0));
        teams.push({r,w,ids,points,cap,rank,bonus,total,tackles,roster:new Set((m.players||ids).map(String))});
      }
      teams.sort((a,b)=>a.total-b.total);
      if(teams.length!==9-out.size||(!known[w]&&teams[0].total===teams[1].total))throw Error('Unresolved elimination');
      const lost=known[w]||teams[0].r;
      out.add(lost);
      for(const t of teams){
        t.safe=t.r!==lost;
        t.credit=t.safe&&t.ids.length>1?(t.rank-1)/(t.ids.length-1)*100:0;
        decisions.push(t);
      }
      rounds.push({w,teams});
    }
    const active=rosters.filter(r=>names[r.roster_id]&&!out.has(+r.roster_id));
    const used=new Set(weeks.flatMap(w=>Object.values(picks[w]||{}).map(String)));
    const ids=active.flatMap(r=>r.players||[]);
    if(ids.some(id=>!byId[id]&&!samplePlayers[id])){
      const all=await once('https://api.sleeper.app/v1/players/nfl').catch(()=>({}));
      for(const id of ids)if(all[id]?.full_name&&!byId[id])byId[id]={name:all[id].full_name,pos:all[id].position};
    }
    const line=t=>names[t.r]+' · W'+t.w;
    const best=(arr,key)=>arr.slice().sort((a,b)=>key(b)-key(a))[0];
    const close=best(rounds,x=>x.teams[0].total-x.teams[1].total).teams;
    const high=best(decisions.filter(t=>!t.safe),t=>t.total),big=best(decisions,t=>t.bonus),hit=best(decisions,t=>t.tackles);
    let html='<small class="eyebrow">CHOPPED II / WEEKS 11–'+last+'</small><h2>League record book</h2>';
    html+='<div class="records">'+[
      ['Closest escape',num(close[1].total-close[0].total)+' pts',line(close[1])+' over '+names[close[0].r]],
      ['Highest score chopped',num(high.total),line(high)],
      ['Biggest captain bonus','+'+num(big.bonus),name(big.cap)+' · '+line(big)],
      ['Most WR tackle points',hit.tackles+' pts',line(hit)+' · since W12']
    ].map(([a,b,c])=>'<div>'+a+'<b>'+b+'</b>'+c+'</div>').join('')+'</div>';
    const ranks=Object.keys(names).map(Number).map(r=>{
      const ts=decisions.filter(t=>t.r===r);
      return {r,ts,value:avg(ts.map(t=>t.credit))};
    }).filter(x=>x.ts.length).sort((a,b)=>b.value-a.value);
    html+='<h3>Who saved their stars?</h3><p>Finish the week alive with your lowest scorer as captain and earn 100. Your highest scorer earns 0. The ranks in between scale evenly. Getting chopped earns 0. The leaderboard averages all weeks played.</p>';
    html+=table(['Manager','Survived','Avg. rank','Score / 100'],ranks.map(({r,ts,value})=>[names[r]+(out.has(r)?' †':''),ts.filter(t=>t.safe).length+'/'+ts.length,avg(ts.map(t=>t.rank)).toFixed(1),value.toFixed(1)]));
    html+='<p>† Eliminated. Rank 1 is the highest scoring starter before the captain bonus. Ties share the higher scoring rank. This measures results, so a star having a bad game can earn credit too.</p>';
    html+=detail('Every captain pick and finish',table(['Captain','Pts','Rank','Result','Credit'],decisions.slice().sort((a,b)=>b.w-a.w||b.credit-a.credit).map(t=>[sub(name(t.cap),line(t)),num(t.bonus*2),t.rank+'/'+t.ids.length,t.safe?'Safe':'Chopped',t.credit.toFixed(1)])));
    const slots=Math.max(0,18-last);
    const options=active.map(r=>{
      const list=(r.players||[]).map(String).map(id=>({id,ppg:avg(history[id]||[]),burned:used.has(id)})).sort((a,b)=>(b.ppg??-Infinity)-(a.ppg??-Infinity));
      const left=list.filter(p=>!p.burned),top=left.filter(p=>p.ppg!=null).slice(0,slots);
      return {r:r.roster_id,list,left,top,value:sum(top.map(p=>p.ppg))/2};
    }).sort((a,b)=>b.value-a.value);
    html+='<h3>Captain options entering Week '+now+'</h3><p>Ranked by the combined 50% bonus from each team’s best '+slots+' unused players, one per remaining week. Includes bench players and this week’s picks. Prior captain use follows the player across teams.</p>';
    html+=table(['Manager','Unused','Best option','Bonus pts'],options.map(x=>[names[x.r],x.left.length,x.top.length?name(x.top[0].id):'—',x.top.length?num(x.value):'—']));
    html+='<p>Based on average corrected points in completed weeks with a recorded score while rostered anywhere in the league. Byes are skipped. No adjustment for injuries or future matchups. Players without data are unranked.</p>';
    for(const x of options)html+=detail(names[x.r]+' · '+x.left.length+' options left',table(['Roster rank','Weeks','Avg. pts','Captain'],x.list.map((p,i)=>[sub((p.ppg==null?'':(i+1)+'. ')+name(p.id),esc(byId[p.id]?.pos||samplePlayers[p.id]?.pos||'')),history[p.id]?.length||0,num(p.ppg),p.burned?'Used':picks[now]?.[x.r]===p.id?'Picked W'+now:x.top.includes(p)?'Top '+slots:'Unused'])));
    html+='<h2 style="margin-top:30px">Inheritance tracker</h2><p>Completed pickups since Week 11. Only starter points for the buyer count, including eligible WR tackles and excluding captain bonuses. Ranked by points per FAAB dollar. The last column shows the same return per $1,000. Weeks start Tuesday at midnight Pacific.</p>';
    try{
      const tx=(await Promise.all([10,...weeks,now].filter((w,i,a)=>a.indexOf(w)===i).map(async w=>{
        const list=await get(base+'/transactions/'+w);
        if(!Array.isArray(list))throw Error();
        return list.map(t=>{
          const stamp=Number(t.status_updated||t.created);
          const leg=stamp?14+Math.floor((stamp-Date.UTC(2026,11,8,8))/604800000):w;
          return {...t,w:leg};
        }).filter(t=>t.w>=11&&t.w<=now);
      }))).flat().filter(t=>t.status==='complete').sort((a,b)=>(a.status_updated||a.created)-(b.status_updated||b.created));
      const buys=[],open=new Map(),seenTx=new Set();
      for(const t of tx){
        if(t.transaction_id&&seenTx.has(t.transaction_id))continue;
        seenTx.add(t.transaction_id);
        for(const [id,r] of Object.entries(t.drops||{})){
          const key=r+'-'+id;if(open.has(key))open.get(key).end=t.w;
          open.delete(key);
        }
        if(!['waiver','free_agent'].includes(t.type))continue;
        for(const [id,r] of Object.entries(t.adds||{})){
          if(!names[r])continue;
          const cost=Number(t.settings?.waiver_bid??(t.type==='free_agent'?0:NaN));
          const buy={id,r:+r,w:t.w,cost,end:99,pts:0,starts:0};
          const key=r+'-'+id;if(open.has(key))open.get(key).end=t.w;
          open.set(key,buy);buys.push(buy);
        }
      }
      for(const b of buys){
        for(const round of rounds){
          if(round.w<b.w||round.w>=b.end)continue;
          const team=round.teams.find(t=>t.r===b.r);
          if(team?.ids.includes(b.id)){b.starts++;b.pts+=team.points[b.id]??0}
        }
        b.rate=b.cost>0&&b.starts?b.pts/b.cost:null;
        b.from=rounds.find(x=>x.w===b.w-1)?.teams.find(t=>!t.safe&&t.roster.has(b.id))?.r;
      }
      const row=b=>[sub(name(b.id),names[b.r]+(b.from?' from '+names[b.from]:'')+' · W'+b.w),Number.isFinite(b.cost)?money(b.cost):'—',b.starts,b.starts?num(b.pts):'—',rateText(b.rate),num(b.rate==null?null:b.rate*1000)];
      const fields=['Player / buyer','Bid','Starts','Pts','Pts/$','Pts/$1k'];
      const paid=buys.filter(b=>b.cost>0).sort((a,b)=>(b.rate??-Infinity)-(a.rate??-Infinity)||b.cost-a.cost);
      const free=buys.filter(b=>b.cost===0).sort((a,b)=>b.pts-a.pts);
      html+=paid.length?table(fields,paid.map(row)):'<p>No paid pickups reported.</p>';
      if(paid.length)html+=detail('FAAB return by manager',table(['Buyer','Spent','Starts','Pts','Pts/$'],Object.entries(names).map(([id,n])=>{
        const a=paid.filter(b=>b.r===+id),cost=sum(a.map(b=>b.cost)),pts=sum(a.map(b=>b.pts)),starts=sum(a.map(b=>b.starts));
        return {cost,rate:starts?pts/cost:null,row:[n,money(cost),starts,num(pts),rateText(starts?pts/cost:null)]};
      }).filter(x=>x.cost).sort((a,b)=>(b.rate??-Infinity)-(a.rate??-Infinity)).map(x=>x.row)));
      if(free.length)html+=detail('Free pickups · '+free.length,table(fields.slice(0,4),free.map(b=>row(b).slice(0,4))));
      const missing=buys.filter(b=>!Number.isFinite(b.cost));
      if(missing.length)html+=detail('Bid unavailable · '+missing.length,table(fields,missing.map(row)));
      html+='<p>Purchases through Week '+now+' · scoring through Week '+last+'. A dash means no completed start or unavailable data. Manager totals include all paid bids, even for players who sat. Prior owners are shown when matched to the previous week’s eliminated roster.</p>';
    }catch{html+='<p class="warn">Sleeper transaction history is unavailable. Reload to retry.</p>'}
    root.innerHTML=html;
  }
  function load(){
    root.innerHTML='<p>Loading league records and waiver history…</p>';
    build().catch(e=>{console.warn('League history',e);root.innerHTML='<p>Historical scores could not be verified. <button type="button">Retry</button></p>';root.querySelector('button').onclick=load});
  }
  load();
})();
