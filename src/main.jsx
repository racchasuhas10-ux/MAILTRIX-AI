import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  LayoutDashboard, Inbox, CalendarDays, ShieldCheck, Sparkles, Settings,
  Search, Bell, ChevronDown, Menu, X, Clock3, MoreHorizontal, Check,
  AlertTriangle, WandSparkles, Plus, CalendarPlus, RefreshCw, ArrowUpRight,
  Mail, ShieldAlert, FileText, Send, Copy, Sun, Moon, LockKeyhole
} from 'lucide-react';
import './styles.css';

const initialEmails = [
  {id:1,from:'Dr. Meera Rao',email:'meera.rao@university.edu',subject:'Research proposal — final review',preview:'Please review the attached proposal and share your feedback before the department meeting.',time:'10:42 AM',tag:'Important',kind:'important',unread:true,summary:'Your research proposal needs a final review before the department meeting. The sender is requesting feedback. No attachment is available in this demo.',deadline:'Tomorrow, 4:00 PM'},
  {id:2,from:'Campus Placement Office',email:'placements@campus.edu',subject:'Registration closes this Friday',preview:'Registrations for the upcoming recruitment drive are now open. Complete your profile to participate.',time:'9:18 AM',tag:'Deadline',kind:'updates',unread:true,summary:'Registration for the upcoming recruitment drive closes Friday. Complete your candidate profile before the deadline.',deadline:'Friday, 5:00 PM'},
  {id:3,from:'Notion',email:'team@notion.so',subject:'Your weekly workspace digest',preview:'Here is what changed across your workspace this week.',time:'Yesterday',tag:'Updates',kind:'updates',unread:false,summary:'A weekly workspace digest with project updates. No direct action or deadline detected.'},
  {id:4,from:'Secure Account Team',email:'alerts@secure-account-check.co',subject:'Urgent: verify your account now',preview:'Your account will be suspended. Click here immediately to verify your details.',time:'Yesterday',tag:'Potential phishing',kind:'spam',unread:true,summary:'This message uses urgency and an unfamiliar sender domain to pressure you into clicking a link. Treat it as suspicious and do not open links or provide credentials.'},
  {id:5,from:'Figma',email:'updates@figma.com',subject:'New features you might like',preview:'Explore the latest collaboration and prototyping updates.',time:'Mon',tag:'Promotions',kind:'promo',unread:false,summary:'Product update and promotional content. No action required.'}
];
const nav = [['Overview',LayoutDashboard],['Inbox',Inbox],['Today',CalendarDays],['Security',ShieldCheck],['AI assistant',Sparkles]];
function App(){
  const [page,setPage]=useState('Overview'), [filter,setFilter]=useState('All mail');
  const [emails,setEmails]=useState(initialEmails), [selected,setSelected]=useState(1);
  const [query,setQuery]=useState(''), [showMenu,setShowMenu]=useState(false);
  const [toast,setToast]=useState(''), [theme,setTheme]=useState(()=>{try{return localStorage.getItem('mailtrix-theme')==='light'?'light':'dark'}catch{return 'dark'}});
  useEffect(()=>{try{localStorage.setItem('mailtrix-theme',theme)}catch{}},[theme]);
  const [googleConnected,setGoogleConnected]=useState(false), [googleUser,setGoogleUser]=useState(null), [authLoading,setAuthLoading]=useState(true);
  const [gmailLoading,setGmailLoading]=useState(false);
  const [gmailError,setGmailError]=useState('');
  const apiBase=(import.meta.env.VITE_API_URL || 'http://localhost:3001').replace(/\/$/, '');
  useEffect(()=>{
    let alive=true;
    fetch(`${apiBase}/api/auth/status`,{credentials:'include'}).then(r=>r.json()).then(async d=>{
      if(!alive)return; setGoogleConnected(!!d.connected); setGoogleUser(d.user||null); setAuthLoading(false);
      if(d.connected){ setGmailLoading(true); setGmailError('');
        try{ const r=await fetch(`${apiBase}/api/gmail/messages`,{credentials:'include'}); const data=await r.json(); if(!r.ok) throw new Error(data.error||'Could not load Gmail.');
          const live=(data.messages||[]).map((m,i)=>{ const raw=m.from||'Unknown sender'; const match=raw.match(/^(.*?)(?:\s*<([^>]+)>)?$/); const email=match?.[2]||raw; const from=(match?.[1]||raw).replace(/["']/g,'').trim()||email; const dt=m.date?new Date(m.date):null; const time=dt&&!Number.isNaN(dt.getTime())?dt.toLocaleString():'';
            return {id:m.id||`gmail-${i}`,from,email,subject:m.subject||'(no subject)',preview:m.snippet||'',time,tag:m.unread?'Unread':'Gmail',kind:'updates',unread:!!m.unread,summary:'Live Gmail message. Review the original email before taking action.'}; });
          if(alive){setEmails(live);setSelected(live[0]?.id||'');}
        }catch(e){if(alive)setGmailError(e.message||'Gmail could not be loaded.');}finally{if(alive)setGmailLoading(false);}
      }
    }).catch(()=>{if(alive){setGoogleConnected(false);setGoogleUser(null);setAuthLoading(false);}});
    return ()=>{alive=false;};
  },[apiBase]);
  const connectGoogle=()=>{ window.location.href=`${apiBase}/auth/google`; };
  const disconnectGoogle=async()=>{ try{await fetch(`${apiBase}/api/auth/logout`,{method:'POST',credentials:'include'});setGoogleConnected(false);setGoogleUser(null);setEmails(initialEmails);setSelected(1);notify('Google account disconnected.');}catch{notify('Could not disconnect Google account.');} };
  const [prompt,setPrompt]=useState(''), [tone,setTone]=useState('Professional'), [draft,setDraft]=useState('');
  const active=emails.find(e=>e.id===selected)||emails[0]||{id:'none',from:'No message selected',email:'',subject:'Your inbox is empty',preview:'Connect Gmail or choose a message.',time:'',summary:'No message selected.'};
  const unread=emails.filter(e=>e.unread).length;
  const visible=useMemo(()=>emails.filter(e=>(filter==='All mail'||(filter==='Important'&&e.kind==='important')||(filter==='Updates'&&e.kind==='updates')||(filter==='Promotions'&&e.kind==='promo')||(filter==='Spam'&&e.kind==='spam'))&&(`${e.from} ${e.subject} ${e.preview}`.toLowerCase().includes(query.toLowerCase()))),[emails,filter,query]);
  const notify=(s)=>{setToast(s);window.clearTimeout(window.__mailtrixToast);window.__mailtrixToast=window.setTimeout(()=>setToast(''),2600)};
  const go=(p)=>{setPage(p);setShowMenu(false)};
  
const makeDraft = async () => {
  if (!prompt.trim()) {
    notify('Describe what you want to write first.');
    return;
  }

  try {
    const apiBase = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');
    const response = await fetch(`${apiBase}/api/draft`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        notes: prompt,
        tone: tone
      })
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || 'Email generation failed.');
    }

    setDraft(data.text);
    notify('Your AI-generated email is ready!');
  } catch (error) {
    console.error('Draft generation error:', error);
    notify(error.message || 'Could not generate your email.');
  }
};

  const copyDraft=async()=>{try{await navigator.clipboard.writeText(draft);notify('Draft copied to clipboard.');}catch{notify('Select and copy the draft manually.');}};
  const markRead=(id)=>{setEmails(es=>es.map(e=>e.id===id?{...e,unread:false}:e));notify('Email marked as read.');};
  const headerText={
    'Overview':[googleUser?.name ? `Welcome, ${googleUser.name.split(' ')[0]}.` : 'Your workspace.','A smarter view of your inbox, priorities and security.'],
    'Inbox':['Inbox','Everything in one place, with the noise turned down.'],
    'Today':['Your day, at a glance.','Deadlines and follow-ups detected in your messages.'],
    'Security':['Security centre','Review suspicious messages before interacting with them.'],
    'AI assistant':['AI writing assistant','Turn a few notes into a clear, thoughtful email.']
  }[page];
  // Keep the workspace publicly accessible. Google is optional and is only
  // needed when the visitor wants to load their personal Gmail inbox.
  const displayName=googleUser?.name || googleUser?.email || 'Demo workspace';
  const avatarLetter=(googleUser?.name || googleUser?.email || 'M').trim().charAt(0).toUpperCase();
  return <div className={'app '+theme}>
    <aside className={'sidebar '+(showMenu?'open':'')}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>mailtrix<span className="brand-ai">.ai</span></span><button className="mobile-close" onClick={()=>setShowMenu(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE <ChevronDown size={13}/></div>
      <div className="nav">{nav.map(([name,Icon])=><button key={name} className={page===name?'nav-item active':'nav-item'} onClick={()=>go(name)}><Icon size={18}/><span>{name}</span>{name==='Inbox'&&<b>{unread}</b>}</button>)}</div>
      <div className="sidebar-bottom">
        <div className="plan-card"><div className="plan-icon"><Sparkles size={16}/></div><div><strong>Mailtrix AI</strong><small>Your personal workspace</small></div></div>
        <button className="nav-item" onClick={()=>notify('Settings will be added after account setup.')}><Settings size={18}/>Settings</button>
        <div className="profile"><div className="avatar">{avatarLetter}</div><div><strong>{displayName}</strong><small>{googleUser?.email || 'Google account connected'}</small></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setShowMenu(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><div className="status"><i/>{googleConnected?'Google connected':'Demo data'}</div><button className="icon-btn" onClick={()=>notify('You’re all caught up on notifications.')}><Bell size={18}/></button><button className="theme-btn" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<><Sun size={14}/> Light mode</>:<><Moon size={14}/> Dark mode</>}</button></div></header>
      <div className="content">
        <div className="welcome-row"><div><div className="eyebrow">MAILTRIX AI WORKSPACE</div><h1>{headerText[0]}</h1><p className="subhead">{headerText[1]}</p></div><button className="primary-btn" onClick={googleConnected?disconnectGoogle:connectGoogle}>{googleConnected?<><Check size={17}/> Disconnect Google</>:<><Plus size={17}/> Connect Gmail</>}</button></div>
        {page==='Overview'&&<Overview unread={unread} go={go}/>}
        {page==='Inbox'&&<InboxPage emails={visible} active={active} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} select={setSelected} markRead={markRead} notify={notify} gmailLoading={gmailLoading} gmailError={gmailError} googleConnected={googleConnected}/>}
        {page==='Today'&&<TodayPage notify={notify}/>}
        {page==='Security'&&<SecurityPage notify={notify}/>}
        {page==='AI assistant'&&<AssistantPage prompt={prompt} setPrompt={setPrompt} tone={tone} setTone={setTone} draft={draft} makeDraft={makeDraft} copyDraft={copyDraft}/>}
        <footer>MAILTRIX AI <span>Intelligent email, thoughtfully managed.</span><span>Privacy-first · Read-only demo</span></footer>
      </div>
    </main>
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}
function PublicLanding({onConnect}){
  return <div className="mt-public">
    <header className="mt-public-nav">
      <div className="mt-public-brand"><div className="brand-mark"><Sparkles size={19}/></div><span>mailtrix<span>.ai</span></span></div>
      <button className="mt-public-login" onClick={onConnect}><GoogleMark/> Continue with Google</button>
    </header>
    <main className="mt-public-main">
      <div className="mt-public-copy">
        <div className="mt-public-eyebrow"><span/> YOUR EMAIL, WITH MORE CLARITY</div>
        <h1>Make room for<br/><em>what matters.</em></h1>
        <p className="mt-public-lead">Mailtrix AI helps you stay on top of your inbox, spot suspicious emails and turn your thoughts into clear messages — all in one focused workspace.</p>
        <button className="mt-public-cta" onClick={onConnect}><GoogleMark/> Get started with Google <ArrowUpRight size={17}/></button>
        <small className="mt-public-note"><LockKeyhole size={13}/> Connect your Google account to get started.</small>
      </div>
      <div className="mt-public-preview">
        <div className="mt-preview-top"><span><i/> MAILTRIX AI OVERVIEW</span><span>YOUR INBOX, SIMPLIFIED</span></div>
        <div className="mt-preview-title">A calmer way to manage email.</div>
        <div className="mt-preview-row"><div className="mt-preview-icon"><Inbox size={17}/></div><div><b>Unified inbox</b><small>Bring your Gmail messages into one clean view.</small></div><span className="mt-preview-tag">INBOX</span></div>
        <div className="mt-preview-row"><div className="mt-preview-icon"><CalendarDays size={17}/></div><div><b>Deadlines & priorities</b><small>See important follow-ups and what needs attention.</small></div><span className="mt-preview-tag">TODAY</span></div>
        <div className="mt-preview-row"><div className="mt-preview-icon"><ShieldCheck size={17}/></div><div><b>AI spam detection</b><small>Check email text with a trained spam classifier.</small></div><span className="mt-preview-tag">SECURITY</span></div>
        <div className="mt-preview-row"><div className="mt-preview-icon"><Sparkles size={17}/></div><div><b>AI email assistant</b><small>Turn quick notes into polished email drafts.</small></div><span className="mt-preview-tag">AI</span></div>
        <div className="mt-preview-foot"><span>BUILT TO BRING YOUR EMAIL INTO FOCUS</span><span>MAILTRIX.AI</span></div>
      </div>
    </main>
    <footer className="mt-public-footer"><span>MAILTRIX AI</span><span>Intelligent email, thoughtfully managed.</span><span>Sign in securely with Google</span></footer>
  </div>;
}
function GoogleMark(){return <svg aria-hidden="true" viewBox="0 0 48 48" width="18" height="18"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.76 7.18l7.73 6C44.42 37.96 46.98 31.88 46.98 24.55z"/><path fill="#FBBC05" d="M10.54 28.6a14.4 14.4 0 0 1 0-9.2l-7.98-6.18a24 24 0 0 0 0 21.56z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.14 1.44-4.89 2.3-8.18 2.3-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>}
function Overview({unread,go}){
  return <>
    <style>{`
      .mt-dashboard { position:relative; isolation:isolate; }
      .mt-dashboard:before {
        content:""; position:absolute; z-index:-1; pointer-events:none;
        width:560px; height:360px; right:-110px; top:-150px;
        background:radial-gradient(ellipse, rgba(6,182,212,.13), transparent 68%);
        filter:blur(18px);
      }
      .mt-overview-intro {
        display:flex; align-items:flex-end; justify-content:space-between;
        gap:24px; margin:4px 0 25px;
      }
      .mt-overview-kicker {
        display:flex; align-items:center; gap:9px; color:#67e8f9;
        font:700 10px/1.2 ui-monospace,SFMono-Regular,Menlo,monospace;
        letter-spacing:2.1px; text-transform:uppercase; margin-bottom:11px;
      }
      .mt-overview-kicker:before { content:""; width:22px; height:1px; background:#22d3ee; }
      .mt-overview-intro h2 {
        margin:0; color:#fff; font-size:clamp(25px,3vw,36px);
        line-height:1.08; letter-spacing:-1.25px; font-weight:750;
      }
      .mt-overview-intro p { margin:9px 0 0; color:#93898b; font-size:13px; }
      .mt-live-chip {
        display:inline-flex; align-items:center; gap:8px; padding:9px 12px;
        border:1px solid #1c6476; border-radius:999px; background:#10232b;
        color:#c9b9bb; font:600 10px ui-monospace,monospace; letter-spacing:.7px;
        white-space:nowrap;
      }
      .mt-live-chip i { width:7px; height:7px; border-radius:50%; background:#22d3ee; box-shadow:0 0 12px #22d3ee; }
      .mt-stat-grid {
        display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:14px;
      }
      .mt-stat {
        min-height:142px; position:relative; overflow:hidden; padding:19px 19px 16px;
        border:1px solid #24404a; border-radius:17px;
        background:linear-gradient(145deg,rgba(17,35,43,.98),rgba(10,18,23,.98));
        box-shadow:0 12px 32px rgba(0,0,0,.16);
        transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease;
      }
      .mt-stat:hover { transform:translateY(-3px); border-color:#22d3ee; box-shadow:0 16px 38px rgba(6,182,212,.11); }
      .mt-stat:after {
        content:""; position:absolute; width:130px; height:130px; right:-75px; bottom:-90px;
        border-radius:50%; background:rgba(34,211,238,.13); filter:blur(13px);
      }
      .mt-stat-head { display:flex; justify-content:space-between; align-items:center; gap:8px; color:#aaa0a2; font-size:11px; }
      .mt-stat-icon {
        width:32px; height:32px; display:grid; place-items:center; border-radius:10px;
        color:#67e8f9; background:linear-gradient(145deg,#123744,#10232b);
        border:1px solid #1c6476;
      }
      .mt-stat-value { margin-top:14px; display:flex; align-items:baseline; gap:6px; color:#fff; }
      .mt-stat-value strong { font-size:35px; line-height:1; letter-spacing:-1.5px; font-weight:750; }
      .mt-stat-value span { color:#9b9092; font-size:11px; }
      .mt-stat-note { margin-top:12px; display:flex; align-items:center; gap:7px; color:#817779; font-size:10px; }
      .mt-stat-note i { width:5px; height:5px; border-radius:50%; background:#22d3ee; }
      .mt-brief {
        position:relative; overflow:hidden; margin-top:17px; padding:23px 25px 21px;
        border:1px solid #1c6476; border-radius:18px;
        background:linear-gradient(110deg,#102b35 0%,#10232b 55%,#0c141b 100%);
      }
      .mt-brief:after {
        content:""; position:absolute; width:260px; height:260px; right:-85px; top:-155px;
        border:1px solid rgba(34,211,238,.17); border-radius:50%;
        box-shadow:0 0 0 22px rgba(34,211,238,.025),0 0 0 46px rgba(34,211,238,.02);
        pointer-events:none;
      }
      .mt-brief-top { display:flex; align-items:center; gap:12px; position:relative; z-index:1; }
      .mt-brief-symbol {
        width:39px; height:39px; display:grid; place-items:center; flex:none;
        border-radius:12px; color:#67e8f9; background:#123744; border:1px solid #1c6476;
      }
      .mt-brief-top span { color:#67e8f9; font:700 10px ui-monospace,monospace; letter-spacing:1.7px; }
      .mt-brief-top h3 { color:#fff; font-size:15px; margin:5px 0 0; font-weight:650; }
      .mt-brief-demo {
        margin-left:auto; padding:7px 10px; border:1px solid #1c6476; border-radius:999px;
        color:#c99ba1; font:600 9px ui-monospace,monospace; letter-spacing:1px;
      }
      .mt-brief-metrics {
        display:grid; grid-template-columns:repeat(3,minmax(0,160px)); gap:24px;
        margin:23px 0 0 51px; position:relative; z-index:1;
      }
      .mt-brief-metrics strong { display:block; color:#fff; font-size:27px; line-height:1; }
      .mt-brief-metrics span { display:block; color:#a99a9d; font-size:10px; margin-top:7px; }
      .mt-section-title { margin:29px 0 13px; }
      .mt-section-title h2 { color:#f7f3f3; margin:0; font-size:19px; letter-spacing:-.4px; }
      .mt-section-title p { color:#8e8385; margin:6px 0 0; font-size:11px; }
      .mt-quick-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:13px; }
      .mt-quick {
        position:relative; text-align:left; min-height:164px; padding:17px;
        border:1px solid #24404a; border-radius:15px; color:#fff; cursor:pointer;
        background:linear-gradient(145deg,#181315,#0e0e0f);
        transition:transform .22s ease,border-color .22s ease,box-shadow .22s ease;
      }
      .mt-quick:hover { transform:translateY(-3px); border-color:#22d3ee; box-shadow:0 14px 30px rgba(6,182,212,.1); }
      .mt-quick-icon {
        width:37px; height:37px; display:grid; place-items:center; border-radius:11px;
        color:#67e8f9; background:#123744; border:1px solid #1c6476;
      }
      .mt-quick-arrow { position:absolute; right:16px; top:18px; color:#80656a; }
      .mt-quick h3 { margin:17px 0 6px; font-size:13px; font-weight:650; }
      .mt-quick p { margin:0; min-height:31px; color:#958a8c; font-size:10px; line-height:1.5; }
      .mt-quick-action { display:inline-flex; align-items:center; gap:5px; margin-top:12px; color:#67e8f9; font-size:10px; font-weight:650; }
      .mt-demo-note {
        display:flex; align-items:center; gap:9px; margin-top:17px; padding:12px 14px;
        border:1px solid #24404a; border-radius:12px; background:#10232b;
        color:#9d9093; font-size:10px; line-height:1.5;
      }
      .mt-demo-note svg { flex:none; color:#67e8f9; }

      .app.light .mt-overview-intro h2,
      .app.light .mt-stat-value,
      .app.light .mt-brief-top h3,
      .app.light .mt-brief-metrics strong,
      .app.light .mt-section-title h2,
      .app.light .mt-quick { color:#10232b; }
      .app.light .mt-overview-intro p,
      .app.light .mt-stat-head,
      .app.light .mt-stat-value span,
      .app.light .mt-stat-note,
      .app.light .mt-brief-metrics span,
      .app.light .mt-section-title p,
      .app.light .mt-quick p { color:#52656c; }
      .app.light .mt-stat,
      .app.light .mt-quick {
        background:linear-gradient(145deg,#ffffff,#f2fbfd);
        border-color:#c9e8ee;
        box-shadow:0 8px 24px rgba(8,70,85,.05);
      }
      .app.light .mt-brief {
        background:linear-gradient(110deg,#e8faff 0%,#f5fdff 100%);
        border-color:#b6e7f0;
      }
      .app.light .mt-brief-symbol,
      .app.light .mt-stat-icon,
      .app.light .mt-quick-icon {
        color:#087f98; background:#d9f7fc; border-color:#b6e7f0;
      }
      .app.light .mt-live-chip,
      .app.light .mt-brief-demo {
        color:#07566b; background:#e8faff; border-color:#b6e7f0;
      }
      .app.light .mt-demo-note {
        color:#315d68; background:#e8faff; border-color:#b6e7f0;
      }
      @media(max-width:1050px) {
        .mt-stat-grid,.mt-quick-grid { grid-template-columns:repeat(2,minmax(0,1fr)); }
      }
      @media(max-width:620px) {
        .mt-overview-intro { align-items:flex-start; flex-direction:column; }
        .mt-stat-grid,.mt-quick-grid { grid-template-columns:1fr 1fr; gap:9px; }
        .mt-stat { min-height:130px; padding:14px; }
        .mt-stat-value strong { font-size:29px; }
        .mt-brief { padding:17px; }
        .mt-brief-demo { display:none; }
        .mt-brief-metrics { margin-left:0; gap:10px; grid-template-columns:repeat(3,minmax(0,1fr)); }
        .mt-brief-metrics span { font-size:9px; }
      }
    `}</style>

    <section className="mt-dashboard">
      <div className="mt-overview-intro">
        <div>
          <div className="mt-overview-kicker">MAILTRIX AI / CONTROL CENTRE</div>
          <h2>Your inbox, under control.</h2>
          <p>A focused snapshot of messages, priorities and protection.</p>
        </div>
        <div className="mt-live-chip"><i/> WORKSPACE OVERVIEW</div>
      </div>

      <section className="mt-stat-grid">
        <div className="mt-stat">
          <div className="mt-stat-head"><span>Unread emails</span><div className="mt-stat-icon"><Inbox size={16}/></div></div>
          <div className="mt-stat-value"><strong>{unread}</strong><span>messages</span></div>
          <div className="mt-stat-note"><i/> Across your inbox</div>
        </div>
        <div className="mt-stat">
          <div className="mt-stat-head"><span>Need attention</span><div className="mt-stat-icon"><AlertTriangle size={16}/></div></div>
          <div className="mt-stat-value"><strong>02</strong><span>items</span></div>
          <div className="mt-stat-note"><i/> Deadlines and follow-ups</div>
        </div>
        <div className="mt-stat">
          <div className="mt-stat-head"><span>Threats flagged</span><div className="mt-stat-icon"><ShieldCheck size={16}/></div></div>
          <div className="mt-stat-value"><strong>01</strong><span>detected</span></div>
          <div className="mt-stat-note"><i/> Protected preview</div>
        </div>
        <div className="mt-stat">
          <div className="mt-stat-head"><span>Time saved</span><div className="mt-stat-icon"><Clock3 size={16}/></div></div>
          <div className="mt-stat-value"><strong>24</strong><span>min / week</span></div>
          <div className="mt-stat-note"><i/> Estimated time saved</div>
        </div>
      </section>

      <section className="mt-brief">
        <div className="mt-brief-top">
          <div className="mt-brief-symbol"><Sparkles size={18}/></div>
          <div><span>YOUR DAILY BRIEF</span><h3>The important things, without the inbox noise.</h3></div>
          <div className="mt-brief-demo">DEMO INSIGHT</div>
        </div>
        <div className="mt-brief-metrics">
          <div><strong>02</strong><span>emails need attention</span></div>
          <div><strong>01</strong><span>possible phishing email</span></div>
          <div><strong>02</strong><span>upcoming deadlines</span></div>
        </div>
      </section>

      <div className="mt-section-title"><h2>Quick access</h2><p>Go straight to what needs your attention.</p></div>
      <section className="mt-quick-grid">
        <button className="mt-quick" onClick={()=>go('Inbox')}>
          <div className="mt-quick-icon"><Inbox size={19}/></div><ArrowUpRight className="mt-quick-arrow" size={17}/>
          <h3>Review your inbox</h3><p>Browse messages and AI summaries.</p><span className="mt-quick-action">Open inbox <ArrowUpRight size={13}/></span>
        </button>
        <button className="mt-quick" onClick={()=>go('Today')}>
          <div className="mt-quick-icon"><CalendarDays size={19}/></div><ArrowUpRight className="mt-quick-arrow" size={17}/>
          <h3>Check your day</h3><p>See detected deadlines and reminders.</p><span className="mt-quick-action">View schedule <ArrowUpRight size={13}/></span>
        </button>
        <button className="mt-quick" onClick={()=>go('Security')}>
          <div className="mt-quick-icon"><ShieldCheck size={19}/></div><ArrowUpRight className="mt-quick-arrow" size={17}/>
          <h3>Check email safety</h3><p>Review messages with suspicious signals.</p><span className="mt-quick-action">Open security <ArrowUpRight size={13}/></span>
        </button>
        <button className="mt-quick" onClick={()=>go('AI assistant')}>
          <div className="mt-quick-icon"><WandSparkles size={19}/></div><ArrowUpRight className="mt-quick-arrow" size={17}/>
          <h3>Write with AI</h3><p>Create a polished email draft from notes.</p><span className="mt-quick-action">Open assistant <ArrowUpRight size={13}/></span>
        </button>
      </section>

      <div className="mt-demo-note"><AlertTriangle size={15}/><span><strong>Demo workspace:</strong> Some overview figures are illustrative sample insights. Connect Gmail to load your messages.</span></div>
    </section>
  </>;
}
function Stat({title,value,unit,note,icon:Icon}){return <div className="stat-card"><div className="stat-top"><span>{title}</span><Icon size={17}/></div><div className="stat-value">{value}<small> {unit}</small></div><div className="stat-foot">{note}</div></div>}
function QuickCard({icon:Icon,title,desc,action,onClick}){return <button className="quick-card" onClick={onClick}><div className="quick-icon"><Icon size={19}/></div><h3>{title}</h3><p>{desc}</p><span>{action} <ArrowUpRight size={14}/></span></button>}
function InboxPage({emails,active,filter,setFilter,query,setQuery,select,markRead,notify,gmailLoading,gmailError,googleConnected}){
 return <div className="mail-layout inbox-page">
  <section className="mail-panel"><div className="mail-toolbar"><div className="filter-tabs">{['All mail','Important','Updates','Promotions','Spam'].map(f=><button key={f} onClick={()=>setFilter(f)} className={filter===f?'selected':''}>{f}</button>)}</div><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search emails"/></div></div>
   <div className="email-list">{gmailLoading&&<div className="empty">Loading your Gmail inbox…</div>}{gmailError&&<div className="empty">{gmailError}</div>}{googleConnected&&!gmailLoading&&!gmailError&&emails.length===0&&<div className="empty">Your Gmail inbox is empty.</div>}{emails.map(e=><button key={e.id} onClick={()=>select(e.id)} className={'email-row '+(active.id===e.id?'chosen ':'')+(e.unread?'unread':'')}><div className="email-avatar">{e.from.split(' ').map(x=>x[0]).slice(0,2).join('')}</div><div className="email-copy"><div className="email-meta"><strong>{e.from}</strong><time>{e.time}</time></div><div className="email-subject">{e.subject}</div><p>{e.preview}</p><div className="tag-row"><span className={'tag '+e.kind}>{e.tag}</span>{e.deadline&&<span className="deadline-tag"><Clock3 size={12}/>{e.deadline}</span>}</div></div></button>)}{emails.length===0&&<div className="empty">No emails match this view.</div>}</div>
  </section>
  <section className="detail-panel"><div className="detail-top"><span className="gold-label"><Sparkles size={14}/> MAILTRIX INSIGHT</span><button className="icon-btn small" onClick={()=>notify('More message actions will be available with Gmail integration.')}><MoreHorizontal size={18}/></button></div><h3>{active.subject}</h3><div className="sender-line"><div className="email-avatar small-avatar">{active.from.split(' ').map(x=>x[0]).slice(0,2).join('')}</div><div><strong>{active.from}</strong><small>{active.email}</small></div><time>{active.time}</time></div><div className="summary-box"><div className="summary-title"><Sparkles size={15}/> Email overview <span>SAMPLE</span></div><p>{active.summary}</p></div>{active.deadline&&<div className="deadline-box"><div className="deadline-icon"><CalendarDays size={18}/></div><div><small>DETECTED FOLLOW-UP</small><strong>{active.deadline}</strong></div><button onClick={()=>notify('Calendar integration will be added in a later milestone.')}><CalendarPlus size={15}/> Add</button></div>}<div className="original"><span>MESSAGE PREVIEW</span><p>{active.preview}</p></div><div className="detail-actions"><button className="secondary-btn" onClick={()=>notify('Open AI assistant to create a draft reply.')}><WandSparkles size={15}/> Draft a reply</button><button className="secondary-btn" onClick={()=>markRead(active.id)}><Check size={15}/> Mark read</button></div><div className="demo-note"><AlertTriangle size={14}/> {googleConnected?"Live Gmail message preview. Mailtrix does not modify your messages.":"Sample content only. Connect Google to load your Gmail inbox."}</div></section>
 </div>;
}
function TodayPage({notify}){
 const events=[
  {day:'Tomorrow',time:'4:00 PM',title:'Research proposal review',from:'Dr. Meera Rao',kind:'important',label:'Review',description:'Review the research proposal and share feedback before the department meeting.',source:'Research proposal — final review',priority:'High'},
  {day:'Friday',time:'5:00 PM',title:'Placement registration closes',from:'Campus Placement Office',kind:'deadline',label:'Deadline',description:'Complete your candidate profile and finish registration for the upcoming recruitment drive.',source:'Registration closes this Friday',priority:'High'},
  {day:'Friday',time:'All day',title:'Weekly planning reminder',from:'Personal reminder',kind:'updates',label:'Reminder',description:'Set aside time to review your tasks and plan the coming week.',source:'Personal reminder',priority:'Normal'}
 ];
 const [selectedEvent,setSelectedEvent]=useState(null);
 return <>
  <div className="today-summary"><div><span className="gold-label">YOUR NEXT 7 DAYS</span><h2>Stay ahead of the important stuff.</h2><p>Mailtrix found these sample follow-ups in your inbox.</p></div><div className="today-count"><strong>02</strong><span>priority dates</span></div></div>
  <div className="timeline">{events.map((e,i)=><div className="timeline-item" key={e.title}>
   <div className="timeline-date"><strong>{e.day}</strong><span>{e.time}</span></div>
   <div className="timeline-card timeline-card-clickable" role="button" tabIndex={0} onClick={()=>setSelectedEvent(e)} onKeyDown={ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();setSelectedEvent(e);}}}>
    <div className={'timeline-symbol '+e.kind}><CalendarDays size={18}/></div>
    <div className="timeline-copy"><strong>{e.title}</strong><span>{e.from}</span></div>
    <span className={'tag '+e.kind}>{e.label}</span>
    <button className="icon-btn small" aria-label="Calendar sync" onClick={ev=>{ev.stopPropagation();notify('Google Calendar sync will be available after Google setup.')}}><CalendarPlus size={16}/></button>
   </div>
  </div>)}</div>
  <div className="demo-banner"><LockKeyhole size={16}/><span>Calendar items are sample detections. Nothing has been added to your personal calendar.</span></div>
  {selectedEvent&&<div className="event-modal-backdrop" onClick={()=>setSelectedEvent(null)}>
   <section className="event-modal" role="dialog" aria-modal="true" aria-labelledby="event-modal-title" onClick={ev=>ev.stopPropagation()}>
    <div className="event-modal-top"><span className="gold-label"><CalendarDays size={14}/> EVENT DETAILS</span><button className="icon-btn small" aria-label="Close event details" onClick={()=>setSelectedEvent(null)}><X size={16}/></button></div>
    <h2 id="event-modal-title">{selectedEvent.title}</h2>
    <p className="event-modal-description">{selectedEvent.description}</p>
    <div className="event-detail-grid">
     <div><span>DATE</span><strong>{selectedEvent.day}</strong></div>
     <div><span>TIME</span><strong>{selectedEvent.time}</strong></div>
     <div><span>PRIORITY</span><strong>{selectedEvent.priority}</strong></div>
     <div><span>DETECTED FROM</span><strong>{selectedEvent.from}</strong></div>
    </div>
    <div className="event-source"><span>ORIGINAL EMAIL / SOURCE</span><strong>{selectedEvent.source}</strong></div>
    <div className="event-modal-actions"><button className="secondary-btn" onClick={()=>setSelectedEvent(null)}>Close details</button><button className="primary-btn" onClick={()=>notify('Google Calendar sync will be available after Google setup.')}><CalendarPlus size={15}/> Add to calendar</button></div>
    <div className="demo-note"><LockKeyhole size={14}/> Demo event details. Calendar changes are not saved yet.</div>
   </section>
  </div>}
 </>;
}
function SecurityPage({notify}){
 const [showThreat,setShowThreat]=useState(false);
 const [reviewed,setReviewed]=useState(false);
 const [emailSubject,setEmailSubject]=useState('');
const [emailMessage,setEmailMessage]=useState('');
const [scanResult,setScanResult]=useState(null);
const [scanning,setScanning]=useState(false);
const [scanError,setScanError]=useState('');
const scanEmail = async () => {
  if (!emailSubject.trim() && !emailMessage.trim()) {
    setScanError('Please enter an email subject or message.');
    return;
  }

  setScanning(true);
  setScanError('');
  setScanResult(null);

  try {
    const mlApiBase = (import.meta.env.VITE_ML_API_URL || 'https://mailtrix-ml-apimailtrix-ml-api.onrender.com').replace(/\/$/, '');
    const response = await fetch(`${mlApiBase}/predict`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        subject: emailSubject,
        message: emailMessage
      })
    });

    if (!response.ok) {
      throw new Error('Unable to scan email.');
    }

    const result = await response.json();
    setScanResult(result);
  } catch (error) {
    setScanError('Could not connect to the AI detector. Please check that the Python server is running.');
  } finally {
    setScanning(false);
  }
};
 const sender='alerts@secure-account-check.co';
 const markReviewed=()=>{setReviewed(true);setShowThreat(false);notify('Demo alert marked as reviewed. No email was changed.');};
 const copySender=async()=>{try{await navigator.clipboard.writeText(sender);notify('Sender address copied.');}catch{notify(sender);}};
 return <>
  <div className="security-score"><div className="security-shield"><ShieldCheck size={29}/></div><div><span className="gold-label">INBOX PROTECTION</span><h2>{reviewed?'Security review completed.':'One message needs a closer look.'}</h2><p>{reviewed?'The sample alert has been marked as reviewed.':'Potential phishing indicators were found in the sample inbox.'}</p></div><div className={'score-pill '+(reviewed?'reviewed':'')}><span/>{reviewed?'Reviewed':'Demo scan'}</div></div>
  <div className="ai-scan-card">
  <div className="ai-scan-header">
    <div>
      <span className="gold-label">MAILTRIX AI</span>
      <h2>AI Email Spam Detector</h2>
      <p>Paste an email below and let the trained model classify it.</p>
    </div>
    <div className="ai-scan-icon"><ShieldCheck size={25} /></div>
  </div>

  <div className="scan-fields">
    <label className="scan-field">
      <span>EMAIL SUBJECT <small>OPTIONAL</small></span>
      <input
        type="text"
        placeholder="e.g. Verify your account immediately"
        value={emailSubject}
        onChange={(e) => setEmailSubject(e.target.value)}
      />
    </label>

    <label className="scan-field">
      <span>EMAIL MESSAGE <small>OPTIONAL</small></span>
      <textarea
        placeholder="Paste the email content here..."
        value={emailMessage}
        onChange={(e) => setEmailMessage(e.target.value)}
        rows={6}
      />
    </label>
  </div>

  <div className="scan-actions">
    <span className="scan-hint"><LockKeyhole size={13}/> Your text is analysed by the local ML API.</span>
    <button
    className="primary-btn"
    onClick={scanEmail}
    disabled={scanning}
  >
    {scanning ? <><RefreshCw size={15} className="scan-spinner"/> Analysing email...</> : <><ShieldCheck size={16}/> Scan email</>}
    </button>
  </div>

  {scanError && <div className="scan-error"><AlertTriangle size={16}/><span>{scanError}</span></div>}

  {scanResult && (
    <div className={'scan-result '+(scanResult.prediction === 'spam' ? 'is-spam' : 'is-legitimate')}>
      <div className="scan-result-top">
        <div className="scan-result-symbol">{scanResult.prediction === 'spam' ? <ShieldAlert size={20}/> : <ShieldCheck size={20}/>}</div>
        <div><span className="gold-label">MODEL RESULT</span><h3>{scanResult.prediction === 'spam' ? 'Spam email detected' : 'Likely legitimate email'}</h3></div>
        <span className="scan-result-label">{scanResult.prediction === 'spam' ? 'SPAM' : 'LEGITIMATE'}</span>
      </div>
      <div className="confidence-row"><span>Model confidence</span><strong>{scanResult.confidence}%</strong></div>
      <div className="confidence-track"><span style={{width:`${Math.max(0,Math.min(100,Number(scanResult.confidence)||0))}%`}}/></div>
      <p>{scanResult.message}</p>
      <small>Classification: spam or legitimate · This model is not a dedicated phishing detector.</small>
    </div>
  )}
</div>
  <section className="model-intelligence">
    <div className="model-section-heading">
      <div>
        <span className="gold-label">BEHIND THE DETECTOR</span>
        <h2>Model Intelligence</h2>
        <p>Dataset, training setup and evaluation results from the latest model run.</p>
      </div>
      <span className="model-status"><span/> MODEL TRAINED</span>
    </div>

    <div className="model-metric-grid">
      <div className="model-metric-card model-accuracy-card">
        <span>TEST ACCURACY</span>
        <strong>98.79%</strong>
        <div className="model-meter"><span style={{width:'98.79%'}}/></div>
        <small>Performance on the held-out test set</small>
      </div>
      <div className="model-metric-card">
        <span>TRAINING RECORDS</span>
        <strong>24,109</strong>
        <small>Used to train the classifier</small>
      </div>
      <div className="model-metric-card">
        <span>TESTING RECORDS</span>
        <strong>6,028</strong>
        <small>Used for model evaluation</small>
      </div>
      <div className="model-metric-card">
        <span>DUPLICATES REMOVED</span>
        <strong>3,528</strong>
        <small>Exact duplicate email texts</small>
      </div>
    </div>

    <div className="model-details-grid">
      <div className="model-detail-card">
        <div className="model-detail-title"><span className="model-detail-icon"><FileText size={17}/></span><h3>Dataset & preprocessing</h3></div>
        <p>Enron email dataset · Binary classification: spam vs legitimate (ham).</p>
        <ul className="model-step-list">
          <li>Subject and message text combined for analysis.</li>
          <li>Missing text handled and HTML tags removed.</li>
          <li>Text lowercased, URLs normalised and whitespace cleaned.</li>
          <li>Exact duplicate email texts removed before splitting.</li>
        </ul>
        <div className="model-total-row"><span>Records used across train + test</span><strong>30,137</strong></div>
      </div>

      <div className="model-detail-card">
        <div className="model-detail-title"><span className="model-detail-icon"><Sparkles size={17}/></span><h3>Training configuration</h3></div>
        <div className="model-config-row"><span>Feature extraction</span><strong>TF-IDF</strong></div>
        <div className="model-config-row"><span>Vocabulary size</span><strong>10,000 features</strong></div>
        <div className="model-config-row"><span>N-gram range</span><strong>Unigrams + bigrams</strong></div>
        <div className="model-config-row"><span>Classification algorithm</span><strong>Logistic Regression</strong></div>
        <div className="model-config-row"><span>Data split</span><strong>80% train / 20% test</strong></div>
        <div className="model-config-row"><span>Split strategy</span><strong>Stratified</strong></div>
      </div>
    </div>

    <div className="model-evaluation-card">
      <div className="model-evaluation-heading"><div><span className="gold-label">TEST SET RESULTS</span><h3>Classification performance</h3></div><span className="model-eval-note">Spam class metrics</span></div>
      <div className="model-score-grid">
        <div><span>Precision</span><strong>98.07%</strong></div>
        <div><span>Recall</span><strong>99.45%</strong></div>
        <div><span>F1-score</span><strong>98.75%</strong></div>
      </div>
      <div className="model-confusion-wrap">
        <div><h4>Confusion matrix</h4><p>Actual labels by predicted labels</p></div>
        <div className="model-matrix-scroll"><table className="model-matrix"><thead><tr><th>Actual / Predicted</th><th>Ham</th><th>Spam</th></tr></thead><tbody><tr><th>Ham</th><td className="matrix-correct">3,061</td><td className="matrix-error">57</td></tr><tr><th>Spam</th><td className="matrix-error">16</td><td className="matrix-correct">2,894</td></tr></tbody></table></div>
      </div>
      <p className="model-footnote">The model classifies email as spam or legitimate. It is not a dedicated phishing detector, and its predictions should not be treated as a guarantee of safety.</p>
    </div>
  </section>
  <div className="security-grid">
   <div className={'security-card danger-card threat-card '+(reviewed?'threat-reviewed':'')} role="button" tabIndex={0} onClick={()=>setShowThreat(true)} onKeyDown={ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();setShowThreat(true);}}}>
    <div className="security-card-head"><div className="danger-icon"><ShieldAlert size={19}/></div><span className={'tag '+(reviewed?'updates':'spam')}>{reviewed?'Reviewed':'Potential phishing'}</span></div>
    <h3>Urgent: verify your account now</h3><p>From: {sender}</p>
    <div className="risk-list"><div><AlertTriangle size={15}/><span>Unfamiliar sender domain</span></div><div><AlertTriangle size={15}/><span>Urgent language designed to pressure the reader</span></div><div><AlertTriangle size={15}/><span>Requests immediate account verification</span></div></div>
    <button className="secondary-btn" onClick={ev=>{ev.stopPropagation();setShowThreat(true);}}>{reviewed?'View review':'Review detection'}</button>
   </div>
   <div className="security-card"><div className="security-card-head"><div className="quick-icon"><ShieldCheck size={19}/></div><span className="tag updates">Safety guidance</span></div><h3>Pause before you click.</h3><p>Use these checks when an email asks you to sign in, pay, or share personal information.</p><ul className="safety-list"><li>Check the full sender address and domain.</li><li>Open the official website directly instead of following email links.</li><li>Never share passwords or one-time codes by email.</li><li>Report messages that impersonate trusted organisations.</li></ul><button className="secondary-btn safety-copy" onClick={()=>notify('Safety checklist: verify sender domain, visit official sites directly, never share passwords or OTPs, and report impersonation.')}>Copy safety checklist</button></div>
  </div>
  <div className="demo-banner"><AlertTriangle size={16}/><span><strong>Important:</strong> This is a UI demonstration, not a production phishing detector. Never rely on this sample classification to make security decisions.</span></div>
  {showThreat&&<div className="event-modal-backdrop" onClick={()=>setShowThreat(false)}><section className="event-modal threat-modal" role="dialog" aria-modal="true" aria-labelledby="threat-modal-title" onClick={ev=>ev.stopPropagation()}>
   <div className="event-modal-top"><span className="gold-label"><ShieldAlert size={14}/> THREAT REVIEW</span><button className="icon-btn small" aria-label="Close threat details" onClick={()=>setShowThreat(false)}><X size={16}/></button></div>
   <div className="threat-modal-badge"><ShieldAlert size={18}/><span>{reviewed?'Previously reviewed':'Potential phishing · High concern'}</span></div>
   <h2 id="threat-modal-title">Urgent: verify your account now</h2>
   <p className="event-modal-description">This sample message contains several common social-engineering signals. Do not click links or provide account credentials.</p>
   <div className="event-source"><span>SENDER ADDRESS</span><strong>{sender}</strong><button className="text-action" onClick={copySender}><Copy size={13}/> Copy address</button></div>
   <div className="threat-reasons"><span className="field-label">WHY THIS WAS FLAGGED</span><div><AlertTriangle size={15}/><span><strong>Unfamiliar domain</strong><small>The sender domain does not appear to match a recognised service.</small></span></div><div><AlertTriangle size={15}/><span><strong>Pressure tactics</strong><small>Threatens account suspension and urges immediate action.</small></span></div><div><AlertTriangle size={15}/><span><strong>Credential request</strong><small>Asks the recipient to verify account details through a message link.</small></span></div></div>
   <div className="threat-recommendation"><ShieldCheck size={17}/><span><strong>Recommended action</strong><small>Leave the message flagged. If you need to check your account, visit the organisation's official website directly.</small></span></div>
   <div className="event-modal-actions"><button className="secondary-btn" onClick={()=>setShowThreat(false)}>Keep flagged</button><button className="primary-btn" onClick={markReviewed}><Check size={15}/> Mark reviewed</button></div>
   <div className="demo-note"><LockKeyhole size={14}/> Demo analysis only. These actions update this interface, not a real mailbox.</div>
  </section></div>}
 </>;
}
function AssistantPage({prompt,setPrompt,tone,setTone,draft,makeDraft,copyDraft}){
 return <div className="assistant-layout"><section className="assistant-compose"><div className="assistant-title"><div className="quick-icon"><WandSparkles size={20}/></div><div><h2>What would you like to write?</h2><p>Describe the message in your own words. The demo will create a simple draft.</p></div></div><label className="field-label">YOUR NOTES</label><textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Example: Thank the professor for the update and say I will submit the report by Friday afternoon." rows="6"/><div className="assistant-controls"><div><label className="field-label">TONE</label><select value={tone} onChange={e=>setTone(e.target.value)}><option>Professional</option><option>Friendly</option><option>Concise</option><option>Formal</option></select></div><button className="primary-btn" onClick={makeDraft}><Sparkles size={16}/> Generate draft</button></div><div className="demo-note"><AlertTriangle size={14}/>Powered by Gemini AI. Review your draft before sending.</div></section><section className="assistant-output"><div className="output-head"><div><span className="gold-label">YOUR DRAFT</span><h3>{draft?'Ready to review':'Your draft will appear here'}</h3></div><FileText size={20}/></div>{draft?<><div className="draft-text">{draft}</div><button className="secondary-btn copy-btn" onClick={copyDraft}><Copy size={15}/> Copy draft</button></>:<div className="draft-empty"><div className="empty-sparkle"><Sparkles size={24}/></div><p>Your generated email will appear here, ready for you to review and edit.</p></div>}</section></div>;
}
createRoot(document.getElementById('root')).render(<App/>);
