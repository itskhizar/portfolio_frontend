import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Calendar, Eye, ArrowRight, Tag, BookOpen } from 'lucide-react';
import api from '../../services/api';
import { useSEO } from '../../hooks/useSEO';

const DEFAULT_COVER_IMAGES = [
  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80'
];

export const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [activeTag, setActiveTag] = useState('All');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PER_PAGE = 9;

  useSEO({
    title: 'Technical Blog & Case Studies | Khizar Ahmad – Software Engineer',
    description: 'Deep-dives into React, NestJS, PostgreSQL, SaaS architecture, web performance, and software engineering tutorials by Khizar Ahmad.',
    canonical: 'https://www.khizarahmad.com/blog',
    type: 'website'
  });

  useEffect(() => {
    api.get('/blog-posts')
      .then(res => {
        const raw = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        // Match either is_published === true or published status
        const published = raw.filter(p => p.is_published !== false);
        setPosts(published);

        const tags = new Set();
        published.forEach(p => {
          if (Array.isArray(p.tags)) p.tags.forEach(t => tags.add(t));
          else if (typeof p.tags === 'string' && p.tags) tags.add(p.tags);
        });
        setAllTags(['All', ...Array.from(tags)]);
      })
      .catch(err => console.log('Blog API fetch notice:', err))
      .finally(() => setLoading(false));
  }, []);

  const fallbackPosts = [
    {
      id: 'b-fullstack',
      title: 'How I Built a Modern Full-Stack Portfolio Website with React, NestJS & PostgreSQL',
      slug: 'build-full-stack-portfolio-react-nestjs-postgresql',
      excerpt: 'Learn how I built a modern full-stack portfolio website using React, NestJS, PostgreSQL, and Tailwind CSS with a built-in CMS, project management, client portal, blog system, and scalable backend architecture.',
      tags: ['React', 'NestJS', 'PostgreSQL', 'Portfolio', 'Full Stack'],
      cover_image_url: DEFAULT_COVER_IMAGES[0],
      views_count: 1250,
      published_at: new Date().toISOString(),
      is_published: true
    },
    {
      id: 'b1',
      title: 'Building Scalable Multi-Tenant SaaS with NestJS & PostgreSQL',
      slug: 'nestjs-saas-architecture',
      excerpt: 'A deep dive into designing tenant isolation, schema partitioning, and row-level security in PostgreSQL for enterprise multi-tenant applications.',
      tags: ['NestJS', 'PostgreSQL', 'Architecture', 'SaaS'],
      cover_image_url: DEFAULT_COVER_IMAGES[1],
      views_count: 1420,
      published_at: '2026-04-15T12:00:00Z',
      is_published: true
    },
    {
      id: 'b2',
      title: 'React State Management: Context vs Zustand vs Redux Toolkit',
      slug: 'react-state-management-comparison',
      excerpt: 'Comparing the three dominant state management patterns in modern React applications with real performance benchmarks and use-case recommendations.',
      tags: ['React', 'Frontend', 'TypeScript', 'Performance'],
      cover_image_url: DEFAULT_COVER_IMAGES[2],
      views_count: 892,
      published_at: '2026-03-10T12:00:00Z',
      is_published: true
    },
    {
      id: 'b3',
      title: 'PostgreSQL Indexing Strategies for High-Volume REST APIs',
      slug: 'postgresql-indexing-strategies',
      excerpt: 'Practical query optimization techniques using B-tree, GiST, and partial indexes to reduce database response times at scale.',
      tags: ['PostgreSQL', 'Database', 'Backend', 'Performance'],
      cover_image_url: DEFAULT_COVER_IMAGES[3],
      views_count: 654,
      published_at: '2026-02-20T12:00:00Z',
      is_published: true
    }
  ];

  const displayedPosts = posts.length > 0 ? posts : fallbackPosts;

  const filtered = activeTag === 'All'
    ? displayedPosts
    : displayedPosts.filter(p => {
      const tags = Array.isArray(p.tags) ? p.tags : (p.tags ? [p.tags] : []);
      return tags.includes(activeTag);
    });

  const paginated = filtered.slice(0, page * PER_PAGE);
  const hasMore = paginated.length < filtered.length;

  return (
    <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] pt-6 sm:pt-10 pb-20 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-col items-start gap-3 mb-12">
          <div className="text-xs font-bold text-[#22D3EE] tracking-widest uppercase flex items-center gap-1.5 px-3 py-1 bg-[#22D3EE]/10 border border-[#22D3EE]/20 rounded-full">
            <Sparkles className="w-3.5 h-3.5" />
            Engineering Journal
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white">Articles & Technical Insights</h1>
          <p className="text-sm sm:text-base text-slate-400 max-w-2xl leading-relaxed">
            In-depth engineering tutorials, architectural case studies, performance optimizations, and full-stack software development patterns by Khizar Ahmad.
          </p>
        </div>

        {/* Tag Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 scrollbar-none select-none">
          {(allTags.length > 1 ? allTags : ['All', 'React', 'NestJS', 'PostgreSQL', 'Architecture', 'Performance', 'SaaS']).map(tag => (
            <button
              key={tag}
              onClick={() => { setActiveTag(tag); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider border transition whitespace-nowrap ${
                activeTag === tag
                  ? 'bg-[#132237] border-[#22D3EE]/50 text-[#22D3EE] shadow-[0_0_15px_rgba(34,211,238,0.1)]'
                  : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Blog Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-[#22D3EE] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : paginated.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {paginated.map((post, idx) => {
                const coverImg = post.cover_image_url || DEFAULT_COVER_IMAGES[idx % DEFAULT_COVER_IMAGES.length];
                const postTags = Array.isArray(post.tags) ? post.tags : (post.tags ? [post.tags] : []);
                return (
                  <Link
                    key={post.id || post.slug}
                    to={`/blog/${post.slug}`}
                    className="rounded-2xl border border-slate-800/80 bg-[#0B1524]/60 overflow-hidden hover:border-[#22D3EE]/50 hover:shadow-[0_8px_30px_rgba(34,211,238,0.08)] transition duration-500 group flex flex-col"
                  >
                    <div className="aspect-[16/10] bg-slate-900 relative overflow-hidden">
                      <img
                        src={coverImg}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-700 brightness-95 group-hover:brightness-100"
                        loading="lazy"
                      />
                      <div className="absolute top-3 right-3 px-2.5 py-1 bg-[#060D18]/80 backdrop-blur-md border border-[#22D3EE]/30 rounded-lg text-[10px] font-mono font-semibold uppercase tracking-wider text-[#22D3EE]">
                        Article
                      </div>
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
                            <Eye className="w-3.5 h-3.5 text-slate-400" />
                            {post.views_count.toLocaleString()} views
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="px-6 pb-5 text-xs font-bold text-[#22D3EE] flex items-center gap-1 group-hover:gap-2.5 transition-all">
                      <span>Read Full Article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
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
            <p className="text-md font-bold text-slate-300">No articles found for this filter.</p>
            <button onClick={() => setActiveTag('All')} className="mt-4 text-xs text-[#22D3EE] hover:underline font-bold">
              Show All Articles
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
