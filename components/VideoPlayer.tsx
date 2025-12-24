import React from 'react';

interface VideoPlayerProps {
  videoId: string;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoId }) => {
  const embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0`;

  return (
    <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl">
      <iframe
        src={embedUrl}
        title="Video Player"
        className="absolute top-0 left-0 w-full h-full"
        allowFullScreen
        allow="autoplay; encrypted-media; picture-in-picture"
        frameBorder="0"
      />
    </div>
  );
};

export default VideoPlayer;