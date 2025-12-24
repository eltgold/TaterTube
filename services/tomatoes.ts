export interface TomatoStore {
    videoIds: string[];
    channelIds: string[];
}

const STORAGE_KEY = 'remix_tube_tomatoes';

const getStorage = (): TomatoStore => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return { videoIds: [], channelIds: [] };
    try {
        return JSON.parse(stored);
    } catch {
        return { videoIds: [], channelIds: [] };
    }
};

const saveStorage = (data: TomatoStore) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
};

export const addTomatoVideo = (videoId: string) => {
    const data = getStorage();
    if (!data.videoIds.includes(videoId)) {
        data.videoIds.push(videoId);
        saveStorage(data);
    }
};

export const addTomatoChannel = (channelId: string) => {
    const data = getStorage();
    if (!data.channelIds.includes(channelId)) {
        data.channelIds.push(channelId);
        saveStorage(data);
    }
};

export const removeTomatoVideo = (videoId: string) => {
    const data = getStorage();
    data.videoIds = data.videoIds.filter(id => id !== videoId);
    saveStorage(data);
};

export const removeTomatoChannel = (channelId: string) => {
    const data = getStorage();
    data.channelIds = data.channelIds.filter(id => id !== channelId);
    saveStorage(data);
};

export const isTomato = (videoId: string, channelId: string): boolean => {
    const data = getStorage();
    return data.videoIds.includes(videoId) || data.channelIds.includes(channelId);
};

export const getTomatoes = (): TomatoStore => {
    return getStorage();
};