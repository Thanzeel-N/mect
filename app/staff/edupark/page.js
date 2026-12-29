'use client';
import Image from 'next/image';
import {useEffect,useState} from 'react';
import {ArrowUpRight,ArrowLeft,BookOpen,Armchair,Megaphone,Plus,LogOut,ChevronRight,Search,Trash2,Save,MessageCircle,LayoutDashboard} from 'lucide-react';
import './staff.css';

const labels = {course:'Courses', announcement:'Announcements', faq:'FAQs'};
const icons = {course:BookOpen, announcement:Megaphone, faq:MessageCircle};
const staffUrl = () => 'http://' + window.location.hostname + ':8000/staff/edupark/';

async function request(form) {
  const response = await fetch(staffUrl()+'workspace/', {
    credentials:'include', cache:'no-store', ...(form && {method:'POST',body:form})
  });
  if (!response.headers.get('content-type')?.includes('application/json'))
    throw Error('Your session may have expired. Reload this page and sign in again.');
  return response.json();
}

export default function Staff() {
  const [data,setData] = useState(null);
  const [tab,setTab] = useState('overview');
  const [editor,setEditor] = useState(null);
  const [query,setQuery] = useState('');
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState('');
  const [success,setSuccess] = useState('');
  useEffect(()=>{
    let mounted=true;
    request().then(result=>{if(mounted)setData(result)}).catch(()=>{if(mounted)setError('Cannot reach the staff service. Check that Django is running and reload.')});
    return ()=>{mounted=false};
  },[]);
  function go(next,edit=null) {
    setTab(next);setEditor(edit);setQuery('');setError('');setSuccess('');
    window.scrollTo({top:0,behavior:'instant'});
  }
  async function submit(event) {
    event.preventDefault();
    const form=new FormData(event.currentTarget);
    const action=event.nativeEvent.submitter?.value || (editor ? editor.item.id?'change':'add':'login');
    if(action==='delete' && !window.confirm('Permanently delete '+(editor.item.name || editor.item.title)+'?'))return;
    form.set('action',action);
    form.set('csrfmiddlewaretoken',data.csrf);
    if(editor && action!=='logout'){
      form.set('kind',editor.kind);
      if(editor.item.id){
        form.set('id',editor.item.id);
        form.set('version',editor.item.version);
      }
    }
    setBusy(true);setError('');setSuccess('');
    try {
      const result=await request(form);
      if(result.errors)throw Error(Object.values(result.errors).flat().join(' '));
      if(result.error)throw Error(result.error);
      setData(result);
      go(editor && action!=='logout'?editor.kind:'overview');
      if(['change','add','delete'].includes(action))setSuccess(action==='delete'?'Deleted successfully.':'Changes saved.');
    } catch(e){setError(e.message);window.scrollTo({top:0,behavior:'instant'})}
    finally{setBusy(false)}
  }

  const logo=<Image src="/assets/mect-logo.png" alt="MECT Edupark" width={130} height={64} priority/>;
  const alert=error && <p className="staff-error" role="alert">{error}</p>;
  if(!data)return <div className="staff staff-center">{alert || 'Loading staff portal…'}</div>;
  if(!data.username)return <div className="staff staff-center">
    <div className="staff-login">
      <div className="staff-photo"><span> MECT Edupark</span><strong>Staff portal</strong></div>
      <form onSubmit={submit}>{logo}<h1>Staff sign in</h1>{alert}
        <label>Username<input name="username" autoComplete="username" required/></label>
        <label>Password<input type="password" name="password" autoComplete="current-password" required/></label>
        <button className="staff-primary" disabled={busy}>{busy?'Signing in…':'Sign in'} <ChevronRight size={18}/></button>
        <a href="/">← Back to website</a>
      </form>
    </div>
  </div>;

  const types=Object.keys(labels).filter(k=>data[k]?.rights.length);
  const published=data.course.items.filter(c=>c.is_published);
  const confirmed=published.filter(c=>c.total_seats!==null);
  const live=data.announcement.items.filter(a=>a.status==='Live');
  const canRead=k=>data[k].rights.some(r=>['view','change'].includes(r));
  function list(kind){
    const {items,rights}=data[kind];
    const courses=kind==='course';
    const rows=items.filter(row=>[row.name,row.department,row.message,row.title,row.keywords].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
    const Icon=icons[kind];
    return <section className="staff-panel" key={kind}>
      <div className="staff-row"><h2><Icon size={21}/>{labels[kind]}</h2>
        {rights.includes('add') && <button className="staff-primary" onClick={()=>go(tab,{kind,item:{}})}><Plus size={17}/>Add {kind==='faq'?'FAQ':kind}</button>}
      </div>
      {tab!=='overview' && canRead(kind) && <label className="staff-search"><Search size={18}/><input type="search" aria-label={'Search '+labels[kind]} placeholder={'Search '+labels[kind].toLowerCase()} value={query} onChange={e=>setQuery(e.target.value)}/></label>}
      {!rows.length && <p>{query?'No matches found.':canRead(kind)?'No '+labels[kind].toLowerCase()+' yet.':'You can add new content here.'}</p>}
      {rows.map(row=>{
        const status=courses?(row.is_published?'Published':'Draft'):row.status;
        return <button key={row.id} className={'staff-entry '+(courses?'':'staff-notice')} onClick={()=>go(tab,{kind,item:row})}>
          {courses && <Image src={row.photo?'/backend-media/'+row.photo.split('/media/')[1]:row.image_path||'/images/students.jpg'} alt="" width={64} height={52} unoptimized/>}
          <span className="staff-name">{row.name || row.title}<small>{courses?row.department+' · '+(row.total_seats===null?'Seats unset':(row.total_seats-row.filled_seats)+' of '+row.total_seats+' seats open'):row.message}</small></span>
          <span className={'staff-badge '+(['Published','Live'].includes(status)?'active':'')}>{status}</span>
          <ChevronRight size={17}/>
        </button>
      })}
    </section>
  }

  return <div className="staff">
    <div className="staff-top"><div className="staff-wrap staff-row">
      <a href="/staff/edupark" aria-label="Dashboard">{logo}</a>
      <a href="/" target="_blank" rel="noopener">View website <ArrowUpRight size={16}/></a>
      <span>{data.username}</span><form onSubmit={submit}><button value="logout" disabled={busy}><LogOut size={17}/>Sign out</button></form>
    </div></div>
    <div className="staff-wrap">
      <nav aria-label="Staff navigation">{['overview',...types].map(k=>{
        const Icon=icons[k] || LayoutDashboard;
        return <button key={k} aria-current={tab===k?'page':undefined} onClick={()=>go(k)}><Icon size={17}/>{labels[k]||'Overview'}</button>
      })}</nav>
      {alert}{success && <p className="staff-success" role="status">{success}</p>}
      {editor?<Editor {...editor} data={data} back={()=>go(tab)} submit={submit} busy={busy}/>:<>
        <p className="eyebrow">Staff portal</p><h1>{labels[tab]||'Website overview'}</h1>
        {tab==='overview' && <div className="staff-stats">
          {canRead('course') && <><article><BookOpen/><span>Published courses</span><b>{published.length}</b></article>
          <article><Armchair/><span>Available seats</span><b>{confirmed.length?confirmed.reduce((n,c)=>n+c.total_seats-c.filled_seats,0):'—'}</b></article></>}
          {canRead('announcement') && <article><Megaphone/><span>Live announcements</span><b>{live.length}</b></article>}
        </div>}
        <div className={tab==='overview' && types.length>=2?'staff-columns':''}>
          {tab==='overview'?types.map(list):list(tab)}
        </div>
        {!types.length && <p>Ask an administrator for content access.</p>}
      </>}
      <a className="staff-settings" href={staffUrl()} target="_blank" rel="noopener">Account & staff settings <ArrowUpRight size={16}/></a>
    </div>
  </div>;
}

function Editor({kind,item,data,back,submit,busy}) {
  const rights=data[kind].rights;
  const editable=rights.includes(item.id?'change':'add');
  const fields=kind==='faq'?[
    ['title','Question','text',true],['keywords','Search phrases · separate with commas'],
    ['message','Answer','area',true],['link_url','Optional link · /contact or https://…'],
    ['is_active','Show in chatbot','check',false,true]
  ]:kind==='course'?[
    ['name','Course name','text',true],['slug','Page slug','text',true],
    ['department','Department',data.departments],['duration','Duration in months','number',true,1],
    ['description','Description','area',true],['eligibility','Eligibility','area',true],
    ['syllabus','Syllabus · one module per line','area',true],['career','Career opportunities','area'],
    'Course photo',['image','Upload photo · up to 5 MB','file'],['image_path','Fallback image path'],
    ...(item.photo?[['image-clear','Remove uploaded photo','check']]:[]),
    'Seat availability',['total_seats','Total seats · blank if unknown','number'],['filled_seats','Filled seats','number',true,0],
    'Website visibility',['is_published','Published','check',false,true],['featured','Feature on homepage','check'],
    ['sort_order','Display order','number',true,0]
  ]:[
    ['title','Staff title','text',true],['tone','Text color',['info','highlight']],
    ['message','Announcement message','area',true],['link_label','Link text (optional)'],['link_url','Link address (optional)'],
    'Schedule · Indian Standard Time',['starts_at','Start (optional)','datetime-local'],['ends_at','End (optional)','datetime-local'],
    ['priority','Priority · highest first','number',true,0],['is_active','Active','check']
  ];
  return <>
    <button onClick={back}><ArrowLeft size={17}/>Back</button>
    <h1>{item.id?editable?'Edit':'View':'Add'} {kind==='faq'?'FAQ':kind}</h1>
    <form className="staff-panel staff-edit" onSubmit={submit}>
      <fieldset disabled={busy || !editable}>
        {fields.map(field=>{
          if(typeof field==='string')return <h2 key={field}>{field}</h2>;
          const [name,label,type='text',required,initial]=field;
          const value=item[name]??initial;
          if(type==='check')return <label key={name} className="staff-check"><input type="checkbox" name={name} defaultChecked={!!value}/>{label}</label>;
          const props={name,required,defaultValue:value??''};
          return <label key={name} className={type==='area'?'wide':''}>{label}
            {type==='area'?<textarea rows={3} maxLength={name==='message'?(kind==='faq'?1200:300):undefined} {...props}/>:
              Array.isArray(type)?<select {...props}>{type.map(key=><option value={key} key={key}>{{info:'Teal',highlight:'Gold'}[key]||key}</option>)}</select>:
              type==='file'?<input type="file" name={name} accept=".jpg,.jpeg,.png,.webp"/>:
              <input type={type} min={type==='number'?name==='duration'?1:0:undefined} step={type==='datetime-local'?'any':undefined} {...props}/>}
          </label>
        })}
      </fieldset>
      <div className="staff-actions">
        {editable && <button className="staff-primary" disabled={busy} value={item.id?'change':'add'}><Save size={17}/>Save {kind==='faq'?'FAQ':kind}</button>}
        <button type="button" onClick={back}>Cancel</button>
        {item.id && rights.includes('delete') && <button className="staff-delete" disabled={busy} formNoValidate value="delete"><Trash2 size={17}/>Delete</button>}
      </div>
    </form>
  </>
}
