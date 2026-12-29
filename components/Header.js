'use client';
import Link from 'next/link';
import Announcement from './Announcement';
import Image from 'next/image';
import {usePathname} from 'next/navigation';
import {useRef,useState} from 'react';
import {ArrowUpRight,Menu,X} from 'lucide-react';

const links=[['/','Home'],['/about','About MECT'],['/courses','Academics'],['/admissions','Admissions'],['/campus','Life at MECT'],['/contact','Contact']];
export default function Header({announcements}){
 const [open,setOpen]=useState(false);
 const toggle=useRef(null);
 const path=usePathname();
 return <>
   {announcements?.length > 0 && <div className="utility"><div className="container">
    <Announcement announcements={announcements}/>
   </div></div>}
   <header className="site-header" onKeyDown={e=>{if(e.key==='Escape'){setOpen(false);toggle.current.focus()}}}>
    <div className="container nav-wrap">
     <Link href="/" aria-label="MECT Edupark home" onClick={()=>setOpen(false)}><Image className="logo" src="/assets/mect-logo.png" alt="MECT Edupark" width={150} height={74} priority/></Link>
     <button ref={toggle} className="menu-toggle" aria-expanded={open} aria-controls="main-nav" onClick={()=>setOpen(!open)}>{open?<><X/> Close</>:<><Menu/> Menu</>}</button>
     <nav id="main-nav" aria-label="Main navigation" className={open?'nav-open':''} onClick={()=>setOpen(false)}>
      {links.map(([href,label])=><Link key={href} href={href} aria-current={(path===href || path.startsWith(href+'/'))?'page':undefined}>{label}</Link>)}
      <Link className="button nav-cta" href="/admissions#enquire">Enquire now <ArrowUpRight size={20}/></Link>
     </nav>
    </div>
   </header>
 </>;
}
