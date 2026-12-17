import { render, screen, fireEvent } from '@testing-library/react';
import App, { notes } from './App';

window.scrollTo = jest.fn();
const click = name => fireEvent.click(screen.getByRole('button',{name}));

test('the music player loads on request and stays mounted across pages',()=>{
  render(<App/>);
  const player = () => screen.queryByTitle(/Paramore on Spotify/);
  expect(player()).toBeNull();
  click(/The Only Exception/);
  const frame = player();
  expect(frame).toHaveAttribute('src',expect.stringContaining('spotify.com/embed/track/'));
  click('Love notes');
  expect(player()).toBe(frame);
  click(/The Only Exception/);
  expect(player()).toBeNull();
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
