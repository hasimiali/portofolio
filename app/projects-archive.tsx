"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { copy, projects, moreWork, type Lang } from "./content";
import ProjectList from "./project-list";

export default function ProjectsArchive(){
 const [lang,setLang]=useState<Lang>("en");
 useEffect(()=>{if(localStorage.getItem("ali-language")==="id")setLang("id");},[]);
 useEffect(()=>{document.documentElement.lang=lang;localStorage.setItem("ali-language",lang);},[lang]);
 const c=copy[lang];
 return <div className="project-page projects-archive">
  <header className="project-page-nav container"><Link href="/#work" className="project-back"><ArrowLeft size={17}/>{lang==="en"?"Back to home":"Kembali ke beranda"}</Link><Link className="project-page-brand" href="/">Ali Assegaf</Link><div className="language-toggle" aria-label="Language"><button aria-pressed={lang==="en"} onClick={()=>setLang("en")}>EN</button><span>/</span><button aria-pressed={lang==="id"} onClick={()=>setLang("id")}>ID</button></div></header>
  <main className="container archive-content"><div className="archive-heading"><span className="micro">{lang==="en"?"The project collection":"Kumpulan karya"}</span><h1>{lang==="en"?"All projects.":"Semua proyek."}</h1><p>{lang==="en"?"Applications, research, and experiments across software, machine learning, and embedded systems.":"Aplikasi, riset, dan eksperimen dalam software, machine learning, serta sistem embedded."}</p></div>
   <ProjectList items={projects} lang={lang}/>
   <aside className="more-card"><h2 className="archive-more-title">{c.more}</h2><div className="more-items">{moreWork.map(p=><details key={p.name}><summary><span><b>{p.name==="AI explorations"&&lang==="id"?"Eksplorasi AI":p.name}</b><small>{p.type[lang]}</small></span><span className="details-plus">+</span></summary><div className="more-detail"><p>{p.detail[lang]}</p><span>{p.tech}</span></div></details>)}</div></aside>
   <p className="concept-note">{c.concept}</p>
  </main>
 </div>;
}
