// ============================================================
// pages/ocr/OCRPage.jsx — Upload image, extract text with Gemini
// ============================================================
import { useState, useCallback, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Upload, Copy, FileText, Sparkles, X, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { ocrService } from '@services/ocr.service.js';
import useUIStore from '@store/uiStore.js';
import Button from '@components/ui/Button.jsx';

export default function OCRPage() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const { setPageTitle } = useUIStore();

  useEffect(() => { setPageTitle('Scan Notes'); }, [setPageTitle]);

  const onDrop = useCallback((accepted) => {
    if (!accepted.length) return;
    const f = accepted[0];
    setFile(f);
    setResult(null);
    setPreview(URL.createObjectURL(f));
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': ['.jpg', '.jpeg', '.png', '.webp'] },
    maxSize: 10 * 1024 * 1024,
    multiple: false,
    onDropRejected: (files) => {
      toast.error(files[0]?.errors[0]?.message || 'Invalid file');
    },
  });

  const extractText = async () => {
    if (!file) return;
    setIsExtracting(true);
    setUploadProgress(0);
    try {
      const res = await ocrService.extractText(file, (e) => {
        if (e.total) setUploadProgress(Math.round((e.loaded / e.total) * 100));
      });
      setResult(res.data);
      toast.success('Text extracted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'OCR extraction failed');
    } finally {
      setIsExtracting(false);
      setUploadProgress(0);
    }
  };

  const copyText = () => {
    navigator.clipboard.writeText(result.extractedText);
    toast.success('Copied to clipboard!');
  };

  const reset = () => { setFile(null); setPreview(null); setResult(null); };

  return (
    <div className="page-container space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-11 h-11 bg-accent-500/20 border border-accent-500/30 rounded-xl flex items-center justify-center">
          <Camera size={22} className="text-accent-400" />
        </div>
        <div>
          <h2 className="text-xl font-display font-bold text-white">Scan Notes</h2>
          <p className="text-white/40 text-sm">Extract text from images using Gemini Vision AI</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload zone */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {!file ? (
              <motion.div
                key="dropzone"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                {...getRootProps()}
                className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 ${
                  isDragActive
                    ? 'border-brand-400 bg-brand-500/10'
                    : 'border-surface-dark-border hover:border-brand-500/50 hover:bg-brand-500/5'
                }`}
              >
                <input {...getInputProps()} />
                <div className="w-16 h-16 bg-brand-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <Upload size={28} className="text-brand-400" />
                </div>
                <p className="font-semibold text-white mb-1">
                  {isDragActive ? 'Drop it here!' : 'Drop your image here'}
                </p>
                <p className="text-white/40 text-sm">or click to browse</p>
                <p className="text-white/20 text-xs mt-3">JPEG, PNG, WEBP • Max 10MB</p>
              </motion.div>
            ) : (
              <motion.div
                key="preview"
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                className="relative"
              >
                <img src={preview} alt="Preview" className="w-full rounded-2xl object-contain max-h-80 border border-surface-dark-border" />
                <button
                  onClick={reset}
                  className="absolute top-3 right-3 w-8 h-8 bg-black/60 rounded-lg flex items-center justify-center text-white hover:bg-black/80 transition-colors"
                >
                  <X size={16} />
                </button>
                <div className="mt-3 p-3 glass-card rounded-xl flex items-center gap-3">
                  <FileText size={16} className="text-brand-400 flex-shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{file.name}</p>
                    <p className="text-xs text-white/40">{(file.size / 1024).toFixed(1)} KB</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {file && (
            <Button
              fullWidth size="lg" isLoading={isExtracting}
              leftIcon={<Sparkles size={18} />}
              onClick={extractText}
            >
              {isExtracting ? `Extracting... ${uploadProgress}%` : 'Extract Text with AI'}
            </Button>
          )}
        </div>

        {/* Result */}
        <div>
          <AnimatePresence>
            {result ? (
              <motion.div
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className="glass-card-elevated rounded-2xl h-full flex flex-col"
              >
                <div className="flex items-center justify-between p-4 border-b border-surface-dark-border">
                  <div className="flex items-center gap-2">
                    <CheckCircle size={16} className="text-emerald-400" />
                    <span className="text-sm font-medium text-white">Extracted Text</span>
                    <span className="badge-success">{result.charCount} chars</span>
                  </div>
                  <Button variant="ghost" size="sm" leftIcon={<Copy size={14} />} onClick={copyText}>
                    Copy
                  </Button>
                </div>
                <div className="flex-1 p-4 overflow-y-auto">
                  <pre className="text-sm text-white/80 whitespace-pre-wrap font-mono leading-relaxed">
                    {result.extractedText}
                  </pre>
                </div>
              </motion.div>
            ) : (
              <div className="glass-card h-full min-h-64 flex items-center justify-center">
                <div className="text-center">
                  <Camera size={40} className="text-white/10 mx-auto mb-3" />
                  <p className="text-white/30 text-sm">Extracted text will appear here</p>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
