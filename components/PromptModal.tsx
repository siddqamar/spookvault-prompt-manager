import React, { useState, useEffect } from 'react';
import { X, Plus, Sparkles, Loader2 } from 'lucide-react';
import { Prompt } from '../types';
import { AVAILABLE_TAGS } from '../constants';

interface PromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (promptData: Partial<Prompt>) => Promise<void>;
  initialData?: Prompt | null;
}

const PromptModal: React.FC<PromptModalProps> = ({ isOpen, onClose, onSave, initialData }) => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isPinned, setIsPinned] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setTitle(initialData.title);
        setContent(initialData.content);
        setSelectedTags(initialData.tags || []);
        setIsPinned(initialData.is_pinned);
      } else {
        resetForm();
      }
    }
  }, [isOpen, initialData]);

  const resetForm = () => {
    setTitle('');
    setContent('');
    setSelectedTags([]);
    setIsPinned(false);
  };

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter(t => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSave({
        title,
        content,
        tags: selectedTags,
        is_pinned: isPinned
      });
      onClose();
    } catch (error) {
      console.error("Failed to save", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="relative w-full max-w-2xl bg-gray-900 border border-purple-500/30 rounded-2xl shadow-[0_0_50px_rgba(147,51,234,0.2)] overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gray-900/50">
          <h2 className="text-2xl font-creepster tracking-wider text-orange-500 flex items-center gap-2">
            {initialData ? 'Edit Spell' : 'Conjure New Prompt'}
            <Sparkles className="w-5 h-5 text-purple-400" />
          </h2>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="p-6 overflow-y-auto custom-scrollbar">
          <form id="prompt-form" onSubmit={handleSubmit} className="space-y-6">
            
            {/* Title Input */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">Title of the Spell</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., The Ultimate Code Fixer"
                className="w-full bg-black/40 border border-purple-900/50 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Content Input */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">Incantation (Prompt)</label>
              <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Type your prompt here..."
                rows={6}
                className="w-full bg-black/40 border border-purple-900/50 rounded-lg px-4 py-3 text-white placeholder-gray-600 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500 transition-all font-mono text-sm"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Tags Selection */}
            <div>
              <label className="block text-sm font-medium text-purple-300 mb-2">Magical Sigils (Tags)</label>
              <div className="flex flex-wrap gap-2">
                {AVAILABLE_TAGS.map(tag => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => handleTagToggle(tag)}
                    disabled={isSubmitting}
                    className={`
                      px-3 py-1.5 rounded-full text-xs font-bold transition-all border
                      ${selectedTags.includes(tag)
                        ? 'bg-orange-600 border-orange-500 text-white shadow-[0_0_10px_rgba(234,88,12,0.4)]'
                        : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-purple-500 hover:text-purple-300'}
                    `}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Options */}
            <div className="flex items-center gap-3 p-4 bg-purple-900/10 rounded-lg border border-purple-500/10">
              <input
                type="checkbox"
                id="pinned"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                disabled={isSubmitting}
                className="w-5 h-5 rounded border-gray-600 text-orange-600 focus:ring-orange-500 bg-gray-700"
              />
              <label htmlFor="pinned" className="text-gray-300 text-sm select-none cursor-pointer">
                Pin to the top of the grimoire
              </label>
            </div>

          </form>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-white/10 bg-gray-900/50 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-gray-400 hover:text-white font-medium transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            form="prompt-form"
            disabled={isSubmitting}
            className="px-6 py-2 bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500 text-white font-bold rounded-lg shadow-lg hover:shadow-orange-900/40 transition-all transform hover:-translate-y-0.5 flex items-center gap-2 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Casting...
              </>
            ) : (
              <>
                {initialData ? 'Update Spell' : 'Cast Spell'}
                <Plus className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PromptModal;