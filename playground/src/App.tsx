import { previewVelocity, reactExample } from './preset';
import { useEffect, useMemo, useRef, useState } from 'react';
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
    title: 'Scroll Sprite — 滚动时倾斜，停下时回弹',
    language: 'EN',
    home: '← 寻桥',
    eyebrow: 'React / 原生 JavaScript / TypeScript',
    titleA: '滚动时倾斜，',
    titleB: '停下时回弹。',
    lede: '选一个角色，调调弹簧的阻尼。满意了就复制 React 代码，放进自己的页面。',
    try: '调试角色',
    note: '试试将阻尼从 26 降到 8。',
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
    actions: { slow: '慢滚', fast: '快滚', pause: '停止输入' },
    reduced: '减弱动态效果',
    metrics: {
      signal: '信号',
      tilt: '倾斜',
      squash: '挤压',
      blink: '眨眼',
      accent: '跟随',
    },
    codeTitle: '带到你的项目',
    codeHint: '先按 README 安装本地压缩包。参数会随滑块更新，组件默认跟随系统的减弱动效偏好。',
    copy: '复制 React 代码',
    copied: '已复制',
    manual: '已选中代码，请手动复制。',
    install: '查看安装方法 ↗',
    footerA: 'scroll-sprite / 开放动效实验',
    footerB: 'MIT',
  },
  en: {
    htmlLang: 'en',
    title: 'Scroll Sprite — motion that listens',
    language: '中文',
    home: '← Xunqiao',
    eyebrow: 'React / Vanilla JS / TypeScript',
    titleA: 'Scroll.',
    titleB: 'Bounce back.',
    lede: 'Pick a character, tune the spring and take the React code back to your page.',
    try: 'Try the playground',
    note: 'Try changing damping from 26 to 8.',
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
    actions: { slow: 'Slow roll', fast: 'Fast flick', pause: 'Stop input' },
    reduced: 'Reduced motion',
    metrics: {
      signal: 'signal',
      tilt: 'tilt',
      squash: 'squash',
      blink: 'blink',
      accent: 'accent',
    },
    codeTitle: 'Use this in React',
    codeHint: 'Install the local tarball first. The code tracks your sliders and respects the system motion preference by default.',
    copy: 'Copy React code',
    copied: 'Copied',
    manual: 'Code selected. Copy it manually.',
    install: 'Install instructions ↗',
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
    const requested = new URLSearchParams(location.search).get('lang');
    if (requested === 'en' || requested === 'zh') return requested;
    const saved = localStorage.getItem('scroll-sprite-language');
    return saved === 'en' || saved === 'zh' ? saved : navigator.language.startsWith('zh') ? 'zh' : 'en';
  });
  const [character, setCharacter] = useState<CharacterKind>('slime');
  const [stiffness, setStiffness] = useState(80);
  const [damping, setDamping] = useState(26);
  const [mass, setMass] = useState(1);
  const [referenceVelocity, setReferenceVelocity] = useState(2600);
  const [maxTilt, setMaxTilt] = useState(7);
  const [maxSquash, setMaxSquash] = useState(0.036);
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [copyStatus, setCopyStatus] = useState<'copy' | 'copied' | 'manual'>('copy');
  const code = useRef<HTMLTextAreaElement>(null);
  const pulse = useRef<{ start: number; speed: 'slow' | 'fast' } | null>(null);
  const t = copy[language];
  const [homeNav] = useState(() => {
    const isLocalBundle =
      (location.hostname === '127.0.0.1' || location.hostname === 'localhost') &&
      location.port === '4191';
    const homeBase = isLocalBundle ? 'http://127.0.0.1:3010' : 'https://xunqiao.xyz';
    const params = new URLSearchParams(location.search);
    const fromParam = params.get('from');
    return {
      homeHref: `${homeBase}${fromParam === 'projects' ? '/projects' : '/'}`,
      cameFromXunqiao: params.get('back') === '1' && (fromParam === 'home' || fromParam === 'projects'),
      entryHistoryLength: window.history.length,
    };
  });

  // A shared URL should return to the directory, even in an existing tab.
  useEffect(() => {
    const url = new URL(location.href);
    if (!url.searchParams.has('back')) return;
    url.searchParams.delete('back');
    window.history.replaceState(window.history.state, '', url);
  }, []);

  function handleHomeClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (homeNav.cameFromXunqiao && window.history.length === homeNav.entryHistoryLength && window.history.length > 1) {
      event.preventDefault();
      window.history.back();
    }
  }

  useEffect(() => {
    document.documentElement.lang = t.htmlLang;
    document.title = t.title;
    localStorage.setItem('scroll-sprite-language', language);
  }, [language, t.htmlLang, t.title]);

  useEffect(() => {
    if (location.hash === '#playground') document.getElementById('playground')?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const options = useMemo<ScrollSpriteOptions>(() => ({
    spring: { stiffness, damping, mass },
    accentSpring: { stiffness: stiffness * 0.5, damping: Math.max(8, damping * 0.55), mass },
    referenceVelocity,
    maxTilt,
    maxSquash,
    blink: { idleDelay: 1.2, minGap: 1.8, maxGap: 2.6 },
  }), [stiffness, damping, mass, referenceVelocity, maxTilt, maxSquash]);

  const motionState = useScrollSprite(options, {
    reducedMotion,
    velocity: (now, velocity) => {
      const current = pulse.current;
      if (!current) return velocity;
      if (velocity !== 0) {
        pulse.current = null;
        return velocity;
      }
      const elapsed = now - current.start;
      const sample = previewVelocity(elapsed, current.speed);
      if (!sample && elapsed > 0) pulse.current = null;
      return sample;
    },
  });
  const example = useMemo(() => reactExample(character, options), [character, options]);
  const copyRequest = useRef(0);
  useEffect(() => {
    copyRequest.current++;
    setCopyStatus('copy');
  }, [example]);
  useEffect(() => {
    if (reducedMotion) pulse.current = null;
    document.documentElement.classList.toggle('is-reduced-motion', reducedMotion);
    return () => {
      document.documentElement.classList.remove('is-reduced-motion');
    };
  }, [reducedMotion]);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReducedMotion(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useEffect(() => {
    if (copyStatus !== 'copied') return;
    const timer = window.setTimeout(() => setCopyStatus('copy'), 1800);
    return () => window.clearTimeout(timer);
  }, [copyStatus]);

  async function copyExample() {
    const request = ++copyRequest.current;
    try {
      await navigator.clipboard.writeText(example);
      if (request === copyRequest.current && code.current?.value === example) setCopyStatus('copied');
    } catch {
      if (request !== copyRequest.current || code.current?.value !== example) return;
      code.current.select();
      setCopyStatus('manual');
    }
  }

  const latestState = useRef(motionState);
  useEffect(() => { latestState.current = motionState; }, [motionState]);

  useEffect(() => {
    const demo = {
      scrollBy: (delta: number) => window.scrollBy({ top: delta, behavior: 'instant' }),
      setReducedMotion,
      setLanguage,
      getState: () => latestState.current,
    };
    (window as typeof window & { __SCROLL_SPRITE_DEMO__?: typeof demo }).__SCROLL_SPRITE_DEMO__ = demo;
    return () => {
      delete (window as typeof window & { __SCROLL_SPRITE_DEMO__?: typeof demo }).__SCROLL_SPRITE_DEMO__;
    };
  }, []);

  return (
    <div className={`app ${reducedMotion ? 'is-reduced-motion' : ''}`}>
      <header className="topbar">
        <a className="wordmark" href="#top" aria-label="Scroll Sprite home">
          <span className="wordmark__mark">SS</span>
          <span>scroll-sprite</span>
        </a>
        <div className="topbar__right">
          <a className="home-link" href={homeNav.homeHref} onClick={handleHomeClick}>{t.home}</a>
          <button
            className="language-toggle"
            type="button"
            onClick={() => setLanguage(language === 'zh' ? 'en' : 'zh')}
            aria-label={language === 'zh' ? 'Switch to English' : '切换到中文'}
          >{t.language}</button>
          <a className="topbar__hint" href="https://github.com/qiaoxun08/scroll-sprite">GitHub ↗</a>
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
                onClick={() => window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' })}
              >↑</button>
            </div>

            <div className="playback">
              <ScrollSprite state={motionState} character={character} />
              <div className="panel__actions">
                {(['slow', 'fast'] as const).map(speed =>
                  <button key={speed} className={`button button--${speed === 'fast' ? 'dark' : 'light'}`}
                    type="button" disabled={reducedMotion}
                    onClick={() => { pulse.current = { start: performance.now(), speed }; }}>
                    {t.actions[speed]}
                  </button>)}
                <button className="button button--quiet" type="button" disabled={reducedMotion}
                  onClick={() => { pulse.current = null; }}>{t.actions.pause}</button>
              </div>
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
              <Slider label={t.controls.referenceVelocity} value={referenceVelocity} min={1200} max={5200} step={100} onChange={setReferenceVelocity} suffix=" px/s" />
              <Slider label={t.controls.maxTilt} value={maxTilt} min={0.2} max={18} step={0.1} onChange={setMaxTilt} suffix="°" />
              <Slider label={t.controls.maxSquash} value={maxSquash * 1000} min={2} max={100} step={1} onChange={(value) => setMaxSquash(value / 1000)} suffix="‰" />
            </div>

            <label className="switch">
              <input type="checkbox" checked={reducedMotion} onChange={(event) => setReducedMotion(event.target.checked)} />
              <span className="switch__track"><span /></span>
              <span>{t.reduced}</span>
            </label>

            <div className="metrics">
              <div><span>{t.metrics.signal}</span><strong>{motionState.velocitySignal.toFixed(2)}</strong></div>
              <div><span>{t.metrics.tilt}</span><strong>{motionState.tilt.toFixed(2)}°</strong></div>
              <div><span>{t.metrics.squash}</span><strong>{motionState.squashY.toFixed(3)}</strong></div>
              <div><span>{t.metrics.blink}</span><strong>{motionState.blinkCount}</strong></div>
              <div><span>{t.metrics.accent}</span><strong>{motionState.accessoryRotation.toFixed(2)}°</strong></div>
              <div><span>{language === 'zh' ? '限幅 px/s' : 'Capped px/s'}</span><strong>{Math.round(motionState.velocitySignal * referenceVelocity)}</strong></div>
            </div>
          </aside>

          <article className="article">
            <h2>{t.codeTitle}</h2>
            <p>{t.codeHint}</p>
            <div className="handoff">
              <button type="button" className="button button--dark" onClick={copyExample} aria-live="polite">{t[copyStatus]}</button>
              <a href={`https://github.com/qiaoxun08/scroll-sprite/blob/main/${language === 'zh' ? 'README_CN.md' : 'README.md'}#react`}>{t.install}</a>
            </div>
            <textarea ref={code} readOnly spellCheck={false} aria-label={t.codeTitle} value={example} />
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
