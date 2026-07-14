import React, { useEffect, useState } from 'react';
import { RotateCw, Calendar, RefreshCcw, AlertCircle, FileText } from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList } from '../../utils/apiHelpers';

export const ClientUpdates = () => {
  const { addToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await api.get('/client-projects');
        const projList = unwrapList(res);
        setProjects(projList);
        if (projList.length > 0) {
          setSelectedProject(projList[0]);
        }
      } catch (err) {
        console.error('Failed to load project updates:', err);
        addToast('Failed to load status logs.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [addToast]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading status updates...</p>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-xl mx-auto shadow-sm mt-8">
        <div className="w-16 h-16 rounded-2xl bg-slate-50 text-slate-500 flex items-center justify-center mx-auto mb-6">
          <RotateCw className="w-8 h-8 animate-spin-[60s] linear infinite" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">No Active Projects</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          Updates will be logged here once your active project work begins.
        </p>
      </div>
    );
  }

  const updates = selectedProject?.status_updates || [];
  const sortedUpdates = [...updates].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Progress Updates</h1>
          <p className="text-sm text-slate-500 mt-1">Review live developer diaries, pipeline changes, and builds</p>
        </div>

        {projects.length > 1 && (
          <select 
            value={selectedProject?.id} 
            onChange={(e) => setSelectedProject(projects.find(p => p.id === e.target.value))}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:border-blue-600"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        )}
      </div>

      {/* Main Updates Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <RefreshCcw className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-md font-bold text-slate-900">Developer Log Feed</h2>
            <p className="text-xs text-slate-400">Total {updates.length} updates recorded</p>
          </div>
        </div>

        {sortedUpdates.length === 0 ? (
          <div className="py-16 text-center border border-dashed border-slate-200 rounded-2xl">
            <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm font-semibold text-slate-400">No progress updates recorded yet.</p>
            <p className="text-xs text-slate-400 mt-1">Updates will appear when coding stages begin.</p>
          </div>
        ) : (
          <div className="relative pl-8 sm:pl-10 space-y-12 before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-100">
            {sortedUpdates.map((update, index) => (
              <div key={update.id} className="relative group">
                {/* Visual marker */}
                <div className="absolute -left-8 sm:-left-10 top-0.5 w-8.5 h-8.5 rounded-full bg-blue-50 border-4 border-white text-blue-600 flex items-center justify-center shadow-sm group-hover:bg-blue-600 group-hover:text-white transition duration-200">
                  <FileText className="w-3.5 h-3.5" />
                </div>

                {/* Content block */}
                <div className="space-y-2 bg-slate-50/40 p-5 rounded-2xl border border-slate-100 hover:border-slate-200 transition duration-200">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 border-b border-slate-100 pb-2 mb-2">
                    <h3 className="text-sm font-bold text-slate-800 leading-tight">
                      {update.title}
                    </h3>
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-medium">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(update.created_at).toLocaleString(undefined, {
                        dateStyle: 'medium',
                        timeStyle: 'short',
                      })}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line">
                    {update.details}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
