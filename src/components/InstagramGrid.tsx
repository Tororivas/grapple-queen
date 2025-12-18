'use client';

import { useEffect, useState } from 'react';
import { getRecentInstagramPosts } from '@/lib/firestore';
import type { Media } from '@/types';

interface InstagramGridProps {
  limit?: number;
}

export function InstagramGrid({ limit = 12 }: InstagramGridProps) {
  const [posts, setPosts] = useState<Media[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPosts() {
      const data = await getRecentInstagramPosts(limit);
      setPosts(data);
      setLoading(false);
    }
    loadPosts();
  }, [limit]);

  if (loading) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="aspect-square bg-gray-200 rounded-lg animate-pulse"
          />
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No Instagram posts yet. Check back soon!</p>
        <a
          href="https://instagram.com/grapplequeens"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-block text-primary-600 hover:text-primary-700 font-medium"
        >
          Follow us on Instagram →
        </a>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
      {posts.map((post) => (
        <div
          key={post.id}
          className="group relative aspect-square overflow-hidden rounded-lg bg-gray-100 hover:shadow-lg transition-shadow"
        >
          {post.type === 'instagram' && post.instagramEmbedHtml ? (
            <div
              dangerouslySetInnerHTML={{ __html: post.instagramEmbedHtml }}
              className="w-full h-full"
            />
          ) : (
            <img
              src={post.url}
              alt={post.caption || 'Instagram post'}
              className="w-full h-full object-cover"
            />
          )}
          
          {/* Overlay with caption */}
          {post.caption && (
            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity p-4 flex items-end">
              <p className="text-white text-sm line-clamp-3">{post.caption}</p>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
