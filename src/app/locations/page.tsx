'use client';

import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Venue } from '@/types';
import dynamic from 'next/dynamic';

const Map = dynamic(() => import('@/components/Map').then((mod) => mod.Map), {
  ssr: false,
  loading: () => (
    <div className="h-96 bg-gray-100 animate-pulse rounded-lg flex items-center justify-center">
      <p className="text-gray-500">Loading map...</p>
    </div>
  ),
});

export default function LocationsPage() {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadVenues();
  }, []);

  const loadVenues = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'venues'));
      const venuesData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Venue[];
      setVenues(venuesData);
    } catch (error) {
      console.error('Error loading venues:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <h1 className="text-3xl font-bold text-gray-900">Locations</h1>
          <p className="mt-2 text-gray-600">
            Explore venues hosting Grapple Queens events across the region
          </p>
        </div>
      </div>

      {/* Map Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          <div className="h-[500px]">
            {loading ? (
              <div className="h-full bg-gray-100 animate-pulse flex items-center justify-center">
                <p className="text-gray-500">Loading locations...</p>
              </div>
            ) : (
              <Map venues={venues} center={[40.7128, -74.006]} zoom={10} />
            )}
          </div>
        </div>

        {/* Venue List */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 animate-pulse"
              >
                <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-2/3"></div>
              </div>
            ))
          ) : venues.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <p className="text-gray-500">No venues found</p>
            </div>
          ) : (
            venues.map((venue) => (
              <div
                key={venue.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {venue.name}
                </h3>
                <div className="text-gray-600 text-sm mb-2">
                  <p>{venue.address1}</p>
                  {venue.address2 && <p>{venue.address2}</p>}
                  <p>
                    {venue.city}, {venue.state} {venue.postalCode}
                  </p>
                </div>
                {venue.phone && (
                  <p className="text-gray-500 text-sm mb-2">{venue.phone}</p>
                )}
                {venue.website && (
                  <a
                    href={venue.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center text-primary-600 hover:text-primary-700 text-sm font-medium"
                  >
                    Visit Website →
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
