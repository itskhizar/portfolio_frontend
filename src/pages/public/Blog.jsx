import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Calendar, Eye, ArrowRight } from 'lucide-react';
import api from '../../services/api';

export const Blog = () => {
  const [posts, setPosts] = useState([]);
  const [allTags, setAllTags] = useState([]);
  const [activeTag, setActiveTag] = useState('All');
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const PER_PAGE = 9;

  useEffect(() => {
    api.get('/blog-posts')
      .then(res => {
        const raw = Array.isArray(res.data) ? res.data : (res.data?.data || []);
        const published = raw.filter(p => p.is_published);
        setPosts(published);

        const tags = new Set();
        published.forEach(p => {
          if (Array.isArray(p.tags)) p.tags.forEach(t => tags.add(t));
          else if (typeof p.tags === 'string' && p.tags) tags.add(p.tags);
        });
        setAllTags(['All', ...tags]);
      })
      .catch(err => console.log('Blog API fallback:', err))
      .finally(() => setLoading(false));
  }, []);

  const fallbackPosts = [
    { id: 'b1', title: 'Building Scalable Multi-Tenant SaaS with NestJS', slug: 'nestjs-saas-architecture', excerpt: 'A deep dive into designing tenant isolation, schema partitioning, and row-level security in PostgreSQL for multi-tenant applications.', tags: ['NestJS', 'PostgreSQL', 'Architecture'], cover_image_url: '', views_count: 1420, published_at: '2026-04-15T12:00:00Z', is_published: true },
    { id: 'b2', title: 'React State Management: Context vs Zustand vs Redux', slug: 'react-state-management-comparison', excerpt: 'Comparing the three dominant state management patterns in modern React applications with real benchmarks and use-case recommendations.', tags: ['React', 'Frontend', 'Performance'], cover_image_url: '', views_count: 892, published_at: '2026-03-10T12:00:00Z', is_published: true },
    { id: 'b3', title: 'PostgreSQL Indexing Strategies for High-Volume APIs', slug: 'postgresql-indexing', excerpt: 'Practical techniques for B-tree, GiST, and partial indexes that dramatically reduce query latency at scale.', tags: ['PostgreSQL', 'Database', 'Performance'], cover_image_url: '', views_count: 654, published_at: '2026-02-20T12:00:00Z', is_published: true }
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
    <div className="bg-[#060B13] min-h-screen text-[#F8FAFC] pt-6 sm:pt-10 pb-16 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Page Header */}
        <div className="flex flex-col items-start gap-3 mb-16">
          <div className="text-xs font-bold text-cyan-400 tracking-widest uppercase flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Writing & Insights
          </div>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight">Articles & Thoughts</h1>
          <p className="text-sm text-slate-505 font-semibold max-w-2xl">
            Technical deep-dives, architectural patterns, performance optimizations, and engineering perspectives.
          </p>
        </div>

        {/* Tag Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-12 scrollbar-none select-none">
          {(allTags.length > 1 ? allTags : ['All', 'Architecture', 'React', 'Backend', 'Database', 'Performance']).map(tag => (
            <button
              key={tag}
              onClick={() => { setActiveTag(tag); setPage(1); }}
              className={`px-4 py-2 rounded-xl text-xs font-bold tracking-wider border transition whitespace-nowrap ${activeTag === tag
                  ? 'bg-[#132237] border-cyan-500/50 text-cyan-400'
                  : 'bg-slate-900/60 border-slate-800 text-slate-450 hover:text-white'
                }`}
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Blog Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : paginated.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
              {paginated.map(post => (
                <Link
                  key={post.id}
                  to={`/blog/${post.slug}`}
                  className="rounded-2xl border border-slate-850 bg-[#0B1524]/40 overflow-hidden hover:border-[#1E3A5F]/75 transition duration-300 group flex flex-col"
                >
                  <div className="aspect-video bg-slate-900 relative overflow-hidden">
                    {post.cover_image_url ? (
                      <img src={post.cover_image_url} alt={post.title} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-[#0B1524] to-[#132237]">
                        <span className="text-4xl">📝</span>
                      </div>
                    )}
                  </div>

                  <div className="p-6 flex flex-col flex-grow gap-3">
                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                      {(Array.isArray(post.tags) ? post.tags : (post.tags ? [post.tags] : [])).slice(0, 3).map(tag => (
                        <span key={tag} className="text-[10px] font-bold bg-[#132237] text-cyan-400 border border-[#1E3A5F]/40 px-2 py-0.5 rounded">
                          {tag}
                        </span>
                      ))}
                    </div>

                    <h3 className="text-md font-extrabold text-slate-100 group-hover:text-cyan-400 transition leading-snug">
                      {post.title}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed line-clamp-3 flex-grow">{post.excerpt}</p>

                    <div className="flex items-center justify-between mt-auto pt-4 border-t border-slate-850 text-xs text-slate-500 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(post.published_at || post.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                      </span>
                      {post.views_count > 0 && (
                        <span className="flex items-center gap-1.5">
                          <Eye className="w-3.5 h-3.5" />
                          {post.views_count.toLocaleString()} views
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="px-6 pb-5 text-xs font-bold text-cyan-400 flex items-center gap-1 group-hover:gap-2 transition-all">
                    Read Article <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </Link>
              ))}
            </div>

            {hasMore && (
              <div className="text-center">
                <button
                  onClick={() => setPage(p => p + 1)}
                  className="px-8 py-3 rounded-xl border border-slate-700 bg-slate-900/60 text-sm font-bold text-slate-300 hover:text-white hover:bg-slate-800 transition"
                >
                  Load More Articles
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center p-16 border border-dashed border-slate-800 rounded-2xl text-slate-500 bg-[#0B1524]/20">
            <p className="text-md font-bold text-slate-300">No articles published yet.</p>
            <p className="text-xs text-slate-500 mt-2">Check back soon for engineering insights and technical deep-dives.</p>
          </div>
        )}

      </div>
    </div>
  );
};
