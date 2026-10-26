import React from 'react';
import type { GeminiResponse } from '../types';
import MarkdownRenderer from './MarkdownRenderer';

interface ResultsPanelProps {
  response: GeminiResponse | null;
  isLoading: boolean;
  error: string | null;
  t: any; // Translation object
  onApplyChanges: (revisedText: string) => void;
  authorAnswers: Record<string, string>;
  onAnswerChange: (question: string, answer: string) => void;
  onResubmitWithAnswers: () => void;
}

const ResultCard: React.FC<{ title: string; children: React.ReactNode; defaultOpen?: boolean; actions?: React.ReactNode }> = ({ title, children, defaultOpen = false, actions }) => {
    return (
        <details className="bg-slate-900 rounded-lg overflow-hidden group" open={defaultOpen}>
            <summary className="font-semibold text-md p-3 cursor-pointer hover:bg-slate-800 transition-colors text-sky-200 list-none flex justify-between items-center">
                <span>{title}</span>
                <div className="flex items-center gap-2">
                    {actions}
                    <svg className="w-5 h-5 transition-transform transform group-open:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                </div>
            </summary>
            <div className="p-4 border-t border-slate-700 text-slate-300 prose prose-invert prose-sm max-w-none">
                {children}
            </div>
        </details>
    )
};

const LoadingSkeleton = () => (
    <div className="animate-pulse space-y-3">
        <div className="h-10 bg-slate-700 rounded w-full"></div>
        <div className="space-y-2">
            <div className="h-4 bg-slate-700 rounded w-5/6"></div>
            <div className="h-4 bg-slate-700 rounded w-full"></div>
            <div className="h-4 bg-slate-700 rounded w-4/6"></div>
        </div>
        <div className="h-10 bg-slate-700 rounded w-full"></div>
        <div className="space-y-2">
            <div className="h-4 bg-slate-700 rounded w-full"></div>
            <div className="h-4 bg-slate-700 rounded w-3/6"></div>
        </div>
    </div>
);


const ResultsPanel: React.FC<ResultsPanelProps> = ({ 
    response, 
    isLoading, 
    error, 
    t, 
    onApplyChanges,
    authorAnswers,
    onAnswerChange,
    onResubmitWithAnswers
}) => {
  const renderContent = () => {
    if (isLoading) {
      return <LoadingSkeleton />;
    }
    if (error) {
      return <div className="text-red-400 bg-red-900/50 p-4 rounded-lg border border-red-700">{error}</div>;
    }
    if (!response) {
      return (
        <div className="text-center text-slate-500 h-full flex items-center justify-center">
          <p>{t.placeholder}</p>
        </div>
      );
    }

    const applyButton = (
         <button onClick={() => onApplyChanges(response.texto_revisado)} className="text-xs bg-sky-700 hover:bg-sky-600 text-white font-semibold px-3 py-1 rounded-md transition-colors">
            {t.applyChanges}
        </button>
    );

    return (
      <div className="space-y-3">
        <ResultCard title={t.executiveSummary} defaultOpen={true}>
          <MarkdownRenderer content={response.resumen_ejecutivo} />
        </ResultCard>

        <ResultCard title={t.revisedText} defaultOpen={true} actions={applyButton}>
          <MarkdownRenderer content={response.texto_revisado} />
        </ResultCard>
        
        <ResultCard title={t.authorQuestions}>
          <div className="space-y-4">
            {response.preguntas_autor.map((q, i) => (
              <div key={i} className="p-3 bg-slate-800/50 rounded-lg">
                <p className="font-semibold text-slate-300 mb-2">{q}</p>
                <textarea
                  placeholder={t.yourAnswerPlaceholder}
                  className="w-full bg-slate-800 border border-slate-700 rounded-md p-2 text-slate-300 focus:ring-1 focus:ring-sky-500 focus:border-sky-500 transition-colors resize-y min-h-[60px] text-sm"
                  aria-label={t.yourAnswerLabel}
                  value={authorAnswers[q] || ''}
                  onChange={(e) => onAnswerChange(q, e.target.value)}
                />
              </div>
            ))}
            {response.preguntas_autor.length > 0 && (
                <button 
                    onClick={onResubmitWithAnswers}
                    disabled={isLoading}
                    className="w-full mt-2 bg-sky-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 text-sm"
                >
                    {isLoading ? t.submitButton.loading : t.sendAnswers}
                </button>
            )}
          </div>
        </ResultCard>

        <ResultCard title={t.editorialNotes}>
           <ul className="space-y-3">
            {response.notas_editoriales.map((note, i) => (
                <li key={i} className="p-2 bg-slate-800/50 rounded text-sm">
                    <strong className="text-sky-400">{note.ubicacion}:</strong> {note.razon} <em className="text-slate-400">"{note.sugerencia}"</em>
                </li>
            ))}
           </ul>
        </ResultCard>

         <ResultCard title={t.metadataSuggestions}>
            <div className="space-y-2 text-sm">
              <p><strong>{t.metadata.title}:</strong> {response.metadatos_sugeridos.titulo}</p>
              <p><strong>{t.metadata.subtitle}:</strong> {response.metadatos_sugeridos.subtitulo}</p>
              <p><strong>{t.metadata.audience}:</strong> {response.metadatos_sugeridos.público}</p>
              <p><strong>{t.metadata.shortSynopsis}:</strong> {response.metadatos_sugeridos.sinopsis_corta}</p>
              <div><strong>{t.metadata.keywords}:</strong> <div className="flex flex-wrap gap-2 mt-1">{response.metadatos_sugeridos.palabras_clave.map(kw => <span key={kw} className="bg-sky-900 text-sky-200 text-xs font-medium px-2.5 py-0.5 rounded-full">{kw}</span>)}</div></div>
            </div>
        </ResultCard>

        {response.assets_online && (
          <ResultCard title={t.marketingAssets}>
            <div className="space-y-4 text-sm">
              <div><strong className="text-sky-400 block">{t.marketing.metaTitle}:</strong><p>{response.assets_online.meta_title}</p></div>
              <div><strong className="text-sky-400 block">{t.marketing.metaDescription}:</strong><p>{response.assets_online.meta_description}</p></div>
              <div><strong className="text-sky-400 block">{t.marketing.tweets}:</strong><ul className="list-disc list-inside">{response.assets_online.tweets.map((tw,i) => <li key={i}>{tw}</li>)}</ul></div>
              <div><strong className="text-sky-400 block">{t.marketing.captions}:</strong><ul className="list-disc list-inside">{response.assets_online.captions.map((c,i) => <li key={i}>{c}</li>)}</ul></div>
            </div>
          </ResultCard>
        )}
      </div>
    );
  };
  
  return (
    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 h-full overflow-y-auto">
      <h2 className="text-lg font-serif font-bold mb-4 text-sky-300 sticky top-0 bg-slate-950/80 backdrop-blur-sm py-2 -mt-4 -mx-4 px-4 border-b border-slate-800 z-10">{t.title}</h2>
      <div className="pt-2">
        {renderContent()}
      </div>
    </div>
  );
};

export default ResultsPanel;