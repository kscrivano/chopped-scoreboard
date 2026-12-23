(() => {
  const host = document.getElementById('chopped-extras');
  if (!host) return;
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
  `;
  document.head.append(css);
  const graves = [
    ['Shane',11,'115.89','Michael Mayer','1.90'],
    ['Austin',12,'104.49','Colston Loveland','0.00'],
    ['Nathan',13,'120.20','Jayden Daniels','0.40'],
    ['Doug',14,'140.58','Tee Higgins','6.10'],
    ['Nick',15,'150.99','Drake London','0.00']
  ];
  host.innerHTML = `<section class="burial"><h2>The Graveyard</h2><div class="plots">${graves.map(([name,leg,total,player,pts])=>`<article><small>R.I.P.</small><strong>${name}</strong>Out in Week ${leg}<br>${total} pts<em>Cause of death</em><b>${player}</b>${pts} pts</article>`).join('')}</div></section>`; 
  const root=document.createElement('section');
  root.className='ledger';host.append(root);
  const style=document.createElement('style');
  style.textContent=`
  .ledger{color:var(--forest);margin:30px 0;font-variant-numeric:tabular-nums}
  .ledger h2{font:700 30px Georgia;margin:5px 0}
  .ledger p,.ledger summary{font-size:13px;line-height:1.55;margin:6px 0 12px;color:var(--muted)}
  .ledger summary{cursor:pointer;font-weight:650;padding:8px 0}
  .ledger details{padding:0 12px;background:var(--paper);border:1px solid var(--line);border-radius:10px;margin:8px 0}
  .ledger details summary{margin:0}
  .ledger .scroll{overflow:auto;border-radius:10px;border:1px solid var(--line);margin-bottom:10px}
  .ledger table{width:100%;border-collapse:collapse;white-space:nowrap;font-size:13px;background:var(--paper)}
  .ledger td,.ledger th{padding:10px;text-align:right;border-bottom:1px solid var(--line)}
  .ledger th{font-size:11px;background:#e5e7dc;color:var(--green)}
  .ledger :is(th,td):first-child{text-align:left;position:sticky;left:0;background:#efeee5;font-weight:650}
  .ledger td:last-child{font-weight:750;color:var(--green)}
  .ledger .tag{display:block;color:var(--muted);font-size:11px;font-weight:450}
  .ledger .warn{color:var(--red)}
  @media(max-width:510px){.ledger td,.ledger th{padding:8px 6px}}
  `;document.head.append(style);
  const table=(labels,rows)=>'<div class="scroll"><table><thead><tr>'+labels.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const sub=(a,b)=>a+'<span class="tag">'+b+'</span>';
  const detail=(title,html)=>'<details><summary>'+title+'</summary>'+html+'</details>';
  const sum=a=>a.reduce((s,x)=>s+x,0);
  const num=x=>x==null?'—':x.toFixed(2);
  const rateText=x=>x==null?'—':x.toLocaleString('en-US',{style:'currency',currency:'USD'});
  const costPerPoint=(cost,pts)=>cost>0&&pts>0?cost/pts:null;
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
    const known={11:4,12:3,13:6,14:2,15:9},out=new Set(),byId={},rounds=[];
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
      const teams=[];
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
        }
        const ids=m.starters.filter(id=>id!=='0').map(String);
        const cap=String(picks[w]?.[r]||''),score=id=>points[id]??0;
        if(!ids.includes(cap)||m.custom_points!=null)throw Error('Incomplete results');
        const bonus=score(cap)/2,total=sum(ids.map(score))+bonus;
        teams.push({r,w,ids,points,total,roster:new Set((m.players||ids).map(String))});
      }
      teams.sort((a,b)=>a.total-b.total);
      if(teams.length!==9-out.size||(!known[w]&&teams[0].total===teams[1].total))throw Error('Unresolved elimination');
      const lost=known[w]||teams[0].r;
      out.add(lost);
      rounds.push({w,teams,lost});
    }
    const active=rosters.filter(r=>names[r.roster_id]&&!out.has(+r.roster_id));
    const ids=active.flatMap(r=>r.players||[]);
    if(ids.some(id=>!byId[id]&&!samplePlayers[id])){
      const all=await once('https://api.sleeper.app/v1/players/nfl').catch(()=>({}));
      for(const id of ids)if(all[id]?.full_name&&!byId[id])byId[id]={name:all[id].full_name,pos:all[id].position};
    }
    let html='<h2 style="margin-top:30px">Inheritance tracker</h2><p>Completed pickups since Week 11. Only starter points for the buyer count, including eligible WR tackles and excluding captain bonuses. Lowest FAAB cost per point ranks first. Weeks start Tuesday at midnight Pacific.</p>';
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
        b.rate=costPerPoint(b.cost,b.pts);
        const prev=rounds.find(x=>x.w===b.w-1);
        b.from=prev?.teams.find(t=>t.r===prev.lost&&t.r!==b.r&&t.roster.has(b.id))?.r;
      }
      const row=b=>[sub(name(b.id),names[b.r]+(b.from?' from '+names[b.from]:'')+' · W'+b.w),Number.isFinite(b.cost)?money(b.cost):'—',b.starts,b.starts?num(b.pts):'—',rateText(b.rate)];
      const fields=['Player / buyer','Bid','Starts','Pts','$/pt'];
      const paid=buys.filter(b=>b.cost>0).sort((a,b)=>(a.rate??Infinity)-(b.rate??Infinity)||b.cost-a.cost);
      const free=buys.filter(b=>b.cost===0).sort((a,b)=>b.pts-a.pts);
      html+=paid.length?table(fields,paid.map(row)):'<p>No paid pickups reported.</p>';
      if(paid.length)html+=detail('FAAB cost per point by manager',table(['Buyer','Spent','Starts','Pts','$/pt'],Object.entries(names).map(([id,n])=>{
        const a=paid.filter(b=>b.r===+id),cost=sum(a.map(b=>b.cost)),pts=sum(a.map(b=>b.pts)),starts=sum(a.map(b=>b.starts));
        return {cost,rate:costPerPoint(cost,pts),row:[n,money(cost),starts,num(pts),rateText(costPerPoint(cost,pts))]};
      }).filter(x=>x.cost).sort((a,b)=>(a.rate??Infinity)-(b.rate??Infinity)).map(x=>x.row)));
      if(free.length)html+=detail('Free pickups · '+free.length,table(fields.slice(0,4),free.map(b=>row(b).slice(0,4))));
      const missing=buys.filter(b=>!Number.isFinite(b.cost));
      if(missing.length)html+=detail('Bid unavailable · '+missing.length,table(fields,missing.map(row)));
      html+='<p>Purchases through Week '+now+' · scoring through Week '+last+'. Cost per point is blank (—) until net starter points are positive and the bid is known. Manager totals include all paid bids, even for players who sat. Prior owners are shown when matched to the previous week’s eliminated roster.</p>';
    }catch{html+='<p class="warn">Sleeper transaction history is unavailable. Reload to retry.</p>'}
    root.innerHTML=html;
  }
  function load(){
    root.innerHTML='<p>Loading waiver history…</p>';
    build().catch(e=>{console.warn('League history',e);root.innerHTML='<p>Historical scores could not be verified. <button type="button">Retry</button></p>';root.querySelector('button').onclick=load});
  }
  load();
})();
