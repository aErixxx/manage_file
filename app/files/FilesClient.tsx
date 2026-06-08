'use client';

import { useCallback, useRef, useState } from 'react';
import Navbar from '@/components/Navbar';

interface Session {
  name: string;
  email: string;
  role: string;
  permissions?: string[];
}

interface UploadedFile {
  id: string;
  name: string;
  size: number;
  type: string;
}

interface LoadingFile {
  id: string;
  name: string;
  size: number;
  type: string;
  progress: number;
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  const size = bytes / Math.pow(1024, i);
  return `${size < 10 && i > 0 ? size.toFixed(1) : Math.round(size)} ${units[i]}`;
}

function getFileIcon(type: string): string {
  if (type.startsWith('image/')) return '🖼️';
  if (type.startsWith('video/')) return '🎬';
  if (type.startsWith('audio/')) return '🎵';
  if (type.includes('pdf')) return '📄';
  if (type.includes('zip') || type.includes('rar') || type.includes('7z')) return '📦';
  if (type.includes('sheet') || type.includes('excel') || type.includes('csv')) return '📊';
  if (type.includes('word') || type.includes('document') || type.includes('text')) return '📝';
  return '📁';
}

function loadFileWithProgress(
  file: File,
  id: string,
  onProgress: (progress: number) => void
): Promise<UploadedFile> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    const startTime = Date.now();
    const minDuration = 600;

    reader.onprogress = (e) => {
      if (e.lengthComputable) {
        onProgress(Math.min(95, Math.round((e.loaded / e.total) * 95)));
      }
    };

    const finish = () => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, minDuration - elapsed);

      onProgress(100);
      setTimeout(() => {
        resolve({ id, name: file.name, size: file.size, type: file.type });
      }, remaining + 200);
    };

    reader.onload = finish;
    reader.onerror = finish;

    onProgress(8);
    reader.readAsArrayBuffer(file);
  });
}

export default function FilesClient({ session }: { session: Session }) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [loadingFiles, setLoadingFiles] = useState<LoadingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [recentlyAdded, setRecentlyAdded] = useState<Set<string>>(new Set());
  const inputRef = useRef<HTMLInputElement>(null);

  const isLoading = loadingFiles.length > 0;

  const updateLoadingProgress = useCallback((id: string, progress: number) => {
    setLoadingFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, progress } : f))
    );
  }, []);

  const addFiles = useCallback(async (fileList: FileList | File[]) => {
    const incoming = Array.from(fileList);
    if (incoming.length === 0) return;

    const placeholders: LoadingFile[] = incoming.map((file) => ({
      id: `${file.name}-${file.size}-${file.lastModified}-${Math.random()}`,
      name: file.name,
      size: file.size,
      type: file.type,
      progress: 0,
    }));

    setLoadingFiles((prev) => [...prev, ...placeholders]);

    const results = await Promise.all(
      incoming.map((file, i) =>
        loadFileWithProgress(file, placeholders[i].id, (progress) =>
          updateLoadingProgress(placeholders[i].id, progress)
        )
      )
    );

    setLoadingFiles((prev) =>
      prev.filter((f) => !placeholders.some((p) => p.id === f.id))
    );

    setFiles((prev) => [...prev, ...results]);

    const newIds = new Set(results.map((r) => r.id));
    setRecentlyAdded(newIds);
    setTimeout(() => setRecentlyAdded(new Set()), 600);
  }, [updateLoadingProgress]);

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    if (!isLoading) setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    if (!isLoading && e.dataTransfer.files.length > 0) {
      addFiles(e.dataTransfer.files);
    }
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!isLoading && e.target.files && e.target.files.length > 0) {
      addFiles(e.target.files);
      e.target.value = '';
    }
  }

  function removeFile(id: string) {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }

  function clearAll() {
    setFiles([]);
  }

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="flex min-h-screen bg-[#05070c] text-white">
      <Navbar session={session} />
      <div className="flex-1 overflow-x-hidden">
        <main className="max-w-4xl mx-auto px-6 py-8">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-white">จัดการไฟล์</h1>
            <p className="text-slate-400 text-sm mt-1">ลากไฟล์มาวางหรือเลือกไฟล์เพื่อนำเข้าและดูรายละเอียด</p>
          </div>

          {/* Drop zone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !isLoading && inputRef.current?.click()}
            className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 p-12 text-center overflow-hidden
              ${isLoading ? 'cursor-wait' : 'cursor-pointer'}
              ${isDragging && !isLoading
                ? 'border-cyan-400 bg-cyan-500/10 scale-[1.01]'
                : 'border-white/[0.12] bg-[#121524] hover:border-cyan-500/40 hover:bg-cyan-500/5'
              }`}
          >
            <input
              ref={inputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleInputChange}
              disabled={isLoading}
            />

            {/* Loading overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-[#121524]/80 backdrop-blur-sm flex flex-col items-center justify-center z-10 animate-file-fade-in">
                <div className="relative w-14 h-14 mb-4">
                  <div className="absolute inset-0 rounded-full border-2 border-cyan-500/20" />
                  <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 animate-spin" />
                  <div className="absolute inset-2 rounded-full border-2 border-transparent border-b-sky-400 animate-spin [animation-duration:1.5s] [animation-direction:reverse]" />
                </div>
                <p className="text-cyan-300 font-semibold text-sm animate-pulse">
                  กำลังโหลดไฟล์...
                </p>
                <p className="text-slate-500 text-xs mt-1">
                  {loadingFiles.length} ไฟล์
                </p>
              </div>
            )}

            <div className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-5 transition-colors
              ${isDragging && !isLoading ? 'bg-cyan-500/20' : 'bg-cyan-500/10'}`}>
              <svg className={`w-8 h-8 transition-colors ${isDragging && !isLoading ? 'text-cyan-300' : 'text-cyan-500'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
              </svg>
            </div>

            <p className="text-white font-semibold text-base mb-1">
              {isDragging && !isLoading ? 'วางไฟล์ที่นี่' : 'ลากไฟล์มาวางที่นี่'}
            </p>
            <p className="text-slate-500 text-sm">
              หรือ <span className="text-cyan-400 font-medium">คลิกเพื่อเลือกไฟล์</span> จากเครื่องของคุณ
            </p>
            <p className="text-slate-600 text-xs mt-3">รองรับหลายไฟล์พร้อมกัน</p>
          </div>

          {/* Loading file list */}
          {loadingFiles.length > 0 && (
            <div className="mt-6 animate-file-slide-up">
              <h2 className="text-sm font-semibold text-cyan-400 mb-3 flex items-center gap-2">
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                กำลังนำเข้า ({loadingFiles.length})
              </h2>
              <div className="space-y-2">
                {loadingFiles.map((file) => (
                  <div
                    key={file.id}
                    className="bg-[#121524] border border-cyan-500/20 rounded-xl px-5 py-3.5"
                  >
                    <div className="flex items-center gap-3 mb-2.5">
                      <span className="text-xl shrink-0 animate-pulse">{getFileIcon(file.type)}</span>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-white truncate">{file.name}</p>
                        <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
                      </div>
                      <span className="text-xs font-mono text-cyan-400 tabular-nums shrink-0">
                        {file.progress}%
                      </span>
                    </div>
                    <div className="h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-cyan-600 to-sky-400 transition-all duration-300 ease-out relative"
                        style={{ width: `${file.progress}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-file-shimmer rounded-full" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* File list */}
          {files.length > 0 && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-semibold text-white">
                    ไฟล์ที่นำเข้า ({files.length})
                  </h2>
                  <p className="text-slate-500 text-xs mt-0.5">
                    ขนาดรวม {formatFileSize(totalSize)}
                  </p>
                </div>
                <button
                  onClick={clearAll}
                  disabled={isLoading}
                  className="text-xs text-slate-400 hover:text-red-400 bg-white/[0.03] hover:bg-red-500/10 border border-white/[0.06] hover:border-red-500/20 px-3 py-1.5 rounded-lg transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ล้างทั้งหมด
                </button>
              </div>

              <div className="bg-[#121524] border border-white/[0.07] rounded-2xl overflow-hidden divide-y divide-white/[0.04]">
                {files.map((file) => (
                  <div
                    key={file.id}
                    className={`flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition group
                      ${recentlyAdded.has(file.id) ? 'animate-file-slide-up bg-emerald-500/5' : ''}`}
                  >
                    <span className="text-2xl shrink-0">{getFileIcon(file.type)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-white truncate">{file.name}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{formatFileSize(file.size)}</p>
                    </div>
                    {recentlyAdded.has(file.id) && (
                      <span className="text-xs text-emerald-400 font-medium shrink-0 animate-file-fade-in">
                        ✓ สำเร็จ
                      </span>
                    )}
                    <button
                      onClick={() => removeFile(file.id)}
                      className="shrink-0 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition p-1.5 rounded-lg hover:bg-red-500/10"
                      title="ลบออกจากรายการ"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {files.length === 0 && !isLoading && (
            <div className="mt-6 text-center py-10 text-slate-600 text-sm">
              <svg className="w-10 h-10 mx-auto mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.25 12.75V12A2.25 2.25 0 014.5 9.75h15A2.25 2.25 0 0121.75 12v.75m-8.69-6.44l-2.12-2.12a1.5 1.5 0 00-1.061-.44H4.5A2.25 2.25 0 002.25 6v12a2.25 2.25 0 002.25 2.25h15A2.25 2.25 0 0021.75 18V9a2.25 2.25 0 00-2.25-2.25h-5.379a1.5 1.5 0 01-1.06-.44z" />
              </svg>
              ยังไม่มีไฟล์ที่นำเข้า
            </div>
          )}
        </main>
      </div>

    </div>
  );
}
