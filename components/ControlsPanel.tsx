

import React from 'react';
import type { EditorParameters, ActionType, Language } from '../types';

interface ControlsPanelProps {
  parameters: EditorParameters;
  setParameters: (params: EditorParameters) => void;
  selectedAction: ActionType;
  setSelectedAction: (action: ActionType) => void;
  onSubmit: () => void;
  isLoading: boolean;
  t: any; // Translation object
  options: any; // Options from translation
}

const ControlWrapper: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div>
    <label className="block text-sm font-medium text-slate-400 mb-1">{label}</label>
    {children}
  </div>
);

const Select: React.FC<React.SelectHTMLAttributes<HTMLSelectElement>> = (props) => (
  <select {...props} className={`w-full bg-slate-800 border border-slate-700 rounded-md p-2 text-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-colors ${props.className || ''}`} />
);


const ControlsPanel: React.FC<ControlsPanelProps> = ({
  parameters,
  setParameters,
  selectedAction,
  setSelectedAction,
  onSubmit,
  isLoading,
  t,
  options
}) => {
  const handleParamChange = <K extends keyof EditorParameters,>(key: K, value: EditorParameters[K]) => {
    setParameters({ ...parameters, [key]: value });
  };
  
  return (
    <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col h-auto">
      <h2 className="text-lg font-serif font-bold mb-4 text-sky-300">{t.title}</h2>
      <div className="space-y-4">
        <ControlWrapper label={t.mainAction}>
          <Select value={selectedAction} onChange={(e) => setSelectedAction(e.target.value as ActionType)}>
            {options.actions.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
          </Select>
        </ControlWrapper>

        {selectedAction === 'traducir' && (
          <ControlWrapper label={t.translateAction}>
            <Select 
              value={parameters.idioma_objetivo} 
              onChange={(e) => handleParamChange('idioma_objetivo', e.target.value as Language)}
            >
              {parameters.idioma !== 'en' && <option value="en">English</option>}
              {parameters.idioma !== 'es' && <option value="es">Español</option>}
            </Select>
          </ControlWrapper>
        )}
        
        <details className="border border-slate-700 rounded-lg group">
            <summary className="px-3 py-2 text-sm font-semibold text-sky-300 cursor-pointer list-none hover:bg-slate-800 transition-colors rounded-lg group-open:rounded-b-none">
                {t.parameters}
            </summary>
            <div className="p-3 pt-4 space-y-4 border-t border-slate-700">
                <ControlWrapper label={t.tone}>
                <Select value={parameters.tono} onChange={(e) => handleParamChange('tono', e.target.value as any)}>
                    {options.tones.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </Select>
                </ControlWrapper>
                
                <ControlWrapper label={t.audience}>
                <Select value={parameters.público} onChange={(e) => handleParamChange('público', e.target.value as any)}>
                    {options.audiences.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </Select>
                </ControlWrapper>

                <ControlWrapper label={t.interventionLevel}>
                <Select value={parameters.nivel_de_intervencion} onChange={(e) => handleParamChange('nivel_de_intervencion', e.target.value as any)}>
                    {options.interventionLevels.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </Select>
                </ControlWrapper>
                
                <ControlWrapper label={t.onlineGoal}>
                <Select value={parameters.objetivo_online} onChange={(e) => handleParamChange('objetivo_online', e.target.value as any)}>
                    {options.onlineGoals.map((opt: any) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </Select>
                </ControlWrapper>

                <div className="flex items-center justify-between pt-2">
                    <label htmlFor="conservar_voz" className="text-sm font-medium text-slate-400">{t.preserveVoice}</label>
                    <label className="relative inline-flex items-center cursor-pointer">
                        <input 
                            type="checkbox" 
                            id="conservar_voz"
                            checked={parameters.conservar_voz}
                            onChange={(e) => handleParamChange('conservar_voz', e.target.checked)}
                            className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-sky-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-sky-600"></div>
                    </label>
                </div>
            </div>
        </details>
      </div>
      
      <button
        onClick={onSubmit}
        disabled={isLoading}
        className="w-full mt-4 bg-sky-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-sky-500 disabled:bg-slate-600 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
      >
        {isLoading ? (
          <>
            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            {t.submitButton.loading}
          </>
        ) : t.submitButton.idle}
      </button>
    </div>
  );
};

export default ControlsPanel;