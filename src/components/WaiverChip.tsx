'use client';

import { useEffect, useState } from 'react';
import { getWaiver } from '@/lib/firestore';
import type { Waiver } from '@/types';

interface WaiverChipProps {
  waiverId: string;
  size?: 'sm' | 'md';
  showIcon?: boolean;
}

export function WaiverChip({ waiverId, size = 'md', showIcon = true }: WaiverChipProps) {
  const [waiver, setWaiver] = useState<Waiver | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadWaiver() {
      const data = await getWaiver(waiverId);
      setWaiver(data);
      setLoading(false);
    }
    loadWaiver();
  }, [waiverId]);

  if (loading) {
    return (
      <span className={`inline-flex items-center ${size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-2 text-sm'} bg-gray-100 text-gray-400 rounded-md animate-pulse`}>
        Loading...
      </span>
    );
  }

  if (!waiver) return null;

  return (
    <a
      href={waiver.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 ${size === 'sm' ? 'px-2 py-1 text-xs' : 'px-3 py-2 text-sm'} bg-secondary-100 text-secondary-800 font-medium rounded-md hover:bg-secondary-200 transition-colors focus:outline-none focus:ring-2 focus:ring-secondary-600 focus:ring-offset-2`}
    >
      {showIcon && (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )}
      {waiver.title}
      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
      </svg>
    </a>
  );
}
