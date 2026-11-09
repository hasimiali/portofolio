import type { Project } from "./content";

export const projectSlugs:Record<string,string>={hris:"ikigawe-hris",cafe:"juniper",shop:"heelwa",vehicle:"walk-around-check",ml:"lead-detection-photogrammetry",smantik:"smantik"};
export function projectHref(project:Project){return `/projects/${projectSlugs[project.kind]}/`;}
