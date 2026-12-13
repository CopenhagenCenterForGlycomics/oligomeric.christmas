import DeliveryElf from './deliveryelf';
import GlycanForest, { MAX_GROWING_PER_STAGE, WORLD_ZOOM } from './glycanforest';
import ElfPack from './elfpack';
import { ELF_PACK_WIDTH, ELF_PACK_HEIGHT, get_cargo_icon, get_epitope_icon } from './elfpack';
import Factory, { accepts, HARD_RESIDUE_CAP } from './factory';
import DonorPool from './donorpool';
import CostLedger from './costledger';
import SupplyTransport from './supplytransport';

const TICK_INTERVAL = 1000;
const TOTAL_ELF_POOL = 15;
const MAX_PACK_POPULATION = 4;
const NUTRIENT_BONUS = 2;

// The Golgi stack: a tree moves through these in order, matching real
// N-glycan maturation - GnT-I/II add GlcNAc onto the mannose core, FUT8
// core-fucosylates it (or GalNAc caps it instead, forming LacdiNAc), then
// GalT/ST finish the antenna with Gal then NeuAc. Each stage is a
// compartment (Factory) with its own residency odds and headcount -
// NeuAc capping a glycan is the most "trans"/terminal step biologically,
// so it sits last, after Gal has had a chance to create its substrate.
const PIPELINE_DEFS = [
  { cargo: 'Man',    population: 3, capacity: 3, exitRate: 0.18 },
  { cargo: 'GlcNAc', population: 2, capacity: 3, exitRate: 0.16 },
  { cargo: 'Fuc',    population: 2, capacity: 3, exitRate: 0.14 },
  { cargo: 'GalNAc', population: 3, capacity: 2, exitRate: 0.14 },
  { cargo: 'Gal',    population: 2, capacity: 2, exitRate: 0.12 },
  { cargo: 'NeuAc',  population: 3, capacity: 2, exitRate: 0.10 },
];

// The puzzle targets: a finished glycan is judged by whether its
// terminal residues match one of these sequences, root-to-leaf. Suffix
// match rather than a full-path match, since every tree starts from a
// random root (see TREE_ROOTS in glycanforest.js) - only "does it end
// the way we want" is meaningful, and it's all the sim's chemistry can
// honestly claim anyway (addChild hardcodes link/anomer, so there's no
// real linkage to match beyond residue order).
//
// Per SUBSTRATE_COMPATIBILITY in factory.js, Gal/GalNAc/Fuc all accept
// GlcNAc as a substrate - these three genuinely compete for the same
// upstream GlcNAc tip, so favouring one (via staffing/reorder/donor
// choices) really does starve the others. Rounds introduce these one at
// a time (see active_targets below) and require satisfying all
// introduced targets at once, not swapping one for another.
const TARGET_EPITOPES = [
  ['Gal','NeuAc'],     // sialylated LacNAc cap
  ['GlcNAc','GalNAc'], // LacdiNAc cap
  ['GlcNAc','Fuc'],    // core fucosylation
];

// cis -> trans accent colour per stage, matching the golgi-stack gradient
// in index.html, so each card visually belongs to its stretch of the stack.
const STAGE_COLORS = ['#3fa9c9','#55b299','#6cba6c','#8ebf55','#b8b24a','#e3a33c'];

// Adjacent pairs of pipeline stages share one (double-height) cisterna -
// Man+GlcNAc, Fuc+GalNAc, Gal+NeuAc - rather than each stage getting its
// own thin band. Each stage still keeps its own Factory/donor
// pool/elf pack; only the visual compartment is shared.
const CISTERNA_GROUP_SIZE = 2;
const group_of = (stage) => Math.floor(stage / CISTERNA_GROUP_SIZE);
const CISTERNA_COUNT = Math.ceil(PIPELINE_DEFS.length / CISTERNA_GROUP_SIZE);
const CISTERNA_COLORS = PIPELINE_DEFS
  .map( (_,i) => i )
  .filter( i => i % CISTERNA_GROUP_SIZE === 0 )
  .map( i => STAGE_COLORS[i] );

const hex_to_rgba = (hex,alpha) => {
  let r = parseInt(hex.slice(1,3),16);
  let g = parseInt(hex.slice(3,5),16);
  let b = parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
};

const dpr = window.devicePixelRatio || 1;
const CHARGE_ARC_RADIUS = 40 * dpr;

// #forest is rendered WORLD_ZOOM times larger than the viewport -
// offsetWidth/offsetHeight read this transform-invariant layout size
// (the enlarged, pre-scale box), not the shrunk-down visual box
// getBoundingClientRect() would return. The player's own camera (see
// below) replaces what used to be a one-time static scale-to-fit.
const size_canvases = () => {
  let forest_el = document.querySelector('#forest');
  let dpr = window.devicePixelRatio || 1;
  let w = forest_el.offsetWidth * dpr;
  let h = forest_el.offsetHeight * dpr;

  for (let canvas of document.querySelectorAll('#forest canvas')) {
    canvas.width = w;
    canvas.height = h;
  }

  return {w, h};
};

let forest_el = document.querySelector('#forest');
forest_el.style.width = `${WORLD_ZOOM*100}vw`;
forest_el.style.height = `${WORLD_ZOOM*100}vh`;

// Interactive camera over the enlarged world: MIN_SCALE is "fully
// zoomed out" (the whole canvas exactly fills the viewport, same as
// Phase 5's old fixed transform); MAX_SCALE is native raster resolution
// - zooming in further would just blur already-rasterised canvas
// content, not reveal more detail.
const MIN_SCALE = 1/WORLD_ZOOM;
const MAX_SCALE = 1;
const ZOOM_SENSITIVITY = 0.0015;

let camera = { scale: MIN_SCALE, x: 0, y: 0 };

const clamp_camera = () => {
  camera.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, camera.scale));
  let w = forest_el.offsetWidth * camera.scale;
  let h = forest_el.offsetHeight * camera.scale;
  camera.x = Math.min(0, Math.max(window.innerWidth - w, camera.x));
  camera.y = Math.min(0, Math.max(window.innerHeight - h, camera.y));
};

const apply_camera = () => {
  forest_el.style.transform = `translate(${camera.x}px,${camera.y}px) scale(${camera.scale})`;
};

// Zoom around a fixed screen point (cursor position, or pinch midpoint)
// - keeps whatever world point is currently under that point in place,
// rather than zooming toward the world's top-left corner.
const zoom_at = (clientX,clientY,factor) => {
  let wx = (clientX - camera.x) / camera.scale;
  let wy = (clientY - camera.y) / camera.scale;
  camera.scale *= factor;
  camera.x = clientX - wx*camera.scale;
  camera.y = clientY - wy*camera.scale;
  clamp_camera();
  apply_camera();
};

clamp_camera();
apply_camera();

// Button equivalents of wheel/pinch zoom, centred on the viewport
// rather than any particular pointer position.
const ZOOM_BUTTON_FACTOR = 1.3;
document.querySelectorAll('#zoom-controls button').forEach( (button) => {
  button.addEventListener('click', () => {
    let cx = window.innerWidth / 2;
    let cy = window.innerHeight / 2;
    if (button.dataset.zoom === 'in') {
      zoom_at(cx,cy,ZOOM_BUTTON_FACTOR);
    } else if (button.dataset.zoom === 'out') {
      zoom_at(cx,cy,1/ZOOM_BUTTON_FACTOR);
    } else {
      camera = { scale: MIN_SCALE, x: 0, y: 0 };
      apply_camera();
    }
  });
});

// Trackpad pinch is delivered as a wheel event with ctrlKey set (true
// across Chrome/Firefox/Safari, regardless of whether a physical Ctrl
// key is actually held) - alt/option+scroll is the explicit desktop
// mouse-wheel equivalent. preventDefault() so the browser's own native
// pinch-zoom/scroll doesn't also fire alongside this one.
forest_el.addEventListener('wheel', (e) => {
  if ( ! (e.ctrlKey || e.altKey)) {
    return;
  }
  e.preventDefault();
  zoom_at(e.clientX,e.clientY, Math.exp(-e.deltaY*ZOOM_SENSITIVITY));
}, {passive: false});

// alt/option+drag pans - mousemove/mouseup listen on window rather than
// forest_el so the drag keeps tracking even if the cursor leaves it.
forest_el.addEventListener('mousedown', (e) => {
  if ( ! e.altKey) {
    return;
  }
  e.preventDefault();
  let last = { x: e.clientX, y: e.clientY };
  const on_move = (e) => {
    camera.x += e.clientX - last.x;
    camera.y += e.clientY - last.y;
    last = { x: e.clientX, y: e.clientY };
    clamp_camera();
    apply_camera();
  };
  const on_up = () => {
    window.removeEventListener('mousemove',on_move);
    window.removeEventListener('mouseup',on_up);
  };
  window.addEventListener('mousemove',on_move);
  window.addEventListener('mouseup',on_up);
});

// Touch: one finger pans (no alt key available on touch devices, so
// this is the only way to pan there); two fingers pinch-zoom and pan
// together, tracked as the distance/midpoint delta since the last move.
const touch_point = (touches) => ({
  x: (touches[0].clientX + touches[1].clientX) / 2,
  y: (touches[0].clientY + touches[1].clientY) / 2,
});
const touch_distance = (touches) => Math.hypot(
  touches[0].clientX - touches[1].clientX,
  touches[0].clientY - touches[1].clientY
);

let lastTouch = null;
forest_el.addEventListener('touchstart', (e) => {
  e.preventDefault();
  lastTouch = e.touches.length === 2
    ? { mid: touch_point(e.touches), dist: touch_distance(e.touches) }
    : { mid: { x: e.touches[0].clientX, y: e.touches[0].clientY }, dist: null };
}, {passive: false});
forest_el.addEventListener('touchmove', (e) => {
  e.preventDefault();
  if ( ! lastTouch) {
    return;
  }
  if (e.touches.length === 2) {
    let mid = touch_point(e.touches);
    let dist = touch_distance(e.touches);
    if (lastTouch.dist) {
      zoom_at(mid.x,mid.y, dist/lastTouch.dist);
    }
    camera.x += mid.x - lastTouch.mid.x;
    camera.y += mid.y - lastTouch.mid.y;
    clamp_camera();
    apply_camera();
    lastTouch = { mid, dist };
  } else if (e.touches.length === 1) {
    let point = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    camera.x += point.x - lastTouch.mid.x;
    camera.y += point.y - lastTouch.mid.y;
    clamp_camera();
    apply_camera();
    lastTouch = { mid: point, dist: null };
  }
}, {passive: false});
forest_el.addEventListener('touchend', () => { lastTouch = null; });
forest_el.addEventListener('touchcancel', () => { lastTouch = null; });

let canvas_size = size_canvases();


let forest = new GlycanForest(document.querySelector('#tree_canvas'),CISTERNA_COUNT);

forest.margin = 1.5*ELF_PACK_WIDTH;
// CISTERNA_COUNT (3) is the visual grouping, not the real pipeline stage
// count (6) - using it for the growing-tree cap too would throttle the
// whole pipeline to half its intended concurrency purely as a side effect
// of merging bands for layout. Restore the pre-merge ceiling explicitly.
forest.maxGrowing = PIPELINE_DEFS.length * MAX_GROWING_PER_STAGE;
forest.resize();

const donorPool = new DonorPool(PIPELINE_DEFS.map( def => def.cargo ));
const costLedger = new CostLedger();

// One supply transport per pipeline stage - each watches its own cargo
// type as an epitope and feeds its own donor type. Epitope and donor
// happen to be the same type for every stage today, but the pairing is
// independent (SupplyTransport takes them separately) so a future stage
// could watch one epitope and pay out a different donor.
const supplyTransports = PIPELINE_DEFS.map( def => new SupplyTransport(def.cargo,{donor: def.cargo, bonus: NUTRIENT_BONUS}) );

const factories = PIPELINE_DEFS.map( def => new Factory(def.cargo,{capacity: def.capacity, exitRate: def.exitRate}) );

// `factories`/`packs`/`supplyTransports` keep their fixed, original
// identity forever - a pack is permanently its one enzyme's workforce, it
// never needs to move. `stageOrder` is the mutable, player-reorderable
// arrangement of those same Factory objects - position in this array,
// not index in `factories`, is "where in the cis->trans sequence this
// enzyme currently sits."
let stageOrder = factories.slice();
const position_of = (factory) => stageOrder.indexOf(factory);

// Tally of how every glycan that's ever finished the pipeline turned out -
// a lifetime record, kept for its own sake even though the HUD itself
// (see roundOutcomes below) only ever looks at the current round's
// batch - a cumulative total dilutes any single decision into
// meaninglessness as a session runs long, which is exactly what rounds
// fix for the player-facing score.
const scorecard = { onTarget: 0, offTarget: 0, branched: 0, degenerate: 0 };

// Rounds: judge a fixed batch of ROUND_LENGTH finished trees against a
// threshold, then start a fresh batch - gives a short, responsive score
// (a handful of trees, not a lifetime total) and a real goal/progression
// structure (pass or try again, bar raised each round) in one number.
// Never a hard wall: a failed round just repeats at the same threshold.
const ROUND_LENGTH = 20;
const ROUND_BASE_TARGET = 0.05;
const ROUND_TARGET_STEP = 0.03;
const ROUND_TARGET_CAP = 0.4;
const round_target = (round) => Math.min(ROUND_BASE_TARGET + (round-1)*ROUND_TARGET_STEP, ROUND_TARGET_CAP);

// Target i becomes active starting at round (i+1) - round 1 is just
// TARGET_EPITOPES[0], round 2 adds [1] too, round 3+ has all three (the
// list never grows past what's defined). Each active target's own
// threshold ramps on round_target's usual clock, but counted from when
// *that* target was introduced - round_target(round - i) - so a freshly
// -added target starts at the easy base rate while earlier ones keep
// getting harder. That's the "fulfill the previous target(s) plus the
// current one" behaviour: passing a round needs every active target's
// own bar cleared at once.
const active_targets = (round) => TARGET_EPITOPES.slice(0, Math.min(round, TARGET_EPITOPES.length));
const target_threshold = (targetIndex,round) => round_target(round - targetIndex);

let round = 1;
let roundOutcomes = [];

const roundBanner = document.getElementById('round-banner');
let roundBannerTimeout;
const announce_round = (passed,targetResults) => {
  clearTimeout(roundBannerTimeout);
  let detail = targetResults
    .map( t => `${t.target.join('>')} ${Math.round(t.rate*100)}%/${Math.round(t.threshold*100)}%` )
    .join(', ');
  roundBanner.textContent = passed
    ? `Round ${round} passed! (${detail}) - onto round ${round+1}`
    : `Round ${round}: (${detail}) - try again`;
  roundBanner.classList.remove('pass','fail');
  roundBanner.classList.add(passed ? 'pass' : 'fail','show');
  roundBannerTimeout = setTimeout( () => roundBanner.classList.remove('show'), 4500);
};

const recordRoundOutcome = (result) => {
  scorecard[result.classification]++;
  roundOutcomes.push(result);
  if (roundOutcomes.length >= ROUND_LENGTH) {
    let targetResults = active_targets(round).map( (target,i) => {
      let matched = roundOutcomes.filter( o => o.targetIndex === i ).length;
      let rate = matched / roundOutcomes.length;
      let threshold = target_threshold(i,round);
      return { target, rate, threshold, passed: rate >= threshold };
    });
    let passed = targetResults.every( t => t.passed );
    announce_round(passed,targetResults);
    if (passed) {
      round++;
    }
    roundOutcomes = [];
    update_hud();
  }
};

const classify = (tree) => {
  if ([...tree.sugar.composition()].length >= HARD_RESIDUE_CAP) {
    return { classification: 'degenerate' };
  }
  let paths = tree.sugar.paths().map( p => [...p].reverse().map( r => r.identifier ) );
  if (paths.length > 1) {
    return { classification: 'branched' };
  }
  for (let i = 0; i < TARGET_EPITOPES.length; i++) {
    let target = TARGET_EPITOPES[i];
    let suffix = paths[0].slice(-target.length).join('>');
    if (suffix === target.join('>')) {
      return { classification: 'onTarget', targetIndex: i };
    }
  }
  return { classification: 'offTarget' };
};

// Re-derives the hand-off chain from the current `stageOrder` - called at
// startup and again after every reorder, so "next factory" always means
// "whoever currently sits one position later," not a fixed array slot.
const rewire = () => {
  stageOrder.forEach( (factory,i) => {
    let next = stageOrder[i+1];
    factory.onRelease = next
      ? (tree) => { next.admit(tree); forest.setTreeStage(tree,group_of(i+1)); }
      : (tree) => { let result = classify(tree); tree.classification = result.classification; recordRoundOutcome(result); tree.notifyPipelineDone(); };
  });
};
rewire();

// A tree's root chemistry decides where it enters the stack, rather
// than every root squatting in Man's capacity regardless of whether Man
// can do anything with it - first stage, in the *current* cis->trans
// order, whose enzyme actually accepts this root, falling back to the
// first position.
const entry_stage_for = (identifier) => {
  let factory = stageOrder.find( factory => accepts(factory.cargoType,identifier) );
  return factory ? position_of(factory) : 0;
};

forest.onTreeCreated = (tree) => {
  let stage = entry_stage_for(tree.sugar.root.identifier);
  stageOrder[stage].admit(tree);
  forest.setTreeStage(tree,group_of(stage));
};

// Moves the factory at `from` to sit at `to`, shifting everything in
// between - always valid, nothing chemically requires a particular
// order, that's the whole point of the mechanic. Covers both the
// reorder buttons (adjacent moves) and card drag-and-drop (any distance).
const move_position = (from,to) => {
  if (from === to) {
    return;
  }
  let [factory] = stageOrder.splice(from,1);
  stageOrder.splice(to,0,factory);
  rewire();
  // Trees already sitting in any shifted factory need their on-screen
  // band updated immediately, not just on their next hand-off -
  // setTreeStage already glides (rather than snaps) for an already-placed
  // tree, so this reuses the existing hand-off animation for free.
  stageOrder.forEach( (factory,newPos) => {
    [...factory.residents, ...factory.waiting].forEach( tree => forest.setTreeStage(tree,group_of(newPos)) );
  });
  set_positions();
  build_hud();
};

forest.startGrowing();

setInterval(() => {
  requestAnimationFrame( () => {
    forest.render();
  });
},100);

setInterval(() => {
  donorPool.resetTick();
  costLedger.resetTick();
  forest.ageTrees();
  for (let transport of supplyTransports) {
    transport.tick(forest.findDenseCluster(transport.epitope),donorPool);
  }
  for (let factory of factories) {
    factory.tick(donorPool,costLedger);
  }
  update_hud();
},TICK_INTERVAL);

fetch('images/tree.png')
  .then(res=>{return res.blob()})
  .then(blob=>{
    let img_data = URL.createObjectURL(blob);
    let image = new Image();
    let res = new Promise( resolve => {
      image.onload = () => {
        resolve(image);
      };
    });
    image.src = img_data;
    return res;
  }).then( image => {
    let canv = forest.planted_canvas;
    for (let i = 0; i < 10; i++) {
      canv.getContext('2d').drawImage(image,1.5*ELF_PACK_WIDTH + (Math.random()*(canv.width-3*(ELF_PACK_WIDTH))), forest.forestTop + (Math.random()*(forest.forestBottom-forest.forestTop)),ELF_PACK_WIDTH,ELF_PACK_WIDTH);
    }
  });


const elf_pool_remaining = () => TOTAL_ELF_POOL - factories.reduce( (sum,factory) => sum + factory.pack.population, 0 );

const adjust_population = (factory,delta) => {
  let next = factory.pack.population + delta;
  if (next < 1 || next > MAX_PACK_POPULATION) {
    return;
  }
  if (delta > 0 && elf_pool_remaining() <= 0) {
    return;
  }
  factory.pack.population = next;
  update_hud();
};

const hud = document.querySelector('#hud-cards');

const set_bar = (bar_el,fraction) => {
  bar_el.style.width = `${Math.max(0,Math.min(1,fraction))*100}%`;
  bar_el.classList.toggle('empty',fraction <= 0);
  bar_el.classList.toggle('low', fraction > 0 && fraction < 0.4);
};

const build_hud = () => {
  hud.innerHTML = '';
  stageOrder.forEach( (factory,i) => {
    let card = document.createElement('div');
    card.className = 'factory-card draggable';
    card.draggable = true;
    let dots = Array.from({length: factory.capacity}, () => '<span class="dot"></span>').join('');
    card.innerHTML = `
      <div class="factory-name"><span class="factory-icon" data-role="icon"></span>${factory.cargoType}</div>
      <div class="factory-dots" data-role="dots">${dots}</div>
      <div class="factory-waiting" data-role="waiting"></div>
      <div class="bar"><div class="bar-fill" data-role="donor-fill"></div></div>
      <div class="factory-elves">
        <button type="button" data-action="dec">-</button>
        <span data-role="population"></span>
        <button type="button" data-action="inc">+</button>
      </div>
      <div class="factory-elves" data-role="reorder">
        <button type="button" data-action="move-earlier">&#9664;</button>
        <button type="button" data-action="move-later">&#9654;</button>
      </div>
    `;
    card.querySelector('[data-action="dec"]').addEventListener('click', () => adjust_population(factory,-1));
    card.querySelector('[data-action="inc"]').addEventListener('click', () => adjust_population(factory,1));
    card.querySelector('[data-action="move-earlier"]').addEventListener('click', () => move_position(i,i-1));
    card.querySelector('[data-action="move-later"]').addEventListener('click', () => move_position(i,i+1));
    card.addEventListener('dragstart', (e) => {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(i));
      card.classList.add('dragging');
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    card.addEventListener('dragover', (e) => {
      e.preventDefault();
      card.classList.add('drag-over');
    });
    card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
    card.addEventListener('drop', (e) => {
      e.preventDefault();
      card.classList.remove('drag-over');
      move_position(parseInt(e.dataTransfer.getData('text/plain'),10), i);
    });
    hud.appendChild(card);
    get_cargo_icon(factory.cargoType).then( icon => {
      card.querySelector('[data-role="icon"]').appendChild(icon);
    });
  });
  let cost_card = document.createElement('div');
  cost_card.className = 'factory-card cost-card';
  cost_card.innerHTML = `
    <div class="factory-name">Cell upkeep</div>
    <div class="bar"><div class="bar-fill" data-role="cost-fill"></div></div>
    <div data-role="pool"></div>
  `;
  hud.appendChild(cost_card);
  let score_card = document.createElement('div');
  score_card.className = 'factory-card cost-card';
  score_card.innerHTML = `
    <div class="factory-name" data-role="round-title"></div>
    <div class="bar"><div class="bar-fill" data-role="yield-fill"></div></div>
    <div data-role="yield-count"></div>
    <div data-role="yield-targets"></div>
    <div class="factory-waiting" data-role="yield-breakdown"></div>
  `;
  hud.appendChild(score_card);
  update_hud();
};

const update_hud = () => {
  stageOrder.forEach( (factory,i) => {
    let card = hud.children[i];
    if ( ! card ) {
      return;
    }
    let dots = card.querySelectorAll('[data-role="dots"] .dot');
    dots.forEach( (dot,slot) => dot.classList.toggle('filled', slot < factory.occupancy) );
    card.querySelector('[data-role="waiting"]').textContent = factory.waiting.length ? `+${factory.waiting.length} waiting` : '';
    set_bar(card.querySelector('[data-role="donor-fill"]'), donorPool.remaining[factory.cargoType] / donorPool.budgetPerType);
    card.querySelector('[data-role="population"]').textContent = factory.pack.population;
    card.querySelector('[data-action="dec"]').disabled = factory.pack.population <= 1;
    card.querySelector('[data-action="inc"]').disabled = factory.pack.population >= MAX_PACK_POPULATION || elf_pool_remaining() <= 0;
    card.querySelector('[data-action="move-earlier"]').disabled = i <= 0;
    card.querySelector('[data-action="move-later"]').disabled = i >= stageOrder.length - 1;
  });
  let cost_card = hud.children[factories.length];
  if ( ! cost_card ) {
    return;
  }
  set_bar(cost_card.querySelector('[data-role="cost-fill"]'), 1 - (costLedger.spent / costLedger.allowance));
  cost_card.querySelector('[data-role="pool"]').textContent =
    `${elf_pool_remaining()} elves free` + (costLedger.overBudget ? ' - over budget!' : '');
  let score_card = hud.children[factories.length + 1];
  if ( ! score_card) {
    return;
  }
  let total = roundOutcomes.length;
  let onTarget = roundOutcomes.filter( o => o.classification === 'onTarget' ).length;
  let offTarget = roundOutcomes.filter( o => o.classification === 'offTarget' ).length;
  let branched = roundOutcomes.filter( o => o.classification === 'branched' ).length;
  let degenerate = roundOutcomes.filter( o => o.classification === 'degenerate' ).length;
  score_card.querySelector('[data-role="round-title"]').textContent = `Round ${round}`;
  set_bar(score_card.querySelector('[data-role="yield-fill"]'), total ? onTarget / total : 0);
  score_card.querySelector('[data-role="yield-count"]').textContent =
    `${onTarget}/${total} on target (of ${ROUND_LENGTH})`;
  let yield_targets_el = score_card.querySelector('[data-role="yield-targets"]');
  yield_targets_el.innerHTML = active_targets(round).map( (target,i) => {
    let matched = roundOutcomes.filter( o => o.targetIndex === i ).length;
    let threshold = target_threshold(i,round);
    let ok = total > 0 && (matched/total) >= threshold;
    return `<div class="yield-target ${ok ? 'ok' : 'fail'}"><span class="yield-target-icon" data-role="icon" data-target="${target.join('>')}"></span>${matched}/${total} (&ge;${Math.round(threshold*100)}%)</div>`;
  }).join('');
  active_targets(round).forEach( (target) => {
    let icon_el = yield_targets_el.querySelector(`[data-target="${target.join('>')}"]`);
    get_epitope_icon(target).then( icon => icon_el && icon_el.appendChild(icon) );
  });
  score_card.querySelector('[data-role="yield-breakdown"]').textContent =
    `${offTarget} off · ${branched} branched · ${degenerate} degenerate`;
};

// Each cisterna is a full-width horizontal band shared by a couple of
// factories - every factory still gets its own worker sub-row within
// that shared band, idling at the two ends of the page rather than
// clustered in the middle where the cargo itself travels.
const position_pack = (pack,index,canvas_size) => {
  pack.leftX = forest.margin;
  pack.rightX = canvas_size.w - forest.margin;
  pack.y = forest.subRowCenterY(group_of(index), index % CISTERNA_GROUP_SIZE, CISTERNA_GROUP_SIZE);
};

const packs = PIPELINE_DEFS.map( (def,i) => {
  let pack = new ElfPack(document.querySelector('#elf_canvas'),def.population,def.cargo);
  pack.interval = 2500 + i*300;
  factories[i].assignPack(pack);
  pack.deliverToFactory(factories[i],donorPool,costLedger);
  return pack;
});

build_hud();

const target_epitope_el = document.getElementById('target-epitope');
target_epitope_el.innerHTML = '<span class="target-label">targets:</span>' +
  TARGET_EPITOPES.map( t => `<span class="target-icon" data-target="${t.join('>')}"></span>` ).join('');
TARGET_EPITOPES.forEach( (target) => {
  let icon_el = target_epitope_el.querySelector(`[data-target="${target.join('>')}"]`);
  get_epitope_icon(target).then( icon => icon_el && icon_el.appendChild(icon) );
});

// Tone.js (~100KB) and tinsel-glycan.js's music module are only ever
// fetched here, on first play - never from the page's main bundle.
// tinsel-glycan.js/music expects a UMD-style `window.Tone` global (see
// its own header comment on why), but webpack's module system means a
// plain `import 'tone'` never attaches one - `tone`'s package.json
// only has a CJS/UMD browser build, no ES module, so the import below
// resolves to its `module.exports`, which we attach ourselves before
// the music module's own `import 'tone'` runs and reads it back.
let musicPlaying = false;
document.getElementById('play-music').addEventListener('click', async () => {
  if (musicPlaying) {
    const music = await import('tinsel-glycan.js/music');
    music.stop();
    musicPlaying = false;
    return;
  }
  const Tone = await import('tone');
  window.Tone = window.Tone || Tone.default || Tone;
  const music = await import('tinsel-glycan.js/music');
  await music.start();
  musicPlaying = true;
});

const set_positions = () => {
  let canvas_size = size_canvases();
  forest.resize();
  factories.forEach( factory => position_pack(factory.pack,position_of(factory),canvas_size) );
}
set_positions();

const reset_viewport = () => {
  camera = { scale: MIN_SCALE, x: 0, y: 0 };
  apply_camera();
  set_positions();
};

window.addEventListener("orientationchange", function() {
  setTimeout(reset_viewport,100);
}, false);

// A desktop window resize (not just mobile rotation) leaves the world
// canvas and camera sized for the old window otherwise - #forest's own
// vw/vh-based CSS size already tracks the new window live, but nothing
// re-reads that into the canvas pixel buffers or the camera's clamped
// scale/position without this. Debounced - resize fires continuously
// while a window edge is being dragged, and each reset reallocates the
// canvas backing stores, which isn't free.
const RESIZE_DEBOUNCE_MS = 200;
let resize_timer = null;
window.addEventListener("resize", () => {
  clearTimeout(resize_timer);
  resize_timer = setTimeout(reset_viewport,RESIZE_DEBOUNCE_MS);
});

setInterval( () => {

requestAnimationFrame(() => {
  let canvas = document.querySelector('#elf_canvas');
  let ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  draw_stack(ctx,canvas);
  for (let pack of packs) {
    for (let elf of pack.elves) {
      elf.render();
    }
  }
  supplyTransports.forEach( (transport,i) => draw_charge_arc(ctx,transport,STAGE_COLORS[position_of(factories[i])]) );
});
},100);

// The classical stack diagram, drawn as flat bands: cis cisterna at
// the foot of the page, trans at the middle, each tinted so it reads
// as a distinct compartment even before any cargo is in it. Each band
// is shared by a pair of factories, so a thin divider marks the
// worker sub-row boundary between them.
function draw_stack(ctx,canvas) {
  for (let group = 0; group < CISTERNA_COUNT; group++) {
    let bounds = forest.bandBounds(group);
    let top = bounds.top;
    let height = bounds.bottom - bounds.top;
    ctx.fillStyle = hex_to_rgba(CISTERNA_COLORS[group],0.07);
    ctx.fillRect(0,top,canvas.width,height);
    ctx.strokeStyle = hex_to_rgba(CISTERNA_COLORS[group],0.25);
    ctx.lineWidth = Math.max(1,dpr);
    ctx.strokeRect(0,top,canvas.width,height);
    ctx.beginPath();
    ctx.moveTo(0,top + height/2);
    ctx.lineTo(canvas.width,top + height/2);
    ctx.strokeStyle = hex_to_rgba(CISTERNA_COLORS[group],0.12);
    ctx.stroke();
  }
}

// Minimal: a faint full ring plus a coloured arc growing clockwise from
// 12 o'clock as chargeProgress fills, centred on the transport's current
// densest cluster. Nothing to draw once there's no cluster at all.
function draw_charge_arc(ctx,transport,color) {
  if ( ! transport.clusterCenter) {
    return;
  }
  let { x, y } = transport.clusterCenter;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x,y,CHARGE_ARC_RADIUS,0,Math.PI*2);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 4*dpr;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x,y,CHARGE_ARC_RADIUS,-Math.PI/2,-Math.PI/2 + Math.PI*2*transport.chargeProgress);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4*dpr;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}
