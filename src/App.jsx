import { useState, useEffect, useRef, useCallback } from 'react';
import { narrate, stopNarration, sounds } from './utils/audio.js';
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
const NAMES = ["Liam","Emma","Noah","Aisha","Carlos","Priya","Kenji","Sofia"];
const CTRS  = ["bucket","jug","pot","fish tank","watering can","barrel","bottle"];
function mkDistr(ans,lo=1,hi=20,n=3){
  const s=new Set([ans-2,ans-1,ans+1,ans+2].filter(x=>x>=lo&&x<=hi&&x!==ans));
  while(s.size<n){const r=rI(lo,hi);if(r!==ans)s.add(r);}
  return shuf([...s].slice(0,n));
}
const READ_QS=[
  (a)=>`🔍 Can you crack the code? The measuring jug is showing a secret number of litres — what does it say?`,
  (a)=>`🧜 Captain Marina needs to know! How many litres does this magical jug hold right now?`,
  (a)=>`👀 Detective time! A mysterious jug is filled with ocean water. What volume does it show?`,
  (a)=>`🌊 The sea spirits filled this jug for you to read. How many litres are inside?`,
  (a)=>`⚗️ Scientist challenge! Look closely at the jug markings — what is the exact volume in litres?`,
  (a)=>`🎯 Sharpen your eyes! This enchanted measuring jug is holding a special amount. Can you read it?`,
  (a)=>`💡 Here's a puzzle from the deep ocean — what volume does this jug display in litres?`,
  (a)=>`🐠 A tide pool creature filled this jug! How many litres did they pour in?`,
  (a)=>`🌟 Only a true Water Guardian can read this! How many litres is the jug showing?`,
  (a)=>`🔮 This glowing ocean jug holds a mystery amount. Your job: figure out how many litres!`,
];
const CMP_QS=[
  (a,b)=>`🤔 Think carefully! Container A holds ${a} litres and Container B holds ${b} litres. Which one could quench a thirstier sea monster?`,
  (a,b)=>`⚔️ Two containers go head-to-head! A has ${a} litres, B has ${b} litres. Which champion holds MORE?`,
  (a,b)=>`🐋 A whale is choosing a container to store its water. A holds ${a}L, B holds ${b}L — which should it pick for MORE water?`,
  (a,b)=>`🏆 Container battle! With ${a} litres in A and ${b} litres in B, which container is the BIGGER winner?`,
  (a,b)=>`🌊 Aquaria is flooding! Container A holds ${a} litres and B holds ${b} litres — which container catches MORE water?`,
  (a,b)=>`🔬 Science experiment time! If A has ${a}L and B has ${b}L, which vessel holds the GREATER volume?`,
  (a,b)=>`🐙 The Deep Cavern octopus asks: Container A = ${a}L, Container B = ${b}L — which one holds MORE?`,
  (a,b)=>`🎲 Riddle from Captain Marina: A holds ${a} litres, B holds ${b} litres. Which container is FULLER?`,
  (a,b)=>`💧 Water Guardian, decide! A has ${a}L, B has ${b}L — which one holds the MOST ocean water?`,
  (a,b)=>`🌟 Quick! The Drought Shadow is approaching. A = ${a}L, B = ${b}L — grab the container with MORE water!`,
];
const ADD_QS=[
  (n1,n2,a,b,c)=>`🌊 ${n1} poured ${a} litres into a ${c}. Then ${n2} splashed in ${b} more litres! What is the total water now?`,
  (n1,n2,a,b,c)=>`🐬 Splash! ${n1} added ${a} litres to the ${c} and ${n2} tipped in ${b} more. How many litres are there altogether?`,
  (n1,n2,a,b,c)=>`🧪 Experiment alert! ${n1} poured ${a}L and ${n2} poured ${b}L into the same ${c}. What is the combined volume?`,
  (n1,n2,a,b,c)=>`🏄 ${n1} and ${n2} are filling a ${c} together — ${a} litres plus ${b} more litres. Can you find the total?`,
  (n1,n2,a,b,c)=>`🌟 Two helpers, one mission! ${n1} adds ${a}L, then ${n2} adds ${b}L to the ${c}. What is the grand total?`,
  (n1,n2,a,b,c)=>`💦 Teamwork! ${n1} poured ${a} litres and ${n2} contributed ${b} more litres into the ${c}. How many litres in total?`,
  (n1,n2,a,b,c)=>`🐠 Ocean pooling! ${n1} brought ${a}L and ${n2} brought ${b}L. Both went into the ${c}. What is the sum?`,
  (n1,n2,a,b,c)=>`⭐ Super challenge! ${n1} fills ${a} litres, ${n2} fills ${b} more into the ${c}. What volume did they make together?`,
  (n1,n2,a,b,c)=>`🎯 Adding mission! The ${c} starts with ${a} litres from ${n1}. ${n2} pours in ${b} extra litres. What is the new total?`,
  (n1,n2,a,b,c)=>`🔮 Mystery total! ${n1} poured ${a}L and ${n2} added ${b}L to the magical ${c}. How many litres are inside now?`,
];
const SUB_QS=[
  (n,tot,u,c,v)=>`😱 Oh no! ${n} had ${tot} litres in the ${c} but accidentally ${v} ${u} litres. How many litres remain?`,
  (n,tot,u,c,v)=>`🌊 Disaster struck! ${n} had ${tot}L in the ${c} and ${v} ${u}L. Quick — how many litres are left?`,
  (n,tot,u,c,v)=>`🤔 Can you save the water? ${n} started with ${tot} litres in the ${c} and ${v} ${u} litres. What is left?`,
  (n,tot,u,c,v)=>`🐙 The Drought Shadow struck! ${n}'s ${c} had ${tot}L but ${v} ${u}L. How much water survived?`,
  (n,tot,u,c,v)=>`💧 Water emergency! ${n} had ${tot} litres but ${v} ${u} litres from the ${c}. How many litres remain?`,
  (n,tot,u,c,v)=>`🎯 Maths rescue! ${n} had ${tot}L in the ${c} and ${v} ${u}L. What volume is still there?`,
  (n,tot,u,c,v)=>`🔍 Investigate this! ${n}'s ${c} contained ${tot} litres. After ${v} ${u} litres, what is left inside?`,
  (n,tot,u,c,v)=>`⚡ Fast! ${n} had ${tot}L in the ${c}, then ${v} ${u}L. What is the remaining volume?`,
  (n,tot,u,c,v)=>`🌟 Detective challenge! ${n} started with ${tot} litres in the ${c} and ${v} ${u}L. How much is still there?`,
  (n,tot,u,c,v)=>`🐬 Ocean mission! ${n} had ${tot} litres in the ${c} but ${v} ${u} litres. How many litres are left to save Aquaria?`,
];
function genQ(type){
  if(type==='READ'){const a=rI(1,9);const qFn=pick(READ_QS);return{q:qFn(a),vis:{t:'jug',L:a,max:10},ans:a,opts:shuf([a,...mkDistr(a,1,12)]),hint:`Count the markings from the bottom up — each line is 1 litre! 🔢`};}
  if(type==='CMP'){const a=rI(1,12);let b=rI(1,12);while(b===a)b=rI(1,12);const big=a>b?`Container A (${a}L)`:`Container B (${b}L)`;const sml=a<b?`Container A (${a}L)`:`Container B (${b}L)`;const qFn=pick(CMP_QS);return{q:qFn(a,b),vis:{t:'cmp',a,b},ans:big,opts:shuf([big,sml,'They are equal','Cannot tell']),hint:`Remember: the bigger number = more water! Which number is larger? 🔢`};}
  if(type==='ADD'){const a=rI(1,7),b=rI(1,8-a),ans=a+b;const n1=pick(NAMES),n2=pick(NAMES.filter(x=>x!==n1)),c=pick(CTRS);const qFn=pick(ADD_QS);return{q:qFn(n1,n2,a,b,c),vis:{t:'add',a,b,ans},ans,opts:shuf([ans,...mkDistr(ans,2,18)]),hint:`Add the two amounts together: ${a} + ${b} = ? 💡`};}
  if(type==='SUB'){const tot=rI(5,12),u=rI(1,tot-1),ans=tot-u;const n=pick(NAMES),c=pick(CTRS),v=pick(['spilled','used','poured out']);const qFn=pick(SUB_QS);return{q:qFn(n,tot,u,c,v),vis:{t:'sub',tot,u,ans},ans,opts:shuf([ans,...mkDistr(ans,1,tot)]),hint:`Subtract the amount lost: ${tot} − ${u} = ? 💡`};}
  return genQ(['READ','CMP','ADD','SUB'][rI(0,3)]);
}
function genWQs(type){return Array.from({length:10},()=>genQ(type==='MIX'?['READ','CMP','ADD','SUB'][rI(0,3)]:type));}

const WORLDS=[
  {id:0,name:"Tide Pool",    icon:"🌊",color:"#00b8d4",desc:"Reading measurements",qt:"READ"},
  {id:1,name:"Coral Reef",   icon:"🪸",color:"#ff6b6b",desc:"Comparing volumes",   qt:"CMP"},
  {id:2,name:"Open Ocean",   icon:"🐬",color:"#4caf50",desc:"Adding volumes",       qt:"ADD"},
  {id:3,name:"Deep Caverns", icon:"🐙",color:"#7c4dff",desc:"Subtracting volumes",  qt:"SUB"},
  {id:4,name:"Heart of Aquaria",icon:"🏰",color:"#ffc107",desc:"Mixed challenges",  qt:"MIX"},
];
const STORY=[
  {title:"The Ocean Crisis",txt:"Welcome to Aquaria! A magical ocean world where all life depends on water. A mysterious Drought Shadow has been draining the seas. Captain Marina needs YOUR help! Use your knowledge of volume to restore the waters and save Aquaria.",hl:'"Volume is our only hope!"',mascot:"Let us dive in! 🌊",ic:"🌊"},
  {title:"What is Volume?",txt:"Volume is the amount of liquid that fills a container. When you fill a glass, you are adding volume. When a container is completely full, it holds its maximum volume. Different containers hold different amounts!",hl:'"Volume = how much liquid fits inside"',mascot:"It fills the space! 💧",ic:"🫙"},
  {title:"The Litre Unit",txt:"We measure volume in litres, written as the letter L. One litre is about the same as a standard water bottle. A large bucket holds about 10 litres. A bathtub holds about 150 litres. Litres help us compare amounts!",hl:'"1 standard water bottle = 1 litre (L)"',mascot:"L is for litre! 📏",ic:"🧴"},
  {title:"Reading Measurements",txt:"A measuring jug has markings on the side. Each mark shows a volume in litres. To read the volume, look where the water surface meets the scale. Read the nearest mark — that is your measurement!",hl:'"Find the water line, read the scale mark!"',mascot:"Look carefully! 👀",ic:"⚗️"},
  {title:"More, Less or Equal?",txt:"We can compare volumes! If Container A holds 6 litres and Container B holds 4 litres, then A holds MORE than B. We write this as 6L > 4L. Use greater than, less than, and equal to when comparing!",hl:'"6L > 4L > 2L — ordered by volume!"',mascot:"Compare and sort! ⚖️",ic:"⚖️"},
  {title:"Ready for Action!",txt:"Now you know all about volume in litres! You can measure, compare, add, and subtract volumes. Time to practise your skills. Help Captain Marina restore the waters of Aquaria by completing the challenges ahead. You can do it!",hl:'"Water Guardian — your mission begins!"',mascot:"You are ready! 🚀",ic:"🚀"},
];
const WONDER=[
  {q:"A fish tank holds 50 litres. A cup holds less than 1 litre. Which needs more water to fill up?",sub:"Volume tells us how much liquid fits inside a container!",em:"🐠"},
  {q:"Emma pours 3 litres into a 5-litre jug. How much space is left in the jug?",sub:"We can add and subtract volumes just like regular numbers!",em:"🫙"},
  {q:"A bath holds about 150 litres. A glass holds about a quarter litre. Which holds much MORE water?",sub:"Some containers are enormous, others tiny — volume helps us compare!",em:"🛁"},
];
const REFLECT=[
  {q:"A bucket holds 8 litres and already has 5 litres in it. How much MORE can it hold?",opts:[{t:"3 litres — subtract 5 from 8",ok:true},{t:"13 litres — add 8 and 5",ok:false},{t:"5 litres — the amount already in it",ok:false}]},
  {q:"Which tells us Container A holds MORE water than Container B?",opts:[{t:"A > B — A is greater than B",ok:true},{t:"A < B — A is less than B",ok:false},{t:"A = B — they are equal",ok:false}]},
  {q:"Emma fills a jug with 4 litres then pours in 3 more. How many litres are in the jug now?",opts:[{t:"7 litres",ok:true},{t:"1 litre",ok:false},{t:"12 litres",ok:false}]},
];
const JOURNEY=[{icon:"🔍",label:"Wonder"},{icon:"📖",label:"Story"},{icon:"🧪",label:"Simulate"},{icon:"🎮",label:"Play"},{icon:"📓",label:"Reflect"}];
const PHASES=['intro','wonder','story','simulate','play','reflect'];

// ── Shared Components ──────────────────────────────
function FloatingDroplets(){
  const d=["💧","🌊","💧","🔵","💧","🌊","💧","💧"];
  return(
    <div className="drops">
      {d.map((e,i)=>(
        <span key={i} className="drop" style={{left:`${(i*13)%100}%`,fontSize:`${1.3+i*.1}rem`,
          animationDelay:`${i*2.1}s`,animationDuration:`${15+i*2}s`}}>{e}</span>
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
  useEffect(()=>{const t=setTimeout(()=>setShow(true),200);return()=>clearTimeout(t);},[]);
  useEffect(()=>{if(show&&audio)nr.current=narrate(introNarration(),true);return()=>nr.current?.cancel();},[show,audio]);
  return(
    <div className="intro-screen" style={{opacity:show?1:0, transition: 'opacity 0.5s ease'}}>
      <div className="intro-badge">
        ✨ - Grade 2 Maths
      </div>
      <h1 className="intro-title">
        <span style={{ color: '#FF7A45' }}>Volume</span> <span style={{ color: '#FFFFFF' }}>in</span> <span style={{ color: '#FFD200' }}>Litres</span>
      </h1>
      <div className="intro-mascot-row">
        <div className="intro-mascot-circle">
          🧜
        </div>
        <div className="intro-speech-bubble">
          Let's measure the ocean! 🌊
        </div>
      </div>
      
      <p className="intro-desc-text">
        Learn to use <span style={{ color: '#FFC107', fontWeight: 800 }}>volume & litres</span> to measure, compare, and solve water mysteries in magical Aquaria!
      </p>
      <div className="journey-box">
        <div className="journey-title">YOUR LEARNING JOURNEY</div>
        <div className="journey-grid">
          {/* Row 1 */}
          <div className="journey-item">
            <div className="journey-circle wonder">🔍</div>
            <div className="journey-info">
              <span className="journey-name">Wonder</span>
              <span className="journey-desc">A volume mystery!</span>
            </div>
          </div>
          <div className="journey-arrow">→</div>
          <div className="journey-item">
            <div className="journey-circle story">📖</div>
            <div className="journey-info">
              <span className="journey-name">Story</span>
              <span className="journey-desc">See volume in action</span>
            </div>
          </div>
          <div className="journey-arrow">→</div>
          <div className="journey-item">
            <div className="journey-circle simulate">⚗️</div>
            <div className="journey-info">
              <span className="journey-name">Simulate</span>
              <span className="journey-desc">Pour & read litres</span>
            </div>
          </div>

          {/* Row 2 */}
          <div />
          <div />
          <div className="journey-item">
            <div className="journey-circle play">🎮</div>
            <div className="journey-info">
              <span className="journey-name">Play</span>
              <span className="journey-desc">Gamified challenges</span>
            </div>
          </div>
          <div className="journey-arrow">→</div>
          <div className="journey-item">
            <div className="journey-circle reflect">📓</div>
            <div className="journey-info">
              <span className="journey-name">Reflect</span>
              <span className="journey-desc">What did you learn?</span>
            </div>
          </div>
        </div>
      </div>

      <button className="btn btn-primary btn-lg" onClick={()=>{nr.current?.cancel();stopNarration();onStart();}}>
        🚀 Begin Your Journey!
      </button>

      <div className="intro-bottom-cards">
        <div className="intro-bottom-card">
          <span className="intro-bottom-card-icon">🎯</span>
          <span className="intro-bottom-card-text">5 Ocean Worlds</span>
        </div>
        <div className="intro-bottom-card">
          <span className="intro-bottom-card-icon">⚗️</span>
          <span className="intro-bottom-card-text">Volume & Litres</span>
        </div>
        <div className="intro-bottom-card">
          <span className="intro-bottom-card-icon">⭐</span>
          <span className="intro-bottom-card-text">Badges & XP</span>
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
        <div className="bubble">Hmm… I wonder… 🤔</div>
      </div>
      <div className="glass-card wonder-card">
        <div className="wonder-emoji">{wq.em}</div>
        <h2 className="wonder-question">{wq.q}</h2>
        <p className="wonder-subtext">{wq.sub}</p>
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
        <div className="story-image-placeholder" style={{ position: 'relative', overflow: 'hidden', height: '220px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img
            src={`/images/im${si + 1}.png`}
            alt={s.title}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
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
          <p className="story-body" style={{opacity:txtV?1:0, transform:txtV?'translateY(0)':'translateY(8px)', transition:'all 0.4s ease'}}>{s.txt}</p>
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
  const [st,setSt]=useState(0);
  const STNS=[{icon:'💧',label:'Pour'},{icon:'⚗️',label:'Read'},{icon:'📝',label:'Solve'}];
  return(
    <div className="simulate-screen">
      <div style={{textAlign:'center',marginBottom:4}}>
        <p style={{fontFamily:'var(--fd)',fontSize:'.95rem',color:'var(--gold)',marginBottom:3}}>🧪 Simulate — Explore & Discover!</p>
      </div>
      <div className="station-selector" style={{marginBottom:12, justifyContent:'center'}}>
        {STNS.map((s,i)=>(
          <div key={i} className={`station-tab ${i===st?'active':''}`}>
            <span className="station-tab-icon">{s.icon}</span>
            <span className="station-tab-label">{s.label}</span>
          </div>
        ))}
      </div>
      <div className="glass-card simulate-card">
        {st===0&&<Station1 audio={audio} onNext={()=>setSt(1)}/>}
        {st===1&&<Station2 audio={audio} onNext={()=>setSt(2)}/>}
        {st===2&&<Station3 audio={audio} onDone={onDone}/>}
      </div>
    </div>
  );
}

// ── Play ───────────────────────────────────────────
function PlayPhase({onDone,audio}){
  const [world,setWorld]=useState(-1);
  const [wRes,setWRes]=useState({});
  const [qs,setQs]=useState([]);
  const [qi,setQi]=useState(0);
  const [score,setScore]=useState(0);
  const scoreRef=useRef(0); // mirrors score; stale-closure-safe read in finishW
  const [xp,setXp]=useState(0);
  const [streak,setStreak]=useState(0);
  const [lives,setLives]=useState(3);
  const [fb,setFb]=useState(null);
  const [answered,setAnswered]=useState(false);
  const [selectedOpt,setSelectedOpt]=useState(null);
  const [xpPop,setXpPop]=useState(null);
  const [wDone,setWDone]=useState(false);
  const [conf,setConf]=useState([]);
  const nr=useRef(null);
  const q=qs[qi];
  useEffect(()=>{
    if(q&&!wDone&&!fb&&world>=0&&audio){const t=setTimeout(()=>narrate(questionNarration(q.q),true),400);return()=>{clearTimeout(t);stopNarration();};}
  },[qi,world,audio,q,wDone,fb]);
  const startW=useCallback((wid)=>{
    stopNarration();setQs(genWQs(WORLDS[wid].qt));setWorld(wid);setQi(0);
    setScore(0);scoreRef.current=0;
    setLives(3);setStreak(0);setWDone(false);setFb(null);setAnswered(false);setSelectedOpt(null);
    if(audio)narrate(worldIntroNarration(WORLDS[wid].name),true);
  },[audio]);
  const finishW=useCallback(()=>{
    const finalScore=scoreRef.current; // use ref to avoid stale closure
    const stars=finalScore>=9?3:finalScore>=7?2:finalScore>=5?1:0;
    sounds.badge();setWRes(p=>({...p,[world]:{score:finalScore,total:qs.length,stars}}));setWDone(true);stopNarration();
    setConf(Array.from({length:30},(_,i)=>({id:i,x:Math.random()*100,delay:Math.random()*1.5,
      c:['#ffc107','#00d4ff','#00c896','#ff6b6b','#7c4dff'][i%5],sz:5+Math.random()*8,dur:2+Math.random()*2})));
    if(audio)narrate(worldCompleteNarration(WORLDS[world].name,finalScore,qs.length),true);
  },[world,qs.length,audio]);
  const advance=useCallback(()=>{
    setFb(null);setAnswered(false);setSelectedOpt(null);
    if(qi+1<qs.length&&lives>0)setQi(i=>i+1);else finishW();
  },[qi,qs.length,lives,finishW]);
  const handleAns=useCallback((opt)=>{
    if(answered)return;setAnswered(true);setSelectedOpt(opt);stopNarration();
    const ok=String(opt)===String(q.ans);
    if(ok){
      const ns=streak+1,earned=ns>=4?15:10;
      setScore(s=>{scoreRef.current=s+1;return s+1;});setStreak(ns);setXp(x=>x+earned);sounds.correct();
      setXpPop(`+${earned} XP`);setTimeout(()=>setXpPop(null),1400);
      setFb({type:'ok',msg:'Brilliant! 💧',sub:ns>=3?`🔥 ${ns} in a row!`:'Keep going!'});
      if(audio)narrate(correctNarration(),true);
    }else{
      setStreak(0);setLives(l=>l-1);sounds.wrong();
      setFb({type:'err',msg:'Not quite…',sub:`The answer was: ${q.ans}`});
      if(audio)narrate(wrongNarration(),true);
    }
    setTimeout(advance,1900);
  },[answered,q,streak,audio,advance]);
  const backMap=()=>{stopNarration();setWorld(-1);setWDone(false);setFb(null);setSelectedOpt(null);};
  const allDone=()=>{
    stopNarration();
    const finalScore=scoreRef.current;
    const ts=Object.values(wRes).reduce((a,r)=>a+r.score,0)+finalScore;
    const tq=Object.values(wRes).reduce((a,r)=>a+(r.total||0),0)+(qs.length||0);
    onDone({score:ts,xp,streak,worldResults:{...wRes,[world]:{score:finalScore,total:qs.length,stars:finalScore>=9?3:finalScore>=7?2:1}}});
  };
  // World Map
  if(world===-1){
    const allOk=WORLDS.every(w=>wRes[w.id]);
    return(
      <div className="play-screen" style={{width: '100%'}}>
        <div style={{textAlign:'center',marginBottom:16}}>
          <h2 style={{fontFamily:'var(--fd)',fontSize:'1.6rem',marginBottom:6,color:'var(--gold)'}}>🗺️ Ocean World Map</h2>
          <p style={{color:'var(--color-text-muted)',fontSize:'.9rem'}}>Choose your next challenge, Water Guardian!</p>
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
        {allOk&&<button className="btn btn-green btn-lg" style={{marginTop:16,width:'100%',maxWidth:400}} onClick={allDone}>🏆 See Your Results!</button>}
      </div>
    );
  }
  // World Complete
  if(wDone){
    const res=wRes[world]||{score,total:qs.length,stars:score>=5?3:score>=3?2:1};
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
              :<button className="btn btn-green btn-sm" onClick={allDone}>🏆 Finish!</button>}
          </div>
        </div>
      </div>
    );
  }
  // Question
  return(
    <div className="play-screen" style={{width: '100%'}}>
      {xpPop&&<div className="xp-popup" style={{top:'80px',right:'20px'}}>{xpPop}</div>}
      {fb&& (
        <div className={`feedback-overlay ${fb.type === 'ok' ? 'correct' : 'wrong'}`}>
          <div className="feedback-content">
            <span className="feedback-emoji">{fb.type==='ok'?'💧':'🌊'}</span>
            <div className="feedback-message">{fb.msg}</div>
            <div style={{fontSize:'.95rem',color:'rgba(255,255,255,.75)'}}>{fb.sub}</div>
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
          <div className="topic-badge">{WORLDS[world].name}</div>
          <div className="question-text">{q.q}</div>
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
          {answered&&q.hint&& (
            <div className="hint-bubble" style={{marginTop: 12}}>
              <span>💡</span>
              <div>{q.hint}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── Reflect ────────────────────────────────────────
function ReflectPhase({stats,onRestart,onHome,audio}){
  const [step,setStep]=useState(0);
  const [ti,setTi]=useState(0);
  const [tAns,setTAns]=useState(false);
  const [tOk,setTOk]=useState(0);
  const [conf,setConf]=useState([]);
  const nr=useRef(null);
  const {xp=0,streak=0,worldResults={}}=stats||{};
  const tq=Object.values(worldResults).reduce((a,r)=>a+(r.total||0),0);
  const ts=Object.values(worldResults).reduce((a,r)=>a+(r.score||0),0);
  const pct=tq>0?Math.round((ts/tq)*100):0;
  const tstars=Object.values(worldResults).reduce((a,r)=>a+(r.stars||0),0);
  useEffect(()=>{
    if(step===0&&audio)nr.current=narrate(reflectIntroNarration(),true);
    if(step===2){
      setConf(Array.from({length:36},(_,i)=>({id:i,x:Math.random()*100,delay:Math.random()*2,
        c:['#ffc107','#00d4ff','#00c896','#ff6b6b','#7c4dff'][i%5],sz:4+Math.random()*8,dur:2+Math.random()*3})));
      if(audio)nr.current=narrate(certificateNarration(pct),true);
    }
    return()=>nr.current?.cancel();
  },[step,audio,pct]);
  const teach=(opt)=>{
    if(tAns)return;setTAns(true);nr.current?.cancel();
    if(opt.ok){setTOk(c=>c+1);sounds.correct();if(audio)nr.current=narrate(reflectCorrectNarration(),true);}
    else{sounds.wrong();if(audio)nr.current=narrate(reflectWrongNarration(),true);}
    setTimeout(()=>{setTAns(false);if(ti+1<REFLECT.length)setTi(i=>i+1);else setStep(1);},1550);
  };
  const FEELS=[
    {e:'😊',l:"I understand volume in litres!",c:'#00c896'},
    {e:'🙂',l:'I can measure and compare volumes!',c:'#ffc107'},
    {e:'😐',l:'I am still learning about litres.',c:'#00d4ff'},
  ];
  if(step===0){
    const rq=REFLECT[ti];
    return(
      <div className="reflect-screen" style={{width: '100%'}}>
        <div style={{textAlign:'center',marginBottom:12}}>
          <p style={{fontFamily:'var(--fd)',fontSize:'1.1rem',color:'var(--gold)',marginBottom:3}}>📓 Reflect</p>
          <p style={{fontSize:'.85rem',color:'var(--color-text-muted)'}}>Teach Captain Marina what you learned!</p>
        </div>
        <div className="glass-card reflect-card">
          <div style={{display:'flex',alignItems:'flex-start',gap:11,marginBottom:18}}>
            <div className="mascot" style={{fontSize: '2rem'}}>🧜</div>
            <div className="bubble" style={{maxWidth:340,fontSize:'.85rem',padding:'9px 13px'}}>{rq.q}</div>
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
          <h3 style={{fontFamily:'var(--fd)',fontSize:'1.35rem',marginBottom:6, color: 'var(--gold)'}}>How do you feel about volume in litres?</h3>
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
        <h2 style={{fontFamily:'var(--fd)',fontSize:'1.6rem',marginBottom:4, color: 'var(--gold)'}}>Journey Complete!</h2>
        <p style={{color:'var(--color-text-muted)',marginBottom:16,fontSize:'.9rem'}}>You finished all 5 learning phases of Aqua Quest!</p>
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
          <div className="bubble" style={{fontSize: '.82rem'}}>{pct>=80?'You are a true Water Guardian! 🏆':pct>=50?'Great effort! Keep going! 💪':'Good start! Try again! 📚'}</div>
        </div>
        <div style={{display:'flex',gap:11,flexWrap:'wrap',justifyContent:'center'}}>
          <button className="btn btn-primary" onClick={()=>{nr.current?.cancel();stopNarration();onRestart();}}>🔄 Play Again</button>
          <button className="btn btn-outline" onClick={()=>{nr.current?.cancel();stopNarration();onHome();}}>🏠 Home</button>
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
          </div>
          <button className="audio-toggle-btn" onClick={toggleAudio}>{audio?'🔊':'🔇'}</button>
        </div>
      )}
      <div className={`page-body ${phase==='intro'?'intro-phase-body':''}`}>
        {phase==='intro'   &&<IntroScreen  onStart={()=>setPhase('wonder')} audio={audio}/>}
        {phase==='wonder'  &&<WonderPhase  onDone={()=>setPhase('story')}   audio={audio}/>}
        {phase==='story'   &&<StoryPhase   onDone={()=>setPhase('simulate')} audio={audio}/>}
        {phase==='simulate'&&<SimulatePhase onDone={()=>setPhase('play')}   audio={audio}/>}
        {phase==='play'    &&<PlayPhase    onDone={s=>{setStats(s);setPhase('reflect');}} audio={audio}/>}
        {phase==='reflect' &&<ReflectPhase  stats={stats} onRestart={restart} onHome={goHome} audio={audio}/>}
      </div>
    </div>
  );
}
