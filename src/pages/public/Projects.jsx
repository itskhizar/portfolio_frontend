import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import api from '../../services/api';
import { unwrapList } from '../../utils/apiHelpers';

export const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest'); // newest, featured, likes
  const [lightboxUrl, setLightboxUrl] = useState(null);

  // Load persisted likes from localStorage
  const [likedProjects, setLikedProjects] = useState(() => {
    try { return JSON.parse(localStorage.getItem('liked_projects') || '{}'); }
    catch { return {}; }
  });

  useEffect(() => {
    api.get('/portfolio-projects')
      .then((res) => {
        setProjects(unwrapList(res).filter(p => p.is_published));
      })
      .catch((err) => {
        console.log('Projects catalog database fetch fallbacks:', err);
        setLoadError(true);
      })
      .finally(() => setLoading(false));
  }, []);

  const fallbackProjects = [
    {
      id: 'p1',
      title: 'Quantum Analytics v2',
      short_description: 'Real-time data processing engine with distributed microservices architecture and WebGL visualization layer.',
      category: 'SAAS',
      is_featured: true,
      likes_count: 1240,
      tech_stack: ['React', 'NestJS', 'Redis'],
      thumbnail_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCrUIS0yA_99eeQhfUERggcOtlYzYoVZ8Z9MC_Z7YL0wO9QWf_EXcMJhBBIVWp4rd-JovEHiHlP1rrdDstgNJIFfIeRoCdJ6B5oqdaHzHQI-vFML9CY1OHdN99dZDCFD4mzsSWdDD5P52hlrbvxFc_kpTHIvMgnYnrHI7Mt7c405OvSo1ODt2yQ1KvDK5rWk55y37Sx20118I8KgXAMeMoe_kpZR3lJgcTb-ARQuOjPG7EvpKUNW3-npOM9rZXcXdZ14AFsgpXD8kY8',
      created_at: '2025-11-10T12:00:00.000Z'
    },
    {
      id: 'p2',
      title: 'Nexus Gateway',
      short_description: 'High-throughput API orchestration layer designed for 99.99% uptime with automated circuit breaking.',
      category: 'API',
      is_featured: true,
      likes_count: 856,
      tech_stack: ['Go', 'gRPC', 'Docker'],
      thumbnail_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDo5cxJKG0gwKRjBvlmLHiuereHmYGnY9V_Ald5NA_oozvAmN6jaSEUk11CFeZphSu3_n6-MD2vFpBpA2swFO4vuzL2W37ZbeURGw8copt1A1bpQ1zgg6OoKPKQZcoM2qTKIVyfQYOeCrBz6XVIiC_9-0DPprFTN4YnNVGCiRE3qYyw1lJpLz0NQqSEVEldY9Vj0RxXTu8sTIfI3tHKB_QQyNfVj7GEBiGRit6FUQktd8L0QUeifmyU4tmKIY5NQ4P9t3pXEut95mky',
      created_at: '2025-08-15T12:00:00.000Z'
    },
    {
      id: 'p3',
      title: 'Core Health App',
      short_description: 'A performance-first mobile healthcare platform focusing on secure biometric synchronization.',
      category: 'MOBILE',
      is_featured: false,
      likes_count: 2105,
      tech_stack: ['Flutter', 'Firebase', 'Dart'],
      thumbnail_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCW1D-6rNqq2XTuH8vGBqxvy6lfr547q9gy8o7A4jsnw04Se14AVAikFbcbI5mg8HHOCvukyGoD8C2mFdNdANhvrNG-FMBa2OInrDayglUuF93P05H9KezPHgDOlantS18fUF9zeiI49vHoT-6HSM0N9gOXZD1wnY63DQUTx2_xpehv9sJgvOvuS0W01DKKF6MRAYkrWVTP8NzrwJJnO0V_YwYGeXujFwnJMaRGsaIwle734ppT4RT2cy0Kc_9BYaTwHLPPVuLfmb1E',
      created_at: '2025-06-20T12:00:00.000Z'
    },
    {
      id: 'p4',
      title: 'Titan Engine UI',
      short_description: 'Design system and front-end implementation for a heavy-industry logistics monitoring tool.',
      category: 'WEB',
      is_featured: false,
      likes_count: 432,
      tech_stack: ['Next.js', 'Tailwind', 'Framer'],
      thumbnail_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDhNf5r90cfDwM5EmezNqgYs0dTJPq-3biBzx0_YRO8YI76YMlGKHB8v8F0yfaRTK0IVdv2qPeR1inzSx0cT4Hf78yoFOQf-uGPvNzyFgthRVOYmW_fz1rU9u97laXdv4dRh5bjUxV1oQV9vjE3zHwSKfxRFvi0Wc8XbWOocyJYvJJnKgJKCB7Vx7anFbqD-ccC8w9lRLBibnUoW8s0CiJ-56f0NfCx5MwLsCWmXYQbIh0P_oZ6LH7rmUa2V2ScCBuwvsDo70D2IhZV',
      created_at: '2025-04-20T12:00:00.000Z'
    },
    {
      id: 'p5',
      title: 'Vault Security',
      short_description: 'End-to-end encrypted asset management platform with multi-signature authorization flows.',
      category: 'SAAS',
      is_featured: false,
      likes_count: 1892,
      tech_stack: ['Solidity', 'Node.js', 'PostgreSQL'],
      thumbnail_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuACzvAnQDjsI1fzW_YST1DbXGkB1B-3DdkyCWo7ThUfPbq2KBo4xu7UwT0CZApGEzw_T4_D8ULNqbDgIYxsI8A4XiDvrE59RUDtGcvmmnb5qlQZ7I1jfV8WJlP5VcuVL4yYQ8LtNkR1FEVecJUfsP9Oey2uYTTO-DNzAZD3UaZ8qZBsK_fyR_Y-7UZPm1FFdPsNnqeH3m968R1Y7RaqlVr54W7UGaCX3w3Ur46FT_p_sSIsjkPeFifnEbC7U9IE1Ea9UYVvXJbt2-3q',
      created_at: '2025-02-10T12:00:00.000Z'
    },
    {
      id: 'p6',
      title: 'Synapse Stream',
      short_description: 'Low-latency video streaming API with automated transcoding and global edge delivery.',
      category: 'API',
      is_featured: false,
      likes_count: 674,
      tech_stack: ['Rust', 'WebRTC', 'AWS'],
      thumbnail_url: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDeX8Ol2NXZAYCkNUtuyYwl7i6qoX9F3rtyFb-lSDsHK2pEYAQBqjTW5Zjdp2Zxk1S4VO9qReyk9YXwcyP2Bge-oDZ7Qi8VCQ1KMwUqzLANgPTfNADwc8KCyKqHBG_tX544gr8M3ru_8ImtDAL11fEXMqgk78OQ61MjPpfFtXe9OS3PNH6pxUKJ9kxr2XWk9EiB-jfngNdY3wLhFlKS4AZbBu19vROQJpecJQy5Ar9rWsj28HSdiiqKMvfjMElqcoptetSMmy_n0Q2M',
      created_at: '2024-12-05T12:00:00.000Z'
    }
  ];

  const displayedProjects = loadError ? fallbackProjects : projects;

  // Liked logic — optimistic update + localStorage persistence
  const handleLike = async (e, projectId) => {
    e.preventDefault();
    e.stopPropagation();
    if (likedProjects[projectId]) return;

    // Optimistic update
    setProjects(prev =>
      prev.map(p => (p.id === projectId ? { ...p, likes_count: (p.likes_count || 0) + 1 } : p))
    );
    const updatedLikes = { ...likedProjects, [projectId]: true };
    setLikedProjects(updatedLikes);
    try { localStorage.setItem('liked_projects', JSON.stringify(updatedLikes)); } catch { }

    try {
      await api.post(`/portfolio-projects/${projectId}/like`, {
        visitor_fingerprint: 'local-session-hash-visitor',
        fingerprint: 'local-session-hash-visitor'
      });
    } catch (err) {
      // 409 = already liked — fine; any other error: silently ignore (optimistic already applied)
      if (err?.response?.status !== 409) {
        console.warn('Like API error:', err?.response?.status);
      }
    }
  };

  // Filter & Search & Sort logic
  const filteredAndSorted = useMemo(() => {
    let result = [...displayedProjects];

    // Filter by search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      result = result.filter(p =>
        p.title.toLowerCase().includes(query) ||
        p.short_description.toLowerCase().includes(query) ||
        p.tech_stack?.some(t => t.toLowerCase().includes(query))
      );
    }

    // Filter by category
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // Sort
    if (sortBy === 'newest') {
      result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    } else if (sortBy === 'featured') {
      result.sort((a, b) => (b.is_featured ? 1 : 0) - (a.is_featured ? 1 : 0));
    } else if (sortBy === 'likes') {
      result.sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
    }

    return result;
  }, [displayedProjects, searchQuery, selectedCategory, sortBy]);

  const categoriesList = useMemo(() => {
    const cats = new Set(displayedProjects.map(p => p.category?.toUpperCase()));
    return ['All', ...cats];
  }, [displayedProjects]);

  return (
    <div className="bg-[#0c141f] min-h-screen text-[#dce3f3] selection:bg-[#0891B2]/30 custom-scrollbar relative z-10">
      {/* Background Matrix Grid */}
      <div className="fixed inset-0 dot-matrix pointer-events-none z-0"></div>

      <main className="relative z-10 pt-6 sm:pt-10 pb-16 px-6 md:px-12 max-w-[1200px] mx-auto">
        {/* Page Header */}
        <header className="mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#0891B2]/30 bg-[#0891B2]/10 mb-6">
            <span className="w-2 h-2 rounded-full bg-[#0891B2] animate-pulse"></span>
            <span className="font-mono text-[12px] text-[#0891B2] uppercase tracking-wider">Current Status: Open for Q4</span>
          </div>
          <h1 className="font-heading text-5xl md:text-6xl text-[#F1F5F9] mb-4 tracking-tight">My Projects</h1>
          <p className="text-[#94A3B8] text-lg max-w-2xl leading-relaxed">
            Explore a detailed catalog of high-performance web applications, scalable SaaS platforms, and robust API architectures engineered for technical excellence.
          </p>
        </header>

        {/* Filters & Search Controls */}
        <section className="mb-12 flex flex-col md:flex-row gap-6 items-center justify-between">
          <div className="flex flex-wrap gap-2 w-full md:w-auto select-none">
            {categoriesList.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 rounded-lg font-mono text-[12px] uppercase border transition-all duration-200 ${selectedCategory === cat
                  ? 'bg-[#0891B2] border-[#0891B2] text-[#0c141f] font-bold shadow-lg shadow-[#0891B2]/20'
                  : 'bg-[#232a36] border-[#3e484d] text-[#bdc8ce] hover:border-[#0891B2]/50'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex gap-4 w-full md:w-auto items-center">
            {/* Sort Dropdown */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-[#0F2236] border border-[#1E3A5F] rounded-lg px-4 py-3 font-mono text-[11px] text-[#bdc8ce] focus:outline-none focus:border-[#0891B2] transition"
            >
              <option value="newest">Newest First</option>
              <option value="featured">Featured First</option>
              <option value="likes">Most Liked</option>
            </select>

            {/* Search Input */}
            <div className="relative w-full md:max-w-xs group">
              <Search className="w-5 h-5 text-[#879298] absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-[#0891B2] transition-colors" />
              <input
                type="text"
                placeholder="Search architecture..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0c141f] border border-[#1E3A5F] rounded-lg pl-12 pr-4 py-3 font-mono text-sm text-[#F1F5F9] focus:outline-none focus:border-[#0891B2] focus:ring-1 focus:ring-[#0891B2]/30 transition-all placeholder:text-[#475569]"
              />
            </div>
          </div>
        </section>

        {/* Project Bento Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#0891B2] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredAndSorted.length > 0 ? (
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredAndSorted.map((project) => (
              <article key={project.id} className="glass-card rounded-2xl overflow-hidden group hover:border-[#0891B2] hover:shadow-[0_0_25px_rgba(8,145,178,0.3)] transition-all duration-300 flex flex-col justify-between">
                <div>
                  {/* Thumbnail — click to view full image */}
                  <div
                    className="relative overflow-hidden bg-[#070e19] flex items-center justify-center min-h-[190px] cursor-pointer group/img"
                    onClick={e => { e.preventDefault(); if (project.thumbnail_url) setLightboxUrl(project.thumbnail_url); }}
                  >
                    <img
                      alt={project.title}
                      className="w-full max-h-[230px] object-contain p-1 group-hover:scale-[1.02] transition-transform duration-500"
                      src={project.thumbnail_url || 'https://lh3.googleusercontent.com/aida-public/AB6AXuDYNd8L1AbI4eIAtJalCTQH0bEsKSap-Fjmt-98E4Gts8Qc5LeSh8vVoNpM4DEWHjoeitmlZtVcWYJhC03gQ6-CezwHi3oALdeh-xs1Pscks2zU41G4ZLYTTp8KcnrZ-CrDaVL6PDu99BObkeQnslBVhn6tpELxFo7N_rIonw6NmbCfdXpffcM5Zk3Xb-EXgdAPDLkwLPfNQQGps7ZitYi05_LS7kqOVlHHIlrr666YTxggWydkmVgmKWTttjskwUUhAOGzNun8096u'}
                    />
                    {project.thumbnail_url && (
                      <div className="absolute inset-0 bg-[#0c141f]/50 opacity-0 group-hover/img:opacity-100 flex items-center justify-center transition-opacity">
                        <span className="text-[10px] font-bold text-white bg-[#0c141f]/90 border border-[#3e484d] px-2.5 py-1.5 rounded-lg">🔍 View</span>
                      </div>
                    )}
                    <div className="absolute top-3 left-3">
                      <span className="px-3 py-1 bg-[#0c141f]/80 backdrop-blur-md rounded-lg font-mono text-[10px] text-[#0891B2] border border-[#0891B2]/30 uppercase">
                        {project.category}
                      </span>
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="font-heading text-xl text-[#F1F5F9] mb-2 group-hover:text-[#0891B2] transition-colors">
                      {project.title}
                    </h3>
                    <p className="text-sm text-[#bdc8ce] mb-6 line-clamp-2 leading-relaxed">
                      {project.short_description}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-2">
                      {project.tech_stack?.slice(0, 3).map((tech, index) => (
                        <span key={index} className="px-2.5 py-1 bg-[#232a36] rounded font-mono text-[10px] text-[#bdc8ce] border border-[#1E3A5F]">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-6 pt-0 border-t border-[#1E3A5F]/50 mt-4 flex justify-between items-center">
                  <button
                    onClick={(e) => handleLike(e, project.id)}
                    className={`flex items-center gap-1 text-xs font-mono transition-colors hover:text-rose-400 ${likedProjects[project.id] ? 'text-rose-400' : 'text-[#bdc8ce]'}`}
                  >
                    <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: likedProjects[project.id] ? "'FILL' 1" : "'FILL' 0" }}>favorite</span> {project.likes_count || 0}
                  </button>
                  <Link className="font-mono text-[12px] text-[#0891B2] flex items-center gap-1 group/link" to={`/projects/${project.id}`}>
                    View details
                    <span className="material-symbols-outlined text-sm group-hover/link:translate-x-1 transition-transform">arrow_forward</span>
                  </Link>
                </div>
              </article>
            ))}
          </section>
        ) : (
          <div className="text-center p-16 border border-dashed border-[#1E3A5F] rounded-2xl text-slate-500 bg-[#0F2236]/20 max-w-xl mx-auto my-12">
            <span className="material-symbols-outlined text-4xl text-[#1E3A5F] mb-4">search</span>
            <h3 className="text-md font-bold text-[#F1F5F9]">No Projects Found</h3>
            <p className="text-xs text-[#bdc8ce] opacity-75 mt-1">
              There are no published portfolio entries matching the parameters "{searchQuery}".
            </p>
            <button
              onClick={() => { setSearchQuery(''); setSelectedCategory('All'); }}
              className="mt-4 text-[#0891B2] text-xs font-bold hover:underline"
            >
              Clear filters and search
            </button>
          </div>
        )}

        {/* Pagination */}
        <div className="mt-20 flex justify-center items-center gap-4 relative z-10 select-none">
          <button className="w-10 h-10 rounded-full border border-[#1E3A5F] flex items-center justify-center text-[#bdc8ce] hover:border-[#0891B2] hover:text-[#0891B2] transition-all">
            <span className="material-symbols-outlined">chevron_left</span>
          </button>
          <div className="flex gap-2">
            <button className="w-10 h-10 rounded-full bg-[#0891B2] text-[#0c141f] font-mono font-bold">1</button>
            <button className="w-10 h-10 rounded-full border border-[#1E3A5F] text-[#bdc8ce] font-mono hover:border-[#0891B2] hover:text-[#0891B2] transition-all">2</button>
            <button className="w-10 h-10 rounded-full border border-[#1E3A5F] text-[#bdc8ce] font-mono hover:border-[#0891B2] hover:text-[#0891B2] transition-all">3</button>
          </div>
          <button className="w-10 h-10 rounded-full border border-[#1E3A5F] flex items-center justify-center text-[#bdc8ce] hover:border-[#0891B2] hover:text-[#0891B2] transition-all">
            <span className="material-symbols-outlined">chevron_right</span>
          </button>
        </div>
      </main>

      {/* ── LIGHTBOX ── */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[9999] bg-[#0c141f]/96 flex items-center justify-center p-4 sm:p-8 cursor-zoom-out"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            onClick={() => setLightboxUrl(null)}
            className="absolute top-6 right-6 p-2.5 text-[#bdc8ce] hover:text-white rounded-xl bg-[#19202c] border border-[#3e484d] transition z-10"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-6xl w-full max-h-[90vh] flex items-center justify-center" onClick={e => e.stopPropagation()}>
            <img
              src={lightboxUrl}
              alt="Project Screenshot"
              className="max-w-full max-h-[85vh] object-contain rounded-2xl shadow-2xl border border-[#3e484d] bg-[#070e19]"
            />
          </div>
        </div>
      )}
    </div>
  );
};
