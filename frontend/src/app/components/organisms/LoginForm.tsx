'use client';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import { useAuthStore } from '@/stores/auth.store';
import Link from 'next/link';
import { useState } from 'react';
import api from '@/app/config/api.config';
import axios from 'axios'; // Import axios untuk pengecekan tipe error

const schema = yup.object({
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup.string().required('Password is required'),
});

type FormData = {
  email: string;
  password: string;
};

export default function LoginForm() {
  const setAuth = useAuthStore((state) => state.setAuth);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    setError(null);
    try {
      const response = await api.post('/auth/login', data);
      if (response.data.success) {
        setAuth(response.data.data.user, response.data.data.token);
        window.location.href = '/main/dashboard';
      }
    } catch (err: unknown) { // Ganti 'any' dengan 'unknown'
      let message = 'Login failed. Please try again.';
      
      // Lakukan pengecekan tipe error
      if (axios.isAxiosError(err) && err.response) {
        message = err.response.data?.message || message;
      } else if (err instanceof Error) {
        message = err.message;
      }

      setError(message);
      console.error('Login error:', err);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-md dark:bg-gray-800">
        <div>
          <h2 className="text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            Login
          </h2>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-center text-sm text-red-600">
              {error}
            </div>
          )}
          <Input
            label="Email"
            {...register('email')}
            id="email"
            type="email"
            autoComplete="email"
            required
            placeholder="Masukkan email"
            error={errors.email?.message}
          />
          <Input
            label="Password"
            {...register('password')}
            id="password"
            type="password"
            autoComplete="current-password"
            required
            placeholder="Masukkan password"
            error={errors.password?.message}
          />
          <div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in...' : 'Sign in'}
            </Button>
          </div>
        </form>
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          <p>
            Belum punya akun?{' '}
            <Link href="/auth/register" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              Register di sini
            </Link>
          </p>
          <p className="mt-2">
            Atau{' '}
            <Link href="/main/dashboard" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              lihat sebagai tamu
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}