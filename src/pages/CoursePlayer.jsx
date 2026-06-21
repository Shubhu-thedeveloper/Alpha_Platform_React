import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getAllVideos, getStreamUrl } from '../api/videos';

// ── Helpers ────────────────────────────────────────────────────────────────────
const getYoutubeEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const urlObj = new URL(url);
    let videoId = '';
    if (urlObj.hostname.includes('youtube.com')) {
      videoId = urlObj.searchParams.get('v');
    } else if (urlObj.hostname.includes('youtu.be')) {
      videoId = urlObj.pathname.slice(1);
    }
    return videoId ? `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0` : null;
  } catch {
    return null;
  }
};

const getDriveEmbedUrl = (url) => {
  if (!url) return null;
  try {
    const urlObj = new URL(url);
    if (urlObj.hostname.includes('drive.google.com')) {
      // Handle https://drive.google.com/file/d/FILE_ID/view
      const match = urlObj.pathname.match(/\/file\/d\/([^\/]+)/);
      if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
      }
      // Handle https://drive.google.com/open?id=FILE_ID
      const id = urlObj.searchParams.get('id');
      if (id) {
        return `https://drive.google.com/file/d/${id}/preview`;
      }
    }
    return null;
  } catch {
    return null;
  }
};

// ── Icons ──────────────────────────────────────────────────────────────────────
const IconChevron = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);
const IconPlay = ({ size = 10 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
    <polygon points="5 3 19 12 5 21 5 3"/>
  </svg>
);
const IconCheck = ({ size = 10 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);
const IconMenu = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>
  </svg>
);
const IconFilePdf = ({ size = 10 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
    <polyline points="14 2 14 8 20 8"></polyline>
    <line x1="16" y1="13" x2="8" y2="13"></line>
    <line x1="16" y1="17" x2="8" y2="17"></line>
    <polyline points="10 9 9 9 8 9"></polyline>
  </svg>
);
const IconVideoOff = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M16 16v1a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2m5.66 0H14a2 2 0 0 1 2 2v3.34"/>
    <path d="M23 7l-7 5 7 5V7z"/>
    <line x1="1" y1="1" x2="23" y2="23"/>
  </svg>
);

// ── Sidebar ────────────────────────────────────────────────────────────────────
function Sidebar({ topics, flatVideos, currentVideo, onSelectVideo, sidebarOpen, completedIds }) {
  const [openTopics, setOpenTopics] = useState({});
  const navigate = useNavigate();

  // Auto-open the topic of the currently playing video
  useEffect(() => {
    if (currentVideo) {
      setOpenTopics((prev) => ({ ...prev, [currentVideo.topic_slug]: true }));
    }
  }, [currentVideo]);

  const toggleTopic = (slug) =>
    setOpenTopics((prev) => ({ ...prev, [slug]: !prev[slug] }));

  return (
    <aside className={`sidebar${sidebarOpen ? '' : ' collapsed'}`}>
      <div className="sidebar-top">
        <button className="sidebar-back" onClick={() => navigate('/courses')}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6"/>
          </svg>
          Back to course page
        </button>
        <div className="sidebar-course-title">Alpha DSA — Batch 5.0</div>
      </div>

      <div className="sidebar-list">
        {topics.map((topic) => {
          const videos = flatVideos.filter((v) => v.topic_slug === topic.topic_slug);
          const isOpen = !!openTopics[topic.topic_slug];
          const isActiveTopic = currentVideo?.topic_slug === topic.topic_slug;

          return (
            <div key={topic.topic_slug} className="topic-item">
              <div
                id={`topic-${topic.topic_slug}`}
                className={`topic-header${isActiveTopic ? ' active-topic' : ''}`}
                onClick={() => toggleTopic(topic.topic_slug)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && toggleTopic(topic.topic_slug)}
              >
                <span className="topic-header-name">{topic.topic}</span>
                <span className={`topic-chevron${isOpen ? ' open' : ''}`}>
                  <IconChevron />
                </span>
              </div>

              <div className={`topic-videos${isOpen ? ' open' : ''}`}>
                {videos.map((video) => {
                  const isActive = currentVideo?.video_id === video.video_id;
                  const isDone = completedIds.has(video.video_id);
                  return (
                    <div
                      key={video.video_id}
                      id={`video-item-${video.video_id}`}
                      className={`video-item${isActive ? ' active' : ''}${isDone && !isActive ? ' completed' : ''}`}
                      onClick={() => onSelectVideo(video)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => e.key === 'Enter' && onSelectVideo(video)}
                    >
                      <div className="video-play-icon">
                        {isDone && !isActive
                          ? <IconCheck />
                          : (video.file_type === 'pdf' ? <IconFilePdf /> : <IconPlay />)}
                      </div>
                      <div className="video-info">
                        <div className="video-item-name">{video.video_name}</div>
                        <div className="video-item-type">{video.file_type || 'video'}</div>
                      </div>
                      {video.duration && (
                        <span className="video-item-duration">{video.duration}</span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

// ── Course Player Page ─────────────────────────────────────────────────────────
export default function CoursePlayer() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const videoRef = useRef(null);

  const [flatVideos, setFlatVideos] = useState([]);
  const [topics, setTopics] = useState([]);
  const [currentVideo, setCurrentVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [completedIds, setCompletedIds] = useState(() => {
    try {
      const stored = localStorage.getItem('alpha_completed');
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch { return new Set(); }
  });

  // Load all videos once
  useEffect(() => {
    if (!token) return;
    getAllVideos(token)
      .then((videos) => {
        setFlatVideos(videos);
        // Build unique ordered topic list
        const seen = new Set();
        const topicList = [];
        for (const v of videos) {
          if (!seen.has(v.topic_slug)) {
            seen.add(v.topic_slug);
            topicList.push({ topic: v.topic, topic_slug: v.topic_slug });
          }
        }
        setTopics(topicList);
        // Auto-select first video
        if (videos.length > 0) setCurrentVideo(videos[0]);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [token]);

  // Mark video completed when it ends
  const handleVideoEnded = useCallback(() => {
    if (!currentVideo) return;
    setCompletedIds((prev) => {
      const next = new Set(prev);
      next.add(currentVideo.video_id);
      localStorage.setItem('alpha_completed', JSON.stringify([...next]));
      return next;
    });
    // Auto-advance to next video
    const idx = flatVideos.findIndex((v) => v.video_id === currentVideo.video_id);
    if (idx < flatVideos.length - 1) setCurrentVideo(flatVideos[idx + 1]);
  }, [currentVideo, flatVideos]);

  const currentIdx = useMemo(
    () => flatVideos.findIndex((v) => v.video_id === currentVideo?.video_id),
    [flatVideos, currentVideo]
  );

  const goNext = () => {
    if (currentIdx < flatVideos.length - 1) setCurrentVideo(flatVideos[currentIdx + 1]);
  };
  const goPrev = () => {
    if (currentIdx > 0) setCurrentVideo(flatVideos[currentIdx - 1]);
  };

  const handleSelectVideo = (video) => {
    setCurrentVideo(video);
    if (videoRef.current) videoRef.current.load();
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="spinner" />
        <span style={{ color: 'var(--text-muted)', fontSize: 'var(--font-sm)' }}>
          Loading course content…
        </span>
      </div>
    );
  }

  const streamUrl = currentVideo ? getStreamUrl(currentVideo.video_id, token) : null;

  return (
    <div className="player-layout">
      {/* Sidebar */}
      <Sidebar
        topics={topics}
        flatVideos={flatVideos}
        currentVideo={currentVideo}
        onSelectVideo={handleSelectVideo}
        sidebarOpen={sidebarOpen}
        completedIds={completedIds}
      />

      {/* Main Player */}
      <div className="player-main">
        {/* Top Bar */}
        <div className="player-topbar">
          <button
            id="toggle-sidebar-btn"
            className="toggle-sidebar-btn"
            onClick={() => setSidebarOpen((v) => !v)}
            title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
          >
            <IconMenu />
          </button>

          <div className="player-nav-btns">
            <button
              id="prev-video-btn"
              className="nav-btn"
              onClick={goPrev}
              disabled={currentIdx <= 0}
            >
              ‹ previous
            </button>
            <button
              id="next-video-btn"
              className="nav-btn"
              onClick={goNext}
              disabled={currentIdx >= flatVideos.length - 1}
            >
              next ›
            </button>
          </div>

          <span className="player-user-email">{user?.email}</span>
        </div>

        {/* Video + Info */}
        <div className="player-video-wrap">
          <div className="video-container">
            {streamUrl ? (
              currentVideo.file_type === 'pdf' ? (
                <iframe
                  src={streamUrl}
                  title={currentVideo.video_name}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                />
              ) : getYoutubeEmbedUrl(currentVideo.video_url) ? (
                <iframe
                  src={getYoutubeEmbedUrl(currentVideo.video_url)}
                  title={currentVideo.video_name}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : getDriveEmbedUrl(currentVideo.video_url) ? (
                <iframe
                  src={getDriveEmbedUrl(currentVideo.video_url)}
                  title={currentVideo.video_name}
                  style={{ width: '100%', height: '100%', border: 'none' }}
                  allow="autoplay"
                  allowFullScreen
                />
              ) : (
                <video
                  ref={videoRef}
                  key={currentVideo?.video_id}
                  controls
                  autoPlay
                  onEnded={handleVideoEnded}
                  style={{ width: '100%', height: '100%' }}
                >
                  <source src={streamUrl} type="video/mp4" />
                  Your browser does not support video playback.
                </video>
              )
            ) : (
              <div className="video-placeholder">
                <div className="video-placeholder-icon">
                  <IconVideoOff />
                </div>
                <div className="video-placeholder-title">Select a video to start</div>
                <div className="video-placeholder-sub">
                  Choose a topic from the sidebar to begin learning
                </div>
              </div>
            )}
          </div>

          {currentVideo && (
            <div className="video-info-bar">
              <div className="video-info-topic">{currentVideo.topic}</div>
              <div className="video-info-name">{currentVideo.video_name}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
