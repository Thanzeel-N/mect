import Link from 'next/link';
import Image from 'next/image';
export function SeatAvailability({course}) {
  const available=course.availableSeats;
  return <p className={`seat-availability ${available === 0 ? 'seats-full' : ''}`}>
    {available == null ? 'Seat availability: contact admissions' : available === 0 ? 'Currently full · Ask about the next intake' : `${available} ${available === 1 ? 'seat' : 'seats'} available`}
  </p>;
}
export function PageIntro({eyebrow,title,children}){return <section className="page-intro"><div className="container"><div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>{eyebrow}</span></div><p className="eyebrow">{eyebrow}</p><h1>{title}</h1>{children&&<p className="intro-description">{children}</p>}</div></section>}
export function CourseCard({course}){return <article className="course-card"><Link className="course-photo" href={`/courses/${course.id}`} tabIndex={-1} aria-hidden="true"><Image src={course.image} unoptimized={course.image.startsWith('/backend-media/')} alt="" fill sizes="(max-width: 650px) 100vw, (max-width: 1000px) 50vw, 33vw"/><span>{course.department}</span></Link><div className="course-body"><p className="course-meta">{course.duration} MONTHS <span>·</span> IN-PERSON</p><h3><Link href={`/courses/${course.id}`}>{course.name}</Link></h3><p>{course.description}</p><SeatAvailability course={course}/><Link className="text-link" href={`/courses/${course.id}`}>Explore programme <span>↗</span></Link></div></article>}
export function CallToAction(){return <section className="cta-section"><div className="container"><div><p className="eyebrow">YOUR NEXT CHAPTER</p><h2>Big ambitions start<br/>with a small first step.</h2></div><div><p>Let’s find a learning path that feels right for you.</p><Link className="button button-light" href="/admissions">Talk to admissions <span>↗</span></Link></div></div></section>}
