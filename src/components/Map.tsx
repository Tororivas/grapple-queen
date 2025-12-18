'use client';

import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import type { Venue } from '@/types';

// Fix for default marker icons in Leaflet
const icon = L.icon({
  iconUrl: '/marker-icon.png',
  iconRetinaUrl: '/marker-icon-2x.png',
  shadowUrl: '/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface MapProps {
  venues: Venue[];
  center?: [number, number];
  zoom?: number;
  height?: string;
  selectedVenueId?: string;
}

function MapUpdater({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap();
  
  useEffect(() => {
    map.setView(center, zoom);
  }, [center, zoom, map]);
  
  return null;
}

export function Map({ venues, center, zoom = 13, height = '400px', selectedVenueId }: MapProps) {
  const [isMounted, setIsMounted] = useState(false);
  const mapCenter = center || (venues.length > 0 ? [venues[0].lat, venues[0].lng] as [number, number] : [37.7749, -122.4194] as [number, number]);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div 
        className="w-full bg-gray-200 rounded-lg flex items-center justify-center"
        style={{ height }}
      >
        <p className="text-gray-500">Loading map...</p>
      </div>
    );
  }

  return (
    <div className="relative w-full rounded-lg overflow-hidden shadow-md" style={{ height }}>
      <MapContainer
        center={mapCenter}
        zoom={zoom}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapUpdater center={mapCenter} zoom={zoom} />
        
        {venues.map((venue) => (
          <Marker
            key={venue.id}
            position={[venue.lat, venue.lng]}
            icon={icon}
          >
            <Popup>
              <div className="p-2">
                <h3 className="font-bold text-gray-900">{venue.name}</h3>
                <p className="text-sm text-gray-600 mt-1">
                  {venue.address1}<br />
                  {venue.address2 && <>{venue.address2}<br /></>}
                  {venue.city}, {venue.state} {venue.postalCode}
                </p>
                {venue.website && (
                  <a
                    href={venue.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:text-primary-700 text-sm mt-2 inline-block"
                  >
                    Visit Website →
                  </a>
                )}
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-2 text-sm text-secondary-600 hover:text-secondary-700 font-medium"
                >
                  Get Directions →
                </a>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
