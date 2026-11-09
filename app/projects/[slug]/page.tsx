import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { projects } from "../../content";
import { projectSlugs } from "../../project-routes";
import ProjectPage from "../../project-page";

export const dynamicParams=false;
export function generateStaticParams(){return projects.map(project=>({slug:projectSlugs[project.kind]}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;
 const project=projects.find(p=>projectSlugs[p.kind]===slug);
 return {title:project?`${project.name} | Ali Hasyimi Assegaf`:"Project not found",description:project?.summary.en};
}
export default async function Page({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 const project=projects.find(p=>projectSlugs[p.kind]===slug);
 if(!project)notFound();
 return <ProjectPage project={project}/>;
}
