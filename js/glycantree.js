import { CondensedIupac, SugarAwareLayout, Sugar } from 'glycan.js';
import { LegraCanvasRenderer } from 'legra-glycan.js';

let Iupac = CondensedIupac.IO;

class IupacSugar extends Iupac(Sugar) {}

class PackedLayout extends SugarAwareLayout {
  static get DELTA_X() {
    return super.DELTA_X;
  }

  static get DELTA_Y() {
    return 0.5;
  }

}

class PaintWatcher extends LegraCanvasRenderer {
  paint() {
    LegraCanvasRenderer.prototype.paint.call(this);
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
const PAINT_POLL_ATTEMPTS = 20;
const PAINT_POLL_DELAY_MS = 50;

const has_content = (canvas) => {
  if (canvas.width === 0 || canvas.height === 0) {
    return false;
  }
  let data = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 0) {
      return true;
    }
  }
  return false;
};

const wait_for_content = async (canvas) => {
  for (let attempt = 0; attempt < PAINT_POLL_ATTEMPTS && ! has_content(canvas); attempt++) {
    await new Promise( resolve => setTimeout(resolve,PAINT_POLL_DELAY_MS) );
  }
};

// Builds `seq` (a root monosaccharide, or a full root-to-leaf chain of
// residues like a target epitope's) into a sugar, paints it, and crops
// the result down to a small icon once real content has actually landed.
const render_icon = (build_sugar,crop) => {
  const res = document.createElement('canvas');
  res.setAttribute('width','32px');
  res.setAttribute('height','32px');
  const res_canv = document.createElement('canvas');
  let sugar = new IupacSugar();
  build_sugar(sugar);
  let renderer = new PaintWatcher(res,PackedLayout);
  let result = renderer.ready.then( () => {
    return new Promise( resolve => {
      renderer.onpaint = () => {
        wait_for_content(res).then( () => {
          let [sx,sy,sw,sh,dw,dh] = crop(res);
          res_canv.width = dw;
          res_canv.height = dh;
          res_canv.getContext('2d').drawImage(res,sx,sy,sw,sh,0,0,dw,dh);
          resolve(res_canv);
        });
      }
    });
  });
  renderer.addSugar(sugar);
  renderer.refresh();
  return result;
};

// A single monosaccharide (e.g. a cargo icon) - crops the middle 100x100
// of the rendered residue down to a 32x32 icon.
const renderSugar = (seq) => render_icon(
  (sugar) => { sugar.sequence = seq; },
  () => [50,50,100,100,32,32]
);

// A short root-to-leaf chain of residues (e.g. a target epitope like
// ['Gal','NeuAc']), rendered as one small glycan drawing the same way a
// single cargo icon is - the rest of the chain is built onto the root via
// addChild before painting, instead of a lone monosaccharide. Taller than
// a single residue, so it crops the full rendered width and a 150%-tall
// slice down to a 32x48 icon.
const renderEpitope = (residues) => render_icon(
  (sugar) => {
    sugar.sequence = residues[0];
    let mono_clazz = sugar.constructor.Monosaccharide;
    let parent = sugar.root;
    for (let i = 1; i < residues.length; i++) {
      let mono = new mono_clazz(residues[i]);
      mono.anomer = 'u';
      mono.parent_linkage = 1;
      parent.addChild(3,mono);
      parent = mono;
    }
  },
  (res) => [0,0,res.width,res.height,32,48]
);

// Properties x & y

// Which linkage type (glycan.js's Monosaccharide.LINKAGES) a tree's own
// aglycon root needs for its first residue - N for Asn (N-glycosylation),
// O for Ser/Thr/Hyl (the various O-glycosylation types). Every other
// residue in the tree uses an ordinary numeric ring-position link, same
// as always.
const AGLYCON_LINKAGES = { Asn: 'N', Ser: 'O', Thr: 'O', Hyl: 'O' };

class GlycanTree {
  constructor(sequence) {
    this.canvas = document.createElement('canvas');
    let sugar = new IupacSugar();
    sugar.sequence = sequence;
    this.sugar = sugar;
    SugarAwareLayout.LINKS = false;
    let renderer = new PaintWatcher(this.canvas,PackedLayout);
    renderer.onpaint = () => {
      this.dirty = true;
    };
    this.renderer = renderer;
    renderer.addSugar(sugar);
    renderer.refresh();
  }
  addChild(res=this.sugar.root,link=3,seq='Gal') {
    let mono_clazz = this.sugar.constructor.Monosaccharide;
    let mono = new mono_clazz(seq);
    mono.anomer = 'u';
    mono.parent_linkage = 1;
    let aglycon_kind = AGLYCON_LINKAGES[res.identifier];
    res.addChild(aglycon_kind ? mono_clazz.LINKAGES[aglycon_kind] : link,mono);
    this.renderer.refresh();
  }
}

export default GlycanTree;

export { renderSugar, renderEpitope };
