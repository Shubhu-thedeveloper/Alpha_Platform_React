import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const COURSES = [
  {
    id: 'alpha-dsa',
    tag: 'DSA + Placement',
    title: 'Alpha Batch 5.0',
    desc: 'Complete Data Structures & Algorithms course with placement preparation. From basics to advanced.',
    topics: 48,
    videos: '300+',
    progress: 2,
    badge: 'α',
    badgeSub: 'BATCH 5.0',
  },
];

export default function CoursesPage() {
  const { user, logoutUser } = useAuth();
  const navigate = useNavigate();

  const getInitial = (name) => (name ? name[0].toUpperCase() : 'U');

  return (
    <div className="courses-page">
      {/* Nav */}
      <nav className="courses-nav">
        <div className="nav-logo">
          <div className="nav-logo-dot" />
          Alpha Platform
        </div>
        <div className="nav-user">
          <span className="nav-user-name">{user?.email}</span>
          <div className="nav-avatar" title={user?.name}>
            {getInitial(user?.name)}
          </div>
          <button id="logout-btn" className="btn-logout" onClick={logoutUser}>
            Logout
          </button>
        </div>
      </nav>

      {/* Main */}
      <main className="courses-main">
        <div className="courses-header">
          <p className="courses-greeting">👋 Hello, {user?.name?.split(' ')[0] || 'Learner'}</p>
          <h1 className="courses-title">
            My <span>Courses</span>
          </h1>
          <p className="courses-subtitle">Continue where you left off</p>
        </div>

        <div className="courses-section-title">Enrolled</div>

        <div className="courses-grid">
          {COURSES.map((course, i) => (
            <div
              key={course.id}
              id={`course-card-${course.id}`}
              className="course-card"
              onClick={() => navigate(`/course/${course.id}`)}
              style={{ animationDelay: `${i * 80}ms` }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && navigate(`/course/${course.id}`)}
            >
              {/* Banner */}
              <div className="course-card-banner">
                <div className="course-banner-text">
                  <div className="course-banner-badge">{course.badge}</div>
                  <div className="course-banner-sub">{course.badgeSub}</div>
                </div>
              </div>

              {/* Body */}
              <div className="course-card-body">
                <span className="course-card-tag">{course.tag}</span>
                <h2 className="course-card-title">{course.title}</h2>
                <p className="course-card-desc">{course.desc}</p>
                <div className="course-card-meta">
                  <span className="course-meta-item">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
                      <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
                    </svg>
                    {course.topics} Topics
                  </span>
                  <span className="course-meta-item">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
                    </svg>
                    {course.videos} Videos
                  </span>
                </div>
              </div>

              {/* Footer */}
              <div className="course-card-footer" style={{ justifyContent: 'flex-end' }}>
                <button className="btn-continue" id={`continue-btn-${course.id}`}>
                  Continue →
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
