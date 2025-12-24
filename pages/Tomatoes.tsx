import React, { useEffect, useState } from 'react';
import { getTomatoes, removeTomatoVideo, removeTomatoChannel } from '../services/tomatoes';
import { getVideosByIds } from '../services/api';
import { Video } from '../types';
import VideoCard from '../components/VideoCard';
import { Icons } from '../components/Icons';

const Tomatoes: React.FC = () => {
  const [videos, setVideos] = useState<Video[]>([]);
  const [bannedChannels, setBannedChannels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
      setLoading(true);
      const store = getTomatoes();
      setBannedChannels(store.channelIds);
      
      try {
          if (store.videoIds.length > 0) {
              const fetchedVideos = await getVideosByIds(store.videoIds);
              setVideos(fetchedVideos);
          } else {
              setVideos([]);
          }
      } catch (e) {
          console.error("Failed to load tomato videos", e);
      } finally {
          setLoading(false);
      }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUnbanChannel = (id: string) => {
      removeTomatoChannel(id);
      loadData();
  };

  const handleUnbanVideo = (id: string) => {
      removeTomatoVideo(id);
      // Optimistic update
      setVideos(prev => prev.filter(v => v.videoId !== id));
  };

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2 flex items-center gap-2">
            <span className="text-red-500">🍅</span> The Tomato Patch
        </h1>
        <p className="text-yt-textSec mb-8">
            These videos and channels have been nuked from your main feed. They only exist here now.
        </p>

        {/* Banned Channels Section */}
        {bannedChannels.length > 0 && (
            <div className="mb-12">
                <h2 className="text-xl font-bold mb-4">Nuked Channels</h2>
                <div className="flex flex-wrap gap-3">
                    {bannedChannels.map(id => (
                        <div key={id} className="bg-[#1f1f23] border border-yt-border px-4 py-2 rounded-full flex items-center gap-3">
                            <span className="text-sm font-mono text-gray-300">{id}</span>
                            <button 
                                onClick={() => handleUnbanChannel(id)}
                                className="text-yt-textSec hover:text-white"
                                title="Remove from Tomatoes"
                            >
                                <Icons.X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* Banned Videos Section */}
        <div>
            <h2 className="text-xl font-bold mb-4">Nuked Videos</h2>
            {loading ? (
                <div className="animate-pulse flex flex-col gap-4">
                    <div className="h-40 bg-gray-800 rounded-xl"></div>
                    <div className="h-40 bg-gray-800 rounded-xl"></div>
                </div>
            ) : videos.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {videos.map(video => (
                        <div key={video.videoId} className="relative group">
                            <VideoCard 
                                video={video} 
                                isTomatoPage={true} 
                            />
                            <button 
                                onClick={() => handleUnbanVideo(video.videoId)}
                                className="absolute top-2 right-2 bg-red-600 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg z-20"
                                title="Restore to feed"
                            >
                                <Icons.X className="w-4 h-4" />
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-10 border border-dashed border-yt-border rounded-xl">
                    <p className="text-gray-500">No videos currently in the tomato patch.</p>
                </div>
            )}
        </div>
    </div>
  );
};

export default Tomatoes;