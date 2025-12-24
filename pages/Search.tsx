import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { searchVideos } from '../services/api';
import { isTomato } from '../services/tomatoes';
import { Video } from '../types';
import VideoCard from '../components/VideoCard';

const Search: React.FC = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('search_query');
  const [results, setResults] = useState<Video[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) return;

    const fetchResults = async () => {
      setLoading(true);
      try {
        const data = await searchVideos(query);
        const cleanData = data.items.filter(v => !isTomato(v.videoId, v.authorId));
        setResults(cleanData);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [query]);

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto flex flex-col gap-4">
        {loading && (
             <div className="space-y-4">
                 {[...Array(5)].map((_, i) => (
                     <div key={i} className="flex gap-4 animate-pulse">
                         <div className="w-[360px] h-[200px] bg-gray-800 rounded-xl"></div>
                         <div className="flex-1 space-y-3">
                             <div className="w-3/4 h-6 bg-gray-800 rounded"></div>
                             <div className="w-1/2 h-4 bg-gray-800 rounded"></div>
                         </div>
                     </div>
                 ))}
             </div>
        )}
        {!loading && results.map((video) => (
            <VideoCard key={video.videoId} video={video} layout="list" />
        ))}
        {!loading && results.length === 0 && (
            <div className="text-center text-yt-textSec py-10">
                No results found (or they were tomatoed).
            </div>
        )}
    </div>
  );
};

export default Search;