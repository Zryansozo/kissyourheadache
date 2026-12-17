// A single short-lived voice group per gesture. All times are on the audio clock.
export function createEffects(context) {
  const output = context.createGain();
  output.connect(context.destination);
  const noise = context.createBuffer(1, context.sampleRate, context.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

  let active;
  let lastTime = -Infinity;
  let lastCue;
  function mix(withMusic) {
    output.gain.setTargetAtTime(withMusic ? 0.57 : 0.88, context.currentTime, 0.035);
  }
  function silence() {
    if (!active) return;
    const now = context.currentTime;
    const {bus,sources} = active;
    bus.gain.setTargetAtTime(0, now, 0.005);
    for (const source of sources) source.stop(now + 0.025);
    active = undefined;
  }
  function play(cue, {opening=false, repeat=false, instant=false}={}) {
    const now = context.currentTime;
    if (cue === lastCue && now - lastTime < 0.085) return;
    lastCue = cue;
    lastTime = now;
    silence();
    const bus = context.createGain();
    bus.connect(output);
    const sources = new Set();
    active = {bus,sources};
    const pitch = 0.967 + Math.random() * 0.066;

    function voice(source, endNode, start, length, volume, attack) {
      const env = context.createGain();
      const at = now + start + 0.006;
      env.gain.setValueAtTime(0, at);
      env.gain.linearRampToValueAtTime(volume, at + attack);
      env.gain.exponentialRampToValueAtTime(0.00001, at + length);
      endNode.connect(env).connect(bus);
      sources.add(source);
      source.onended = () => {
        source.disconnect();
        endNode.disconnect();
        env.disconnect();
        sources.delete(source);
        if (!sources.size) {
          bus.disconnect();
          if (active?.bus === bus) active = undefined;
        }
      };
      source.start(at);
      source.stop(at + length + 0.01);
    }
    function tone(at, from, to, length, volume, attack=0.009) {
      const oscillator = context.createOscillator();
      oscillator.frequency.setValueAtTime(from*pitch, now+at);
      oscillator.frequency.exponentialRampToValueAtTime(to*pitch, now+at+length*0.64);
      voice(oscillator, oscillator, at, length, volume, attack);
    }
    function air(at, from, to, length, volume, attack) {
      const source = context.createBufferSource();
      source.buffer = noise;
      source.playbackRate.value = 0.88 + Math.random()*0.22;
      const filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 0.85;
      filter.frequency.setValueAtTime(from*pitch,now+at);
      filter.frequency.exponentialRampToValueAtTime(to*pitch,now+at+length*0.75);
      source.connect(filter);
      voice(source, filter, at, length, volume, attack);
    }
    function bell(at, hz, volume=0.046) {
      tone(at,hz,hz,0.61,volume,0.015);
      tone(at,hz*2.006,hz*2,0.28,volume*0.18);
    }
    function paper(at) {
      air(at,640,2200,0.33,0.15,0.074);
      for(let n=0;n<6;n++){
        air(at+n*0.036,1300+Math.random()*1400,880,0.08,0.058,0.006);
      }
      air(at+0.16,1850,440,0.31,0.125,0.04);
    }
    function pop(at) {
      tone(at,370,754,0.135,0.095,0.012);
      tone(at,175,263,0.125,0.054);
    }
    function kiss(at) {
      air(at,700,1580,0.135,0.095,0.08);
      tone(at+0.071,420,840,0.112,0.104,0.018);
      tone(at+0.087,213,148,0.115,0.068);
      air(at+0.091,2400,820,0.096,0.144,0.003);
    }
    if(opening) {
      air(0,420,1390,0.26,0.21,0.051);
      tone(0,245,126,0.18,0.093);
      pop(instant?0.04:0.167);
    }
    const delay=opening&&!instant?0.23:0;
    switch(cue){
      case 'envelope':
        paper(0);
        bell(instant?0.09:0.31,784);
        bell(instant?0.17:0.45,1046,0.035);
        break;
      case 'Green':
      case 'Golden':
        air(0,350,1290,0.41,0.195,0.102);
        air(0.094,1300,420,0.34,0.126,0.062);
        if(cue==='Golden')bell(0.171,880);
        break;
      case 'kiss':
        kiss(delay);
        break;
      case 'hug': {
        const squeeze=instant?0:repeat?0.055:0.69;
        air(squeeze,470,905,0.44,0.151,0.102);
        tone(squeeze,255,390,0.35,0.065,0.084);
        tone(squeeze+0.112,363,232,0.27,0.047,0.049);
        bell(squeeze+0.245,repeat?659:587,0.032);
        bell(squeeze+0.36,880,0.027);
        break;
      }
      case 'flowers':
        [523,659,784,1046].forEach((hz,i)=>bell(delay+0.093+i*0.154,hz,0.038));
        break;
      case 'sleep':
        [659,523,392].forEach((hz,i)=>bell(delay+i*0.215,hz,0.034));
        break;
      case 'note':
        bell(0,1175,0.033);
        tone(0,540,490,0.144,0.057);
        paper(instant?0.054:0.178);
        break;
      case 'letter':
        paper(0);
        air(0.12,480,1100,0.44,0.13,0.12);
        break;
      case 'goodnight':
        kiss(0);
        [523,659,784,523].forEach((hz,i)=>bell(0.215+i*0.195,hz,0.033));
        break;
      case 'navigate':
        pop(0);
        air(0.021,1040,310,0.355,0.128,0.095);
        break;
      default:
        pop(0);
    }
  }
  return {play,mix,silence};
}
