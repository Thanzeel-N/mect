import {PageIntro} from '../../components/Shared';
import Catalogue from '../../components/Catalogue';
import {departments} from '../../lib/departments';
import {getCourses} from '../../lib/api';
export const metadata={title:'Programmes'};
export default async function Courses({searchParams}){const {department}=await searchParams;const courses=await getCourses();const selected=departments.some(d=>d.id===department)?department:'All';return <><PageIntro eyebrow="Academics" title="Find what moves you.">Explore practical learning across technology, design, business and education. Your next chapter starts with curiosity.</PageIntro><Catalogue courses={courses} key={selected} initialDepartment={selected}/></>}
