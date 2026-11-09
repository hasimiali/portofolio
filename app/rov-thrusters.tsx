"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";

// Reference: BlueROV2 / ArduSub Vectored (not Vectored_6DOF).
// Four 45-degree horizontal units + two vertical units. Local +Z is forward.
// Each axis is the direction of positive thrust, not the propeller wash.
export const thrusterLayout = [
 {position:[-.82,-.13,.48],axis:[Math.SQRT1_2,0,Math.SQRT1_2],hand:1},
 {position:[.82,-.13,.48],axis:[-Math.SQRT1_2,0,Math.SQRT1_2],hand:-1},
 {position:[-.82,-.13,-.48],axis:[-Math.SQRT1_2,0,Math.SQRT1_2],hand:-1},
 {position:[.82,-.13,-.48],axis:[Math.SQRT1_2,0,Math.SQRT1_2],hand:1},
 {position:[-.85,.16,0],axis:[0,1,0],hand:1},
 {position:[.85,.16,0],axis:[0,1,0],hand:-1},
] as const;

export function mixThrusters(surge:number,sway:number,heave:number,yaw:number){
 const values=thrusterLayout.map(({position:p,axis:a})=>{
  // Y component of r x F sets the yaw contribution.
  const yawArm=p[2]*a[0]-p[0]*a[2];
  return surge*a[2]+sway*a[0]+heave*a[1]+yaw*yawArm;
 });
 const maximum=Math.max(1,...values.map(Math.abs));
 return values.map(v=>v/maximum);
}

function Thruster({index,commands}:{index:number;commands:RefObject<number[]>}){
 const config=thrusterLayout[index];
 const rotor=useRef<THREE.Group>(null);
 const quaternion=useMemo(()=>new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,1),new THREE.Vector3(...config.axis)),[config]);
 const duct=useMemo(()=>{
  // Rounded annular duct: open intake/outlet, with a wall thickness, not a cage.
  const profile=[[.17,-.17],[.185,-.19],[.206,-.175],[.213,-.12],[.213,.12],[.206,.175],[.185,.19],[.17,.17],[.167,.1],[.167,-.1],[.17,-.17]];
  return new THREE.LatheGeometry(profile.map(([r,z])=>new THREE.Vector2(r,z)),32);
 },[]);
 const blade=useMemo(()=>{
  const s=new THREE.Shape();s.moveTo(.035,-.018);s.bezierCurveTo(.075,-.032,.15,-.016,.16,.025);s.bezierCurveTo(.145,.05,.09,.048,.035,.015);s.closePath();
  const g=new THREE.ExtrudeGeometry(s,{depth:.009,bevelEnabled:true,bevelSize:.003,bevelThickness:.002,bevelSegments:1,steps:1});
  // Pitch the blade about its radial axis. Opposite-handed propellers are mirrored.
  g.rotateX(config.hand*.32);return g;
 },[config.hand]);
 const cable=useMemo(()=>{
  const [x,y,z]=config.position;
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(x,y,z),new THREE.Vector3(x*.8,y+.04,z*.8),new THREE.Vector3(x*.6,.05,-.32)]),12,.009,5,false);
 },[config]);
 useEffect(()=>()=>{duct.dispose();blade.dispose();cable.dispose();},[duct,blade,cable]);
 useFrame((_,dt)=>{if(rotor.current)rotor.current.rotation.z+=Math.min(dt,.05)*commands.current[index]*config.hand*34;});
 return <group>
  <mesh position={[config.position[0]*.79,config.position[1],config.position[2]]} castShadow><boxGeometry args={[.27,.055,.10]}/><meshStandardMaterial color="#60757b" metalness={.65} roughness={.35}/></mesh>
  <mesh geometry={cable}><meshStandardMaterial color="#15262c" roughness={.8}/></mesh>
  <group position={[...config.position]} quaternion={quaternion}>
   <mesh geometry={duct} rotation={[Math.PI/2,0,0]} castShadow receiveShadow><meshStandardMaterial color="#192e36" metalness={.15} roughness={.43}/></mesh>
   <mesh rotation={[Math.PI/2,0,0]} castShadow><cylinderGeometry args={[.048,.057,.17,20]}/><meshStandardMaterial color="#2a3d45" metalness={.45} roughness={.3}/></mesh>
   {[0,1,2].map(i=><group key={i} rotation={[0,0,i*Math.PI*2/3]}><mesh position={[.105,0,-.065]} castShadow><boxGeometry args={[.13,.014,.07]}/><meshStandardMaterial color="#2a3d45" metalness={.3} roughness={.4}/></mesh></group>)}
   <group ref={rotor} position={[0,0,.045]}>{[0,1,2].map(i=><mesh key={i} geometry={blade} rotation={[0,0,i*Math.PI*2/3]} castShadow><meshStandardMaterial color="#b2a67d" metalness={.2} roughness={.38}/></mesh>)}</group>
   <mesh position={[0,0,.09]}><sphereGeometry args={[.049,16,8]}/><meshStandardMaterial color="#384b52" metalness={.5} roughness={.32}/></mesh>
  </group>
 </group>;
}

export default function RovThrusters({commands}:{commands:RefObject<number[]>}){
 return <group>{thrusterLayout.map((_,i)=><Thruster key={i} index={i} commands={commands}/>)}</group>;
}
