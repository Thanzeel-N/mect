import 'server-only';
import {cache} from 'react';
import {connection} from 'next/server';
import {courses as localCourses} from './courses';

const baseUrl = process.env.DJANGO_API_URL?.trim().replace(/\/$/, '') || null;
async function read(path, allowNotFound = false) {
  if (!baseUrl) return null;
  await connection();
  const response = await fetch(`${baseUrl}/api/${path}`, {cache:'no-store', signal:AbortSignal.timeout(5000)});
  if (allowNotFound && response.status === 404) return null;
  if (!response.ok) throw new Error('The programme service is temporarily unavailable.');
  return response.json();
}
export const getCourses = cache(async () => {
  if (!baseUrl) return localCourses;
  try {
    const result = await read('courses/');
    return Array.isArray(result?.courses) && result.courses.length ? result.courses : localCourses;
  }
  catch { return localCourses; }
});
export const getFAQs = cache(async () => {
  if (!baseUrl) return [];
  try { return (await read('faqs/'))?.faqs || []; }
  catch { return []; }
});
export const getCourse = cache(async slug => {
  const bundledCourse = localCourses.find(course => course.id === slug) || null;
  if (!baseUrl) return bundledCourse;
  try { return await read(`courses/${encodeURIComponent(slug)}/`, true) || bundledCourse; }
  catch {
    return bundledCourse;
  }
});
export const getAnnouncements = cache(async () => {
  if (!baseUrl) return [];
  try { return (await read('announcement/'))?.announcements || []; }
  catch { return []; }
});
