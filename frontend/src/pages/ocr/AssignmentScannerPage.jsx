// ============================================================
// pages/ocr/AssignmentScannerPage.jsx — Vision OCR Scan Page
// ============================================================
import { useState, useRef, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera, Upload, Sparkles, X,
  Trash2, Plus, ArrowRight, RefreshCw, ClipboardList
} from 'lucide-react';
import toast from 'react-hot-toast';
import { ocrService } from '@services/ocr.service.js';
import { assignmentService } from '@services/assignment.service.js';
import useUIStore from '@store/uiStore.js';
import Button from '@components/ui/Button.jsx';
import Input from '@components/ui/Input.jsx';
import Card from '@components/ui/Card.jsx';
import { ScannerPreviewSkeleton } from '@components/ui/Skeleton.jsx';

export default function AssignmentScannerPage() {
  const { setPageTitle } = useUIStore();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  // Flow State
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [isScanning, setIsScanning] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setPageTitle('AI Scanner');
  }, [setPageTitle]);

  // Handle incoming file
  const processFile = (selectedFile) => {
    if (!selectedFile) return;
    if (selectedFile.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB limit.');
      return;
    }
    setFile(selectedFile);
    setPreview(URL.createObjectURL(selectedFile));
    setExtractedData(null);
  };

  // Dropzone Setup
  const onDrop = useCallback((accepted) => {
    if (accepted && accepted.length > 0) {
      processFile(accepted[0]);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxSize: 5 * 1024 * 1024,
    multiple: false,
    onDropRejected: (files) => {
      toast.error(files[0]?.errors[0]?.message || 'Invalid image file.');
    },
  });

  const handleCameraChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  // Perform Gemini OCR scan
  const startScan = async () => {
    if (!file) return;
    setIsScanning(true);
    try {
      toast.loading('Analyzing assignment layout...', { id: 'ocr-scan-status' });
      const response = await ocrService.scanAssignment(file);
      
      setExtractedData(response.data);
      toast.success('Assignment details extracted successfully!', { id: 'ocr-scan-status' });
    } catch (err) {
      toast.error(err.response?.data?.message || err.message || 'Scanning failed.', { id: 'ocr-scan-status' });
    } finally {
      setIsScanning(false);
    }
  };

  // Form Field Updates
  const handleFieldChange = (field, value) => {
    setExtractedData((prev) => ({
      ...prev,
      [field]: value
    }));
  };

  // Checklist updates
  const handleTaskChange = (index, value) => {
    setExtractedData((prev) => {
      const updatedTasks = [...prev.tasks];
      updatedTasks[index] = value;
      return { ...prev, tasks: updatedTasks };
    });
  };

  const handleAddTask = () => {
    setExtractedData((prev) => ({
      ...prev,
      tasks: [...prev.tasks, '']
    }));
  };

  const handleRemoveTask = (index) => {
    setExtractedData((prev) => {
      const updatedTasks = prev.tasks.filter((_, i) => i !== index);
      return { ...prev, tasks: updatedTasks };
    });
  };

  // Submit to Kanban board
  const saveAssignment = async (e) => {
    e.preventDefault();
    if (!extractedData.title.trim()) {
      toast.error('Assignment title is required');
      return;
    }
    if (!extractedData.subject.trim()) {
      toast.error('Assignment subject is required');
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        title: extractedData.title.trim(),
        subject: extractedData.subject.trim(),
        description: extractedData.description.trim(),
        dueDate: extractedData.dueDate ? new Date(extractedData.dueDate).toISOString() : new Date().toISOString(),
        priority: extractedData.priority || 'medium',
        estimatedHours: Number(extractedData.estimatedHours) || 0,
        tags: [extractedData.subject.toLowerCase().replace(/\s+/g, '-')],
        // Clean empty checklist entries
        tasks: extractedData.tasks.map(t => t.trim()).filter(Boolean)
      };

      await assignmentService.create(payload);
      toast.success('Saved to Kanban Workspace!');
      navigate('/assignments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save assignment');
    } finally {
      setIsSaving(false);
    }
  };

  const resetFlow = () => {
    setFile(null);
    setPreview(null);
    setExtractedData(null);
    setIsScanning(false);
  };

  return (
    <div className="page-container space-y-6">
      {/* ── Title block ── */}
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-brand-500/20 border border-brand-500/30 rounded-xl flex items-center justify-center">
          <Camera size={22} className="text-brand-400" />
        </div>
        <div>
          <h2 className="text-xl font-display font-bold text-white">AI Scanner</h2>
          <p className="text-white/40 text-sm">Automatically extract and plan assignments from photos</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* ── Left side: Image upload/camera panel ── */}
        <div className="lg:col-span-5 space-y-4">
          <Card elevated className="p-5 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-white/80 flex items-center gap-2">
              <Upload size={16} className="text-brand-400" /> Source Image
            </h3>

            <AnimatePresence mode="wait">
              {!file ? (
                <motion.div
                  key="upload-zone"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col gap-4"
                >
                  {/* Dropzone */}
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
                      isDragActive
                        ? 'border-brand-400 bg-brand-500/10'
                        : 'border-surface-dark-border hover:border-brand-500/40 hover:bg-brand-500/5'
                    }`}
                  >
                    <input {...getInputProps()} />
                    <div className="w-12 h-12 bg-brand-500/10 rounded-2xl flex items-center justify-center mx-auto mb-3">
                      <Upload size={22} className="text-brand-400" />
                    </div>
                    <p className="font-semibold text-white text-sm mb-1">
                      {isDragActive ? 'Drop image here' : 'Drag & drop image'}
                    </p>
                    <p className="text-white/40 text-xs">JPEG, PNG, WEBP up to 5MB</p>
                  </div>

                  {/* Mobile Camera capture trigger */}
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs text-white/20">or</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl font-semibold text-white bg-white/5 hover:bg-white/10 border border-white/5 transition-all text-sm"
                  >
                    <Camera size={16} /> Use Device Camera
                  </button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    capture="environment"
                    onChange={handleCameraChange}
                    className="hidden"
                  />
                </motion.div>
              ) : (
                <motion.div
                  key="image-preview"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="flex flex-col gap-4"
                >
                  <div className="relative rounded-xl overflow-hidden border border-white/5 bg-black/40 aspect-[4/3] flex items-center justify-center group">
                    <img
                      src={preview}
                      alt="Scanned source"
                      className="max-w-full max-h-full object-contain"
                    />

                    {/* Scanning Laser Animation overlay */}
                    {isScanning && (
                      <div className="absolute inset-0 bg-brand-500/5 pointer-events-none">
                        <motion.div
                          className="absolute left-0 right-0 h-1 bg-gradient-to-r from-transparent via-brand-400 to-transparent shadow-[0_0_8px_#8b5cf6]"
                          animate={{ top: ['0%', '100%', '0%'] }}
                          transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                        />
                      </div>
                    )}

                    {!isScanning && !extractedData && (
                      <button
                        onClick={resetFlow}
                        className="absolute top-2.5 right-2.5 p-1.5 rounded-lg bg-black/60 hover:bg-black/80 text-white/70 hover:text-white transition-colors"
                      >
                        <X size={16} />
                      </button>
                    )}
                  </div>

                  {/* Scan CTA Trigger */}
                  {!extractedData && (
                    <Button
                      variant="brand"
                      className="w-full"
                      leftIcon={<Sparkles size={16} />}
                      isLoading={isScanning}
                      onClick={startScan}
                    >
                      Extract Assignment Details
                    </Button>
                  )}

                  {extractedData && (
                    <button
                      onClick={resetFlow}
                      className="w-full py-2.5 px-4 rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 text-white/70 text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                    >
                      <RefreshCw size={14} /> Scan Another Photo
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        </div>

        {/* ── Right side: Structured Preview Card ── */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <AnimatePresence mode="wait">
            {isScanning && (
              <motion.div
                key="skeleton-loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full"
              >
                <ScannerPreviewSkeleton />
              </motion.div>
            )}

            {!isScanning && !extractedData && (
              <motion.div
                key="placeholder-state"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="glass-card bg-surface-dark-card/10 border-dashed border-white/5 py-24 px-6 flex flex-col items-center text-center justify-center"
              >
                <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/5 flex items-center justify-center text-white/30 mb-4">
                  <Sparkles size={24} className="stroke-[1.5] animate-pulse" />
                </div>
                <h3 className="font-display font-semibold text-white text-base mb-1.5">
                  Scan results will appear here
                </h3>
                <p className="text-white/40 text-xs max-w-xs leading-relaxed">
                  Provide an assignment photo on the left to extract structured calendar schedules and sub-tasks instantly.
                </p>
              </motion.div>
            )}

            {!isScanning && extractedData && (
              <motion.div
                key="preview-form"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 15 }}
                className="w-full"
              >
                <form onSubmit={saveAssignment} className="glass-card p-6 border-white/10 flex flex-col gap-5 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-brand" />
                  
                  <div className="flex items-center justify-between pb-3 border-b border-surface-dark-border/40">
                    <h3 className="text-md font-display font-bold text-white flex items-center gap-2">
                      <ClipboardList size={18} className="text-brand-400" /> Confirm Assignment Details
                    </h3>
                    <span className="text-[10px] font-bold text-brand-400 bg-brand-500/10 px-2 py-0.5 rounded-full border border-brand-500/20 uppercase tracking-wide">
                      AI Generated
                    </span>
                  </div>

                  {/* Title */}
                  <Input
                    label="Assignment Title"
                    required
                    placeholder="e.g. CS302 homework 4"
                    value={extractedData.title}
                    onChange={(e) => handleFieldChange('title', e.target.value)}
                  />

                  {/* Grid Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Subject"
                      required
                      placeholder="e.g. Mathematics"
                      value={extractedData.subject}
                      onChange={(e) => handleFieldChange('subject', e.target.value)}
                    />

                    <Input
                      label="Due Date"
                      type="date"
                      value={extractedData.dueDate}
                      onChange={(e) => handleFieldChange('dueDate', e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Priority */}
                    <div className="flex flex-col gap-1.5">
                      <label className="text-sm font-medium text-white/70">Priority</label>
                      <div className="relative">
                        <select
                          value={extractedData.priority}
                          onChange={(e) => handleFieldChange('priority', e.target.value)}
                          className="input-field py-3 pr-8 text-sm appearance-none cursor-pointer"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="urgent">Urgent</option>
                        </select>
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none text-xs">
                          ▼
                        </div>
                      </div>
                    </div>

                    {/* Estimated Hours */}
                    <Input
                      label="Estimated Study Hours"
                      type="number"
                      min="0"
                      step="0.5"
                      placeholder="e.g. 3.5"
                      value={extractedData.estimatedHours}
                      onChange={(e) => handleFieldChange('estimatedHours', e.target.value)}
                    />
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-1.5">
                    <label className="text-sm font-medium text-white/70">Description & Guidelines</label>
                    <textarea
                      placeholder="Details extracted from image..."
                      value={extractedData.description}
                      onChange={(e) => handleFieldChange('description', e.target.value)}
                      className="input-field h-24 py-2 resize-none"
                      maxLength={2000}
                    />
                  </div>

                  {/* Checklist Sub-tasks */}
                  <div className="flex flex-col gap-2.5">
                    <label className="text-sm font-medium text-white/70 flex items-center justify-between">
                      <span>Tasks Checklist ({extractedData.tasks.length})</span>
                      <button
                        type="button"
                        onClick={handleAddTask}
                        className="text-2xs font-bold text-brand-400 hover:text-brand-300 flex items-center gap-0.5 border border-brand-500/20 bg-brand-500/5 px-2 py-0.5 rounded-md hover:bg-brand-500/10 transition-colors"
                      >
                        <Plus size={11} /> Add Task
                      </button>
                    </label>

                    <div className="flex flex-col gap-2 max-h-[200px] overflow-y-auto pr-1">
                      {extractedData.tasks.map((task, idx) => (
                        <div key={idx} className="flex items-center gap-2 group">
                          <span className="text-xs text-white/30 font-semibold w-4">{idx + 1}.</span>
                          <input
                            type="text"
                            value={task}
                            onChange={(e) => handleTaskChange(idx, e.target.value)}
                            placeholder={`Sub-task ${idx + 1}`}
                            className="input-field flex-1 py-1.5 px-3 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveTask(idx)}
                            className="p-2 rounded bg-white/5 hover:bg-red-500/10 text-white/40 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                      {extractedData.tasks.length === 0 && (
                        <p className="text-white/20 text-2xs italic py-2">No sub-tasks generated for this assignment.</p>
                      )}
                    </div>
                  </div>

                  {/* Form Footer Actions */}
                  <div className="flex items-center justify-end gap-3 pt-4 border-t border-surface-dark-border/40 mt-2">
                    <Button variant="muted" onClick={resetFlow} type="button">
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      variant="brand"
                      isLoading={isSaving}
                      rightIcon={<ArrowRight size={14} />}
                    >
                      Save to Kanban Board
                    </Button>
                  </div>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
