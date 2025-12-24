import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getVideo, getComments, formatViews, getInstance } from '../services/api';
import { VideoDetail, Comment, Video } from '../types';
import VideoPlayer from '../components/VideoPlayer';
import VideoCard from '../components/VideoCard';
import { Icons } from '../components/Icons';

const Watch: React.FC = () => {
  const [searchParams] = useSearchParams();
  const videoId = searchParams.get('v');
  const [video, setVideo] = useState<VideoDetail | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [descExpanded, setDescExpanded] = useState(false);

  useEffect(() => {
    if (!videoId) return;
    
    const fetchData = async () => {
      setLoading(true);
      window.scrollTo(0, 0);
      try {
        const videoData = await getVideo(videoId);
        setVideo(videoData);
        // Load comments asynchronously to not block UI
        getComments(videoId).then(setComments).catch(e => console.log("Comments disabled or error", e));
      } catch (error) {
        console.error("Failed to load video", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [videoId]);

  if (!videoId) return <div>Invalid Video ID</div>;
  if (loading) {
      return (
          <div className="w-full h-screen flex justify-center items-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
          </div>
      )
  }
  if (!video) return <div>Video not found</div>;

  return (
    <div className="flex flex-col lg:flex-row gap-6 p-4 lg:p-6 max-w-[1800px] mx-auto">
      {/* Primary Column */}
      <div className="flex-1 lg:min-w-[640px] xl:min-w-[850px]">
        {/* Player */}
        <VideoPlayer videoId={videoId} />

        {/* Info */}
        <div className="mt-4">
            <h1 className="text-xl font-bold line-clamp-2 text-white">{video.title}</h1>
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-3 gap-4">
                <div className="flex items-center gap-3">
                     <div className="w-10 h-10 rounded-full bg-gray-700 overflow-hidden">
                         {/* We can fetch channel avatar if needed but using initial for now/API limits */}
                         <div className="w-full h-full flex items-center justify-center font-bold text-lg">{video.author[0]}</div>
                     </div>
                     <div>
                         <h3 className="font-bold text-white hover:underline cursor-pointer">{video.author}</h3>
                         <span className="text-xs text-yt-textSec">{video.subCountText} subscribers</span>
                     </div>
                     <button className="ml-4 px-4 py-2 bg-white text-black rounded-full font-medium hover:bg-gray-200 transition-colors text-sm">
                         Subscribe
                     </button>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                    <div className="flex items-center bg-[#272727] rounded-full h-9">
                        <button className="flex items-center gap-2 px-4 border-r border-[#3e3e3e] hover:bg-[#3f3f3f] rounded-l-full h-full transition-colors">
                            <Icons.ThumbsUp className="w-4 h-4" />
                            <span className="text-sm font-medium">{video.likeCount}</span>
                        </button>
                        <button className="px-4 hover:bg-[#3f3f3f] rounded-r-full h-full transition-colors">
                            <div className="rotate-180"><Icons.ThumbsUp className="w-4 h-4" /></div>
                        </button>
                    </div>
                    <button className="flex items-center gap-2 px-4 py-2 bg-[#272727] hover:bg-[#3f3f3f] rounded-full transition-colors h-9">
                        <Icons.Share2 className="w-4 h-4" />
                        <span className="text-sm font-medium">Share</span>
                    </button>
                    <button className="flex items-center justify-center w-9 h-9 bg-[#272727] hover:bg-[#3f3f3f] rounded-full transition-colors">
                         <Icons.MoreVertical className="w-4 h-4" />
                    </button>
                </div>
            </div>
            
            {/* Description */}
            <div className="mt-4 bg-[#272727] rounded-xl p-3 text-sm cursor-pointer hover:bg-[#333333] transition-colors" onClick={() => setDescExpanded(!descExpanded)}>
                <div className="flex gap-2 font-bold mb-1">
                    <span>{formatViews(video.viewCount)} views</span>
                    <span>{video.publishedText}</span>
                </div>
                <div className={`text-white whitespace-pre-wrap ${!descExpanded ? 'line-clamp-2' : ''}`}>
                    {video.description}
                </div>
                <button className="mt-1 font-bold text-white">
                    {descExpanded ? 'Show less' : '...more'}
                </button>
            </div>
        </div>

        {/* Comments */}
        <div className="mt-6 hidden md:block">
            <h3 className="text-xl font-bold mb-4">{comments.length} Comments</h3>
            <div className="flex flex-col gap-4">
                {comments.map((comment) => (
                    <div key={comment.commentId} className="flex gap-3">
                        <div className="w-10 h-10 rounded-full bg-gray-700 flex-shrink-0 overflow-hidden">
                             {/* Placeholder */}
                             <div className="w-full h-full flex items-center justify-center font-bold">{comment.author[0]}</div>
                        </div>
                        <div className="flex flex-col gap-1">
                            <div className="flex items-center gap-2 text-xs">
                                <span className={`font-bold ${comment.authorIsChannelOwner ? 'bg-gray-700 px-2 py-0.5 rounded-full' : ''}`}>
                                    {comment.author}
                                </span>
                                <span className="text-yt-textSec">{comment.publishedText}</span>
                            </div>
                            <div className="text-sm" dangerouslySetInnerHTML={{ __html: comment.contentHtml }}></div>
                            <div className="flex items-center gap-4 mt-1">
                                <button className="flex items-center gap-1 text-xs text-yt-textSec hover:text-white">
                                    <Icons.ThumbsUp className="w-3 h-3" />
                                    <span>{comment.likeCount}</span>
                                </button>
                                <button className="text-xs font-bold hover:bg-[#272727] px-2 py-1 rounded-full">Reply</button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      </div>

      {/* Secondary Column (Recommendations) */}
      <div className="lg:w-[400px] flex flex-col gap-2">
         {video.recommendedVideos.map(rec => (
             <VideoCard key={rec.videoId} video={rec} layout="grid" /> // Using grid layout style but in a narrow column looks like compact
         ))}
      </div>
    </div>
  );
};

export default Watch;