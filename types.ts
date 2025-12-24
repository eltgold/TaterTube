export interface VideoThumbnail {
  quality: string;
  url: string;
  width: number;
  height: number;
}

export interface Video {
  type: 'video' | 'short';
  title: string;
  videoId: string;
  author: string;
  authorId: string;
  authorUrl: string;
  authorAvatar?: string;
  videoThumbnails: VideoThumbnail[];
  description: string;
  descriptionHtml: string;
  viewCount: number;
  published: number;
  publishedText: string;
  lengthSeconds: number;
  liveNow: boolean;
  premium: boolean;
  isUpcoming: boolean;
}

export interface VideoDetail extends Video {
  keywords: string[];
  subCountText: string;
  likeCount: number;
  genre: string;
  isFamilyFriendly: boolean;
  allowedRegions: string[];
  recommendedVideos: Video[];
}

export interface Comment {
  author: string;
  authorThumbnails: VideoThumbnail[];
  content: string;
  contentHtml: string;
  publishedText: string;
  likeCount: number;
  commentId: string;
  authorIsChannelOwner: boolean;
}

export interface SearchResponse {
  items: Video[];
  nextPageToken?: string;
}

export interface InvidiousInstance {
  uri: string;
  type: string;
  cors: boolean;
  api: boolean;
}