'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard for all users
    router.push('/main/dashboard');
  }, [router]);

  return null; // This page redirects, so we don't need to render anything
}