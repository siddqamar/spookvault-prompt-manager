import React, { useState } from 'react';
import { Copy, Trash2, Edit, Pin, Ghost, Check } from 'lucide-react';
import { Prompt } from '../types';

interface PromptCardProps {
  prompt: Prompt;
  onDelete: (id: string) => void;
  onEdit: (prompt: Prompt) => void;
  onPin: (id: string, currentStatus: boolean) => void;
  searchTerm?: string;
}

const PromptCard: React.FC<PromptCardProps> = ({ prompt, onDelete, onEdit, onPin, searchTerm }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(prompt.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Function to highlight search terms
  const highlightText = (text: string, highlight: string | undefined) => {
    if (!highlight || !highlight.trim()) return text;
    const parts = text.split(new RegExp(`(${highlight})`, 'gi'));
    return (
      <>
        {parts.map((part, index) =>
          part.toLowerCase() === highlight.toLowerCase() ? (
            <span key={index} className="bg-orange-600/50 text-white rounded px-0.5">{part}</span>
          ) : (
            part
          )
        )}
      </>
    );
  };

  return (
    <div className={`
      relative group flex flex-col h-full
      bg-gray-900/40 backdrop-blur-md 
      border ${prompt.is_pinned ? 'border-orange-500 shadow-[0_0_15px_rgba(249,115,22,0.3)]' : 'border-purple-900/50 hover:border-purple-500/50'} 
      rounded-xl p-6 transition-all duration-300 hover:-translate-y-1
      overflow-hidden
    `}>
      {/* Background cobweb effect (CSS gradient) */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-purple-500/10 to-transparent rounded-bl-full -mr-10 -mt-10 pointer-events-none" />

      {/* Header */}
      <div className="flex justify-between items-start mb-4 z-10">
        <div className="flex items-center gap-2">
          {prompt.is_pinned && <Ghost className="w-5 h-5 text-orange-500 animate-float" />}
          <h3 className="font-bold text-xl text-gray-100 line-clamp-1 font-inter tracking-wide">
            {highlightText(prompt.title, searchTerm)}
          </h3>
        </div>
        <button 
          onClick={() => onPin(prompt.id, prompt.is_pinned)}
          className={`p-2 rounded-full transition-colors ${prompt.is_pinned ? 'text-orange-500 bg-orange-500/10' : 'text-gray-500 hover:text-orange-400 hover:bg-gray-800'}`}
          title={prompt.is_pinned ? "Unpin prompt" : "Pin prompt"}
        >
          <Pin className={`w-4 h-4 ${prompt.is_pinned ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Content */}
      <div className="flex-grow mb-4 relative z-10">
        <p className="text-gray-400 text-sm leading-relaxed whitespace-pre-wrap font-mono bg-black/20 p-3 rounded-lg border border-white/5 max-h-40 overflow-y-auto custom-scrollbar">
          {highlightText(prompt.content, searchTerm)}
        </p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2 mb-4 z-10">
        {prompt.tags && prompt.tags.map(tag => (
          <span 
            key={tag} 
            className="px-2 py-1 text-xs font-medium rounded-md bg-purple-900/30 text-purple-300 border border-purple-500/20"
          >
            #{tag}
          </span>
        ))}
      </div>

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-white/5 z-10 mt-auto">
        <div className="flex gap-2">
          <button 
            onClick={() => onEdit(prompt)}
            className="p-2 text-gray-400 hover:text-blue-400 hover:bg-blue-400/10 rounded-lg transition-colors"
            title="Edit"
          >
            <Edit className="w-4 h-4" />
          </button>
          <button 
            onClick={() => onDelete(prompt.id)}
            className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        <button 
          onClick={handleCopy}
          className={`
            flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all
            ${copied 
              ? 'bg-green-500/20 text-green-400 border border-green-500/50' 
              : 'bg-white/5 text-gray-300 hover:bg-white/10 border border-white/10'}
          `}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4" />
              <span>Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Copy</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};

export default PromptCard;