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

function Song() {
  const [open, setOpen] = useState(false);
  return <aside className="song" aria-label="Music">
    <button aria-expanded={open} onClick={()=>setOpen(!open)}>
      <span aria-hidden="true">♫</span> The Only Exception · Paramore
      <span aria-hidden="true">{open?'×':'⌄'}</span>
    </button>
    {open && <div>
      <iframe title="The Only Exception by Paramore on Spotify"
        src="https://open.spotify.com/embed/track/6y6tDuMUpGewgCaPVOizHw"
        height="80" width="100%" allow="encrypted-media; fullscreen; picture-in-picture" />
      <a href="https://www.youtube.com/watch?v=J8rYO7tTYR0" target="_blank" rel="noopener noreferrer">Watch on YouTube ↗</a>
    </div>}
  </aside>;
}

function App() {
  const [page, setPage] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [reduced, setReduced] = useState(motion?.matches);
  const [colour, choose] = useState('');
  const [gift, setGift] = useState('');
  const [kisses, setKisses] = useState(0);
  const [turn, setTurn] = useState(0);
  const [note, setNote] = useState('');
  const [asleep, finish] = useState(false);
  const remaining = useRef([]);
  const main = useRef(null);
  const opening = useRef(null);
  const dim = quiet || (page===2 && gift==='sleep') || asleep;
  const still = dim || reduced;

  useEffect(()=>{
    const update = () => setReduced(motion.matches);
    motion?.addEventListener('change', update);
    return () => motion?.removeEventListener('change', update);
  },[]);
  useLayoutEffect(()=>{
    const area = main.current;
    area.focus({preventScroll:true});
    window.scrollTo?.(0,0);
  },[page,asleep]);
  useLayoutEffect(()=>{
    const area = main.current;
    if(quiet || reduced || page===0 || page===2) return;
    const ctx = gsap.context(()=>{
      if(!asleep) gsap.from(area, {opacity:.72, y:9, duration:.36, ease:'power2.out'});
      if(asleep) gsap.from('.landing', {opacity:0, y:-42, duration:.75});
    }, area);
    return ()=> ctx.revert();
  },[page, asleep, quiet, reduced]);
  useLayoutEffect(()=>{
    if(still || !turn) return;
    const ctx = gsap.context(()=>{
      const item = main.current.querySelector('.gift, .response');
      if(item) gsap.from(item, {opacity:0, scale:.92, y:6, transformOrigin:'center bottom', duration:.38});
    },main.current);
    return ()=>ctx.revert();
  }, [turn, still, page]);
  useEffect(()=>()=>{opening.current?.kill()},[]);

  function go(index){
    opening.current?.kill();
    opening.current=null;
    finish(false);
    setPage(index);
  }
  function open(){
    if(still) return go(1);
    if(opening.current) return;
    opening.current = gsap.to('.flap',{scaleY:-.8, transformOrigin:'50% 0%',duration:.4,onComplete:()=>go(1)});
  }
  function draw(){
    if(!remaining.current.length) remaining.current = [...notes];
    const pile = remaining.current;
    let i = Math.floor(Math.random()*pile.length);
    if(pile[i]===note) i=(i+1)%pile.length;
    setNote(pile.splice(i,1)[0]);
    setTurn(turn+1);
  }
  function treat(kind){
    if(kind==='kiss') setKisses(kisses+1);
    setGift(kind===gift && kind==='sleep'?'':kind);
    setTurn(turn+1);
  }
  const next = (label, action=()=>go(page+1)) => <button className="primary" onClick={action}>{label} <span aria-hidden="true">♡</span></button>;
  return <div className={'world'+(dim?' dim':'')}>
    <header>
      <div className="brand"><Bow/> For Sophal</div>
      <button className="mode" aria-pressed={quiet} onClick={()=>{setQuiet(!quiet); if(opening.current)go(1)}}>
        <svg viewBox="0 0 24 24" width="18" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true"><path d="M20 15A9 9 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="M17 3v7m-3-3.5h6"/></svg>
        Headache mode <i/>
      </button>
    </header>
    <Song/>
    <main ref={main} tabIndex="-1" aria-label={sections[page]}>
      {page===0 && <section className="welcome">
        <button className="artButton" aria-label="Open envelope" onClick={open}><Kitty/></button>
        <h1>For my precious <em>Sophal</em></h1>
        <div className="script"><span>♡</span> aka my favourite little Snorlax <span>♡</span></div>
        <p>I heard someone had a really long day…</p>
        {next('Open your little surprise',open)}
      </section>}
      {page===1 && <section>
        <h1>About that <em>green bhaku…</em></h1>
        <p>Tap either one, baby. I have a little thought about both.</p>
        <div className="options">
          {['Green','Golden'].map(c=><button key={c} aria-pressed={colour===c} onClick={()=>{choose(c);setTurn(turn+1)}}><Bhaku green={c==='Green'}/>{c}</button>)}
        </div>
        <div aria-live="polite" className="response">
          {colour==='Golden'?'Golden is pretty too, but I’m pretty sure you’re the most precious thing here. ♡':colour==='Green'?<>Remember how happy you were when you first saw it? That moment is yours, baby. Nobody else wearing it can take that away. <strong>Green would be very lucky to be worn by you.</strong></>:<>It’s okay if you feel differently about it now. You know what nobody else can wear? <strong>Your smile, your charm, and that precious little personality.</strong></>}
        </div>
        {next('Take me to my care package')}
      </section>}
      {page===2 && <section>
        <h1>Emergency <em>boyfriend care</em></h1>
        <Kitty mood={gift||'hug'}/>
        <div className="options treats">
          {Object.entries(gifts).map(([id,[label]],i)=><button key={id} aria-pressed={gift===id} onClick={()=>treat(id)}><span aria-hidden="true">{id==='flowers'?<LilyIcon/>:['💋','🫂','💐','💤'][i]}</span>{label}</button>)}
        </div>
        <div aria-live="polite" className="response">{gift==='kiss'&&<strong>{kisses} forehead {kisses===1?'kiss':'kisses'} ♡ </strong>}{gift?gifts[gift][1]:'Pick anything you need. Unlimited refills, always.'}</div>
        {next('A little more love')}
      </section>}
      {page===3 && <section>
        <h1>Why you’re so <em>precious</em></h1>
        <button className="jar" onClick={draw} aria-label="Draw a love note"><Jar/></button>
        <div aria-live="polite" className="response paper">{note || 'Tap the jar, my love. I tucked some little reminders inside.'}</div>
        {next(note?'Another note':'Pick a note',draw)}
        <button className="link" onClick={()=>go(4)}>Read my goodnight letter →</button>
      </section>}
      {page===4 && !asleep && <section className="letter">
        <h1>My dearest <em>Sophal,</em></h1>
        <p>You’ve been out for so long and were freezing the entire time. I hope that headache goes away and never comes back again.</p>
        <p>Just take a normal breath and make sure everything is calm and light. Since you’re my strong, independent woman, these light headaches are nothing for you.</p>
        <p>Also, sorry for not keeping my word, being late, and making you all worried despite you having a bad headache. I’m really sorry for that. Please forgive me, Your Highness, and look after yourself.</p>
        <p>Just get comfy, have some water, put your phone down whenever you need to, and let my little Snorlax rest.</p>
        <p>Green, golden, pink, or even if you’re wrapped in a tortilla… you’re always going to be my prettiest girl.</p>
        <div className="script">I love you, forever and always.<br/>Your stupid psyduck ♡</div>
        {next('Okay, one last forehead kiss',()=>finish(true))}
      </section>}
      {asleep && <section><Kitty mood="sleep" goodnight/><h1>Sweet dreams, <em>my precious girl.</em></h1><button className="link" onClick={()=>go(0)}>Back to the envelope ♡</button></section>}
    </main>
    <nav aria-label="Love letter pages">{sections.map((label,i)=><button key={label} aria-label={label} aria-current={i===page?'step':undefined} onClick={()=>go(i)}>{i===page?'♥':<i/>}</button>)}</nav>
  </div>;
}
export default App;
