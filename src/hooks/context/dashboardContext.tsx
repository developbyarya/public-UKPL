'use client';

import { createContext, useContext, ReactNode, useEffect } from 'react';
import { Participant } from "@prisma/client";
import useSWR, { mutate } from 'swr';
import { baseUrl } from "@/lib/base_url";

// use type from prisma
type User = Participant;

interface UserContextType {
  user: User | null;
  isLoading: boolean;
  error: any;
  mutate: () => Promise<any>;
}

const UserContext = createContext<UserContextType | null>(null);

// Fetcher function for SWR
const fetcher = async (url: string) => {
  const response = await fetch(`${baseUrl}${url}`, {
    credentials: 'include', // Include cookies
  });

  if (!response.ok) {
    if (response.status === 401) {
      // If unauthorized, redirect to logout
      console.error("Unauthorized - redirecting to logout");
      window.location.href = '/auth/logout';
      throw new Error('Unauthorized');
    }
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  return data.data.user;
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within a DashboardProvider');
  }
  return context;
};

export function DashboardProvider({
  children,
  initialUser,
}: {
  children: ReactNode;
  initialUser: User;
}) {
  const { data: user, error, isLoading, mutate } = useSWR<User>(
    '/api/auth/me',
    fetcher,
    {
      fallbackData: initialUser, // Use server-fetched data as initial value
      revalidateOnFocus: false,
      revalidateOnReconnect: false, // Prevent revalidation on reconnect
      errorRetryCount: 0, // Don't retry on error
      dedupingInterval: 60000, // Dedupe requests for 1 minute
      onError: (error) => {
        console.error('SWR Error:', error);
        // If there's an error, don't keep retrying
        if (error.message === 'Unauthorized') {
          console.error("Unauthorized error in SWR");
        }
      },
      onSuccess: (data) => {
        console.log('SWR Success - User data:', data);
      },
      onLoadingSlow: () => {
        console.log('SWR Loading slow...');
      }
    }
  );

  // Monitor viewport changes
  useEffect(() => {
    const handleResize = () => {
    };

    window.addEventListener('resize', handleResize);

    // Log initial viewport

    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);


  const value: UserContextType = {
    user: user || null,
    isLoading,
    error,
    mutate,
  };

  return (
    <UserContext.Provider value={value}>
      {children}
    </UserContext.Provider>
  );
}
