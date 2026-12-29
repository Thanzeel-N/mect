import {getCourses} from '../../lib/api';

export async function GET(){
  const headers={'Cache-Control':'no-store'};
  try {
    const courses=await getCourses();
    return Response.json(courses.map(({id,name,duration,availableSeats,eligibility})=>
      ({id,name,duration,availableSeats,eligibility})),{headers});
  } catch {
    return Response.json(null,{status:503,headers});
  }
}
