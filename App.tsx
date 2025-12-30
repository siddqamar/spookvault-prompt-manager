import React, { useState, useEffect } from 'react';
import { Search, Plus, Skull, Ghost, Filter, Github, LogOut, Loader2, Settings, AlertTriangle } from 'lucide-react';
import PromptCard from './components/PromptCard';
import PromptModal from './components/PromptModal';
import LoginPage from './components/LoginPage';
import { Prompt } from './types';
import { AVAILABLE_TAGS } from './constants';
import { supabase } from './supabaseClient';
import { Session } from '@supabase/supabase-js';

const App: React.FC = () => {
  // Auth State
  const [session, setSession] = useState<Session | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // App State
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [loadingPrompts, setLoadingPrompts] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTags, setActiveTags] = useState<string[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPrompt, setEditingPrompt] = useState<Prompt | null>(null);

  // ----------------------------------------------------------------
  // 1. SETUP CHECK
  // If supabase is null, it means keys haven't been pasted in supabaseClient.ts yet.
  // ----------------------------------------------------------------
  if (!supabase) {
    return (
      <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 text-center font-inter text-gray-200">
        <div className="max-w-lg bg-gray-900/80 border border-orange-500/30 p-8 rounded-2xl shadow-[0_0_50px_rgba(234,88,12,0.2)]">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-500 blur-xl opacity-30 animate-pulse"></div>
              <Settings className="w-16 h-16 text-orange-500 relative z-10 animate-[spin_10s_linear_infinite]" />
            </div>
          </div>
          <h1 className="text-3xl font-creepster text-orange-500 mb-4 tracking-wider">Missing Ingredients!</h1>
          <p className="text-gray-400 mb-6 leading-relaxed">
            The cauldron is empty. To summon the application, you must provide your 
            <span className="text-white font-bold"> Supabase Credentials</span>.
          </p>
          
          <div className="bg-black/40 p-4 rounded-lg border border-white/10 text-left mb-6">
            <h3 className="text-sm font-bold text-purple-400 mb-2 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4" /> Instructions:
            </h3>
            <ol className="list-decimal list-inside text-sm text-gray-400 space-y-2">
              <li>Open the file <code className="text-orange-300 bg-orange-900/20 px-1 rounded">supabaseClient.ts</code></li>
              <li>Replace <span className="text-yellow-200">INSERT_YOUR_PROJECT_URL_HERE</span> with your Supabase Project URL.</li>
              <li>Replace <span className="text-yellow-200">INSERT_YOUR_ANON_KEY_HERE</span> with your Supabase Anon Public Key.</li>
            </ol>
          </div>
          
          <div className="text-xs text-gray-500">
            Once you paste the keys, this screen will vanish like a ghost.
          </div>
        </div>
      </div>
    );
  }

  // ----------------------------------------------------------------
  // 2. AUTH & APP LOGIC
  // ----------------------------------------------------------------

  // Initialize Auth Listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setAuthLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch Data when Session exists
  useEffect(() => {
    if (session) {
      fetchPrompts();
    } else {
      setPrompts([]);
    }
  }, [session]);

  const fetchPrompts = async () => {
    setLoadingPrompts(true);
    try {
      const { data, error } = await supabase
        .from('prompts')
        .select('*')
        .order('is_pinned', { ascending: false })
        .order('created_at', { ascending: false });

      if (error) throw error;
      setPrompts(data as Prompt[] || []);
    } catch (error) {
      console.error('Error fetching prompts:', error);
      alert('Failed to summon your prompts.');
    } finally {
      setLoadingPrompts(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  const handleCreatePrompt = async (promptData: Partial<Prompt>) => {
    if (!session) return;
    
    // Check if user is trying to add an 'id' or 'createdAt' manually which Supabase handles
    const { id, created_at, ...dataToInsert } = promptData as any;

    try {
      const { data, error } = await supabase
        .from('prompts')
        .insert([{
          ...dataToInsert,
          user_id: session.user.id
        }])
        .select();

      if (error) throw error;

      // Reset filters so the new item is definitely visible
      setSearchQuery('');
      setActiveTags([]);

      // Refresh from DB to guarantee we have the correct data and order
      await fetchPrompts();
      
    } catch (error: any) {
      console.error("Creation error:", error);
      alert(`The spell failed: ${error.message}`);
    }
  };

  const handleUpdatePrompt = async (promptData: Partial<Prompt>) => {
    if (!editingPrompt) return;

    const { error } = await supabase
      .from('prompts')
      .update({
        title: promptData.title,
        content: promptData.content,
        tags: promptData.tags,
        is_pinned: promptData.is_pinned
      })
      .eq('id', editingPrompt.id);

    if (error) {
      alert(error.message);
    } else {
      // Optimistic update for immediate feedback
      setPrompts(prompts.map(p => 
        p.id === editingPrompt.id ? { ...p, ...promptData } as Prompt : p
      ));
      setEditingPrompt(null);
    }
  };

  const handleDeletePrompt = async (id: string) => {
    if (window.confirm('Are you sure you want to banish this spell to the void?')) {
      // Optimistic update
      setPrompts(prompts.filter(p => p.id !== id));

      const { error } = await supabase
        .from('prompts')
        .delete()
        .eq('id', id);

      if (error) {
        alert("Failed to delete: " + error.message);
        fetchPrompts(); // Revert on error
      }
    }
  };

  const handleTogglePin = async (id: string, currentStatus: boolean) => {
    // Optimistic Update
    setPrompts(prompts.map(p => 
      p.id === id ? { ...p, is_pinned: !currentStatus } : p
    ));

    const { error } = await supabase
      .from('prompts')
      .update({ is_pinned: !currentStatus })
      .eq('id', id);
    
    if (error) {
      // Revert if failed
      setPrompts(prompts.map(p => 
        p.id === id ? { ...p, is_pinned: currentStatus } : p
      ));
      console.error(error);
    }
  };

  const handleEditClick = (prompt: Prompt) => {
    setEditingPrompt(prompt);
    setIsModalOpen(true);
  };

  const toggleFilterTag = (tag: string) => {
    if (activeTags.includes(tag)) {
      setActiveTags(activeTags.filter(t => t !== tag));
    } else {
      setActiveTags([...activeTags, tag]);
    }
  };

  // Client-side filtering
  // Note: For larger datasets, move search to Supabase RPC or text search
  const filteredPrompts = prompts
    .filter(prompt => {
      const matchesSearch = 
        prompt.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        prompt.content.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesTags = activeTags.length === 0 || 
        (prompt.tags && activeTags.every(tag => prompt.tags.includes(tag)));

      return matchesSearch && matchesTags;
    });

  // Render Loading Screen
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-orange-500">
        <Loader2 className="w-10 h-10 animate-spin" />
      </div>
    );
  }

  // Render Login Page if not authenticated
  if (!session) {
    return <LoginPage />;
  }

  // Main App Interface
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-purple-900/20 via-slate-950 to-black text-gray-100 font-inter selection:bg-orange-500/30 selection:text-orange-200">
      
      {/* Background Ambience */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-purple-600/10 rounded-full blur-[100px] animate-pulse-slow"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-orange-600/10 rounded-full blur-[100px] animate-pulse-slow"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center mb-12 gap-6">
          <div className="text-center md:text-left">
            <h1 className="text-5xl md:text-6xl font-creepster text-transparent bg-clip-text bg-gradient-to-b from-orange-400 to-red-600 drop-shadow-[0_2px_10px_rgba(234,88,12,0.5)] mb-2 flex items-center justify-center md:justify-start gap-4">
              <Skull className="w-10 h-10 md:w-12 md:h-12 text-gray-200" />
              SpookVault
            </h1>
            <p className="text-purple-300/80 font-medium tracking-wide">The Grimoire for Artificial Intelligence</p>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:block text-xs text-gray-500 text-right mr-2">
              <span className="block text-purple-400">Summoner</span>
              {session.user.email}
            </div>
             <button
              onClick={handleLogout}
              className="p-3 text-gray-400 hover:text-red-400 hover:bg-red-900/20 rounded-xl transition-colors border border-transparent hover:border-red-900/50"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>

            <button 
              onClick={() => {
                setEditingPrompt(null);
                setIsModalOpen(true);
              }}
              className="group relative px-6 py-3 bg-gray-900 border border-purple-500/50 rounded-xl overflow-hidden hover:border-orange-500 transition-all shadow-lg hover:shadow-orange-500/20"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-purple-600/20 to-orange-600/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
              <span className="relative flex items-center gap-2 font-bold text-gray-100 group-hover:text-white">
                <Plus className="w-5 h-5" />
                New Spell
              </span>
            </button>
          </div>
        </header>

        {/* Controls Bar */}
        <div className="sticky top-4 z-40 bg-gray-900/80 backdrop-blur-xl border border-white/5 rounded-2xl p-4 shadow-2xl mb-10">
          <div className="flex flex-col lg:flex-row gap-4 justify-between">
            
            {/* Search */}
            <div className="relative flex-1 group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 group-focus-within:text-orange-500 transition-colors" />
              <input 
                type="text"
                placeholder="Search your dark rituals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-black/50 border border-gray-700 rounded-xl py-2.5 pl-10 pr-4 text-gray-200 focus:outline-none focus:border-orange-500/50 focus:bg-black/70 transition-all placeholder-gray-600"
              />
            </div>

            {/* Tag Filters */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:pb-0 hide-scrollbar">
              <Filter className="w-5 h-5 text-purple-400 shrink-0 mr-1" />
              {AVAILABLE_TAGS.map(tag => (
                <button
                  key={tag}
                  onClick={() => toggleFilterTag(tag)}
                  className={`
                    px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all border
                    ${activeTags.includes(tag)
                      ? 'bg-purple-600 border-purple-500 text-white shadow-[0_0_10px_rgba(147,51,234,0.3)]'
                      : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:border-gray-500 hover:text-gray-200'}
                  `}
                >
                  {tag}
                </button>
              ))}
              {activeTags.length > 0 && (
                <button 
                  onClick={() => setActiveTags([])}
                  className="px-3 py-1.5 text-xs text-red-400 hover:text-red-300 ml-2"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Main Grid */}
        {loadingPrompts ? (
           <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
              <Loader2 className="w-12 h-12 text-orange-500 animate-spin mb-4" />
              <p className="text-gray-400">Consulting the oracles...</p>
           </div>
        ) : filteredPrompts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPrompts.map(prompt => (
              <PromptCard
                key={prompt.id}
                prompt={prompt}
                onDelete={handleDeletePrompt}
                onEdit={handleEditClick}
                onPin={handleTogglePin}
                searchTerm={searchQuery}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
            <Ghost className="w-24 h-24 text-gray-700 mb-4 animate-float" />
            <h3 className="text-2xl font-nosifer text-gray-600 mb-2">No Souls Found</h3>
            <p className="text-gray-500 max-w-md">
              The void is empty. Create a new prompt or clear your filters to summon your collection back from the dead.
            </p>
          </div>
        )}
      </div>

      {/* Modal */}
      <PromptModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingPrompt(null);
        }}
        onSave={editingPrompt ? handleUpdatePrompt : handleCreatePrompt}
        initialData={editingPrompt}
      />
      
      {/* Footer */}
      <footer className="border-t border-white/5 mt-20 py-8 bg-black/40 text-center text-gray-600 text-sm relative z-10">
        <p className="flex items-center justify-center gap-2">
          Forged in the fires of React & Tailwind <Github className="w-4 h-4" />
        </p>
      </footer>
    </div>
  );
};

export default App;