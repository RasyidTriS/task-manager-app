'use client';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Button from '../atoms/Button';
import Input from '../atoms/Input';
import { useAuthStore } from '@/stores/auth.store';
import { apiPublic } from '@/app/config/api.config'; // <-- Ganti import ke apiPublic
import Link from 'next/link';
import { useState } from 'react';
import axios from 'axios';

const schema = yup.object({
  username: yup.string().required('Username is required'),
  email: yup.string().email('Invalid email address').required('Email is required'),
  password: yup
    .string()
    .min(8, 'Password must be at least 8 characters')
    .required('Password is required'),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref('password')], 'Passwords must match')
    .required('Please confirm your password'),
});

type FormData = {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export default function RegisterForm() {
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
      // Gunakan apiPublic.post, bukan api.post
      const response = await apiPublic.post('/auth/register', {
        username: data.username,
        email: data.email,
        password: data.password,
      });

      if (response.data.success) {
        setAuth(response.data.data.user, response.data.data.token);
        window.location.href = '/main/dashboard';
      }
    } catch (err: unknown) {
      let message = 'Registration failed. Please try again.';
      if (axios.isAxiosError(err) && err.response) {
        message = err.response.data?.message || message;
      }
      setError(message);
      console.error('Registration error:', err);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="w-full max-w-md space-y-8 rounded-lg bg-white p-8 shadow-md dark:bg-gray-800">
        <div>
          <h2 className="text-center text-3xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            Register
          </h2>
        </div>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {error && (
            <div className="rounded-md border border-red-200 bg-red-50 p-3 text-center text-sm text-red-600">
              {error}
            </div>
          )}
          <Input
            label="Username"
            {...register('username')}
            id="username"
            type="text"
            autoComplete="username"
            required
            placeholder="Enter your username"
            error={errors.username?.message}
          />
          <Input
            label="Email"
            {...register('email')}
            id="email"
            type="email"
            autoComplete="email"
            required
            placeholder="Enter your email"
            error={errors.email?.message}
          />
          <Input
            label="Password"
            {...register('password')}
            id="password"
            type="password"
            autoComplete="new-password"
            required
            placeholder="Enter your password"
            error={errors.password?.message}
          />
          <Input
            label="Confirm Password"
            {...register('confirmPassword')}
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            required
            placeholder="Confirm your password"
            error={errors.confirmPassword?.message}
          />
          <div>
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account...' : 'Create account'}
            </Button>
          </div>
        </form>
        <div className="text-center text-sm text-gray-600 dark:text-gray-400">
          <p>
            Sudah punya akun?{' '}
            <Link href="/auth/login" className="font-medium text-blue-600 hover:underline dark:text-blue-400">
              Login di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}