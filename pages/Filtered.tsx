import React, { useState, useEffect } from 'react';
import { getTrending, searchVideos } from '../services/api';
import { Video } from '../types';
import VideoCard from '../components/VideoCard';
import { useNavigate } from 'react-router-dom';
import { Icons } from '../components/Icons';

const Filtered: React.FC = () => {
    const [videos, setVideos] = useState<Video[]>([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchContent = async () => {
            setLoading(true);
            try {
                // Fetch a mix of trending and random generic queries to get a variety
                const trending = await getTrending('US');
                const search = await searchVideos('relaxing 4k', undefined, 'moderate');
                const combined = [...trending.items, ...search.items];
                // Shuffle simple
                const shuffled = combined.sort(() => Math.random() - 0.5);
                setVideos(shuffled);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchContent();
    }, []);

    const handleNext = () => {
        if (currentIndex < videos.length - 1) {
            setCurrentIndex(prev => prev + 1);
        } else {
            // Loop or fetch more? Loop for now
            setCurrentIndex(0);
        }
    };

    const currentVideo = videos[currentIndex];

    if (loading) return (
        <div className="h-[calc(100vh-56px)] flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7b36eb]"></div>
        </div>
    );

    if (!currentVideo) return <div className="p-10 text-center">No videos found.</div>;

    return (
        <div className="h-[calc(100vh-56px)] flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#0f0f13] to-[#1a1a20]">
            <div className="max-w-4xl w-full flex flex-col gap-6 items-center">
                <div className="w-full flex justify-between items-center text-yt-textSec text-sm uppercase tracking-widest mb-2">
                     <span>Filtered View</span>
                     <span>{currentIndex + 1} / {videos.length}</span>
                </div>

                <div className="w-full transform transition-all duration-500 hover:scale-[1.01]">
                    {/* Reusing VideoCard but in a large container */}
                    <div className="bg-[#181818] p-4 rounded-3xl shadow-2xl border border-yt-border">
                         <VideoCard 
                            video={currentVideo} 
                            layout="grid" // Uses the large thumbnail style
                            safeSearchMode="filter_out" // Filter logic runs inside
                         />
                    </div>
                </div>

                <div className="flex gap-6 w-full max-w-md mt-4">
                    <button 
                        onClick={() => navigate(`/watch?v=${currentVideo.videoId}`)}
                        className="flex-1 btn btn-primary py-4 text-lg shadow-purple-900/30"
                    >
                        <Icons.PlaySquare className="w-6 h-6" /> Watch Now
                    </button>
                    
                    <button 
                        onClick={handleNext}
                        className="flex-1 flex items-center justify-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] text-white font-bold py-4 rounded-xl transition-all border border-white/10"
                    >
                        Next Video <Icons.ChevronDown className="w-5 h-5 -rotate-90" />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Filtered;