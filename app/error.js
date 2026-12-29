'use client';
export default function ErrorPage({reset}) {
  return <section className="section container empty-state"><p className="eyebrow">PLEASE TRY AGAIN</p>
    <h1>We couldn’t load the latest information.</h1><p>Our programme service is temporarily unavailable. Please try again shortly or contact admissions.</p>
    <button className="button" onClick={reset}>Try again</button><p><a className="text-link" href="tel:+919745032022">Call admissions ↗</a></p>
  </section>;
}
