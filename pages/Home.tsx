import React, { useEffect, useState, useRef, useCallback } from 'react';
import { getTrending, searchVideos } from '../services/api';
import { isTomato } from '../services/tomatoes';
import { Video } from '../types';
import VideoCard from '../components/VideoCard';
import { Icons } from '../components/Icons';

// Removed "Kids"
const FILTER_CATEGORIES = ['All', 'Gaming', 'Music', 'Live', 'Tech', 'Programming', 'News', 'Sports', 'Learning', 'Fashion'];

const Home: React.FC = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [pageToken, setPageToken] = useState<string | undefined>(undefined);
  
  // Custom Topic Logic
  const [showTopicDialog, setShowTopicDialog] = useState(false);
  const [customTopic, setCustomTopic] = useState('');
  const [onlySafeSearch, setOnlySafeSearch] = useState(false);
  
  // Infinite Scroll Observer
  const observer = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback((node: HTMLDivElement) => {
    if (loading) return;
    if (observer.current) observer.current.disconnect();
    observer.current = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && pageToken) {
        fetchVideos(true);
      }
    });
    if (node) observer.current.observe(node);
  }, [loading, pageToken]);

  const fetchVideos = async (isNextPage: boolean = false) => {
    setLoading(true);
    setError(null);
    try {
      let response;
      const currentToken = isNextPage ? pageToken : undefined;

      if (activeFilter === 'All' && !customTopic) {
         response = await getTrending('US', currentToken);
      } else {
         // Use search for categories or custom topics
         const query = customTopic || activeFilter;
         response = await searchVideos(query, currentToken, 'moderate');
      }
      
      const cleanData = response.items.filter(v => !isTomato(v.videoId, v.authorId));
      
      setVideos(prev => isNextPage ? [...prev, ...cleanData] : cleanData);
      setPageToken(response.nextPageToken);
    } catch (err: any) {
      setError(err.message || 'Failed to load videos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Reset when filter changes
    setVideos([]);
    setPageToken(undefined);
    fetchVideos(false);
  }, [activeFilter, customTopic]); 

  const handleCustomTopicSubmit = () => {
      if (customTopic.trim()) {
          setActiveFilter('Custom'); 
          setShowTopicDialog(false);
      }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Categories Bar */}
      <div className="sticky top-14 bg-yt-base/95 backdrop-blur-sm z-30 w-full overflow-x-auto no-scrollbar py-3 px-4 border-b border-yt-border/50 sm:border-none">
        <div className="flex gap-3 min-w-max items-center">
            {FILTER_CATEGORIES.map((cat) => (
                <button
                    key={cat}
                    onClick={() => {
                        setActiveFilter(cat);
                        setCustomTopic('');
                        setOnlySafeSearch(false);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        activeFilter === cat && !customTopic
                        ? 'bg-white text-black' 
                        : 'bg-[#272727] text-white hover:bg-[#3f3f3f]'
                    }`}
                >
                    {cat}
                </button>
            ))}
            <button 
                onClick={() => setShowTopicDialog(true)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors flex items-center gap-1 ${customTopic ? 'bg-[#7b36eb] text-white' : 'bg-[#272727] text-white hover:bg-[#3f3f3f]'}`}
            >
                {customTopic ? customTopic : 'What you wanna watch?'} <Icons.ListPlus className="w-4 h-4" />
            </button>
        </div>
      </div>

      {/* Dialog */}
      {showTopicDialog && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
              <div className="bg-[#1f1f23] border border-yt-border p-6 rounded-2xl w-full max-w-md shadow-2xl">
                  <h3 className="text-xl font-bold mb-4">What do you wanna watch?</h3>
                  <input 
                      type="text" 
                      placeholder="e.g., Minecraft, Coding, News..."
                      className="w-full bg-[#121212] border border-yt-border rounded-lg px-4 py-3 text-white mb-4 focus:border-[#7b36eb] outline-none"
                      value={customTopic}
                      onChange={e => setCustomTopic(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleCustomTopicSubmit()}
                  />
                  
                  <label className="flex items-center gap-3 mb-6 cursor-pointer group">
                      <div className={`w-5 h-5 border rounded flex items-center justify-center ${onlySafeSearch ? 'bg-[#7b36eb] border-[#7b36eb]' : 'border-gray-500'}`}>
                          {onlySafeSearch && <Icons.X className="w-4 h-4 text-white rotate-45" />} 
                      </div>
                      <input 
                        type="checkbox" 
                        className="hidden" 
                        checked={onlySafeSearch}
                        onChange={e => setOnlySafeSearch(e.target.checked)}
                      />
                      <span className="text-gray-300 group-hover:text-white">Only filtered by SafeSearch (Investigate)</span>
                  </label>

                  <div className="flex justify-end gap-3">
                      <button 
                        onClick={() => setShowTopicDialog(false)}
                        className="px-4 py-2 text-gray-400 hover:text-white"
                      >
                          Cancel
                      </button>
                      <button 
                        onClick={handleCustomTopicSubmit}
                        className="btn btn-primary"
                      >
                          Watch
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Video Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-y-8 gap-x-4 p-4 sm:p-6">
        {videos.map((video, index) => {
            if (index === videos.length - 1) {
                return (
                    <div ref={lastElementRef} key={video.videoId}>
                        <VideoCard 
                            video={video} 
                            safeSearchMode={onlySafeSearch ? 'only_filtered' : 'filter_out'}
                        />
                    </div>
                );
            }
            return (
                <VideoCard 
                    key={video.videoId} 
                    video={video} 
                    safeSearchMode={onlySafeSearch ? 'only_filtered' : 'filter_out'}
                />
            );
        })}
      </div>
      
      {loading && (
           <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-y-8 gap-x-4 p-4 sm:p-6 animate-pulse">
                {[...Array(4)].map((_, i) => (
                    <div key={i} className="flex flex-col gap-2">
                        <div className="aspect-video bg-gray-800 rounded-xl"></div>
                        <div className="flex gap-3">
                            <div className="w-9 h-9 rounded-full bg-gray-800"></div>
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-gray-800 rounded w-3/4"></div>
                                <div className="h-3 bg-gray-800 rounded w-1/2"></div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
      )}

      {error && !videos.length && (
        <div className="flex flex-col items-center justify-center py-20 text-center px-4">
            <h2 className="text-xl font-bold mb-2">Something went wrong</h2>
            <p className="text-yt-textSec mb-4">{error}</p>
            <button onClick={() => fetchVideos(false)} className="btn btn-primary">Retry</button>
        </div>
      )}
    </div>
  );
};

export default Home;