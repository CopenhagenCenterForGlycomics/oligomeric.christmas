"use strict";
(self["webpackChunkoligomerry"] = self["webpackChunkoligomerry"] || []).push([["oligomerry"],{

/***/ 646
/*!**************************************!*\
  !*** ./js/oligomerry.js + 9 modules ***!
  \**************************************/
(__unused_webpack_module, __unused_webpack___webpack_exports__, __webpack_require__) {


;// ./js/elf.js
function asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function _asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
var MAP_URL = 'images/tilemap_elf.png';
var dpr = window.devicePixelRatio || 1;
var OUTPUT_SIZE = dpr > 1 ? 72 * dpr : 96 * dpr;
var INPUT_SIZE = 128;
var ROTATE_DELTA = 30;
var init_map = /*#__PURE__*/function () {
  var _ref = _asyncToGenerator(function* () {
    return fetch(MAP_URL).then(res => {
      return res.blob();
    }).then(blob => {
      var img_data = URL.createObjectURL(blob);
      var image = new Image();
      image.src = img_data;
      return image;
    });
  });
  return function init_map() {
    return _ref.apply(this, arguments);
  };
}();
var IMAGE_MAP_PROMISE = init_map();
class Elf {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = 0;
    this.y = 0;
    this.rotate = 0;
  }
  render() {
    var _this = this;
    return _asyncToGenerator(function* () {
      var map = yield IMAGE_MAP_PROMISE;
      var ctx = _this.canvas.getContext('2d');
      if (_this.rotate < 0) {
        _this.rotate += 360;
      }
      var normalised_angle = _this.rotate % 360;
      ctx.drawImage(map, Math.floor(_this.rotate % 360 / ROTATE_DELTA) * INPUT_SIZE, 0, INPUT_SIZE, INPUT_SIZE, _this.x - 0.5 * OUTPUT_SIZE, _this.y - 0.5 * OUTPUT_SIZE, OUTPUT_SIZE, OUTPUT_SIZE);
    })();
  }
}

/* harmony default export */ const elf = (Elf);
// EXTERNAL MODULE: ./node_modules/es6-tween/bundled/Tween.min.js
var Tween_min = __webpack_require__(88);
;// ./js/deliveryelf.js
function deliveryelf_asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function deliveryelf_asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { deliveryelf_asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { deliveryelf_asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
;


var rad = angle => angle * (Math.PI / 180);
var deliveryelf_dpr = window.devicePixelRatio || 1;
var CARGO_DISTANCE = 32 * deliveryelf_dpr;
var CARGO_ICON_SIZE = 32;
var CARGO_OUTPUT_SIZE = 32 * deliveryelf_dpr;

// How long an elf takes to cross a pixel of travel - the speed knob.
// Cisternae now span the full page width with workers at the edges and
// cargo in the middle, and deliveries have no safety net (factory.js),
// so this has to be fast enough that a delivery can plausibly beat the
// factory's exit roll, not just slow set-dressing.
var MS_PER_PIXEL = 3;
CanvasRenderingContext2D.prototype.roundRect = function (sx, sy, ex, ey, r) {
  var r2d = Math.PI / 180;
  if (ex - sx - 2 * r < 0) {
    r = (ex - sx) / 2;
  } //ensure that the radius isn't too large for x
  if (ey - sy - 2 * r < 0) {
    r = (ey - sy) / 2;
  } //ensure that the radius isn't too large for y
  this.beginPath();
  this.moveTo(sx + r, sy);
  this.lineTo(ex - r, sy);
  this.arc(ex - r, sy + r, r, r2d * 270, r2d * 360, false);
  this.lineTo(ex, ey - r);
  this.arc(ex - r, ey - r, r, r2d * 0, r2d * 90, false);
  this.lineTo(sx + r, ey);
  this.arc(sx + r, ey - r, r, r2d * 90, r2d * 180, false);
  this.lineTo(sx, sy + r);
  this.arc(sx + r, sy + r, r, r2d * 180, r2d * 270, false);
  this.closePath();
};
var LABEL_IDLE = 'rgba(200,200,200,0.5)';
var LABEL_DELIVERING = 'rgba(70,190,90,0.85)';
var LABEL_DOOMED = 'rgba(210,60,60,0.85)';
var render_label = function render_label(label, x, y, canvas) {
  var fill = arguments.length > 4 && arguments[4] !== undefined ? arguments[4] : LABEL_IDLE;
  var ctx = canvas.getContext('2d');
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = fill;
  ctx.roundRect(-0.5 * OUTPUT_SIZE, 0.5 * OUTPUT_SIZE, 0.5 * OUTPUT_SIZE, OUTPUT_SIZE, OUTPUT_SIZE / 10);
  ctx.fill();
  ctx.font = "".concat(deliveryelf_dpr * 16, "px Helvetica, sans-serif");
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "rgba(100,100,100,1)";
  ctx.fillText(label, 0, 0.75 * OUTPUT_SIZE);
  ctx.restore();
};
(0,Tween_min.autoPlay)(true); // simplify the your code

var go_to = function go_to(x, y) {
  var outbound = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : true;
  var coords = {
    x: this.x,
    y: this.y,
    rotate: this.rotate
  };
  var first_target = outbound ? {
    x: x,
    y: this.y
  } : {
    y: y,
    x: this.x
  };
  var total_distance = Math.abs(y - this.y) + Math.abs(x - this.x);
  var second_target = {
    x,
    y
  };
  var tween_first_target = new Tween_min.Tween(coords).to(first_target, MS_PER_PIXEL / deliveryelf_dpr * (Math.abs(first_target.x - this.x) + Math.abs(first_target.y - this.y))).easing(Tween_min.Easing.Linear).on('update', _ref => {
    var x = _ref.x,
      y = _ref.y;
    this.rotate = -90 + Math.atan2(first_target.y - this.y, first_target.x - this.x) * 180 / Math.PI;
    this.x = x;
    this.y = y;
    coords.rotate = this.rotate;
  });
  var tween_rotate = new Tween_min.Tween(coords).to({
    rotate: -90 + Math.atan2(y - first_target.y, x - first_target.x) * 180 / Math.PI
  }, 500).on('update', _ref2 => {
    var rotate = _ref2.rotate;
    this.rotate = rotate;
  });
  var tween_final_target = new Tween_min.Tween(coords).to({
    x,
    y
  }, MS_PER_PIXEL / deliveryelf_dpr * (Math.abs(first_target.x - x) + Math.abs(first_target.y - y))).easing(Tween_min.Easing.Linear).on('update', _ref3 => {
    var x = _ref3.x,
      y = _ref3.y;
    this.rotate = -90 + Math.atan2(y - this.y, x - this.x) * 180 / Math.PI;
    this.x = x;
    this.y = y;
  });
  tween_rotate.on('complete', () => {
    tween_final_target.start();
  });
  tween_first_target.on('complete', () => {
    tween_rotate.start();
  });
  tween_first_target.start();
  return new Promise(resolve => {
    tween_final_target.on('complete', resolve);
  });
};

// Need an ElfPack class - regulates the
// rate and number of elves that are
// active at any given time

class DeliveryElf extends elf {
  constructor(canvas) {
    super(canvas);
  }
  // Set home
  // .home
  // (Move to new home if not at home)

  go_to(x, y) {
    go_to.call(this, x, y);
  }
  deliverCargoAndReturn(x, y) {
    var _this = this;
    return deliveryelf_asyncToGenerator(function* () {
      if (_this.busy) {
        return;
      }
      var start = {
        x: _this.x,
        y: _this.y
      };
      _this.busy = true;
      yield go_to.call(_this, x, y);
      if (_this.ping) {
        _this.ping();
      }
      _this.cargo = null;
      yield go_to.call(_this, start.x, start.y, false);
      _this.busy = false;
      if (_this.home) {
        _this.x = _this.home.x;
        _this.y = _this.home.y;
      }
    })();
  }

  // .name

  // .cargo
  render() {
    super.render();
    var cargo_x = this.x + Math.floor(Math.cos(rad(this.rotate + 90)) * CARGO_DISTANCE);
    var cargo_y = this.y + Math.floor(Math.sin(rad(this.rotate + 90)) * CARGO_DISTANCE);
    var ctx = this.canvas.getContext('2d');
    if (this.name) {
      var fill = LABEL_IDLE;
      if (this.cargo) {
        var on_track = this.deliveryTarget && this.deliveryTarget.t.currentFactory === this.deliveryFactory;
        fill = on_track ? LABEL_DELIVERING : LABEL_DOOMED;
      }
      render_label(this.name, this.x, this.y, this.canvas, fill);
    }
    if (this.cargo) {
      ctx.drawImage(this.cargo, 0, 0, CARGO_ICON_SIZE, CARGO_ICON_SIZE, cargo_x - 0.5 * CARGO_OUTPUT_SIZE, cargo_y - 0.5 * CARGO_OUTPUT_SIZE, CARGO_OUTPUT_SIZE, CARGO_OUTPUT_SIZE);
    }
  }
}
/* harmony default export */ const deliveryelf = (DeliveryElf);
// EXTERNAL MODULE: ./node_modules/glycan.js/js/main.js + 34 modules
var main = __webpack_require__(724);
// EXTERNAL MODULE: ./node_modules/legra-glycan.js/js/main.js + 2 modules
var js_main = __webpack_require__(312);
;// ./js/glycantree.js
function _slicedToArray(r, e) { return _arrayWithHoles(r) || _iterableToArrayLimit(r, e) || _unsupportedIterableToArray(r, e) || _nonIterableRest(); }
function _nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function _unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return _arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? _arrayLikeToArray(r, a) : void 0; } }
function _arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function _iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function _arrayWithHoles(r) { if (Array.isArray(r)) return r; }
function glycantree_asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function glycantree_asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { glycantree_asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { glycantree_asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
;

var Iupac = main.CondensedIupac.IO;
class IupacSugar extends Iupac(main.Sugar) {}
class PackedLayout extends main.SugarAwareLayout {
  static get DELTA_X() {
    return super.DELTA_X;
  }
  static get DELTA_Y() {
    return 0.5;
  }
}
class PaintWatcher extends js_main.LegraCanvasRenderer {
  paint() {
    js_main.LegraCanvasRenderer.prototype.paint.call(this);
    if (this.onpaint) {
      this.onpaint();
    }
  }
}

// A residue's icon is an SVG symbol drawn via an Image that may still be
// loading the first time its monosaccharide type is ever rendered (see
// legra-glycan.js's LegraCanvasRenderer.paint(), which itself awaits the
// icon/font loads before compositing onto the canvas) - onpaint firing
// only means *that* synchronous pass finished, not that the icon(s) it
// kicked off have actually drawn yet. Poll briefly for real (non-fully-
// transparent) pixel content rather than trusting a single fixed delay,
// which loses that race on a never-before-seen residue type.
var PAINT_POLL_ATTEMPTS = 20;
var PAINT_POLL_DELAY_MS = 50;
var has_content = canvas => {
  if (canvas.width === 0 || canvas.height === 0) {
    return false;
  }
  var data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  for (var i = 3; i < data.length; i += 4) {
    if (data[i] > 0) {
      return true;
    }
  }
  return false;
};
var wait_for_content = /*#__PURE__*/function () {
  var _ref = glycantree_asyncToGenerator(function* (canvas) {
    for (var attempt = 0; attempt < PAINT_POLL_ATTEMPTS && !has_content(canvas); attempt++) {
      yield new Promise(resolve => setTimeout(resolve, PAINT_POLL_DELAY_MS));
    }
  });
  return function wait_for_content(_x) {
    return _ref.apply(this, arguments);
  };
}();

// Builds `seq` (a root monosaccharide, or a full root-to-leaf chain of
// residues like a target epitope's) into a sugar, paints it, and crops
// the result down to a small icon once real content has actually landed.
var render_icon = (build_sugar, crop) => {
  var res = document.createElement('canvas');
  res.setAttribute('width', '32px');
  res.setAttribute('height', '32px');
  var res_canv = document.createElement('canvas');
  var sugar = new IupacSugar();
  build_sugar(sugar);
  var renderer = new PaintWatcher(res, PackedLayout);
  var result = renderer.ready.then(() => {
    return new Promise(resolve => {
      renderer.onpaint = () => {
        wait_for_content(res).then(() => {
          var _crop = crop(res),
            _crop2 = _slicedToArray(_crop, 6),
            sx = _crop2[0],
            sy = _crop2[1],
            sw = _crop2[2],
            sh = _crop2[3],
            dw = _crop2[4],
            dh = _crop2[5];
          res_canv.width = dw;
          res_canv.height = dh;
          res_canv.getContext('2d').drawImage(res, sx, sy, sw, sh, 0, 0, dw, dh);
          resolve(res_canv);
        });
      };
    });
  });
  renderer.addSugar(sugar);
  renderer.refresh();
  return result;
};

// A single monosaccharide (e.g. a cargo icon) - crops the middle 100x100
// of the rendered residue down to a 32x32 icon.
var renderSugar = seq => render_icon(sugar => {
  sugar.sequence = seq;
}, () => [50, 50, 100, 100, 32, 32]);

// A short root-to-leaf chain of residues (e.g. a target epitope like
// ['Gal','NeuAc']), rendered as one small glycan drawing the same way a
// single cargo icon is - the rest of the chain is built onto the root via
// addChild before painting, instead of a lone monosaccharide. Taller than
// a single residue, so it crops the full rendered width and a 150%-tall
// slice down to a 32x48 icon.
var renderEpitope = residues => render_icon(sugar => {
  sugar.sequence = residues[0];
  var mono_clazz = sugar.constructor.Monosaccharide;
  var parent = sugar.root;
  for (var i = 1; i < residues.length; i++) {
    var mono = new mono_clazz(residues[i]);
    mono.anomer = 'u';
    mono.parent_linkage = 1;
    parent.addChild(3, mono);
    parent = mono;
  }
}, res => [0, 0, res.width, res.height, 32, 48]);

// Properties x & y

// Which linkage type (glycan.js's Monosaccharide.LINKAGES) a tree's own
// aglycon root needs for its first residue - N for Asn (N-glycosylation),
// O for Ser/Thr/Hyl (the various O-glycosylation types). Every other
// residue in the tree uses an ordinary numeric ring-position link, same
// as always.
var AGLYCON_LINKAGES = {
  Asn: 'N',
  Ser: 'O',
  Thr: 'O',
  Hyl: 'O'
};
class GlycanTree {
  constructor(sequence) {
    this.canvas = document.createElement('canvas');
    var sugar = new IupacSugar();
    sugar.sequence = sequence;
    this.sugar = sugar;
    main.SugarAwareLayout.LINKS = false;
    var renderer = new PaintWatcher(this.canvas, PackedLayout);
    renderer.onpaint = () => {
      this.dirty = true;
    };
    this.renderer = renderer;
    renderer.addSugar(sugar);
    renderer.refresh();
  }
  addChild() {
    var res = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : this.sugar.root;
    var link = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 3;
    var seq = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 'Gal';
    var mono_clazz = this.sugar.constructor.Monosaccharide;
    var mono = new mono_clazz(seq);
    mono.anomer = 'u';
    mono.parent_linkage = 1;
    var aglycon_kind = AGLYCON_LINKAGES[res.identifier];
    res.addChild(aglycon_kind ? mono_clazz.LINKAGES[aglycon_kind] : link, mono);
    this.renderer.refresh();
  }
}
/* harmony default export */ const glycantree = (GlycanTree);

;// ./js/glycanforest.js


var glycanforest_dpr = window.devicePixelRatio || 1;
var GROWTH_RATE = 1000;

// How much larger than the viewport the world (#forest's canvases) is
// rendered internally - the player's own camera (see js/oligomerry.js)
// starts fully zoomed out (the whole thing scaled down to exactly fit
// the viewport) and can zoom/pan in from there. Bigger than Phase 5's
// fixed 1.4x: cisterna bands need enough absolute headroom that a
// growing glycan is fully visible rather than hard-clipped (see
// bandBounds()/render() below) - sprite-level constants (TREE_SCALE, elf
// size, lifetime bars, etc) are deliberately NOT scaled by this, only
// the handful of constants below that define the stack/forest's layout
// relative to the real, unscaled HUD need to move in lockstep with it.
var WORLD_ZOOM = 3.0;

// HUD_TOP is where the golgi badge/card row starts (clear of the town
// skyline image); TOP_MARGIN is where the stack/forest are allowed to
// start, so they never render under the HUD. Scaled by WORLD_ZOOM
// because the real #hud stays full-size while the world's fully-
// zoomed-out view shrinks by 1/WORLD_ZOOM - without this, the effective
// on-screen clearance below the HUD would shrink along with everything
// else, and content would creep up behind it.
var HUD_TOP = glycanforest_dpr * 170 * WORLD_ZOOM;
var TOP_MARGIN = glycanforest_dpr * 300 * WORLD_ZOOM;
var TREE_SCALE = 0.5;

// Classical Golgi stack geometry: cis sits at the bottom of the page,
// trans at the vertical middle - cargo climbs the stack a cisterna at
// a time rather than growing continuously, so its height always
// reflects which factory currently holds it.
var STACK_GAP = glycanforest_dpr * 24 * WORLD_ZOOM;

// Display forest - where finished glycans end up - is a thin strip
// pinned just above the trans face rather than sprawling across most
// of the screen, so the stack below it (the actual factory) gets the
// bulk of the space. Smaller band, same tree count, so it also reads
// denser for free.
var FOREST_HEIGHT = glycanforest_dpr * 200 * WORLD_ZOOM;
var FOREST_GAP = glycanforest_dpr * 24 * WORLD_ZOOM;

// How long a stage-to-stage climb takes - quick relative to a
// factory's multi-second dwell time, so it reads as "stepping up into
// the next cisterna" rather than a slow drift.
var STAGE_TRANSIT_TIME = 900;

// Concurrently-growing (unplanted) trees are capped at this multiple
// of the number of pipeline stages - keeps canvas render cost bounded
// while still allowing more than one glycan in flight per cisterna.
var MAX_GROWING_PER_STAGE = 2;

// A planted tree's signalling relevance decays linearly over this many
// ageTrees() ticks (one per simulation tick), then it's dropped from
// plantedTrees entirely - keeps that list, and the epitope census scan,
// bounded to recently-planted trees rather than growing for the whole
// session.
var MAX_AGE_TICKS = 120;
var ACTIVITY_THRESHOLD = 0.3;

// How close two planted trees (in canvas pixels) have to be to count as
// the same local cluster for supply-transport purposes.
var CLUSTER_RADIUS = 150 * glycanforest_dpr;

// A tree spawns as a bare aglycon - what the glycan is actually attached
// to - not a pre-built starting sugar. Its first real residue is just
// another pipeline delivery now (see SUBSTRATE_COMPATIBILITY in
// factory.js), not a free starting state: Asn initiates N-glycosylation,
// Ser initiates mucin-type O-glycosylation, Thr initiates O-mannosylation,
// Hyl initiates collagen-type O-glycosylation.
var TREE_ROOTS = ['Asn', 'Ser', 'Thr', 'Hyl'];

// Planted trees scatter through the (narrow) forest strip rather than
// all crowding at one edge - depth (0 = far/small, 1 = near/large)
// picks both the vertical position and the scale together, so
// lower-in-the-strip trees read as closer and bigger, like a receding
// perspective.
var MIN_PLANT_SCALE = 0.12;
var MAX_PLANT_SCALE = 0.55;
var PLANT_BAND_GAP = 20;
var LIFETIME_BAR_WIDTH = 34 * glycanforest_dpr;
var LIFETIME_BAR_HEIGHT = 5 * glycanforest_dpr;
var LIFETIME_BAR_GAP = 4 * glycanforest_dpr;

// How much of its expected dwell time (1/exitRate ticks) a resident
// has used up, as a 0 (just arrived) to 1 (overdue to move on)
// fraction - separate from GlycanForest's own planted-tree `age`,
// which only starts once a glycan has left the pipeline for good.
// Tree.stageAge is maintained by Factory.tick()/admit().
var draw_lifetime_bar = (ctx, tree, bounds) => {
  if (!tree.currentFactory) {
    return;
  }
  var max_age = 1 / tree.currentFactory.exitRate;
  var fraction = Math.max(0, 1 - (tree.stageAge || 0) / max_age);
  var x = tree.x - LIFETIME_BAR_WIDTH / 2;
  var raw_y = tree.y - TREE_SCALE * tree.canvas.height - LIFETIME_BAR_GAP - LIFETIME_BAR_HEIGHT;
  // Clamped to its own cisterna for the same reason the sprite is
  // clipped there - a tall glycan shouldn't push its bar up into the
  // compartment above.
  var y = bounds ? Math.max(bounds.top, raw_y) : raw_y;
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(x, y, LIFETIME_BAR_WIDTH, LIFETIME_BAR_HEIGHT);
  ctx.fillStyle = fraction <= 0 ? '#c44' : fraction < 0.4 ? '#d93' : '#4a8';
  ctx.fillRect(x, y, LIFETIME_BAR_WIDTH * fraction, LIFETIME_BAR_HEIGHT);
};

// Colour for the marker baked onto a planted tree's permanent sprite,
// keyed by the classification oligomerry.js already computed (see
// `tree.classification`, set before `notifyPipelineDone()` runs - a plain
// duck-typed property, the same way `tree.stage`/`tree.jitterX` are passed
// in from outside this module).
var CLASSIFICATION_COLORS = {
  onTarget: 'rgba(70,190,90,0.9)',
  offTarget: 'rgba(150,150,150,0.55)',
  branched: 'rgba(224,160,50,0.9)',
  degenerate: 'rgba(205,60,60,0.9)'
};
var plant_tree = (tree, forest) => {
  tree.planting = true;
  forest.trees.splice(forest.trees.indexOf(tree), 1);
  if (tree.stageTween) {
    tree.stageTween.stop();
  }
  tree.scale = TREE_SCALE;
  tree.y = tree.y - TREE_SCALE * tree.canvas.height;
  tree.x = tree.x - TREE_SCALE * 0.5 * tree.canvas.width;
  var depth = Math.random();
  var target_scale = (MIN_PLANT_SCALE + depth * (MAX_PLANT_SCALE - MIN_PLANT_SCALE)) * glycanforest_dpr;
  // Planted sprites are drawn top-left anchored (see the drawImage call
  // below), so they extend *downward* from y by their full scaled
  // height - without reserving that height here, a well-grown glycan's
  // sprite spills past forestBottom and over the top cisternae.
  var sprite_height = tree.canvas.height * target_scale;
  var band_top = forest.forestTop + PLANT_BAND_GAP * glycanforest_dpr;
  var band_bottom = Math.max(band_top, forest.forestBottom - PLANT_BAND_GAP * glycanforest_dpr - sprite_height);
  var target_y = band_top + depth * (band_bottom - band_top);
  var target_x = forest.margin + Math.random() * (forest.canvas.width - 2 * forest.margin);
  forest.planting_trees.push(tree);
  tree.tween = new Tween_min.Tween(tree).to({
    y: target_y,
    x: target_x,
    scale: target_scale
  }, 1000).on('complete', () => {
    forest.planting_trees.splice(forest.planting_trees.indexOf(tree), 1);
    var ctx = forest.planted_canvas.getContext('2d');
    ctx.drawImage(tree.canvas, tree.x, tree.y, tree.canvas.width * tree.scale, tree.canvas.height * tree.scale);
    // Baked into this same one-time draw, since planted_canvas is never
    // cleared/redrawn afterwards - there's no per-frame pass to add this
    // later.
    var marker_color = CLASSIFICATION_COLORS[tree.classification];
    if (marker_color) {
      ctx.beginPath();
      ctx.arc(tree.x + 0.5 * tree.canvas.width * tree.scale, tree.y + tree.canvas.height * tree.scale, 5 * glycanforest_dpr, 0, Math.PI * 2);
      ctx.fillStyle = marker_color;
      ctx.fill();
    }
    tree.age = 0;
    forest.plantedTrees.push(tree);
  }).start();
};
class GlycanForest {
  constructor(canvas) {
    var stageCount = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
    this.canvas = canvas;
    this.stageCount = stageCount;
    // Pipeline throughput cap, not band geometry - deliberately a separate,
    // overridable property (same pattern as `margin` below) rather than
    // derived from `stageCount` every time it's read, since `stageCount`
    // can mean "visual cisterna bands" (fewer than the real pipeline stage
    // count, if stages are grouped) while this needs to track actual
    // pipeline concurrency.
    this.maxGrowing = stageCount * MAX_GROWING_PER_STAGE;
    this.margin = 0;
    this.planting_trees = [];
    this.planting_canvas = document.createElement('canvas');
    this.planting_canvas.width = canvas.width;
    this.planting_canvas.height = canvas.height;
    this.canvas.parentNode.appendChild(this.planting_canvas);
    this.planted_canvas = document.createElement('canvas');
    this.planted_canvas.width = canvas.width;
    this.planted_canvas.height = canvas.height;
    this.canvas.parentNode.appendChild(this.planted_canvas);
    this.trees = [];
    this.plantedTrees = [];
  }

  // cis-face cisterna sits here, right at the foot of the page.
  get stackBottom() {
    return this.canvas.height - STACK_GAP;
  }

  // trans-face cisterna sits here - literally the vertical middle of
  // the page, per the classical stack diagram.
  get stackTop() {
    return this.canvas.height * 0.5;
  }
  get bandHeight() {
    return (this.stackBottom - this.stackTop) / this.stageCount;
  }

  // Cargo is drawn bottom-anchored (sprite grows upward from this y as
  // residues are added), so it belongs at the cisterna's floor, not
  // its centre - anchoring at the centre only leaves half a band's
  // worth of headroom before a grown glycan pokes into the band above.
  bandFloorY(stage) {
    return this.stackBottom - this.bandHeight * stage;
  }

  // [top,bottom) of the cisterna for `stage` - used to hard-clip cargo
  // rendering so a glycan that outgrows its band's headroom is cropped
  // rather than bleeding into a neighbouring compartment.
  bandBounds(stage) {
    return {
      top: this.stackBottom - this.bandHeight * (stage + 1),
      bottom: this.bandFloorY(stage)
    };
  }

  // Several pipeline stages can share one (taller) cisterna - each
  // still gets its own worker sub-row within that shared band, evenly
  // splitting its height, so two factories' packs don't land on top of
  // each other.
  subRowCenterY(stage, indexInGroup, groupSize) {
    var bounds = this.bandBounds(stage);
    var row_h = (bounds.bottom - bounds.top) / groupSize;
    return bounds.top + row_h * (indexInGroup + 0.5);
  }
  get forestBottom() {
    return this.stackTop - FOREST_GAP;
  }
  get forestTop() {
    return Math.max(TOP_MARGIN, this.forestBottom - FOREST_HEIGHT);
  }
  resize() {
    this.activeTrees.forEach(tree => {
      if (tree.stage !== undefined) {
        tree.x = this.canvas.width * 0.5 + (tree.jitterX || 0);
        tree.y = this.bandFloorY(tree.stage);
        tree.dirty = true;
      }
    });
  }
  get activeTrees() {
    return this.trees;
  }

  // Moves `tree` into the cisterna for pipeline stage `stage`. First
  // placement (no prior stage) snaps straight there; later moves glide,
  // which is what reads on screen as the glycan passing up through
  // each compartment in turn.
  setTreeStage(tree, stage) {
    tree.stage = stage;
    var target = {
      x: this.canvas.width * 0.5 + (tree.jitterX || 0),
      y: this.bandFloorY(stage)
    };
    if (tree.stageTween) {
      tree.stageTween.stop();
    }
    if (tree.y === undefined) {
      tree.x = target.x;
      tree.y = target.y;
      tree.dirty = true;
      return;
    }
    tree.stageTween = new Tween_min.Tween(tree).to(target, STAGE_TRANSIT_TIME).on('update', () => {
      tree.dirty = true;
    }).start();
  }
  addTree() {
    if (this.trees.length >= this.maxGrowing) {
      return;
    }
    var new_tree = new glycantree(TREE_ROOTS[Math.floor(Math.random() * TREE_ROOTS.length)]);
    new_tree.jitterX = (Math.random() - 0.5) * 0.3 * this.canvas.width;
    this.trees.push(new_tree);
    new_tree.pipelineDone = false;
    new_tree.notifyPipelineDone = () => {
      new_tree.pipelineDone = true;
      if (!new_tree.planting) {
        new_tree.plant();
      }
    };
    new_tree.plant = plant_tree.bind(null, new_tree, this);
    if (this.onTreeCreated) {
      this.onTreeCreated(new_tree);
    }
  }
  startGrowing() {
    this.growing = setInterval(() => {
      this.addTree();
    }, GROWTH_RATE);
  }

  // One call per simulation tick. O(plantedTrees) - bounded, since trees
  // past MAX_AGE_TICKS are dropped here rather than kept around forever.
  ageTrees() {
    for (var tree of this.plantedTrees) {
      tree.age++;
    }
    this.plantedTrees = this.plantedTrees.filter(tree => this.activityOf(tree) > 0);
  }
  activityOf(tree) {
    return Math.max(0, 1 - tree.age / MAX_AGE_TICKS);
  }

  // Densest local cluster of still-active planted trees displaying the
  // given epitope - the tree with the most same-epitope neighbours
  // within CLUSTER_RADIUS, and its neighbourhood's centroid/count. O(n^2)
  // in qualifying tree count, which stays small (ageTrees() prunes it),
  // so trivial - a handful of trees at most, not the whole session's worth.
  findDenseCluster(identifier) {
    var qualifying = this.plantedTrees.filter(tree => this.activityOf(tree) > ACTIVITY_THRESHOLD && [...tree.sugar.composition()].some(r => r.identifier === identifier));
    var best = null;
    var _loop = function _loop(tree) {
      var neighbors = qualifying.filter(other => {
        var dx = other.x - tree.x;
        var dy = other.y - tree.y;
        return dx * dx + dy * dy <= CLUSTER_RADIUS * CLUSTER_RADIUS;
      });
      if (!best || neighbors.length > best.density) {
        best = {
          x: neighbors.reduce((sum, t) => sum + t.x, 0) / neighbors.length,
          y: neighbors.reduce((sum, t) => sum + t.y, 0) / neighbors.length,
          density: neighbors.length
        };
      }
    };
    for (var tree of qualifying) {
      _loop(tree);
    }
    return best;
  }
  render() {
    var pctx = this.planting_canvas.getContext('2d');
    pctx.clearRect(0, 0, this.planting_canvas.width, this.planting_canvas.height);
    // A glycan can be large when it graduates out of the stack, and
    // converting it from bottom-anchored to top-left-anchored at that
    // moment can leave it starting well above (or spanning well below)
    // the forest strip - clip to the forest band itself so the
    // one-second flight into it never sprawls into the HUD above or
    // the trans cisterna below.
    pctx.save();
    pctx.beginPath();
    pctx.rect(0, this.forestTop, this.planting_canvas.width, this.forestBottom - this.forestTop);
    pctx.clip();
    for (var tree of this.planting_trees) {
      pctx.drawImage(tree.canvas, tree.x, tree.y, tree.canvas.width * tree.scale, tree.canvas.height * tree.scale);
    }
    pctx.restore();

    // Full clearRect below means every active tree has to be redrawn
    // whenever ANY of them is dirty, not just the dirty ones - most
    // trees now sit still between stage transitions, so redrawing only
    // the dirty subset was erasing the stationary rest and never
    // putting them back.
    if (!this.activeTrees.some(tree => tree.dirty)) {
      return;
    }
    var ctx = this.canvas.getContext('2d');
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    for (var _tree of this.activeTrees) {
      var tree_size = {
        width: _tree.canvas.width,
        height: _tree.canvas.height
      };
      // Clip to the tree's own cisterna - a glycan can keep gaining
      // residues (and canvas height) while it sits in one band, so
      // without this a big enough one bleeds into the band above.
      var bounds = _tree.stage !== undefined ? this.bandBounds(_tree.stage) : null;
      ctx.save();
      if (bounds) {
        ctx.beginPath();
        ctx.rect(0, bounds.top, this.canvas.width, bounds.bottom - bounds.top);
        ctx.clip();
      }
      ctx.drawImage(_tree.canvas, 0, 0, tree_size.width, tree_size.height, _tree.x - TREE_SCALE * 0.5 * tree_size.width, _tree.y - TREE_SCALE * tree_size.height, TREE_SCALE * tree_size.width, TREE_SCALE * tree_size.height);
      ctx.restore();
      draw_lifetime_bar(ctx, _tree, bounds);
      _tree.dirty = false;
    }
  }
}
/* harmony default export */ const glycanforest = (GlycanForest);

;// ./js/elfpack.js
function elfpack_asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function elfpack_asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { elfpack_asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { elfpack_asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
;


var ELF_PACK_HEIGHT = OUTPUT_SIZE;
var ELF_PACK_WIDTH = OUTPUT_SIZE;
var chunk = (arr, size) => Array.from({
  length: Math.ceil(arr.length / size)
}, (v, i) => arr.slice(i * size, i * size + size));
var cargo_map = new Map();
var get_cargo_icon = /*#__PURE__*/function () {
  var _ref = elfpack_asyncToGenerator(function* (cargo) {
    if (cargo_map.has(cargo)) {
      return cargo_map.get(cargo);
    }
    var res = yield renderSugar(cargo);
    cargo_map.set(cargo, res);
    return res;
  });
  return function get_cargo_icon(_x) {
    return _ref.apply(this, arguments);
  };
}();
get_cargo_icon('Man');
get_cargo_icon('Glc');
get_cargo_icon('Gal');
get_cargo_icon('GalNAc');
get_cargo_icon('Fuc');
get_cargo_icon('GlcNAc');
get_cargo_icon('NeuAc');
var epitope_map = new Map();

// Epitope icons, unlike a single cargo icon, can be on screen in more
// than one HUD slot at once (the header's full target list, plus each
// active round's own progress row) - a DOM canvas can only live in one
// place, so this hands back a fresh blit of the one rendered drawing
// rather than the cached canvas itself, keeping the (relatively
// expensive) layout/paint work a one-off per distinct epitope.
var get_epitope_icon = /*#__PURE__*/function () {
  var _ref2 = elfpack_asyncToGenerator(function* (residues) {
    var key = residues.join('>');
    if (!epitope_map.has(key)) {
      epitope_map.set(key, renderEpitope(residues));
    }
    var source = yield epitope_map.get(key);
    var copy = document.createElement('canvas');
    copy.width = source.width;
    copy.height = source.height;
    copy.getContext('2d').drawImage(source, 0, 0);
    return copy;
  });
  return function get_epitope_icon(_x2) {
    return _ref2.apply(this, arguments);
  };
}();

// Workers idle at the two ends of their cisterna, not clustered in the
// middle where the cargo actually sits - half the pack stacked at the
// left edge, half at the right, both at the cisterna's height.
var update_pack_position = pack => {
  var half = Math.ceil(pack.elves.length / 2);
  var left = pack.elves.slice(0, half);
  var right = pack.elves.slice(half);
  var place = (group, x) => {
    group.forEach((elf, i) => {
      elf.home = {
        x,
        y: pack.y + (i - (group.length - 1) / 2) * ELF_PACK_HEIGHT
      };
      if (!elf.busy) {
        elf.x = elf.home.x;
        elf.y = elf.home.y;
      }
    });
  };
  place(left, pack.leftX);
  place(right, pack.rightX);
};

// No safety net: the cargo is a live reference to wherever the tree
// currently is, and the factory keeps rolling its exit chance while
// the elf is in flight. If the glycan has already moved to another
// cisterna by the time the elf lands, the delivery is wasted - the
// donor was already spent and the elf comes home empty-handed.
var make_delivery = /*#__PURE__*/function () {
  var _ref3 = elfpack_asyncToGenerator(function* (elf, cargo, target, factory) {
    // Exposed so DeliveryElf.render() can show, live, whether this
    // delivery is still on track (target.t.currentFactory === factory)
    // or already doomed - the label colour is just that check read back.
    elf.deliveryTarget = target;
    elf.deliveryFactory = factory;
    elf.ping = () => {
      if (target.t.currentFactory === factory) {
        target.t.addChild(target.r, 3, cargo);
      }
      target.r.active = false;
      target.t.active = false;
      delete elf.ping;
      elf.deliveryTarget = null;
      elf.deliveryFactory = null;
    };
    elf.cargo = yield get_cargo_icon(cargo);
    target.r.active = true;
    target.t.active = true;
    elf.deliverCargoAndReturn(target.t.x, target.t.y - 0.5 * target.t.canvas.height);
  });
  return function make_delivery(_x3, _x4, _x5, _x6) {
    return _ref3.apply(this, arguments);
  };
}();
class ElfPack {
  constructor(canvas) {
    var population = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : 1;
    var cargo_type = arguments.length > 2 && arguments[2] !== undefined ? arguments[2] : 'Man';
    this.canvas = canvas;
    this.elves = Array(population).fill(null);
    this.elves = this.elves.map(() => new deliveryelf(canvas));
    // Only the first elf on each side carries a name tag - with several
    // elves stacked tight within one (narrow) cisterna band, every elf
    // relabelling the same cargo type on top of each other just blurs
    // into illegible repeated text.
    this.elves.forEach((elf, i) => {
      elf.name = i === 0 || i === Math.ceil(population / 2) ? cargo_type : null;
    });
    this.left_x = 0;
    this.right_x = 0;
    this.pack_y = 0;
    this._interval = 1000;
    this.cargo_type = cargo_type;
  }
  get population() {
    return this.elves.length;
  }
  set population(size) {
    while (size > this.elves.length) {
      this.elves.push(new deliveryelf(this.canvas));
    }
    if (size < this.elves.length) {
      this.elves.length = size;
    }
    update_pack_position(this);
  }
  get leftX() {
    return this.left_x;
  }
  set leftX(x) {
    this.left_x = x;
    update_pack_position(this);
  }
  get rightX() {
    return this.right_x;
  }
  set rightX(x) {
    this.right_x = x;
    update_pack_position(this);
  }
  get y() {
    return this.pack_y;
  }
  set y(y) {
    this.pack_y = y;
    update_pack_position(this);
  }
  set interval(interval) {
    window.clearInterval(this.deliveryService);
    this._interval = interval;
    if (this.deliveryService && this.factory) {
      this.deliverToFactory(this.factory, this.donorPool, this.costLedger);
    }
  }
  get interval() {
    return this._interval;
  }
  deliverToFactory(factory, donorPool, costLedger) {
    this.factory = factory;
    this.donorPool = donorPool;
    this.costLedger = costLedger;
    window.clearInterval(this.deliveryService);
    this.deliveryService = setInterval(() => {
      if (costLedger.overBudget) {
        return;
      }
      var free_elf = this.elves.filter(elf => !elf.busy).shift();
      if (!free_elf) {
        return;
      }
      var target = factory.targetFor();
      if (!target) {
        return;
      }
      if (Math.random() >= 0.5) {
        return;
      }
      if (!donorPool.withdraw(this.cargo_type)) {
        return;
      }
      costLedger.chargeDelivery();
      make_delivery(free_elf, this.cargo_type, target, factory);
    }, this.interval);
  }
}
/* harmony default export */ const elfpack = (ElfPack);

;// ./js/factory.js
var HARD_RESIDUE_CAP = 30;

// Odds an enzyme actually acts when the only (or best-weighted) eligible
// substrate is a fork point - a residue that already has one child, so
// accepting it creates or extends a branch rather than extending the
// tree's true growing tip. Low on purpose: branching should stay a real,
// occasional risk, not the default outcome, but not impossible either.
var FORK_ACCEPT_PROBABILITY = 0.2;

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
var SUBSTRATE_COMPATIBILITY = {
  Gal: ['GlcNAc', 'GalNAc', 'Fuc', 'Hyl'],
  GalNAc: ['GlcNAc', 'Ser'],
  GlcNAc: ['Man', 'Asn'],
  Man: ['GlcNAc', 'Man', 'Thr'],
  Fuc: ['GlcNAc'],
  NeuAc: ['Gal']
};
var accepts = (donor, identifier) => (SUBSTRATE_COMPATIBILITY[donor] || []).indexOf(identifier) >= 0;
var filter_substrate = (donor, substrate) => accepts(donor, substrate.r.identifier);
var filter_depth = substrate => {
  for (var kid of substrate.r.children) {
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
var weighted_pick = (candidates, weight) => {
  var weights = candidates.map(weight);
  var total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0) {
    return candidates[Math.floor(Math.random() * candidates.length)];
  }
  var roll = Math.random() * total;
  for (var i = 0; i < candidates.length; i++) {
    roll -= weights[i];
    if (roll < 0) {
      return candidates[i];
    }
  }
  return candidates[candidates.length - 1];
};

// A Golgi compartment. Holds up to `capacity` glycans at a time; every
// tick each resident has `exitRate` odds of moving on to the next stage
// (or finishing, for the last one) - a constant per-tick exit chance is
// just a geometric dwell-time distribution, cheap to simulate without
// sampling anything upfront. While resident, this factory's assigned
// elf pack may attach its cargo residue, gated by the shared donor
// budget and cost ledger.
class Factory {
  constructor(cargoType) {
    var _ref = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
      _ref$capacity = _ref.capacity,
      capacity = _ref$capacity === void 0 ? 3 : _ref$capacity,
      _ref$exitRate = _ref.exitRate,
      exitRate = _ref$exitRate === void 0 ? 0.12 : _ref$exitRate;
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
    var idx = this.residents.indexOf(tree);
    if (idx >= 0) {
      this.residents.splice(idx, 1);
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
    for (var tree of [...this.residents]) {
      // Drives the on-screen lifetime bar - how long this tree has
      // spent as a resident here, against this factory's expected
      // (1/exitRate) dwell time. Separate from GlycanForest's
      // planted-tree `age`, which tracks supply-transport relevance
      // after a glycan has left the pipeline entirely.
      tree.stageAge = (tree.stageAge || 0) + 1;
      tree.dirty = true;
      var over_cap = [...tree.sugar.composition()].length >= HARD_RESIDUE_CAP;
      if (over_cap || Math.random() < this.exitRate) {
        this.release(tree);
      }
    }
  }
  targetFor() {
    var candidates = this.residents.map(t => [...t.sugar.composition()].map(r => {
      return {
        t,
        r
      };
    })).flat();
    var potential = [filter_substrate.bind(null, this.cargoType), filter_depth, res => res.r.children.length < 2, res => !res.t.active && !res.r.active].reduce((arr, func) => arr.filter(func), candidates);
    // Weighted toward depth, not uniform - a shallow fork point (e.g. the
    // root) is still eligible here, but should rarely win over extending
    // the tree's actual growing tip. Quadratic so the bias is strong when
    // the depth gap is big (a stale root loses to a mature tip almost
    // always), weak when it's small (a fork near the current tip stays a
    // live risk).
    var chosen = weighted_pick(potential, c => c.r.depth * c.r.depth);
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
/* harmony default export */ const factory = (Factory);

;// ./js/donorpool.js
var DEFAULT_BUDGET_PER_TYPE = 5;

// One shared pool of nucleotide-sugar donors per monosaccharide type,
// refilled every simulation tick. A factory has to withdraw a unit here
// before it's allowed to actually attach a residue - this is the hard,
// system-wide cap on throughput that staffing levels can't buy past.
class DonorPool {
  constructor(types) {
    var budgetPerType = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : DEFAULT_BUDGET_PER_TYPE;
    this.budgetPerType = budgetPerType;
    this.remaining = {};
    types.forEach(type => {
      this.remaining[type] = budgetPerType;
    });
  }
  resetTick() {
    Object.keys(this.remaining).forEach(type => {
      this.remaining[type] = this.budgetPerType;
    });
  }
  withdraw(type) {
    if ((this.remaining[type] || 0) <= 0) {
      return false;
    }
    this.remaining[type]--;
    return true;
  }
  // Adds to one type's remaining budget for the current tick only -
  // resetTick() wipes it back to baseline next tick, so a supply
  // transport has to keep earning this rather than ratcheting it up
  // permanently.
  boost(type, amount) {
    this.remaining[type] = (this.remaining[type] || 0) + amount;
  }
}
/* harmony default export */ const donorpool = (DonorPool);
;// ./js/costledger.js
var DEFAULT_ALLOWANCE = 30;
var UPKEEP_COST_PER_ELF = 1;
var DELIVERY_COST = 4;

// Tracks the metabolic cost of running the Golgi this tick: every
// assigned elf costs upkeep just for being staffed, every completed
// delivery costs more on top. Once spend crosses the allowance,
// factories stop accepting new deliveries until the next tick resets it.
class CostLedger {
  constructor() {
    var allowance = arguments.length > 0 && arguments[0] !== undefined ? arguments[0] : DEFAULT_ALLOWANCE;
    this.allowance = allowance;
    this.spent = 0;
  }
  resetTick() {
    this.spent = 0;
  }
  get overBudget() {
    return this.spent >= this.allowance;
  }
  chargeUpkeep(elfCount) {
    this.spent += elfCount * UPKEEP_COST_PER_ELF;
  }
  chargeDelivery() {
    this.spent += DELIVERY_COST;
  }
}
/* harmony default export */ const costledger = (CostLedger);
;// ./js/supplytransport.js
// Two independent ways for one of these to deliver a nutrient boost to
// its paired donor type this tick:
//  - a flat per-tick random roll - the "basically fires randomly" floor,
//    independent of anything else happening in the forest.
//  - a charge circle that fills while a dense local cluster of this
//    transport's epitope persists (fill speed scales with density - a
//    denser cluster pays off faster), firing and resetting once full.
//    If the cluster breaks up before completing, the charge decays back
//    down gradually rather than snapping to zero.
// Both re-evaluated fresh every tick off live forest state - nothing
// here accumulates permanently, matching how DonorPool.boost() itself
// only ever applies for the current tick.
var AMBIENT_FIRE_CHANCE = 0.02;
var MIN_CLUSTER_DENSITY = 2;
var FILL_RATE_PER_DENSITY = 0.05;
var DECAY_RATE = 0.04;
class SupplyTransport {
  constructor(epitope) {
    var _ref = arguments.length > 1 && arguments[1] !== undefined ? arguments[1] : {},
      _ref$donor = _ref.donor,
      donor = _ref$donor === void 0 ? epitope : _ref$donor,
      _ref$bonus = _ref.bonus,
      bonus = _ref$bonus === void 0 ? 2 : _ref$bonus;
    this.epitope = epitope;
    this.donor = donor;
    this.bonus = bonus;
    this.chargeProgress = 0;
    this.clusterCenter = null;
    this.justFired = null;
  }
  tick(cluster, donorPool) {
    this.justFired = null;
    if (Math.random() < AMBIENT_FIRE_CHANCE) {
      donorPool.boost(this.donor, this.bonus);
      this.justFired = 'ambient';
    }
    if (cluster && cluster.density >= MIN_CLUSTER_DENSITY) {
      this.clusterCenter = cluster;
      this.chargeProgress += FILL_RATE_PER_DENSITY * cluster.density;
      if (this.chargeProgress >= 1) {
        this.chargeProgress = 0;
        donorPool.boost(this.donor, this.bonus);
        this.justFired = this.justFired || 'charge';
      }
    } else {
      this.chargeProgress = Math.max(0, this.chargeProgress - DECAY_RATE);
      if (this.chargeProgress <= 0) {
        this.clusterCenter = null;
      }
    }
  }
}
/* harmony default export */ const supplytransport = (SupplyTransport);
;// ./js/oligomerry.js
function oligomerry_asyncGeneratorStep(n, t, e, r, o, a, c) { try { var i = n[a](c), u = i.value; } catch (n) { return void e(n); } i.done ? t(u) : Promise.resolve(u).then(r, o); }
function oligomerry_asyncToGenerator(n) { return function () { var t = this, e = arguments; return new Promise(function (r, o) { var a = n.apply(t, e); function _next(n) { oligomerry_asyncGeneratorStep(a, r, o, _next, _throw, "next", n); } function _throw(n) { oligomerry_asyncGeneratorStep(a, r, o, _next, _throw, "throw", n); } _next(void 0); }); }; }
function oligomerry_slicedToArray(r, e) { return oligomerry_arrayWithHoles(r) || oligomerry_iterableToArrayLimit(r, e) || oligomerry_unsupportedIterableToArray(r, e) || oligomerry_nonIterableRest(); }
function oligomerry_nonIterableRest() { throw new TypeError("Invalid attempt to destructure non-iterable instance.\nIn order to be iterable, non-array objects must have a [Symbol.iterator]() method."); }
function oligomerry_unsupportedIterableToArray(r, a) { if (r) { if ("string" == typeof r) return oligomerry_arrayLikeToArray(r, a); var t = {}.toString.call(r).slice(8, -1); return "Object" === t && r.constructor && (t = r.constructor.name), "Map" === t || "Set" === t ? Array.from(r) : "Arguments" === t || /^(?:Ui|I)nt(?:8|16|32)(?:Clamped)?Array$/.test(t) ? oligomerry_arrayLikeToArray(r, a) : void 0; } }
function oligomerry_arrayLikeToArray(r, a) { (null == a || a > r.length) && (a = r.length); for (var e = 0, n = Array(a); e < a; e++) n[e] = r[e]; return n; }
function oligomerry_iterableToArrayLimit(r, l) { var t = null == r ? null : "undefined" != typeof Symbol && r[Symbol.iterator] || r["@@iterator"]; if (null != t) { var e, n, i, u, a = [], f = !0, o = !1; try { if (i = (t = t.call(r)).next, 0 === l) { if (Object(t) !== t) return; f = !1; } else for (; !(f = (e = i.call(t)).done) && (a.push(e.value), a.length !== l); f = !0); } catch (r) { o = !0, n = r; } finally { try { if (!f && null != t.return && (u = t.return(), Object(u) !== u)) return; } finally { if (o) throw n; } } return a; } }
function oligomerry_arrayWithHoles(r) { if (Array.isArray(r)) return r; }
;







var TICK_INTERVAL = 1000;
var TOTAL_ELF_POOL = 15;
var MAX_PACK_POPULATION = 4;
var NUTRIENT_BONUS = 2;

// The Golgi stack: a tree moves through these in order, matching real
// N-glycan maturation - GnT-I/II add GlcNAc onto the mannose core, FUT8
// core-fucosylates it (or GalNAc caps it instead, forming LacdiNAc), then
// GalT/ST finish the antenna with Gal then NeuAc. Each stage is a
// compartment (Factory) with its own residency odds and headcount -
// NeuAc capping a glycan is the most "trans"/terminal step biologically,
// so it sits last, after Gal has had a chance to create its substrate.
var PIPELINE_DEFS = [{
  cargo: 'Man',
  population: 3,
  capacity: 3,
  exitRate: 0.18
}, {
  cargo: 'GlcNAc',
  population: 2,
  capacity: 3,
  exitRate: 0.16
}, {
  cargo: 'Fuc',
  population: 2,
  capacity: 3,
  exitRate: 0.14
}, {
  cargo: 'GalNAc',
  population: 3,
  capacity: 2,
  exitRate: 0.14
}, {
  cargo: 'Gal',
  population: 2,
  capacity: 2,
  exitRate: 0.12
}, {
  cargo: 'NeuAc',
  population: 3,
  capacity: 2,
  exitRate: 0.10
}];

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
var TARGET_EPITOPES = [['Gal', 'NeuAc'],
// sialylated LacNAc cap
['GlcNAc', 'GalNAc'],
// LacdiNAc cap
['GlcNAc', 'Fuc'] // core fucosylation
];

// cis -> trans accent colour per stage, matching the golgi-stack gradient
// in index.html, so each card visually belongs to its stretch of the stack.
var STAGE_COLORS = ['#3fa9c9', '#55b299', '#6cba6c', '#8ebf55', '#b8b24a', '#e3a33c'];

// Adjacent pairs of pipeline stages share one (double-height) cisterna -
// Man+GlcNAc, Fuc+GalNAc, Gal+NeuAc - rather than each stage getting its
// own thin band. Each stage still keeps its own Factory/donor
// pool/elf pack; only the visual compartment is shared.
var CISTERNA_GROUP_SIZE = 2;
var group_of = stage => Math.floor(stage / CISTERNA_GROUP_SIZE);
var CISTERNA_COUNT = Math.ceil(PIPELINE_DEFS.length / CISTERNA_GROUP_SIZE);
var CISTERNA_COLORS = PIPELINE_DEFS.map((_, i) => i).filter(i => i % CISTERNA_GROUP_SIZE === 0).map(i => STAGE_COLORS[i]);
var hex_to_rgba = (hex, alpha) => {
  var r = parseInt(hex.slice(1, 3), 16);
  var g = parseInt(hex.slice(3, 5), 16);
  var b = parseInt(hex.slice(5, 7), 16);
  return "rgba(".concat(r, ",").concat(g, ",").concat(b, ",").concat(alpha, ")");
};
var oligomerry_dpr = window.devicePixelRatio || 1;
var CHARGE_ARC_RADIUS = 40 * oligomerry_dpr;

// #forest is rendered WORLD_ZOOM times larger than the viewport -
// offsetWidth/offsetHeight read this transform-invariant layout size
// (the enlarged, pre-scale box), not the shrunk-down visual box
// getBoundingClientRect() would return. The player's own camera (see
// below) replaces what used to be a one-time static scale-to-fit.
var size_canvases = () => {
  var forest_el = document.querySelector('#forest');
  var dpr = window.devicePixelRatio || 1;
  var w = forest_el.offsetWidth * dpr;
  var h = forest_el.offsetHeight * dpr;
  for (var canvas of document.querySelectorAll('#forest canvas')) {
    canvas.width = w;
    canvas.height = h;
  }
  return {
    w,
    h
  };
};
var forest_el = document.querySelector('#forest');
forest_el.style.width = "".concat(WORLD_ZOOM * 100, "vw");
forest_el.style.height = "".concat(WORLD_ZOOM * 100, "vh");

// Interactive camera over the enlarged world: MIN_SCALE is "fully
// zoomed out" (the whole canvas exactly fills the viewport, same as
// Phase 5's old fixed transform); MAX_SCALE is native raster resolution
// - zooming in further would just blur already-rasterised canvas
// content, not reveal more detail.
var MIN_SCALE = 1 / WORLD_ZOOM;
var MAX_SCALE = 1;
var ZOOM_SENSITIVITY = 0.0015;
var camera = {
  scale: MIN_SCALE,
  x: 0,
  y: 0
};
var clamp_camera = () => {
  camera.scale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, camera.scale));
  var w = forest_el.offsetWidth * camera.scale;
  var h = forest_el.offsetHeight * camera.scale;
  camera.x = Math.min(0, Math.max(window.innerWidth - w, camera.x));
  camera.y = Math.min(0, Math.max(window.innerHeight - h, camera.y));
};
var apply_camera = () => {
  forest_el.style.transform = "translate(".concat(camera.x, "px,").concat(camera.y, "px) scale(").concat(camera.scale, ")");
};

// Zoom around a fixed screen point (cursor position, or pinch midpoint)
// - keeps whatever world point is currently under that point in place,
// rather than zooming toward the world's top-left corner.
var zoom_at = (clientX, clientY, factor) => {
  var wx = (clientX - camera.x) / camera.scale;
  var wy = (clientY - camera.y) / camera.scale;
  camera.scale *= factor;
  camera.x = clientX - wx * camera.scale;
  camera.y = clientY - wy * camera.scale;
  clamp_camera();
  apply_camera();
};
clamp_camera();
apply_camera();

// Button equivalents of wheel/pinch zoom, centred on the viewport
// rather than any particular pointer position.
var ZOOM_BUTTON_FACTOR = 1.3;
document.querySelectorAll('#zoom-controls button').forEach(button => {
  button.addEventListener('click', () => {
    var cx = window.innerWidth / 2;
    var cy = window.innerHeight / 2;
    if (button.dataset.zoom === 'in') {
      zoom_at(cx, cy, ZOOM_BUTTON_FACTOR);
    } else if (button.dataset.zoom === 'out') {
      zoom_at(cx, cy, 1 / ZOOM_BUTTON_FACTOR);
    } else {
      camera = {
        scale: MIN_SCALE,
        x: 0,
        y: 0
      };
      apply_camera();
    }
  });
});

// Trackpad pinch is delivered as a wheel event with ctrlKey set (true
// across Chrome/Firefox/Safari, regardless of whether a physical Ctrl
// key is actually held) - alt/option+scroll is the explicit desktop
// mouse-wheel equivalent. preventDefault() so the browser's own native
// pinch-zoom/scroll doesn't also fire alongside this one.
forest_el.addEventListener('wheel', e => {
  if (!(e.ctrlKey || e.altKey)) {
    return;
  }
  e.preventDefault();
  zoom_at(e.clientX, e.clientY, Math.exp(-e.deltaY * ZOOM_SENSITIVITY));
}, {
  passive: false
});

// alt/option+drag pans - mousemove/mouseup listen on window rather than
// forest_el so the drag keeps tracking even if the cursor leaves it.
forest_el.addEventListener('mousedown', e => {
  if (!e.altKey) {
    return;
  }
  e.preventDefault();
  var last = {
    x: e.clientX,
    y: e.clientY
  };
  var on_move = e => {
    camera.x += e.clientX - last.x;
    camera.y += e.clientY - last.y;
    last = {
      x: e.clientX,
      y: e.clientY
    };
    clamp_camera();
    apply_camera();
  };
  var on_up = () => {
    window.removeEventListener('mousemove', on_move);
    window.removeEventListener('mouseup', on_up);
  };
  window.addEventListener('mousemove', on_move);
  window.addEventListener('mouseup', on_up);
});

// Touch: one finger pans (no alt key available on touch devices, so
// this is the only way to pan there); two fingers pinch-zoom and pan
// together, tracked as the distance/midpoint delta since the last move.
var touch_point = touches => ({
  x: (touches[0].clientX + touches[1].clientX) / 2,
  y: (touches[0].clientY + touches[1].clientY) / 2
});
var touch_distance = touches => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
var lastTouch = null;
forest_el.addEventListener('touchstart', e => {
  e.preventDefault();
  lastTouch = e.touches.length === 2 ? {
    mid: touch_point(e.touches),
    dist: touch_distance(e.touches)
  } : {
    mid: {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    },
    dist: null
  };
}, {
  passive: false
});
forest_el.addEventListener('touchmove', e => {
  e.preventDefault();
  if (!lastTouch) {
    return;
  }
  if (e.touches.length === 2) {
    var mid = touch_point(e.touches);
    var dist = touch_distance(e.touches);
    if (lastTouch.dist) {
      zoom_at(mid.x, mid.y, dist / lastTouch.dist);
    }
    camera.x += mid.x - lastTouch.mid.x;
    camera.y += mid.y - lastTouch.mid.y;
    clamp_camera();
    apply_camera();
    lastTouch = {
      mid,
      dist
    };
  } else if (e.touches.length === 1) {
    var point = {
      x: e.touches[0].clientX,
      y: e.touches[0].clientY
    };
    camera.x += point.x - lastTouch.mid.x;
    camera.y += point.y - lastTouch.mid.y;
    clamp_camera();
    apply_camera();
    lastTouch = {
      mid: point,
      dist: null
    };
  }
}, {
  passive: false
});
forest_el.addEventListener('touchend', () => {
  lastTouch = null;
});
forest_el.addEventListener('touchcancel', () => {
  lastTouch = null;
});
var canvas_size = size_canvases();
var forest = new glycanforest(document.querySelector('#tree_canvas'), CISTERNA_COUNT);
forest.margin = 1.5 * ELF_PACK_WIDTH;
// CISTERNA_COUNT (3) is the visual grouping, not the real pipeline stage
// count (6) - using it for the growing-tree cap too would throttle the
// whole pipeline to half its intended concurrency purely as a side effect
// of merging bands for layout. Restore the pre-merge ceiling explicitly.
forest.maxGrowing = PIPELINE_DEFS.length * MAX_GROWING_PER_STAGE;
forest.resize();
var donorPool = new donorpool(PIPELINE_DEFS.map(def => def.cargo));
var costLedger = new costledger();

// One supply transport per pipeline stage - each watches its own cargo
// type as an epitope and feeds its own donor type. Epitope and donor
// happen to be the same type for every stage today, but the pairing is
// independent (SupplyTransport takes them separately) so a future stage
// could watch one epitope and pay out a different donor.
var supplyTransports = PIPELINE_DEFS.map(def => new supplytransport(def.cargo, {
  donor: def.cargo,
  bonus: NUTRIENT_BONUS
}));
var factories = PIPELINE_DEFS.map(def => new factory(def.cargo, {
  capacity: def.capacity,
  exitRate: def.exitRate
}));

// `factories`/`packs`/`supplyTransports` keep their fixed, original
// identity forever - a pack is permanently its one enzyme's workforce, it
// never needs to move. `stageOrder` is the mutable, player-reorderable
// arrangement of those same Factory objects - position in this array,
// not index in `factories`, is "where in the cis->trans sequence this
// enzyme currently sits."
var stageOrder = factories.slice();
var position_of = factory => stageOrder.indexOf(factory);

// Tally of how every glycan that's ever finished the pipeline turned out -
// a lifetime record, kept for its own sake even though the HUD itself
// (see roundOutcomes below) only ever looks at the current round's
// batch - a cumulative total dilutes any single decision into
// meaninglessness as a session runs long, which is exactly what rounds
// fix for the player-facing score.
var scorecard = {
  onTarget: 0,
  offTarget: 0,
  branched: 0,
  degenerate: 0
};

// Rounds: judge a fixed batch of ROUND_LENGTH finished trees against a
// threshold, then start a fresh batch - gives a short, responsive score
// (a handful of trees, not a lifetime total) and a real goal/progression
// structure (pass or try again, bar raised each round) in one number.
// Never a hard wall: a failed round just repeats at the same threshold.
var ROUND_LENGTH = 20;
var ROUND_BASE_TARGET = 0.05;
var ROUND_TARGET_STEP = 0.03;
var ROUND_TARGET_CAP = 0.4;
var round_target = round => Math.min(ROUND_BASE_TARGET + (round - 1) * ROUND_TARGET_STEP, ROUND_TARGET_CAP);

// Target i becomes active starting at round (i+1) - round 1 is just
// TARGET_EPITOPES[0], round 2 adds [1] too, round 3+ has all three (the
// list never grows past what's defined). Each active target's own
// threshold ramps on round_target's usual clock, but counted from when
// *that* target was introduced - round_target(round - i) - so a freshly
// -added target starts at the easy base rate while earlier ones keep
// getting harder. That's the "fulfill the previous target(s) plus the
// current one" behaviour: passing a round needs every active target's
// own bar cleared at once.
var active_targets = round => TARGET_EPITOPES.slice(0, Math.min(round, TARGET_EPITOPES.length));
var target_threshold = (targetIndex, round) => round_target(round - targetIndex);
var round = 1;
var roundOutcomes = [];
var roundBanner = document.getElementById('round-banner');
var roundBannerTimeout;
var announce_round = (passed, targetResults) => {
  clearTimeout(roundBannerTimeout);
  var detail = targetResults.map(t => "".concat(t.target.join('>'), " ").concat(Math.round(t.rate * 100), "%/").concat(Math.round(t.threshold * 100), "%")).join(', ');
  roundBanner.textContent = passed ? "Round ".concat(round, " passed! (").concat(detail, ") - onto round ").concat(round + 1) : "Round ".concat(round, ": (").concat(detail, ") - try again");
  roundBanner.classList.remove('pass', 'fail');
  roundBanner.classList.add(passed ? 'pass' : 'fail', 'show');
  roundBannerTimeout = setTimeout(() => roundBanner.classList.remove('show'), 4500);
};
var recordRoundOutcome = result => {
  scorecard[result.classification]++;
  roundOutcomes.push(result);
  if (roundOutcomes.length >= ROUND_LENGTH) {
    var targetResults = active_targets(round).map((target, i) => {
      var matched = roundOutcomes.filter(o => o.targetIndex === i).length;
      var rate = matched / roundOutcomes.length;
      var threshold = target_threshold(i, round);
      return {
        target,
        rate,
        threshold,
        passed: rate >= threshold
      };
    });
    var passed = targetResults.every(t => t.passed);
    announce_round(passed, targetResults);
    if (passed) {
      round++;
    }
    roundOutcomes = [];
    update_hud();
  }
};
var classify = tree => {
  if ([...tree.sugar.composition()].length >= HARD_RESIDUE_CAP) {
    return {
      classification: 'degenerate'
    };
  }
  var paths = tree.sugar.paths().map(p => [...p].reverse().map(r => r.identifier));
  if (paths.length > 1) {
    return {
      classification: 'branched'
    };
  }
  for (var i = 0; i < TARGET_EPITOPES.length; i++) {
    var target = TARGET_EPITOPES[i];
    var suffix = paths[0].slice(-target.length).join('>');
    if (suffix === target.join('>')) {
      return {
        classification: 'onTarget',
        targetIndex: i
      };
    }
  }
  return {
    classification: 'offTarget'
  };
};

// Re-derives the hand-off chain from the current `stageOrder` - called at
// startup and again after every reorder, so "next factory" always means
// "whoever currently sits one position later," not a fixed array slot.
var rewire = () => {
  stageOrder.forEach((factory, i) => {
    var next = stageOrder[i + 1];
    factory.onRelease = next ? tree => {
      next.admit(tree);
      forest.setTreeStage(tree, group_of(i + 1));
    } : tree => {
      var result = classify(tree);
      tree.classification = result.classification;
      recordRoundOutcome(result);
      tree.notifyPipelineDone();
    };
  });
};
rewire();

// A tree's root chemistry decides where it enters the stack, rather
// than every root squatting in Man's capacity regardless of whether Man
// can do anything with it - first stage, in the *current* cis->trans
// order, whose enzyme actually accepts this root, falling back to the
// first position.
var entry_stage_for = identifier => {
  var factory = stageOrder.find(factory => accepts(factory.cargoType, identifier));
  return factory ? position_of(factory) : 0;
};
forest.onTreeCreated = tree => {
  var stage = entry_stage_for(tree.sugar.root.identifier);
  stageOrder[stage].admit(tree);
  forest.setTreeStage(tree, group_of(stage));
};

// Moves the factory at `from` to sit at `to`, shifting everything in
// between - always valid, nothing chemically requires a particular
// order, that's the whole point of the mechanic. Covers both the
// reorder buttons (adjacent moves) and card drag-and-drop (any distance).
var move_position = (from, to) => {
  if (from === to) {
    return;
  }
  var _stageOrder$splice = stageOrder.splice(from, 1),
    _stageOrder$splice2 = oligomerry_slicedToArray(_stageOrder$splice, 1),
    factory = _stageOrder$splice2[0];
  stageOrder.splice(to, 0, factory);
  rewire();
  // Trees already sitting in any shifted factory need their on-screen
  // band updated immediately, not just on their next hand-off -
  // setTreeStage already glides (rather than snaps) for an already-placed
  // tree, so this reuses the existing hand-off animation for free.
  stageOrder.forEach((factory, newPos) => {
    [...factory.residents, ...factory.waiting].forEach(tree => forest.setTreeStage(tree, group_of(newPos)));
  });
  set_positions();
  build_hud();
};
forest.startGrowing();
setInterval(() => {
  requestAnimationFrame(() => {
    forest.render();
  });
}, 100);
setInterval(() => {
  donorPool.resetTick();
  costLedger.resetTick();
  forest.ageTrees();
  for (var transport of supplyTransports) {
    transport.tick(forest.findDenseCluster(transport.epitope), donorPool);
  }
  for (var factory of factories) {
    factory.tick(donorPool, costLedger);
  }
  update_hud();
}, TICK_INTERVAL);
fetch('images/tree.png').then(res => {
  return res.blob();
}).then(blob => {
  var img_data = URL.createObjectURL(blob);
  var image = new Image();
  var res = new Promise(resolve => {
    image.onload = () => {
      resolve(image);
    };
  });
  image.src = img_data;
  return res;
}).then(image => {
  var canv = forest.planted_canvas;
  for (var i = 0; i < 10; i++) {
    canv.getContext('2d').drawImage(image, 1.5 * ELF_PACK_WIDTH + Math.random() * (canv.width - 3 * ELF_PACK_WIDTH), forest.forestTop + Math.random() * (forest.forestBottom - forest.forestTop), ELF_PACK_WIDTH, ELF_PACK_WIDTH);
  }
});
var elf_pool_remaining = () => TOTAL_ELF_POOL - factories.reduce((sum, factory) => sum + factory.pack.population, 0);
var adjust_population = (factory, delta) => {
  var next = factory.pack.population + delta;
  if (next < 1 || next > MAX_PACK_POPULATION) {
    return;
  }
  if (delta > 0 && elf_pool_remaining() <= 0) {
    return;
  }
  factory.pack.population = next;
  update_hud();
};
var hud = document.querySelector('#hud-cards');
var set_bar = (bar_el, fraction) => {
  bar_el.style.width = "".concat(Math.max(0, Math.min(1, fraction)) * 100, "%");
  bar_el.classList.toggle('empty', fraction <= 0);
  bar_el.classList.toggle('low', fraction > 0 && fraction < 0.4);
};
var build_hud = () => {
  hud.innerHTML = '';
  stageOrder.forEach((factory, i) => {
    var card = document.createElement('div');
    card.className = 'factory-card draggable';
    card.draggable = true;
    var dots = Array.from({
      length: factory.capacity
    }, () => '<span class="dot"></span>').join('');
    card.innerHTML = "\n      <div class=\"factory-name\"><span class=\"factory-icon\" data-role=\"icon\"></span>".concat(factory.cargoType, "</div>\n      <div class=\"factory-dots\" data-role=\"dots\">").concat(dots, "</div>\n      <div class=\"factory-waiting\" data-role=\"waiting\"></div>\n      <div class=\"bar\"><div class=\"bar-fill\" data-role=\"donor-fill\"></div></div>\n      <div class=\"factory-elves\">\n        <button type=\"button\" data-action=\"dec\">-</button>\n        <span data-role=\"population\"></span>\n        <button type=\"button\" data-action=\"inc\">+</button>\n      </div>\n      <div class=\"factory-elves\" data-role=\"reorder\">\n        <button type=\"button\" data-action=\"move-earlier\">&#9664;</button>\n        <button type=\"button\" data-action=\"move-later\">&#9654;</button>\n      </div>\n    ");
    card.querySelector('[data-action="dec"]').addEventListener('click', () => adjust_population(factory, -1));
    card.querySelector('[data-action="inc"]').addEventListener('click', () => adjust_population(factory, 1));
    card.querySelector('[data-action="move-earlier"]').addEventListener('click', () => move_position(i, i - 1));
    card.querySelector('[data-action="move-later"]').addEventListener('click', () => move_position(i, i + 1));
    card.addEventListener('dragstart', e => {
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', String(i));
      card.classList.add('dragging');
    });
    card.addEventListener('dragend', () => card.classList.remove('dragging'));
    card.addEventListener('dragover', e => {
      e.preventDefault();
      card.classList.add('drag-over');
    });
    card.addEventListener('dragleave', () => card.classList.remove('drag-over'));
    card.addEventListener('drop', e => {
      e.preventDefault();
      card.classList.remove('drag-over');
      move_position(parseInt(e.dataTransfer.getData('text/plain'), 10), i);
    });
    hud.appendChild(card);
    get_cargo_icon(factory.cargoType).then(icon => {
      card.querySelector('[data-role="icon"]').appendChild(icon);
    });
  });
  var cost_card = document.createElement('div');
  cost_card.className = 'factory-card cost-card';
  cost_card.innerHTML = "\n    <div class=\"factory-name\">Cell upkeep</div>\n    <div class=\"bar\"><div class=\"bar-fill\" data-role=\"cost-fill\"></div></div>\n    <div data-role=\"pool\"></div>\n  ";
  hud.appendChild(cost_card);
  var score_card = document.createElement('div');
  score_card.className = 'factory-card cost-card';
  score_card.innerHTML = "\n    <div class=\"factory-name\" data-role=\"round-title\"></div>\n    <div class=\"bar\"><div class=\"bar-fill\" data-role=\"yield-fill\"></div></div>\n    <div data-role=\"yield-count\"></div>\n    <div data-role=\"yield-targets\"></div>\n    <div class=\"factory-waiting\" data-role=\"yield-breakdown\"></div>\n  ";
  hud.appendChild(score_card);
  update_hud();
};
var update_hud = () => {
  stageOrder.forEach((factory, i) => {
    var card = hud.children[i];
    if (!card) {
      return;
    }
    var dots = card.querySelectorAll('[data-role="dots"] .dot');
    dots.forEach((dot, slot) => dot.classList.toggle('filled', slot < factory.occupancy));
    card.querySelector('[data-role="waiting"]').textContent = factory.waiting.length ? "+".concat(factory.waiting.length, " waiting") : '';
    set_bar(card.querySelector('[data-role="donor-fill"]'), donorPool.remaining[factory.cargoType] / donorPool.budgetPerType);
    card.querySelector('[data-role="population"]').textContent = factory.pack.population;
    card.querySelector('[data-action="dec"]').disabled = factory.pack.population <= 1;
    card.querySelector('[data-action="inc"]').disabled = factory.pack.population >= MAX_PACK_POPULATION || elf_pool_remaining() <= 0;
    card.querySelector('[data-action="move-earlier"]').disabled = i <= 0;
    card.querySelector('[data-action="move-later"]').disabled = i >= stageOrder.length - 1;
  });
  var cost_card = hud.children[factories.length];
  if (!cost_card) {
    return;
  }
  set_bar(cost_card.querySelector('[data-role="cost-fill"]'), 1 - costLedger.spent / costLedger.allowance);
  cost_card.querySelector('[data-role="pool"]').textContent = "".concat(elf_pool_remaining(), " elves free") + (costLedger.overBudget ? ' - over budget!' : '');
  var score_card = hud.children[factories.length + 1];
  if (!score_card) {
    return;
  }
  var total = roundOutcomes.length;
  var onTarget = roundOutcomes.filter(o => o.classification === 'onTarget').length;
  var offTarget = roundOutcomes.filter(o => o.classification === 'offTarget').length;
  var branched = roundOutcomes.filter(o => o.classification === 'branched').length;
  var degenerate = roundOutcomes.filter(o => o.classification === 'degenerate').length;
  score_card.querySelector('[data-role="round-title"]').textContent = "Round ".concat(round);
  set_bar(score_card.querySelector('[data-role="yield-fill"]'), total ? onTarget / total : 0);
  score_card.querySelector('[data-role="yield-count"]').textContent = "".concat(onTarget, "/").concat(total, " on target (of ").concat(ROUND_LENGTH, ")");
  var yield_targets_el = score_card.querySelector('[data-role="yield-targets"]');
  yield_targets_el.innerHTML = active_targets(round).map((target, i) => {
    var matched = roundOutcomes.filter(o => o.targetIndex === i).length;
    var threshold = target_threshold(i, round);
    var ok = total > 0 && matched / total >= threshold;
    return "<div class=\"yield-target ".concat(ok ? 'ok' : 'fail', "\"><span class=\"yield-target-icon\" data-role=\"icon\" data-target=\"").concat(target.join('>'), "\"></span>").concat(matched, "/").concat(total, " (&ge;").concat(Math.round(threshold * 100), "%)</div>");
  }).join('');
  active_targets(round).forEach(target => {
    var icon_el = yield_targets_el.querySelector("[data-target=\"".concat(target.join('>'), "\"]"));
    get_epitope_icon(target).then(icon => icon_el && icon_el.appendChild(icon));
  });
  score_card.querySelector('[data-role="yield-breakdown"]').textContent = "".concat(offTarget, " off \xB7 ").concat(branched, " branched \xB7 ").concat(degenerate, " degenerate");
};

// Each cisterna is a full-width horizontal band shared by a couple of
// factories - every factory still gets its own worker sub-row within
// that shared band, idling at the two ends of the page rather than
// clustered in the middle where the cargo itself travels.
var position_pack = (pack, index, canvas_size) => {
  pack.leftX = forest.margin;
  pack.rightX = canvas_size.w - forest.margin;
  pack.y = forest.subRowCenterY(group_of(index), index % CISTERNA_GROUP_SIZE, CISTERNA_GROUP_SIZE);
};
var packs = PIPELINE_DEFS.map((def, i) => {
  var pack = new elfpack(document.querySelector('#elf_canvas'), def.population, def.cargo);
  pack.interval = 2500 + i * 300;
  factories[i].assignPack(pack);
  pack.deliverToFactory(factories[i], donorPool, costLedger);
  return pack;
});
build_hud();
var target_epitope_el = document.getElementById('target-epitope');
target_epitope_el.innerHTML = '<span class="target-label">targets:</span>' + TARGET_EPITOPES.map(t => "<span class=\"target-icon\" data-target=\"".concat(t.join('>'), "\"></span>")).join('');
TARGET_EPITOPES.forEach(target => {
  var icon_el = target_epitope_el.querySelector("[data-target=\"".concat(target.join('>'), "\"]"));
  get_epitope_icon(target).then(icon => icon_el && icon_el.appendChild(icon));
});

// Tone.js (~100KB) and tinsel-glycan.js's music module are only ever
// fetched here, on first play - never from the page's main bundle.
// tinsel-glycan.js/music expects a UMD-style `window.Tone` global (see
// its own header comment on why), but webpack's module system means a
// plain `import 'tone'` never attaches one - `tone`'s package.json
// only has a CJS/UMD browser build, no ES module, so the import below
// resolves to its `module.exports`, which we attach ourselves before
// the music module's own `import 'tone'` runs and reads it back.
var musicPlaying = false;
document.getElementById('play-music').addEventListener('click', /*#__PURE__*/oligomerry_asyncToGenerator(function* () {
  if (musicPlaying) {
    var _music = yield Promise.all(/*! import() */[__webpack_require__.e("vendors-node_modules_tone_build_Tone_js"), __webpack_require__.e("tinsel-glycan_js_js_music_js")]).then(() => (__webpack_require__(/*! tinsel-glycan.js/music */ 410)));
    _music.stop();
    musicPlaying = false;
    return;
  }
  var Tone = yield __webpack_require__.e(/*! import() */ "vendors-node_modules_tone_build_Tone_js").then(() => (__webpack_require__(/*! tone */ 907)));
  window.Tone = window.Tone || Tone.default || Tone;
  var music = yield Promise.all(/*! import() */[__webpack_require__.e("vendors-node_modules_tone_build_Tone_js"), __webpack_require__.e("tinsel-glycan_js_js_music_js")]).then(() => (__webpack_require__(/*! tinsel-glycan.js/music */ 410)));
  yield music.start();
  musicPlaying = true;
}));
var set_positions = () => {
  var canvas_size = size_canvases();
  forest.resize();
  factories.forEach(factory => position_pack(factory.pack, position_of(factory), canvas_size));
};
set_positions();
var reset_viewport = () => {
  camera = {
    scale: MIN_SCALE,
    x: 0,
    y: 0
  };
  apply_camera();
  set_positions();
};
window.addEventListener("orientationchange", function () {
  setTimeout(reset_viewport, 100);
}, false);

// A desktop window resize (not just mobile rotation) leaves the world
// canvas and camera sized for the old window otherwise - #forest's own
// vw/vh-based CSS size already tracks the new window live, but nothing
// re-reads that into the canvas pixel buffers or the camera's clamped
// scale/position without this. Debounced - resize fires continuously
// while a window edge is being dragged, and each reset reallocates the
// canvas backing stores, which isn't free.
var RESIZE_DEBOUNCE_MS = 200;
var resize_timer = null;
window.addEventListener("resize", () => {
  clearTimeout(resize_timer);
  resize_timer = setTimeout(reset_viewport, RESIZE_DEBOUNCE_MS);
});
setInterval(() => {
  requestAnimationFrame(() => {
    var canvas = document.querySelector('#elf_canvas');
    var ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    draw_stack(ctx, canvas);
    for (var pack of packs) {
      for (var elf of pack.elves) {
        elf.render();
      }
    }
    supplyTransports.forEach((transport, i) => draw_charge_arc(ctx, transport, STAGE_COLORS[position_of(factories[i])]));
  });
}, 100);

// The classical stack diagram, drawn as flat bands: cis cisterna at
// the foot of the page, trans at the middle, each tinted so it reads
// as a distinct compartment even before any cargo is in it. Each band
// is shared by a pair of factories, so a thin divider marks the
// worker sub-row boundary between them.
function draw_stack(ctx, canvas) {
  for (var group = 0; group < CISTERNA_COUNT; group++) {
    var bounds = forest.bandBounds(group);
    var top = bounds.top;
    var height = bounds.bottom - bounds.top;
    ctx.fillStyle = hex_to_rgba(CISTERNA_COLORS[group], 0.07);
    ctx.fillRect(0, top, canvas.width, height);
    ctx.strokeStyle = hex_to_rgba(CISTERNA_COLORS[group], 0.25);
    ctx.lineWidth = Math.max(1, oligomerry_dpr);
    ctx.strokeRect(0, top, canvas.width, height);
    ctx.beginPath();
    ctx.moveTo(0, top + height / 2);
    ctx.lineTo(canvas.width, top + height / 2);
    ctx.strokeStyle = hex_to_rgba(CISTERNA_COLORS[group], 0.12);
    ctx.stroke();
  }
}

// Minimal: a faint full ring plus a coloured arc growing clockwise from
// 12 o'clock as chargeProgress fills, centred on the transport's current
// densest cluster. Nothing to draw once there's no cluster at all.
function draw_charge_arc(ctx, transport, color) {
  if (!transport.clusterCenter) {
    return;
  }
  var _transport$clusterCen = transport.clusterCenter,
    x = _transport$clusterCen.x,
    y = _transport$clusterCen.y;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, CHARGE_ARC_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(0,0,0,0.15)';
  ctx.lineWidth = 4 * oligomerry_dpr;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, CHARGE_ARC_RADIUS, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * transport.chargeProgress);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4 * oligomerry_dpr;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}

/***/ }

},
/******/ __webpack_require__ => { // webpackRuntimeModules
/******/ var __webpack_exec__ = (moduleId) => (__webpack_require__(moduleId))
/******/ __webpack_require__.O(0, ["vendor"], () => (__webpack_exec__(646)));
/******/ var __webpack_exports__ = __webpack_require__.O();
/******/ }
]);