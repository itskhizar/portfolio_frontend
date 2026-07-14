import React, { useEffect, useState } from 'react';
import { 
  FolderDown, 
  File, 
  Download, 
  Star, 
  AlertCircle, 
  Paperclip,
  CheckCircle2
} from 'lucide-react';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { unwrapList } from '../../utils/apiHelpers';

export const ClientFiles = () => {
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
        console.error('Failed to load project files:', err);
        addToast('Failed to load shared assets.', 'error');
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
        <p className="text-sm font-semibold text-slate-500 animate-pulse">Loading shared files...</p>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-xl mx-auto shadow-sm mt-8">
        <div className="w-16 h-16 rounded-2xl bg-slate-50 text-slate-500 flex items-center justify-center mx-auto mb-6">
          <FolderDown className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">No Active Projects</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          Files and build assets will be listed here when your project is active and deliverables are shared.
        </p>
      </div>
    );
  }

  const files = selectedProject?.files || [];

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Files & Assets</h1>
          <p className="text-sm text-slate-500 mt-1">Download shared specifications, contract drafts, and final build deliverables</p>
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

      {/* Main Files Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Paperclip className="w-5.5 h-5.5" />
          </div>
          <div>
            <h2 className="text-md font-bold text-slate-900">Project Shared Directory</h2>
            <p className="text-xs text-slate-400">Total {files.length} shared assets available</p>
          </div>
        </div>

        {files.length === 0 ? (
          <div className="p-16 text-center">
            <FolderDown className="w-12 h-12 text-slate-200 mx-auto mb-4" />
            <p className="text-sm font-semibold text-slate-400">No shared files in this project repository yet.</p>
            <p className="text-xs text-slate-400 mt-1">Your developer will upload contract files, guidelines, or assets as work proceeds.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-xs font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                  <th className="px-6 py-4">File Name</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Share Date</th>
                  <th className="px-6 py-4 text-center">Deliverable</th>
                  <th className="px-6 py-4 text-right">Download</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {files.map((file) => (
                  <tr key={file.id} className="hover:bg-slate-50/50 transition">
                    <td className="px-6 py-4.5">
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${
                          file.is_deliverable ? 'bg-emerald-50 text-emerald-600' : 'bg-blue-50/50 text-blue-500'
                        }`}>
                          <File className="w-4.5 h-4.5" />
                        </div>
                        <div className="max-w-xs sm:max-w-sm truncate">
                          <p className="text-sm font-bold text-slate-700 truncate" title={file.file_name}>
                            {file.file_name}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-0.5 truncate">
                            {file.file_url}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4.5 text-xs font-semibold text-slate-500 uppercase">
                      {file.file_type || 'Unknown'}
                    </td>
                    <td className="px-6 py-4.5 text-xs text-slate-500">
                      {new Date(file.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4.5 text-center">
                      {file.is_deliverable ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-100 mx-auto">
                          <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" /> Deliverable
                        </span>
                      ) : (
                        <span className="text-slate-300 text-xs">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4.5 text-right">
                      <a 
                        href={file.file_url} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition"
                        title="Download file"
                      >
                        <Download className="w-4.5 h-4.5" />
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
