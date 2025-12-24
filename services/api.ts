import { Video, VideoDetail, Comment, SearchResponse, VideoThumbnail } from '../types';

const API_KEY = 'AIzaSyDVcFhERQvxsfbVsjYZSFqW--Kwj2-PMK8';
const BASE_URL = 'https://www.googleapis.com/youtube/v3';

// --- Helpers ---

const fetchYouTube = async (endpoint: string, params: Record<string, string>) => {
  const url = new URL(`${BASE_URL}/${endpoint}`);
  url.searchParams.append('key', API_KEY);
  Object.keys(params).forEach(key => url.searchParams.append(key, params[key]));

  const response = await fetch(url.toString());
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error?.message || `YouTube API Error: ${response.status}`);
  }
  return await response.json();
};

const parseDuration = (duration: string): number => {
  if (!duration) return 0;
  const match = duration.match(/PT(\d+H)?(\d+M)?(\d+S)?/);
  if (!match) return 0;
  const hours = (parseInt(match[1] || '0'));
  const minutes = (parseInt(match[2] || '0'));
  const seconds = (parseInt(match[3] || '0'));
  return hours * 3600 + minutes * 60 + seconds;
};

const timeAgo = (dateString: string): string => {
  const date = new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + " years ago";
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + " months ago";
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + " days ago";
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + " hours ago";
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + " minutes ago";
  return Math.floor(seconds) + " seconds ago";
};

const mapThumbnails = (snippet: any): VideoThumbnail[] => {
  const thumbs = snippet.thumbnails || {};
  // Map to array, prioritizing high -> medium -> default
  const result = [];
  if (thumbs.maxres) result.push({ url: thumbs.maxres.url, width: thumbs.maxres.width, height: thumbs.maxres.height, quality: 'maxres' });
  if (thumbs.high) result.push({ url: thumbs.high.url, width: thumbs.high.width, height: thumbs.high.height, quality: 'high' });
  if (thumbs.medium) result.push({ url: thumbs.medium.url, width: thumbs.medium.width, height: thumbs.medium.height, quality: 'medium' });
  if (thumbs.default) result.push({ url: thumbs.default.url, width: thumbs.default.width, height: thumbs.default.height, quality: 'default' });
  return result;
};

const mapYouTubeVideo = (item: any): Video => {
  const snippet = item.snippet;
  const statistics = item.statistics || {};
  const contentDetails = item.contentDetails || {};
  const videoId = typeof item.id === 'string' ? item.id : item.id.videoId;

  return {
    type: 'video',
    title: snippet.title,
    videoId: videoId,
    author: snippet.channelTitle,
    authorId: snippet.channelId,
    authorUrl: `/channel/${snippet.channelId}`,
    // YouTube API doesn't return channel avatar in video response, leaving empty or placeholder logic in UI
    authorAvatar: "", 
    videoThumbnails: mapThumbnails(snippet),
    description: snippet.description || "",
    descriptionHtml: snippet.description || "", // API returns plain text usually
    viewCount: parseInt(statistics.viewCount || '0'),
    published: new Date(snippet.publishedAt).getTime(),
    publishedText: timeAgo(snippet.publishedAt),
    lengthSeconds: parseDuration(contentDetails.duration || ''),
    liveNow: snippet.liveBroadcastContent === 'live',
    premium: false, // Not exposed
    isUpcoming: snippet.liveBroadcastContent === 'upcoming',
  };
};

// --- Exports ---

export const getTrending = async (region: string = 'US', pageToken?: string): Promise<SearchResponse> => {
  const params: Record<string, string> = {
    part: 'snippet,contentDetails,statistics',
    chart: 'mostPopular',
    regionCode: region,
    maxResults: '20'
  };
  if (pageToken) params.pageToken = pageToken;

  const data = await fetchYouTube('videos', params);
  const items = data.items.map(mapYouTubeVideo);

  return {
    items,
    nextPageToken: data.nextPageToken
  };
};

export const searchVideos = async (query: string, pageToken?: string, safeSearch: 'none' | 'moderate' | 'strict' = 'moderate'): Promise<SearchResponse> => {
  // 1. Search to get IDs
  const searchParams: Record<string, string> = {
    part: 'snippet',
    q: query,
    type: 'video',
    maxResults: '20',
    safeSearch: safeSearch
  };
  if (pageToken) searchParams.pageToken = pageToken;

  const searchData = await fetchYouTube('search', searchParams);
  const videoIds = searchData.items.map((item: any) => item.id.videoId).join(',');
  
  if (!videoIds) return { items: [], nextPageToken: searchData.nextPageToken };

  // 2. Fetch details (duration, views) for these IDs
  const detailsData = await fetchYouTube('videos', {
    part: 'snippet,contentDetails,statistics',
    id: videoIds
  });

  // Map details back to the order of search results if needed, or just return details
  // Note: 'videos' endpoint might return items in different order, but usually acceptable.
  const items = detailsData.items.map(mapYouTubeVideo);

  return {
    items,
    nextPageToken: searchData.nextPageToken
  };
};

export const getVideo = async (id: string): Promise<VideoDetail> => {
  // 1. Get Video Details
  const videoData = await fetchYouTube('videos', {
    part: 'snippet,contentDetails,statistics',
    id: id
  });

  if (!videoData.items || videoData.items.length === 0) {
    throw new Error('Video not found');
  }

  const item = videoData.items[0];
  const base = mapYouTubeVideo(item);

  // 2. Get Related Videos (Simulated via search relatedToVideoId)
  // Note: relatedToVideoId was deprecated/restricted. 
  // We will search for videos with the same title/tags or generic search to save quota and ensure results.
  // Actually, let's try a search for the channel's videos as "Recommended"
  let recommendedVideos: Video[] = [];
  try {
     const relatedData = await fetchYouTube('search', {
        part: 'snippet',
        type: 'video',
        maxResults: '10',
        q: base.title // Simple relevance search
        // relatedToVideoId: id // Often fails or requires high quota
     });
     
     // Need to fetch details for these to get thumbnails/durations properly
     const relatedIds = relatedData.items.map((i: any) => i.id.videoId).join(',');
     if (relatedIds) {
         const relatedDetails = await fetchYouTube('videos', {
             part: 'snippet,contentDetails,statistics',
             id: relatedIds
         });
         recommendedVideos = relatedDetails.items.map(mapYouTubeVideo);
     }
  } catch (e) {
      console.warn("Failed to fetch related videos", e);
  }

  return {
    ...base,
    keywords: item.snippet.tags || [],
    subCountText: '', // Requires separate 'channels' call, skipping to save quota
    likeCount: parseInt(item.statistics.likeCount || '0'),
    genre: item.snippet.categoryId || '',
    isFamilyFriendly: true,
    allowedRegions: [], // Not easily available in snippet
    recommendedVideos
  };
};

export const getComments = async (id: string): Promise<Comment[]> => {
  try {
    const data = await fetchYouTube('commentThreads', {
      part: 'snippet',
      videoId: id,
      maxResults: '20',
      textFormat: 'html'
    });

    return data.items.map((item: any) => {
      const top = item.snippet.topLevelComment.snippet;
      return {
        commentId: item.id,
        author: top.authorDisplayName,
        authorThumbnails: [{ url: top.authorProfileImageUrl, width: 48, height: 48, quality: 'default' }],
        content: top.textDisplay,
        contentHtml: top.textDisplay,
        publishedText: timeAgo(top.publishedAt),
        likeCount: top.likeCount,
        authorIsChannelOwner: false // Not directly provided in this view
      };
    });
  } catch (e) {
    console.warn("Failed to load comments", e);
    return [];
  }
};

export const getVideosByIds = async (ids: string[]): Promise<Video[]> => {
    if (ids.length === 0) return [];
    // Max 50 ids per call
    const chunk = ids.slice(0, 50).join(',');
    const data = await fetchYouTube('videos', {
        part: 'snippet,contentDetails,statistics',
        id: chunk
    });
    return data.items.map(mapYouTubeVideo);
};

export const formatViews = (views: number): string => {
  if (!views) return "0";
  if (views >= 1000000) {
    return (views / 1000000).toFixed(1) + 'M';
  }
  if (views >= 1000) {
    return (views / 1000).toFixed(1) + 'K';
  }
  return views.toString();
};

export const formatDuration = (seconds: number): string => {
  if (!seconds) return "0:00";
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
};

export const getInstance = () => 'YouTube Official';
export const setInstance = () => {};
