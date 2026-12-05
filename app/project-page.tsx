"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { copy, type Lang, type Project } from "./content";
import ProjectArt from "./project-art";
import ThesisCaseStudy from "./thesis-case-study";

export default function ProjectPage({project}:{project:Project}){
 const [lang,setLang]=useState<Lang>("en");
 useEffect(()=>{const stored=localStorage.getItem("ali-language");if(stored==="id")setLang("id");},[]);
 useEffect(()=>{document.documentElement.lang=lang;localStorage.setItem("ali-language",lang);},[lang]);
 const c=copy[lang];
 const title=project.kind==="ml"&&lang==="id"?"Deteksi Timbal & Photogrammetry":project.name;
 return <div className="project-page">
  <header className="project-page-nav container"><Link href="/#work" className="project-back"><ArrowLeft size={17}/>{lang==="en"?"Back to work":"Kembali ke karya"}</Link><Link className="project-page-brand" href="/">Ali Assegaf</Link><div className="language-toggle" aria-label="Language"><button aria-pressed={lang==="en"} onClick={()=>setLang("en")}>EN</button><span>/</span><button aria-pressed={lang==="id"} onClick={()=>setLang("id")}>ID</button></div></header>
  <main className="project-page-content">
   <div className="project-page-heading"><span className="micro">{project.category[lang]}{project.year&&` · ${project.year}`}</span><h1>{title}</h1><p>{project.summary[lang]}</p>{project.status&&<span className="project-status">{project.status[lang]}</span>}</div>
   <div className={`project-page-art project-${project.kind}`}><ProjectArt kind={project.kind} name={project.name} lang={lang}/></div>
   <div className="project-page-body"><h2>{lang==="en"?"Overview":"Gambaran proyek"}</h2><p>{project.overview?.[lang]??project.description[lang]}</p>
    {project.features.length>0&&<><h2>{c.contribution}</h2><ul className="project-contributions">{project.features.map((feature,i)=><li key={i}><Check size={16}/><span>{feature[lang]}</span></li>)}</ul></>}
    {project.kind==="ml"&&<ThesisCaseStudy lang={lang}/>}
    <h2>{c.tech}</h2><div className="tags">{project.stack.map(s=><span key={s}>{s}</span>)}</div>
     {project.imageNote&&<p className="project-page-note">{project.imageNote[lang]}</p>}
     <div className="project-page-footer"><Link className="project-back" href="/projects/"><ArrowLeft size={17}/>{lang==="en"?"All projects":"Semua proyek"}</Link><a className="button button-dark" href={`mailto:alihasyimiassaqaf@gmail.com?subject=${encodeURIComponent(`Let's talk about ${project.name}`)}`}>{c.contact}<ArrowUpRight size={15}/></a></div>
   </div>
  </main>
 </div>;
}
