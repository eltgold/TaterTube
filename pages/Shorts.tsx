import React, { useEffect, useState, useRef, useCallback } from 'react';
import { searchVideos } from '../services/api';
import { Video } from '../types';
import { Icons } from '../components/Icons';
import { addTomatoVideo } from '../services/tomatoes';

const Shorts: React.FC = () => {
  const [shorts, setShorts] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [pageToken, setPageToken] = useState<string | undefined>(undefined);
  
  // Observer for infinite scroll
  const observer = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && pageToken) {
        fetchShorts(true);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, pageToken]);

  const fetchShorts = async (isNextPage: boolean = false) => {
      setLoading(true);
      try {
          // We search for "shorts" to get vertical content. 
          // YouTube API doesn't have a direct "list shorts" endpoint easily accessible without advanced filters
          const currentToken = isNextPage ? pageToken : undefined;
          const response = await searchVideos('shorts', currentToken);
          
          setShorts(prev => isNextPage ? [...prev, ...response.items] : response.items);
          setPageToken(response.nextPageToken);
      } catch (e) {
          console.error(e);
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
      fetchShorts();
  }, []);

  return (
    <div className="flex flex-col items-center gap-8 p-4 bg-[#0f0f13] min-h-screen">
        {shorts.map((video, index) => {
            const isLast = index === shorts.length - 1;
            return (
                <div 
                    ref={isLast ? lastElementRef : null}
                    key={video.videoId} 
                    className="relative w-full max-w-[400px] aspect-[9/16] bg-black rounded-2xl overflow-hidden shadow-2xl shrink-0 snap-center"
                >
                    <img src={video.videoThumbnails.find(t => t.quality === 'high')?.url} className="w-full h-full object-cover opacity-50" />
                    
                    {/* Overlay UI simulating a shorts player */}
                    <div className="absolute inset-0 flex flex-col justify-between p-4 bg-gradient-to-b from-transparent to-black/80">
                         <div className="flex justify-end">
                             <button className="p-2 bg-black/40 rounded-full text-white">
                                 <Icons.MoreVertical />
                             </button>
                         </div>
                         <div className="flex flex-col gap-4">
                             <div className="flex flex-col gap-2">
                                 <h3 className="font-bold text-white text-lg line-clamp-2">{video.title}</h3>
                                 <div className="flex items-center gap-2">
                                     {video.authorAvatar && <img src={video.authorAvatar} className="w-8 h-8 rounded-full border border-white" />}
                                     <span className="font-medium text-white">@{video.author}</span>
                                     <button className="bg-white text-black text-xs font-bold px-3 py-1.5 rounded-full">Subscribe</button>
                                 </div>
                             </div>
                         </div>
                    </div>
                    
                    {/* Action Bar */}
                    <div className="absolute right-2 bottom-20 flex flex-col gap-6 items-center">
                         <button className="flex flex-col items-center gap-1">
                             <div className="w-12 h-12 bg-[#272727]/80 rounded-full flex items-center justify-center hover:bg-[#3f3f3f]">
                                 <Icons.ThumbsUp className="w-6 h-6 text-white" />
                             </div>
                             <span className="text-xs font-medium">Like</span>
                         </button>
                         <button className="flex flex-col items-center gap-1">
                             <div className="w-12 h-12 bg-[#272727]/80 rounded-full flex items-center justify-center hover:bg-[#3f3f3f]">
                                 <Icons.Share2 className="w-6 h-6 text-white" />
                             </div>
                             <span className="text-xs font-medium">Share</span>
                         </button>
                         <button 
                             onClick={(e) => {
                                 e.stopPropagation();
                                 addTomatoVideo(video.videoId);
                                 // Simple hide for demo
                                 const el = e.currentTarget.closest('.relative') as HTMLElement;
                                 if(el) el.style.display = 'none';
                             }}
                             className="flex flex-col items-center gap-1 group"
                         >
                             <div className="w-12 h-12 bg-[#272727]/80 rounded-full flex items-center justify-center group-hover:bg-red-900">
                                 <span className="text-xl">🍅</span>
                             </div>
                             <span className="text-xs font-medium">Tomato</span>
                         </button>
                    </div>

                    {/* Play Button Overlay (since we don't have real vertical video streams easily) */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                        <Icons.PlaySquare className="w-16 h-16 text-white/50" />
                    </div>
                </div>
            )
        })}
        {loading && <div className="text-white animate-pulse">Loading more taters...</div>}
    </div>
  );
};

export default Shorts;