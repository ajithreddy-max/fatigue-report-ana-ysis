'use client';

import { useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardContext } from './layout';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import { UploadCloud, FileText, Loader2, Download, Trash2, Eye, FileCheck, X, AlertTriangle, TrendingUp, History, LogOut, Home, ArrowLeft } from 'lucide-react';
import { uploadReport, generateSummary, getHistory, deleteReport } from '@/lib/api';
import toast from 'react-hot-toast';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

// Analyze Section Component (Unified Upload, Summary, and Risk)
function AnalyzeSection({ onCompleted, onBackToDashboard }: { onCompleted: () => void; onBackToDashboard: () => void }) {
  const [subSection, setSubSection] = useState<'select' | 'generate'>('select');
  const [files, setFiles] = useState<{ id: string; name: string; content: string }[]>([]);
  const [manualText, setManualText] = useState('');
  const [length, setLength] = useState('medium');
  const [processing, setProcessing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFile = async (file: File) => {
    const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'text/plain'];
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(pdf|docx|txt)$/i)) {
      toast.error(`Invalid file type: ${file.name}`);
      return;
    }

    setUploading(true);
    try {
      const response = await uploadReport(file);
      setFiles(prev => [...prev, { id: response.file_id, name: file.name, content: response.content }]);
      toast.success(`${file.name} uploaded`);
    } catch (error: any) {
      toast.error(`Failed to upload ${file.name}`);
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    const droppedFiles = Array.from(e.dataTransfer.files);
    for (const file of droppedFiles) {
      await handleFile(file);
    }
  };

  const removeFile = (id: string) => {
    setFiles(prev => prev.filter(f => f.id !== id));
    toast.success('File removed');
  };

  const handleGenerate = async () => {
    const combinedText = [
      manualText,
      ...files.map(f => f.content)
    ].filter(Boolean).join('\n\n');

    if (!combinedText.trim()) {
      toast.error('Please upload files or enter text first');
      return;
    }

    // Basic frontend validation for fatigue-related keywords
    const fatigueKeywords = ['fatigue', 'tired', 'sleep', 'rest', 'stress', 'work', 'pain', 'headache', 'exhaust'];
    const hasKeywords = fatigueKeywords.some(kw => combinedText.toLowerCase().includes(kw));
    const wordCount = combinedText.trim().split(/\s+/).length;

    if (!hasKeywords && wordCount < 10) {
      toast.error('Please provide more details related to fatigue or medical conditions');
      return;
    }

    setProcessing(true);
    try {
      const fileId = files.length > 0 ? files[0].id : '';
      const response = await generateSummary({ text: combinedText, length, file_id: fileId });
      setResult(response);
      toast.success('Analysis complete');
      onCompleted();
    } catch (error: any) {
      toast.error('Analysis failed');
    } finally {
      setProcessing(false);
    }
  };

  const reset = () => {
    setFiles([]);
    setManualText('');
    setResult(null);
    setSubSection('select');
  };

  const backToAnalysis = () => {
    setResult(null);
    setSubSection('select');
  };

  if (result) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6 relative">
        {/* Top Left Back to Analysis Button */}
        <div className="absolute -top-4 left-0 z-10">
          <button
            onClick={backToAnalysis}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all border border-white/20"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3px]" />
            Back to Analysis
          </button>
        </div>

        <div className="flex justify-between items-center pt-16">
          <h2 className="text-3xl font-bold text-foreground">Analysis Results</h2>
          <button onClick={reset} className="px-6 py-3 bg-primary text-white rounded-xl font-bold hover:shadow-lg transition-all">
            Start New Analysis
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Summary & Details */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass p-6 rounded-2xl">
              <h3 className="text-xl font-semibold mb-3 flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-primary" />
                Summary
              </h3>
              <p className="text-white dark:text-sky-100 leading-relaxed">{result.summary}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass p-6 rounded-2xl">
                <h3 className="text-xl font-semibold mb-3 text-foreground">Identified Causes</h3>
                <ul className="space-y-2">
                  {result.causes.map((cause: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-white dark:text-pink-100">
                      <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                      <span>{cause}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="glass p-6 rounded-2xl">
                <h3 className="text-xl font-semibold mb-3 text-foreground">Precautions</h3>
                <ul className="space-y-2">
                  {result.precautions.map((prec: string, i: number) => (
                    <li key={i} className="flex items-start gap-2 text-white dark:text-sky-100">
                      <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                      <span>{prec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Risk Gauge */}
          <div className="space-y-6">
            <div className="glass p-8 rounded-2xl text-center">
              <h3 className="text-xl font-semibold mb-6 text-foreground">Risk Assessment</h3>
              <div className="relative w-48 h-48 mx-auto mb-6">
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="12"
                    fill="transparent"
                    className="text-gray-200 dark:text-gray-700"
                  />
                  <motion.circle
                    initial={{ strokeDasharray: "0 553" }}
                    animate={{ strokeDasharray: `${(result.risk_score / 100) * 553} 553` }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                    cx="96"
                    cy="96"
                    r="88"
                    stroke={
                      result.risk_level === 'low' ? '#10b981' :
                      result.risk_level === 'moderate' ? '#f59e0b' : '#ef4444'
                    }
                    strokeWidth="12"
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold text-foreground">{result.risk_score}</span>
                  <span className="text-sm text-sky-400 font-bold">/ 100</span>
                </div>
              </div>
              <h4 className={`text-2xl font-bold capitalize mb-2 ${
                result.risk_level === 'low' ? 'text-green-400' :
                result.risk_level === 'moderate' ? 'text-yellow-400' : 'text-red-400'
              }`}>
                {result.risk_level} Risk
              </h4>
              <p className="text-sm text-pink-200 font-medium">
                Based on keyword analysis and pattern matching.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  if (subSection === 'select') {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 relative">
        {/* Top Left Back to Dashboard Button */}
        <div className="absolute -top-4 left-0 z-10">
          <button
            onClick={onBackToDashboard}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all border border-white/20"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3px]" />
            Back to Dashboard
          </button>
        </div>

        <div className="pt-12">
          <h2 className="text-5xl font-black text-white mb-12 tracking-tight text-center">
            <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
              Select Analysis Option
            </span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-5xl mx-auto">
            <motion.button
              whileHover={{ scale: 1.02, y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSubSection('generate')}
              className="group glass p-12 rounded-[3rem] bg-white/5 backdrop-blur-xl border-2 border-primary/10 hover:border-primary transition-all text-left shadow-xl"
            >
              <div className="w-20 h-20 bg-primary/10 rounded-[2rem] flex items-center justify-center mb-8 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                <FileText className="w-10 h-10" />
              </div>
              <h3 className="text-3xl font-bold mb-4 text-white tracking-tight">Generate Summary</h3>
              <p className="text-lg text-sky-200 leading-relaxed font-medium">
                Analyze your fatigue condition reports and text to generate a detailed summary, 
                identify causes, and receive precautions.
              </p>
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.02, y: -5 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                reset();
                setSubSection('generate');
              }}
              className="group glass p-12 rounded-[3rem] bg-white/5 backdrop-blur-xl border-2 border-secondary/10 hover:border-secondary transition-all text-left shadow-xl"
            >
              <div className="w-20 h-20 bg-secondary/10 rounded-[2rem] flex items-center justify-center mb-8 group-hover:bg-secondary group-hover:text-white transition-all duration-500">
                <UploadCloud className="w-10 h-10" />
              </div>
              <h3 className="text-3xl font-bold mb-4 text-white tracking-tight">New Analysis</h3>
              <p className="text-lg text-pink-200 leading-relaxed font-medium">
                Start a fresh fatigue risk assessment with multi-file upload support and 
                integrated analysis results.
              </p>
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8 relative">
      {/* Top Left Back to Selection Button */}
      <div className="absolute -top-4 left-0 z-10">
        <button
          onClick={() => setSubSection('select')}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all border border-white/20"
        >
          <ArrowLeft className="w-4 h-4 stroke-[3px]" />
          Back to Analysis
        </button>
      </div>

      <div className="flex justify-between items-center pt-16">
        <h2 className="text-3xl font-bold text-foreground">Analyze Fatigue Condition</h2>
        {processing && <Loader2 className="w-6 h-6 animate-spin text-primary" />}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Input Sources */}
        <div className="space-y-6">
          {/* File Upload Area */}
          <div
            onDragEnter={() => setDragActive(true)}
            onDragLeave={() => setDragActive(false)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
            className={`glass p-8 rounded-2xl border-2 border-dashed transition-all ${
              dragActive ? 'border-primary bg-primary/5' : 'border-gray-300 dark:border-gray-600'
            }`}
          >
            <UploadCloud className="w-12 h-12 mx-auto mb-3 text-primary" />
            <p className="text-center font-medium mb-1 text-foreground">Drag & drop files</p>
            <p className="text-center text-sm text-sky-400 font-bold mb-4">PDF, DOCX, TXT supported</p>
            <input
              type="file"
              multiple
              accept=".pdf,.docx,.txt"
              onChange={(e) => {
                if (e.target.files) {
                  Array.from(e.target.files).forEach(handleFile);
                }
              }}
              className="hidden"
              id="file-upload-analyze"
            />
            <label
              htmlFor="file-upload-analyze"
              className="block w-40 mx-auto px-4 py-2 bg-primary text-white rounded-lg text-center cursor-pointer hover:bg-primary-dark transition-all"
            >
              {uploading ? <Loader2 className="w-5 h-5 mx-auto animate-spin" /> : 'Browse Files'}
            </label>
          </div>

          {/* Visible File List */}
          <AnimatePresence>
            {files.length > 0 && (
              <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="space-y-2">
                <h4 className="text-sm font-semibold text-pink-400 uppercase tracking-wider">Uploaded Files</h4>
                <div className="space-y-2">
                  {files.map(file => (
                    <motion.div key={file.id} initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: 20, opacity: 0 }} className="flex items-center justify-between p-3 bg-white/50 dark:bg-slate-800/50 rounded-xl border border-gray-200 dark:border-gray-700">
                      <div className="flex items-center gap-3 overflow-hidden">
                        <FileText className="w-5 h-5 text-blue-500 flex-shrink-0" />
                        <span className="text-sm font-medium truncate text-foreground">{file.name}</span>
                      </div>
                      <button onClick={() => removeFile(file.id)} className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500 rounded-lg transition-all">
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Text Input */}
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-sky-400 uppercase tracking-wider">Manual Text Input</h4>
            <textarea
              value={manualText}
              onChange={(e) => setManualText(e.target.value)}
              className="w-full h-48 px-4 py-3 glass rounded-2xl focus:ring-2 focus:ring-primary focus:outline-none text-foreground resize-none"
              placeholder="Enter or paste additional details here..."
            />
          </div>
        </div>

        {/* Right: Options & Action */}
        <div className="space-y-6">
          <div className="glass p-6 rounded-2xl">
            <h3 className="text-lg font-semibold mb-4 text-foreground">Summary Length</h3>
            <div className="grid grid-cols-3 gap-3">
              {['short', 'medium', 'long'].map((len) => (
                <button
                  key={len}
                  onClick={() => setLength(len)}
                  className={`py-3 rounded-xl border-2 transition-all capitalize font-medium ${
                    length === len
                      ? 'border-primary bg-primary text-white shadow-md'
                      : 'border-gray-200 dark:border-gray-700 text-foreground hover:border-primary'
                  }`}
                >
                  {len}
                </button>
              ))}
            </div>
          </div>

          <div className="glass p-6 rounded-2xl bg-gradient-to-br from-blue-500/10 to-purple-500/10">
            <h3 className="text-lg font-semibold mb-2 text-foreground">Ready to analyze?</h3>
            <p className="text-sm text-sky-100 font-medium mb-6">
              Our AI will process your reports and text to generate a summary, identify causes, and assess risk levels.
            </p>
            <button
              onClick={handleGenerate}
              disabled={processing || (!manualText.trim() && files.length === 0)}
              className="w-full py-4 bg-primary text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all disabled:opacity-50 disabled:translate-y-0"
            >
              {processing ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </span>
              ) : 'Generate Full Analysis'}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// History Section Component
function HistorySection({ onUpdated }: { onUpdated?: () => void }) {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [viewMode, setViewMode] = useState<'overview' | 'list'>('overview');
  const [filter, setFilter] = useState<'all' | 'high' | 'moderate' | 'low'>('all');

  const fetchHistory = async () => {
    try {
      const response = await getHistory();
      setHistory(response.history || []);
      if (onUpdated) onUpdated();
    } catch (error: any) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (reportId: string) => {
    try {
      await deleteReport(reportId);
      toast.success('Report deleted');
      fetchHistory();
    } catch (error: any) {
      toast.error('Failed to delete report');
    }
  };

  const handleDownload = async (report: any) => {
    const toastId = toast.loading('Preparing PDF report...');
    try {
      // Create a temporary container for the report
      const container = document.createElement('div');
      container.style.position = 'absolute';
      container.style.left = '-9999px';
      container.style.top = '0';
      container.style.width = '800px'; // Fixed width for consistent PDF layout
      container.style.backgroundColor = '#020617';
      container.style.color = '#f1f5f9';
      container.style.padding = '40px';
      container.style.fontFamily = "'Inter', sans-serif";
      
      const riskColor = report.risk_level === 'high' ? '#f87171' : 
                        report.risk_level === 'moderate' ? '#fbbf24' : '#34d399';
      
      container.innerHTML = `
        <div style="max-width: 800px; margin: 0 auto;">
          <div style="text-align: center; margin-bottom: 40px; padding: 40px; background: linear-gradient(135deg, rgba(59, 130, 246, 0.1), rgba(168, 85, 247, 0.1)); border-radius: 40px; border: 1px solid rgba(255, 255, 255, 0.1);">
            <div style="font-size: 24px; font-weight: 900; margin-bottom: 10px; background: linear-gradient(to right, #3b82f6, #a855f7); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">FatigueRisk</div>
            <h1 style="font-size: 40px; font-weight: 900; margin: 0; color: #ffffff;">Fatigue Risk Report</h1>
            <div style="color: #94a3b8; font-weight: 600; margin-top: 10px;">Generated on ${new Date(report.created_at).toLocaleString()}</div>
          </div>

          <div style="display: grid; grid-template-columns: 2fr 1fr; gap: 20px; margin-bottom: 30px;">
            <div style="background: rgba(15, 23, 42, 0.8); border-radius: 24px; padding: 24px; border: 1px solid rgba(255, 255, 255, 0.05);">
              <h2 style="font-size: 16px; font-weight: 800; margin-top: 0; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 1px; color: #3b82f6;">Executive Summary</h2>
              <div style="font-size: 16px; color: #f1f5f9; line-height: 1.6;">${report.summary}</div>
            </div>
            <div style="background: rgba(15, 23, 42, 0.8); border-radius: 24px; padding: 24px; border: 1px solid rgba(255, 255, 255, 0.05); text-align: center;">
              <h2 style="font-size: 16px; font-weight: 800; margin-top: 0; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 1px; color: #3b82f6;">Risk Level</h2>
              <div style="display: inline-block; padding: 8px 16px; border-radius: 12px; font-weight: 900; text-transform: uppercase; font-size: 12px; margin-bottom: 16px; background: ${riskColor}33; color: ${riskColor}; border: 1px solid ${riskColor}4d;">
                ${report.risk_level} Risk
              </div>
              <div style="font-size: 56px; font-weight: 900; color: ${riskColor}; line-height: 1;">${report.risk_score}</div>
              <div style="color: #94a3b8; font-size: 12px; font-weight: 600; margin-top: 8px;">Risk Score / 100</div>
            </div>
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 30px;">
            <div style="background: rgba(15, 23, 42, 0.8); border-radius: 24px; padding: 24px; border: 1px solid rgba(255, 255, 255, 0.05);">
              <h2 style="font-size: 16px; font-weight: 800; margin-top: 0; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 1px; color: #3b82f6;">Identified Causes</h2>
              ${report.causes.map((c: string) => `
                <div style="display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; color: #f1f5f9; font-size: 14px;">
                  <div style="width: 6px; height: 6px; border-radius: 50%; background: #3b82f6; margin-top: 6px; flex-shrink: 0;"></div>
                  <div>${c}</div>
                </div>
              `).join('')}
            </div>
            <div style="background: rgba(15, 23, 42, 0.8); border-radius: 24px; padding: 24px; border: 1px solid rgba(255, 255, 255, 0.05);">
              <h2 style="font-size: 16px; font-weight: 800; margin-top: 0; margin-bottom: 16px; text-transform: uppercase; letter-spacing: 1px; color: #10b981;">Precautions</h2>
              ${report.precautions.map((p: string) => `
                <div style="display: flex; align-items: flex-start; gap: 10px; margin-bottom: 10px; color: #f1f5f9; font-size: 14px;">
                  <div style="width: 6px; height: 6px; border-radius: 50%; background: #10b981; margin-top: 6px; flex-shrink: 0;"></div>
                  <div>${p}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div style="text-align: center; margin-top: 40px; color: #94a3b8; font-size: 12px; font-weight: 600; border-top: 1px solid rgba(255, 255, 255, 0.05); padding-top: 20px;">
            Fatigue Risk Narrative Summarizer • Confidential Medical Report
          </div>
        </div>
      `;

      document.body.appendChild(container);

      const canvas = await html2canvas(container, {
        backgroundColor: '#020617',
        scale: 2, // Higher quality
        logging: false,
        useCORS: true
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`fatigue-report-${report.report_id.slice(0, 8)}.pdf`);

      document.body.removeChild(container);
      toast.success('Report downloaded as PDF', { id: toastId });
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF', { id: toastId });
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  const counts = {
    high: history.filter(r => r.risk_level === 'high').length,
    moderate: history.filter(r => r.risk_level === 'moderate').length,
    low: history.filter(r => r.risk_level === 'low').length,
  };

  const filteredHistory = filter === 'all' ? history : history.filter(r => r.risk_level === filter);

  if (viewMode === 'overview') {
    return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
        <h2 className="text-5xl font-black text-white mb-8 tracking-tight">
          <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">
            History Overview
          </span>
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <motion.button
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { setFilter('all'); setViewMode('list'); }}
            className="group glass p-10 rounded-[2.5rem] bg-white dark:bg-slate-800 border-2 border-primary/10 hover:border-primary transition-all text-left shadow-xl"
          >
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-all">
              <History className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-bold mb-4 text-foreground">View History</h3>
            <p className="text-sky-400 font-medium leading-relaxed">
              Access the complete list of all generated fatigue reports, including summaries and risk assessments.
            </p>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { setFilter('high'); setViewMode('list'); }}
            className="group glass p-10 rounded-[2.5rem] bg-white dark:bg-slate-800 border-2 border-red-500/10 hover:border-red-500 transition-all text-left shadow-xl hover:shadow-red-500/10"
          >
            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-red-500 group-hover:text-white transition-all duration-500">
              <AlertTriangle className="w-8 h-8 text-red-500 group-hover:text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-2 text-foreground tracking-tight">High Risk</h3>
            <p className="text-5xl font-black text-red-600 mb-4 group-hover:scale-110 transition-transform">{counts.high}</p>
            <p className="text-pink-400 font-bold leading-relaxed">Critical alerts requiring immediate intervention and medical assessment.</p>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { setFilter('moderate'); setViewMode('list'); }}
            className="group glass p-10 rounded-[2.5rem] bg-white dark:bg-slate-800 border-2 border-yellow-500/10 hover:border-yellow-500 transition-all text-left shadow-xl hover:shadow-yellow-500/10"
          >
            <div className="w-16 h-16 bg-yellow-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-yellow-500 group-hover:text-white transition-all duration-500">
              <TrendingUp className="w-8 h-8 text-yellow-500 group-hover:text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-2 text-foreground tracking-tight">Medium Risk</h3>
            <p className="text-5xl font-black text-yellow-600 mb-4 group-hover:scale-110 transition-transform">{counts.moderate}</p>
            <p className="text-sky-400 font-bold leading-relaxed">Moderate fatigue levels indicating a need for rest and workload adjustment.</p>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02, y: -5 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => { setFilter('low'); setViewMode('list'); }}
            className="group glass p-10 rounded-[2.5rem] bg-white dark:bg-slate-800 border-2 border-green-500/10 hover:border-green-500 transition-all text-left shadow-xl hover:shadow-green-500/10"
          >
            <div className="w-16 h-16 bg-green-500/10 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-green-500 group-hover:text-white transition-all duration-500">
              <FileCheck className="w-8 h-8 text-green-500 group-hover:text-white" />
            </div>
            <h3 className="text-2xl font-bold mb-2 text-foreground tracking-tight">Low Risk</h3>
            <p className="text-5xl font-black text-green-600 mb-4 group-hover:scale-110 transition-transform">{counts.low}</p>
            <p className="text-pink-400 font-bold leading-relaxed">Standard fatigue patterns with minimal risk to health and safety.</p>
          </motion.button>
        </div>
      </motion.div>
    );
  }

  return (
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6 relative">
        {/* Top Left Back to Overview Button */}
        <div className="absolute -top-4 left-0 z-10">
          <button
            onClick={() => setViewMode('overview')}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-2xl font-bold shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all border border-white/20"
          >
            <ArrowLeft className="w-4 h-4 stroke-[3px]" />
            Back to History Overview
          </button>
        </div>

        <div className="pt-16 flex justify-between items-center">
          <h2 className="text-3xl font-bold text-foreground">
            {filter === 'all' ? 'All Reports' : `${filter.charAt(0).toUpperCase() + filter.slice(1)} Risk Reports`}
          </h2>
          <span className="text-sky-400 font-bold">{filteredHistory.length} reports found</span>
        </div>
      
      {filteredHistory.length === 0 ? (
        <div className="glass p-12 rounded-2xl text-center">
          <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-xl text-pink-400 font-bold">No reports found for this filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredHistory.map((report) => (
            <motion.div key={report.report_id} layout className="glass p-6 rounded-2xl flex justify-between items-center group">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
                    report.risk_level === 'low' ? 'bg-green-100 text-green-700' :
                    report.risk_level === 'moderate' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {report.risk_level} Risk
                  </span>
                  <span className="px-2 py-0.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded text-xs font-bold uppercase">
                    {report.summary_length || 'Medium'} Length
                  </span>
                  <span className="text-xs text-sky-400 font-bold">
                    {new Date(report.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="text-white dark:text-sky-100 font-medium">{report.summary}</p>
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => { setSelectedReport(report); setShowModal(true); }} className="p-2 text-primary hover:bg-blue-500/20 rounded-lg" title="View Report">
                  <Eye className="w-5 h-5" />
                </button>
                <button onClick={() => handleDownload(report)} className="p-2 text-green-400 hover:bg-green-500/20 rounded-lg" title="Download Report">
                  <Download className="w-5 h-5" />
                </button>
                <button onClick={() => handleDelete(report.report_id)} className="p-2 text-red-400 hover:bg-red-500/20 rounded-lg" title="Delete Report">
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Modal remains largely same but updated styling */}
      <AnimatePresence>
        {showModal && selectedReport && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-md" onClick={() => setShowModal(false)}>
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }} onClick={(e) => e.stopPropagation()} className="glass bg-slate-900/90 p-8 rounded-3xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-white/10">
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h3 className="text-3xl font-black text-white mb-1">Fatigue Risk Report</h3>
                  <p className="text-sm text-sky-300 font-bold">{new Date(selectedReport.created_at).toLocaleString()}</p>
                </div>
                <button onClick={() => setShowModal(false)} className="p-2 hover:bg-white/10 rounded-xl transition-all">
                  <X className="w-6 h-6 text-white" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
                <div className="md:col-span-2 space-y-8">
                  <section>
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="text-sm font-bold text-primary uppercase tracking-widest">Executive Summary</h4>
                      <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs font-bold uppercase border border-blue-500/30">
                        {selectedReport.summary_length || 'Medium'} Length
                      </span>
                    </div>
                    <p className="text-white leading-relaxed text-xl font-medium dark:text-sky-100">{selectedReport.summary}</p>
                  </section>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <section>
                      <h4 className="text-sm font-bold text-primary uppercase tracking-widest mb-4">Causes</h4>
                      <ul className="space-y-3">
                        {selectedReport.causes.map((c: string, i: number) => (
                          <li key={i} className="flex items-start gap-3 text-white dark:text-pink-100">
                            <span className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0 shadow-[0_0_10px_rgba(59,130,246,0.5)]" />
                            <span className="text-lg font-medium">{c}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                    <section>
                      <h4 className="text-sm font-bold text-green-400 uppercase tracking-widest mb-4">Precautions</h4>
                      <ul className="space-y-3">
                        {selectedReport.precautions.map((p: string, i: number) => (
                          <li key={i} className="flex items-start gap-3 text-white dark:text-sky-100">
                            <span className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />
                            <span className="text-lg font-medium">{p}</span>
                          </li>
                        ))}
                      </ul>
                    </section>
                  </div>
                </div>
                <div className="glass bg-white/5 p-8 rounded-[2.5rem] flex flex-col items-center justify-center text-center border border-white/10">
                  <h4 className="text-sm font-bold text-sky-300 uppercase tracking-widest mb-8">Risk Level</h4>
                  <div className={`text-7xl font-black mb-2 drop-shadow-lg ${
                    selectedReport.risk_level === 'low' ? 'text-green-400' :
                    selectedReport.risk_level === 'moderate' ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {selectedReport.risk_score}
                  </div>
                  <div className={`text-2xl font-black uppercase tracking-widest ${
                    selectedReport.risk_level === 'low' ? 'text-green-400' :
                    selectedReport.risk_level === 'moderate' ? 'text-yellow-400' : 'text-red-400'
                  }`}>
                    {selectedReport.risk_level}
                  </div>
                </div>
              </div>

              <div className="flex gap-4 pt-8 border-t border-white/10">
                <button onClick={() => handleDownload(selectedReport)} className="flex-1 py-4 bg-primary text-white rounded-2xl font-black text-lg hover:shadow-[0_0_30px_rgba(59,130,246,0.4)] transition-all flex items-center justify-center gap-3">
                  <Download className="w-6 h-6" />
                  Download Report
                </button>
                <button onClick={() => setShowModal(false)} className="flex-1 py-4 bg-white/10 text-white rounded-2xl font-black text-lg hover:bg-white/20 transition-all">
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Main Dashboard Page
export default function DashboardPage() {
  const { activeSection, setActiveSection } = useContext(DashboardContext);
  const { user, logout } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState({ reports: 0, highRisk: 0, latestRisk: 'low' });

  const fetchStats = async () => {
    try {
      const response = await getHistory();
      const history = response.history || [];
      setStats({
        reports: history.length,
        highRisk: history.filter((r: any) => r.risk_level === 'high').length,
        latestRisk: history[0]?.risk_level || 'low'
      });
    } catch (error) {
      console.error('Failed to fetch stats');
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const renderSection = () => {
    const isFirstLogin = stats.reports === 0;

    switch (activeSection) {
      case 'dashboard':
        return (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            className="flex items-center justify-center min-h-[75vh] relative overflow-hidden"
          >
            {/* Background Glows */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full pointer-events-none">
              <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/10 rounded-full blur-[100px]" />
              <div className="absolute bottom-1/4 right-1/4 w-72 h-72 bg-secondary/10 rounded-full blur-[100px]" />
            </div>

            <div className="text-center relative z-10">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ 
                  duration: 0.4,
                  ease: "easeOut",
                  delay: 0.05
                }}
                className="inline-block mb-10 p-8 md:p-12 rounded-[4rem] bg-white/5 backdrop-blur-3xl border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
              >
                <h1 className="text-8xl md:text-9xl font-black tracking-tighter leading-tight">
                  <span className="bg-gradient-to-br from-primary via-secondary to-accent bg-clip-text text-transparent drop-shadow-sm">
                    {isFirstLogin ? 'Welcome' : 'Welcome back'},
                  </span>
                  <br />
                  <span className="text-white relative inline-block group">
                    {user?.name}!
                    <motion.div 
                      className="absolute -bottom-4 left-0 h-3 bg-gradient-to-r from-primary via-secondary to-accent rounded-full"
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: '100%', opacity: 1 }}
                      transition={{ duration: 0.8, delay: 0.4, ease: "circOut" }}
                    />
                    <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 via-secondary/20 to-accent/20 rounded-3xl blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  </span>
                </h1>
              </motion.div>
              
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3, duration: 0.4 }}
                className="space-y-4"
              >
                <p className="text-3xl md:text-4xl text-sky-400 font-black tracking-tight uppercase">
                  {isFirstLogin 
                    ? "Start your first fatigue analysis now"
                    : "Your personalized insights are ready"
                  }
                </p>
                <div className="flex justify-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-primary animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-secondary animate-bounce delay-100" />
                  <div className="w-2 h-2 rounded-full bg-accent animate-bounce delay-200" />
                </div>
              </motion.div>
            </div>
          </motion.div>
        );
      case 'analyze':
        return <AnalyzeSection onCompleted={fetchStats} onBackToDashboard={() => setActiveSection('dashboard')} />;
      case 'history':
        return <HistorySection onUpdated={fetchStats} />;
      default:
        return null;
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      {/* Top Right Navigation Links */}
      <div className="absolute -top-8 right-0 z-30 flex items-center gap-4">
        <motion.button
          whileHover={{ scale: 1.05, x: -5, boxShadow: '0 20px 40px rgba(37, 99, 235, 0.4)' }}
          whileTap={{ scale: 0.95 }}
          onClick={() => router.push('/')}
          className="group flex items-center gap-3 px-10 py-5 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white rounded-[2rem] font-black shadow-[0_15px_30px_-10px_rgba(37,99,235,0.5)] transition-all border border-white/20 overflow-hidden relative"
        >
          <div className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out" />
          <ArrowLeft className="w-6 h-6 stroke-[3.5px] group-hover:-translate-x-1 transition-transform" />
          <span className="text-xl tracking-tight relative z-10">Return Home</span>
        </motion.button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSection}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderSection()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

