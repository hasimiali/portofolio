import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import * as k from '../vendor/anatomy/kit/iso-kit.mjs';

// A real workbench: feet, tabletop, monitor/stand, keyboard, controller and instrument.
// Every key, vent, pin and fastener belongs to its parent assembly.
const W=760,H=580;
const base={x:-155,y:-85,w:310,d:185,r:5};
const P=k.fitProjection([...k.boxCorners(base,-83,0),[-95,-55,133],[60,-55,133]],W,H,{pad:49,azimuth:42,elevation:27});
const S=(p,t='mid')=>k.solidSvg(p,{tone:t});
const L=(d,t='lo')=>k.lineSvg(d,{tone:t});
const slab=(x,y,w,d,z,h,t='mid',r=1.5)=>S(k.slabOf({x,y,w,d,r},z,h,P,5,.65),t);
const dot=(x,y,z,size=.65)=>k.dotsSvg([k.iso([x,y,z],P)],{size,tone:'mid'});
const out=[];
out.push(`<path class="iso-halo" d="${k.haloOf(base,-83,15,P)}"/>`);
for(const [x,y] of k.corners(base,19).sort((a,b)=>k.depthOf([...a,0],P)-k.depthOf([...b,0],P))){
 out.push(slab(x-4,y-4,8,8,-79,69,'mid'),slab(x-6,y-6,12,12,-83,4,'lo'));
}
out.push(slab(-136,-65,272,5,-57,6,'lo'),slab(-136,77,272,5,-57,6,'lo'));
out.push(S(k.slabOf(base,-10,10,P,7,1.4),'hi'),L(k.planOutline(k.insetPlan(base,4),0,P),'faint'));
for(const [x,y] of k.corners(base,9))out.push(L(k.ring(x,y,1.8,.1,P,20)),dot(x,y,.1,.45));
// Monitor and neck, all contacting their supporting surfaces.
out.push('<g id="software">');
out.push(slab(-95,-53,80,41,0,4,'mid',5),slab(-63,-42,13,13,4,33,'mid'));
out.push(slab(-113,-52,119,14,37,83,'hi',5));
const matrix=k.sideMatrix([0,-38],0,P,'left');
out.push(`<g transform="${matrix}"><rect x="-106" y="-113" width="105" height="65" rx="3" fill="#24312f" stroke="#52635b" stroke-width=".7"/><clipPath id="screen"><rect x="-101" y="-108" width="95" height="55" rx="2"/></clipPath><g clip-path="url(#screen)" fill="none" stroke-linecap="round"><path d="M-97 -100h14m5 0h8" stroke="#98b7a0" stroke-width="1.6"/><path d="M-97 -91h7m4 0h31m-37 6h18m4 0h34m-61 6h12m5 0h28m-38 6h22m5 0h15m-49 6h34" stroke="#89a090" stroke-width="1.2"/><path d="m-33 -96 7 5-7 5m-9 13-5 5 5 5" stroke="#c9d6bf" stroke-width="1.6"/><rect x="-23" y="-73" width="9" height="2" fill="#c9d6bf" stroke="none"/></g><circle cx="-53" cy="-42" r="1" fill="#70876c"/></g>`);
// Keyboard, 45 individual solid keys and a spacebar.
out.push(slab(-106,-6,116,44,0,3,'mid',3));
for(let row=0;row<4;row++)for(let col=0;col<12;col++){
 if(row===3&&col>2&&col<9)continue;
 out.push(slab(-101+col*8.8,-2+row*8.3,7,6,3,2,'hi',.8));
}
out.push(slab(-75,23,51,6,3,2,'hi',.8));
out.push(slab(24,10,28,40,0,1,'lo',5),slab(31,15,14,22,1,8,'hi',6));
// Raised controller board on four standoffs.
out.push('</g><g id="hardware">');
for(const [x,y] of [[72,18],[132,18],[72,61],[132,61]])out.push(slab(x-1.5,y-1.5,3,3,0,5,'mid'));
out.push(slab(67,13,70,53,5,2,'lo',2));
out.push(slab(85,27,27,23,7,4,'hi',1));
for(let i=0;i<8;i++){out.push(slab(83,28+i*2.6,2,1.2,7,1,'mid',.1),slab(112,28+i*2.6,2,1.2,7,1,'mid',.1));}
for(let i=0;i<10;i++)out.push(slab(72+i*5.7,16,3,3,7,4,'mid',.3));
for(const [x,y] of [[72,18],[132,18],[72,61],[132,61]])out.push(dot(x,y,7,.55));
out.push(slab(72,48,8,12,7,3,'hi'),slab(119,34,13,18,7,6,'mid'));
// Benchtop signal instrument: enclosure, inset screen, controls, vents.
out.push('</g><g id="intelligence">');
out.push(slab(45,-67,89,55,0,35,'mid',3));
for(let i=0;i<9;i++)out.push(slab(54+i*7.5,-60,2,28,35,.4,'lo',.7));
const im=k.sideMatrix([0,-12],0,P,'left');
out.push(`<g transform="${im}"><rect x="52" y="-29" width="48" height="22" rx="1.5" fill="#33413b" stroke="#65766b" stroke-width=".6"/><clipPath id="scope"><rect x="54" y="-27" width="44" height="18"/></clipPath><g clip-path="url(#scope)"><path d="M54 -18h44M64 -27v18m12-18v18m12-18v18" stroke="#718177" stroke-width=".25"/><path d="M54 -18c4-16 8-16 12 0s8 16 12 0 8-16 12 0 8 16 12 0" fill="none" stroke="#bbd0b0" stroke-width="1"/></g><circle cx="113" cy="-20" r="5" fill="#d0d2c5" stroke="#657166"/><path d="M113 -20v-4" stroke="#657166"/><circle cx="124" cy="-11" r="2.2" fill="#a8b69c"/></g>`);
// A closed notebook with a bound spine, resting on the front edge.
out.push('</g>');
out.push(slab(-34,57,57,30,0,3,'hi'),slab(-34,57,4,30,3,.7,'mid',.3));
out.push(L(k.planOutline({x:-27,y:61,w:45,d:22,r:1},3.1,P),'faint'));
const svg=k.figureSvg({width:W,height:H,label:'Isometric engineering workbench with a code monitor, keyboard, embedded controller, and signal instrument. Built with the Anatomy SVG geometry kit.',body:out});
const styled=svg.replace('class="iso-svg"','class="iso iso-svg" data-theme="light"').replace(/(<svg[^>]*>)/,`$1<style>${k.ISO_CSS}\nsvg.iso[data-theme="light"]{--anatomy-paper:#eeeee6;--anatomy-face:#d9dbcf;--anatomy-top:#eff0e7;--anatomy-shade-0:#bfc5b6;--anatomy-shade-1:#c9cdbf;--anatomy-shade-2:#d3d7ca;--anatomy-shade-3:#e0e3d7} .iso-halo{opacity:.15} g:target{--anatomy-top:#dce7cc;--anatomy-mid:#60774c;--anatomy-lo:#7d916a;--anatomy-shade-2:#c6d4b6}</style>`);
mkdirSync('public',{recursive:true});
writeFileSync('public/workbench.svg',styled);
copyFileSync('Ali Hasyimi Assegaf-CV.pdf','public/Ali-Hasyimi-Assegaf-CV.pdf');
console.log(`Workbench built: ${out.length} geometry groups, ${W}×${H}. CV copied.`);
