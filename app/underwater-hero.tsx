"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUpRight, Download, Globe2, Pause, Play, RotateCcw, MousePointer2, Cpu, Code2, BrainCircuit, X, Navigation } from "lucide-react";
import { copy, type Lang } from "./content";
import type { SceneControls } from "./underwater-scene";

const Scene = dynamic(()=>import("./underwater-scene"),{ssr:false});

class SceneBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?this.props.fallback:this.props.children;}
}

export default function UnderwaterHero({lang}:{lang:Lang}){
 const c=copy[lang];
 const [mode,setMode]=useState(0);
 const [paused,setPaused]=useState(false);
 const [reduced,setReduced]=useState(false);
 const [visible,setVisible]=useState(true);
 const [reset,setReset]=useState(0);
 const [inspecting,setInspecting]=useState(false);
 const [loaded,setLoaded]=useState(false);
 const [webgl,setWebgl]=useState<boolean|null>(null);
 const [piloting,setPiloting]=useState(false);
 const section=useRef<HTMLElement>(null);
 const pointer=useRef({x:0,y:0});
 const target=useRef<{x:number;y:number}|null>(null);
 const status=lang==="en"?{pause:"Pause animation",resume:"Resume animation",reset:"Reset scene",hint:"Click open water to guide the ROV",touch:"Tap open water to guide the ROV",patrol:"AUTONOMOUS PATROL",pilot:"PILOTING TO WAYPOINT",hold:"POSITION HOLD",inspect:"Inspect ROV",title:"Built to explore.",description:"An original tethered ROV concept, inspired by my experience in underwater robotics. Select a destination in the water to take it for a swim.",credit:"ILLUSTRATIVE ROV · NOT A COMPETITION REPLICA",motion:"Reduced motion · static view",fallback:"3D is unavailable on this device. Your portfolio is still fully accessible.",station:"THE SUBMERGED WORKSHOP",equipment:"Select equipment to explore my work",ready:"INTERACTIVE 3D",loading:"PREPARING THE DIVE"}:{pause:"Jeda animasi",resume:"Lanjutkan animasi",reset:"Atur ulang adegan",hint:"Klik air terbuka untuk mengarahkan ROV",touch:"Ketuk air terbuka untuk mengarahkan ROV",patrol:"PATROLI OTOMATIS",pilot:"MENUJU TITIK TUJUAN",hold:"MENAHAN POSISI",inspect:"Lihat ROV",title:"Dibangun untuk menjelajah.",description:"Konsep ROV bertali orisinal, terinspirasi dari pengalaman saya di robotika bawah air. Pilih tujuan di dalam air untuk mengajaknya berenang.",credit:"ILUSTRASI ROV · BUKAN REPLIKA KOMPETISI",motion:"Gerakan dikurangi · tampilan statis",fallback:"3D tidak tersedia di perangkat ini. Portofolio tetap dapat diakses sepenuhnya.",station:"BENGKEL BAWAH AIR",equipment:"Pilih peralatan untuk menjelajahi karya saya",ready:"3D INTERAKTIF",loading:"MENYIAPKAN PENYELAMAN"};
 useEffect(()=>{
  const mq=matchMedia("(prefers-reduced-motion: reduce)");const update=()=>setReduced(mq.matches);update();mq.addEventListener("change",update);
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:0});if(section.current)observer.observe(section.current);
  const visibility=()=>setVisible(document.visibilityState==="visible"&&!!section.current&&section.current.getBoundingClientRect().bottom>0);document.addEventListener("visibilitychange",visibility);
  try{const canvas=document.createElement("canvas");const gl=canvas.getContext("webgl2");setWebgl(!!gl);gl?.getExtension("WEBGL_lose_context")?.loseContext();}catch{setWebgl(false);}
  return()=>{mq.removeEventListener("change",update);observer.disconnect();document.removeEventListener("visibilitychange",visibility);};
 },[]);
 useEffect(()=>{target.current=null;pointer.current={x:0,y:0};setPiloting(false);},[reset]);
 function selectRov(){setInspecting(true);setPaused(true);}
 const controls:SceneControls={mode,onMode:setMode,paused:paused||reduced||inspecting,reduced,visible,reset,pointer,target,onInspect:selectRov,onReady:()=>setLoaded(true),onWaypoint:()=>{setPiloting(true);setInspecting(false);setPaused(false);}};
  const fallback=<div className="ocean-fallback"><img src="/subsea-desktop.png" alt={lang==="en"?"Underwater ROV and sealed instrument station":"ROV bawah air dan stasiun instrumen tertutup"}/><p>{status.fallback}</p></div>;
 return <section className="ocean-hero" ref={section} aria-label={lang==="en"?"Introduction and interactive underwater robotics workshop":"Perkenalan dan bengkel robotika bawah air interaktif"} onPointerMove={e=>{if(e.pointerType==="touch")return;const r=e.currentTarget.getBoundingClientRect();pointer.current={x:((e.clientX-r.left)/r.width-.5)*2,y:-((e.clientY-r.top)/r.height-.5)*2};}} onPointerLeave={()=>{pointer.current={x:0,y:0};}}>
  <div className="ocean-surface"/><div className="ocean-rays" aria-hidden="true"/><div className="ocean-canvas" aria-label={lang==="en"?"Interactive 3D underwater scene. Click open water to guide the ROV, or use the controls below.":"Adegan 3D bawah air interaktif. Klik air terbuka untuk mengarahkan ROV, atau gunakan kontrol di bawah."}>
   {webgl===false?fallback:webgl===true?<SceneBoundary fallback={fallback}><Scene {...controls}/></SceneBoundary>:null}
   {webgl!==false&&!loaded&&<div className="scene-loading" role="status">{lang==="en"?"Loading underwater scene…":"Memuat adegan bawah air…"}</div>}
  </div>
  <div className="ocean-vignette"/>
  <div className="container ocean-content">
  <div className="ocean-intro"><div className="eyebrow">{lang==="en"?"Software developer & ML engineer":"Pengembang software & engineer ML"}</div><h1>{lang==="en"?<>Building software.<br/>Exploring what’s next.</>:<>Membangun software.<br/>Menjelajahi hal baru.</>}</h1><p className="hero-intro">{lang==="en"?"I’m Ali. I work across software, machine learning, and underwater robotics, connecting ideas to things that work.":"Saya Ali. Saya berkarya di bidang software, machine learning, dan robotika bawah air, menghubungkan ide dengan solusi nyata."}</p><div className="hero-actions"><a className="button button-dark" href="#work">{c.explore}<ArrowUpRight size={16}/></a><a className="cv-link" href="#contact">{c.contact}<ArrowUpRight size={15}/></a></div></div>
  <div className="ocean-bottom"><div className="ocean-equipment"><span className="ocean-control-label">{lang==="en"?"EXPLORE THE WORKBENCH":"JELAJAHI MEJA KERJA"}</span><div className="ocean-tabs" role="group" aria-label={status.equipment}>{[c.software,c.intelligence,c.hardware].map((name,i)=>{const Icon=[Code2,BrainCircuit,Cpu][i];return <button key={i} onClick={()=>setMode(i)} aria-pressed={mode===i}><Icon size={15}/>{name}<span>0{i+1}</span></button>;})}</div><p aria-live="polite">{c.modes[mode]}</p></div><div className="ocean-navigation"><div className="ocean-scene-actions"><button onClick={()=>setPaused(!paused)} aria-label={paused?status.resume:status.pause} disabled={reduced||webgl===false}>{paused||reduced?<Play size={14}/>:<Pause size={14}/>}</button><button onClick={()=>{setReset(v=>v+1);setPaused(false);setInspecting(false);}} aria-label={status.reset}><RotateCcw size={14}/></button><button className="rov-inspect-button" onClick={selectRov}><Navigation size={13}/>{status.inspect}</button></div><span className="ocean-instruction"><MousePointer2 size={11}/><span className="desktop-hint">{status.hint}</span><span className="touch-hint">{status.touch}</span></span></div></div>
  </div>
  {inspecting&&<aside className="rov-info" aria-label={status.inspect}><button onClick={()=>{setInspecting(false);setPaused(false);}} aria-label={lang==="en"?"Close ROV information":"Tutup informasi ROV"}><X size={17}/></button><span className="micro">ROV / REMOTELY OPERATED VEHICLE</span><h2>{status.title}</h2><p>{status.description}</p><span className="rov-info-spec"><Cpu size={13}/> CAMERA · THRUSTERS · TETHER</span><small>{status.credit}</small></aside>}
   <div className="ocean-transition" aria-hidden="true"/>
  </section>;
}
