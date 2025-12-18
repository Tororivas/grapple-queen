'use client';

import { useAuth } from '@/components/AuthProvider';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { timestampToDate } from '@/lib/firestore';
import { format } from 'date-fns';
import Link from 'next/link';

interface RsvpData {
  id: string;
  eventId: string;
  eventTitle: string;
  userName: string;
  userEmail: string;
  status: string;
  createdAt: Date;
}

export default function AdminRsvpsPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const router = useRouter();
  const [rsvps, setRsvps] = useState<RsvpData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAdmin) {
      router.push('/auth/signin');
    }
  }, [isAdmin, authLoading, router]);

  useEffect(() => {
    loadRsvps();
  }, []);

  async function loadRsvps() {
    try {
      const rsvpsSnapshot = await getDocs(
        query(collection(db, 'rsvps'), orderBy('createdAt', 'desc'))
      );
      
      const rsvpsData: RsvpData[] = [];
      
      for (const doc of rsvpsSnapshot.docs) {
        const data = doc.data();
        
        // Get event details
        let eventTitle = 'Unknown Event';
        try {
          const eventDoc = await getDocs(collection(db, 'events'));
          const event = eventDoc.docs.find(e => e.id === data.eventId);
          if (event) {
            eventTitle = event.data().title;
          }
        } catch (error) {
          console.error('Error fetching event:', error);
        }

        rsvpsData.push({
          id: doc.id,
          eventId: data.eventId,
          eventTitle,
          userName: data.userName || 'N/A',
          userEmail: data.userEmail || 'N/A',
          status: data.status,
          createdAt: timestampToDate(data.createdAt),
        });
      }

      setRsvps(rsvpsData);
    } catch (error) {
      console.error('Error loading RSVPs:', error);
    } finally {
      setLoading(false);
    }
  }

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <Link href="/admin" className="text-primary-600 hover:text-primary-700 text-sm mb-2 inline-block">
            ← Back to Admin
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Event RSVPs</h1>
          <p className="text-gray-600 mt-2">View all event registrations</p>
        </div>

        {/* RSVPs Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {rsvps.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500">No RSVPs yet</p>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Attendee
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Event
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    RSVP Date
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {rsvps.map((rsvp) => (
                  <tr key={rsvp.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{rsvp.userName}</div>
                        <div className="text-sm text-gray-500">{rsvp.userEmail}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{rsvp.eventTitle}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          rsvp.status === 'confirmed'
                            ? 'bg-green-100 text-green-800'
                            : rsvp.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {rsvp.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {format(rsvp.createdAt, 'MMM d, yyyy')}
                      </div>
                      <div className="text-sm text-gray-500">
                        {format(rsvp.createdAt, 'h:mm a')}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Total RSVPs</h3>
            <p className="text-3xl font-bold text-primary-600">{rsvps.length}</p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirmed</h3>
            <p className="text-3xl font-bold text-green-600">
              {rsvps.filter(r => r.status === 'confirmed').length}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Cancelled</h3>
            <p className="text-3xl font-bold text-red-600">
              {rsvps.filter(r => r.status === 'cancelled').length}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
