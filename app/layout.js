import '@fontsource-variable/outfit/index.css';
import '@fontsource-variable/roboto-slab/index.css';
import Motion from '../components/Motion';
import PublicOnly from '../components/PublicOnly';
import './globals.css';
import './paper.css';
import Header from '../components/Header';
import FAQChat from '../components/FAQChat';
import {getAnnouncements,getFAQs} from '../lib/api';
import LiveContent from '../components/LiveContent';
import Link from 'next/link';

export const metadata = {
  title: { default: 'MECT Edupark | Learn with purpose', template: '%s | MECT Edupark' },
  description: 'Explore practical learning, creative possibilities and a community of discovery at MECT Edupark, Vengara.'
};
export default async function RootLayout({ children }) {
  const [announcements,faqs] = await Promise.all([
    getAnnouncements(),getFAQs().catch(()=>null)
  ]);
  return <html lang="en"><body><PublicOnly><a className="skip-link" href="#main">Skip to content</a><Header announcements={announcements}/><LiveContent/><Motion/><FAQChat faqs={faqs} announcements={announcements}/></PublicOnly><main id="main">{children}</main><PublicOnly><footer><div className="container footer-grid"><div><Link className="footer-brand" href="/">MECT<span>EDUPARK</span></Link><p>Where you learn and serve.</p><p>Mahatma Educational and Charitable Trust<br/>Vengara, Kerala</p></div><div><h3>Explore</h3><Link href="/courses">Our programmes</Link><Link href="/about">About MECT</Link><Link href="/campus">Life at MECT</Link><Link href="/preschool">Preschool</Link></div><div><h3>Your next step</h3><Link href="/admissions">Admissions</Link><Link href="/contact">Visit & contact</Link><a href="tel:+919745032022">+91 97450 32022</a><a href="mailto:info@mectedupark.com">info@mectedupark.com</a></div><div className="footer-note"><span className="eyebrow">A PLACE TO BEGIN</span><h2>Where you learn<br/>and serve.</h2><Link className="text-link" href="/courses">Find your programme <span>↗</span></Link></div></div><div className="container footer-bottom"><span>© {new Date().getFullYear()} MECT Edupark</span><span>Website preview · Programme details and imagery are illustrative.</span></div></footer></PublicOnly></body></html>;
}
