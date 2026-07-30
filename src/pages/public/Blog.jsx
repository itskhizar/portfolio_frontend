import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Calendar, Eye, ArrowRight, BookOpen, Layers } from 'lucide-react';
import api from '../../services/api';
import { useSEO } from '../../hooks/useSEO';

const DEFAULT_COVER_IMAGES = [
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1504639725590-34d0984388bd?auto=format&fit=crop&w=1200&q=80',
];

const CATEGORY_COLORS = {
  'Software Development': 'from-blue-900/40 to-cyan-900/20',
  'Artificial Intelligence': 'from-purple-900/40 to-pink-900/20',
  'Web Development': 'from-cyan-900/40 to-blue-900/20',
  'Backend Engineering': 'from-green-900/40 to-emerald-900/20',
  'Frontend Engineering': 'from-orange-900/40 to-yellow-900/20',
  'Mobile Development': 'from-indigo-900/40 to-purple-900/20',
  'Cloud & DevOps': 'from-slate-800/60 to-gray-900/20',
  'Cybersecurity': 'from-red-900/40 to-pink-900/20',
  'Databases': 'from-yellow-900/40 to-orange-900/20',
  'Technology Insights': 'from-teal-900/40 to-cyan-900/20',
  'Project Case Studies': 'from-violet-900/40 to-purple-900/20',
  'Career & Freelancing': 'from-emerald-900/40 to-green-900/20',
  'Business Technology': 'from-blue-900/40 to-indigo-900/20',
  'UI/UX Design': 'from-pink-900/40 to-rose-900/20',
  'Programming Tutorials': 'from-cyan-900/40 to-teal-900/20',
};

export const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [allCategories, setAllCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PER_PAGE = 9;

  useSEO({
    title: 'Technical Blog | Khizar Ahmad – Software Engineer & Developer',
    description: 'In-depth software development tutorials, AI insights, NestJS, React, PostgreSQL, SaaS architecture, and case studies by Khizar Ahmad from Pakistan.',
    canonical: 'https://www.khizarahmad.com/blog',
    type: 'website',
  });

  useEffect(() => {
    api.get('/blog-posts?publishedOnly=true')
      .then(res => {
        const raw = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        const published = raw.filter(p => p.is_published !== false);
        setPosts(published);

        // Build category list from ACTUAL data — only show tabs that have articles
        const cats = new Set();
        published.forEach(p => { if (p.category && p.category.trim()) cats.add(p.category.trim()); });
        setAllCategories(['All', ...Array.from(cats)]);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const fallbackPosts = [
    {
      id: 'f1', title: 'How I Built a Modern Full-Stack Portfolio with React, NestJS & PostgreSQL',
      slug: 'build-full-stack-portfolio-react-nestjs-postgresql',
      category: 'Project Case Studies', excerpt: 'Learn how I built a full-stack portfolio website with React, NestJS, PostgreSQL, and a custom CMS.',
      tags: ['React', 'NestJS', 'PostgreSQL'], cover_image_url: DEFAULT_COVER_IMAGES[0], views_count: 1250, published_at: new Date().toISOString(), is_published: true
    },
    {
      id: 'f2', title: 'Building Scalable Multi-Tenant SaaS with NestJS & PostgreSQL',
      slug: 'nestjs-saas-architecture', category: 'Backend Engineering',
      excerpt: 'Deep dive into tenant isolation, schema partitioning, and row-level security in PostgreSQL.',
      tags: ['NestJS', 'PostgreSQL', 'SaaS'], cover_image_url: DEFAULT_COVER_IMAGES[1], views_count: 1420, published_at: '2026-04-15T12:00:00Z', is_published: true
    },
    {
      id: 'f3', title: 'React State Management: Context vs Zustand vs Redux Toolkit',
      slug: 'react-state-management-comparison', category: 'Frontend Engineering',
      excerpt: 'Comparing three dominant state management patterns in modern React with real benchmarks.',
      tags: ['React', 'TypeScript', 'Performance'], cover_image_url: DEFAULT_COVER_IMAGES[2], views_count: 892, published_at: '2026-03-10T12:00:00Z', is_published: true
    },
    {
      id: 'f4', title: 'How AI is Changing Software Development in 2026',
      slug: 'ai-changing-software-development-2026', category: 'Artificial Intelligence',
      excerpt: 'An in-depth look at how ChatGPT, Claude, Cursor, and AI tools are transforming how developers write code.',
      tags: ['AI', 'ChatGPT', 'Development'], cover_image_url: DEFAULT_COVER_IMAGES[3], views_count: 765, published_at: '2026-05-01T12:00:00Z', is_published: true
    },
    {
      id: 'f5', title: 'PostgreSQL Indexing Strategies for High-Volume REST APIs',
      slug: 'postgresql-indexing-strategies', category: 'Databases',
      excerpt: 'Practical B-tree, GiST, and partial index techniques that reduce database query latency at scale.',
      tags: ['PostgreSQL', 'Database', 'Performance'], cover_image_url: DEFAULT_COVER_IMAGES[4], views_count: 654, published_at: '2026-02-20T12:00:00Z', is_published: true
    },
    {
      id: 'f6', title: 'How to Become a Freelance Full-Stack Developer in 2026',
      slug: 'become-freelance-fullstack-developer-2026', category: 'Career & Freelancing',
      excerpt: 'A complete guide on building your portfolio, finding clients, and earning as a full-stack developer freelancer.',
      tags: ['Freelancing', 'Career', 'Portfolio'], cover_image_url: DEFAULT_COVER_IMAGES[5], views_count: 532, published_at: '2026-01-10T12:00:00Z', is_published: true
    },
  ];

  // Use real posts if loaded, otherwise show fallbacks for empty state
  const displayedPosts = posts.length > 0 ? posts : fallbackPosts;
  // Only show category tabs from REAL API data — if no posts loaded yet, show 'All' only
  const displayCategories = allCategories.length > 0 ? allCategories : ['All'];

  const filtered = activeCategory === 'All'
    ? displayedPosts
    // Normalize both sides to trim whitespace for reliable matching
    : displayedPosts.filter(p => (p.category || '').trim() === activeCategory.trim());

  const paginated = filtered.slice(0, page * PER_PAGE);
  const hasMore = paginated.length < filtered.length;

  return (
    <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] pt-6 sm:pt-10 pb-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-col items-start gap-3 mb-12">
          <div className="text-xs font-bold text-[#22D3EE] tracking-widest uppercase flex items-center gap-1.5 px-3 py-1 bg-[#22D3EE]/10 border border-[#22D3EE]/20 rounded-full">
            <Sparkles className="w-3.5 h-3.5" /> Engineering Journal
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">
            Articles & Technical Insights
          </h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            Software development tutorials, AI insights, SaaS architecture case studies, and technology perspectives by
            <strong className="text-slate-300"> Khizar Ahmad</strong>.
          </p>
        </div>

        {/* Category Filter — scrollable */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-10 scrollbar-none select-none">
          {displayCategories.map(cat => (
            <button
              key={cat}
              onClick={() => { setActiveCategory(cat); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wide border transition-all whitespace-nowrap ${
                activeCategory === cat
                  ? 'bg-[#132237] border-[#22D3EE]/50 text-[#22D3EE] shadow-[0_0_15px_rgba(34,211,238,0.1)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {cat === 'All' ? <span className="flex items-center gap-1.5"><Layers className="w-3 h-3" /> All Articles</span> : cat}
            </button>
          ))}
        </div>

        {/* Blog Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#22D3EE] border-t-transparent rounded-full animate-spin" />
          </div>
        ) : paginated.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {paginated.map((post, idx) => {
                const coverImg = post.cover_image_url || post.cover_image || post.image_url || post.thumbnail_url || post.featured_image || DEFAULT_COVER_IMAGES[idx % DEFAULT_COVER_IMAGES.length];
                const postTags = Array.isArray(post.tags) ? post.tags : (post.tags ? [post.tags] : []);
                const bgGradient = CATEGORY_COLORS[post.category] || 'from-[#0B1524] to-[#132237]';

                return (
                  <Link
                    key={post.id || post.slug}
                    to={`/blog/${post.slug}`}
                    className="rounded-2xl border border-slate-800/80 bg-[#0B1524]/60 overflow-hidden hover:border-[#22D3EE]/40 hover:shadow-[0_8px_40px_rgba(34,211,238,0.07)] transition-all duration-500 group flex flex-col"
                  >
                    {/* Cover Image */}
                    <div className={`aspect-[16/10] bg-gradient-to-tr ${bgGradient} relative overflow-hidden`}>
                      <img
                        src={coverImg}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-700 brightness-90 group-hover:brightness-100"
                        loading="lazy"
                        onError={e => {
                          // On error, swap to a safe fallback instead of hiding
                          e.target.onerror = null;
                          e.target.src = DEFAULT_COVER_IMAGES[idx % DEFAULT_COVER_IMAGES.length];
                        }}
                      />
                      {post.category && (
                        <div className="absolute top-3 left-3 px-2.5 py-1 bg-[#060D18]/80 backdrop-blur-md border border-[#22D3EE]/30 rounded-lg text-[10px] font-bold uppercase tracking-wider text-[#22D3EE] max-w-[180px] truncate">
                          {post.category}
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex flex-col flex-grow gap-3">
                      {/* Tags */}
                      <div className="flex flex-wrap gap-1.5">
                        {postTags.slice(0, 3).map(tag => (
                          <span key={tag} className="text-[10px] font-bold bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/20 px-2 py-0.5 rounded-md uppercase tracking-wider">
                            {tag}
                          </span>
                        ))}
                      </div>

                      <h2 className="text-lg font-extrabold text-slate-100 group-hover:text-[#22D3EE] transition leading-snug">
                        {post.title}
                      </h2>
                      <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 flex-grow">{post.excerpt}</p>

                      <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-800/60 text-xs text-slate-500 font-semibold">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#22D3EE]" />
                          {new Date(post.published_at || post.created_at || Date.now()).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                        </span>
                        {post.views_count > 0 && (
                          <span className="flex items-center gap-1.5">
                            <Eye className="w-3.5 h-3.5" />
                            {post.views_count.toLocaleString()} views
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="px-6 pb-5 text-xs font-bold text-[#22D3EE] flex items-center gap-1 group-hover:gap-2.5 transition-all">
                      Read Full Article <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </Link>
                );
              })}
            </div>

            {hasMore && (
              <div className="text-center">
                <button
                  onClick={() => setPage(p => p + 1)}
                  className="px-8 py-3 rounded-xl border border-slate-700 bg-slate-900/80 text-sm font-bold text-slate-300 hover:text-white hover:border-[#22D3EE] transition"
                >
                  Load More Articles
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center p-16 border border-dashed border-slate-800 rounded-2xl text-slate-500 bg-[#0B1524]/20">
            <BookOpen className="w-10 h-10 text-slate-600 mx-auto mb-3" />
            <p className="text-md font-bold text-slate-300">No articles found in this category.</p>
            <button onClick={() => setActiveCategory('All')} className="mt-4 text-xs text-[#22D3EE] hover:underline font-bold">
              Show All Articles
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
