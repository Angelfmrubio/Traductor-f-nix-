import React, { useState, useEffect, useRef } from 'react';
import { Language, Chapter } from '../types';

interface SidebarProps {
  chapters: Chapter[];
  activeChapterId: string;
  setActiveChapterId: (id: string) => void;
  addChapter: () => void;
  onRenameChapter: (id: string, newTitle: string) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  onDownload: () => void;
  knowledgeBaseFile: string | null;
  onFileUpload: (file: File) => void;
  onFileRemove: () => void;
  onAnalyzeContext: () => void;
  pdfError: string | null;
  t: {
    title: string;
    chapters: string;
    addChapter: string;
    language: string;
    actions: string;
    downloadKdp: string;
    knowledgeBase: string;
    uploadPdf: string;
    noFileUploaded: string;
    fileUploaded: string;
    removeFile: string;
    analyzeContext: string;
  }
}

const ChapterItem: React.FC<{
  chapter: Chapter;
  isActive: boolean;
  onClick: () => void;
  onRename: (newTitle: string) => void;
}> = ({ chapter, isActive, onClick, onRename }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(chapter.title);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);
  
  useEffect(() => {
    setTitle(chapter.title);
  }, [chapter.title]);

  const handleBlur = () => {
    setIsEditing(false);
    if (title.trim() && title.trim() !== chapter.title) {
      onRename(title.trim());
    } else {
      setTitle(chapter.title); // revert
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setTitle(chapter.title);
    }
  };

  return (
    <li
      className={`px-3 py-2 text-sm font-medium rounded-md cursor-pointer transition-colors ${
        isActive ? 'bg-sky-800 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
      }`}
      onClick={onClick}
      onDoubleClick={() => setIsEditing(true)}
    >
      {isEditing ? (
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="w-full bg-transparent border-b border-sky-500 focus:outline-none"
        />
      ) : (
        <span className="truncate block">{chapter.title}</span>
      )}
    </li>
  );
};


const Sidebar: React.FC<SidebarProps> = ({ 
    chapters, 
    activeChapterId, 
    setActiveChapterId, 
    addChapter,
    onRenameChapter,
    language, 
    setLanguage, 
    onDownload, 
    knowledgeBaseFile,
    onFileUpload,
    onFileRemove,
    onAnalyzeContext,
    pdfError,
    t 
}) => {

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileUpload(file);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <aside className="bg-slate-950 p-4 border-r border-slate-800 flex flex-col h-full w-72">
      <h1 className="text-2xl font-serif font-bold text-sky-300 mb-6">{t.title}</h1>
      
      <div className="flex-grow flex flex-col min-h-0">
         <div className="flex justify-between items-center mb-2">
            <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{t.chapters}</h2>
            <button onClick={addChapter} className="text-sky-400 hover:text-sky-300" title={t.addChapter}>
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" /></svg>
            </button>
        </div>
        <ul className="space-y-1 overflow-y-auto pr-1 -mr-1">
            {chapters.map(ch => (
                <ChapterItem 
                    key={ch.id}
                    chapter={ch}
                    isActive={ch.id === activeChapterId}
                    onClick={() => setActiveChapterId(ch.id)}
                    onRename={(newTitle) => onRenameChapter(ch.id, newTitle)}
                />
            ))}
        </ul>
      </div>

      <div className="flex flex-col space-y-6 mt-4">
        <div>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{t.knowledgeBase}</h2>
          <input 
            type="file" 
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf"
            className="hidden"
          />
          <button
            onClick={handleUploadClick}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-slate-300 bg-slate-800/50 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zM6.293 6.707a1 1 0 010-1.414l3-3a1 1 0 011.414 0l3 3a1 1 0 01-1.414 1.414L11 5.414V13a1 1 0 11-2 0V5.414L7.707 6.707a1 1 0 01-1.414 0z" clipRule="evenodd" /></svg>
            <span>{t.uploadPdf}</span>
          </button>
          <div className="text-xs text-slate-400 mt-2 px-1 space-y-2">
            {pdfError && <p className="text-red-400">{pdfError}</p>}
            {knowledgeBaseFile ? (
              <>
                <div className="flex justify-between items-center bg-slate-800/50 p-2 rounded-md">
                  <span className="truncate text-green-400 font-medium" title={knowledgeBaseFile}>✅ {knowledgeBaseFile}</span>
                  <button onClick={onFileRemove} title={t.removeFile} className="text-red-400 hover:text-red-300 ml-2 flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                  </button>
                </div>
                 <button 
                  onClick={onAnalyzeContext}
                  className="w-full text-center text-sm font-semibold py-2 px-3 bg-sky-700 hover:bg-sky-600 text-white rounded-md transition-colors"
                  >
                  {t.analyzeContext}
                </button>
              </>
            ) : (
              !pdfError && <p>{t.noFileUploaded}</p>
            )}
          </div>
        </div>

        <div>
          <h2 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">{t.actions}</h2>
          <button
            onClick={onDownload}
            className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium rounded-md text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
            aria-label={t.downloadKdp}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10.75 2.75a.75.75 0 00-1.5 0v8.614L6.28 8.42a.75.75 0 10-1.06 1.06l4.25 4.25a.75.75 0 001.06 0l4.25-4.25a.75.75 0 10-1.06-1.06l-2.97 2.97V2.75z" />
              <path d="M3.5 12.75a.75.75 0 00-1.5 0v2.5A2.75 2.75 0 004.75 18h10.5A2.75 2.75 0 0018 15.25v-2.5a.75.75 0 00-1.5 0v2.5c0 .69-.56 1.25-1.25 1.25H4.75c-.69 0-1.25-.56-1.25-1.25v-2.5z" />
            </svg>
            <span>{t.downloadKdp}</span>
          </button>
        </div>
      
        <div>
          <label htmlFor="language-select" className="block text-sm font-medium text-slate-400 mb-1">
            {t.language}
          </label>
          <select
            id="language-select"
            value={language}
            onChange={(e) => setLanguage(e.target.value as Language)}
            className="w-full bg-slate-800 border border-slate-700 rounded-md p-2 text-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors"
          >
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;