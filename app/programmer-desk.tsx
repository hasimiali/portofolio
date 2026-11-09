"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";

function Screen({terminal=false}:{terminal?:boolean}){
 const texture=useMemo(()=>{
  const canvas=document.createElement("canvas");canvas.width=1024;canvas.height=640;
  const ctx=canvas.getContext("2d")!;
  ctx.fillStyle="#101c27";ctx.fillRect(0,0,1024,640);
  ctx.fillStyle="#1c2c3b";ctx.fillRect(0,0,1024,44);
  ctx.font="20px monospace";ctx.fillStyle="#aec7d5";
  ctx.fillText(terminal?"TERMINAL / dev server":"workspace.ts   /   portfolio",26,29);
  if(terminal){
   const lines=["$ npm run dev","","  ready  localhost:3000", "","> compiling application...", "  GET /                 200", "  GET /api/projects     200", "", "$ python train.py", "  loading sensor data...", "  epoch 24 / 24", "  model saved", "", "$ git status", "  working tree clean", "", "$ _"];
   ctx.font="23px monospace";lines.forEach((line,i)=>{ctx.fillStyle=i===2||line.includes("200")?"#8dc5b3":"#a6bed0";ctx.fillText(line,30,83+i*29);});
  }else{
   ctx.fillStyle="#142431";ctx.fillRect(0,44,190,596);ctx.fillStyle="#819aaf";ctx.font="18px monospace";
   ["EXPLORER","","src/","  app/","  components/","  lib/","public/","package.json"].forEach((line,i)=>ctx.fillText(line,18,85+i*30));
   const lines=["import { projects } from './data';","","type Workspace = {","  developer: string;","  interests: string[];","};","","const workspace: Workspace = {","  developer: 'Ali Assegaf',","  interests: [","    'software',","    'machine learning',","    'robotics',","  ],","};","","export const build = () => {","  return projects.map(create);","};"];
   ctx.font="21px monospace";lines.forEach((line,i)=>{ctx.fillStyle="#50677b";ctx.fillText(String(i+1),206,83+i*24);ctx.fillStyle=line.includes("'")?"#a3c8b5":line.includes("const")||line.includes("type")||line.includes("export")?"#8db9df":"#c3d2de";ctx.fillText(line,250,83+i*24);});
   ctx.fillStyle="#0c1720";ctx.fillRect(190,550,834,90);ctx.fillStyle="#91bca9";ctx.font="19px monospace";ctx.fillText("✓ compiled successfully",216,583);ctx.fillText("~/workspace $ _",216,617);
  }
  const result=new THREE.CanvasTexture(canvas);result.colorSpace=THREE.SRGBColorSpace;return result;
 },[terminal]);
 useEffect(()=>()=>texture.dispose(),[texture]);
 return <mesh position={[0,0,.066]}><planeGeometry args={[1.57,.96]}/><meshBasicMaterial map={texture} toneMapped={false}/></mesh>;
}

function Monitor({position,angle=0,terminal=false}:{position:[number,number,number];angle?:number;terminal?:boolean}){
 return <group position={position} rotation={[0,angle,0]}>
  <RoundedBox args={[1.69,1.08,.12]} radius={.045} castShadow><meshStandardMaterial color="#182b37" roughness={.38}/></RoundedBox>
  <Screen terminal={terminal}/>
  <mesh position={[0,-.65,-.01]} castShadow><boxGeometry args={[.07,.38,.07]}/><meshStandardMaterial color="#627784" metalness={.65} roughness={.35}/></mesh>
  <RoundedBox position={[0,-.83,.06]} args={[.55,.035,.35]} radius={.015}><meshStandardMaterial color="#394e5b" metalness={.5} roughness={.4}/></RoundedBox>
 </group>;
}

export default function ProgrammerDesk({mobile,onMode}:{mobile:boolean;onMode:(mode:number)=>void}){
 const select=(mode:number)=>(event:ThreeEvent<MouseEvent>)=>{event.stopPropagation();onMode(mode);};
 return <group position={[mobile?2.4:3.65,-2,-.8]} rotation={[0,-.32,0]} scale={mobile?1.08:1.16}>
  <RoundedBox position={[0,1.16,0]} args={[3.85,.13,1.65]} radius={.045} castShadow receiveShadow><meshStandardMaterial color="#63737a" metalness={.18} roughness={.65}/></RoundedBox>
  {[-1.65,1.65].map(x=><group key={x}>{[-.57,.57].map(z=><mesh key={z} position={[x,.57,z]} castShadow><boxGeometry args={[.075,1.12,.075]}/><meshStandardMaterial color="#243b47" metalness={.5} roughness={.45}/></mesh>)}<mesh position={[x,.08,0]}><boxGeometry args={[.12,.08,1.35]}/><meshStandardMaterial color="#243b47"/></mesh></group>)}
  <group onClick={select(0)}><Monitor position={[-.79,2.07,-.35]}/></group>
  <group onClick={select(1)}><Monitor position={[.93,2.07,-.32]} angle={-.17} terminal/></group>
  <RoundedBox position={[-.25,1.239,.36]} args={[2.35,.018,.65]} radius={.045} receiveShadow><meshStandardMaterial color="#17323e" roughness={.95}/></RoundedBox>
  <group position={[-.5,1.28,.36]} onClick={select(0)}>
   <RoundedBox args={[1.35,.065,.43]} radius={.025} castShadow><meshStandardMaterial color="#253c48" roughness={.5}/></RoundedBox>
   {Array.from({length:5},(_,row)=>Array.from({length:14},(_,col)=><mesh key={`${row}-${col}`} position={[-.60+col*.092,.042,-.16+row*.076]} castShadow><boxGeometry args={[.077,.025,.058]}/><meshStandardMaterial color={row===4?"#627781":"#9babb1"} roughness={.65}/></mesh>))}
  </group>
  <mesh position={[.64,1.3,.38]} scale={[.085,.045,.135]} castShadow><sphereGeometry args={[1,20,12]}/><meshStandardMaterial color="#9eaeb4" roughness={.45}/></mesh>
  <group position={[1.3,.45,0]} onClick={select(2)}>
   <RoundedBox args={[.43,.82,.73]} radius={.035} castShadow><meshStandardMaterial color="#21343f" metalness={.3} roughness={.5}/></RoundedBox>
   <mesh position={[0,.30,.373]}><circleGeometry args={[.019,12]}/><meshBasicMaterial color="#98d6e3"/></mesh>
   {Array.from({length:10},(_,i)=><mesh key={i} position={[0,-.27+i*.045,.373]}><boxGeometry args={[.29,.012,.006]}/><meshStandardMaterial color="#0e202b"/></mesh>)}
  </group>
  <RoundedBox position={[-1.47,1.265,.32]} rotation={[0,.16,0]} args={[.43,.045,.56]} radius={.015} castShadow><meshStandardMaterial color="#81979c" roughness={.9}/></RoundedBox>
  <mesh position={[-1.46,1.295,.32]} rotation={[0,.16,.05]}><boxGeometry args={[.025,.022,.4]}/><meshStandardMaterial color="#243e4c"/></mesh>
  <group position={[1.52,1.34,.38]}>
   <mesh castShadow><cylinderGeometry args={[.115,.10,.23,24]}/><meshStandardMaterial color="#91a6ad" roughness={.5}/></mesh>
   <mesh position={[0,.117,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.096,24]}/><meshStandardMaterial color="#172b32" roughness={.9}/></mesh>
   <mesh position={[.12,0,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.065,.018,8,20]}/><meshStandardMaterial color="#91a6ad"/></mesh>
  </group>
  <mesh position={[1.67,1.25,-.52]}><cylinderGeometry args={[.16,.18,.04,24]}/><meshStandardMaterial color="#526d79" metalness={.5} roughness={.4}/></mesh>
  <mesh position={[1.67,1.94,-.52]}><cylinderGeometry args={[.018,.018,1.38,12]}/><meshStandardMaterial color="#526d79" metalness={.5} roughness={.4}/></mesh>
  <RoundedBox position={[1.42,2.62,-.49]} args={[.6,.055,.18]} radius={.02}><meshStandardMaterial color="#526d79" metalness={.5} roughness={.4}/></RoundedBox>
  <mesh position={[1.42,2.589,-.49]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.49,.12]}/><meshStandardMaterial color="#e4f5ff" emissive="#b4d8e8" emissiveIntensity={2}/></mesh>
 </group>;
}
