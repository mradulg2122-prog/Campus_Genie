// ============================================================
// pages/notes/NotesPage.jsx
// ============================================================
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, FileText, Search, Trash2, Pin } from 'lucide-react';
import toast from 'react-hot-toast';
import { noteService } from '@services/note.service.js';
import useUIStore from '@store/uiStore.js';
import Button from '@components/ui/Button.jsx';
import { PageLoader } from '@components/ui/LoadingSpinner.jsx';

function NoteCard({ note, onDelete }) {
  return (
    <motion.div
      layout initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -2 }}
      className="glass-card p-5 hover:border-brand-500/30 transition-all duration-200 group"
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: note.color || '#6366f1' }} />
          <h3 className="font-semibold text-white text-sm truncate">{note.title}</h3>
        </div>
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {note.isPinned && <Pin size={14} className="text-brand-400" />}
          <button onClick={() => onDelete(note._id)} className="text-white/30 hover:text-red-400 transition-colors p-1">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <p className="text-white/50 text-xs line-clamp-3 leading-relaxed">
        {note.content || note.ocrContent || 'No content yet'}
      </p>
      {note.tags?.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {note.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="badge-brand text-xs">{tag}</span>
          ))}
        </div>
      )}
      <p className="text-white/20 text-xs mt-3">
        {new Date(note.updatedAt).toLocaleDateString()}
      </p>
    </motion.div>
  );
}

function CreateNoteModal({ onClose, onCreate }) {
  const [form, setForm] = useState({ title: '', content: '', subject: '', tags: '', color: '#7c3aed' });

  const colors = ['#7c3aed', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#ec4899'];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    onCreate(form);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-card-elevated p-6 rounded-2xl w-full max-w-md"
      >
        <h3 className="text-lg font-display font-bold text-white mb-5">New Note</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text" placeholder="Note title *" required
            className="input-field"
            value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
          />
          <textarea
            placeholder="Content (optional)" rows={4}
            className="input-field resize-none"
            value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })}
          />
          <input
            type="text" placeholder="Subject"
            className="input-field"
            value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
          />
          <input
            type="text" placeholder="Tags (comma separated)"
            className="input-field"
            value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })}
          />
          <div>
            <p className="text-xs text-white/50 mb-2">Note color</p>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button
                  key={c} type="button"
                  onClick={() => setForm({ ...form, color: c })}
                  className={`w-7 h-7 rounded-full transition-all ${form.color === c ? 'ring-2 ring-white ring-offset-2 ring-offset-surface-dark scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="muted" fullWidth onClick={onClose}>Cancel</Button>
            <Button type="submit" fullWidth>Create Note</Button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

export default function NotesPage() {
  const [search, setSearch] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const { setPageTitle } = useUIStore();
  const queryClient = useQueryClient();

  useEffect(() => { setPageTitle('Notes'); }, [setPageTitle]);

  const { data, isLoading } = useQuery({
    queryKey: ['notes', search],
    queryFn: () => noteService.getAll({ search: search || undefined }),
  });

  const createMutation = useMutation({
    mutationFn: noteService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      setShowCreate(false);
      toast.success('Note created!');
    },
    onError: (err) => toast.error(err.response?.data?.message || 'Failed to create note'),
  });

  const deleteMutation = useMutation({
    mutationFn: noteService.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notes'] });
      toast.success('Note deleted');
    },
  });

  const notes = data?.data || [];

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex-1 relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input
            className="input-field pl-10"
            placeholder="Search notes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button leftIcon={<Plus size={18} />} onClick={() => setShowCreate(true)}>
          New Note
        </Button>
      </div>

      {/* Notes grid */}
      {isLoading ? (
        <PageLoader />
      ) : notes.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <FileText size={48} className="text-white/10 mx-auto mb-4" />
          <h3 className="text-white font-semibold mb-2">No notes yet</h3>
          <p className="text-white/40 text-sm mb-5">Create your first note or scan an image to extract text.</p>
          <Button onClick={() => setShowCreate(true)} leftIcon={<Plus size={18} />}>
            Create First Note
          </Button>
        </div>
      ) : (
        <motion.div layout className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          <AnimatePresence>
            {notes.map((note) => (
              <NoteCard
                key={note._id}
                note={note}
                onDelete={(id) => deleteMutation.mutate(id)}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Create modal */}
      <AnimatePresence>
        {showCreate && (
          <CreateNoteModal
            onClose={() => setShowCreate(false)}
            onCreate={(data) => createMutation.mutate(data)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
