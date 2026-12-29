import Link from 'next/link';
import Image from 'next/image';
import {notFound} from 'next/navigation';
import {getCourse} from '../../../lib/api';
import {courses} from '../../../lib/courses';
import {PageIntro,SeatAvailability} from '../../../components/Shared';

export function generateStaticParams(){return courses.map(({id})=>({slug:id}));}

export async function generateMetadata({params}){
  const {slug}=await params;
  return {title:(await getCourse(slug))?.name||'Programme not found'};
}

export default async function Course({params}){
  const {slug}=await params;
  const course=await getCourse(slug);
  if(!course)notFound();

  return <>
    <PageIntro eyebrow={course.department} title={course.name}>{course.description}</PageIntro>
    <section className="section container detail-grid">
      <div>
        <div className="detail-image"><Image src={course.image} unoptimized={course.image.startsWith('/backend-media/')} alt={`${course.department} learning illustration`} fill sizes="(max-width: 760px) 100vw, 65vw" priority/></div>
        <h2>What you’ll explore</h2>
        <ol className="module-list">{course.modules.map((module,index)=><li key={module}><span>{String(index+1).padStart(2,'0')}</span>{module}</li>)}</ol>
        <h2>Where it can take you</h2>
        <p>{course.career}</p>
        <Link className="text-link" href="/courses">← Back to all programmes</Link>
      </div>
      <aside className="course-sidebar">
        <p className="eyebrow">YOUR PROGRAMME AT A GLANCE</p>
        <h2>Make your next move.</h2>
        <SeatAvailability course={course}/>
        <dl>
          <div><dt>Total seats</dt><dd>{course.totalSeats ?? 'To be confirmed'}</dd></div>
          <div><dt>Filled seats</dt><dd>{course.totalSeats == null ? 'To be confirmed' : course.filledSeats}</dd></div>
          <div><dt>Duration</dt><dd>{course.duration} months</dd></div>
          <div><dt>Learning format</dt><dd>In-person</dd></div>
          <div><dt>Field</dt><dd>{course.department}</dd></div>
          <div><dt>Who can join?</dt><dd>{course.eligibility}</dd></div>
        </dl>
        <Link className="button" href={`/admissions?programme=${course.id}`}>Enquire about this course ↗</Link>
        <p className="fine-print">Sample course information. Contact admissions for confirmed fees, schedules, certification and eligibility.</p>
      </aside>
    </section>
  </>;
}
