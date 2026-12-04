"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode, useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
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
 const [reduced,setReduced]=useState(false);
 const [visible,setVisible]=useState(true);
 const [loaded,setLoaded]=useState(false);
 const [webgl,setWebgl]=useState<boolean|null>(null);
 const section=useRef<HTMLElement>(null);
 const pointer=useRef({x:0,y:0});
 const target=useRef<{x:number;y:number}|null>(null);
 useEffect(()=>{
  const mq=matchMedia("(prefers-reduced-motion: reduce)");const update=()=>setReduced(mq.matches);update();mq.addEventListener("change",update);
  const observer=new IntersectionObserver(([entry])=>setVisible(entry.isIntersecting),{threshold:0});if(section.current)observer.observe(section.current);
  const visibility=()=>setVisible(document.visibilityState==="visible"&&!!section.current&&section.current.getBoundingClientRect().bottom>0);document.addEventListener("visibilitychange",visibility);
  try{const canvas=document.createElement("canvas");const gl=canvas.getContext("webgl2");setWebgl(!!gl);gl?.getExtension("WEBGL_lose_context")?.loseContext();}catch{setWebgl(false);}
  return()=>{mq.removeEventListener("change",update);observer.disconnect();document.removeEventListener("visibilitychange",visibility);};
 },[]);
 const controls:SceneControls={mode,onMode:setMode,paused:reduced,reduced,visible,reset:0,pointer,target,onReady:()=>setLoaded(true)};
  const fallback=<div className="ocean-fallback"><img src="/subsea-desktop.png" alt={lang==="en"?"Underwater ROV and sealed instrument station":"ROV bawah air dan stasiun instrumen tertutup"}/><p>{lang==="en"?"3D is unavailable on this device. Your portfolio is still fully accessible.":"3D tidak tersedia di perangkat ini. Portofolio tetap dapat diakses sepenuhnya."}</p></div>;
 return <section className="ocean-hero" ref={section} aria-label={lang==="en"?"Introduction and interactive underwater robotics workshop":"Perkenalan dan bengkel robotika bawah air interaktif"} onPointerMove={e=>{if(e.pointerType==="touch")return;const r=e.currentTarget.getBoundingClientRect();pointer.current={x:((e.clientX-r.left)/r.width-.5)*2,y:-((e.clientY-r.top)/r.height-.5)*2};}} onPointerLeave={()=>{pointer.current={x:0,y:0};}}>
  <div className="ocean-surface"/><div className="ocean-rays" aria-hidden="true"/><div className="ocean-canvas" aria-label={lang==="en"?"Interactive 3D underwater scene. Click open water to guide the ROV.":"Adegan 3D bawah air interaktif. Klik air terbuka untuk mengarahkan ROV."}>
   {webgl===false?fallback:webgl===true?<SceneBoundary fallback={fallback}><Scene {...controls}/></SceneBoundary>:null}
   {webgl!==false&&!loaded&&<div className="scene-loading" role="status">{lang==="en"?"Loading underwater scene…":"Memuat adegan bawah air…"}</div>}
  </div>
  <div className="ocean-vignette"/>
  <div className="container ocean-content">
  <div className="ocean-intro"><div className="eyebrow">{lang==="en"?"Software developer & ML engineer":"Pengembang software & engineer ML"}</div><h1>{lang==="en"?<>Building software.<br/>Exploring what’s next.</>:<>Membangun software.<br/>Menjelajahi hal baru.</>}</h1><p className="hero-intro">{lang==="en"?"I’m Ali. I work across software, machine learning, and underwater robotics, connecting ideas to things that work.":"Saya Ali. Saya berkarya di bidang software, machine learning, dan robotika bawah air, menghubungkan ide dengan solusi nyata."}</p><div className="hero-actions"><a className="button button-dark" href="#work">{c.explore}<ArrowUpRight size={16}/></a><a className="cv-link" href="#contact">{c.contact}<ArrowUpRight size={15}/></a></div></div>
  </div>
   <div className="ocean-transition" aria-hidden="true"/>
  </section>;
}
