"use client";

import { RoundedBox } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";

// Proportions and construction informed by the user's BlueROV2 reference image.
function Plate({x}:{x:number}){
 const geometry=useMemo(()=>{
  const s=new THREE.Shape();
  s.moveTo(-.74,-.39);s.lineTo(.66,-.39);s.quadraticCurveTo(.79,-.39,.79,-.24);s.lineTo(.79,.43);s.lineTo(-.75,.43);s.closePath();
  for(const [z,w] of [[-.43,.35],[.13,.42]]){
   const h=new THREE.Path();h.moveTo(z,-.28);h.lineTo(z+w,-.28);h.lineTo(z+w,.16);h.lineTo(z,.16);h.closePath();s.holes.push(h);
  }
  const g=new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelSize:.012,bevelThickness:.008,bevelSegments:2,steps:1});
  return g;
 },[]);
 useEffect(()=>()=>geometry.dispose(),[geometry]);
 return <mesh geometry={geometry} position={[x,0,0]} rotation={[0,-Math.PI/2,0]} castShadow><meshStandardMaterial color="#111c23" roughness={.44} metalness={.15}/></mesh>;
}

function Tube({radius,length,position,color}:{radius:number;length:number;position:[number,number,number];color:string}){
 return <mesh position={position} rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[radius,radius,length,32]}/><meshStandardMaterial color={color} roughness={.36} metalness={.45}/></mesh>;
}

function Headlight({x}:{x:number}){
 const target=useMemo(()=>{
  const object=new THREE.Object3D();object.position.set(0,-.35,6);return object;
 },[]);
 return <group position={[x,-.06,.7]} rotation={[.16,0,0]}>
  <Tube radius={.072} length={.20} position={[0,0,0]} color="#172730"/>
  <mesh position={[0,0,.105]}><circleGeometry args={[.055,24]}/><meshStandardMaterial color="#effaff" emissive="#d4f2ff" emissiveIntensity={7} toneMapped={false}/></mesh>
  <mesh position={[0,0,.11]}><circleGeometry args={[.11,24]}/><meshBasicMaterial color="#bdeaff" transparent opacity={.12} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false}/></mesh>
  <primitive object={target}/>
  <spotLight position={[0,0,.13]} target={target} color="#d4f2ff" intensity={32} distance={10} angle={.38} penumbra={.7} decay={2}/>
  {/* A faint scattering cone makes the headlight visible in the water. */}
  <mesh position={[0,0,2.1]} rotation={[-Math.PI/2,0,0]}>
   <coneGeometry args={[1.05,4,32,1,true]}/>
   <shaderMaterial transparent depthWrite={false} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} vertexShader="varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}" fragmentShader="varying vec2 vUv; void main(){float fade=pow(vUv.y,2.0)*(1.0-smoothstep(.92,1.0,vUv.y));gl_FragColor=vec4(.65,.86,1.0,fade*.055);}"/>
  </mesh>
 </group>;
}

export default function RovBody(){
 return <group>
  {[-.65,.65].map(x=><group key={x}>
   <Plate x={x}/>
   <RoundedBox position={[x*.72,.45,-.02]} args={[.44,.3,1.64]} radius={.12} smoothness={4} castShadow receiveShadow><meshStandardMaterial color="#48adf0" roughness={.3} metalness={.06}/></RoundedBox>
   {/* Narrow molded cover seam, fasteners and recessed vent details. */}
   <mesh position={[x*.72,.602,-.15]}><boxGeometry args={[.40,.003,.009]}/><meshStandardMaterial color="#237bb1"/></mesh>
   {[-.56,.27,.58].map(z=><group key={z}>{[-.055,0,.055].map(dx=><mesh key={dx} position={[x*.72+dx,.601,z]}><boxGeometry args={[.014,.003,.06]}/><meshStandardMaterial color="#287ead" roughness={.6}/></mesh>)}</group>)}
   {[-.67,.68].map(z=><mesh key={z} position={[x,.3,z]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.019,.019,.045,8]}/><meshStandardMaterial color="#8c9b9f" metalness={.8} roughness={.3}/></mesh>)}
   <RoundedBox args={[.06,.065,1.65]} position={[x,-.42,0]} radius={.025} castShadow><meshStandardMaterial color="#121e25" roughness={.6}/></RoundedBox>
  </group>)}
  {[-.52,.5].map(z=><mesh key={z} position={[0,-.32,z]} castShadow><boxGeometry args={[1.3,.06,.09]}/><meshStandardMaterial color="#17262e" roughness={.5}/></mesh>)}
  <Tube radius={.16} length={1.1} position={[0,-.26,-.07]} color="#17262d"/>
  {/* Transparent pressure enclosure with visible electronics, not an opaque drum. */}
  <mesh rotation={[Math.PI/2,0,0]} position={[0,.17,-.04]}><cylinderGeometry args={[.235,.235,1.22,48,1,true]}/><meshPhysicalMaterial color="#c6e5ec" transparent opacity={.21} roughness={.08} metalness={.05} depthWrite={false} side={THREE.DoubleSide}/></mesh>
  {[-.65,.56].map(z=><group key={z}>
   <Tube radius={.25} length={.065} position={[0,.17,z]} color="#26373e"/>
   <mesh position={[0,.17,z]}><torusGeometry args={[.215,.018,8,40]}/><meshStandardMaterial color="#10191f" roughness={.6}/></mesh>
   {Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return <mesh key={i} position={[Math.cos(a)*.224,.17+Math.sin(a)*.224,z+.04]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.012,.012,.015,6]}/><meshStandardMaterial color="#86989f" metalness={.8} roughness={.3}/></mesh>;})}
  </group>)}
  <mesh position={[0,.17,.57]} rotation={[Math.PI/2,0,0]}><sphereGeometry args={[.218,32,20,0,Math.PI*2,0,Math.PI/2]}/><meshPhysicalMaterial color="#91b8c8" transparent opacity={.32} roughness={.06} metalness={.15} depthWrite={false}/></mesh>
  <Tube radius={.085} length={.12} position={[0,.17,.67]} color="#131e25"/>
  <mesh position={[0,.17,.736]}><circleGeometry args={[.065,24]}/><meshPhysicalMaterial color="#102d43" metalness={.6} roughness={.08}/></mesh>
  {[-.32,.04,.35].map((z,i)=><group key={z}>
   <mesh position={[0,.13,z]}><boxGeometry args={[.31,.035,.22]}/><meshStandardMaterial color={i===1?"#244f65":"#236d59"} roughness={.65}/></mesh>
   <mesh position={[0,.16,z]}><boxGeometry args={[.10,.035,.095]}/><meshStandardMaterial color="#212b32" metalness={.2}/></mesh>
   {[-.12,.12].map(x=><mesh key={x} position={[x,.17,z]}><boxGeometry args={[.035,.035,.14]}/><meshStandardMaterial color="#ac9a64" metalness={.6}/></mesh>)}
  </group>)}
  {[-.70,.70].map(x=><Headlight key={x} x={x}/>)}
 </group>;
}
