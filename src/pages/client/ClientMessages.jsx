import React, { useEffect, useState, useRef } from 'react';
import { 
  MessageSquare, 
  Send, 
  User, 
  Clock, 
  AlertCircle,
  Inbox
} from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { unwrapList, unwrapData } from '../../utils/apiHelpers';

export const ClientMessages = () => {
  const { user } = useAuth();
  const { addToast } = useToast();
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef(null);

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
        console.error('Failed to load projects for chat:', err);
        addToast('Failed to retrieve chat rooms.', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchProjects();
  }, [addToast]);

  // Fetch messages when selectedProject changes
  useEffect(() => {
    if (!selectedProject) return;
    
    let isMounted = true;
    const fetchMessages = async () => {
      try {
        const res = await api.get(`/client-portal-messages/project/${selectedProject.id}`);
        if (isMounted) {
          const list = unwrapList(res);
          // The API returns messages sorted by created_at DESC. We reverse it to show oldest first.
          setMessages([...list].reverse());
          
          // Mark unread messages received from admin as read
          const unread = list.filter(m => m.sender_id !== user.id && !m.is_read);
          if (unread.length > 0) {
            await Promise.all(unread.map(m => api.patch(`/client-portal-messages/${m.id}/read`)));
          }
        }
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      }
    };

    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // Poll every 5s for updates

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [selectedProject, user.id]);

  // Scroll to bottom when messages list updates
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedProject || sending) return;

    setSending(true);
    
    // Find recipient ID: any sender that isn't the current user
    let recipientId = '00000000-0000-0000-0000-000000000000';
    const adminMsg = messages.find(m => m.sender?.role === 'admin' || m.sender_id !== user.id);
    if (adminMsg) {
      recipientId = adminMsg.sender_id;
    }

    try {
      const res = await api.post('/client-portal-messages', {
        project_id: selectedProject.id,
        sender_id: user.id,
        recipient_id: recipientId,
        message: newMessage.trim()
      });
      
      setMessages(prev => [...prev, unwrapData(res)]);
      setNewMessage('');
    } catch (err) {
      console.error('Failed to send message:', err);
      addToast('Message failed to deliver.', 'error');
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-sm font-semibold text-slate-500 animate-pulse">Initializing chat portal...</p>
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/80 p-12 text-center max-w-xl mx-auto shadow-sm mt-8">
        <div className="w-16 h-16 rounded-2xl bg-slate-50 text-slate-500 flex items-center justify-center mx-auto mb-6">
          <MessageSquare className="w-8 h-8" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">No Active Projects</h2>
        <p className="text-sm text-slate-500 leading-relaxed">
          Chat features will be unlocked once a project has been assigned to your workspace.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-in fade-in duration-300">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Direct Consultation</h1>
          <p className="text-sm text-slate-500 mt-1">Communicate directly with the developer regarding development phases</p>
        </div>

        {projects.length > 1 && (
          <select 
            value={selectedProject?.id} 
            onChange={(e) => setSelectedProject(projects.find(p => p.id === e.target.value))}
            className="bg-white border border-slate-200 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 focus:outline-none focus:border-blue-600 shadow-sm"
          >
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        )}
      </div>

      {/* Main Chat Box Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden flex flex-col h-[65vh]">
        {/* Chat Room Info */}
        <div className="p-4 sm:p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              {selectedProject?.title.charAt(0)}
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800">{selectedProject?.title} Workspace</h2>
              <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-bold uppercase mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Developer Connected
              </span>
            </div>
          </div>
        </div>

        {/* Message Log Canvas */}
        <div className="flex-grow p-4 sm:p-6 overflow-y-auto space-y-4 bg-slate-50/20">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center max-w-sm mx-auto space-y-3">
              <Inbox className="w-10 h-10 text-slate-300" />
              <p className="text-xs font-semibold text-slate-500">No message history yet.</p>
              <p className="text-[11px] text-slate-400">Type a message below to initialize communication with the developer.</p>
            </div>
          ) : (
            messages.map((msg) => {
              const isMe = msg.sender_id === user.id;
              return (
                <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'} animate-in fade-in duration-100`}>
                  <div className={`max-w-[75%] rounded-2xl p-3.5 shadow-sm text-xs leading-relaxed ${
                    isMe 
                      ? 'bg-blue-600 text-white rounded-br-none' 
                      : 'bg-white text-slate-700 border border-slate-200 rounded-bl-none'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.message}</p>
                    <div className={`flex items-center gap-1.5 mt-2 justify-end text-[10px] ${
                      isMe ? 'text-blue-200' : 'text-slate-400'
                    }`}>
                      <Clock className="w-3 h-3" />
                      {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Chat input box */}
        <form onSubmit={handleSend} className="p-4 border-t border-slate-100 bg-white flex gap-3">
          <input 
            type="text" 
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            disabled={sending}
            placeholder="Type a message regarding your project deliverables..."
            className="flex-grow bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-600 transition"
          />
          <button 
            type="submit" 
            disabled={sending || !newMessage.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 disabled:text-slate-400 text-white p-3.5 rounded-xl transition flex items-center justify-center flex-shrink-0 shadow-md shadow-blue-600/10"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
