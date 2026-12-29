'use client';
import Image from 'next/image';
import {useEffect, useState} from 'react';

const slides = [
  ['students', 'Students working together in a library', 'Collaborative learning'],
  ['computer-applications', 'Learning with a laptop', 'Digital skills'],
  ['solar-installation', 'Solar panels in a field', 'Renewable energy'],
];
export default function Gallery() {
  const [active, select] = useState(0);
  useEffect(() => {
    const timer = setTimeout(() => select((active + 1) % slides.length), 4000);
    return () => clearTimeout(timer);
  }, [active]);

  return <div className="gallery" role="region" aria-label="Learning at MECT" aria-roledescription="carousel">
    <div className="shots">{slides.map(([photo,alt],i)=>
      <Image key={photo} src={'/images/'+photo+'.jpg'} alt={alt} aria-hidden={active!==i}
        className={active===i?'show':''} fill priority={i===0} sizes="(max-width: 800px) 96vw, 50vw"/>)}
      <div className="gallery-tools">
        <span aria-live="polite"><b>0{active+1}</b> / 03 <span className="sr">{slides[active][2]}</span></span>
      </div>
    </div>
    <svg className="flight" viewBox="0 0 200 116" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
     <path d="M4 102C37 109 82 78 61 65S45 110 99 68L133 44" strokeDasharray="5 7"/>
     <path d="M123 38L192 7 169 73 152 47Z" fill="#fff"/><path d="M152 47L192 7 145 41 142 61 155 51" fill="#aee6e9"/>
    </svg>
  </div>
}
