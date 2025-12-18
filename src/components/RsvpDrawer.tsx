'use client';

import * as Dialog from '@radix-ui/react-dialog';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from './AuthProvider';
import type { EventData } from '@/types';

const rsvpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  agreedToWaiver: z.boolean().refine((val) => val === true, {
    message: 'You must agree to the waiver to RSVP',
  }),
});

type RsvpFormData = z.infer<typeof rsvpSchema>;

interface RsvpDrawerProps {
  event: EventData;
  onSuccess?: () => void;
}

export function RsvpDrawer({ event, onSuccess }: RsvpDrawerProps) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const { user } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<RsvpFormData>({
    resolver: zodResolver(rsvpSchema),
    defaultValues: {
      email: user?.email || '',
      agreedToWaiver: false,
    },
  });

  const onSubmit = async (data: RsvpFormData) => {
    setSubmitting(true);
    setError(null);

    try {
      // Call Cloud Function to create RSVP
      const response = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          eventId: event.id,
          email: data.email,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to submit RSVP');
      }

      setSuccess(true);
      reset();
      setTimeout(() => {
        setOpen(false);
        setSuccess(false);
        onSuccess?.();
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <button
          className="w-full bg-primary-600 text-white px-6 py-4 rounded-md font-semibold text-lg hover:bg-primary-700 transition-colors focus:outline-none focus:ring-2 focus:ring-primary-600 focus:ring-offset-2 min-h-[44px]"
          disabled={!event.rsvpOpen}
        >
          {event.rsvpOpen ? 'RSVP Now' : 'RSVP Closed'}
        </button>
      </Dialog.Trigger>

      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/50 z-50 data-[state=open]:animate-fade-in" />
        <Dialog.Content className="fixed bottom-0 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 bg-white rounded-t-2xl md:rounded-2xl p-6 md:p-8 z-50 max-w-md w-full md:max-h-[90vh] overflow-y-auto data-[state=open]:animate-slide-up focus:outline-none">
          <Dialog.Title className="text-2xl font-bold text-gray-900 mb-2">
            RSVP for {event.title}
          </Dialog.Title>
          <Dialog.Description className="text-gray-600 mb-6">
            Reserve your spot for this women-only grappling open mat.
          </Dialog.Description>

          {success ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-green-800 font-medium">RSVP submitted successfully! 🎉</p>
              <p className="text-green-700 text-sm mt-1">Check your email for details.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {/* Email */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                  Email Address *
                </label>
                <input
                  {...register('email')}
                  type="email"
                  id="email"
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-primary-600 focus:border-transparent"
                  placeholder="you@example.com"
                />
                {errors.email && (
                  <p className="text-red-600 text-sm mt-1">{errors.email.message}</p>
                )}
              </div>

              {/* Waiver Agreement */}
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    {...register('agreedToWaiver')}
                    type="checkbox"
                    className="mt-1 h-5 w-5 text-primary-600 border-gray-300 rounded focus:ring-primary-600 flex-shrink-0"
                  />
                  <span className="text-sm text-gray-700">
                    I agree to complete the required waiver(s) before attending this event. *
                  </span>
                </label>
                {errors.agreedToWaiver && (
                  <p className="text-red-600 text-sm mt-2">{errors.agreedToWaiver.message}</p>
                )}
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-4">
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 rounded-md font-medium hover:bg-gray-50 transition-colors min-h-[44px]"
                  >
                    Cancel
                  </button>
                </Dialog.Close>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-3 bg-primary-600 text-white rounded-md font-medium hover:bg-primary-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed min-h-[44px]"
                >
                  {submitting ? 'Submitting...' : 'Submit RSVP'}
                </button>
              </div>
            </form>
          )}

          <Dialog.Close asChild>
            <button
              className="absolute top-4 right-4 p-2 text-gray-400 hover:text-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-600"
              aria-label="Close"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
