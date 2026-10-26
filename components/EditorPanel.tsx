import React from 'react';
import { Chapter } from '../types';

interface EditorPanelProps {
  chapter: Chapter;
  onContentChange: (content: string) => void;
  t: {
    title: string;
    placeholder: string;
  }
}

const EditorPanel: React.FC<EditorPanelProps> = ({ chapter, onContentChange, t }) => {
  return (
    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col h-full">
      <h2 className="text-xl font-serif font-bold mb-3 text-sky-300">{chapter.title}</h2>
      <textarea
        value={chapter.content}
        onChange={(e) => onContentChange(e.target.value)}
        placeholder={t.placeholder}
        className="w-full h-full flex-grow bg-slate-800 border border-slate-700 rounded-md p-3 text-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors resize-none leading-relaxed font-mono"
        aria-label={t.title}
      />
    </div>
  );
};

export default EditorPanel;