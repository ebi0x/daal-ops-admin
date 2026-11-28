/* From Uiverse.io by Valeron-T - https://uiverse.io/Valeron-T/happy-wolverine-36
MIT License, Copyright (c) mrhyddenn, Valeron-T (Valeron )
From Uiverse.io by andrew-manzyk - https://uiverse.io/andrew-manzyk/young-walrus-64
MIT License, Copyright (c) andrew-manzyk (Andrew Manzyk)
From Uiverse.io by Vosoone - https://uiverse.io/Vosoone/jolly-sheep-54
MIT License, Copyright (c) Vosoone (Vosoone)
From Uiverse.io by fanishah - https://uiverse.io/fanishah/bitter-dragonfly-93
MIT License, Copyright (c) fanishah (fattah) */
"use client";
import {useId} from "react";
import styles from "./daal-loader.module.css";
type Kind="radar"|"ai"|"browser"|"wave"|"skeleton"|"processing"|"login";
export function DaalLoader({kind="wave",inline=false,label="در حال بارگذاری…"}:{kind?:Kind;inline?:boolean;label?:string}){
 const id=useId().replace(/[^a-zA-Z0-9_-]/g,""); const mask=`daal-mask-${id}`;
 const clips={skeleton:"skeleton",processing:"processing",login:"login"};
 return <span className={`${styles.wrap} ${inline?styles.inline:""}`} role="status" aria-label={label}>
 <span className={styles.visual} aria-hidden="true">
 {kind==="radar"?<span className={styles.radar}><span className={styles.sweep}/>{Array.from({length:5},(_,i)=><span key={i} className={styles.dot}/>)}</span>:
 kind==="ai"?<span className={styles.ai}><svg width="100" height="100" viewBox="0 0 100 100"><defs><mask id={mask} className={styles.mask}><polygon points="0,0 100,0 100,100 0,100" fill="black"/><polygon points="25,25 75,25 50,75" fill="white"/><polygon points="50,25 75,75 25,75" fill="white"/>{Array.from({length:3},(_,i)=><polygon key={i} points="35,35 65,35 50,65" fill="white"/>)}</mask></defs></svg><span className={styles.aiBox} style={{mask:`url(#${mask})`,WebkitMask:`url(#${mask})`}}/></span>:
 kind==="browser"?<svg className={styles.browser} viewBox="0 0 900 900" preserveAspectRatio="xMidYMid meet"><defs>{[[250,120,100,200],[650,120,800,300],[250,380,400,400],[650,120,500,100]].map(([x1,y1,x2,y2],i)=><linearGradient key={i} id={`daal-trace-${id}-${i}`} x1={x1} y1={y1} x2={x2} y2={y2} gradientUnits="userSpaceOnUse"><stop offset="0%" stopColor="#00ccff"/><stop offset="100%" stopColor="#00ccff" stopOpacity=".5"/></linearGradient>)}</defs><g className={styles.grid}>{Array.from({length:17},(_,i)=><line key={i} x1={i*100} y1="0" x2={i*100} y2="100%"/>)}{Array.from({length:8},(_,i)=><line key={i} x1="0" y1={(i+1)*100} x2="100%" y2={(i+1)*100}/>)}</g><g transform="translate(0,200)"><rect x="250" y="120" width="400" height="260" rx="8" className={styles.frame}/><rect x="250" y="120" width="400" height="30" rx="8" fill="#1a1a1a"/><text x="294" y="140" textAnchor="middle" className={styles.browserText}>Loading...</text>{[[270,160,360,20],[270,190,200,15],[270,215,300,15],[270,240,360,90],[270,340,180,20]].map(([x,y,width,height],i)=><rect key={i} x={x} y={y} width={width} height={height} rx="4" className={styles.skeletonRect}/>)}</g><g transform="translate(0,200)">{["M100 300 H250 V120","M800 200 H650 V380","M400 520 V380 H250","M500 50 V120 H650"].map((d,i)=><path key={i} d={d} className={styles.trace} stroke={`url(#daal-trace-${id}-${i})`}/>)}</g></svg>:
 kind==="wave"?<span className={styles.waveGroup}>{Array.from({length:10},(_,i)=><span key={i} className={styles.wave} style={{animationDelay:`${i/10}s`}}/>)}</span>:
 <video className={`${styles.video} ${kind==="skeleton"?styles.skeletonVideo:""}`} src={`/daal-loaders/${clips[kind]}.mp4`} autoPlay muted loop playsInline preload="auto" disablePictureInPicture tabIndex={-1}/>}
 </span>{!inline&&<span className={styles.label}>{label}</span>}</span>;
}
export function DaalLoadingPage({kind}:{kind:Kind}){return <div className={styles.page}><DaalLoader kind={kind}/></div>}
