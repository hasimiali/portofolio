"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Compact ANSI layout: five staggered rows with standard-width modifiers.
const rows = [
 [["Esc",1],["1",1],["2",1],["3",1],["4",1],["5",1],["6",1],["7",1],["8",1],["9",1],["0",1],["-",1],["=",1],["Backspace",2]],
 [["Tab",1.5],["Q",1],["W",1],["E",1],["R",1],["T",1],["Y",1],["U",1],["I",1],["O",1],["P",1],["[",1],["]",1],["\\",1.5]],
 [["Caps",1.75],["A",1],["S",1],["D",1],["F",1],["G",1],["H",1],["J",1],["K",1],["L",1],[";",1],["'",1],["Enter",2.25]],
 [["Shift",2.25],["Z",1],["X",1],["C",1],["V",1],["B",1],["N",1],["M",1],[",",1],[".",1],["/",1],["Shift",2.75]],
 [["Ctrl",1.25],["Win",1.25],["Alt",1.25],["",6.25],["Alt",1.25],["Fn",1.25],["Menu",1.25],["Ctrl",1.25]],
] as const;

export function DeskKeyboard(){
 const {texture,keys}=useMemo(()=>{
  const canvas=document.createElement("canvas");canvas.width=2048;canvas.height=640;
  const ctx=canvas.getContext("2d")!;
  ctx.clearRect(0,0,2048,640);
  const keys:{x:number;z:number;width:number;dark:boolean;geometry:THREE.PlaneGeometry}[]=[];
  rows.forEach((row,r)=>{
   let offset=0;
   row.forEach(([label,units],c)=>{
    const dark=label==="Esc"||units>1||label==="Fn";
    const left=c*128;const top=r*128;
    ctx.fillStyle=dark?"#d9e0e4":"#28343c";
    ctx.font=`${label.length>3?17:24}px monospace`;
    ctx.fillText(label,left+14,top+38);
    if(label==="F"||label==="J"||label==="")ctx.fillRect(left+50,top+99,28,4);
    const geometry=new THREE.PlaneGeometry(units*.095-.012,.086);
    const uv=geometry.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(c+uv.getX(i))/16,1-(r+1-uv.getY(i))/5);
    keys.push({x:(offset+units/2-7.5)*.095,z:(r-2)*.103,width:units*.095-.009,dark,geometry});
    offset+=units;
   });
  });
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  return {texture,keys};
 },[]);
 useEffect(()=>()=>{texture.dispose();keys.forEach(key=>key.geometry.dispose());},[texture,keys]);
 return <group rotation={[.055,0,0]}>
  <RoundedBox args={[1.49,.075,.56]} radius={.025} castShadow receiveShadow><meshStandardMaterial color="#121d28" metalness={.25} roughness={.4}/></RoundedBox>
  <RoundedBox position={[0,.043,0]} args={[1.455,.018,.53]} radius={.018}><meshStandardMaterial color="#647680" metalness={.45} roughness={.35}/></RoundedBox>
  {keys.map((key,i)=><group key={i} position={[key.x,.07,key.z]}>
   <RoundedBox args={[key.width,.052,.092]} radius={.009} smoothness={2} castShadow receiveShadow><meshStandardMaterial color={key.dark?"#48505e":"#e3e8e5"} roughness={.55}/></RoundedBox>
   <mesh geometry={key.geometry} position={[0,.027,0]} rotation={[-Math.PI/2,0,0]}><meshBasicMaterial map={texture} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1}/></mesh>
  </group>)}
 </group>;
}

export function DeskMouse(){
 return <group rotation={[0,-.12,0]}>
  <mesh position={[0,.047,0]} scale={[.117,.066,.192]} castShadow receiveShadow><sphereGeometry args={[1,32,20]}/><meshStandardMaterial color="#dae2e4" roughness={.38}/></mesh>
  {/* Dark lower shell, split buttons and a visible rubber scroll wheel. */}
  <RoundedBox position={[0,.025,0]} args={[.205,.035,.32]} radius={.016}><meshStandardMaterial color="#354a57" roughness={.5}/></RoundedBox>
  <mesh position={[0,.112,-.071]}><boxGeometry args={[.007,.004,.126]}/><meshStandardMaterial color="#344851"/></mesh>
  <mesh position={[0,.112,-.046]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.026,.026,.028,16]}/><meshStandardMaterial color="#273d48" roughness={.9}/></mesh>
  <mesh position={[0,.087,-.154]}><boxGeometry args={[.15,.005,.006]}/><meshStandardMaterial color="#526772"/></mesh>
 </group>;
}
