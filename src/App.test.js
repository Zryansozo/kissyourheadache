import { render, screen, fireEvent } from '@testing-library/react';
import App, { notes } from './App';

jest.mock('./World',()=>({renderWorld:jest.fn(),trails:()=>()=>{}}));
window.scrollTo = jest.fn();
const click = name => fireEvent.click(screen.getByRole('button',{name}));

beforeEach(()=>{
  localStorage.clear();
  jest.spyOn(HTMLMediaElement.prototype,'play').mockImplementation(function(){
    Object.defineProperty(this,'paused',{configurable:true,value:false});
    this.dispatchEvent(new Event('playing'));
    return Promise.resolve();
  });
  jest.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(function(){
    Object.defineProperty(this,'paused',{configurable:true,value:true});
    this.dispatchEvent(new Event('pause'));
  });
});
afterEach(()=>jest.restoreAllMocks());

test('opening the envelope starts one loop and respects manual pause and mute',()=>{
  const {container}=render(<App/>);
  const song=container.querySelector('audio');
  expect(song).toHaveAttribute('src','./sophal.mp3');
  expect(song.loop).toBe(true);
  expect(song.play).not.toHaveBeenCalled();
  click('Headache mode');
  click('Open envelope');
  expect(song.play).toHaveBeenCalledTimes(1);
  song.currentTime=25;
  click('Mute music');
  expect(song.muted).toBe(true);
  click('Love notes');
  expect(container.querySelector('audio')).toBe(song);
  click(/Pause The Only Exception/);
  click('Open envelope');
  expect(song.play).toHaveBeenCalledTimes(1);
  click(/Play The Only Exception/);
  expect(song.currentTime).toBe(25);
  click('Unmute music');
  expect(song.muted).toBe(false);
});

test('quiet mode supports the complete story and repeatable care', ()=>{
  render(<App/>);
  click('Headache mode');
  click('Open envelope');
  click('Green');
  expect(screen.getByText(/very lucky/)).toBeInTheDocument();
  click('Golden');
  expect(screen.getByText(/Golden is pretty/)).toBeInTheDocument();
  click('Take me to my care package');
  click('Forehead kisses');
  click('Forehead kisses');
  expect(screen.getByText(/2 forehead kisses/)).toBeVisible();
  click('Big hug');
  click('Hug Snorlax and Psyduck again');
  expect(screen.getByText(/Come here, baby/)).toBeVisible();
  click('Lilies');
  expect(screen.getByText(/got lilies/)).toBeVisible();
  click('Snorlax mode');
  expect(screen.getByText(/Blanket tucked/)).toBeVisible();
  click('A little more love');
  click('Read my goodnight letter →');
  click('Okay, one last forehead kiss');
  expect(screen.getByText(/Sweet dreams/)).toBeVisible();
  click('Back to the envelope ♡');
  expect(screen.getByRole('button',{name:'Headache mode'})).toHaveAttribute('aria-pressed','true');
});
test('jar draws every note once before refilling',()=>{
  render(<App/>);
  click('Headache mode');
  click('Love notes');
  const seen = new Set();
  for(const note of notes){
    click('Draw a love note');
    seen.add(screen.getByText(text=>notes.includes(text)).textContent);
  }
  expect(seen).toEqual(new Set(notes));
  click('Another note');
  expect(screen.getByText(text=>notes.includes(text))).toBeVisible();
});

test('effects and song controls remember independent settings with a temporary quiet override',()=>{
  const {unmount}=render(<App/>);
  const toggle=()=>screen.getByRole('button',{name:'Sound effects'});
  expect(toggle()).toHaveAttribute('aria-pressed','true');
  click('Mute music');
  expect(toggle()).toHaveAttribute('aria-pressed','true');
  click('Sound effects');
  unmount();
  const {container}=render(<App/>);
  expect(container.querySelector('audio').muted).toBe(true);
  expect(toggle()).toHaveAttribute('aria-pressed','false');
  click('Sound effects');
  click('Headache mode');
  expect(toggle()).toBeDisabled();
  expect(toggle()).toHaveAttribute('aria-pressed','false');
  click('Headache mode');
  expect(toggle()).toBeEnabled();
  expect(toggle()).toHaveAttribute('aria-pressed','true');
  expect(container.querySelector('audio').muted).toBe(true);
});

test('a manually paused song stays paused on the next visit',()=>{
  const {unmount}=render(<App/>);
  click(/Play The Only Exception/);
  click(/Pause The Only Exception/);
  unmount();
  const {container}=render(<App/>);
  click('Headache mode');
  click('Open envelope');
  expect(container.querySelector('audio').paused).toBe(true);
});
