/**
 * Videos API Service
 *
 * All video data is fetched from the backend which resolves
 * video_location (local path) for streaming.
 *
 * Future URN migration: when video_url is populated with a URN/remote URL,
 * the backend resolveVideoPath() function handles the switch transparently —
 * no changes needed here.
 */

const API_URL = import.meta.env.VITE_API_URL || '';
const BASE_URL = `${API_URL}/api/videos`;

function authHeaders(token) {
  return { Authorization: `Bearer ${token}` };
}

/** Fetch all videos grouped by topic (for sidebar) */
export async function getAllVideos(token) {
  const res = await fetch(`${BASE_URL}/all`, {
    headers: authHeaders(token),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch videos.');
  return data.videos; // array of { video_id, video_name, topic, topic_slug, order, duration }
}

/** Fetch all topics with video counts */
export async function getTopics(token) {
  const res = await fetch(`${BASE_URL}/topics`, {
    headers: authHeaders(token),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Failed to fetch topics.');
  return data.topics;
}

/** Get stream URL for a video — used as <video src="..."> */
export function getStreamUrl(videoId, token) {
  // Token passed as query param so <video> tag can use it directly
  return `${API_URL}/api/videos/stream/${videoId}?token=${token}`;
}
