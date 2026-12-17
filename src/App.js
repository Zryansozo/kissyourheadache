import Music from './Music';
import Hug from './Hug';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import { renderWorld, trails } from './World';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { Bhaku, Bow, Jar, Kitty, LilyIcon } from './Art';
import './App.css';

export const notes = [
  'Even on your grumpy days, you’re still my favourite person.',
  'Somewhere in this world, there’s a boy smiling just because you exist.',
  'My favourite notification is still you.',
  'You could wear a potato sack and I’d still be staring.',
  'You’re allowed to have bad days, baby. I’ll love you through those too.',
  'Officially diagnosed with being an extremely adorable Snorlax.',
  'If I had one wish right now, it would be five minutes with you in my arms.',
  'You make ordinary days feel like dates.',
  'If you fall asleep halfway through my story, I’ll save your place.',
  'My favourite shade of pink is the one on your cheeks when I make you blush.',
  'You’re the first person I want to tell when something funny happens.',
  'I hope you know you can be quiet with me, too.',
  'I’d pick you in every colour, in every room, every single time.',
  'Today’s very important appointment is a nap. I’ll be your pillow.',
  'I love the way your eyes light up when you find something you like.'
];
const gifts = {
  kiss: ['Forehead kisses', 'One for every hour you were out, and a few extra.'],
  hug: ['Big hug', 'Come here, baby. I’m holding you for as long as you want.'],
  flowers: ['Lilies', 'A got lilies for you hehe'],
  sleep: ['Snorlax mode', 'Blanket tucked in. My little Snorlax is off duty.']
};
const sections = ['Special delivery', 'Your bhaku', 'Care package', 'Love notes', 'Goodnight letter'];
const motion = window.matchMedia?.('(prefers-reduced-motion: reduce)');


if(typeof window !== 'undefined' && window.matchMedia)gsap.registerPlugin(ScrollTrigger);
function Decorations(){
  return <div className="dust" aria-hidden="true">
    {Array.from({length:46},(_,i)=><i key={i} style={{left:((i*23.91+2)%100)+'%',top:((i*43.77+4)%100)+'%',animationDelay:-(i*.777)+'s',animationDuration:7+i%7+'s'}}>{i%5===1?'✦':i%5===2?'♡':''}</i>)}
  </div>
}
function App() {
  const [page, setPage] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [reduced, setReduced] = useState(motion?.matches);
  const [colour, choose] = useState('');
  const [gift, setGift] = useState('');
  const [kisses, setKisses] = useState(0);
  const [turns, setTurns] = useState([0,0,0,0,0]);
  const bump=i=>setTurns(old=>old.map((n,j)=>j===i?n+1:n));
  const [note, setNote] = useState('');
  const [asleep, finish] = useState(false);
  const remaining = useRef([]);
  const main = useRef(null);
  const opening = useRef(null);

  const music=useRef(null);
  const canvas=useRef(),trail=useRef(),values=useRef();
  const turn=turns[page];
  const dim=quiet||(page===2&&gift==='sleep')||(page===4&&asleep);
  const still=quiet||reduced||(page===2&&gift==='sleep');
  useLayoutEffect(()=>{values.current={colour,gift,turns,note,asleep,still}});
  useEffect(()=>{
    const update=()=>setReduced(motion.matches);
    motion?.addEventListener('change',update);
    return ()=>motion?.removeEventListener('change',update);
  },[]);
  useEffect(()=>{
    if(!window.WebGL2RenderingContext||!window.ResizeObserver)return;
    try{return renderWorld(canvas.current,Array.from(main.current.querySelectorAll('.stage')),values)}
    catch(err){console.warn('Using illustrated fallback',err)}
  },[]);
  useEffect(()=>{if(!still)return trails(trail.current)},[still]);
  useLayoutEffect(()=>{
    if(!window.matchMedia)return;
    const root=main.current;
    const chapters=Array.from(root.children);
    const ctx=gsap.context(()=>{
      chapters.forEach((el,i)=>{
        ScrollTrigger.create({trigger:el,start:'top 48%',end:'bottom 48%',onToggle:s=>{if(s.isActive)setPage(i)}});
        if(i>0&&!still)gsap.fromTo(el.querySelector('.copy'),{y:32,opacity:.12},{y:0,opacity:1,ease:'none',
          scrollTrigger:{trigger:el,start:'top 97%',end:'top 59%',scrub:true}});
      });
      if(!still&&!asleep)gsap.fromTo('.letter p',{opacity:.24,y:10},{opacity:1,y:0,stagger:.22,
        scrollTrigger:{trigger:'.letter',start:'top 95%',end:'top 24%',scrub:true}});
      ScrollTrigger.refresh();
    },root);
    const observer=new ResizeObserver(()=>ScrollTrigger.refresh());
    observer.observe(root);
    return ()=>{observer.disconnect();ctx.revert()};
  },[still,asleep]);
  useLayoutEffect(()=>{
    if(still||!turn)return;
    const ctx=gsap.context(()=>{
      const node=main.current.children[page].querySelector('.response');
      if(node)gsap.from(node,{opacity:.4,y:-8,rotationX:page===3?70:0,transformOrigin:'center top',duration:.54,ease:'power3.out'});
    },main.current);
    return ()=>ctx.revert();
  },[turn,still,page]);
  useLayoutEffect(()=>{
    if(!asleep||quiet||reduced)return;
    const ctx=gsap.context(()=>{
      gsap.from('.bedtime .landing',{scale:.21,opacity:0,y:-55,duration:.85,transformOrigin:'50% 50%',ease:'power2.out'});
      gsap.from('.bedtime .blanket',{y:20,duration:.74,ease:'power2.out'});
    },main.current);
    return ()=>ctx.revert();
  },[asleep,quiet,reduced]);
  useEffect(()=>()=>opening.current?.kill(),[]);
  function go(index,withSound=true){
    if(withSound)music.current.cue(index===4?'letter':'navigate');
    if(opening.current){
      opening.current.kill();opening.current=null;
      gsap.set('.welcome .flap, .welcome .mailInsert',{clearProps:'all'});
    }
    if(index===0)finish(false);
    setPage(index);
    const target=main.current.children[index];
    target.focus({preventScroll:true});
    target.scrollIntoView?.({behavior:still?'instant':'smooth',block:'start'});
  }
  function open(){
    if(opening.current)return;
    music.current.open(still);
    if(still)return go(1,false);
    opening.current=gsap.timeline({onComplete:()=>go(1,false)})
      .to('.welcome .flap',{scaleY:-.9,transformOrigin:'50% 0%',duration:.48,ease:'power2.out'})
        .fromTo('.welcome .mailInsert',{opacity:0,scaleY:.15},{opacity:1,scaleY:1,transformOrigin:'50% 100%',duration:.34},'-=.2')
      .to('.welcome .mailInsert',{opacity:0,duration:.2,delay:.12})
      .to('.welcome .flap',{scaleY:1,duration:.26});
  }
  function selectBhaku(c){
    music.current.cue(c);
    choose(c);
    bump(1);
  }
  function draw(){
    music.current.cue('note',{instant:still});
    if(!remaining.current.length) remaining.current = [...notes];
    const pile = remaining.current;
    let i = Math.floor(Math.random()*pile.length);
    if(pile[i]===note) i=(i+1)%pile.length;
    setNote(pile.splice(i,1)[0]);
    bump(3);
  }
  function treat(kind){
    const repeat=kind===gift;
    music.current.cue(repeat&&kind==='sleep'?'pop':kind,{
      repeat, opening:!repeat, instant:!!reduced||!main.current.querySelector('.parcel.ready')
    });
    if(kind==='kiss') setKisses(kisses+1);
    setGift(kind===gift && kind==='sleep'?'':kind);
    bump(2);
  }

  const next=(label,index,action=()=>go(index))=><button className="primary" onClick={action}>
    {index===1&&<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="2" y="5" width="20" height="15" rx="3"/><path d="M3 7l9 7 9-7"/></svg>}
    {label}<span aria-hidden="true">{index===1?'→':'♡'}</span></button>;
  const chapter=i=>({tabIndex:-1,'aria-label':sections[i]});
  return <div className={['world',dim?'dim':'',still?'still':'',page===4?'night':''].join(' ')}>
    <Decorations/>
    <canvas ref={canvas} className="room" aria-hidden="true"/>
    <div ref={trail} className="trail" aria-hidden="true"/>
    <header>
      <div className="brand"><Bow/> For Sophal</div>
      <Music controller={music} quiet={quiet}/>
      <button className="mode" aria-pressed={quiet} onClick={()=>{setQuiet(!quiet); if(opening.current)go(1,false)}}>
        <svg viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="M17 3v7m-3-3.5h6"/></svg>
        Headache mode <i/>
      </button>

    </header>
    <main ref={main}>
      <section className="welcome" {...chapter(0)}>
        <div className="copy">
          <h1>For my precious <em>Sophal<svg aria-hidden="true" viewBox="0 0 270 24"><path d="M6 19Q99 -5 246 12Q145 7 58 22" stroke="currentColor" fill="none" strokeWidth="3" strokeLinecap="round"/></svg></em></h1>
          <div className="script">aka my favourite little Snorlax <span aria-hidden="true">♡</span></div>
          <p>I heard someone had a really long day…</p>
          {next('Open your little surprise',1,open)}
        </div>
        <button className="stage artButton" aria-label="Open envelope" onClick={open}><Kitty/></button>
        <button className="down" aria-label="Scroll to Your bhaku" onClick={()=>go(1)}><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 10l10 10 10-10" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg></button>
      </section>
      <section {...chapter(1)}>
        <div className="copy">
        <h1>About that <em>green bhaku…</em></h1>
        <p>Tap either one, baby. I have a little thought about both.</p>
        <div className="options">
          {['Green','Golden'].map(c=><button key={c} aria-pressed={colour===c} onClick={()=>selectBhaku(c)}><Bhaku green={c==='Green'}/>{c}</button>)}
        </div>
        <div aria-live="polite" className="response">
          {colour==='Golden'?'Golden is pretty too, but I’m pretty sure you’re the most precious thing here. ♡':colour==='Green'?<>Remember how happy you were when you first saw it? That moment is yours, baby. Nobody else wearing it can take that away. <strong>Green would be very lucky to be worn by you.</strong></>:<>It’s okay if you feel differently about it now. You know what nobody else can wear? <strong>Your smile, your charm, and that precious little personality.</strong></>}
        </div>

        {next('Take me to my care package',2)}
        </div>
        <div className="stage wardrobe" aria-hidden="true">
          {['Green','Golden'].map(c=><button tabIndex={-1} key={c} onClick={()=>selectBhaku(c)}><Bhaku green={c==='Green'}/></button>)}
        </div>
      </section>
      <section {...chapter(2)}>
        <div className="copy">
        <h1>Emergency <em>boyfriend care</em></h1>

        <div className="options treats">
          {Object.entries(gifts).map(([id,[label]],i)=><button key={id} aria-pressed={gift===id} onClick={()=>treat(id)}><span aria-hidden="true">{id==='flowers'?<LilyIcon/>:['💋','🫂','💐','💤'][i]}</span>{label}</button>)}
        </div>
        <div aria-live="polite" className="response">{gift==='kiss'&&<strong>{kisses} forehead {kisses===1?'kiss':'kisses'} ♡ </strong>}{gift?gifts[gift][1]:'Pick anything you need. Unlimited refills, always.'}</div>

        {next('A little more love',3)}
        </div>
        <button className={'stage parcel '+gift} aria-label={gift==='hug'?'Hug Snorlax and Psyduck again':'Open care package'} onClick={()=>treat(gift||'hug')}>
          {gift==='hug'?<Hug/>:<Kitty mood={gift||'hug'}/>}
        </button>
      </section>
      <section {...chapter(3)}>
        <div className="copy">
        <h1>Why you’re so <em>precious</em></h1>
        <div aria-live="polite" className="response paper">{note || 'Tap the jar, my love. I tucked some little reminders inside.'}</div>

        {next(note?'Another note':'Pick a note',4,draw)}
        <button className="link" onClick={()=>go(4)}>Read my goodnight letter →</button>
        </div>
        <button className="stage jar" onClick={draw} aria-label="Draw a love note"><Jar/></button>
      </section>
      <section {...chapter(4)}>
        {!asleep?<div className="copy letter">
        <h1>My dearest <em>Sophal,</em></h1>
        <p>You’ve been out for so long and were freezing the entire time. I hope that headache goes away and never comes back again.</p>
        <p>Just take a normal breath and make sure everything is calm and light. Since you’re my strong, independent woman, these light headaches are nothing for you.</p>
        <p>Also, sorry for not keeping my word, being late, and making you all worried despite you having a bad headache. I’m really sorry for that. Please forgive me, Your Highness, and look after yourself.</p>
        <p>Just get comfy, have some water, put your phone down whenever you need to, and let my little Snorlax rest.</p>
        <p>Green, golden, pink, or even if you’re wrapped in a tortilla… you’re always going to be my prettiest girl.</p>
        <div className="script">I love you, forever and always.<br/>Your stupid psyduck ♡</div>

        {next('Okay, one last forehead kiss',5,()=>{music.current.cue('goodnight');finish(true);go(4,false)})}
        </div>:<div className="copy">
          <h1>Sweet dreams, <em>my precious girl.</em></h1><button className="link" onClick={()=>go(0)}>Back to the envelope ♡</button>
        </div>}
        <div className="stage bedtime"><Kitty mood="sleep" goodnight={asleep}/></div>
      </section>
    </main>
    <nav aria-label="Love letter pages">{sections.map((label,i)=><button key={label} aria-label={label} aria-current={i===page?'step':undefined} onClick={()=>go(i)}>{i===page?'♥':<i/>}</button>)}</nav>
  </div>;
}
export default App;
