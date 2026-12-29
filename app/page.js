import Link from 'next/link';
import Image from 'next/image';
import {ArrowRight,ArrowUpRight,Sun,Monitor,PenTool,BriefcaseBusiness,GraduationCap,BookOpen,MessagesSquare,MapPin} from 'lucide-react';
import {departments} from '../lib/departments';
import {getCourses} from '../lib/api';
import {CourseCard,CallToAction} from '../components/Shared';
import Gallery from '../components/Gallery';

const icons=[Sun,Monitor,PenTool,BriefcaseBusiness,GraduationCap];
const shortcuts=[
  [BookOpen,'Find a programme','Browse all courses','/courses'],
  [MessagesSquare,'Admissions','Talk to our team','/admissions'],
  [MapPin,'Visit MECT','Get directions','/contact']
];
const collaborators=[
  {name:'Lulu Buds',logo:'lulu-buds.png'},
  {name:'MECT HR Consultancy',logo:'mect-hr.png'},
  {name:'M.E.M.E.',mark:'M.E.M.E.'},
  {name:'Skill India',logo:'skill-india.png',className:'skill-india-logo'},
  {name:'NSDC',logo:'nsdc.png'},
  {name:'Rajiv Gandhi University',logo:'rajiv-gandhi.png'},
  {name:'Sikkim Skill University',logo:'sikkim-skill.png'},
  {name:'Asian International University',logo:'asian-university.avif'},
  {name:'Manipal',logo:'manipal.png'},
  {name:'Lovely Professional University',logo:'lpu-official.svg'},
  {name:'Periyar University',logo:'periyar.jpg'},
  {name:'Bharathidasan University',logo:'bharathidasan-official.png'},
  {name:'Ministry of External Affairs',logo:'ministry-external-affairs.png'},
  {name:'Public School Board of India',logo:'psbi.avif'},
  {name:'NITI Aayog',logo:'niti-aayog.png',className:'niti-logo'},
  {name:'Udyam Mishra',mark:'UM'},
  {name:'NIOS (National Institute of Open Schooling)',logo:'nios.png'}
];
const associatedPrograms=[
  {name:'BCA',mark:'BCA'},
  {name:'LLB Bar',logo:'bar-council.png'},
  {name:'Paramedical Council',logo:'paramedical-council.png'}
];
function PartnerLogoGrid({items,label}){return <ul className="collaborator-grid" aria-label={label}>{items.map(({name,logo,mark,className})=><li key={name}><div className="collaborator-logo-frame">{logo?<Image className={`collaborator-logo ${className||''}`} src={`/assets/partners/${logo}`} alt={name} width={240} height={100} unoptimized/>:<strong className="collaborator-wordmark" aria-label={name}>{mark}</strong>}</div></li>)}</ul>}
export default async function Home(){
 const courses=await getCourses();
 const featured=courses.filter(c=>c.featured).slice(0,3);
 return <>
  <section className="welcome">
   <div className="container landing">
    <div className="opening">
     <p className="eyebrow">MECT Edupark · Vengara</p>
     <h1>Learn today.<br/><em>Lead tomorrow.</em></h1>
     <p>Build practical skills in technology, design, business and education at MECT Edupark in Kerala.</p>
     <div className="start"><Link href="/courses" className="button">Explore programmes <ArrowRight size={20}/></Link><Link className="about-link" href="/about">About MECT <ArrowUpRight size={19}/></Link></div>
    </div>
    <Gallery/>
   </div>
   <div className="container pathways">{shortcuts.map(([Icon,title,desc,url])=>
    <Link key={url} href={url}><i><Icon size={26} strokeWidth={1.7}/></i><div>{title}<span>{desc}</span></div><ArrowUpRight/></Link>)}</div>
  </section>
  <section className="container home-about" aria-labelledby="home-about-title">
    <div>
      <p className="eyebrow">About MECT</p>
      <h2 id="home-about-title">Serving Vengara <span>since 1990.</span></h2>
      <p className="about-summary">Mahatma Educational and Charitable Trust brings education and community service together in Vengara, Kerala. At MECT Edupark, students learn by doing, from installing solar panels to building a design portfolio.</p>
      <Link className="text-link" href="/about">Read our story <ArrowRight size={18}/></Link>
    </div>
    <Image className="about-art" src="/assets/learning.svg" width={360} height={236} alt=""/>
  </section>
  <section className="collaborators section" aria-labelledby="collaborators-title">
    <div className="container">
      <div className="section-heading"><div><p className="eyebrow">Our network</p><h2 id="collaborators-title">Collaborating institutions</h2></div><p>Organizations and programmes connected with MECT.</p></div>
      <PartnerLogoGrid items={collaborators} label="Collaborating institutions"/>
      <div className="associated-programs"><p className="eyebrow">Additional programmes</p><PartnerLogoGrid items={associatedPrograms} label="Additional programmes and councils"/></div>
      <p className="logo-credit">Organization logo assets are from published brand sources. Some domain logos are provided by <a href="https://hunter.io/api/logo" target="_blank" rel="noreferrer">Hunter Logos</a>.</p>
    </div>
  </section>
  <section className="container section">
    <div className="section-heading"><div><p className="eyebrow">Academics</p><h2>Featured programmes</h2></div><Link className="text-link" href="/courses">View all programmes <ArrowRight size={19}/></Link></div>
    {!courses.length && <p>Contact admissions for upcoming programmes.</p>}
    <div className="course-grid">{(featured.length?featured:courses.slice(0,3)).map(c=><CourseCard key={c.id} course={c}/>)}</div>
  </section>
  <section className="schools section">
    <div className="container school-grid">
     <div><p className="eyebrow">Departments</p><h2>Find your field</h2><p>Start with a subject you enjoy. Compare course lengths, see what you’ll learn and check which programmes have seats available.</p>
      <div className="study-photo"><Image src="/images/campus.jpg" alt="An aisle of books in an academic library" fill sizes="(max-width:800px) 95vw, 42vw"/></div>
     </div>
     <div>{departments.map((d,i)=>{const Icon=icons[i];return <Link key={d.id} href={'/courses?department='+d.id} className="field-link">
      <Icon strokeWidth={1.65}/><div>{d.name}<span>{courses.filter(c=>c.department===d.id).map(c=>c.name).join(' · ')||'Contact admissions for upcoming courses'}</span></div><ArrowUpRight/></Link>})}</div>
    </div>
  </section>
  <section className="container section story">
   <div><p className="eyebrow">Our community</p><h2>Learning in Vengara</h2>
   <p>Students learn together through practical projects, from repairing devices to designing their first portfolio.</p>
   <Link className="text-link" href="/campus">Life at MECT <ArrowRight/></Link></div>
   <Link href="/preschool" className="early"><Image src="/images/preschool.jpg" fill alt="Preschool learning materials" sizes="(max-width:800px) 95vw, 45vw"/><span>Explore MECT Preschool <ArrowUpRight/></span></Link>
  </section>
  <CallToAction/>
 </>;
}
