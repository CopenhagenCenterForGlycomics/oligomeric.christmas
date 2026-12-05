const HARD_RESIDUE_CAP = 30;

// Odds an enzyme actually acts when the only (or best-weighted) eligible
// substrate is a fork point - a residue that already has one child, so
// accepting it creates or extends a branch rather than extending the
// tree's true growing tip. Low on purpose: branching should stay a real,
// occasional risk, not the default outcome, but not impossible either.
const FORK_ACCEPT_PROBABILITY = 0.2;

// Which substrate identifiers each donor's enzyme can land on. Shared by
// the in-factory substrate filter and by entry-stage routing (see
// `accepts`), so a tree's starting stage is derived from this table
// rather than a separate hard-coded assumption.
//
// Chained end to end to match real N-glycan maturation: GnT-I/II add
// GlcNAc onto the mannose core, FUT8 core-fucosylates that GlcNAc (or
// GalNAc caps it instead, forming LacdiNAc), and GalT/ST finish the
// antenna with Gal then NeuAc - each stage's own output is a valid input
// for the next, so a tree can actually walk the whole chain without being
// forced to branch or stall partway.
//
// Each enzyme also, where biologically real, accepts the bare aglycon a
// tree spawns as (see TREE_ROOTS in glycanforest.js) - initiation is a
// real delivery through this same table, not a free starting residue:
// GnT-I/II also initiate N-glycosylation directly on Asn, GalNAc-T also
// initiates mucin-type O-glycosylation on Ser, Man-T also initiates
// O-mannosylation on Thr, and GalT also initiates collagen-type
// O-glycosylation on Hyl (hydroxylysine).
const SUBSTRATE_COMPATIBILITY = {
  Gal: ['GlcNAc','GalNAc','Fuc','Hyl'],
  GalNAc: ['GlcNAc','Ser'],
  GlcNAc: ['Man','Asn'],
  Man: ['GlcNAc','Man','Thr'],
  Fuc: ['GlcNAc'],
  NeuAc: ['Gal'],
};

const accepts = (donor,identifier) => (SUBSTRATE_COMPATIBILITY[donor] || []).indexOf(identifier) >= 0;

const filter_substrate = (donor,substrate) => accepts(donor,substrate.r.identifier);

const filter_depth = (substrate) => {
  for (let kid of substrate.r.children) {
    if (kid.children.length > 0) {
      return false;
    }
  }
  return true;
};

// Picks randomly from `candidates`, weighted rather than uniform - used to
// favour the current growing frontier over an earlier fork point without
// making either outcome impossible (see `targetFor()`'s depth-squared
// weighting below). `total <= 0` (including the empty-candidates case)
// falls back to a plain uniform pick, matching what an empty array already
// did before this existed (`candidates[0]` -> undefined).
const weighted_pick = (candidates,weight) => {
  let weights = candidates.map(weight);
  let total = weights.reduce( (a,b) => a+b, 0 );
  if (total <= 0) {
    return candidates[Math.floor(Math.random()*candidates.length)];
  }
  let roll = Math.random()*total;
  for (let i = 0; i < candidates.length; i++) {
    roll -= weights[i];
    if (roll < 0) {
      return candidates[i];
    }
  }
  return candidates[candidates.length-1];
};

// A Golgi compartment. Holds up to `capacity` glycans at a time; every
// tick each resident has `exitRate` odds of moving on to the next stage
// (or finishing, for the last one) - a constant per-tick exit chance is
// just a geometric dwell-time distribution, cheap to simulate without
// sampling anything upfront. While resident, this factory's assigned
// elf pack may attach its cargo residue, gated by the shared donor
// budget and cost ledger.
class Factory {
  constructor(cargoType, {capacity = 3, exitRate = 0.12} = {}) {
    this.cargoType = cargoType;
    this.capacity = capacity;
    this.exitRate = exitRate;
    this.residents = [];
    this.waiting = [];
    this.pack = null;
    this.onRelease = null;
  }

  get occupancy() {
    return this.residents.length;
  }

  assignPack(pack) {
    this.pack = pack;
  }

  admit(tree) {
    tree.currentFactory = this;
    // Reset here, not just on promotion out of `waiting` - a fresh
    // arrival should read as "full lifetime remaining" immediately,
    // and it only starts counting down once tick() below actually
    // starts rolling for it (i.e. once resident).
    tree.stageAge = 0;
    if (this.residents.length < this.capacity) {
      this.residents.push(tree);
    } else {
      this.waiting.push(tree);
    }
  }

  _promoteWaiting() {
    while (this.waiting.length && this.residents.length < this.capacity) {
      this.residents.push(this.waiting.shift());
    }
  }

  release(tree) {
    let idx = this.residents.indexOf(tree);
    if (idx >= 0) {
      this.residents.splice(idx,1);
    }
    tree.currentFactory = null;
    this._promoteWaiting();
    if (this.onRelease) {
      this.onRelease(tree);
    }
  }

  // Per-tick residency roll. O(residents in this factory) - trivial,
  // capacity is a handful of trees at most. The hard cap exists purely
  // to protect render/layout cost: legra-glycan.js re-lays-out the whole
  // sugar on every residue added, so growing one glycan to n residues is
  // O(n^2) overall - fine at the sizes the budget/residency system is
  // meant to produce, not fine if something runs away to hundreds.
  //
  // The exit roll fires regardless of whether an elf is currently
  // mid-flight to this tree - there's no "hold the tree still" safety
  // net. A delivery dispatched here can still land after the tree has
  // moved on to the next cisterna; the elfpack checks on arrival and
  // the delivery is simply wasted if so.
  tick(donorPool, costLedger) {
    if (this.pack) {
      costLedger.chargeUpkeep(this.pack.elves.length);
    }
    for (let tree of [...this.residents]) {
      // Drives the on-screen lifetime bar - how long this tree has
      // spent as a resident here, against this factory's expected
      // (1/exitRate) dwell time. Separate from GlycanForest's
      // planted-tree `age`, which tracks supply-transport relevance
      // after a glycan has left the pipeline entirely.
      tree.stageAge = (tree.stageAge || 0) + 1;
      tree.dirty = true;
      let over_cap = [...tree.sugar.composition()].length >= HARD_RESIDUE_CAP;
      if (over_cap || Math.random() < this.exitRate) {
        this.release(tree);
      }
    }
  }

  targetFor() {
    let candidates = this.residents.map( t => [...t.sugar.composition()].map( r => { return { t, r }; } ) ).flat();
    let potential = [
      filter_substrate.bind(null,this.cargoType),
      filter_depth,
      res => res.r.children.length < 2,
      res => (! res.t.active) && (! res.r.active)
    ].reduce( (arr,func) => arr.filter(func) , candidates);
    // Weighted toward depth, not uniform - a shallow fork point (e.g. the
    // root) is still eligible here, but should rarely win over extending
    // the tree's actual growing tip. Quadratic so the bias is strong when
    // the depth gap is big (a stale root loses to a mature tip almost
    // always), weak when it's small (a fork near the current tip stays a
    // live risk).
    let chosen = weighted_pick(potential, c => c.r.depth*c.r.depth);
    // Live-measured: a large share of branch-creating deliveries happen
    // when a fork point is the ONLY eligible substrate, so no amount of
    // weighting-among-candidates can help - the enzyme has to be able to
    // decline outright. Declining just means no delivery this round, the
    // same as any other "no valid target" tick (see elfpack.js).
    if (chosen && chosen.r.children.length === 1 && Math.random() >= FORK_ACCEPT_PROBABILITY) {
      return undefined;
    }
    return chosen;
  }
}

export default Factory;
export { accepts, HARD_RESIDUE_CAP };
