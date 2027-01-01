/* Leg 17 presentation only. Uses scoreboard-calculated points, never recalculates team scores. */
const finalCutEntrants = [1, 8, 5];
const finalCutEliminated = [
  ['Shane',11], ['Austin',12], ['Nathan',13], ['Doug',14], ['Nick',15], ['Rob',16]
];
const finalCutColors = {1:'#78ad96',8:'#b2a483',5:'#ad92c0'};
const finalCutPrev = new Map();
const finalCutSeen = new Set();

function finalCutActive() { return week === 17 && !saved; }
function syncFinalCutTheme() {
  const active = finalCutActive();
  document.body.classList.toggle('final-cut', active);
  const title = document.querySelector('.hero h1');
  const eyebrow = document.querySelector('.heroText>div>small');
  if (title) title.innerHTML = active ? 'The Final <i>Cut</i>' : 'Chopped <i>II</i>';
  if (eyebrow) eyebrow.textContent = active ? 'CHOPPED II / FINAL THREE' : 'FANTASY FOOTBALL / 2026';
}
function finalCutRoad() {
  return `<section class="fc-road" aria-label="Road to the Final Three">
    <div class="fc-section-heading"><h3>Road to the Final Three</h3><span>9 started · 3 remain</span></div>
    <div class="fc-road-grid">
      ${finalCutEliminated.map(([name,leg])=>`<div class="fc-out"><span>LEG ${leg}</span><b>${esc(name)}</b><small>Eliminated</small></div>`).join('')}
      ${finalCutEntrants.map(id=>`<div class="fc-alive" style="--team-accent:${finalCutColors[id]}"><span>LEG 17</span><b>${esc(names[id])}</b><small>Final three</small></div>`).join('')}
    </div></section>`;
}
function finalCutCaptainDuel(rows,c) {
  const cards=finalCutEntrants.map(id=>{
    const t=rows.find(t=>t.m.roster_id===id);
    const picked=String(c[id]||'');
    const p=t?.cp;
    const meta=p?.p||players[picked]||samplePlayers[picked]||{};
    const game=p?gameInfo(p):picked?gameInfo({i:picked,p:meta}):null;
    const current=p?fmt(p.score*1.5):'—';
    const forecast=p&&Number.isFinite(p.projected)?fmt(p.projected*1.5):'—';
    const stats=p&&game?.state==='in'?liveStatText(p):p&&game?.state==='post'?compactStats(p.p.stats,p.p.pos):'';
    const note=p?game?.label||'Game status unavailable':picked?'Not listed as a starter':'Captain pending';
    return `<div class="fc-captain" data-game="${game?.state||'unknown'}" style="--team-accent:${finalCutColors[id]}">
      <div class="fc-captain-manager"><span>${esc(names[id])}</span>${game?.state==='in'?'<span class="fc-live"><i class="live-mark"></i> LIVE</span>':''}</div>
      <div class="fc-portrait">${/^\d+$/.test(picked)?`<img src="https://sleepercdn.com/content/nfl/players/${picked}.jpg" alt="" loading="lazy" decoding="async" onerror="this.hidden=true">`:''}<span class="fc-captain-mark">✦</span></div>
      <div class="fc-captain-info"><b>${esc(meta.name||(picked?'Player '+picked:'Not declared'))}</b><small>${esc(note)}</small>
       ${stats?`<span class="fc-statline">${esc(stats)}</span>`:''}
      </div>
      <div class="fc-captain-points"><div><strong>${current}</strong><span>Earned ×1.5</span></div><div><strong>${forecast}</strong><span>Est. ×1.5</span></div></div>
     </div>`;
  }).join('');
  return `<section class="fc-duel" aria-label="Captain showdown">
    <div class="fc-section-heading"><h3>Captain showdown</h3><span>Points include the 1.5× multiplier</span></div>
    <div class="fc-duel-grid">${cards}</div></section>`;
}
function finalCutStatus(rows,predicted,status,showCut,complete) {
  const val=t=>predicted?t.forecast:t.total;
  const actual = [...rows].sort((a,b)=>b.total-a.total);
  const mode=predicted?'Projected':'Current';
  const finalReady=status==='Final'&&complete&&actual.length===3&&actual.every(t=>t.cp&&Number.isFinite(t.total)&&!t.unverified&&!t.manual);
  if(finalReady){
    const [one,two,three]=actual;
    if(fmt(two.total)===fmt(three.total))return '<div class="fc-event fc-neutral" role="status"><div><small>FINAL SCORES</small><strong>Cut line tied</strong></div><span>Commissioner tiebreak required</span></div>';
    const gap=fmt(two.total-three.total);
    const key='final-'+three.m.roster_id;
    const fresh=!finalCutSeen.has(key);finalCutSeen.add(key);
    return `<div class="fc-event fc-final ${fresh?'fc-reveal':''}" role="status"><div><small>FINAL CUT · SCORES COMPLETE</small><strong>${esc(names[three.m.roster_id])} has been chopped</strong></div><span>${esc(names[one.m.roster_id])} &amp; ${esc(names[two.m.roster_id])} survive · ${gap} pts at the cut</span></div>`;
  }
  if(status==='Final')return '<div class="fc-event fc-neutral" role="status"><div><small>GAMES COMPLETE</small><strong>Final cut pending verification</strong></div><span>Waiting for complete captain and scoring data</span></div>';
  if(!showCut||rows.length!==3||rows.some(t=>!Number.isFinite(val(t))||(predicted&&t.partial))){
    return `<div class="fc-event fc-neutral" role="status"><div><small>THE SURVIVAL MARGIN</small><strong>${status==='Pregame'?'The final three are set':'Cut line unsettled'}</strong></div><span>${predicted?'Awaiting complete projections or a decisive margin':'A clear cut line appears as scores separate'}</span></div>`;
  }
  const low=rows[2],safe=rows[1],leader=rows[0],gap=fmt(val(safe)-val(low));
  const current={low:low.m.roster_id,lead:leader.m.roster_id,tied:fmt(val(leader))===fmt(val(safe)),notice:''};
  const previous=finalCutPrev.get(mode);
  if(previous){
    if(previous.low!==current.low) current.notice=`Cut-line change: ${names[current.low]} is now at risk`;
    else if(previous.lead!==current.lead&&!current.tied&&!previous.tied)current.notice=`Lead change: ${names[current.lead]} moves into first`;
    else current.notice=previous.notice;
  }
  finalCutPrev.set(mode,current);
  return `<div class="fc-event fc-risk" role="status"><div><small>${mode.toUpperCase()} SURVIVAL MARGIN</small><strong>${esc(names[low.m.roster_id])} needs +${gap} to tie</strong></div><span>${current.notice?esc(current.notice)+' · ':''}${esc(names[safe.m.roster_id])} sets the cut line</span></div>`;
}
