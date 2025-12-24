import React, { useState, useEffect, useRef } from 'react';
import { Video } from '../types';
import { formatViews, formatDuration } from '../services/api';
import { addTomatoVideo, addTomatoChannel } from '../services/tomatoes';
import { analyzeThumbnailSafeSearch } from '../services/ai';
import { useNavigate } from 'react-router-dom';
import { Icons } from './Icons';

interface VideoCardProps {
  video: Video;
  layout?: 'grid' | 'list';
  isTomatoPage?: boolean;
  onRemove?: () => void;
  safeSearchMode?: 'filter_out' | 'only_filtered';
}

const VideoCard: React.FC<VideoCardProps> = ({ video, layout = 'grid', isTomatoPage = false, onRemove, safeSearchMode = 'filter_out' }) => {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const isMounted = useRef(true);
  
  // Basic Text SafeSearch
  const textCensored = 
    video.title.toLowerCase().includes('censored') || 
    video.description.toLowerCase().includes('censored') ||
    (video as any).keywords?.some((k: string) => k.toLowerCase().includes('censored'));

  const [isCensored, setIsCensored] = useState(textCensored);
  const [isRevealed, setIsRevealed] = useState(!textCensored);

  // Fallback to medium if high not available (Invidious sometimes varies)
  const thumbUrl = video.videoThumbnails?.find(t => t.quality === 'high')?.url || video.videoThumbnails?.[0]?.url || '';

  useEffect(() => {
      isMounted.current = true;
      // Only run AI check if text check passed (not censored yet) and we have API Key
      if (!isCensored && thumbUrl && process.env.API_KEY) {
          setAiLoading(true);
          analyzeThumbnailSafeSearch(thumbUrl).then(analysis => {
              if (isMounted.current) {
                  if (analysis.isCensored) {
                      setIsCensored(true);
                      setIsRevealed(false);
                  }
                  setAiLoading(false);
              }
          });
      }
      return () => { isMounted.current = false; };
  }, [thumbUrl]);

  if (safeSearchMode === 'only_filtered') {
     // If actively scanning, show it (so user knows it's working)
     // If scanned and clean, hide it.
     if (!isCensored && !aiLoading) return null;
  }

  const handleClick = (e: React.MouseEvent) => {
    if (isCensored && !isRevealed) {
        e.stopPropagation();
        setIsRevealed(true);
        return;
    }
    navigate(`/watch?v=${video.videoId}`);
  };

  const handleTomatoVideo = (e: React.MouseEvent) => {
      e.stopPropagation();
      addTomatoVideo(video.videoId);
      setShowMenu(false);
      if (onRemove) onRemove();
      else window.location.reload(); 
  };

  const handleTomatoChannel = (e: React.MouseEvent) => {
      e.stopPropagation();
      addTomatoChannel(video.authorId);
      setShowMenu(false);
      if (onRemove) onRemove();
      else window.location.reload();
  };

  const toggleMenu = (e: React.MouseEvent) => {
      e.stopPropagation();
      setShowMenu(!showMenu);
  };

  const containerClasses = layout === 'grid' 
    ? 'flex flex-col gap-3 group cursor-pointer' 
    : 'flex flex-row gap-4 group cursor-pointer w-full';

  const thumbnailClasses = layout === 'grid'
    ? 'relative aspect-video rounded-xl overflow-hidden bg-yt-hover group-hover:rounded-none transition-all duration-200'
    : 'relative w-[360px] h-[200px] flex-shrink-0 rounded-xl overflow-hidden bg-yt-hover';

  return (
    <div className={containerClasses} onClick={handleClick}>
      {/* Thumbnail */}
      <div className={thumbnailClasses}>
        <img 
          src={thumbUrl} 
          alt={video.title} 
          className={`w-full h-full object-cover transition-transform duration-200 ${isCensored && !isRevealed ? 'blur-2xl scale-110 opacity-50' : 'group-hover:scale-105'}`} 
        />
        
        {isCensored && !isRevealed && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0f0f13]/40 z-10 p-2 text-center animate-in fade-in duration-300">
                <div className="bg-[#7b36eb] text-white text-xs font-bold px-3 py-1.5 rounded-full mb-2 flex items-center gap-2 shadow-xl shadow-purple-900/20 transform hover:scale-105 transition-transform">
                    <span className="text-lg">🥔</span> Too Spicy!
                </div>
                <div className="text-white text-xs font-medium opacity-90 drop-shadow-md">Tap to peel (reveal)</div>
            </div>
        )}

        <div className="absolute bottom-1.5 right-1.5 bg-black/80 px-1.5 py-0.5 rounded text-xs text-white font-medium">
            {formatDuration(video.lengthSeconds)}
        </div>
      </div>

      {/* Info */}
      <div className="flex gap-3 items-start flex-1 min-w-0 relative">
         {/* Avatar (Grid Only) */}
         {layout === 'grid' && !isTomatoPage && (
            <div className="flex-shrink-0 w-9 h-9 rounded-full bg-gray-700 overflow-hidden" title={video.author}>
                {video.authorAvatar ? (
                    <img src={video.authorAvatar} alt={video.author} className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-white font-bold text-sm bg-purple-600">
                        {video.author[0]}
                    </div>
                )}
            </div>
         )}

         <div className="flex flex-col gap-1 pr-6 w-full">
            <h3 className={`text-white font-bold ${layout === 'grid' ? 'line-clamp-2' : 'line-clamp-2 text-lg'} leading-tight`} title={video.title}>
                {video.title}
            </h3>
            
            <div className="text-yt-textSec text-xs sm:text-sm flex flex-wrap items-center">
                {layout === 'list' && (
                     <div className="flex items-center gap-2 mb-1 w-full">
                        {video.authorAvatar && <img src={video.authorAvatar} className="w-6 h-6 rounded-full" />}
                        <span className="hover:text-white transition-colors">{video.author}</span>
                     </div>
                )}
                
                {layout === 'grid' && <span className="hover:text-white transition-colors block w-full">{video.author}</span>}

                <div className="flex items-center">
                    <span>{formatViews(video.viewCount)} views</span>
                    <span className="mx-1">•</span>
                    <span>{video.publishedText}</span>
                </div>
            </div>

            {layout === 'list' && (
                <p className="text-xs text-yt-textSec mt-2 line-clamp-2 hidden sm:block">
                    {video.description}
                </p>
            )}
         </div>

         {/* Menu */}
         {!isTomatoPage && (
            <div className="absolute top-0 right-0">
                 <button className="p-1 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-yt-hover rounded-full" onClick={toggleMenu}>
                     <Icons.MoreVertical className="w-5 h-5 text-white" />
                 </button>
                 {showMenu && (
                     <div className="absolute top-8 right-0 bg-[#282828] rounded-lg shadow-xl z-50 w-48 overflow-hidden py-2 border border-yt-border">
                         <div 
                            className="px-4 py-2 hover:bg-[#3f3f3f] flex items-center gap-2 cursor-pointer text-sm text-white"
                            onClick={handleTomatoVideo}
                         >
                             <span>🍅</span> Tomato Video
                         </div>
                         <div 
                            className="px-4 py-2 hover:bg-[#3f3f3f] flex items-center gap-2 cursor-pointer text-sm text-white"
                            onClick={handleTomatoChannel}
                         >
                             <span>🍅</span> Tomato Channel
                         </div>
                     </div>
                 )}
            </div>
        )}
      </div>
    </div>
  );
};

export default VideoCard;