import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface User {
  id: string;
  username: string;
  email: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  hydrate: boolean;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
}

const initialState: Omit<AuthState, 'setAuth' | 'logout'> = {
  user: null,
  token: null,
  isAuthenticated: false,
  hydrate: false,
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      ...initialState,
      setAuth: (user: User, token: string) => {
        set({
          user,
          token,
          isAuthenticated: true,
          hydrate: true,
        });
      },
      logout: () => {
        set(initialState);
      },
    }),
    {
      name: 'auth-storage',
    }
  )
);