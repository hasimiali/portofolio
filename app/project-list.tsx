"use client";

import Link from "next/link";
import { ArrowUpRight, Layers3, Coffee, ShoppingBag, CarFront, Activity, BrainCircuit, type LucideIcon } from "lucide-react";
import { copy, type Lang, type Project } from "./content";
import ProjectArt from "./project-art";
import { projectHref } from "./project-routes";

const icons:Record<string,LucideIcon>={hris:Layers3,cafe:Coffee,shop:ShoppingBag,vehicle:CarFront,ml:BrainCircuit,smantik:Activity};

export default function ProjectList({items,lang}:{items:Project[];lang:Lang}){
 const c=copy[lang];
 return <div className="projects-grid">{items.map(p=>{
  const Icon=icons[p.kind]??Layers3;
  const title=p.kind==="ml"&&lang==="id"?"Deteksi Timbal & Photogrammetry":p.name;
  return <article className={`project-card project-${p.kind}`} key={p.id}>
   <Link className="project-art-button" href={projectHref(p)} aria-label={`${c.caseStudy}: ${title}`}><ProjectArt kind={p.kind} name={p.name} lang={lang}/><span className="art-open"><ArrowUpRight size={19}/></span></Link>
   <div className="project-info"><div className="project-meta"><span><Icon size={12}/>{p.category[lang]}</span><span>/{p.id}</span></div><Link className="project-title" href={projectHref(p)}><h3>{title}</h3><ArrowUpRight size={21}/></Link><p>{p.summary[lang]}</p><div className="tags">{p.stack.slice(0,4).map(s=><span key={s}>{s}</span>)}</div></div>
  </article>;
 })}</div>;
}
