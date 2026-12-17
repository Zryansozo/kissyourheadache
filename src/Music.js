import {useState, useEffect, useRef, useImperativeHandle, useLayoutEffect} from 'react';
import {gsap} from 'gsap';

import {createEffects} from './Effects';

function usePreference(key, initial){
  const [value,setValue]=useState(()=>{
    try{
      const saved=window.localStorage.getItem(key);
      return saved===null?initial:saved==='true';
    }catch{return initial}
  });
  function update(next){
    setValue(next);
    try{window.localStorage.setItem(key,String(next))}catch{ /* Private browsing */ }
  }
  return [value,update];
}

// One player for the whole story. Start synchronously inside the user's tap.
export default function Music({quiet, controller}){
  const audio=useRef(null);
  const started=useRef(false);
  const gain=useRef(null);
  const [playing,setPlaying]=useState(false);
  const [muted,setMuted]=usePreference('sophal.musicMuted',false);
  const [autoStart,setAutoStart]=usePreference('sophal.startMusic',true);
  const [effects,setEffects]=usePreference('sophal.effects',true);
  const sound=useRef(null);
  const [available,setAvailable]=useState(true);
  const enabled=effects&&!quiet&&available;

  function cue(name,options,turningOn=false){
    if(quiet||!available||(!effects&&!turningOn))return;
    try{
      if(!sound.current){
        const Audio=window.AudioContext||window.webkitAudioContext;
        if(!Audio)return;
        const context=new Audio();
        sound.current={context,engine:createEffects(context)};
        sound.current.engine.mix(!audio.current.paused&&!audio.current.muted);
      }
      const {context,engine}=sound.current;
      if(context.state!=='running')context.resume().catch(()=>engine.silence());
      engine.play(name,options);
    }catch{
      // The story and MP3 stay usable when a device denies Web Audio.
      setAvailable(false);
    }
  }
  useLayoutEffect(()=>{
    if(!enabled)sound.current?.engine.silence();
  },[enabled]);
  useEffect(()=>{
    sound.current?.engine.mix(playing&&!muted);
  },[playing,muted]);
  useEffect(()=>{
    function onVisibility(){if(document.hidden)sound.current?.engine.silence()}
    document.addEventListener('visibilitychange',onVisibility);
    return ()=>{
      document.removeEventListener('visibilitychange',onVisibility);
      sound.current?.context.close();
      sound.current=null;
    };
  },[]);
  const [error,setError]=useState('');
  const volume=quiet?.075:.32;

  function play(){
    const el=audio.current;
    setError('');
    if(el.error) el.load();
    el.volume=0;
    // Some mobile browsers only expose volume via a Web Audio gain node.
    const Context=window.AudioContext||window.webkitAudioContext;
    if(el.volume!==0 && !gain.current && Context){
      try{
        const ctx=new Context();
        const node=ctx.createGain();
        node.gain.value=0;
        ctx.createMediaElementSource(el).connect(node).connect(ctx.destination);
        gain.current=node;
      } catch { /* Leave native controls usable if Web Audio is unavailable. */ }
    }
    gain.current?.context.resume().catch(()=>{});
    started.current=true;
    el.play().catch(err=>{
      if(err.name==='AbortError')return;
      setPlaying(false);
      setError('Tap to retry music');
    });
  }

  useImperativeHandle(controller,()=>({
    cue,
    open(instant){
      if(!started.current&&autoStart)play();
      cue('envelope',{instant});
    }
  }));

  useEffect(()=>{
    if(!playing)return;
    const param=gain.current?.gain;
    const fade=param
      ? gsap.to(param,{value:volume,duration:1.4,ease:'sine.inOut'})
      : gsap.to(audio.current,{volume,duration:1.4,ease:'sine.inOut'});
    return ()=>fade.kill();
  },[volume,playing]);
  useEffect(()=>()=>{gain.current?.context.close()},[]);

  return <aside className="music" aria-label="Music">
    <audio ref={audio} src="./sophal.mp3" preload="metadata" muted={muted} loop
      onPlaying={()=>{setPlaying(true);setError('')}}
      onPause={()=>setPlaying(false)}
      onError={()=>{setPlaying(false);setError('Tap to retry music')}}/>
    <button className="track" aria-label={(playing?'Pause':'Play')+' The Only Exception by Paramore'}
      onClick={()=>{
        const resume=audio.current.paused;
        setAutoStart(resume);
        if(resume)play();else audio.current.pause();
      }}>
      <b aria-hidden="true">{playing?'Ⅱ':'▶'}</b>
      <span>{error||<>The Only Exception <i>· Paramore</i></>}</span>
      <span className={'bars'+(playing&&!muted?' active':'')} aria-hidden="true">
        <i/><i/><i/><i/><i/>
      </span>
    </button>
    <button className="mute" aria-label={muted?'Unmute music':'Mute music'}
      onClick={()=>{audio.current.muted=!muted;setMuted(!muted)}}>
      <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9h4l5-4v14l-5-4H3Z"/>
        <path d={muted?'M16 9l6 6m0-6-6 6':'M16 9q3 3 0 6m3-9q6 6 0 12'}/>
      </svg>
    </button>
    <button className="effects" aria-label="Sound effects" aria-pressed={enabled}
      title={quiet?'Effects silenced in headache mode':!available?'Effects unavailable':enabled?'Mute sound effects':'Enable sound effects'}
      disabled={quiet||!available} onClick={()=>{
        if(!effects)cue('pop',{},true);
        setEffects(!effects);
      }}>
      <svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.8" fill="none">
        <path d="M10 3Q11 11 18 12Q11 13 10 21Q9 13 2 12Q9 11 10 3Z" />
        <path d="M19 2v6M16 5h6M19 16v5m-2.5-2.5h5"/>
        {!enabled&&<path d="M3 3l18 18" strokeWidth="2.5"/>}
      </svg>
      Effects
    </button>
  </aside>
}
