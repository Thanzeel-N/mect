'use client';
import {usePathname} from 'next/navigation';

export default function PublicOnly({children}) {
  return usePathname() === '/staff/edupark' ? null : children;
}
