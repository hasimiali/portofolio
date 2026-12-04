import type { Metadata } from "next";
import ProjectsArchive from "../projects-archive";

export const metadata:Metadata={title:"All projects | Ali Hasyimi Assegaf",description:"Software, machine learning, and embedded projects by Ali Hasyimi Assegaf."};

export default function Projects(){return <ProjectsArchive/>;}
