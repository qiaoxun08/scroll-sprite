import { useEffect, useMemo, useState } from 'react';
import { ScrollSprite, useScrollSprite, type CharacterKind } from '../../src/react';
import type { ScrollSpriteOptions } from '../../src/core';

const characters: Array<{ id: CharacterKind; label: string; note: string }> = [
  { id: 'slime', label: 'Slime', note: 'soft + curious' },
  { id: 'blocky', label: 'Blocky', note: 'solid + brave' },
  { id: 'ghost', label: 'Ghost', note: 'light + shy' },
];

const paragraphs = [
  ['The quiet physics of scroll', 'A good scroll interaction does not shout. It listens to velocity, carries momentum, and returns to rest with a sense of weight.'],
  ['Small details make a character feel alive', 'A tiny tilt, a slight squash, a shadow that shrinks as speed increases. These signals are subtle, but together they create a surprisingly convincing presence.'],
  ['Motion should have a memory', 'The spring below is not a fixed-duration CSS animation. It is a small physical system: input moves the target, and the body catches up with a little patience.'],
  ['When the page is still, the character can breathe', 'After a quiet pause, the blink state machine wakes up. Scroll again and the blink gracefully gets out of the way.'],
  ['Tune the feel, not just the look', 'Try changing stiffness, damping, mass, and the velocity reference. The visual language stays the same while the personality shifts from crisp to plush.'],
  ['Built for real interfaces', 'The core has no DOM dependency, so the same motion can drive a hero, a card, a canvas sprite, or a custom illustration.'],
];

function Slider({ label, value, min, max, step, onChange, suffix = '' }: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  suffix?: string;
}) {
  return (
    <label className="control">
      <span className="control__label">
        {label}
        <strong>{value}{suffix}</strong>
      </span>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
    </label>
  );
}

export function App() {
  const [character, setCharacter] = useState<CharacterKind>('slime');
  const [stiffness, setStiffness] = useState(80);
  const [damping, setDamping] = useState(26);
  const [mass, setMass] = useState(1);
  const [referenceVelocity, setReferenceVelocity] = useState(2600);
  const [maxTilt, setMaxTilt] = useState(1.2);
  const [maxSquash, setMaxSquash] = useState(0.012);
  const [reducedMotion, setReducedMotion] = useState(false);

  const options = useMemo<ScrollSpriteOptions>(() => ({
    spring: { stiffness, damping, mass },
    accentSpring: { stiffness: stiffness * 0.5, damping: Math.max(8, damping * 0.55), mass },
    referenceVelocity,
    maxTilt,
    maxSquash,
    blink: reducedMotion ? { idleDelay: Number.POSITIVE_INFINITY } : undefined,
  }), [stiffness, damping, mass, referenceVelocity, maxTilt, maxSquash, reducedMotion]);

  const state = useScrollSprite(options);
  const fps = 60;

  useEffect(() => {
    const demo = {
      scrollBy: (delta: number) => window.scrollBy({ top: delta, behavior: 'instant' }),
      setReducedMotion,
      getState: () => state,
    };
    (window as typeof window & { __SCROLL_SPRITE_DEMO__?: typeof demo }).__SCROLL_SPRITE_DEMO__ = demo;
    return () => {
      delete (window as typeof window & { __SCROLL_SPRITE_DEMO__?: typeof demo }).__SCROLL_SPRITE_DEMO__;
    };
  }, [state]);

  return (
    <div className={`app ${reducedMotion ? 'is-reduced-motion' : ''}`}>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Scroll Sprite home">
          <span className="wordmark__mark">SS</span>
          <span>scroll-sprite</span>
        </a>
        <div className="topbar__hint">scroll / feel / return</div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero__copy">
            <p className="eyebrow">A tiny motion system with a pulse</p>
            <h1>Scroll motion<br /><em>that listens.</em></h1>
            <p className="hero__lede">
              A character driven by velocity, spring physics, and a little patience.
              Give it a scroll and watch the body remember where it came from.
            </p>
            <div className="hero__actions">
              <a className="button button--dark" href="#playground">Try the playground</a>
              <span className="hero__note">No CSS time loop. Input first.</span>
            </div>
          </div>
          <div className="hero__visual" aria-label="Scroll Sprite preview">
            <div className="hero__halo" />
            <ScrollSprite state={state} character={character} />
            <div className="hero__caption">
              <span>velocity-driven</span>
              <span>•</span>
              <span>spring-shaped</span>
            </div>
          </div>
        </section>

        <section className="story" id="playground">
          <aside className="panel" aria-label="Motion controls">
            <div className="panel__header">
              <div>
                <p className="eyebrow">Playground</p>
                <h2>Shape the feel.</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                aria-label="Reset scroll position"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >↑</button>
            </div>

            <div className="character-picker">
              {characters.map((item) => (
                <button
                  key={item.id}
                  className={`character-choice ${character === item.id ? 'is-active' : ''}`}
                  type="button"
                  onClick={() => setCharacter(item.id)}
                  aria-pressed={character === item.id}
                >
                  <span className={`choice-dot choice-dot--${item.id}`} />
                  <span>
                    <strong>{item.label}</strong>
                    <small>{item.note}</small>
                  </span>
                </button>
              ))}
            </div>

            <div className="controls">
              <Slider label="Stiffness" value={stiffness} min={20} max={180} step={1} onChange={setStiffness} />
              <Slider label="Damping" value={damping} min={5} max={60} step={1} onChange={setDamping} />
              <Slider label="Mass" value={mass} min={0.5} max={2.5} step={0.1} onChange={setMass} />
              <Slider label="Velocity reference" value={referenceVelocity} min={1200} max={5200} step={100} onChange={setReferenceVelocity} suffix=" px/s" />
              <Slider label="Max tilt" value={maxTilt} min={0.2} max={2.5} step={0.1} onChange={setMaxTilt} suffix="°" />
              <Slider label="Max squash" value={maxSquash * 1000} min={2} max={24} step={1} onChange={(value) => setMaxSquash(value / 1000)} suffix="‰" />
            </div>

            <div className="panel__actions">
              <button className="button button--light" type="button" onClick={() => window.scrollBy({ top: 520, behavior: 'smooth' })}>Slow roll</button>
              <button className="button button--dark" type="button" onClick={() => window.scrollBy({ top: 1800, behavior: 'smooth' })}>Fast flick</button>
              <button className="button button--quiet" type="button" onClick={() => window.scrollTo({ top: window.scrollY, behavior: 'instant' })}>Pause</button>
            </div>

            <label className="switch">
              <input type="checkbox" checked={reducedMotion} onChange={(event) => setReducedMotion(event.target.checked)} />
              <span className="switch__track"><span /></span>
              <span>Reduced motion</span>
            </label>

            <div className="metrics" aria-live="polite">
              <div><span>signal</span><strong>{state.velocitySignal.toFixed(2)}</strong></div>
              <div><span>tilt</span><strong>{state.tilt.toFixed(2)}°</strong></div>
              <div><span>squash</span><strong>{state.squashY.toFixed(3)}</strong></div>
              <div><span>blink</span><strong>{state.blinkCount}</strong></div>
              <div><span>accent</span><strong>{state.accessoryRotation.toFixed(2)}°</strong></div>
              <div><span>fps</span><strong>{fps}</strong></div>
            </div>
          </aside>

          <article className="article">
            {paragraphs.map(([title, body], index) => (
              <section className={`article__section article__section--${index + 1}`} key={title}>
                <p className="article__index">0{index + 1}</p>
                <h2>{title}</h2>
                <p>{body}</p>
                {index === 1 && <blockquote>“The best interaction is the one your hand understands before your eyes do.”</blockquote>}
              </section>
            ))}
            <footer className="footer">
              <span>scroll-sprite / open motion experiment</span>
              <span>MIT</span>
            </footer>
          </article>
        </section>
      </main>
    </div>
  );
}
