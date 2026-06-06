// ============================================================
// pages/ai/AIAssistantPage.jsx — Student AI Assistant & Study Contexts
// ============================================================
import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Bot, 
  User, 
  RefreshCw, 
  Trash2, 
  Plus, 
  X, 
  FolderOpen, 
  ChevronRight, 
  FileUp, 
  BrainCircuit,
  Copy,
  Check
} from 'lucide-react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { chatService } from '@services/chat.service.js';
import useUIStore from '@store/uiStore.js';
import useAuthStore from '@store/authStore.js';
import Button from '@components/ui/Button.jsx';
import ReactMarkdown from 'react-markdown';

function ChatMessage({ msg, onRetry }) {
  const isUser = msg.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(msg.content);
      setCopied(true);
      toast.success('Response copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
      toast.error('Failed to copy text.');
    }
  };

  if (msg.role === 'error') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex gap-3 flex-row justify-start text-left"
      >
        <div className="w-8 h-8 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0">
          <Bot size={14} className="text-red-400" />
        </div>
        <div className="max-w-[85%] sm:max-w-[75%] px-4 py-3 rounded-2xl text-sm border border-red-500/20 bg-red-500/5 text-red-200 rounded-tl-sm flex flex-col gap-2">
          <p>{msg.content}</p>
          <button
            onClick={() => onRetry && onRetry(msg.originalMessage)}
            className="flex items-center gap-1.5 self-start px-3 py-1.5 rounded bg-red-500/20 hover:bg-red-500/30 text-xs font-semibold text-red-300 transition-colors"
          >
            <RefreshCw size={12} className="animate-spin-slow" />
            Retry Message
          </button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex gap-3 group/msg relative text-left flex-row"
      style={{ flexDirection: isUser ? 'row-reverse' : 'row' }}
    >
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
        isUser ? 'bg-gradient-brand' : 'bg-brand-500/20 border border-brand-500/30'
      }`}>
        {isUser ? <User size={14} className="text-white" /> : <Bot size={14} className="text-brand-400" />}
      </div>
      <div className={`relative max-w-[85%] sm:max-w-[75%] px-4 py-3 rounded-2xl text-sm ${
        isUser
          ? 'bg-gradient-brand text-white rounded-tr-sm'
          : 'glass-card rounded-tl-sm text-white/90'
      }`}>
        {isUser ? (
          <p className="whitespace-pre-wrap">{msg.content}</p>
        ) : (
          <>
            <div className="prose prose-invert prose-sm max-w-none pr-5">
              <ReactMarkdown>{msg.content}</ReactMarkdown>
            </div>
            <button
              onClick={handleCopy}
              className="absolute top-2 right-2 opacity-0 group-hover/msg:opacity-100 transition-opacity p-1 rounded hover:bg-white/5 text-white/40 hover:text-white/80"
              title="Copy response"
            >
              {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  
  // Note Context States
  const [notes, setNotes] = useState([]);
  const [selectedNoteId, setSelectedNoteId] = useState(null);
  const [isNotesLoading, setIsNotesLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  
  // Paste Note Form States
  const [showPasteForm, setShowPasteForm] = useState(false);
  const [pasteTitle, setPasteTitle] = useState('');
  const [pasteContent, setPasteContent] = useState('');
  const [pasteSubject, setPasteSubject] = useState('General');
  
  const bottomRef = useRef(null);
  const inputRef = useRef(null);
  const hasFetchedRef = useRef(false);   // prevent double-fire on auth rehydration
  const { setPageTitle } = useUIStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => { setPageTitle('AI Assistant'); }, [setPageTitle]);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  // Fetch all notes for context reference list
  const fetchNotes = useCallback(async () => {
    setIsNotesLoading(true);
    try {
      const res = await chatService.getNotes();
      setNotes(res.data || []);
    } catch (err) {
      // Silently ignore 401 — axios interceptor handles redirect
      if (err?.response?.status !== 401) {
        console.error(err);
        toast.error('Failed to load study notes.');
      }
    } finally {
      setIsNotesLoading(false);
    }
  }, []);

  useEffect(() => {
    // Only fetch once and only when the user is confirmed authenticated
    if (!isAuthenticated || hasFetchedRef.current) return;
    hasFetchedRef.current = true;
    fetchNotes();
  }, [fetchNotes, isAuthenticated]);

  // Handle note deletion
  const handleDeleteNote = async (id, e) => {
    e.stopPropagation();
    if (!window.confirm('Are you sure you want to delete this note context?')) return;
    
    try {
      await chatService.deleteNote(id);
      toast.success('Note deleted successfully');
      if (selectedNoteId === id) {
        setSelectedNoteId(null);
      }
      fetchNotes();
    } catch (err) {
      console.error(err);
      toast.error('Failed to delete note');
    }
  };

  // Drag & drop configuration using react-dropzone
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('title', file.name.replace(/\.[^/.]+$/, ''));

    setIsUploading(true);
    try {
      await chatService.uploadNote(formData);
      toast.success('Note file uploaded successfully!');
      fetchNotes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to upload note file.');
    } finally {
      setIsUploading(false);
    }
  }, [fetchNotes]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'text/plain': ['.txt'] },
    maxSize: 2 * 1024 * 1024,
    multiple: false
  });

  // Handle manual note paste submission
  const handlePasteSubmit = async (e) => {
    e.preventDefault();
    if (!pasteTitle.trim() || !pasteContent.trim()) {
      toast.error('Title and Content are required.');
      return;
    }

    setIsUploading(true);
    try {
      await chatService.uploadNote({
        title: pasteTitle.trim(),
        content: pasteContent.trim(),
        subject: pasteSubject.trim() || 'General'
      });
      toast.success('Note context added!');
      setPasteTitle('');
      setPasteContent('');
      setPasteSubject('General');
      setShowPasteForm(false);
      fetchNotes();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save note context.');
    } finally {
      setIsUploading(false);
    }
  };

  // Send message to LLM
  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || isLoading) return;

    // Remove any trailing error bubble before resending
    setMessages((m) => m.filter(item => item.role !== 'error'));

    const userMsg = { role: 'user', content: msg };
    setMessages((m) => [...m, userMsg]);
    setInput('');
    setIsLoading(true);

    const startTime = Date.now();
    try {
      const history = messages
        .filter(m => m.role !== 'error')
        .map((m) => ({ role: m.role, content: m.content }));
      const res = await chatService.sendMessage(msg, history, selectedNoteId);
      
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(800 - elapsed, 0);
      if (remaining > 0) {
        await new Promise(r => setTimeout(r, remaining));
      }

      setMessages((m) => [...m, { role: 'assistant', content: res.data.reply }]);
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || 'AI failed to respond. Please try again.');
      setMessages((m) => [
        ...m, 
        { 
          role: 'error', 
          content: 'CampusGenie failed to reply. Please check your message size or connection and retry.',
          originalMessage: msg
        }
      ]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleRetry = async (msgText) => {
    setMessages((m) => m.filter(item => item.role !== 'error'));
    await sendMessage(msgText);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const clearChat = () => setMessages([]);

  // Get current actions shortcut pills
  const getPills = () => {
    if (selectedNoteId) {
      const activeNote = notes.find(n => n._id === selectedNoteId);
      return [
        { label: `⚡ Summarize "${activeNote?.title || 'Note'}"`, text: 'Summarize this study note in detail.' },
        { label: '🔍 Explain Simply', text: 'Explain the concepts in this study note in simple terms, as if explaining to a beginner.' },
        { label: '📝 Revision Quiz', text: 'Generate 5 practice or revision questions based on this study note to test my knowledge.' },
        { label: '📚 Key Vocabulary', text: 'Extract and define the key terms and vocabulary from this study note.' }
      ];
    } else {
      return [
        { label: '💡 Mitosis vs Meiosis', text: 'Explain the difference between mitosis and meiosis.' },
        { label: '🚀 Newton\'s Laws', text: 'Explain Newton\'s laws of motion with real-world examples.' },
        { label: '📐 Calculus Chain Rule', text: 'What is the chain rule in calculus? Show me an example.' },
        { label: '🕒 Study Schedule', text: 'Help me write a study schedule for my upcoming exam week.' }
      ];
    }
  };

  // Renders the notes context panel sidebar (shared between desktop and mobile bottom sheet)
  const renderNotesSidebar = () => {
    return (
      <div className="flex flex-col gap-6 h-full text-left">
        {/* Upload Area */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-brand-300 uppercase tracking-wider block">
            Add Study Notes
          </label>
          
          <div 
            {...getRootProps()} 
            className={`border border-dashed rounded-xl p-4 text-center cursor-pointer transition-all duration-200 ${
              isDragActive 
                ? 'border-brand-500 bg-brand-500/10 shadow-[0_0_15px_rgba(124,58,237,0.15)]' 
                : 'border-white/10 hover:border-white/20 bg-white/5 hover:bg-white/10'
            }`}
          >
            <input {...getInputProps()} />
            <div className="flex flex-col items-center gap-2">
              <FileUp className={`w-8 h-8 ${isDragActive ? 'text-brand-400 scale-110' : 'text-white/40'} transition-transform`} />
              <div className="text-xs">
                {isUploading ? (
                  <span className="text-white/60 animate-pulse">Uploading file...</span>
                ) : isDragActive ? (
                  <span className="text-brand-400 font-semibold">Drop the text file here!</span>
                ) : (
                  <>
                    <span className="text-white/80 font-medium block">Drag & drop a text note</span>
                    <span className="text-white/40 text-[10px] mt-0.5 block">or click to browse (.txt only, max 2MB)</span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Paste Note Form / Trigger */}
        <div className="space-y-2">
          {showPasteForm ? (
            <motion.form 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={handlePasteSubmit}
              className="p-4 border border-white/10 rounded-xl bg-white/5 space-y-3"
            >
              <div className="flex justify-between items-center">
                <span className="text-xs font-semibold text-white">Paste Study Note</span>
                <button 
                  type="button" 
                  onClick={() => setShowPasteForm(false)} 
                  className="text-white/40 hover:text-white"
                >
                  <X size={14} />
                </button>
              </div>
              <input
                type="text"
                placeholder="Note Title *"
                required
                className="input-field text-xs h-9"
                value={pasteTitle}
                onChange={(e) => setPasteTitle(e.target.value)}
              />
              <input
                type="text"
                placeholder="Subject (e.g. Biology, History) *"
                required
                className="input-field text-xs h-9"
                value={pasteSubject}
                onChange={(e) => setPasteSubject(e.target.value)}
              />
              <textarea
                placeholder="Write or paste your note content here... *"
                required
                rows={4}
                className="input-field text-xs resize-none"
                value={pasteContent}
                onChange={(e) => setPasteContent(e.target.value)}
              />
              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="muted" 
                  size="sm" 
                  className="flex-1 text-xs py-1.5"
                  onClick={() => setShowPasteForm(false)}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  size="sm" 
                  className="flex-1 text-xs py-1.5"
                  disabled={isUploading}
                >
                  Save Note
                </Button>
              </div>
            </motion.form>
          ) : (
            <Button 
              variant="muted" 
              size="sm" 
              fullWidth 
              className="border-dashed border-white/10 bg-transparent hover:bg-white/5 hover:border-white/20 text-white/60 text-xs py-2 flex items-center justify-center gap-1"
              onClick={() => setShowPasteForm(true)}
              leftIcon={<Plus size={14} />}
            >
              Paste Custom Note
            </Button>
          )}
        </div>

        {/* Note List */}
        <div className="flex-1 flex flex-col min-h-0 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-brand-300 uppercase tracking-wider block">
              Your Study Contexts
            </span>
            <span className="text-[10px] text-white/40 bg-white/5 px-2 py-0.5 rounded-full font-bold">
              {notes.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[150px]">
            {isNotesLoading ? (
              <div className="py-8 text-center text-xs text-white/40 flex items-center justify-center gap-2">
                <span className="inline-block w-4 h-4 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
                Loading notes...
              </div>
            ) : notes.length === 0 ? (
              <div className="py-8 text-center border border-dashed border-white/5 rounded-xl text-white/35 text-xs">
                No active contexts.
                <span className="block text-[10px] text-white/20 mt-1">Upload a .txt file to get started.</span>
              </div>
            ) : (
              <AnimatePresence>
                {notes.map((note) => {
                  const isSelected = selectedNoteId === note._id;
                  return (
                    <motion.div
                      key={note._id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      onClick={() => setSelectedNoteId(isSelected ? null : note._id)}
                      className={`relative p-3 rounded-xl cursor-pointer border transition-all duration-200 group text-left ${
                        isSelected 
                          ? 'border-brand-500 bg-brand-500/5 shadow-[0_0_15px_rgba(124,58,237,0.1)]' 
                          : 'border-white/5 hover:border-white/10 bg-white/5'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 shrink-0" />}
                          <h4 className="font-semibold text-white text-xs truncate">{note.title}</h4>
                        </div>
                        <button 
                          onClick={(e) => handleDeleteNote(note._id, e)}
                          className="opacity-0 group-hover:opacity-100 text-white/35 hover:text-red-400 transition-all p-0.5 rounded hover:bg-white/5 shrink-0"
                          title="Delete note"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                      
                      <p className="text-white/40 text-[10px] line-clamp-2 leading-normal mb-2">
                        {note.content}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] font-bold text-brand-300 bg-brand-500/10 px-1.5 py-0.5 rounded uppercase tracking-wide">
                          {note.subject || 'General'}
                        </span>
                        <span className="text-[8px] text-white/20">
                          {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="flex h-full overflow-hidden bg-[#040406]">
      {/* 1. Desktop Notes Sidebar (Left Column) */}
      <div className="hidden lg:flex flex-col w-[350px] border-r border-[#1f1e2e] bg-[#090810] shrink-0 h-full overflow-y-auto p-5 space-y-6">
        {renderNotesSidebar()}
      </div>

      {/* 2. Chat Workspace (Right Column / Full Mobile Viewport) */}
      <div className="flex-1 flex flex-col h-full overflow-hidden relative">
        {/* Chat Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1f1e2e] bg-[#07060b]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-500/20 border border-brand-500/30 rounded-xl flex items-center justify-center shadow-[0_0_15px_rgba(124,58,237,0.15)]">
              <Bot size={20} className="text-brand-400" />
            </div>
            <div className="text-left">
              <h2 className="font-semibold text-white">CampusGenie Chat</h2>
              <div className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <p className="text-[10px] text-white/50 uppercase tracking-wider font-bold">
                  AI Study Partner
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            {/* Mobile Notes Drawer Trigger */}
            <Button 
              variant="muted" 
              size="sm" 
              className="lg:hidden flex items-center gap-1.5 bg-brand-500/10 border-brand-500/30 text-brand-300"
              onClick={() => setIsMobileDrawerOpen(true)}
              leftIcon={<FolderOpen size={16} />}
            >
              Notes
            </Button>
            
            {messages.length > 0 && (
              <Button variant="muted" size="sm" leftIcon={<RefreshCw size={14} />} onClick={clearChat}>
                Reset
              </Button>
            )}
          </div>
        </div>

        {/* Messages list */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6 space-y-5">
          {messages.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-8">
              <div className="w-20 h-20 bg-gradient-brand rounded-3xl flex items-center justify-center mx-auto mb-5 shadow-[0_0_25px_rgba(124,58,237,0.4)]">
                <BrainCircuit size={36} className="text-white animate-pulse" />
              </div>
              <h3 className="text-xl font-display font-bold text-white mb-2">CampusGenie Academic Chat</h3>
              <p className="text-white/40 text-sm mb-8 max-w-sm mx-auto">
                Attach your study notes to chat directly with them, or ask general questions to clarify concepts.
              </p>
              
              {/* If user has notes and has not selected one, show a little prompt */}
              {notes.length > 0 && !selectedNoteId && (
                <div className="mb-6 p-4 glass-card border-brand-500/20 max-w-md mx-auto rounded-xl">
                  <p className="text-xs text-brand-300">💡 Tap a study note in your sidebar to chat directly using its content!</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                {getPills().map((pill) => (
                  <motion.button
                    key={pill.label} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    onClick={() => sendMessage(pill.text)}
                    className="glass-card px-4 py-3 text-sm text-white/70 hover:text-white hover:border-brand-500/30 text-left transition-all flex items-center justify-between"
                  >
                    <span>{pill.label}</span>
                    <ChevronRight size={14} className="text-white/30" />
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            <>
              {messages.map((msg, i) => <ChatMessage key={i} msg={msg} onRetry={handleRetry} />)}
              <AnimatePresence>
                {isLoading && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 text-left">
                    <div className="w-8 h-8 rounded-xl bg-brand-500/20 border border-brand-500/30 flex items-center justify-center">
                      <Bot size={14} className="text-brand-400" />
                    </div>
                    <div className="glass-card px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-1">
                      {[0, 1, 2].map((i) => (
                        <motion.div key={i} className="w-2 h-2 bg-brand-400 rounded-full"
                          animate={{ y: [0, -6, 0] }}
                          transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
              <div ref={bottomRef} />
            </>
          )}
        </div>

        {/* Selected note context banner */}
        {selectedNoteId && (
          <div className="flex items-center justify-between px-6 py-2 bg-brand-950/40 border-t border-brand-500/20 text-xs text-brand-300">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75 animate-duration-1000"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-500"></span>
              </span>
              <span className="text-left">
                Active Study Context: <strong>{notes.find(n => n._id === selectedNoteId)?.title}</strong>
              </span>
            </div>
            <button 
              onClick={() => setSelectedNoteId(null)} 
              className="text-white/40 hover:text-white/80 p-0.5 rounded-full hover:bg-white/5 transition-all"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Action Pills row above input bar */}
        {messages.length > 0 && (
          <div className="px-4 py-2 border-t border-[#1f1e2e] bg-[#06050a] overflow-x-auto flex gap-2 no-scrollbar">
            {getPills().map((pill) => (
              <button
                key={pill.label}
                onClick={() => sendMessage(pill.text)}
                className="whitespace-nowrap px-3 py-1.5 rounded-full bg-[#131221] border border-brand-500/10 hover:border-brand-500/30 text-white/70 hover:text-white text-xs transition-all flex items-center gap-1 shadow-sm shrink-0"
              >
                {pill.label}
              </button>
            ))}
          </div>
        )}

        {/* Input Bar */}
        <div className="px-4 sm:px-6 py-4 border-t border-[#1f1e2e] bg-[#07060b]">
          <div className="flex gap-3 items-end">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={selectedNoteId ? "Ask a question about this note..." : "Ask anything academic... (Enter to send)"}
              rows={1}
              className="flex-1 input-field resize-none min-h-[48px] max-h-32 py-3 leading-relaxed"
              style={{ height: 'auto' }}
              onInput={(e) => {
                e.target.style.height = 'auto';
                e.target.style.height = e.target.scrollHeight + 'px';
              }}
            />
            <Button
              onClick={() => sendMessage()}
              isLoading={isLoading}
              disabled={!input.trim() || isLoading}
              size="icon"
              className="h-12 w-12 flex-shrink-0 shadow-[0_0_15px_rgba(124,58,237,0.3)] hover:shadow-[0_0_20px_rgba(124,58,237,0.5)] transition-all"
            >
              <Send size={18} />
            </Button>
          </div>
          <p className="text-[10px] text-white/20 mt-2 text-center font-medium">
            Note content is injected directly as AI prompt context.
          </p>
        </div>
      </div>

      {/* 3. Mobile Notes Bottom Sheet/Drawer Overlay */}
      <AnimatePresence>
        {isMobileDrawerOpen && (
          <>
            {/* Backdrop */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileDrawerOpen(false)}
              className="lg:hidden fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
            />
            {/* Drawer */}
            <motion.div 
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="lg:hidden fixed bottom-0 left-0 right-0 h-[80vh] bg-[#090810] border-t border-[#1f1e2e] rounded-t-3xl z-50 flex flex-col p-5 overflow-hidden"
            >
              {/* Drawer Handle */}
              <div className="w-12 h-1.5 bg-white/10 rounded-full mx-auto mb-4 shrink-0" />
              
              <div className="flex items-center justify-between mb-4 shrink-0">
                <h3 className="font-display font-bold text-white text-lg flex items-center gap-2">
                  <FolderOpen size={18} className="text-brand-400" />
                  Study Notes Context
                </h3>
                <button 
                  onClick={() => setIsMobileDrawerOpen(false)}
                  className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/50 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto space-y-6 pb-6 pr-1">
                {renderNotesSidebar()}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
