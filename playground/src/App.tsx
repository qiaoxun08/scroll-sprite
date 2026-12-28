import { useEffect, useMemo, useState } from 'react';
import { ScrollSprite, useScrollSprite, type CharacterKind } from '../../src/react';
import type { ScrollSpriteOptions } from '../../src/core';

type Lang = 'zh' | 'en';

const characters: Array<{ id: CharacterKind; key: 'slime' | 'blocky' | 'ghost' }> = [
  { id: 'slime', key: 'slime' },
  { id: 'blocky', key: 'blocky' },
  { id: 'ghost', key: 'ghost' },
];

const copy = {
  zh: {
    htmlLang: 'zh-CN',
    title: 'Scroll Sprite — 会听懂滚动的动效',
    topHint: '滚动 / 感受 / 回弹',
    language: 'EN',
    eyebrow: '一个有呼吸感的微型动效系统',
    titleA: '会听懂滚动的',
    titleB: '动效小角色。',
    lede: '一个由滚动速度、弹簧物理和一点耐心驱动的小角色。滚动页面，看它记住自己的运动轨迹。',
    try: '试试 Playground',
    note: '没有 CSS 时间循环，输入优先。',
    previewLabel: 'Scroll Sprite 预览',
    captionA: '速度驱动',
    captionB: '弹簧塑形',
    playground: 'Playground',
    shape: '调出你的手感。',
    reset: '回到顶部',
    characterLabels: {
      slime: { label: '史莱姆', note: '柔软 + 好奇' },
      blocky: { label: '方块怪', note: '扎实 + 勇敢' },
      ghost: { label: '小幽灵', note: '轻盈 + 害羞' },
    },
    controls: {
      stiffness: '刚度',
      damping: '阻尼',
      mass: '质量',
      referenceVelocity: '速度参考值',
      maxTilt: '最大倾斜',
      maxSquash: '最大挤压',
    },
    actions: { slow: '慢滚', fast: '快滚', pause: '暂停' },
    reduced: '减弱动态效果',
    metrics: {
      signal: '信号',
      tilt: '倾斜',
      squash: '挤压',
      blink: '眨眼',
      accent: '跟随',
      fps: '帧率',
    },
    sections: [
      ['滚动的安静物理', '好的滚动交互不会大声喧哗。它读取速度，携带惯性，然后带着重量感回到静止。'],
      ['小细节让角色活起来', '轻微的倾斜、小小的压扁、随速度缩小的影子。这些信号很克制，但组合起来会形成惊人的存在感。'],
      ['动效应该有记忆', '下面的弹簧不是固定时长的 CSS 动画，而是一个小型物理系统：输入改变目标，身体再带着一点耐心追上来。'],
      ['页面安静下来时，角色可以呼吸', '安静片刻后，眨眼状态机才会醒来。再次滚动时，它会优雅地让开。'],
      ['调手感，而不只是调外观', '试试改变刚度、阻尼、质量和速度参考值。视觉语言不变，但性格会从利落变成柔软。'],
      ['为真实界面而生', '核心没有 DOM 依赖，同一套运动可以驱动 Hero、卡片、Canvas 小角色或自定义插画。'],
    ],
    quote: '“最好的交互，是你的手比眼睛先理解它。”',
    footerA: 'scroll-sprite / 开放动效实验',
    footerB: 'MIT',
  },
  en: {
    htmlLang: 'en',
    title: 'Scroll Sprite — motion that listens',
    topHint: 'scroll / feel / return',
    language: '中文',
    eyebrow: 'A tiny motion system with a pulse',
    titleA: 'Scroll motion',
    titleB: 'that listens.',
    lede: 'A character driven by velocity, spring physics, and a little patience. Give it a scroll and watch the body remember where it came from.',
    try: 'Try the playground',
    note: 'No CSS time loop. Input first.',
    previewLabel: 'Scroll Sprite preview',
    captionA: 'velocity-driven',
    captionB: 'spring-shaped',
    playground: 'Playground',
    shape: 'Shape the feel.',
    reset: 'Back to top',
    characterLabels: {
      slime: { label: 'Slime', note: 'soft + curious' },
      blocky: { label: 'Blocky', note: 'solid + brave' },
      ghost: { label: 'Ghost', note: 'light + shy' },
    },
    controls: {
      stiffness: 'Stiffness',
      damping: 'Damping',
      mass: 'Mass',
      referenceVelocity: 'Velocity reference',
      maxTilt: 'Max tilt',
      maxSquash: 'Max squash',
    },
    actions: { slow: 'Slow roll', fast: 'Fast flick', pause: 'Pause' },
    reduced: 'Reduced motion',
    metrics: {
      signal: 'signal',
      tilt: 'tilt',
      squash: 'squash',
      blink: 'blink',
      accent: 'accent',
      fps: 'fps',
    },
    sections: [
      ['The quiet physics of scroll', 'A good scroll interaction does not shout. It listens to velocity, carries momentum, and returns to rest with a sense of weight.'],
      ['Small details make a character feel alive', 'A tiny tilt, a slight squash, a shadow that shrinks as speed increases. These signals are subtle, but together they create a surprisingly convincing presence.'],
      ['Motion should have a memory', 'The spring below is not a fixed-duration CSS animation. It is a small physical system: input moves the target, and the body catches up with a little patience.'],
      ['When the page is still, the character can breathe', 'After a quiet pause, the blink state machine wakes up. Scroll again and the blink gracefully gets out of the way.'],
      ['Tune the feel, not just the look', 'Try changing stiffness, damping, mass, and the velocity reference. The visual language stays the same while the personality shifts from crisp to plush.'],
      ['Built for real interfaces', 'The core has no DOM dependency, so the same motion can drive a hero, a card, a canvas sprite, or a custom illustration.'],
    ],
    quote: '“The best interaction is the one your hand understands before your eyes do.”',
    footerA: 'scroll-sprite / open motion experiment',
    footerB: 'MIT',
  },
} as const;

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
  const [language, setLanguage] = useState<Lang>(() => {
    const saved = localStorage.getItem('scroll-sprite-language');
    return saved === 'en' || saved === 'zh' ? saved : 'zh';
  });
  const [character, setCharacter] = useState<CharacterKind>('slime');
  const [stiffness, setStiffness] = useState(80);
  const [damping, setDamping] = useState(26);
  const [mass, setMass] = useState(1);
  const [referenceVelocity, setReferenceVelocity] = useState(2600);
  const [maxTilt, setMaxTilt] = useState(1.2);
  const [maxSquash, setMaxSquash] = useState(0.012);
  const [reducedMotion, setReducedMotion] = useState(false);
  const t = copy[language];

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = t.title;
    localStorage.setItem('scroll-sprite-language', language);
  }, [language, t.htmlLang, t.title]);

  const options = useMemo<ScrollSpriteOptions>(() => ({
    spring: { stiffness, damping, mass },
    accentSpring: { stiffness: stiffness * 0.5, damping: Math.max(8, damping * 0.55), mass },
    referenceVelocity,
    maxTilt,
    maxSquash,
    blink: reducedMotion
      ? { idleDelay: Number.POSITIVE_INFINITY }
      : { idleDelay: 1.2, minGap: 1.8, maxGap: 2.6 },
  }), [stiffness, damping, mass, referenceVelocity, maxTilt, maxSquash, reducedMotion]);

  const state = useScrollSprite(options);
  const motionState = reducedMotion
    ? {
        ...state,
        velocitySignal: 0,
        tilt: 0,
        bodyVelocity: 0,
        squashX: 1,
        squashY: 1,
        shadowScale: 1,
        shadowOpacity: 1,
        accessoryRotation: 0,
        blinkClosure: 0,
      }
    : state;

  useEffect(() => {
    const demo = {
      scrollBy: (delta: number) => window.scrollBy({ top: delta, behavior: 'instant' }),
      setReducedMotion,
      setLanguage,
      getState: () => motionState,
    };
    (window as typeof window & { __SCROLL_SPRITE_DEMO__?: typeof demo }).__SCROLL_SPRITE_DEMO__ = demo;
    return () => {
      delete (window as typeof window & { __SCROLL_SPRITE_DEMO__?: typeof demo }).__SCROLL_SPRITE_DEMO__;
    };
  }, [motionState]);

  return (
    <div className={`app ${reducedMotion ? 'is-reduced-motion' : ''}`}>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Scroll Sprite home">
          <span className="wordmark__mark">SS</span>
          <span>scroll-sprite</span>
        </a>
        <div className="topbar__right">
          <button
            className="language-toggle"
            type="button"
            onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
            aria-label={language === 'zh' ? 'Switch to English' : '切换到中文'}
          >{t.language}</button>
          <div className="topbar__hint">{t.topHint}</div>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero__copy">
            <p className="eyebrow">{t.eyebrow}</p>
            <h1>{t.titleA}<br /><em>{t.titleB}</em></h1>
            <p className="hero__lede">{t.lede}</p>
            <div className="hero__actions">
              <a className="button button--dark" href="#playground">{t.try}</a>
              <span className="hero__note">{t.note}</span>
            </div>
          </div>
          <div className="hero__visual" aria-label={t.previewLabel}>
            <div className="hero__halo" />
            <ScrollSprite state={motionState} character={character} />
            <div className="hero__caption">
              <span>{t.captionA}</span>
              <span>•</span>
              <span>{t.captionB}</span>
            </div>
          </div>
        </section>

        <section className="story" id="playground">
          <aside className="panel" aria-label={t.playground}>
            <div className="panel__header">
              <div>
                <p className="eyebrow">{t.playground}</p>
                <h2>{t.shape}</h2>
              </div>
              <button
                className="icon-button"
                type="button"
                aria-label={t.reset}
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >↑</button>
            </div>

            <div className="character-picker">
              {characters.map((item) => {
                const labels = t.characterLabels[item.key];
                return (
                  <button
                    key={item.id}
                    className={`character-choice ${character === item.id ? 'is-active' : ''}`}
                    type="button"
                    onClick={() => setCharacter(item.id)}
                    aria-pressed={character === item.id}
                  >
                    <span className={`choice-dot choice-dot--${item.id}`} />
                    <span>
                      <strong>{labels.label}</strong>
                      <small>{labels.note}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="controls">
              <Slider label={t.controls.stiffness} value={stiffness} min={20} max={180} step={1} onChange={setStiffness} />
              <Slider label={t.controls.damping} value={damping} min={5} max={60} step={1} onChange={setDamping} />
              <Slider label={t.controls.mass} value={mass} min={0.5} max={2.5} step={0.1} onChange={setMass} />
              <Slider label={t.controls.referenceVelocity} value={referenceVelocity} min={1200} max={5200} step={100} onChange={setReferenceVelocity} suffix={language === 'zh' ? ' px/s' : ' px/s'} />
              <Slider label={t.controls.maxTilt} value={maxTilt} min={0.2} max={2.5} step={0.1} onChange={setMaxTilt} suffix="°" />
              <Slider label={t.controls.maxSquash} value={maxSquash * 1000} min={2} max={24} step={1} onChange={(value) => setMaxSquash(value / 1000)} suffix="‰" />
            </div>

            <div className="panel__actions">
              <button className="button button--light" type="button" onClick={() => window.scrollBy({ top: 520, behavior: 'smooth' })}>{t.actions.slow}</button>
              <button className="button button--dark" type="button" onClick={() => window.scrollBy({ top: 1800, behavior: 'smooth' })}>{t.actions.fast}</button>
              <button className="button button--quiet" type="button" onClick={() => window.scrollTo({ top: window.scrollY, behavior: 'instant' })}>{t.actions.pause}</button>
            </div>

            <label className="switch">
              <input type="checkbox" checked={reducedMotion} onChange={(event) => setReducedMotion(event.target.checked)} />
              <span className="switch__track"><span /></span>
              <span>{t.reduced}</span>
            </label>

            <div className="metrics" aria-live="polite">
              <div><span>{t.metrics.signal}</span><strong>{motionState.velocitySignal.toFixed(2)}</strong></div>
              <div><span>{t.metrics.tilt}</span><strong>{motionState.tilt.toFixed(2)}°</strong></div>
              <div><span>{t.metrics.squash}</span><strong>{motionState.squashY.toFixed(3)}</strong></div>
              <div><span>{t.metrics.blink}</span><strong>{state.blinkCount}</strong></div>
              <div><span>{t.metrics.accent}</span><strong>{motionState.accessoryRotation.toFixed(2)}°</strong></div>
              <div><span>{t.metrics.fps}</span><strong>60</strong></div>
            </div>
          </aside>

          <article className="article">
            {t.sections.map(([title, body], index) => (
              <section className={`article__section article__section--${index + 1}`} key={title}>
                <p className="article__index">0{index + 1}</p>
                <h2>{title}</h2>
                <p>{body}</p>
                {index === 1 && <blockquote>{t.quote}</blockquote>}
              </section>
            ))}
            <footer className="footer">
              <span>{t.footerA}</span>
              <span>{t.footerB}</span>
            </footer>
          </article>
        </section>
      </main>
    </div>
  );
}
