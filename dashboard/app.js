'use strict';
// Token Launch Radar dashboard. Data arrives in data.js as compact arrays
// written by main.ts: [rank, slug, name, category, chains, tvl, change7d,
// implied, multiple, comps, momentum, ageFactor, breadth, ageYears,
// watchlist, confidence]. Farm plans are rebuilt here from the same
// category templates main.ts writes into board.json, so the page and the
// board tell the same story with no network and no second data copy.

const META = window.RADAR_META || {};
const ROWS = (window.RADAR_ROWS || []).map((a) => ({
  rank: a[0], slug: a[1], name: a[2], category: a[3],
  chains: a[4] ? a[4].split(', ') : [], tvl: a[5], change: a[6],
  implied: a[7], multiple: a[8], comps: a[9], momentum: a[10],
  ageFactor: a[11], breadth: a[12], ageYears: a[13],
  watchlist: a[14] === 1, confidence: a[15],
  signals: a[16] ? a[16].split('; ') : [],
}));

const $ = (id) => document.getElementById(id);
const money = (usd) => usd >= 1e9 ? '$' + (usd / 1e9).toFixed(2) + 'B'
  : usd >= 1e6 ? '$' + (usd / 1e6).toFixed(1) + 'M'
  : usd >= 1e3 ? '$' + Math.round(usd / 1e3) + 'K' : '$' + Math.round(usd);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const ACTIONS = {
  'Risk Curators': ['deposit stablecoins into its highest-TVL curated vault and leave the position untouched so the curator records a full-season balance', 'check the vault APY and curator allocation weekly; rebalance only if the vault drops out of the top three by TVL'],
  'Onchain Capital Allocator': ['allocate to its flagship vault with a stablecoin deposit and enable any auto-compounding or points program it offers', 'review the allocator strategy mix monthly and top up after any new vault or points season is announced'],
  RWA: ['buy and hold its tokenized asset or fund share through the primary issuance flow, completing KYC once so the account is launch-ready', 'hold through at least one full yield distribution cycle and reinvest the payout instead of withdrawing it'],
  Lending: ['supply a blue-chip collateral asset and borrow a small stablecoin amount against it, so both sides of the market record your address', 'keep utilisation healthy: top up collateral if health factor falls under 1.6, and add a second market after 30 days'],
  Dexs: ['provide liquidity to its deepest pool in a tight range and route a few real swaps through the interface each week', 'rebalance the range when price leaves it, and keep cumulative volume growing month over month'],
  Yield: ['deposit into its core yield strategy and stake any receipt token back into the protocol instead of selling the yield', 'compound weekly and move to a newer strategy only when it carries a points multiplier'],
  'Yield Aggregator': ['deposit into its largest auto-compounding vault and hold the vault share token in the same wallet all season', 'check the strategy allocation monthly; harvest nothing manually, let the compounder run'],
  CDP: ['open a collateralised position and mint a modest amount of its stablecoin, keeping the ratio comfortably above liquidation', 'monitor the collateral ratio weekly and add collateral on any 15% drawdown of the collateral asset'],
  'Basis Trading': ['mint or buy its delta-neutral yield token and hold it, or stake it in the protocol points program if one is live', 'hold through funding-rate cycles; add on negative-funding weeks when the entry is cheapest'],
  Restaking: ['restake ETH or its liquid staking token into its operator set and delegate to an active operator', 'keep the restaked balance steady for a full quarter and claim any restaking rewards to the same wallet'],
  'Collateral Markets': ['deposit collateral into its vaults and delegate to operators so your stake secures live networks', 'review operator performance monthly and avoid undelegating mid-season, which resets tenure'],
  Chain: ['bridge a working balance onto the chain and use its native apps weekly so the address builds on-chain history', 'make at least two genuine transactions a week across different apps, not wash volume'],
  Payments: ['open payment channels or route real payments through the network so your node or account accrues routing history', 'keep channels funded and balanced; add a channel to a new peer each month'],
};
const DEFAULT_ACTION = ['make a real deposit or position in its core product and keep it in one wallet so the protocol records a continuous balance', 'interact genuinely at least twice a month and join any points, testnet or governance program it announces'];

function farmSteps(r) {
  const plan = ACTIONS[r.category] || DEFAULT_ACTION;
  const chain = r.chains[0] || 'its main chain';
  const tier = r.tvl >= 500e6 ? '$2,000-$10,000' : r.tvl >= 100e6 ? '$500-$2,000' : r.tvl >= 25e6 ? '$200-$750' : '$50-$250';
  const gas = r.chains.includes('Ethereum') ? '$5-$40 in gas on Ethereum, under $1 on its L2s' : 'usually under $1 per transaction on its chains';
  return [
    `Set up one dedicated wallet on ${chain} and fund it for a ${tier} position; ${r.name} holds ${money(r.tvl)} of TVL, so size for endurance, not for a one-week spike (rank #${r.rank} on this board).`,
    `Then ${plan[0]}. Budget ${gas}, and keep every step in the same wallet: airdrop snapshots reward one continuous address, not five fresh ones.`,
    `Cadence: ${plan[1]}. Ten minutes a week beats a single large deposit followed by silence.`,
    `Track it: bookmark the protocol points or dashboard page, note your entry date and balance, and re-check this radar monthly; if TVL falls 40% from ${money(r.tvl)} or a token is announced with a snapshot already taken, stop adding.`,
    'Exit rule: if no token or points program appears within 12 months, or yield drops below plain T-bill rates for a full quarter, withdraw to stablecoins and rotate the capital to the next protocol on the board.',
  ];
}

function header() {
  const totalImplied = ROWS.reduce((sum, r) => sum + r.implied, 0);
  const watch = ROWS.filter((r) => r.watchlist).length;
  $('stats').innerHTML = [
    [ROWS.length, 'pre-token protocols'],
    [watch + ' / ' + (META.watchlist_size || watch), 'watchlist covered'],
    [money(totalImplied), 'combined implied value'],
    [META.as_of || '', 'snapshot date'],
  ].map(([v, k]) => `<div class="stat"><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('');
  $('model-note').textContent =
    `The category multiple is calibrated, not guessed: the median market-cap / TVL of the ${META.token_bearing_comps} protocols in this snapshot whose token already trades (global median ${META.global_median_multiple}x), taken per category and shrunk toward that median when a category has few traded peers. Momentum dampens the 7-day TVL change with a sqrt curve, age rewards years run with no token recorded, and breadth rewards live chains. Wrapped, staked and bridged products and CEX balance sheets are excluded: their token already trades.`;
  $('foot').textContent = `Source: ${META.source || 'sealed snapshot'} · ${META.protocols_scanned || ''} protocols scanned · watchlist floor ${money(META.floor_usd || 50000000)} TVL · board of ${ROWS.length} pre-token protocols.`;
}

function fillFilters() {
  const cats = [...new Set(ROWS.map((r) => r.category))].sort();
  $('category').innerHTML = '<option value="">All categories</option>' +
    cats.map((c) => `<option>${esc(c)}</option>`).join('');
  const chains = [...new Set(ROWS.flatMap((r) => r.chains))].sort();
  $('chain').innerHTML = '<option value="">All chains</option>' +
    chains.map((c) => `<option>${esc(c)}</option>`).join('');
}

let selectedSlug = null;

function visibleRows() {
  const q = $('q').value.trim().toLowerCase();
  const cat = $('category').value;
  const chain = $('chain').value;
  const minTvl = Number($('mintvl').value);
  const watchOnly = $('watchonly').checked;
  const sort = $('sort').value;
  const rows = ROWS.filter((r) =>
    (!cat || r.category === cat) &&
    (!chain || r.chains.includes(chain)) &&
    r.tvl >= minTvl &&
    (!watchOnly || r.watchlist) &&
    (!q || (r.name + ' ' + r.slug + ' ' + r.category + ' ' + r.chains.join(' ')).toLowerCase().includes(q)));
  const key = {
    rank: (a, b) => a.rank - b.rank,
    tvl: (a, b) => b.tvl - a.tvl,
    change: (a, b) => (b.change ?? -999) - (a.change ?? -999),
    confidence: (a, b) => b.confidence - a.confidence || a.rank - b.rank,
    multiple: (a, b) => b.multiple - a.multiple || a.rank - b.rank,
  }[sort];
  return rows.sort(key);
}

function changeCell(change) {
  if (change === null || change === undefined) return '<span class="flat">n/a</span>';
  const cls = change > 0.05 ? 'up' : change < -0.05 ? 'down' : 'flat';
  const sign = change > 0 ? '+' : '';
  return `<span class="${cls}">${sign}${change.toFixed(1)}%</span>`;
}

function renderBoard() {
  const rows = visibleRows();
  $('count').textContent = `${rows.length} of ${ROWS.length} shown`;
  $('empty').hidden = rows.length > 0;
  $('rows').innerHTML = rows.map((r) => `
    <tr data-slug="${esc(r.slug)}" class="${r.slug === selectedSlug ? 'selected' : ''}" tabindex="0">
      <td class="num rank">${r.rank}</td>
      <td><span class="name">${esc(r.name)}</span>${r.watchlist ? '<span class="badge">watchlist</span>' : ''}
          <span class="slug">${esc(r.slug)} · ${r.chains.length} chain${r.chains.length === 1 ? '' : 's'}</span></td>
      <td><span class="chip">${esc(r.category)}</span></td>
      <td class="num">${money(r.tvl)}</td>
      <td class="num">${changeCell(r.change)}</td>
      <td class="num value">${money(r.implied)}</td>
      <td class="num">${r.multiple.toFixed(2)}x</td>
      <td><span class="bar"><i style="width:${r.confidence}%"></i></span><span class="conf">${r.confidence}</span></td>
    </tr>`).join('');
  for (const tr of $('rows').querySelectorAll('tr')) {
    tr.addEventListener('click', () => select(tr.dataset.slug, true));
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter') select(tr.dataset.slug, true); });
  }
}

function factorBar(label, factor, note) {
  const pct = Math.min(100, Math.abs(factor - 1) * 320);
  const left = factor >= 1 ? 50 : 50 - pct / 2;
  const width = Math.max(2, pct / 2);
  return `<div class="factor"><span class="fname">${esc(label)}</span>
    <span class="fbar"><i class="${factor < 1 ? 'neg' : ''}" style="left:${left}%;width:${width}%"></i></span>
    <span class="fval">${factor.toFixed(2)}x</span></div>
    ${note ? `<div class="factor"><span></span><span class="fname" style="font-size:12px">${esc(note)}</span><span></span></div>` : ''}`;
}

function select(slug, pushHash) {
  const r = ROWS.find((x) => x.slug === slug);
  if (!r) return;
  selectedSlug = slug;
  if (pushHash) history.replaceState(null, '', '#' + slug);
  renderBoard();
  const ageNote = r.ageYears === null ? 'listing date unreported, priced cautiously'
    : `${r.ageYears} years tracked with no token recorded`;
  const compNote = r.comps > 0
    ? `median mcap/TVL of ${r.comps} traded ${r.category} peer${r.comps === 1 ? '' : 's'}, shrunk to the global ${META.global_median_multiple}x`
    : `no traded ${r.category} peer in the snapshot, priced at the global median`;
  $('detail').innerHTML = `
    <div class="kicker">Rank #${r.rank}${r.watchlist ? ' · watchlist' : ' · below the floor, on the radar'}</div>
    <h2>${esc(r.name)}</h2>
    <p class="meta-line">${esc(r.category)} · TVL ${money(r.tvl)} · 7d ${r.change === null ? 'n/a' : r.change.toFixed(1) + '%'} · confidence ${r.confidence}/100</p>
    <div class="big-value">${money(r.implied)} <span>implied launch value</span></div>
    <div class="factors">
      ${factorBar('Category multiple', r.multiple, compNote)}
      ${factorBar('Momentum 7d', r.momentum, 'sqrt-dampened TVL change, capped at +/-40%')}
      ${factorBar('Age, no token', r.ageFactor, ageNote)}
      ${factorBar('Chain breadth', r.breadth, `live on ${r.chains.length} chain${r.chains.length === 1 ? '' : 's'}`)}
    </div>
    <h3>Why it is on the radar</h3>
    <div class="chains">${r.signals.map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div>
    <h3>Chains</h3>
    <div class="chains">${r.chains.map((c) => `<span class="chip">${esc(c)}</span>`).join('')}</div>
    <h3>Farm plan</h3>
    <ol class="farm">${farmSteps(r).map((s) => `<li>${esc(s)}</li>`).join('')}</ol>`;
}

for (const id of ['q', 'category', 'chain', 'mintvl', 'sort', 'watchonly']) {
  $(id).addEventListener('input', renderBoard);
  $(id).addEventListener('change', renderBoard);
}

header();
fillFilters();
renderBoard();
const fromHash = decodeURIComponent(location.hash.slice(1));
if (fromHash && ROWS.some((r) => r.slug === fromHash)) select(fromHash, false);
else if (ROWS.length) select(ROWS[0].slug, false);
