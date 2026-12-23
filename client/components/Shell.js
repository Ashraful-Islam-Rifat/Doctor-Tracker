'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const LINKS = [['/', 'Dashboard'], ['/doctors', 'Doctors'], ['/patients', 'Patients']];

export default function Shell({ children }) {
  const path = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (path !== '/login' && !localStorage.getItem('token')) router.replace('/login');
    else setReady(true);
  }, [path, router]);

  if (path === '/login') return children;
  if (!ready) return <p className="note">Loading…</p>;
  const signOut = () => { localStorage.removeItem('token'); location.href = '/login'; };
  return (
    <>
      <header>
        <strong>Doctor Tracker</strong>
        <nav>
          {LINKS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={(href === '/' ? path === '/' : path.startsWith(href)) ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <button className="quiet" onClick={signOut}>Sign out</button>
      </header>
      <main>{children}</main>
    </>
  );
}
