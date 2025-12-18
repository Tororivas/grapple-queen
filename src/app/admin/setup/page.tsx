'use client';

import { useAuth } from '@/components/AuthProvider';
import { useState, useEffect } from 'react';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import Link from 'next/link';

export default function AdminSetupPage() {
  const { user, loading } = useAuth();
  const [status, setStatus] = useState<'checking' | 'setup' | 'already-admin' | 'success' | 'error'>('checking');
  const [message, setMessage] = useState('');

  useEffect(() => {
    checkAdminStatus();
  }, [user, loading]);

  async function checkAdminStatus() {
    if (loading) return;
    
    if (!user) {
      setStatus('error');
      setMessage('Please sign in first');
      return;
    }

    try {
      const userDoc = await getDoc(doc(db, 'users', user.uid));
      
      if (userDoc.exists() && userDoc.data().role === 'admin') {
        setStatus('already-admin');
        setMessage('You are already an admin!');
      } else {
        setStatus('setup');
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      setStatus('setup');
    }
  }

  async function makeAdmin() {
    if (!user) return;

    try {
      await setDoc(doc(db, 'users', user.uid), {
        email: user.email,
        role: 'admin',
        createdAt: new Date(),
      });
      
      setStatus('success');
      setMessage('Successfully granted admin access!');
    } catch (error: any) {
      console.error('Error setting admin role:', error);
      setStatus('error');
      setMessage(error.message || 'Failed to grant admin access');
    }
  }

  if (loading || status === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Sign in required</h2>
          <p className="text-gray-600 mb-6">You need to sign in before setting up admin access</p>
          <Link
            href="/auth/signin"
            className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'already-admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md text-center">
          <div className="bg-green-50 border border-green-200 rounded-lg p-8 mb-6">
            <svg className="w-16 h-16 text-green-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">You're an admin!</h2>
            <p className="text-gray-700">{message}</p>
          </div>
          <Link
            href="/admin"
            className="inline-block bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700"
          >
            Go to Admin Dashboard
          </Link>
        </div>
      </div>
    );
  }

  if (status === 'success') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md text-center">
          <div className="bg-green-50 border border-green-200 rounded-lg p-8 mb-6">
            <svg className="w-16 h-16 text-green-600 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Success!</h2>
            <p className="text-gray-700 mb-4">{message}</p>
            <p className="text-sm text-gray-600">Please refresh the page for changes to take effect.</p>
          </div>
          <div className="flex gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200"
            >
              Refresh Page
            </button>
            <Link
              href="/admin"
              className="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700"
            >
              Go to Admin
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="max-w-md text-center">
          <div className="bg-red-50 border border-red-200 rounded-lg p-8 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Error</h2>
            <p className="text-gray-700">{message}</p>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="bg-gray-100 text-gray-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-primary-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Grant Admin Access</h2>
            <p className="text-gray-600">
              Click the button below to grant admin privileges to your account
            </p>
          </div>

          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <p className="text-sm text-gray-700 mb-2">
              <strong>Signed in as:</strong>
            </p>
            <p className="text-sm text-gray-900">{user.email}</p>
          </div>

          <button
            onClick={makeAdmin}
            className="w-full bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 mb-4"
          >
            Make Me an Admin
          </button>

          <p className="text-xs text-gray-500 text-center">
            This will create a user document in Firestore with admin role
          </p>
        </div>
      </div>
    </div>
  );
}
