import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Gift, Share2, Download, Copy, Sparkles, ArrowLeft, QrCode, Heart } from 'lucide-react';

type Theme = 'midnight' | 'dreamy' | 'cinematic';
type Occasion = 'New Year' | 'Birthday' | 'Anniversary' | 'Just Because';
const themes: {id:Theme;emoji:string;label:string}[] = [
  {id:'midnight',emoji:'🌙',label:'Midnight Gold'},
  {id:'dreamy',emoji:'🦋',label:'Dreamy Pastel'},
  {id:'cinematic',emoji:'🎆',label:'Cinematic Fireworks'}
];
const presets = [
  'Wishing you a year filled with happiness, good health, and beautiful surprises.',
  'May your dreams grow bigger, your worries grow smaller, and your days shine brighter.',
  'Here’s to new beginnings, unforgettable memories, and all the little things that make life wonderful.',
  'You deserve every bit of happiness coming your way. Keep shining!'
];
const baseUrl = 'https://happy-new-year-2027-kk-e298.vercel.app/';

function readParam(key:string) { return new URLSearchParams(window.location.search).get(key) || ''; }
export default function App() {
  const [now,setNow] = useState(Date.now());
  const [view,setView] = useState<'home'|'create'|'gift'>(readParam('to') ? 'gift' : 'home');
  const [from,setFrom] = useState(readParam('from'));
  const [to,setTo] = useState(readParam('to'));
  const [occasion,setOccasion] = useState<Occasion>((readParam('occasion') as Occasion) || 'New Year');
  const [theme,setTheme] = useState<Theme>((readParam('theme') as Theme) || 'midnight');
  const [preset,setPreset] = useState(presets[0]);
  const [customEnabled,setCustomEnabled] = useState(!!readParam('message'));
  const [custom,setCustom] = useState(readParam('message'));
  const [qr,setQr] = useState('');
  const [link,setLink] = useState('');
  const [showResult,setShowResult] = useState(false);
  const target = new Date('2027-01-01T00:00:00+05:30').getTime();
  useEffect(()=>{const id=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(id)},[]);
  const remaining=Math.max(0,target-now),days=Math.floor(remaining/86400000),hours=Math.floor(remaining%86400000/3600000),minutes=Math.floor(remaining%3600000/60000),seconds=Math.floor(remaining%60000/1000);
  const message=customEnabled && custom.trim() ? custom.trim() : preset;
  const recipient=readParam('to'), sender=readParam('from'), incomingTheme=(readParam('theme') as Theme)||'midnight', incomingOccasion=readParam('occasion')||'New Year', incomingMessage=readParam('message');
  const incoming = useMemo(()=>!!recipient,[recipient]);
  const makeLink=()=>{const u=new URL(baseUrl);u.searchParams.set('from',from.trim());u.searchParams.set('to',to.trim());u.searchParams.set('occasion',occasion);u.searchParams.set('theme',theme);u.searchParams.set('message',message);return u.toString()};
  const generate=async()=>{if(!from.trim()||!to.trim()){alert('Please enter both names.');return}const u=makeLink();setLink(u);setQr(await QRCode.toDataURL(u,{width:720,margin:2,errorCorrectionLevel:'H',color:{dark:'#171323',light:'#ffffff'}}));setShowResult(true)};
  const copy=async()=>{await navigator.clipboard.writeText(link);alert('Personalised link copied!')};
  const share=async()=>{if(navigator.share)await navigator.share({title:'A little gift for you',text:`A ${occasion} greeting from ${from} for ${to} 💛`,url:link});else await copy()};
  const downloadQR=()=>{const a=document.createElement('a');a.href=qr;a.download='2027-exe-gift-qr.png';a.click()};
  const downloadPoster=async()=>{const img=new Image();img.src=qr;await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject()});const c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d');if(!x)return;const gradients:Record<Theme,[string,string,string]>={midnight:['#101426','#342b4a','#d8b66e'],dreamy:['#9bb9cf','#d9b8d0','#fff1db'],cinematic:['#07152b','#442c54','#e87979']};const [a,b,accent]=gradients[theme];const g=x.createLinearGradient(0,0,1080,1920);g.addColorStop(0,a);g.addColorStop(.58,b);g.addColorStop(1,'#151321');x.fillStyle=g;x.fillRect(0,0,1080,1920);x.textAlign='center';x.fillStyle=accent;x.font='bold 38px Arial';x.fillText('✦  A LITTLE GIFT FOR YOU  ✦',540,220);x.fillStyle='#fffaf0';x.font='56px Georgia';x.fillText(occasion.toUpperCase(),540,390);x.font='bold 94px Georgia';x.fillText('Dear '+to,540,590);x.font='42px Arial';x.fillStyle='#f5e9d4';const words=message.split(' ');let line='',y=730;for(const word of words){const test=line+word+' ';if(x.measureText(test).width>820){x.fillText(line,540,y);line=word+' ';y+=65}else line=test}if(line)x.fillText(line,540,y);x.font='38px Arial';x.fillStyle=accent;x.fillText('With warm wishes, '+from,540,1050);x.fillStyle='#fff';x.fillRect(340,1160,400,400);x.drawImage(img,360,1180,360,360);x.fillStyle='#fffaf0';x.font='30px Arial';x.fillText('SCAN TO OPEN YOUR GREETING',540,1640);x.font='28px Arial';x.fillText('2027.exe  ·  made to be shared',540,1770);const aTag=document.createElement('a');aTag.download='your-personalised-gift-card.png';aTag.href=c.toDataURL('image/png');aTag.click()};
  return <main className={'app '+theme}>
    <header><b>✳ 2027<span>.exe</span></b><small>A little happiness, packaged and shared.</small></header>
    {view==='home'&&<section className="hero"><label>✧ A NEW YEAR EXPERIENCE</label><h1>Make someone’s day.<br/><em>Send a little magic.</em></h1><p>Create a personalised greeting card, turn it into a QR code, and share it with someone special.</p><div className="home-actions"><button className="primary" onClick={()=>{setView('create');setShowResult(false)}}><Gift size={18}/> Create a gift card</button><button className="secondary" onClick={()=>setView('gift')}><Heart size={17}/> Open a greeting</button></div><div className="countdown"><span>THE 2027 COUNTDOWN</span><div>{[[days,'DAYS'],[hours,'HOURS'],[minutes,'MINUTES'],[seconds,'SECONDS']].map(([v,l])=><div><b>{String(v).padStart(2,'0')}</b><small>{l}</small></div>)}</div></div><p className="fine">No account. No backend. Just a little magic.</p></section>}
    {view==='create'&&<section className="builder"><button className="back" onClick={()=>setView('home')}><ArrowLeft size={16}/> Back home</button><label>✧ CREATE SOMETHING THOUGHTFUL</label><h1>Your words.<br/><em>Their little surprise.</em></h1><div className="form-card"><label>WHO IS SENDING IT?</label><input value={from} onChange={e=>setFrom(e.target.value)} placeholder="Your name"/><label>WHO IS IT FOR?</label><input value={to} onChange={e=>setTo(e.target.value)} placeholder="Recipient's name"/><label>WHAT ARE WE CELEBRATING?</label><select value={occasion} onChange={e=>setOccasion(e.target.value as Occasion)}>{['New Year','Birthday','Anniversary','Just Because'].map(x=><option>{x}</option>)}</select><label>CHOOSE YOUR CARD STYLE</label><div className="theme-options">{themes.map(t=><button className={theme===t.id?'selected':''} onClick={()=>setTheme(t.id)}>{t.emoji}<span>{t.label}</span></button>)}</div><label>CHOOSE A READY-MADE WISH</label><select value={preset} onChange={e=>setPreset(e.target.value)}>{presets.map((p,i)=><option value={p}>Wish {i+1} — {p.slice(0,48)}…</option>)}</select><label className="toggle-label"><input type="checkbox" checked={customEnabled} onChange={e=>setCustomEnabled(e.target.checked)}/> Add my own personal message too</label>{customEnabled&&<textarea value={custom} onChange={e=>setCustom(e.target.value)} placeholder="Write a few words from the heart…" rows={4}/>}<button className="primary full" onClick={generate}><QrCode size={18}/> Generate my gift card & QR</button></div>
      {showResult&&<div className="result-card"><label>YOUR PERSONAL GIFT IS READY</label><h2>From {from} <em>to {to}</em></h2><p>{message}</p><img className="qr-image" src={qr} alt="Personalised scannable QR code"/><p className="url">{link}</p><div className="result-actions"><button className="primary" onClick={downloadPoster}><Download size={16}/> Download WhatsApp poster</button><button className="secondary" onClick={downloadQR}><Download size={16}/> QR only</button><button className="secondary" onClick={copy}><Copy size={16}/> Copy link</button><button className="secondary" onClick={share}><Share2 size={16}/> Share link</button></div></div>}
    </section>}
    {view==='gift'&&<section className="gift-view"><button className="back" onClick={()=>setView('home')}><ArrowLeft size={16}/> Back home</button>{incoming?<><label>✧ SOMEONE SENT YOU A LITTLE MAGIC</label><h1>Dear <em>{recipient}</em>,</h1><div className="received-card"><span>✦ {incomingOccasion.toUpperCase()} ✦</span><h2>A wish from {sender||'someone special'}</h2><p>{incomingMessage||presets[0]}</p><b>May wonderful things find you. 💛</b></div></>:<><label>✧ YOUR GIFT IS WAITING</label><h1>Open a greeting<br/><em>made for you.</em></h1><p>Open the personalised link or scan the QR code shared by someone. The names and message are carried in that link.</p><button className="primary" onClick={()=>setView('create')}>Create a gift card instead</button></>}</section>}
    <footer>© 2027.exe · Made with a little extra ✨</footer>
  </main>;
}
