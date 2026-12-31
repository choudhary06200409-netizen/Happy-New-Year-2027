import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft, ArrowRight, Check, Copy, Download, ExternalLink, Gift, Heart,
  QrCode, Send, Share2, Sparkles, X
} from 'lucide-react';

type Theme = 'midnight' | 'dreamy' | 'cinematic';
type Occasion = 'New Year' | 'Birthday' | 'Anniversary' | 'Just Because';

const themes: { id: Theme; emoji: string; label: string; detail: string }[] = [
  { id: 'midnight', emoji: '🌙', label: 'Midnight Gold', detail: 'Warm, elegant & timeless' },
  { id: 'dreamy', emoji: '🦋', label: 'Dreamy Pastel', detail: 'Soft colours & gentle wishes' },
  { id: 'cinematic', emoji: '🎆', label: 'Cinematic Fireworks', detail: 'A little drama & sparkle' }
];

const presets = [
  'Wishing you a year filled with happiness, good health, and beautiful surprises.',
  'May your dreams grow bigger, your worries grow smaller, and your days shine brighter.',
  'Here’s to new beginnings, unforgettable memories, and all the little things that make life wonderful.',
  'You deserve every bit of happiness coming your way. Keep shining!'
];

const baseUrl = 'https://happy-new-year-2027-kk-e298.vercel.app/';
const creatorUpi = 'krishnakrchoudhary0606@oksbi';
const creatorName = 'Krishna';

function readParam(key: string) {
  return new URLSearchParams(window.location.search).get(key) || '';
}

function App() {
  const [now, setNow] = useState(Date.now());
  const [view, setView] = useState<'home' | 'create' | 'gift'>(readParam('to') ? 'gift' : 'home');
  const [visitorName, setVisitorName] = useState('');
  const [entered, setEntered] = useState(false);
  const [from, setFrom] = useState(readParam('from'));
  const [to, setTo] = useState(readParam('to'));
  const [occasion, setOccasion] = useState<Occasion>((readParam('occasion') as Occasion) || 'New Year');
  const [theme, setTheme] = useState<Theme>((readParam('theme') as Theme) || 'midnight');
  const [preset, setPreset] = useState(presets[0]);
  const [customEnabled, setCustomEnabled] = useState(!!readParam('message'));
  const [custom, setCustom] = useState(readParam('message'));
  const [qr, setQr] = useState('');
  const [link, setLink] = useState('');
  const [showResult, setShowResult] = useState(false);
  const [giftRevealed, setGiftRevealed] = useState(false);
  const [giftOpening, setGiftOpening] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [supportOpen, setSupportOpen] = useState(false);
  const [supportAmount, setSupportAmount] = useState('51');
  const [customAmount, setCustomAmount] = useState('');
  const [supportNote, setSupportNote] = useState('A little gift for the creator');
  const [upiQr, setUpiQr] = useState('');
  const [copied, setCopied] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [tourStep, setTourStep] = useState(-1);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const target = new Date('2027-01-01T00:00:00+05:30').getTime();
  const remaining = Math.max(0, target - now);
  const days = Math.floor(remaining / 86400000);
  const hours = Math.floor((remaining % 86400000) / 3600000);
  const minutes = Math.floor((remaining % 3600000) / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  const message = customEnabled && custom.trim() ? custom.trim() : preset;
  const recipient = readParam('to');
  const sender = readParam('from');
  const incomingTheme = (readParam('theme') as Theme) || 'midnight';
  const incomingOccasion = readParam('occasion') || 'New Year';
  const incomingMessage = readParam('message') || presets[0];
  const enterExperience = () => {
    const name = visitorName.trim();
    if (!name) {
      window.alert('Please enter your beautiful name first.');
      return;
    }
    setVisitorName(name);
    // Start the card creator with the visitor's own name as the sender.
    // They can still change it in the form before generating a card.
    setFrom(name);
    setEntered(true);
    setShowGreeting(true);
  };

  const amountValue = supportAmount === 'custom' ? Number(customAmount) : Number(supportAmount);
  const validAmount = Number.isFinite(amountValue) && amountValue > 0;
  const amountText = validAmount ? amountValue.toFixed(2) : '';
  const upiNote = supportNote.trim().slice(0, 70) || 'A little gift for the creator';
  const upiParams = new URLSearchParams({
    pa: creatorUpi,
    pn: creatorName,
    am: amountText,
    cu: 'INR',
    tn: upiNote
  });
  const upiLink = 'upi://pay?' + upiParams.toString();

  useEffect(() => {
    if (!supportOpen || !validAmount) {
      setUpiQr('');
      return;
    }
    let active = true;
    QRCode.toDataURL(upiLink, {
      width: 560,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#151827', light: '#ffffff' }
    }).then((data) => {
      if (active) setUpiQr(data);
    }).catch(() => {
      if (active) setUpiQr('');
    });
    return () => { active = false; };
  }, [supportOpen, upiLink, validAmount]);

  const makeLink = () => {
    const url = new URL(baseUrl);
    url.searchParams.set('from', from.trim());
    url.searchParams.set('to', to.trim());
    url.searchParams.set('occasion', occasion);
    url.searchParams.set('theme', theme);
    url.searchParams.set('message', message);
    return url.toString();
  };

  const generate = async () => {
    if (!from.trim() || !to.trim()) {
      window.alert('Please enter both names to create your greeting.');
      return;
    }
    const url = makeLink();
    setLink(url);
    setQr(await QRCode.toDataURL(url, {
      width: 720,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: { dark: '#171323', light: '#ffffff' }
    }));
    setShowResult(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      window.alert('Your personalised greeting link is copied!');
    } catch {
      window.prompt('Copy your greeting link:', link);
    }
  };

  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'A little gift for you',
          text: 'A ' + occasion + ' greeting from ' + from + ' for ' + to + ' 💛',
          url: link
        });
      } catch {
        // A dismissed share sheet is not an error for the visitor.
      }
    } else {
      await copy();
    }
  };

  const downloadQR = () => {
    const anchor = document.createElement('a');
    anchor.href = qr;
    anchor.download = '2027-exe-gift-qr.png';
    anchor.click();
  };

  const downloadPoster = async () => {
    const image = new Image();
    image.src = qr;
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Could not load QR image'));
    });
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const context = canvas.getContext('2d');
    if (!context) return;
    const palettes: Record<Theme, [string, string, string]> = {
      midnight: ['#0c1428', '#342b4a', '#e8ca8b'],
      dreamy: ['#7898b3', '#c7a9c8', '#fff0d9'],
      cinematic: ['#07152b', '#442c54', '#ffb19a']
    };
    const [top, middle, accent] = palettes[theme];
    const gradient = context.createLinearGradient(0, 0, 1080, 1920);
    gradient.addColorStop(0, top);
    gradient.addColorStop(0.58, middle);
    gradient.addColorStop(1, '#151321');
    context.fillStyle = gradient;
    context.fillRect(0, 0, 1080, 1920);
    context.textAlign = 'center';
    context.fillStyle = accent;
    context.font = 'bold 34px Arial';
    context.fillText('✦  A LITTLE GIFT FOR YOU  ✦', 540, 210);
    context.fillStyle = '#fffaf0';
    context.font = '52px Georgia';
    context.fillText(occasion.toUpperCase(), 540, 370);
    context.font = 'bold 78px Georgia';
    context.fillText('Dear ' + to.trim().slice(0, 20), 540, 550);
    context.font = '38px Arial';
    context.fillStyle = '#f5e9d4';
    const words = message.split(/\s+/);
    let line = '';
    let y = 690;
    for (const word of words) {
      const candidate = line ? line + ' ' + word : word;
      if (context.measureText(candidate).width > 840 && line) {
        context.fillText(line, 540, y);
        line = word;
        y += 58;
      } else {
        line = candidate;
      }
    }
    if (line) context.fillText(line, 540, y);
    context.font = '34px Arial';
    context.fillStyle = accent;
    context.fillText('With warm wishes, ' + from.trim().slice(0, 26), 540, Math.min(y + 135, 1040));
    context.fillStyle = '#fff';
    context.fillRect(330, 1160, 420, 420);
    context.drawImage(image, 360, 1190, 360, 360);
    context.fillStyle = '#fffaf0';
    context.font = '28px Arial';
    context.fillText('SCAN TO OPEN YOUR GREETING', 540, 1640);
    context.font = '26px Arial';
    context.fillText('2027.exe  ·  made to be shared', 540, 1770);
    const anchor = document.createElement('a');
    anchor.download = 'your-personalised-gift-card.png';
    anchor.href = canvas.toDataURL('image/png');
    anchor.click();
  };

  const openGift = () => {
    if (giftOpening || giftRevealed) return;
    setGiftOpening(true);
    setCelebrating(true);
    window.setTimeout(() => {
      setGiftRevealed(true);
      setGiftOpening(false);
    }, 900);
    window.setTimeout(() => setCelebrating(false), 7200);
  };

  const copyUpi = async () => {
    try {
      await navigator.clipboard.writeText(creatorUpi);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.prompt('Copy this UPI ID:', creatorUpi);
    }
  };

  const payWithUpi = () => {
    if (!validAmount) {
      window.alert('Please enter a valid amount greater than ₹0.');
      return;
    }
    window.location.href = upiLink;
  };

  const snow = Array.from({ length: 92 }, (_, index) => (
    <span
      className="snowflake"
      key={index}
      style={{
        left: ((index * 37) % 100) + '%',
        fontSize: (7 + (index % 12)) + 'px',
        animationDuration: (7 + (index % 10)) + 's',
        animationDelay: ((index % 15) * -1) + 's',
        opacity: 0.28 + ((index % 6) * 0.1)
      }}
    >{index % 4 === 0 ? '✧' : '❄'}</span>
  ));

  const confetti = Array.from({ length: 16 }, (_, index) => (
    <span
      key={index}
      className={index % 3 === 0 ? 'party-balloon' : 'party-ribbon'}
      style={{
        left: ((index * 23 + 4) % 96) + '%',
        animationDelay: ((index % 8) * -0.55) + 's',
        animationDuration: (5.5 + (index % 5)) + 's'
      }}
    >{index % 3 === 0 ? '🎈' : index % 2 === 0 ? '〰' : '🎀'}</span>
  ));

  return (
    <main className={'app ' + theme}>
      <div className="winter-sky" aria-hidden="true">
        <div className="aurora aurora-one" />
        <div className="aurora aurora-two" />
        <div className="stars" />
        <div className="snow-layer">{snow}</div>
        <div className="snow-horizon" />
      </div>

      {celebrating && <div className="celebration-rain" aria-hidden="true">{confetti}</div>}

      {!entered ? (
        <section className="welcome-gate">
          <div className="welcome-brand"><span>✳</span> 2027<span>.exe</span></div>
          <div className="welcome-card">
            <div className="welcome-orbit welcome-orbit-one" />
            <div className="welcome-orbit welcome-orbit-two" />
            <div className="welcome-gift">🎁</div>
            <div className="eyebrow"><span /> A LITTLE WINTER HELLO FROM KRISHNA <span /></div>
            <h1>Before we begin,<br />tell me your <em>beautiful name.</em></h1>
            <p className="welcome-copy">This little corner of the internet was created by Krishna, with warmth, wonder and a little New Year magic. Come on in — this experience is for you.</p>
            <form className="welcome-form" onSubmit={(event) => { event.preventDefault(); enterExperience(); }}>
              <label htmlFor="visitor-name">WHAT SHOULD I CALL YOU?</label>
              <input id="visitor-name" autoFocus value={visitorName} onChange={event => setVisitorName(event.target.value)} placeholder="Please enter your beautiful name..." maxLength={40} />
              <button className="button button-gold button-wide" type="submit">Enter my little winter world <ArrowRight size={17} /></button>
            </form>
            <div className="welcome-privacy"><Heart size={13} /> Just a friendly hello. Your name stays in this visit and isn't sent to a server.</div>
            <div className="welcome-credit">CREATED WITH ♡ BY KRISHNA</div>
          </div>
          <div className="welcome-footnote">TAKE A BREATH · MAKE A WISH · LET THE MAGIC BEGIN</div>
        </section>
      ) : <>
      <header className="topbar">
        <button className="brand" onClick={() => { setView('home'); window.history.replaceState({}, '', baseUrl); }}>
          <span className="brand-mark">✳</span>
          <span>2027<span className="brand-dot">.exe</span><small>A NEW YEAR EXPERIENCE</small></span>
        </button>
        <div className="nav-right">
          <span className="winter-tag">❄ WINTER EDITION</span>
          <button className="nav-gift" onClick={() => setSupportOpen(true)}><Heart size={15} /> Gift the creator</button>
        </div>
      </header>

      {view === 'home' && (
        <section className="home-page">
          <div className="hero-copy">
            <div className="eyebrow"><span /> YOUR LITTLE WINTER WORLD IS READY <span /></div>
            <h1 className="hero-display-name">Welcome,<br /><em>{visitorName || 'friend'}!</em></h1>
            <h2 className="hero-secondary-title">Some moments deserve to be unwrapped.</h2>
            <p className="hero-description">
              A little corner of the internet for big feelings, fresh starts, and the people who make life brighter.
              Create a greeting that feels like it was made just for them. This is Krishna’s little winter experience, and you’re part of it now.
            </p>
            <div className="hero-actions">
              <button className={'button button-gold ' + (tourStep === 0 ? 'tour-spotlight' : '')} onClick={() => { setView('create'); setShowResult(false); if (tourStep === 0) setTourStep(1); }}>
                <Gift size={18} /> Create a little magic <ArrowRight size={16} />
              </button>
              <button className="button button-quiet" onClick={() => setView('gift')}>
                I have a gift link <ArrowRight size={16} />
              </button>
              <button className="button button-quiet" onClick={() => setSupportOpen(true)}>
                <Heart size={16} /> Send Krishna a gift
              </button>
            </div>
            <div className="hero-proof"><span>✦</span> No account needed <i /> Free to create <i /> Made to be shared</div>
          </div>

          <div className="hero-art">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="moon-glow" />
            <div className="hero-note note-top">A LITTLE WONDER ✦</div>
            <div className="hero-note note-bottom">MADE WITH HEART, SENT WITH LOVE</div>
            <div className="gift-box-wrap">
              <div className="gift-box gift-box-large">
                <span className="gift-box-lid"><i /></span>
                <span className="gift-box-body"><i /></span>
                <span className="gift-bow bow-left" />
                <span className="gift-bow bow-right" />
                <span className="gift-bow-knot" />
              </div>
              <span className="gift-spark spark-a">✦</span>
              <span className="gift-spark spark-b">✧</span>
              <span className="gift-spark spark-c">✦</span>
            </div>
            <div className="floating-word word-one">hope</div>
            <div className="floating-word word-two">joy</div>
            <div className="floating-word word-three">wonder</div>
          </div>

          <div className="countdown-panel">
            <div className="countdown-intro"><span className="tiny-star">✧</span><div><b>{remaining > 0 ? 'THE MOMENT IS ALMOST HERE' : 'A NEW CHAPTER HAS BEGUN'}</b><small>{remaining > 0 ? 'Counting down to a fresh chapter' : 'The countdown is over. The celebration continues.'}</small></div></div>
            <div className="countdown-units">
              {[[days, 'DAYS'], [hours, 'HOURS'], [minutes, 'MINUTES'], [seconds, 'SECONDS']].map(([value, label]) => (
                <div className="count-unit" key={label}><b>{String(value).padStart(2, '0')}</b><small>{label}</small></div>
              ))}
            </div>
            <div className="countdown-date">01 JANUARY 2027 <span>·</span> 00:00 IST</div>
          </div>

          <div className="feature-strip">
            <div><span>01</span><b>Make it personal</b><small>Names, wishes & a little thought</small></div>
            <div><span>02</span><b>Give it a little sparkle</b><small>Choose a mood that feels right</small></div>
            <div><span>03</span><b>Send the surprise</b><small>A link and a QR, ready to share</small></div>
          </div>
        </section>
      )}

      {view === 'create' && (
        <section className="builder-page">
          <button className="back-link" onClick={() => setView('home')}><ArrowLeft size={16} /> Back to the experience</button>
          <div className="section-heading">
            <div className="eyebrow"><span /> YOUR VERY OWN LITTLE SURPRISE <span /></div>
            <h1>Your words.<br /><em>Their moment.</em></h1>
            <p>Put a name to the feeling. We’ll turn it into a greeting they can open anywhere.</p>
          </div>
          <div className="builder-layout">
            <div className={'form-card ' + (tourStep === 1 ? 'tour-spotlight' : '')}>
              <div className="form-section-title"><span>01</span><div><b>THE PEOPLE</b><small>Who is this little surprise from and for?</small></div></div>
              <label htmlFor="sender">YOUR NAME</label>
              <input id="sender" value={from} onChange={event => setFrom(event.target.value)} placeholder="The sender's name" maxLength={40} />
              <label htmlFor="recipient">THEIR NAME</label>
              <input id="recipient" value={to} onChange={event => setTo(event.target.value)} placeholder="Who are you making smile?" maxLength={40} />

              <div className="form-divider" />
              <div className="form-section-title"><span>02</span><div><b>THE OCCASION</b><small>Every reason to celebrate is a good one.</small></div></div>
              <label htmlFor="occasion">WHAT ARE WE CELEBRATING?</label>
              <select id="occasion" value={occasion} onChange={event => setOccasion(event.target.value as Occasion)}>
                {['New Year', 'Birthday', 'Anniversary', 'Just Because'].map(item => <option key={item}>{item}</option>)}
              </select>

              <div className="form-divider" />
              <div className="form-section-title"><span>03</span><div><b>THE FEELING</b><small>Choose the look that says it best.</small></div></div>
              <div className={'theme-options ' + (tourStep === 2 ? 'tour-spotlight' : '')}>
                {themes.map(item => (
                  <button key={item.id} className={'theme-choice ' + (theme === item.id ? 'selected' : '')} onClick={() => setTheme(item.id)}>
                    <span className="theme-emoji">{item.emoji}</span><span className="theme-copy"><b>{item.label}</b><small>{item.detail}</small></span>{theme === item.id && <Check size={16} />}
                  </button>
                ))}
              </div>
              <label htmlFor="preset">PICK A WISH TO START WITH</label>
              <select id="preset" value={preset} onChange={event => setPreset(event.target.value)}>
                {presets.map((item, index) => <option key={item} value={item}>Wish {index + 1} — {item.slice(0, 55)}…</option>)}
              </select>
              <label className="custom-toggle"><input type="checkbox" checked={customEnabled} onChange={event => setCustomEnabled(event.target.checked)} /><span className="toggle-ui" /><span><b>Add my own words</b><small>Make it even more personal (optional)</small></span></label>
              {customEnabled && <textarea value={custom} onChange={event => setCustom(event.target.value)} placeholder="Write a few words from the heart…" rows={4} maxLength={260} />}
              <button className={'button button-gold button-wide ' + (tourStep === 3 ? 'tour-spotlight' : '')} onClick={generate}><QrCode size={18} /> Create my greeting & QR <ArrowRight size={16} /></button>
              <p className="privacy-hint"><Sparkles size={13} /> Your greeting is encoded in its link. No account or database needed.</p>
            </div>

            <aside className="preview-column">
              <div className={'live-preview preview-' + theme}>
                <div className="preview-topline">✦ A LITTLE SOMETHING FOR YOU ✦</div>
                <div className="preview-art">✧<span>❄</span>✦</div>
                <div className="preview-occasion">{occasion.toUpperCase()}</div>
                <h2>Dear <em>{to.trim() || 'someone lovely'}</em>,</h2>
                <p>{message}</p>
                <div className="preview-signoff">With warmth, {from.trim() || 'someone thinking of you'} ♡</div>
                <div className="preview-bottom">2027.EXE <span>·</span> MADE TO BE SHARED</div>
              </div>
              <div className="preview-caption"><Sparkles size={15} /><span><b>A small thing can mean a lot.</b><small>They’ll receive a beautiful card and the message you chose.</small></span></div>
            </aside>
          </div>

          {showResult && (
            <div className="result-card">
              <div className="result-kicker"><Check size={15} /> YOUR LITTLE SURPRISE IS READY</div>
              <h2>From {from} <em>to {to}</em></h2>
              <p>{message}</p>
              <img className="qr-image" src={qr} alt="Scannable QR code for the personalised greeting" />
              <div className="result-url">{link}</div>
              <div className="result-actions">
                <button className="button button-gold" onClick={downloadPoster}><Download size={16} /> WhatsApp status poster</button>
                <button className="button button-glass" onClick={downloadQR}><Download size={16} /> QR image</button>
                <button className="button button-glass" onClick={copy}><Copy size={16} /> Copy link</button>
                <button className="button button-glass" onClick={share}><Share2 size={16} /> Share</button>
              </div>
              <div className="result-tip">Tip: share the link directly, or let someone scan the QR from another device.</div>
            </div>
          )}
        </section>
      )}

      {view === 'gift' && (
        <section className="open-gift-page">
          <button className="back-link" onClick={() => setView('home')}><ArrowLeft size={16} /> Back to the experience</button>
          {recipient ? (
            <>
              <div className="eyebrow"><span /> SOMEONE THOUGHT OF YOU <span /></div>
              <h1>A little surprise<br />is waiting, <em>{visitorName || recipient}.</em></h1>
              {!giftRevealed && (
                <button className={"unwrap-area " + (giftOpening ? "is-opening" : "")} onClick={openGift} disabled={giftOpening} aria-label="Open your gift">
                  <div className="gift-box gift-box-opening">
                    <span className="gift-box-lid"><i /></span>
                    <span className="gift-box-body"><i /></span>
                    <span className="gift-bow bow-left" />
                    <span className="gift-bow bow-right" />
                    <span className="gift-bow-knot" />
                  </div>
                  <span className="unwrap-prompt">TAP TO UNWRAP <span>✧</span></span>
                  <span className="unwrap-subtitle">A little joy is on its way.</span>
                </button>
              )}
              {giftRevealed && (
                <div className="received-card">
                  <div className="received-sparkle">✦　✧　✦</div>
                  <span className="received-label">{incomingOccasion.toUpperCase()} · A PERSONAL NOTE</span>
                  <h2>Dear <em>{visitorName || recipient}</em>,</h2>
                  <p className="received-message">{incomingMessage}</p>
                  <div className="received-signoff">With warm wishes,<br /><b>{sender || 'Someone special'}</b></div>
                  <div className="received-footer">MAY WONDERFUL THINGS FIND YOU ♡</div>
                </div>
              )}
              <p className="gift-page-footnote">A little reminder that you matter to someone. Keep it close. 💛</p>
            </>
          ) : (
            <>
              <div className="eyebrow"><span /> YOUR GIFT IS WAITING <span /></div>
              <h1>Open a greeting<br /><em>made for you.</em></h1>
              <div className="no-link-card"><div className="no-link-icon"><Gift size={32} /></div><h2>Have a little gift link?</h2><p>Open the personalised link or scan the QR code shared with you. Your message is waiting on the other side.</p></div>
              <button className="button button-gold" onClick={() => setView('create')}>Create a gift for someone <ArrowRight size={16} /></button>
            </>
          )}
        </section>
      )}

      <footer className="site-footer">
        <div className="footer-brand">2027<span>.exe</span></div>
        <div>Made with a little extra love <span>✦</span></div>
        <button onClick={() => setSupportOpen(true)}>Send a gift to the creator <Heart size={13} /></button>
      </footer>

      <button className="support-fab" onClick={() => setSupportOpen(true)}>
        <span className="support-fab-icon"><Heart size={17} fill="currentColor" /></span>
        <span><b>Send a gift to the creator</b><small>A little kindness goes a long way</small></span>
        <ArrowRight size={16} />
      </button>

      {showGreeting && (
        <div className="onboarding-overlay" role="dialog" aria-modal="true" aria-labelledby="krishna-greeting-title">
          <div className="onboarding-card">
            <div className="onboarding-icon">✦</div>
            <div className="eyebrow"><span /> A PERSONAL NEW YEAR WISH <span /></div>
            <h2 id="krishna-greeting-title">Happy New Year,<br /><em>{visitorName}!</em></h2>
            <p>May 2027 bring you beautiful beginnings, meaningful moments and countless reasons to smile.</p>
            <div className="onboarding-signoff">With warm wishes,<br /><b>Krishna</b> · Your host & creator</div>
            <button className="button button-gold button-wide" onClick={() => { setShowGreeting(false); setTourStep(0); }}>Continue to your experience <ArrowRight size={16} /></button>
          </div>
        </div>
      )}

      {tourStep >= 0 && !showGreeting && (
        <div className="tour-guide" role="dialog" aria-live="polite" aria-label="Gift creation walkthrough">
          <div className="tour-guide-top"><span>YOUR FIRST GIFT JOURNEY</span><button onClick={() => setTourStep(-1)} aria-label="Skip tutorial"><X size={16} /></button></div>
          <div className="tour-progress"><span style={{ width: ((tourStep + 1) * 25) + '%' }} /></div>
          <div className="tour-step-label">STEP {tourStep + 1} OF 4</div>
          <h3>{['Start with a little magic','Make it personal','Choose the mood','Create and share'][tourStep]}</h3>
          <p>{[
            'Tap “Create a little magic” to open your own greeting-card studio.',
            'Your name is already filled in as the sender. Add the person you want to surprise and choose the occasion.',
            'Pick a visual theme and a message that feels right. You can also write your own words.',
            'When your card feels ready, create its unique link and QR code. Download or share it with someone special.'
          ][tourStep]}</p>
          <div className="tour-guide-actions">
            <button className="tour-skip" onClick={() => setTourStep(-1)}>Skip tour</button>
            <button className="button button-gold" onClick={() => {
              if (tourStep === 0) { setView('create'); setShowResult(false); }
              if (tourStep === 3) { setTourStep(-1); return; }
              setTourStep(current => current + 1);
            }}>{tourStep === 3 ? 'Finish tour' : 'Next'} <ArrowRight size={15} /></button>
          </div>
        </div>
      )}

      {supportOpen && (
        <div className="support-overlay" onClick={() => setSupportOpen(false)}>
          <div className="support-modal" role="dialog" aria-modal="true" aria-labelledby="support-title" onClick={event => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSupportOpen(false)} aria-label="Close support panel"><X size={18} /></button>
            <div className="support-ornament">♡</div>
            <div className="eyebrow"><span /> A LITTLE NOTE FROM THE MAKER <span /></div>
            <h2 id="support-title">Send Krishna<br /><em>a little gift.</em></h2>
            <p className="support-message">A lot of little details went into making this tiny corner of the internet feel special. If it made you smile, you can send its creator a little kindness. No pressure—your visit already means a lot.</p>
            <div className="amount-label">CHOOSE YOUR GIFT</div>
            <div className="amount-options">
              {['21', '51', '101'].map(amount => (
                <button key={amount} className={supportAmount === amount ? 'active' : ''} onClick={() => setSupportAmount(amount)}>₹{amount}</button>
              ))}
              <button className={supportAmount === 'custom' ? 'active' : ''} onClick={() => setSupportAmount('custom')}>Custom</button>
            </div>
            {supportAmount === 'custom' && (
              <label className="custom-amount"><span>AMOUNT IN INR</span><input type="number" inputMode="decimal" min="1" step="0.01" value={customAmount} onChange={event => setCustomAmount(event.target.value)} placeholder="Enter any amount" /></label>
            )}
            <label className="support-note"><span>ADD A LITTLE NOTE (OPTIONAL)</span><input value={supportNote} onChange={event => setSupportNote(event.target.value)} maxLength={70} placeholder="A little note for Krishna…" /></label>
            <div className="upi-card">
              <div className="upi-details"><span>PAYING TO</span><b>Krishna</b><small>{creatorUpi}</small></div>
              <button className="copy-upi" onClick={copyUpi}>{copied ? <Check size={14} /> : <Copy size={14} />}{copied ? 'Copied' : 'Copy UPI ID'}</button>
            </div>
            {validAmount && upiQr ? <img className="upi-qr" src={upiQr} alt="Scan this QR code to send the selected amount to Krishna using a UPI app" /> : <div className="upi-qr-placeholder"><QrCode size={34} /><span>Choose a valid amount to create your payment QR</span></div>}
            <button className="button button-gold button-wide pay-button" disabled={!validAmount} onClick={payWithUpi}><Send size={17} /> Pay ₹{validAmount ? amountText : '—'} via UPI app <ExternalLink size={14} /></button>
            <div className="payment-disclaimer">Your UPI app will open with the payee and amount filled in. Please verify both before approving. This site does not receive payment confirmation and will never ask for your UPI PIN.</div>
            <div className="payment-thanks">Thank you for being part of this little experience. <span>💛</span></div>
          </div>
        </div>
      )}
      </>}
    </main>
  );
}

export default App;
