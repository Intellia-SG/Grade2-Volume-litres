import { useState, useEffect, useRef, useCallback } from 'react';
import { speak, narrate, stopNarration, sounds } from './utils/audio.js';
import {
  introNarration, wonderNarration, wonderDiscoverNarration,
  storyNarration, sim1Narration, sim2Narration, sim3Narration,
  worldIntroNarration, questionNarration, correctNarration,
  wrongNarration, worldCompleteNarration, reflectIntroNarration,
  reflectCorrectNarration, reflectWrongNarration, certificateNarration,
} from './utils/narration.js';

// ── Data ───────────────────────────────────────────
const rI = (a,b) => Math.floor(Math.random()*(b-a+1))+a;
const pick = arr => arr[rI(0,arr.length-1)];
const shuf = arr => [...arr].sort(()=>Math.random()-.5);
const NAMES = ["Wei Ming"];
const HELPERS = ["Captain Marina", "Ocean Spirit"];
const CTRS  = ["bucket","jug","pot","fish tank","watering can","barrel","bottle"];
function mkDistr(ans,lo=1,hi=20,n=3){
  const s=new Set([ans-2,ans-1,ans+1,ans+2].filter(x=>x>=lo&&x<=hi&&x!==ans));
  while(s.size<n){const r=rI(lo,hi);if(r!==ans)s.add(r);}
  return shuf([...s].slice(0,n));
}
const READ_QS=[
  (a)=>`🔍 Can you crack the code? The measuring jug is showing a secret number of <strong>litres</strong> — what does it say?`,
  (a)=>`🧜 Captain Marina needs to know! How many <strong>litres</strong> does this magical jug hold right now?`,
  (a)=>`👀 Detective time! A mysterious jug is filled with ocean water. What <strong>volume</strong> does it show?`,
  (a)=>`🌊 The sea spirits filled this jug for Wei Ming to read. How many <strong>litres</strong> are inside?`,
  (a)=>`⚗️ Scientist challenge! Look closely at the jug markings — what is the exact <strong>volume in litres</strong>?`,
  (a)=>`🎯 Sharpen your eyes! This enchanted measuring jug is holding a special amount. Can you read it?`,
  (a)=>`💡 Here's a puzzle from the deep ocean — what <strong>volume</strong> does this jug display in litres?`,
  (a)=>`🐠 Wei Ming found a filled jug! How many <strong>litres</strong> did they pour in?`,
  (a)=>`🌟 Only a true Water Guardian can read this! How many <strong>litres</strong> is the jug showing?`,
  (a)=>`🔮 This glowing ocean jug holds a mystery amount. Your job: figure out how many <strong>litres</strong>!`,
];
const CMP_QS=[
  (a,b)=>`🤔 Think carefully! Container A holds <strong>${a} litres</strong> and Container B holds <strong>${b} litres</strong>. Which one holds MORE?`,
  (a,b)=>`⚔️ Two containers go head-to-head! A has <strong>${a} litres</strong>, B has <strong>${b} litres</strong>. Which champion holds MORE?`,
  (a,b)=>`🐋 Wei Ming is choosing a container to store water. A holds <strong>${a}L</strong>, B holds <strong>${b}L</strong> — which should Wei Ming pick for MORE water?`,
  (a,b)=>`🏆 Container battle! With <strong>${a} litres</strong> in A and <strong>${b} litres</strong> in B, which container is the BIGGER winner?`,
  (a,b)=>`🌊 Aquaria is flooding! Container A holds <strong>${a} litres</strong> and B holds <strong>${b} litres</strong> — which container catches MORE water?`,
  (a,b)=>`🔬 Science experiment time! If A has <strong>${a}L</strong> and B has <strong>${b}L</strong>, which vessel holds the GREATER <strong>volume</strong>?`,
  (a,b)=>`🐙 The Deep Cavern octopus asks: Container A = <strong>${a}L</strong>, Container B = <strong>${b}L</strong> — which one holds MORE?`,
  (a,b)=>`🎲 Riddle from Captain Marina: A holds <strong>${a} litres</strong>, B holds <strong>${b} litres</strong>. Which container is FULLER?`,
  (a,b)=>`💧 Water Guardian Wei Ming, decide! A has <strong>${a}L</strong>, B has <strong>${b}L</strong> — which one holds the MOST ocean water?`,
  (a,b)=>`🌟 Quick! A = <strong>${a}L</strong>, B = <strong>${b}L</strong> — grab the container with MORE <strong>capacity</strong>!`,
];
const ADD_QS=[
  (n1,n2,a,b,c)=>`🌊 <strong>${n1}</strong> poured <strong>${a} litres</strong> into a ${c}. Then ${n2} splashed in <strong>${b} more litres</strong>! What is the total water now?`,
  (n1,n2,a,b,c)=>`🐬 Splash! <strong>${n1}</strong> added <strong>${a} litres</strong> to the ${c} and ${n2} tipped in <strong>${b} more</strong>. How many litres are there altogether?`,
  (n1,n2,a,b,c)=>`🧪 Experiment alert! <strong>${n1}</strong> poured <strong>${a}L</strong> and ${n2} poured <strong>${b}L</strong> into the same ${c}. What is the combined <strong>volume</strong>?`,
  (n1,n2,a,b,c)=>`🏄 <strong>${n1}</strong> and ${n2} are filling a ${c} together — <strong>${a} litres</strong> plus <strong>${b} more litres</strong>. Can you find the total?`,
  (n1,n2,a,b,c)=>`🌟 Two helpers, one mission! <strong>${n1}</strong> adds <strong>${a}L</strong>, then ${n2} adds <strong>${b}L</strong> to the ${c}. What is the grand total?`,
  (n1,n2,a,b,c)=>`💦 Teamwork! <strong>${n1}</strong> poured <strong>${a} litres</strong> and ${n2} contributed <strong>${b} more litres</strong> into the ${c}. How many litres in total?`,
  (n1,n2,a,b,c)=>`🐠 Ocean pooling! <strong>${n1}</strong> brought <strong>${a}L</strong> and ${n2} brought <strong>${b}L</strong>. Both went into the ${c}. What is the sum?`,
  (n1,n2,a,b,c)=>`⭐ Super challenge! <strong>${n1}</strong> fills <strong>${a} litres</strong>, ${n2} fills <strong>${b} more</strong> into the ${c}. What volume did they make together?`,
  (n1,n2,a,b,c)=>`🎯 Adding mission! The ${c} starts with <strong>${a} litres</strong> from <strong>${n1}</strong>. ${n2} pours in <strong>${b} extra litres</strong>. What is the new total?`,
  (n1,n2,a,b,c)=>`🔮 Mystery total! <strong>${n1}</strong> poured <strong>${a}L</strong> and ${n2} added <strong>${b}L</strong> to the magical ${c}. How many litres are inside now?`,
];
const SUB_QS=[
  (n,tot,u,c,v)=>`😱 Oh no! <strong>${n}</strong> had <strong>${tot} litres</strong> in the ${c} but accidentally ${v} <strong>${u} litres</strong>. How many litres remain?`,
  (n,tot,u,c,v)=>`🌊 Disaster struck! <strong>${n}</strong> had <strong>${tot}L</strong> in the ${c} and ${v} <strong>${u}L</strong>. Quick — how many litres are left?`,
  (n,tot,u,c,v)=>`🤔 Can you save the water? <strong>${n}</strong> started with <strong>${tot} litres</strong> in the ${c} and ${v} <strong>${u} litres</strong>. What is left?`,
  (n,tot,u,c,v)=>`🐙 The Drought Shadow struck! <strong>${n}</strong>'s ${c} had <strong>${tot}L</strong> but ${v} <strong>${u}L</strong>. How much water survived?`,
  (n,tot,u,c,v)=>`💧 Water emergency! <strong>${n}</strong> had <strong>${tot} litres</strong> but ${v} <strong>${u} litres</strong> from the ${c}. How many litres remain?`,
  (n,tot,u,c,v)=>`🎯 Maths rescue! <strong>${n}</strong> had <strong>${tot}L</strong> in the ${c} and ${v} <strong>${u}L</strong>. What volume is still there?`,
  (n,tot,u,c,v)=>`🔍 Investigate this! <strong>${n}</strong>'s ${c} contained <strong>${tot} litres</strong>. After ${v} <strong>${u} litres</strong>, what is left inside?`,
  (n,tot,u,c,v)=>`⚡ Fast! <strong>${n}</strong> had <strong>${tot}L</strong> in the ${c}, then ${v} <strong>${u}L</strong>. What is the remaining <strong>volume</strong>?`,
  (n,tot,u,c,v)=>`🌟 Detective challenge! <strong>${n}</strong> started with <strong>${tot} litres</strong> in the ${c} and ${v} <strong>${u}L</strong>. How much is still there?`,
  (n,tot,u,c,v)=>`🐬 Ocean mission! <strong>${n}</strong> had <strong>${tot} litres</strong> in the ${c} but ${v} <strong>${u} litres</strong>. How many litres are left to save Aquaria?`,
];
function genQ(type){
  if(type==='READ'){const a=rI(1,9);const qFn=pick(READ_QS);return{q:qFn(a),vis:{t:'jug',L:a,max:10},ans:a,opts:shuf([a,...mkDistr(a,1,12)]),hint:`Count the markings from the bottom up — each line is 1 litre! 🔢`};}
  if(type==='CMP'){const a=rI(1,12);let b=rI(1,12);while(b===a)b=rI(1,12);const big=a>b?`Container A (${a}L)`:`Container B (${b}L)`;const sml=a<b?`Container A (${a}L)`:`Container B (${b}L)`;const qFn=pick(CMP_QS);return{q:qFn(a,b),vis:{t:'cmp',a,b},ans:big,opts:shuf([big,sml,'They are equal','Cannot tell']),hint:`Remember: the bigger number = more water! Which number is larger? 🔢`};}
  if(type==='ADD'){const a=rI(1,7),b=rI(1,8-a),ans=a+b;const n1="Wei Ming",n2=pick(HELPERS),c=pick(CTRS);const qFn=pick(ADD_QS);return{q:qFn(n1,n2,a,b,c),vis:{t:'add',a,b,ans},ans,opts:shuf([ans,...mkDistr(ans,2,18)]),hint:`Add the two amounts together: ${a} + ${b} = ? 💡`};}
  if(type==='SUB'){const tot=rI(5,12),u=rI(1,tot-1),ans=tot-u;const n="Wei Ming",c=pick(CTRS),v=pick(['spilled','used','poured out']);const qFn=pick(SUB_QS);return{q:qFn(n,tot,u,c,v),vis:{t:'sub',tot,u,ans},ans,opts:shuf([ans,...mkDistr(ans,1,tot)]),hint:`Subtract the amount lost: ${tot} − ${u} = ? 💡`};}
  return genQ(['READ','CMP','ADD','SUB'][rI(0,3)]);
}
function genWQs(type){return Array.from({length:20},()=>genQ(type==='MIX'?['READ','CMP','ADD','SUB'][rI(0,3)]:type));}

const WORLDS=[
  {id:0,name:"Tide Pool",    icon:"🌊",color:"#00b8d4",desc:"Reading measurements",qt:"READ"},
  {id:1,name:"Coral Reef",   icon:"🪸",color:"#ff6b6b",desc:"Comparing volumes",   qt:"CMP"},
  {id:2,name:"Open Ocean",   icon:"🐬",color:"#4caf50",desc:"Adding volumes",       qt:"ADD"},
  {id:3,name:"Deep Caverns", icon:"🐙",color:"#7c4dff",desc:"Subtracting volumes",  qt:"SUB"},
  {id:4,name:"Heart of Aquaria",icon:"🏰",color:"#ffc107",desc:"Mixed challenges",  qt:"MIX"},
];
const STORY=[
  {title:"The Ocean Crisis",txt:"Welcome to Aquaria! A magical ocean world where all life depends on water. A mysterious Drought Shadow has been draining the seas. Captain Marina and <strong>Wei Ming</strong> need YOUR help! Use your knowledge of <strong>volume</strong> to restore the waters.",hl:'"Volume is our only hope!"',mascot:"Let us dive in! 🌊",ic:"🌊"},
  {title:"What is Volume?",txt:"<strong>Volume</strong> is the amount of liquid that fills a container. When <strong>Wei Ming</strong> fills a glass, they are adding volume. When a container is completely full, it holds its maximum <strong>capacity</strong>. Different containers hold different amounts!",hl:'"Volume = how much liquid fits inside"',mascot:"It fills the space! 💧",ic:"🫙"},
  {title:"The Litre Unit",txt:"We measure volume in <strong>litres</strong>, written as <strong>L</strong>. One litre is about the same as a standard water bottle. A large bucket holds about 10 litres. A bathtub holds about 150 litres. <strong>Litres</strong> help us compare amounts!",hl:'"1 standard water bottle = 1 litre (L)"',mascot:"L is for litre! 📏",ic:"🧴"},
  {title:"Reading Measurements",txt:"A measuring jug has markings on the side. Each mark shows a volume in <strong>litres</strong>. To read the volume, look where the water surface meets the scale. Read the nearest mark — that is your measurement!",hl:'"Find the water line, read the scale mark!"',mascot:"Look carefully! 👀",ic:"⚗️"},
  {title:"More, Less or Equal?",txt:"We can compare volumes! If Container A holds <strong>6 litres</strong> and Container B holds <strong>4 litres</strong>, then A holds MORE than B (6L > 4L). Use greater than, less than, and equal to when comparing!",hl:'"6L > 4L > 2L — ordered by volume!"',mascot:"Compare and sort! ⚖️",ic:"⚖️"},
  {title:"Ready for Action!",txt:"Now <strong>Wei Ming</strong> knows all about volume in litres! You can measure, compare, add, and subtract volumes. Time to practise your skills. Help Captain Marina restore the waters of Aquaria by completing the 20 challenges ahead!",hl:'"Water Guardian — your mission begins!"',mascot:"You are ready! 🚀",ic:"🚀"},
];
const WONDER=[
  {q:"<strong>Volume</strong> is the amount of liquid that fills a container.",sub:"When a jug is full, it holds its maximum volume. When it is empty, it holds nothing at all.",em:"🐠"},
  {q:"We measure volume in <strong>litres</strong>, written as the letter L.",sub:"One litre is about the same as a standard water bottle. That is our benchmark!",em:"🫙"},
  {q:"We can compare volumes using <strong>more than</strong>, <strong>less than</strong>, or <strong>equal to</strong>.",sub:"If Container A holds 6 litres and Container B holds 4 litres, then A holds more than B. We write this as 6L is greater than 4L.",em:"🛁"},
];
const REFLECT=[
  {q:"A bucket holds 8 litres and already has 5 litres in it. How much MORE can it hold?",opts:[{t:"3 litres — subtract 5 from 8",ok:true},{t:"13 litres — add 8 and 5",ok:false},{t:"5 litres — the amount already in it",ok:false}],hint:"Subtract the current water (5L) from total capacity (8L)!"},
  {q:"Which tells us Container A holds MORE water than Container B?",opts:[{t:"A > B — A is greater than B",ok:true},{t:"A < B — A is less than B",ok:false},{t:"A = B — they are equal",ok:false}],hint:"Greater than (>) means larger volume!"},
  {q:"Wei Ming fills a jug with 4 litres then pours in 3 more. How many litres are in the jug now?",opts:[{t:"7 litres",ok:true},{t:"1 litre",ok:false},{t:"12 litres",ok:false}],hint:"Add the initial 4 litres and the 3 extra litres: 4 + 3 = ?" },
];
const JOURNEY=[{icon:"🔍",label:"Wonder"},{icon:"📖",label:"Story"},{icon:"🧪",label:"Simulate"},{icon:"🎮",label:"Practice"},{icon:"📓",label:"Reflect"}];
const PHASES=['intro','wonder','story','simulate','play','reflect'];

// ── Shared Components ──────────────────────────────
function FloatingDroplets(){
  const items = [
    { text: "187", left: "5%", top: "45%", size: "2.8rem", rot: "-20deg" },
    { text: "2", left: "12%", top: "25%", size: "2.2rem", rot: "15deg" },
    { text: "100", left: "10%", top: "70%", size: "3rem", rot: "-10deg" },
    { text: "64", left: "55%", top: "82%", size: "3.2rem", rot: "25deg" },
    { text: "81", left: "84%", top: "78%", size: "3.5rem", rot: "-15deg" },
    { text: "142", left: "88%", top: "52%", size: "2.9rem", rot: "20deg" },
    { text: "5", left: "72%", top: "22%", size: "2.5rem", rot: "-25deg" },
    { text: "12L", left: "30%", top: "15%", size: "2.4rem", rot: "10deg" },
    { text: "💧", left: "20%", top: "80%", size: "2rem", rot: "0deg" },
    { text: "🌊", left: "78%", top: "35%", size: "2.2rem", rot: "0deg" },
  ];
  return(
    <div className="drops">
      {items.map((it, i) => (
        <span
          key={i}
          className="drop-num"
          style={{
            position: 'absolute',
            left: it.left,
            top: it.top,
            fontSize: it.size,
            transform: `rotate(${it.rot})`,
            color: 'rgba(255, 255, 255, 0.05)',
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            userSelect: 'none',
            pointerEvents: 'none',
            animation: `float3 ${3 + (i % 3)}s ease-in-out infinite alternate`
          }}
        >
          {it.text}
        </span>
      ))}
    </div>
  );
}

function WaterJug({L=0,max=10,h=180,w=88,scale=true,showVolText=false}){
  const pct=Math.min(100,Math.max(0,(L/max)*100));
  const ticks=Array.from({length:max},(_,i)=>i+1);
  return(
    <div className="jug-wrap">
      <div className="jug-body" style={{width:w,height:h}}>
        <div className="water-fill" style={{height:`${pct}%`}}>
          {L>0&&<div className="water-wave"/>}
        </div>
        {scale&&ticks.map(l=>(
          <div key={l} className="tick" style={{bottom:`${(l/max)*100}%`,width:l%5===0?13:8}}/>
        ))}
        {L>0&&pct>12&&showVolText&&(
          <div className="jug-vol" style={{fontSize:w>80?'1.25rem':'.95rem'}}>{L}L</div>
        )}
      </div>
      {scale&&(
        <div style={{position:'relative',height:h,minWidth:20}}>
          {ticks.filter(l=>l%2===0||max<=5).map(l=>(
            <div key={l} className="scale-label" style={{bottom:`${(l/max)*100}%`}}>{l}L</div>
          ))}
        </div>
      )}
    </div>
  );
}

function QVisual({v}){
  if(!v)return null;
  if(v.t==='jug')return<div style={{display:'flex',justifyContent:'center',margin:'12px 0'}}><WaterJug L={v.L} max={v.max||10} h={180} w={100}/></div>;
  if(v.t==='cmp')return(
    <div style={{display:'flex',justifyContent:'center',gap:24,margin:'12px 0',alignItems:'flex-end',flexWrap:'wrap'}}>
      <div style={{textAlign:'center'}}><WaterJug L={v.a} max={Math.max(v.a,v.b)+2} h={150} w={76} scale={false}/>
        <p style={{fontFamily:'var(--fd)',fontWeight:700,color:'var(--gold)',marginTop:6}}>A — {v.a}L</p></div>
      <div style={{textAlign:'center'}}><WaterJug L={v.b} max={Math.max(v.a,v.b)+2} h={150} w={76} scale={false}/>
        <p style={{fontFamily:'var(--fd)',fontWeight:700,color:'var(--purple-light)',marginTop:6}}>B — {v.b}L</p></div>
    </div>
  );
  if(v.t==='add')return(
    <div style={{display:'flex',justifyContent:'center',gap:10,margin:'12px 0',alignItems:'flex-end',flexWrap:'wrap'}}>
      <WaterJug L={v.a} max={v.ans+2} h={140} w={66} scale={false}/>
      <span style={{fontFamily:'var(--fd)',fontSize:'1.7rem',color:'var(--purple-light)',alignSelf:'center'}}>+</span>
      <WaterJug L={v.b} max={v.ans+2} h={140} w={66} scale={false}/>
      <span style={{fontFamily:'var(--fd)',fontSize:'1.7rem',color:'var(--gold)',alignSelf:'center'}}>=?</span>
    </div>
  );
  if(v.t==='sub')return(
    <div style={{display:'flex',justifyContent:'center',gap:10,margin:'12px 0',alignItems:'flex-end',flexWrap:'wrap'}}>
      <WaterJug L={v.tot} max={v.tot+2} h={140} w={66} scale={false}/>
      <span style={{fontFamily:'var(--fd)',fontSize:'1.7rem',color:'var(--color-error)',alignSelf:'center'}}>−</span>
      <WaterJug L={v.u} max={v.tot+2} h={140} w={66} scale={false}/>
      <span style={{fontFamily:'var(--fd)',fontSize:'1.7rem',color:'var(--gold)',alignSelf:'center'}}>=?</span>
    </div>
  );
  return null;
}

// ── Intro ──────────────────────────────────────────
function IntroScreen({onStart,audio}){
  const [show,setShow]=useState(false);
  const nr=useRef(null);
  useEffect(()=>{const t=setTimeout(()=>setShow(true),120);return()=>clearTimeout(t);},[]);
  useEffect(()=>{if(show&&audio)nr.current=narrate(introNarration(),true);return()=>nr.current?.cancel();},[show,audio]);

  const cards = [
    { id: 'wonder', icon: '🧐', title: 'Wonder', sub: 'A math mystery!' },
    { id: 'story', icon: '📖', title: 'Story', sub: 'The aqua adventure' },
    { id: 'simulate', icon: '🧪', title: 'Simulate', sub: '4 Station Sandbox' },
    { id: 'play', icon: '🎮', title: 'Practice', sub: '100 challenges' },
    { id: 'reflect', icon: '📓', title: 'Reflect', sub: 'Quiz & review' },
  ];

  return(
    <div className="home-hero-container" style={{opacity:show?1:0, transition: 'opacity 0.4s ease'}}>
      {/* Top Grade Badge */}
      <div className="hero-grade-badge">
        ✨ Grade 2 Math
      </div>

      {/* Hero Titles */}
      <h1 className="hero-main-title">
        Volume in Litres
      </h1>
      <h2 className="hero-subtitle">
        Measuring, Comparing & Capacity Sense!
      </h2>

      {/* Description Box */}
      <div className="hero-desc-box">
        Let's master measuring, estimating, comparing, and solving volume in litres! 🌊
      </div>

      {/* 5 Mode / Station Cards Grid */}
      <div className="hero-cards-grid">
        {cards.map((c) => (
          <div
            key={c.id}
            className="hero-mode-card"
            onClick={() => {
              nr.current?.cancel();
              stopNarration();
              onStart(c.id);
            }}
          >
            <div className="hero-card-icon">{c.icon}</div>
            <div className="hero-card-title">{c.title}</div>
            <div className="hero-card-sub">{c.sub}</div>
          </div>
        ))}
      </div>

      {/* Action Button */}
      <button
        className="hero-start-btn"
        onClick={() => {
          nr.current?.cancel();
          stopNarration();
          onStart('wonder');
        }}
      >
        🚀 Begin Your Journey!
      </button>

      {/* Bottom Feature Badges */}
      <div className="hero-feature-pills">
        <div className="feature-pill">
          <span className="pill-icon">🎯</span> 100 Questions
        </div>
        <div className="feature-pill">
          <span className="pill-icon">🧮</span> Volume in Litres
        </div>
        <div className="feature-pill">
          <span className="pill-icon">🏆</span> Badges & XP
        </div>
      </div>
    </div>
  );
}

// ── Wonder ─────────────────────────────────────────
function WonderPhase({onDone,audio}){
  const [wq]=useState(()=>WONDER[rI(0,WONDER.length-1)]);
  const [show,setShow]=useState(false);
  const nr=useRef(null);
  useEffect(()=>{const t=setTimeout(()=>setShow(true),300);return()=>clearTimeout(t);},[]);
  useEffect(()=>{
    if(show&&audio)nr.current=narrate(wonderNarration(wq.q,wq.sub),true);
    return()=>nr.current?.cancel();
  },[show,audio,wq]);
  const discover=()=>{
    nr.current?.cancel();stopNarration();
    if(audio){const n=narrate(wonderDiscoverNarration(),true);n.promise.then(()=>onDone());}
    else setTimeout(()=>onDone(),300);
  };
  return(
    <div className="wonder-screen" style={{opacity:show?1:0, transition:'opacity 0.4s ease'}}>
      <div className="wonder-orb">?</div>
      <div className="mascot-row">
        <div className="mascot think">🧜</div>
        <div className="bubble">Hmm… <strong>Wei Ming</strong> is wondering… 🤔</div>
      </div>
      <div className="glass-card wonder-card">
        <div className="wonder-emoji">{wq.em}</div>
        <h2 className="wonder-question" dangerouslySetInnerHTML={{ __html: wq.q }} />
        <p className="wonder-subtext" dangerouslySetInnerHTML={{ __html: wq.sub }} />
      </div>
      <button className="btn btn-primary" onClick={discover}>
        ✨ Let's Discover! ✨
      </button>
    </div>
  );
}

// ── Story ──────────────────────────────────────────
function StoryPhase({onDone,audio}){
  const [si,setSi]=useState(0);
  const [txtV,setTxtV]=useState(false);
  const [anim,setAnim]=useState(false);
  const nr=useRef(null);
  const s=STORY[si];const isLast=si===STORY.length-1;
  useEffect(()=>{setTxtV(false);const t=setTimeout(()=>setTxtV(true),120);return()=>clearTimeout(t);},[si]);
  useEffect(()=>{
    if(txtV&&audio){stopNarration();nr.current=narrate(storyNarration(si),true);}
    return()=>nr.current?.cancel();
  },[txtV,si,audio]);
  const go=(dir)=>{
    if(anim)return;nr.current?.cancel();stopNarration();setAnim(true);
    setTimeout(()=>{
      if(dir>0&&isLast)onDone();
      else setSi(i=>Math.max(0,Math.min(STORY.length-1,i+dir)));
      setAnim(false);
    },320);
  };
  return(
    <div className="story-screen" style={{opacity:anim?0.5:1, transform: anim?'scale(0.98)':'scale(1)', transition: 'all 0.28s ease'}}>
      <div className="glass-card story-card">
        <div className="story-image-placeholder" style={{ position: 'relative', overflow: 'hidden', height: '250px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img
            src={`/images/im${si + 1}.png`}
            alt={s.title}
            style={{ width: '100%', height: '100%', objectFit: 'fill' }}
            onError={(e) => {
              e.target.style.display = 'none';
              const fallback = e.target.parentElement.querySelector('.story-image-placeholder-icon');
              if (fallback) fallback.style.display = 'block';
            }}
          />
          <span className="story-image-placeholder-icon" style={{animation: 'float3 3s ease-in-out infinite', display: 'none'}}>{s.ic}</span>
        </div>
        <div className="story-content">
          <h2 className="story-title" style={{color:'var(--gold)'}}>{s.title}</h2>
          <p className="story-body" dangerouslySetInnerHTML={{ __html: s.txt }} style={{opacity:txtV?1:0, transform:txtV?'translateY(0)':'translateY(8px)', transition:'all 0.4s ease'}} />
          <div className="story-highlight">
            <span>✨ {s.hl} ✨</span>
          </div>
          <div style={{display:'flex',alignItems:'center',gap:9,marginTop:8}}>
            <div className="mascot" style={{fontSize: '2rem'}}>🧜</div>
            <div className="bubble" style={{fontSize:'.76rem',padding:'7px 12px',maxWidth:180}}>{s.mascot}</div>
          </div>
        </div>
        <div className="story-nav">
          <button className="btn btn-outline btn-sm" onClick={()=>go(-1)} disabled={si===0}>← Back</button>
          <div className="story-dots">
            {STORY.map((_,i)=>(
              <button key={i} className={`story-dot ${i===si?'active':''}`} onClick={()=>go(i - si)}/>
            ))}
          </div>
          <button className={`btn btn-sm ${isLast?'btn-green':'btn-primary'}`} onClick={()=>go(1)}>
            {isLast?"🚀 Explore!":'Next →'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Simulate ───────────────────────────────────────
function Station1({audio,onNext}){
  const [goal]=useState(()=>rI(3,7));
  const [poured,setPoured]=useState(0);
  const [done,setDone]=useState(false);
  const [round,setRound]=useState(0);
  const nr=useRef(null);
  useEffect(()=>{setPoured(0);setDone(false);if(audio)nr.current=narrate(sim1Narration(goal),true);return()=>nr.current?.cancel();},[round,audio,goal]);
  const pour=()=>{
    if(done)return;sounds.pour();const np=poured+1;setPoured(np);
    if(np===goal){setDone(true);sounds.badge();nr.current?.cancel();if(audio)narrate([{t:`You poured ${goal} litres! Perfect!`,s:'celebration',p:0}],true);}
  };
  return(
    <div style={{textAlign:'center'}}>
      <h3 style={{fontFamily:'var(--fd)',fontSize:'1.15rem',color:'var(--text-s)',marginBottom:6}}>💧 Pour the Water</h3>
      <p style={{color:'var(--color-text-muted)',fontSize:'.9rem',marginBottom:16}}>Fill the container with exactly <strong style={{color:'var(--gold)',fontSize:'1.15rem'}}>{goal}</strong> litres. Each press adds 1 litre!</p>
      <div style={{display:'flex',justifyContent:'center',gap:28,alignItems:'flex-end',margin:'16px 0',flexWrap:'wrap'}}>
        <div style={{textAlign:'center'}}><WaterJug L={Math.max(0,10-poured)} max={10} h={155} w={75} scale={false}/><p style={{fontSize:'.72rem',color:'var(--color-text-muted)',marginTop:5}}>Source jug</p></div>
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:10}}>
          {!done&&<button className="btn btn-primary" onClick={pour}>💧 Pour 1L</button>}
          {done&&<div style={{fontSize:'2rem'}}>✅</div>}
          <div style={{fontFamily:'var(--fd)',fontSize:'.84rem',color:'var(--color-text-muted)'}}>{poured}/{goal}L</div>
        </div>
        <div style={{textAlign:'center'}}><WaterJug L={poured} max={goal} h={155} w={75}/><p style={{fontSize:'.72rem',color:'var(--color-text-muted)',marginTop:5}}>Target</p></div>
      </div>
      {done&&(
        <div style={{animation:'slideUp .4s ease'}}>
          <p style={{fontFamily:'var(--fd)',color:'var(--gold)',fontSize:'1.05rem',marginBottom:12}}>🎉 {poured} litres — exactly right!</p>
          <button className={`btn ${round<2?'btn-outline':'btn-primary'}`} onClick={()=>round<2?setRound(r=>r+1):(nr.current?.cancel(),stopNarration(),onNext())}>
            {round<2?'Try Another →':'Next Station →'}
          </button>
        </div>
      )}
      <p style={{marginTop:14,fontSize:'.76rem',color:'var(--color-text-muted)'}}>Round {Math.min(round+1,3)} / 3</p>
    </div>
  );
}
function Station2({audio,onNext}){
  const [lvl,setLvl]=useState(()=>rI(1,9));
  const [opts,setOpts]=useState([]);
  const [sel,setSel]=useState(null);
  const [ans,setAns]=useState(false);
  const [round,setRound]=useState(0);
  const nr=useRef(null);
  useEffect(()=>{const l=rI(1,9);setLvl(l);setSel(null);setAns(false);setOpts(shuf([l,...mkDistr(l,1,12)]));if(audio)nr.current=narrate(sim2Narration(),true);return()=>nr.current?.cancel();},[round,audio]);
  const choose=(o)=>{
    if(ans)return;setSel(o);setAns(true);
    if(o===lvl){sounds.correct();if(audio)narrate([{t:`Yes! That is ${lvl} litres!`,s:'celebration',p:0}],true);}
    else sounds.wrong();
  };
  return(
    <div style={{textAlign:'center'}}>
      <h3 style={{fontFamily:'var(--fd)',fontSize:'1.15rem',color:'var(--text-s)',marginBottom:6}}>⚗️ Read the Jug</h3>
      <p style={{color:'var(--color-text-muted)',fontSize:'.9rem',marginBottom:12}}>How many litres are in the jug? Tap the correct answer!</p>
      <div style={{display:'flex',justifyContent:'center',margin:'14px 0'}}><WaterJug L={lvl} max={10} h={190} w={96}/></div>
      <div className="options-grid" style={{maxWidth:360,margin:'0 auto'}}>
        {opts.map((o,i)=><button key={i} className={`option-btn ${!ans?'':o===lvl?'correct':sel===o?'wrong':'disabled'}`} onClick={()=>choose(o)}>{o} litres</button>)}
      </div>
      {ans&&(
        <div style={{marginTop:14,animation:'slideUp .4s ease'}}>
          <p style={{color:sel===lvl?'var(--color-accent)':'var(--color-error)',fontFamily:'var(--fd)',marginBottom:12}}>
            {sel===lvl?`✅ Correct! The jug shows ${lvl} litres.`:`❌ The answer is ${lvl} litres.`}
          </p>
          <button className={`btn ${round<2?'btn-outline':'btn-primary'}`} onClick={()=>round<2?setRound(r=>r+1):(nr.current?.cancel(),stopNarration(),onNext())}>
            {round<2?'Try Another →':'Next Station →'}
          </button>
        </div>
      )}
      <p style={{marginTop:14,fontSize:'.76rem',color:'var(--color-text-muted)'}}>Round {Math.min(round+1,3)} / 3</p>
    </div>
  );
}
function Station3({audio,onDone}){
  const isAdd=useRef(Math.random()>.4);
  const [a]=useState(()=>rI(2,7));
  const [b]=useState(()=>isAdd.current?rI(1,5):rI(1,a-1));
  const [inp,setInp]=useState('');
  const [done,setDone]=useState(false);
  const [round,setRound]=useState(0);
  const nr=useRef(null);
  const tot=isAdd.current?a+b:a-b;
  useEffect(()=>{if(audio)nr.current=narrate(sim3Narration(a,isAdd.current?'+':'-',b),true);return()=>nr.current?.cancel();},[round,audio]);
  const onNum=(n)=>{
    if(done)return;const nv=inp+n;setInp(nv);sounds.click();
    if(parseInt(nv)===tot){setDone(true);sounds.badge();nr.current?.cancel();if(audio)narrate([{t:`Yes! ${a} ${isAdd.current?'plus':'minus'} ${b} equals ${tot}!`,s:'celebration',p:0}],true);}
    else if(nv.length>=String(tot).length){sounds.wrong();setTimeout(()=>setInp(''),420);}
  };
  return(
    <div style={{textAlign:'center'}}>
      <h3 style={{fontFamily:'var(--fd)',fontSize:'1.15rem',color:'var(--text-s)',marginBottom:6}}>📝 Number Sentence</h3>
      <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:10,fontFamily:'var(--fd)',
        fontSize:'2rem',fontWeight:600,margin:'18px 0',flexWrap:'wrap'}}>
        <span>{a}</span>
        <span style={{color:'var(--purple-light)'}}>{isAdd.current?'+':'−'}</span>
        <span>{b}</span>
        <span style={{color:'var(--gold)'}}>＝</span>
        <div style={{width:58,height:58,border:`3px ${done?'solid':'dashed'} ${done?'var(--color-accent)':'var(--gold)'}`,
          borderRadius:'var(--radius-md)',display:'flex',alignItems:'center',justifyContent:'center',
          color:done?'var(--color-accent)':'var(--gold)',background:done?'rgba(0,230,118,.15)':'rgba(255,193,7,.04)',transition:'all .3s'}}>
          {inp||(done?tot:'?')}
        </div>
        <span style={{color:'var(--color-text-muted)',fontSize:'1.3rem'}}>L</span>
      </div>
      {!done&&<div className="num-pad">
        {[1,2,3,4,5,6,7,8,9,0].map(n=><button key={n} className="num-k" onClick={()=>onNum(String(n))}>{n}</button>)}
        <button className="clr-k" onClick={()=>setInp('')}>Clear</button>
      </div>}
      {done&&(
        <div style={{marginTop:18,animation:'bounceIn .4s ease'}}>
          {round<2?<button className="btn btn-outline" onClick={()=>setRound(r=>r+1)}>Try Another →</button>
            :<button className="btn btn-primary btn-lg" onClick={()=>{nr.current?.cancel();stopNarration();onDone();}}>🎉 Complete Simulation!</button>}
        </div>
      )}
      <p style={{marginTop:22,fontSize:'.76rem',color:'var(--color-text-muted)'}}>Round {Math.min(round+1,3)} / 3</p>
    </div>
  );
}

function SimulatePhase({onDone,audio}){
  const [station,setStation]=useState(0);
  const [jL,setJL]=useState(4);
  const [cA,setCA]=useState(6);
  const [cB,setCB]=useState(4);
  const [addA,setAddA]=useState(3);
  const [addB,setAddB]=useState(2);
  const [subTot,setSubTot]=useState(8);
  const [subSub,setSubSub]=useState(3);
  const [anim,setAnim]=useState(false);

  useEffect(()=>{
    if(audio){
      stopNarration();
      const textMap = [
        "Station 1: Reading Litres! Pour water into the jug and observe the level.",
        "Station 2: Comparing Volume! Which container holds more litres?",
        "Station 3: Adding Litres! Combine water from two containers.",
        "Station 4: Subtracting Litres! Pour water out to find remaining volume."
      ];
      speak(textMap[station], true);
    }
    return()=>stopNarration();
  },[station,audio]);

  const STATIONS=[
    {name:"1. Read Litres",ic:"⚗️",desc:"Pour water into the jug and read the line mark!"},
    {name:"2. Compare",   ic:"⚖️",desc:"Which container holds MORE litres?"},
    {name:"3. Add L",     ic:"➕",desc:"Add two volumes together!"},
    {name:"4. Subtract L",ic:"➖",desc:"Subtract poured volume from total!"},
  ];

  return(
    <div className="simulate-screen" style={{width: '100%', opacity:anim?0.6:1, transition:'opacity .25s ease'}}>
      <div className="station-tabs" style={{display:'flex',gap:10,justify:'center',marginBottom:14,flexWrap:'wrap'}}>
        {STATIONS.map((st,i)=>(
          <button key={i} onClick={()=>{setAnim(true);setTimeout(()=>{setStation(i);setAnim(false);},200);}}
            className={`btn btn-sm ${station===i?'btn-primary':'btn-outline'}`}
            style={{padding:'9px 20px',fontSize:'.95rem',fontWeight:800}}>
            {st.ic} {st.name}
          </button>
        ))}
      </div>
      <div className="glass-card simulate-card" style={{maxWidth:780,textAlign:'center'}}>
        <div style={{display:'inline-block',background:'rgba(255,193,7,0.14)',border:'1.5px solid rgba(255,193,7,0.35)',borderRadius:'999px',padding:'5px 16px',fontSize:'.85rem',fontFamily:'var(--fd)',fontWeight:800,color:'var(--gold)',marginBottom:10}}>
          INTERACTIVE LAB
        </div>
        <p style={{fontSize:'1.18rem',fontWeight:800,marginBottom:18,color:'#ffffff'}}>{STATIONS[station].desc}</p>
        
        {station===0&&(
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:18}}>
            <WaterJug L={jL} max={10} h={230} w={130} showVolText={true}/>
            <div style={{fontSize:'1.55rem',fontFamily:'var(--fd)',fontWeight:800,color:'var(--gold)'}}>
              Volume = <strong>{jL} Litres (L)</strong>
            </div>
            <div style={{display:'flex',gap:12,justify:'center',flexWrap:'wrap'}}>
              <button className="btn btn-outline" style={{padding:'10px 22px',fontSize:'1.05rem'}} onClick={()=>{sounds.pour();setJL(l=>Math.max(0,l-1));}} disabled={jL<=0}>− 1L</button>
              <button className="btn btn-outline" style={{padding:'10px 22px',fontSize:'1.05rem'}} onClick={()=>{sounds.pour();setJL(l=>Math.min(10,l+1));}} disabled={jL>=10}>+ 1L</button>
              <button className="btn btn-primary" style={{padding:'10px 24px',fontSize:'1.05rem'}} onClick={()=>{sounds.pour();setJL(rI(1,10));}}>🎲 Random Fill</button>
            </div>
          </div>
        )}

        {station===1&&(
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:16}}>
            <div style={{display:'flex',gap:32,alignItems:'flex-end',justify:'center',flexWrap:'wrap'}}>
              <div style={{textAlign:'center'}}>
                <WaterJug L={cA} max={10} h={195} w={105} scale={false}/>
                <p style={{fontFamily:'var(--fd)',fontSize:'1.2rem',fontWeight:800,color:'var(--gold)',marginTop:8}}>A: <strong>{cA}L</strong></p>
              </div>
              <div style={{fontFamily:'var(--fd)',fontSize:'2.5rem',fontWeight:800,color:cA>cB?'var(--gold)':cA<cB?'var(--purple-light)':'#fff',alignSelf:'center'}}>
                {cA>cB?'>':cA<cB?'<':'='}
              </div>
              <div style={{textAlign:'center'}}>
                <WaterJug L={cB} max={10} h={195} w={105} scale={false}/>
                <p style={{fontFamily:'var(--fd)',fontSize:'1.2rem',fontWeight:800,color:'var(--purple-light)',marginTop:8}}>B: <strong>{cB}L</strong></p>
              </div>
            </div>
            <div style={{fontSize:'1.35rem',fontFamily:'var(--fd)',fontWeight:800,color:cA>cB?'var(--gold)':'var(--purple-light)',marginTop:6}}>
              {cA>cB?`Container A holds MORE (${cA}L > ${cB}L)`:cA<cB?`Container B holds MORE (${cB}L > ${cA}L)`:'Both containers are EQUAL!'}
            </div>
            <div style={{display:'flex',gap:10,justify:'center',flexWrap:'wrap'}}>
              <button className="btn btn-primary" style={{padding:'10px 24px',fontSize:'1.05rem'}} onClick={()=>{sounds.click();setCA(rI(1,10));setCB(rI(1,10));}}>🎲 New Pair</button>
            </div>
          </div>
        )}

        {station===2&&(
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:16}}>
            <div style={{display:'flex',gap:16,alignItems:'flex-end',justify:'center',flexWrap:'wrap'}}>
              <WaterJug L={addA} max={12} h={175} w={90} scale={false}/>
              <span style={{fontFamily:'var(--fd)',fontSize:'2.2rem',fontWeight:800,color:'var(--purple-light)',alignSelf:'center'}}>+</span>
              <WaterJug L={addB} max={12} h={175} w={90} scale={false}/>
              <span style={{fontFamily:'var(--fd)',fontSize:'2.2rem',fontWeight:800,color:'var(--gold)',alignSelf:'center'}}>=</span>
              <WaterJug L={addA+addB} max={12} h={200} w={105} scale={false}/>
            </div>
            <div style={{fontSize:'1.45rem',fontFamily:'var(--fd)',fontWeight:800,color:'var(--gold)'}}>
              <strong>{addA}L + {addB}L = {addA+addB} Litres</strong>
            </div>
            <div style={{display:'flex',gap:10,justify:'center',flexWrap:'wrap'}}>
              <button className="btn btn-primary" style={{padding:'10px 24px',fontSize:'1.05rem'}} onClick={()=>{sounds.pour();setAddA(rI(1,5));setAddB(rI(1,6));}}>🎲 Change Volume</button>
            </div>
          </div>
        )}

        {station===3&&(
          <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:16}}>
            <div style={{display:'flex',gap:16,alignItems:'flex-end',justify:'center',flexWrap:'wrap'}}>
              <WaterJug L={subTot} max={12} h={190} w={95} scale={false}/>
              <span style={{fontFamily:'var(--fd)',fontSize:'2.2rem',fontWeight:800,color:'var(--color-error)',alignSelf:'center'}}>−</span>
              <WaterJug L={subSub} max={12} h={175} w={90} scale={false}/>
              <span style={{fontFamily:'var(--fd)',fontSize:'2.2rem',fontWeight:800,color:'var(--gold)',alignSelf:'center'}}>=</span>
              <WaterJug L={Math.max(0,subTot-subSub)} max={12} h={190} w={95} scale={false}/>
            </div>
            <div style={{fontSize:'1.45rem',fontFamily:'var(--fd)',fontWeight:800,color:'var(--gold)'}}>
              <strong>{subTot}L − {subSub}L = {Math.max(0,subTot-subSub)} Litres remaining</strong>
            </div>
            <div style={{display:'flex',gap:10,justify:'center',flexWrap:'wrap'}}>
              <button className="btn btn-primary" style={{padding:'10px 24px',fontSize:'1.05rem'}} onClick={()=>{sounds.pour();const t=rI(5,10);setSubTot(t);setSubSub(rI(1,t-1));}}>🎲 Pour Water</button>
            </div>
          </div>
        )}

        <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:12,marginTop:22,borderTop:'1.5px solid rgba(255,255,255,0.14)',paddingTop:18,width:'100%',boxSizing:'border-box'}}>
          <button className="btn btn-outline btn-sm" style={{minWidth:'auto',padding:'9px 18px',fontSize:'.95rem',fontWeight:800}} onClick={()=>setStation(s=>Math.max(0,s-1))} disabled={station===0}>← Prev Lab</button>
          <span style={{fontSize:'1.05rem',color:'var(--gold)',fontFamily:'var(--fd)',fontWeight:800,whiteSpace:'nowrap',padding:'0 8px'}}>Station {station+1} of 4</span>
          {station<3 ? (
            <button className="btn btn-outline btn-sm" style={{minWidth:'auto',padding:'9px 18px',fontSize:'.95rem',fontWeight:800}} onClick={()=>setStation(s=>s+1)}>Next Lab →</button>
          ) : (
            <button className="btn btn-green btn-sm" style={{minWidth:'auto',padding:'9px 18px',fontSize:'.95rem',fontWeight:800}} onClick={onDone}>🎮 Practice Time! →</button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Play / Practice Phase ──────────────────────────
function PlayPhase({onDone,audio}){
  const [world,setWorld]=useState(-1);
  const [qs,setQs]=useState([]);
  const [qi,setQi]=useState(0);
  const [score,setScore]=useState(0);
  const scoreRef=useRef(0);
  const [lives,setLives]=useState(3);
  const [streak,setStreak]=useState(0);
  const [xp,setXp]=useState(0);
  const [wRes,setWRes]=useState({});
  const [wDone,setWDone]=useState(false);
  const [fb,setFb]=useState(null);
  const [conf,setConf]=useState([]);
  const [answered,setAnswered]=useState(false);
  const [selectedOpt,setSelectedOpt]=useState(null);
  const [xpPop,setXpPop]=useState(null);
  const [showHintModal,setShowHintModal]=useState(false);

  const q=qs[qi];

  useEffect(()=>{
    if(q&&!wDone&&!fb&&world>=0&&audio){
      stopNarration();
      const cleanQ = q.q.replace(/<[^>]*>/g, '');
      const t=setTimeout(()=>speak(cleanQ, true), 300);
      return()=>{clearTimeout(t);stopNarration();};
    }
  },[qi,world,audio,q,wDone,fb]);

  const startW=useCallback((wid)=>{
    stopNarration();setQs(genWQs(WORLDS[wid].qt));setWorld(wid);setQi(0);
    setScore(0);scoreRef.current=0;
    setLives(3);setStreak(0);setWDone(false);setFb(null);setAnswered(false);setSelectedOpt(null);
    if(audio)speak(`Entering ${WORLDS[wid].name}! Read each question carefully.`, true);
  },[audio]);

  const finishW=useCallback(()=>{
    const finalScore=scoreRef.current;
    const stars=finalScore>=16?3:finalScore>=12?2:finalScore>=8?1:0;
    sounds.badge();setWRes(p=>({...p,[world]:{score:finalScore,total:qs.length,stars}}));setWDone(true);stopNarration();
    setConf(Array.from({length:36},(_,i)=>({id:i,x:Math.random()*100,delay:Math.random()*1.5,
      c:['#ffc107','#00d4ff','#00c896','#ff6b6b','#7c4dff'][i%5],sz:5+Math.random()*8,dur:2+Math.random()*2})));
    if(audio)speak(`Fantastic work Wei Ming! You completed ${WORLDS[world].name} with ${finalScore} out of ${qs.length} correct!`, true);
  },[world,qs.length,audio]);

  const advance=useCallback(()=>{
    setFb(null);setAnswered(false);setSelectedOpt(null);setShowHintModal(false);
    if(qi+1<qs.length&&lives>0)setQi(i=>i+1);else finishW();
  },[qi,qs.length,lives,finishW]);

  const handleAns=useCallback((opt)=>{
    if(answered)return;setAnswered(true);setSelectedOpt(opt);stopNarration();
    const ok=String(opt)===String(q.ans);
    if(ok){
      const ns=streak+1,earned=ns>=4?15:10;
      setScore(s=>{scoreRef.current=s+1;return s+1;});setStreak(ns);setXp(x=>x+earned);sounds.correct();
      setXpPop(`+${earned} XP`);setTimeout(()=>setXpPop(null),1400);
      const positiveMsgs = ["Excellent job Wei Ming! 💧", "Fantastic Work! 🌊", "Spot on! 🌟", "Water Guardian answer! 🏆"];
      const chosenMsg = pick(positiveMsgs);
      setFb({type:'ok',msg:chosenMsg,sub:ns>=3?`🔥 ${ns} in a row!`:'Keep going!'});
      if(audio)speak("Fantastic! That is exactly right! Well done, Water Guardian!", true);
    }else{
      setStreak(0);setLives(l=>l-1);sounds.wrong();
      setFb({type:'err',msg:'Not quite…',sub:`The correct answer was: ${q.ans}`});
      if(audio)speak("Not quite — look carefully and try again. You can do it!", true);
    }
    setTimeout(advance,1900);
  },[answered,q,streak,audio,advance]);

  const backMap=()=>{stopNarration();setWorld(-1);setWDone(false);setFb(null);setSelectedOpt(null);};
  const allDone=()=>{
    stopNarration();
    const finalScore=scoreRef.current;
    const ts=Object.values(wRes).reduce((a,r)=>a+r.score,0)+finalScore;
    onDone({score:ts,xp,streak,worldResults:{...wRes,[world]:{score:finalScore,total:qs.length,stars:finalScore>=16?3:finalScore>=12?2:1}}});
  };

  if(world===-1){
    const allOk=WORLDS.every(w=>wRes[w.id]);
    return(
      <div className="play-screen" style={{width: '100%'}}>
        <div style={{textAlign:'center',marginBottom:16}}>
          <h2 style={{fontFamily:'var(--fd)',fontSize:'1.6rem',marginBottom:6,color:'var(--gold)'}}>🗺️ Ocean World Map</h2>
          <p style={{color:'var(--color-text-muted)',fontSize:'.9rem'}}>Choose your challenge, <strong>Wei Ming</strong>!</p>
          {Object.keys(wRes).length>0&&(
            <div style={{display:'inline-flex',gap:12,marginTop:10,background:'rgba(255,193,7,0.12)',
              border:'1px solid rgba(255,193,7,0.25)',borderRadius:'999px',padding:'6px 18px',fontSize:'.88rem',fontWeight:700}}>
              <span style={{color:'var(--gold)'}}>⭐ {Object.values(wRes).reduce((a,r)=>a+(r.stars||0),0)} stars</span>
              <span style={{color:'var(--purple-light)'}}>⚡ {xp} XP</span>
            </div>
          )}
        </div>
        <div className="world-grid">
          {WORLDS.map((w,i)=>{
            const res=wRes[w.id];const unlocked=i===0||wRes[WORLDS[i-1]?.id];
            return(
              <div key={w.id} onClick={()=>unlocked&&startW(w.id)}
                className={`world-card glass-card ${unlocked?'':'locked'}`}
                style={{
                  borderColor: unlocked ? (res ? 'var(--color-accent)' : w.color) : 'transparent',
                  opacity: unlocked ? 1 : 0.45,
                  cursor: unlocked ? 'pointer' : 'not-allowed'
                }}>
                <span className="world-emoji">{w.icon}</span>
                <div className="world-name">{w.name}</div>
                <div className="world-desc">{w.desc}</div>
                {res&&<div className="star-rating">{[1,2,3].map(s=><span key={s} className={s<=res.stars?'star-filled':'star-empty'}>⭐</span>)}</div>}
                {!unlocked&&<span style={{fontSize:'.9rem', marginTop: 6, display: 'block'}}>🔒 Locked</span>}
              </div>
            );
          })}
        </div>
        {allOk&&<button className="btn btn-green btn-lg" style={{marginTop:16,width:'100%',maxWidth:400}} onClick={allDone}>🏆 See Your Final Results!</button>}
      </div>
    );
  }

  if(wDone){
    const res=wRes[world]||{score,total:qs.length,stars:score>=16?3:score>=12?2:1};
    return(
      <div className="play-screen" style={{width: '100%'}}>
        <div className="confetti-wrap">{conf.map(p=><div key={p.id} className="conf" style={{left:`${p.x}%`,width:p.sz,height:p.sz,background:p.c,borderRadius:2,animationDuration:`${p.dur}s`,animationDelay:`${p.delay}s`}}/>)}</div>
        <div className="glass-card" style={{textAlign:'center',animation:'bounceIn 0.45s ease',position:'relative',zIndex:2, maxWidth: 440}}>
          <div style={{fontSize:'3.2rem',marginBottom:8}}>{WORLDS[world].icon}</div>
          <h2 style={{fontFamily:'var(--fd)',fontSize:'1.5rem',marginBottom:5,color:'var(--gold)'}}>{WORLDS[world].name} Complete!</h2>
          <p style={{fontFamily:'var(--fd)',fontSize:'1.8rem',fontWeight:800,color:'#ffffff',margin:'10px 0'}}>{res.score} / {res.total}</p>
          <div className="star-rating" style={{fontSize:'2rem',marginBottom:16}}>
            {[1,2,3].map((s,i)=><span key={s} className={s<=res.stars?'star-filled':'star-empty'} style={{animation:s<=res.stars?`bounceIn 0.4s ${i*0.12}s ease backwards`:'none'}}>⭐</span>)}
          </div>
          <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>
            <button className="btn btn-outline btn-sm" onClick={backMap}>← World Map</button>
            {world<WORLDS.length-1?<button className="btn btn-primary btn-sm" onClick={()=>startW(world+1)}>Next World →</button>
              :<button className="btn btn-green btn-sm" onClick={allDone}>🏆 Finish Module!</button>}
          </div>
        </div>
      </div>
    );
  }

  return(
    <div className="play-screen" style={{width: '100%', position: 'relative'}}>
      {xpPop&&<div className="xp-popup" style={{top:'80px',right:'20px'}}>{xpPop}</div>}
      
      {fb&& (
        <div className={`feedback-overlay ${fb.type === 'ok' ? 'correct' : 'wrong'}`}>
          <div className="feedback-content">
            <span className="feedback-emoji">{fb.type==='ok'?'💧':'🌊'}</span>
            <div className="feedback-message">{fb.msg}</div>
            <div style={{fontSize:'.95rem',color:'rgba(255,255,255,.85)', fontWeight: 600}}>{fb.sub}</div>
          </div>
        </div>
      )}

      {showHintModal && (
        <div className="modal-overlay" onClick={()=>setShowHintModal(false)}>
          <div className="modal-box glass-card" onClick={(e)=>e.stopPropagation()}>
            <div className="modal-title">💡 Hint for Wei Ming</div>
            <p className="modal-body" dangerouslySetInnerHTML={{__html: q?.hint || 'Look closely at the jug scale marks!'}} />
            <button className="btn btn-primary btn-sm" style={{marginTop: 16}} onClick={()=>setShowHintModal(false)}>
              Got it! 👍
            </button>
          </div>
        </div>
      )}

      <div className="hud" style={{marginBottom: 12}}>
        <div className="hud-item" style={{color:'var(--color-error)'}}>{Array(3).fill(0).map((_,i)=><span key={i} style={{opacity:i<lives?1:.18,fontSize:'1.1rem'}}>❤️</span>)}</div>
        <div className="hud-item" style={{color:'var(--purple-light)'}}>{WORLDS[world].name} · Q{qi+1}/{qs.length}</div>
        <div className="hud-item" style={{color:'var(--gold)'}}>⭐ {score}{streak>=3?` 🔥${streak}`:''}</div>
      </div>

      {q&& (
        <div className="glass-card question-card">
          <div style={{display:'flex',justifySpace:'between',alignItems:'center',marginBottom:12}}>
            <div className="topic-badge">{WORLDS[world].name}</div>
            <button
              className="btn btn-outline btn-sm"
              style={{padding:'4px 12px',fontSize:'.78rem',marginLeft:'auto'}}
              onClick={()=>{
                setShowHintModal(true);
                if(audio&&q?.hint) speak(`Hint: ${q.hint.replace(/<[^>]*>/g,'')}`, true);
              }}
            >
              💡 Hint
            </button>
          </div>

          <div className="question-text" dangerouslySetInnerHTML={{__html: q.q}} />
          
          <QVisual v={q.vis}/>
          
          <div className="options-grid">
            {q.opts.map((o,i)=>{
              const isCorrectOpt = String(o) === String(q.ans);
              const isSelected = String(o) === String(selectedOpt);
              let optClass = '';
              if (answered) {
                if (isCorrectOpt) {
                  optClass = 'correct';
                } else if (isSelected) {
                  optClass = 'wrong';
                } else {
                  optClass = 'disabled';
                }
              }
              return (
                <button
                  key={i}
                  className={`option-btn ${optClass}`}
                  onClick={()=>handleAns(o)}
                  disabled={answered}
                >
                  {typeof o === 'number' ? `${o} litres` : o}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Reflect Phase ──────────────────────────────────
function ReflectPhase({stats,onRestart,onHome,audio}){
  const [step,setStep]=useState(0);
  const [ti,setTi]=useState(0);
  const [tAns,setTAns]=useState(false);
  const [tOk,setTOk]=useState(0);
  const [conf,setConf]=useState([]);
  const [showHintModal,setShowHintModal]=useState(false);
  const nr=useRef(null);
  const {xp=0,streak=0,worldResults={}}=stats||{};
  const tq=Object.values(worldResults).reduce((a,r)=>a+(r.total||0),0);
  const ts=Object.values(worldResults).reduce((a,r)=>a+(r.score||0),0);
  const pct=tq>0?Math.round((ts/tq)*100):0;
  const tstars=Object.values(worldResults).reduce((a,r)=>a+(r.stars||0),0);

  useEffect(()=>{
    if(step===0&&audio){
      stopNarration();
      speak("Teach the mascot what you know about volume in litres!", true);
    }
    if(step===2){
      setConf(Array.from({length:36},(_,i)=>({id:i,x:Math.random()*100,delay:Math.random()*2,
        c:['#ffc107','#00d4ff','#00c896','#ff6b6b','#7c4dff'][i%5],sz:4+Math.random()*8,dur:2+Math.random()*3})));
      const certLines = certificateNarration(pct);
      if(audio && certLines[0]?.t) speak(certLines[0].t, true);
    }
    return()=>stopNarration();
  },[step,ti,audio,pct]);

  const teach=(opt)=>{
    if(tAns)return;setTAns(true);stopNarration();
    if(opt.ok){
      setTOk(c=>c+1);sounds.correct();
      if(audio)speak("Yes! You are a true teacher! Marina is impressed!", true);
    } else {
      sounds.wrong();
      if(audio)speak("Almost! The correct answer is shown. Keep going — you are doing great!", true);
    }
    setTimeout(()=>{setTAns(false);setShowHintModal(false);if(ti+1<REFLECT.length)setTi(i=>i+1);else setStep(1);},1600);
  };

  const FEELS=[
    {e:'😊',l:"I understand volume in litres!",c:'#00c896'},
    {e:'🙂',l:'I can measure and compare volumes!',c:'#ffc107'},
    {e:'😐',l:'I am still learning about litres.',c:'#00d4ff'},
  ];

  if(step===0){
    const rq=REFLECT[ti];
    return(
      <div className="reflect-screen" style={{width: '100%', position:'relative'}}>
        {showHintModal && (
          <div className="modal-overlay" onClick={()=>setShowHintModal(false)}>
            <div className="modal-box glass-card" onClick={(e)=>e.stopPropagation()}>
              <div className="modal-title">💡 Hint for Wei Ming</div>
              <p className="modal-body" dangerouslySetInnerHTML={{__html: rq?.hint || 'Review the volume definition!'}} />
              <button className="btn btn-primary btn-sm" style={{marginTop: 16}} onClick={()=>setShowHintModal(false)}>
                Got it! 👍
              </button>
            </div>
          </div>
        )}

        <div style={{textAlign:'center',marginBottom:12}}>
          <p style={{fontFamily:'var(--fd)',fontSize:'1.1rem',color:'var(--gold)',marginBottom:3}}>📓 Reflect</p>
          <p style={{fontSize:'.85rem',color:'var(--color-text-muted)'}}>Teach Captain Marina what <strong>Wei Ming</strong> learned!</p>
        </div>
        <div className="glass-card reflect-card">
          <div style={{display:'flex',alignItems:'flex-start',gap:11,marginBottom:14}}>
            <div className="mascot" style={{fontSize: '2rem'}}>🧜</div>
            <div className="bubble" style={{maxWidth:340,fontSize:'.85rem',padding:'9px 13px'}} dangerouslySetInnerHTML={{__html: rq.q}} />
          </div>

          <div style={{display:'flex',justifyContent:'flex-end',marginBottom:10}}>
            <button
              className="btn btn-outline btn-sm"
              style={{padding:'3px 10px',fontSize:'.75rem'}}
              onClick={()=>{
                setShowHintModal(true);
                if(audio&&rq?.hint) speak(`Hint: ${rq.hint.replace(/<[^>]*>/g,'')}`, true);
              }}
            >
              💡 Hint
            </button>
          </div>

          <div style={{display:'flex',flexDirection:'column',gap:9}}>
            {rq.opts.map((o,i)=>(
              <button key={i} onClick={()=>teach(o)} disabled={tAns}
                className={`option-btn ${tAns ? (o.ok ? 'correct' : 'disabled') : ''}`}
                style={{
                  textAlign:'left',padding:'13px 16px',minHeight: 'auto',
                  opacity:tAns&&!o.ok?.5:1
                }}>
                {o.t}
              </button>
            ))}
          </div>
          <div style={{display:'flex',gap:7,justifyContent:'center',marginTop:14}}>
            {REFLECT.map((_,i)=><div key={i} style={{width:9,height:9,borderRadius:'50%',transition:'all .3s',
              background:i===ti?'var(--gold)':i<ti?'var(--color-accent)':'rgba(255,255,255,.15)'}}/>)}
          </div>
        </div>
      </div>
    );
  }
  if(step===1){
    return(
      <div className="reflect-screen" style={{width: '100%'}}>
        <div className="glass-card reflect-card" style={{textAlign:'center', maxWidth: 460}}>
          <h3 style={{fontFamily:'var(--fd)',fontSize:'1.35rem',marginBottom:6, color: 'var(--gold)'}}>How does <strong>Wei Ming</strong> feel about volume in litres?</h3>
          <p style={{color:'var(--color-text-muted)',marginBottom:20,fontSize:'.9rem'}}>Be honest — every answer is great!</p>
          <div style={{display:'flex',flexDirection:'column',gap:10}}>
            {FEELS.map((f,i)=>(
              <button key={i} onClick={()=>{sounds.badge();setTimeout(()=>setStep(2),700);}}
                className="option-btn"
                style={{
                  padding:'14px 18px',
                  display:'flex',alignItems:'center',gap:13,textAlign:'left'
                }}>
                <span style={{fontSize:'1.8rem'}}>{f.e}</span>
                <span style={{fontFamily:'var(--fb)',fontSize:'.95rem'}}>{f.l}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }
  return(
    <div className="reflect-screen" style={{width: '100%', position:'relative'}}>
      <div className="confetti-wrap">{conf.map(p=><div key={p.id} className="conf" style={{left:`${p.x}%`,width:p.sz,height:p.sz,background:p.c,borderRadius:2,animationDuration:`${p.dur}s`,animationDelay:`${p.delay}s`}}/>)}</div>
      <div className="glass-card reflect-card" style={{textAlign:'center',position:'relative',zIndex:2,animation:'bounceIn .5s ease', maxWidth: 480}}>
        <div style={{fontSize:'3.2rem',marginBottom:8}}>🏆</div>
        <h2 style={{fontFamily:'var(--fd)',fontSize:'1.6rem',marginBottom:4, color: 'var(--gold)'}}>Congratulations Wei Ming!</h2>
        <p style={{color:'var(--color-text-muted)',marginBottom:16,fontSize:'.9rem'}}>You completed all 5 learning stations of Aqua Quest!</p>
        <div style={{width:130,height:130,borderRadius:'50%',border:'5px solid var(--gold)',
          display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',
          background:'rgba(255,193,7,.07)',margin:'0 auto 16px',animation:'bounceIn .6s ease',boxShadow:'var(--shadow-glow-gold)'}}>
          <span style={{fontFamily:'var(--fd)',fontSize:'2.4rem',fontWeight:800,color:'var(--gold)'}}>{pct}%</span>
          <span style={{fontSize:'.78rem',color:'var(--color-text-muted)'}}>{ts}/{tq} correct</span>
        </div>
        <div style={{display:'flex',gap:6,justifyContent:'center',fontSize:'1.55rem',marginBottom:14}}>
          {[1,2,3].map(i=><span key={i} className={i<=Math.ceil(tstars/WORLDS.length)?'star-filled':'star-empty'} style={{color: i<=Math.ceil(tstars/WORLDS.length)?'var(--gold)':'rgba(255,255,255,.1)'}}>⭐</span>)}
        </div>
        <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:9,margin:'0 0 16px'}}>
          {[['⚡',xp,'XP Earned'],['🔥',streak,'Max Streak'],['🎓',`${tOk}/${REFLECT.length}`,'Teaching']].map(([ic,v,l],i)=>(
            <div key={i} className="glass-card" style={{padding:'10px 6px',textAlign:'center', border: '1px solid rgba(255,255,255,0.08)'}}>
              <div style={{fontSize:'1.35rem',marginBottom:2}}>{ic}</div>
              <div style={{fontFamily:'var(--fd)',fontSize:'1.1rem',fontWeight:800,color:'var(--gold)'}}>{v}</div>
              <div style={{fontSize:'.68rem',color:'var(--color-text-muted)'}}>{l}</div>
            </div>
          ))}
        </div>
        <div className="mascot-row" style={{marginBottom:16}}>
          <div className="mascot">🧜</div>
          <div className="bubble" style={{fontSize: '.82rem'}}>{pct>=80?'Wei Ming is a true Water Guardian! 🏆':pct>=50?'Great effort Wei Ming! Keep going! 💪':'Good start! Try again! 📚'}</div>
        </div>
        <div style={{display:'flex',gap:11,flexWrap:'wrap',justifyContent:'center'}}>
          <button className="btn btn-primary" onClick={()=>{stopNarration();onRestart();}}>🔄 Play Again</button>
          <button className="btn btn-outline" onClick={()=>{stopNarration();onHome();}}>🏠 Home</button>
        </div>
      </div>
    </div>
  );
}

// ── Root App ───────────────────────────────────────
export default function App(){
  const [phase,setPhase]=useState('intro');
  const [audio,setAudio]=useState(true);
  const [stats,setStats]=useState(null);
  const goHome=()=>{stopNarration();setPhase('intro');setStats(null);};
  const restart=()=>{stopNarration();setPhase('wonder');setStats(null);};
  const toggleAudio=()=>{if(audio)stopNarration();setAudio(p=>!p);};
  const phaseIdx=PHASES.indexOf(phase);
  const showHdr=phase!=='intro';
  return(
    <div className="app">
      <FloatingDroplets/>
      {phase === 'intro' && (
        <button className="audio-toggle-btn" onClick={toggleAudio}>{audio?'🔊':'🔇'}</button>
      )}
      {showHdr&&(
        <div className="hdr">
          <button className="home-btn" onClick={goHome}>🏠</button>
          <div className="jbar">
            {JOURNEY.map((j,i)=>{
              const si=i+1;const isAct=phaseIdx===si;const isDone=phaseIdx>si;
              return(
                <div key={i} style={{display:'flex',alignItems:'center'}}>
                  <div className={`jstep ${isAct?'act':''} ${isDone?'done':''}`}>
                    <div className="jdot">{isDone?'✓':j.icon}</div>
                    <div className="jlbl">{j.label}</div>
                  </div>
                  {i<JOURNEY.length-1&&<div className={`jconn ${phaseIdx>si?'done':''}`}/>}
                </div>
              );
            })}
            <button className="audio-toggle-btn audio-toggle-inline" onClick={toggleAudio} title={audio ? 'Mute audio' : 'Unmute audio'}>{audio?'🔊':'🔇'}</button>
          </div>
        </div>
      )}
      <div className={`page-body ${phase==='intro'?'intro-phase-body':''}`}>
        {phase==='intro'   &&<IntroScreen  onStart={(targetPhase)=>setPhase(targetPhase||'wonder')} audio={audio}/>}
        {phase==='wonder'  &&<WonderPhase  onDone={()=>setPhase('story')}   audio={audio}/>}
        {phase==='story'   &&<StoryPhase   onDone={()=>setPhase('simulate')} audio={audio}/>}
        {phase==='simulate'&&<SimulatePhase onDone={()=>setPhase('play')}   audio={audio}/>}
        {phase==='play'    &&<PlayPhase    onDone={s=>{setStats(s);setPhase('reflect');}} audio={audio}/>}
        {phase==='reflect' &&<ReflectPhase  stats={stats} onRestart={restart} onHome={goHome} audio={audio}/>}
      </div>
    </div>
  );
}
