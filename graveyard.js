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
    ['Nick',15,'150.99','Drake London','0.00'],
    ['Rob',16,'109.33','Brock Purdy','4.64']
  ];
  host.innerHTML = `<section class="burial"><h2>The Graveyard</h2><div class="plots">${graves.map(([name,leg,total,player,pts])=>`<article><small>R.I.P.</small><strong>${name}</strong>Out in Week ${leg}<br>${total==null?'Result details pending':`${total} pts<em>Cause of death</em><b>${player}</b>${pts} pts`}</article>`).join('')}</div></section>`; 
})();

