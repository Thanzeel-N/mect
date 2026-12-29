'use client';
import {usePathname} from 'next/navigation';
import {useEffect} from 'react';

export default function Motion(){
  const path = usePathname();
  useEffect(()=>{
    if(!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const observer = new IntersectionObserver(entries=>{
      for(const entry of entries) if(entry.isIntersecting){
        entry.target.animate([{opacity:0,transform:'translateY(24px)'},{opacity:1,transform:'none'}],
          {duration:620,easing:'cubic-bezier(.22,1,.36,1)'});
        observer.unobserve(entry.target);
      }
    },{rootMargin:'0px 0px -4%'});
    document.querySelectorAll('main > section:not(.welcome),.course-card,.field-link').forEach(el=>{
      if(el.getBoundingClientRect().top>innerHeight*.85) observer.observe(el);
    });
    return ()=>observer.disconnect();
  },[path]);
  return null;
}