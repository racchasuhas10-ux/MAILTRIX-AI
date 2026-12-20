import React, { useMemo, useState } from 'react';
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
  const [toast,setToast]=useState(''), [theme,setTheme]=useState('dark');
  const [prompt,setPrompt]=useState(''), [tone,setTone]=useState('Professional'), [draft,setDraft]=useState('');
  const active=emails.find(e=>e.id===selected)||emails[0];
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
    'Overview':['Good morning.','A clearer view of what needs your attention.'],
    'Inbox':['Inbox','Everything in one place, with the noise turned down.'],
    'Today':['Your day, at a glance.','Deadlines and follow-ups detected in your messages.'],
    'Security':['Security centre','Review suspicious messages before interacting with them.'],
    'AI assistant':['AI writing assistant','Turn a few notes into a clear, thoughtful email.']
  }[page];
  return <div className={'app '+theme}>
    <aside className={'sidebar '+(showMenu?'open':'')}>
      <div className="brand"><div className="brand-mark"><Sparkles size={19}/></div><span>mailtrix<span className="brand-ai">.ai</span></span><button className="mobile-close" onClick={()=>setShowMenu(false)}><X/></button></div>
      <div className="workspace-label">WORKSPACE <ChevronDown size={13}/></div>
      <div className="nav">{nav.map(([name,Icon])=><button key={name} className={page===name?'nav-item active':'nav-item'} onClick={()=>go(name)}><Icon size={18}/><span>{name}</span>{name==='Inbox'&&<b>{unread}</b>}</button>)}</div>
      <div className="sidebar-bottom">
        <div className="plan-card"><div className="plan-icon"><Sparkles size={16}/></div><div><strong>Your AI workspace</strong><small>Demo environment</small></div></div>
        <button className="nav-item" onClick={()=>notify('Settings will be added after account setup.')}><Settings size={18}/>Settings</button>
        <div className="profile"><div className="avatar">M</div><div><strong>My workspace</strong><small>Not connected</small></div><MoreHorizontal size={18}/></div>
      </div>
    </aside>
    <main className="main">
      <header className="topbar"><button className="icon-btn mobile-menu" onClick={()=>setShowMenu(true)}><Menu/></button><div className="breadcrumb">Workspace <span>/</span> <b>{page}</b></div><div className="top-actions"><div className="status"><i/> Demo data</div><button className="icon-btn" onClick={()=>notify('You’re all caught up on notifications.')}><Bell size={18}/></button><button className="theme-btn" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<><Sun size={14}/> Light mode</>:<><Moon size={14}/> Dark mode</>}</button></div></header>
      <div className="content">
        <div className="welcome-row"><div><div className="eyebrow">MAILTRIX AI WORKSPACE</div><h1>{headerText[0]}</h1><p className="subhead">{headerText[1]}</p></div><button className="primary-btn" onClick={()=>notify('Google sign-in will be connected in the authentication milestone.')}><Plus size={17}/> Connect Gmail</button></div>
        {page==='Overview'&&<Overview unread={unread} go={go}/>}
        {page==='Inbox'&&<InboxPage emails={visible} active={active} filter={filter} setFilter={setFilter} query={query} setQuery={setQuery} select={setSelected} markRead={markRead} notify={notify}/>}
        {page==='Today'&&<TodayPage notify={notify}/>}
        {page==='Security'&&<SecurityPage notify={notify}/>}
        {page==='AI assistant'&&<AssistantPage prompt={prompt} setPrompt={setPrompt} tone={tone} setTone={setTone} draft={draft} makeDraft={makeDraft} copyDraft={copyDraft}/>}
        <footer>MAILTRIX AI <span>Intelligent email, thoughtfully managed.</span><span>Privacy-first · Read-only demo</span></footer>
      </div>
    </main>
    {toast&&<div className="toast"><Check size={16}/>{toast}</div>}
  </div>;
}
function Overview({unread,go}){
  return <>
    <section className="stats">
      <Stat title="Unread emails" value={unread} unit="messages" note="Across your inbox" icon={Inbox}/>
      <Stat title="Need attention" value="2" unit="items" note="Deadlines and follow-ups" icon={AlertTriangle}/>
      <Stat title="Threats flagged" value="1" unit="detected" note="Protected preview" icon={ShieldCheck}/>
      <Stat title="Time saved" value="~24" unit="min" note="Estimated this week" icon={Clock3}/>
    </section>
    <section className="brief-card"><div className="brief-heading"><div className="brief-icon"><Sparkles size={17}/></div><div><span className="gold-label">YOUR DAILY BRIEF</span><h3>The important things, without the inbox noise.</h3></div><span className="generated">DEMO INSIGHT</span></div><div className="brief-grid"><div><strong>2</strong><span>emails need attention</span></div><div><strong>1</strong><span>possible phishing email</span></div><div><strong>2</strong><span>upcoming deadlines</span></div></div></section>
    <div className="section-head"><div><h2>Start with what matters</h2><p>Jump into a workspace area.</p></div></div>
    <div className="quick-grid">
      <QuickCard icon={Inbox} title="Review your inbox" desc="Browse messages and AI summaries." action="Open inbox" onClick={()=>go('Inbox')}/>
      <QuickCard icon={CalendarDays} title="Check your day" desc="See detected deadlines and reminders." action="View schedule" onClick={()=>go('Today')}/>
      <QuickCard icon={ShieldCheck} title="Check email safety" desc="Review messages with suspicious signals." action="Open security" onClick={()=>go('Security')}/>
      <QuickCard icon={WandSparkles} title="Write with AI" desc="Create a polished email draft from notes." action="Open assistant" onClick={()=>go('AI assistant')}/>
    </div>
    <div className="demo-banner"><AlertTriangle size={16}/><span><strong>Demo workspace:</strong> These are illustrative sample emails and insights. Gmail and AI services are not connected yet.</span></div>
  </>;
}
function Stat({title,value,unit,note,icon:Icon}){return <div className="stat-card"><div className="stat-top"><span>{title}</span><Icon size={17}/></div><div className="stat-value">{value}<small> {unit}</small></div><div className="stat-foot">{note}</div></div>}
function QuickCard({icon:Icon,title,desc,action,onClick}){return <button className="quick-card" onClick={onClick}><div className="quick-icon"><Icon size={19}/></div><h3>{title}</h3><p>{desc}</p><span>{action} <ArrowUpRight size={14}/></span></button>}
function InboxPage({emails,active,filter,setFilter,query,setQuery,select,markRead,notify}){
 return <div className="mail-layout inbox-page">
  <section className="mail-panel"><div className="mail-toolbar"><div className="filter-tabs">{['All mail','Important','Updates','Promotions','Spam'].map(f=><button key={f} onClick={()=>setFilter(f)} className={filter===f?'selected':''}>{f}</button>)}</div><div className="searchbox"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search emails"/></div></div>
   <div className="email-list">{emails.map(e=><button key={e.id} onClick={()=>select(e.id)} className={'email-row '+(active.id===e.id?'chosen ':'')+(e.unread?'unread':'')}><div className="email-avatar">{e.from.split(' ').map(x=>x[0]).slice(0,2).join('')}</div><div className="email-copy"><div className="email-meta"><strong>{e.from}</strong><time>{e.time}</time></div><div className="email-subject">{e.subject}</div><p>{e.preview}</p><div className="tag-row"><span className={'tag '+e.kind}>{e.tag}</span>{e.deadline&&<span className="deadline-tag"><Clock3 size={12}/>{e.deadline}</span>}</div></div></button>)}{emails.length===0&&<div className="empty">No emails match this view.</div>}</div>
  </section>
  <section className="detail-panel"><div className="detail-top"><span className="gold-label"><Sparkles size={14}/> MAILTRIX INSIGHT</span><button className="icon-btn small" onClick={()=>notify('More message actions will be available with Gmail integration.')}><MoreHorizontal size={18}/></button></div><h3>{active.subject}</h3><div className="sender-line"><div className="email-avatar small-avatar">{active.from.split(' ').map(x=>x[0]).slice(0,2).join('')}</div><div><strong>{active.from}</strong><small>{active.email}</small></div><time>{active.time}</time></div><div className="summary-box"><div className="summary-title"><Sparkles size={15}/> Email overview <span>SAMPLE</span></div><p>{active.summary}</p></div>{active.deadline&&<div className="deadline-box"><div className="deadline-icon"><CalendarDays size={18}/></div><div><small>DETECTED FOLLOW-UP</small><strong>{active.deadline}</strong></div><button onClick={()=>notify('Calendar integration will be added in a later milestone.')}><CalendarPlus size={15}/> Add</button></div>}<div className="original"><span>MESSAGE PREVIEW</span><p>{active.preview}</p></div><div className="detail-actions"><button className="secondary-btn" onClick={()=>notify('Open AI assistant to create a draft reply.')}><WandSparkles size={15}/> Draft a reply</button><button className="secondary-btn" onClick={()=>markRead(active.id)}><Check size={15}/> Mark read</button></div><div className="demo-note"><AlertTriangle size={14}/> Sample content only. No Gmail account is connected.</div></section>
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
 const sender='alerts@secure-account-check.co';
 const markReviewed=()=>{setReviewed(true);setShowThreat(false);notify('Demo alert marked as reviewed. No email was changed.');};
 const copySender=async()=>{try{await navigator.clipboard.writeText(sender);notify('Sender address copied.');}catch{notify(sender);}};
 return <>
  <div className="security-score"><div className="security-shield"><ShieldCheck size={29}/></div><div><span className="gold-label">INBOX PROTECTION</span><h2>{reviewed?'Security review completed.':'One message needs a closer look.'}</h2><p>{reviewed?'The sample alert has been marked as reviewed.':'Potential phishing indicators were found in the sample inbox.'}</p></div><div className={'score-pill '+(reviewed?'reviewed':'')}><span/>{reviewed?'Reviewed':'Demo scan'}</div></div>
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
