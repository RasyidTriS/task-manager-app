// src/app/(auth)/login/page.tsx
import LoginForm from '@/app/components/organisms/LoginForm';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Login',
};

export default function LoginPage() {
  return <LoginForm />;
}