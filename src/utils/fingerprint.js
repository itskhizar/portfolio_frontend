export function getVisitorFingerprint() {
  try {
    let fp = localStorage.getItem('visitor_fingerprint');
    if (!fp) {
      fp = 'fp_' + Math.random().toString(36).substring(2) + '_' + Date.now();
      localStorage.setItem('visitor_fingerprint', fp);
    }
    return fp;
  } catch {
    return 'fp_fallback_' + Date.now();
  }
}

export function getLikedProjects() {
  try {
    return JSON.parse(localStorage.getItem('liked_projects') || '{}');
  } catch {
    return {};
  }
}

export function setProjectLiked(projectId) {
  try {
    const current = getLikedProjects();
    current[projectId] = true;
    localStorage.setItem('liked_projects', JSON.stringify(current));
  } catch {}
}
