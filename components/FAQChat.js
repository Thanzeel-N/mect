'use client';
import {useEffect,useRef,useState} from 'react';
import Image from 'next/image';
import {Send,X,ArrowUpRight,GraduationCap,Armchair,Megaphone,ChevronRight} from 'lucide-react';
import './faq-chat.css';

const normalize=text=>text.toLowerCase().replace(/[^\p{L}\p{M}\d]+/gu,' ').trim();
const contact={href:'/contact',label:'Contact admissions'};
const duration=c=>c.duration+(c.duration===1?' month':' months');
const seatText=c=>c.availableSeats==null?'Seat count unconfirmed':c.availableSeats===0?'Full':c.availableSeats+(c.availableSeats===1?' seat open':' seats open');
const faqAnswer=f=>({text:f.message,href:f.link_url,label:'More details'});

function answer(input,faqs,courses,announcements){
  const q=normalize(input);
  const has=term=>term && (' '+q+' ').includes(' '+term+' ');
  if(q==='courses' || q==='available seats')return catalogueReply(courses);
  const matches=(faqs||[]).map(f=>{
    const terms=f.keywords.split(',').map(normalize).filter(has);
    const words=normalize(f.title).split(' ').filter(w=>w.length>3 && !['what','your','mect','have','course','courses','does','that','about','with'].includes(w) && has(w));
    return {f,score:normalize(f.title)===q?10000:Math.max(0,...terms.map(t=>t.length+10),words.length*2)};
  }).sort((a,b)=>b.score-a.score);
  const best=matches[0];
  if(best?.score>=10000)return faqAnswer(best.f);
  if(['hi','hello','hey','നമസ്കാരം'].includes(q))return {text:'Hello! Choose a question below or type a course name.'};
  if(/\b(news|updates?|announcements?|notices?)\b|അറിയിപ്പ്/u.test(q))
    return {text:announcements.length?announcements.map(a=>a.message).join('\n\n'):'There are no current announcements.'};
  const course=(courses||[]).find(c=>has(normalize(c.name))) ||
    (courses||[]).find(c=>normalize(c.name).split(' ').some(w=>w.length>2 && !['and','course','for','the'].includes(w) && has(w)));
  const catalogue=/\b(courses?|programmes?|programs?|duration|months?|classes|syllabus)\b|കോഴ്സ്/u.test(q);
  const seats=/\b(seats?|vacancies|vacancy|capacity)\b|സീറ്റ്/u.test(q) ||
    (!catalogue && /\b(availability|available)\b/.test(q));
  if(best?.score && !(course && /eligib|qualification|requirements/.test(q)))return faqAnswer(best.f);
  if(course)return {text:course.name+' · '+duration(course)+'\n'+seatText(course)+'\n'+course.eligibility,
    href:'/courses/'+course.id,label:'View course'};
  if(seats || catalogue)return catalogueReply(courses);
  return {text:'I don’t have a matching answer yet. Try a topic below or ask the admissions team.',...contact};
}

function catalogueReply(courses){
  if(!courses)return {text:'The catalogue is temporarily unavailable. Please contact admissions.',...contact};
  if(!courses.length)return {text:'No courses are listed right now.',...contact};
  return {text:'Choose a course to see its details.',items:courses,...contact};
}

export default function FAQChat({faqs,announcements}){
  const [open,setOpen]=useState(false);
  const [history,setHistory]=useState([]);
  const [draft,setDraft]=useState('');
  const [busy,setBusy]=useState(false);
  const [more,setMore]=useState(false);
  const launch=useRef(null), input=useRef(null), log=useRef(null);
  useEffect(()=>{if(open)input.current.focus({preventScroll:true})},[open]);
  useEffect(()=>{
    if(!open || !log.current)return;
    const panel=log.current;
    panel.scrollTop=more?panel.scrollHeight:panel.querySelector('.faq-turn:last-child')?.offsetTop||0;
  },[history,open,more,busy]);
  function close(){
    setOpen(false);
    requestAnimationFrame(()=>launch.current?.focus({preventScroll:true}));
  }
  async function ask(question,result){
    if(!question.trim() || busy)return;
    setMore(false);
    setDraft('');
    setBusy(true);
    let reply=result;
    if(!reply){
      let courses=null;
      try{
        const response=await fetch('/chat-courses',{cache:'no-store',signal:AbortSignal.timeout(6500)});
        if(response.ok)courses=await response.json();
      }catch{}
      reply=answer(question,faqs,courses,announcements);
    }
    setHistory(prev=>[...prev.slice(-19),{question,reply}]);
    setBusy(false);
  }
  const topics=[['Courses',GraduationCap],['Available seats',Armchair],['Announcements',Megaphone]];
  return <div className="faq-chat" onKeyDown={e=>{if(e.key==='Escape')close()}}>
    <button ref={launch} className="faq-launch" aria-label="Open FAQ chat" aria-expanded={open} hidden={open} onClick={()=>setOpen(true)}>
      <span>Ask MECT</span><Image src="/assets/mect-robot.png" width={92} height={100} loading="eager" alt=""/>
    </button>
    {open && <section className="faq-window" role="dialog" aria-label="MECT FAQ chat">
      <div className="faq-head"><Image src="/assets/mect-robot.png" width={48} height={52} alt=""/><div><strong>Ask MECT</strong><small>Edupark FAQ assistant</small></div>
        <button aria-label="Close FAQ chat" onClick={close}><X/></button>
      </div>
      <div className="faq-log" role="log" ref={log}>
        <p>Hi! I can help you find a course, check seats or get in touch with admissions.</p>
        {history.map(({question,reply},i)=><div className="faq-turn" key={i}>
          <p className="faq-question">{question}</p>
          <div className="faq-answer">{reply.text}
            {reply.items?.map(c=><a className="faq-course" key={c.id} href={'/courses/'+c.id}>
              <span>{c.name}<small>{duration(c)} · {seatText(c)}</small></span><ChevronRight size={17}/>
            </a>)}
            {reply.href && <a href={reply.href}>{reply.label}<ArrowUpRight size={15}/></a>}
          </div>
        </div>)}
        {busy && <p>Checking the catalogue…</p>}
        {(!history.length || more) && !busy && <div className="faq-list">
          {!history.length && topics.map(([name,Icon])=><button key={name} onClick={()=>ask(name)}><Icon size={19}/>{name}<ChevronRight size={17}/></button>)}
          {faqs?.map(f=><button key={f.id} onClick={()=>ask(f.title,faqAnswer(f))}>{f.title}<ChevronRight size={17}/></button>)}
        </div>}
      </div>
      {!!history.length && <div className="faq-topics">
        <button disabled={busy} onClick={()=>ask('Courses')}>Courses</button>
        <button disabled={busy} onClick={()=>ask('Available seats')}>Seats</button>
        <button disabled={busy} onClick={()=>ask('Announcements')}>News</button>
        <button aria-expanded={more} onClick={()=>setMore(!more)}>FAQs</button>
      </div>}
      <form onSubmit={e=>{e.preventDefault();ask(draft)}}>
        <input ref={input} aria-label="Ask a question" value={draft} maxLength={300} onChange={e=>setDraft(e.target.value)} placeholder="Ask about a course…" autoComplete="off"/>
        <button aria-label="Send question" disabled={busy||!draft.trim()}><Send size={19}/></button>
      </form>
    </section>}
  </div>
}
