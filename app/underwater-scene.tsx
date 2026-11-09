"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useGLTF, Environment, Lightformer } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import RovThrusters, { mixThrusters } from "./rov-thrusters";
import RovBody from "./rov-body";

export type SceneControls={mode:number;onMode:(n:number)=>void;paused:boolean;reduced:boolean;visible:boolean;reset:number;pointer:RefObject<{x:number;y:number}>;target:RefObject<{x:number;y:number}|null>;onInspect:()=>void;onReady:()=>void;onWaypoint:()=>void};

function Station({controls,mobile}:{controls:SceneControls;mobile:boolean}){
 const {scene}=useGLTF("/models/station.glb");
 useEffect(()=>{scene.traverse(o=>{if(o instanceof THREE.Mesh){o.castShadow=true;o.receiveShadow=true;}});},[scene]);
 function select(e:ThreeEvent<MouseEvent>){
  const name=e.object.name;
  const mode=name.startsWith("software")?0:name.startsWith("intelligence")?1:name.startsWith("embedded")?2:null;
  if(mode!==null){e.stopPropagation();controls.onMode(mode);}
 }
 return <primitive object={scene} position={[mobile?3:5.1,-2,-.8]} rotation={[0,-.5,0]} scale={mobile?1.18:1.38} onClick={select}/>;
}

function Rov({controls,mobile}:{controls:SceneControls;mobile:boolean}){
 const group=useRef<THREE.Group>(null);
 const elapsed=useRef(0);
 const desired=useMemo(()=>new THREE.Vector3(),[]);
 const heading=useRef(-.5);
 const commands=useRef([0,0,0,0,0,0]);
  const velocity=useMemo(()=>new THREE.Vector3(),[]);
  const idleOffset=useMemo(()=>new THREE.Vector3(),[]);
  const idle=useRef(0);
  const idleTime=useRef(0);
  const lastInteraction=useRef(0);
  const previousTarget=useRef<{x:number;y:number}|null>(null);
 useEffect(()=>{elapsed.current=0;heading.current=-.5;velocity.set(0,0,0);idleOffset.set(0,0,0);idle.current=0;idleTime.current=0;commands.current.fill(0);if(group.current){group.current.position.set(mobile?.2:1.1,.7,1);group.current.rotation.set(0,-.5,0);}},[controls.reset,mobile,velocity,idleOffset]);
  useFrame((_,delta)=>{
   if(!group.current)return;
   const dt=Math.min(delta,.05);
    if(controls.paused||!controls.visible)commands.current.fill(0);
   if(!controls.paused&&controls.visible){
    // Remove last frame's visual hover before calculating navigation.
    group.current.position.sub(idleOffset);
    idleOffset.set(0,0,0);
   elapsed.current+=dt;
    const t=elapsed.current;
    let target=controls.target.current;
    if(target!==previousTarget.current){previousTarget.current=target;lastInteraction.current=t;}
    if(target&&t-lastInteraction.current>=6){controls.target.current=null;previousTarget.current=null;target=null;}
     desired.set(target?.x??(mobile?.2:1.6)+Math.sin(t*.19)*(mobile?1.35:2.4),target?.y??.7+Math.sin(t*.33)*.45,target?1:1+Math.cos(t*.19)*.2);
    const dx=desired.x-group.current.position.x;
    const dz=desired.z-group.current.position.z;
    const dy=desired.y-group.current.position.y;
    if(Math.abs(dx)>.06)heading.current=Math.atan2(dx,Math.max(.3,Math.abs(dx)*.3,dz));
    const turn=THREE.MathUtils.euclideanModulo(heading.current-group.current.rotation.y+Math.PI,Math.PI*2)-Math.PI;
    group.current.rotation.y+=turn*(1-Math.exp(-dt*3));
     // A vectored ROV remains level; it does not bank like an aircraft.
     const yaw=group.current.rotation.y;
     const surge=THREE.MathUtils.clamp((dx*Math.sin(yaw)+dz*Math.cos(yaw))*.8,-1,1);
     const sway=THREE.MathUtils.clamp((dx*Math.cos(yaw)-dz*Math.sin(yaw))*.8,-1,1);
     const heave=THREE.MathUtils.clamp(dy*.85,-.7,.7);
     const mixed=mixThrusters(surge,sway,heave,THREE.MathUtils.clamp(turn*.65,-.65,.65));
     mixed.forEach((v,i)=>{commands.current[i]=THREE.MathUtils.damp(commands.current[i],v,4,dt);});
     const acceleration=1-Math.exp(-dt*2);
     velocity.lerp(desired.sub(group.current.position).clampLength(0,.85),acceleration);
     group.current.position.addScaledVector(velocity,dt);
     group.current.rotation.z=THREE.MathUtils.damp(group.current.rotation.z,0,3,dt);
     const settled=Math.hypot(dx,dy,dz)<.18;
     idle.current=THREE.MathUtils.damp(idle.current,settled?1:0,2,dt);
     idleTime.current+=dt;
     const h=idleTime.current;
     // Gentle station-keeping drift, not a large looping swim.
     idleOffset.set(Math.sin(h*.43)*.045,Math.sin(h*.8)*.055,Math.sin(h*.36)*.025).multiplyScalar(idle.current);
     group.current.position.add(idleOffset);
     group.current.rotation.x=THREE.MathUtils.damp(group.current.rotation.x,Math.sin(h*.65)*.018*idle.current,2,dt);
     group.current.rotation.z+=Math.sin(h*.53)*.012*idle.current*(1-Math.exp(-dt*3));
   }
 });
 return <>
  <group ref={group} position={[1.1,.7,1]} onClick={e=>{e.stopPropagation();controls.onInspect();}}><RovBody/><RovThrusters commands={commands}/></group>
 </>;
}

function Snow({still}:{still:boolean}){
 const ref=useRef<THREE.Points>(null);
 const positions=useMemo(()=>{const a=new Float32Array(120*3);for(let i=0;i<120;i++){a[i*3]=Math.sin(i*127.1)*12;a[i*3+1]=Math.sin(i*311.7)*6;a[i*3+2]=Math.cos(i*71.9)*8-3;}return a;},[]);
 useFrame((_,dt)=>{if(ref.current&&!still)ref.current.rotation.y+=Math.min(dt,.05)*.006;});
  return <points ref={ref}><bufferGeometry><bufferAttribute attach="attributes-position" args={[positions,3]}/></bufferGeometry><pointsMaterial color="#b3cbd1" size={.025} transparent opacity={.32} depthWrite={false}/></points>;
}

function Seabed({y,still}:{y:number;still:boolean}){
 const time=useMemo(()=>({value:0}),[]);
 const material=useMemo(()=>{
  const m=new THREE.MeshStandardMaterial({color:"#28484b",roughness:1});
  m.onBeforeCompile=shader=>{
   shader.uniforms.waterTime=time;
   shader.vertexShader="varying vec3 seabedPosition;\n"+shader.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nseabedPosition = position;");
   shader.fragmentShader="uniform float waterTime; varying vec3 seabedPosition;\n"+shader.fragmentShader;
   shader.fragmentShader=shader.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
    vec2 p = seabedPosition.xy;
    float grain = fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453);
    float ripples = sin(p.x*7.0+sin(p.y*1.8)*0.8)*0.035;
    diffuseColor.rgb *= 0.88 + grain*0.16 + ripples;
   `).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
    vec2 q = seabedPosition.xy * 3.6;
    float a = sin(q.x+sin(q.y+waterTime*.22)) + sin(q.y*1.2+sin(q.x-waterTime*.18));
    float b = sin(q.x*.72-q.y*.8+waterTime*.16);
    float caustic = pow(max(0.0, 1.0-abs(a+b)*1.9), 9.0);
    totalEmissiveRadiance += vec3(0.13,0.32,0.34)*caustic*0.12;
   `);
  };
  return m;
 },[time]);
 useFrame((_,dt)=>{if(!still)time.value+=Math.min(dt,.05);});
 useEffect(()=>()=>material.dispose(),[material]);
 return <mesh rotation={[-Math.PI/2,0,0]} position={[0,y,0]} receiveShadow material={material}><planeGeometry args={[150,150]}/></mesh>;
}

function WaterRays({still}:{still:boolean}){
 const uniforms=useMemo(()=>({time:{value:0}}),[]);
 useFrame((_,dt)=>{if(!still)uniforms.time.value+=Math.min(dt,.05);});
 return <group position={[3,3,-4]} rotation={[0,0,-.22]}>{[0,1,2,3].map(i=><mesh key={i} position={[(i-1.5)*2,0,-i*.5]}>
  <planeGeometry args={[1.4+i*.15,16]}/>
  <shaderMaterial transparent depthWrite={false} blending={THREE.AdditiveBlending} uniforms={uniforms} vertexShader="varying vec2 vUv; void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}" fragmentShader="varying vec2 vUv; uniform float time; void main(){float edge=pow(sin(vUv.x*3.14159),3.0);float fade=smoothstep(0.0,.45,vUv.y)*(1.0-smoothstep(.88,1.0,vUv.y));float drift=.8+.2*sin(time*.25+vUv.y*5.0);gl_FragColor=vec4(.32,.65,.73,edge*fade*drift*.065);}"/>
 </mesh>)}</group>;
}

function World({controls}:{controls:SceneControls}){
 const {camera,size,invalidate}=useThree();const mobile=size.width<700;
 useEffect(()=>{camera.position.set(mobile?1.8:0,3.2,mobile?24:12.7);camera.lookAt(mobile?1.8:0,mobile?1.8:0,0);camera.updateProjectionMatrix();invalidate();},[camera,mobile,invalidate]);
 useEffect(()=>{controls.onReady();invalidate();},[controls.onReady,invalidate]);
 useFrame((_,dt)=>{
  if(!controls.reduced&&!controls.paused&&controls.visible){camera.position.x=THREE.MathUtils.damp(camera.position.x,(mobile?1.8:0)+controls.pointer.current.x*.12,2,Math.min(dt,.05));camera.lookAt(mobile?1.8:0,mobile?1.8:0,0);}
 });
  function guide(e:ThreeEvent<MouseEvent>){e.stopPropagation();if(controls.reduced)return;controls.target.current={x:THREE.MathUtils.clamp(e.point.x,-4.5,5),y:THREE.MathUtils.clamp(e.point.y+(mobile?1.2:0),-.65,2)};controls.onWaypoint();}
 return <>
   {/* Match optical depth to the portrait camera's longer viewing distance. */}
   <color attach="background" args={["#082b38"]}/><fogExp2 attach="fog" args={["#082b38",mobile?.034:.065]}/>
  <ambientLight intensity={.3} color="#8cbacb"/>
  <hemisphereLight args={["#a6d4e4","#122c35",1.1]}/>
  <directionalLight position={[-3,8,5]} color="#b7deeb" intensity={3.5} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={8} shadow-camera-bottom={-8} shadow-normalBias={.025} shadow-bias={-.0002}/>
  <directionalLight position={[5,4,-3]} color="#60a5b9" intensity={2}/>
  <Environment resolution={128} frames={1} environmentIntensity={.65}><Lightformer position={[-4,6,4]} scale={[8,5,1]} intensity={3} color="#d3e4e9"/><Lightformer position={[5,3,-4]} rotation={[0,Math.PI,0]} scale={[5,6,1]} intensity={2} color="#78b9bc"/></Environment>
  <mesh position={[0,0,1]} onClick={guide}><planeGeometry args={[80,40]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
  <group position={mobile?[0,-1.2,0]:[0,0,0]}>
    <Station controls={controls} mobile={mobile}/><Rov controls={controls} mobile={mobile}/>
  </group>
  <Seabed y={mobile?-3.22:-2.02} still={controls.paused||controls.reduced||!controls.visible}/>
  <WaterRays still={controls.paused||controls.reduced||!controls.visible}/>
  <Snow still={controls.paused||controls.reduced||!controls.visible}/>
 </>;
}

export default function UnderwaterScene(controls:SceneControls){
 return <Canvas shadows="percentage" camera={{position:[0,3.2,12.7],fov:40,near:.1,far:100}} dpr={[1,1.5]} frameloop={!controls.visible||controls.reduced||controls.paused?"demand":"always"} gl={{antialias:true,alpha:false,powerPreference:"low-power"}} style={{touchAction:"pan-y"}} onCreated={({gl})=>{gl.toneMapping=THREE.ACESFilmicToneMapping;gl.toneMappingExposure=1;}}><Suspense fallback={null}><World controls={controls}/></Suspense></Canvas>;
}
