import React, { useState, useEffect, useRef } from 'react';
import JSZip from 'jszip';
import mammoth from 'mammoth';
import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.min.mjs';

interface FenixCorrectorProps {
  onSendToChapter?: (title: string, content: string) => void;
}

const FenixCorrector: React.FC<FenixCorrectorProps> = ({ onSendToChapter }) => {
  const [textoSucio, setTextoSucio] = useState<string>('');
  const [textoLimpio, setTextoLimpio] = useState<string>('El texto corregido aparecerá aquí...');
  const [status, setStatus] = useState<string>('Esperando archivo... Toca para subir libro completo');
  const [statusError, setStatusError] = useState<boolean>(false);
  const [ultimoArchivoNombre, setUltimoArchivoNombre] = useState<string>('Manuscrito');
  const [verifyLang, setVerifyLang] = useState<'en' | 'es'>('en');
  const [showVerifyLangSelector, setShowVerifyLangSelector] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.worker.min.mjs`;
    const guardado = localStorage.getItem('FENIX7_ULTIMO');
    if (guardado) {
      setTextoLimpio(guardado);
      setStatus('✅ Recuperado lo último guardado en su celular');
      setStatusError(false);
    }
  }, []);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;

    const baseName = f.name.split('.')[0] || 'Manuscrito';
    setUltimoArchivoNombre(baseName);
    setStatus('Extrayendo... espera');
    setStatusError(false);

    const ext = f.name.split('.').pop()?.toLowerCase();

    try {
      if (ext === 'docx') {
        const buf = await f.arrayBuffer();
        const res = await mammoth.extractRawText({ arrayBuffer: buf });
        setTextoSucio(res.value);
        setStatus('✅ Word (.docx) cargado');
      } else if (ext === 'pdf') {
        const buf = await f.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
        let full = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          setStatus(`Leyendo página ${i} de ${pdf.numPages}...`);
          const page = await pdf.getPage(i);
          const c = await page.getTextContent();
          full += c.items.map((it: any) => it.str).join(' ') + '\n\n';
        }
        setTextoSucio(full);
        setStatus('✅ PDF cargado');
      } else if (ext === 'epub') {
        const buf = await f.arrayBuffer();
        const zip = await JSZip.loadAsync(buf);
        let full = '';
        const htmlFiles = Object.keys(zip.files).filter(
          (name) => name.endsWith('.html') || name.endsWith('.xhtml') || name.endsWith('.htm')
        );
        for (const name of htmlFiles) {
          const content = await zip.files[name].async('string');
          const text = content.replace(/<[^>]+>/g, ' ');
          full += text + '\n\n';
        }
        setTextoSucio(full);
        setStatus('✅ ePub cargado');
      } else {
        const txt = await f.text();
        setTextoSucio(txt);
        setStatus('✅ TXT cargado');
      }
    } catch (err: any) {
      setStatus('❌ Error: ' + (err?.message || String(err)));
      setStatusError(true);
    }
  };

  const corregirTexto = () => {
    let texto = textoSucio;
    if (!texto.trim()) {
      setStatus('⚠️ Primero sube un archivo o escribe en Texto Original');
      setStatusError(true);
      return;
    }
    setStatusError(false);

    texto = texto.replace(/(\w+)-\s*\n\s*(\w+)/g, '$1$2');
    texto = texto.replace(/(\w+)-\s+(\w+)/g, '$1$2');
    texto = texto
      .replace(/[^\S\n]{2,}/g, ' ')
      .replace(/\s+([.,;:!?])/g, '$1')
      .replace(/([.,;:!?])(?=[^\s])/g, '$1 ')
      .replace(/---/g, '—')
      .replace(/--/g, '—')
      .replace(/"([^"]+)"/g, '«$1»');

    const correccionesExactas: [RegExp, string][] = [
      [/\bHUELILA\b/g, 'HUELLA'],
      [/\bCoredor\b/g, 'Corredor'],
      [/\btrastocado\b/gi, 'trastornado'],
      [/\bamargo y mami\b/gi, 'amargo y umami'],
      [/\bspam atencional\b/gi, 'lapso atencional'],
    ];

    for (let i = 0; i < correccionesExactas.length; i++) {
      texto = texto.replace(correccionesExactas[i][0], correccionesExactas[i][1]);
    }

    const tildes: Record<string, string> = {
      mas: 'más',
      ahi: 'ahí',
      ojala: 'ojalá',
      asi: 'así',
      aqui: 'aquí',
      ademas: 'además',
      despues: 'después',
      exito: 'éxito',
      limite: 'límite',
      autentica: 'auténtica',
      dia: 'día',
      tenia: 'tenía',
      habia: 'había',
      sentia: 'sentía',
      creia: 'creía',
      intuicion: 'intuición',
      neuroingenieria: 'neuroingeniería',
      formula: 'fórmula',
      fenix: 'fénix',
    };

    texto = texto.replace(/\b\w+\b/g, (palabra) => {
      const p = palabra.toLowerCase();
      if (tildes[p]) {
        return palabra[0] === palabra[0].toUpperCase()
          ? tildes[p][0].toUpperCase() + tildes[p].slice(1)
          : tildes[p];
      }
      return palabra;
    });

    setTextoLimpio(texto);
    localStorage.setItem('FENIX7_ULTIMO', texto);
    setStatus('✅ Limpio y guardado en celular');
  };

  const eliminarDuplicados = () => {
    let texto = textoLimpio;
    if (!texto || texto.includes('aparecerá aquí')) {
      texto = textoSucio;
    }
    if (!texto.trim()) {
      setStatus('⚠️ No hay texto para procesar');
      setStatusError(true);
      return;
    }
    setStatusError(false);

    const parrafos = texto.split('\n');
    const vistos = new Set<string>();
    const resultado: string[] = [];
    let eliminados = 0;

    for (const p of parrafos) {
      const pLimpio = p.trim();
      if (pLimpio === '') {
        if (resultado.length > 0 && resultado[resultado.length - 1] !== '') {
          resultado.push('');
        }
        continue;
      }
      const huella = pLimpio.toLowerCase();
      if (!vistos.has(huella)) {
        vistos.add(huella);
        resultado.push(p);
      } else {
        eliminados++;
      }
    }

    const joined = resultado.join('\n');
    setTextoLimpio(joined);
    localStorage.setItem('FENIX7_ULTIMO', joined);
    setStatus(`✅ Eliminados ${eliminados} párrafos duplicados`);
  };

  const guardarEnCelular = () => {
    if (!textoLimpio || textoLimpio.includes('aparecerá')) {
      setStatus('⚠️ No hay texto corregido para guardar');
      setStatusError(true);
      return;
    }
    setStatusError(false);
    localStorage.setItem('FENIX7_ULTIMO', textoLimpio);
    setStatus('✅ GUARDADO EN SU CELULAR');
  };

  const copiarTexto = () => {
    if (!textoLimpio || textoLimpio.includes('aparecerá')) {
      setStatus('⚠️ No hay texto para copiar');
      setStatusError(true);
      return;
    }
    setStatusError(false);
    navigator.clipboard.writeText(textoLimpio).then(() => {
      setStatus('✅ Copiado al portapapeles');
    });
  };

  const descargarTexto = () => {
    if (!textoLimpio || textoLimpio.includes('aparecerá')) {
      setStatus('⚠️ No hay texto para descargar');
      setStatusError(true);
      return;
    }
    setStatusError(false);
    const htmlContent = `<html><head><meta charset='utf-8'></head><body><p style="white-space: pre-wrap;">${textoLimpio}</p></body></html>`;
    const blob = new Blob(['\ufeff', htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${ultimoArchivoNombre}_Fenix7_Limpio.doc`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatus('✅ Descargado en formato Word (.doc)');
  };

  const exportarJSON = () => {
    if (!textoLimpio || textoLimpio.includes('aparecerá')) {
      setStatus('⚠️ Primero limpie el texto antes de exportar');
      setStatusError(true);
      return;
    }
    setStatusError(false);
    const data = {
      autor: 'Jose Alirio Angel Corredor',
      marca: 'FENIX 7 - Academia Literaria J-29428935-5',
      libro: ultimoArchivoNombre,
      fecha: new Date().toISOString(),
      contenido: textoLimpio,
      palabras: textoLimpio.trim().split(/\s+/).length,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `MEMORIA_FENIX7_${ultimoArchivoNombre}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setStatus('✅ EXPORTADO MEMORIA_FENIX7.json');
  };

  const traducirGoogle = async (texto: string, dest: string) => {
    const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${dest}&dt=t&q=${encodeURIComponent(texto)}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Error en Google Translate');
    const data = await res.json();
    if (Array.isArray(data) && data[0] && Array.isArray(data[0])) {
      return data[0].map((sentence: any) => sentence[0]).join(' ');
    }
    throw new Error('Formato inesperado');
  };

  const traducir = async (dest: 'en' | 'es') => {
    let baseText = textoLimpio;
    if (!baseText || baseText.includes('aparecerá')) {
      if (textoSucio.trim()) {
        baseText = textoSucio;
      } else {
        setStatus('⚠️ Primero limpie o cargue un texto');
        setStatusError(true);
        return;
      }
    }
    setStatusError(false);
    setStatus('🌐 Traduciendo con Google (sin límite)...');
    try {
      const partes = baseText.match(/[\s\S]{1,1500}(?=\s|$)/g) || [baseText];
      let traducido = '';
      for (let i = 0; i < partes.length; i++) {
        const res = await traducirGoogle(partes[i], dest);
        traducido += res + ' ';
        setStatus(`Traduciendo ${Math.round(((i + 1) / partes.length) * 100)}%...`);
        await new Promise((r) => setTimeout(r, 200));
      }
      const finalResult = traducido.trim();
      setTextoLimpio(finalResult);
      localStorage.setItem('FENIX7_ULTIMO', finalResult);
      setStatus(`✅ Traducido con Google a ${dest.toUpperCase()}`);
    } catch {
      setStatus('❌ Google falló. Usa la segunda opción (MyMemory).');
      setStatusError(true);
    }
  };

  const ejecutarMyMemory = async (target: 'en' | 'es') => {
    setShowVerifyLangSelector(false);
    let baseText = textoLimpio;
    if (!baseText || baseText.includes('aparecerá')) {
      if (textoSucio.trim()) {
        baseText = textoSucio;
      } else {
        setStatus('⚠️ Primero limpia o traduce el texto.');
        setStatusError(true);
        return;
      }
    }
    setStatusError(false);
    setStatus('🔍 Verificando detalles con MyMemory (esto puede tardar)...');
    try {
      const partes = baseText.match(/[\s\S]{1,450}(?=\s|$)/g) || [baseText];
      let traducido = '';
      for (const p of partes) {
        const res = await fetch(
          `https://api.mymemory.translated.net/get?q=${encodeURIComponent(p)}&langpair=${
            target === 'en' ? 'es|en' : 'en|es'
          }`
        );
        const j = await res.json();
        traducido += (j.responseData?.translatedText || p) + ' ';
      }
      const finalResult = traducido.trim();
      setTextoLimpio(finalResult);
      localStorage.setItem('FENIX7_ULTIMO', finalResult);
      setStatus(`✅ Verificado con MyMemory a ${target.toUpperCase()}`);
    } catch {
      setStatus('❌ MyMemory sin respuesta (límite diario alcanzado).');
      setStatusError(true);
    }
  };

  return (
    <div className="bg-[#121212] text-white p-4 md:p-6 overflow-y-auto h-full w-full font-sans">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="border-2 border-[#ffd700] rounded-xl p-4 mb-4 bg-[#1a1a1a] text-center shadow-lg">
          <div className="text-xs text-neutral-400 tracking-wider uppercase">
            Academia Literaria Fenix 7 - J-29428935-5
          </div>
          <h1 className="text-[#ffd700] text-xl md:text-2xl font-bold my-1">
            Corrector Definitivo — Editor de Manuscritos
          </h1>
        </div>

        {/* File Upload */}
        <div
          onClick={() => fileInputRef.current?.click()}
          className="w-full p-4 bg-[#1e1e1e] text-white rounded-lg mb-3 border-2 border-dashed border-[#ffd700] cursor-pointer text-center hover:bg-[#252525] transition-colors"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".docx,.pdf,.epub,.txt"
            onChange={handleFileChange}
            className="hidden"
          />
          <span className="text-sm md:text-base font-medium text-[#ffd700]">
            📂 Toca aquí para subir libro completo (.docx, .pdf, .epub, .txt)
          </span>
        </div>

        {/* Status Bar */}
        <div
          className={`text-sm mb-3 font-bold min-h-[20px] text-center ${
            statusError ? 'text-red-500' : 'text-[#00ffea]'
          }`}
        >
          {status}
        </div>

        {/* Original Text */}
        <div className="mb-3">
          <p className="text-sm font-semibold text-neutral-300 mb-1">Texto Original:</p>
          <textarea
            value={textoSucio}
            onChange={(e) => setTextoSucio(e.target.value)}
            placeholder="El texto del archivo aparecerá aquí o puedes pegarlo directamente..."
            className="w-full h-36 p-3 rounded-lg border border-neutral-700 bg-[#1e1e1e] text-white text-base focus:outline-none focus:border-[#ffd700] resize-y"
          />
        </div>

        {/* Action Buttons */}
        <button
          onClick={corregirTexto}
          className="w-full py-4 px-4 my-2 rounded-lg font-bold text-base bg-[#ffd700] text-black hover:bg-[#ffea4d] active:scale-[0.98] transition-all cursor-pointer"
        >
          ✨ 1. Limpiar Guiones (fies- ta → fiesta) y Ortografía Fénix 7
        </button>

        <button
          onClick={eliminarDuplicados}
          className="w-full py-4 px-4 my-2 rounded-lg font-bold text-base bg-[#ff9800] text-black hover:bg-[#ffa726] active:scale-[0.98] transition-all cursor-pointer"
        >
          🗑️ 2. Eliminar Párrafos Duplicados
        </button>

        <div className="grid grid-cols-2 gap-2 my-2">
          <button
            onClick={() => traducir('en')}
            className="py-4 px-4 rounded-lg font-bold text-base bg-[#1e1e1e] text-[#ffd700] border-2 border-[#ffd700] hover:bg-[#2a2a2a] active:scale-[0.98] transition-all cursor-pointer"
          >
            🇺🇸 To English
          </button>
          <button
            onClick={() => traducir('es')}
            className="py-4 px-4 rounded-lg font-bold text-base bg-[#1e1e1e] text-[#ffd700] border-2 border-[#ffd700] hover:bg-[#2a2a2a] active:scale-[0.98] transition-all cursor-pointer"
          >
            🇪🇸 A Español
          </button>
        </div>

        {/* Corrected Text Result */}
        <div className="mt-4 mb-3">
          <div className="flex justify-between items-center mb-1">
            <p className="text-sm font-semibold text-neutral-300">Texto Corregido:</p>
            {onSendToChapter && textoLimpio && !textoLimpio.includes('aparecerá') && (
              <button
                onClick={() => {
                  onSendToChapter(ultimoArchivoNombre, textoLimpio);
                  setStatus('✅ Enviado como capítulo al Asistente Editorial IA');
                }}
                className="text-xs px-3 py-1 rounded bg-sky-700 hover:bg-sky-600 text-white font-semibold transition-colors"
              >
                ➕ Enviar al Asistente Editorial IA
              </button>
            )}
          </div>
          <div className="bg-[#2c3e50] p-4 rounded-lg min-h-[160px] max-h-[380px] overflow-y-auto text-left whitespace-pre-wrap text-base border border-[#ffd700] text-white">
            {textoLimpio}
          </div>
        </div>

        {/* MyMemory Verification */}
        {!showVerifyLangSelector ? (
          <button
            onClick={() => setShowVerifyLangSelector(true)}
            className="w-full py-3.5 px-4 my-2 rounded-lg font-bold text-sm bg-[#6a1b9a] text-white border-2 border-[#9c27b0] hover:bg-[#7b1fa2] active:scale-[0.98] transition-all cursor-pointer"
          >
            🔍 Verificar Detalles con MyMemory (Segunda Opción)
          </button>
        ) : (
          <div className="p-3 my-2 rounded-lg bg-[#2a123d] border-2 border-[#9c27b0] flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white">
              ¿A qué idioma quieres verificar con MyMemory?
            </span>
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => ejecutarMyMemory('en')}
                className="flex-1 sm:flex-initial px-4 py-2 rounded font-bold bg-[#ffd700] text-black text-sm"
              >
                🇺🇸 Inglés (EN)
              </button>
              <button
                onClick={() => ejecutarMyMemory('es')}
                className="flex-1 sm:flex-initial px-4 py-2 rounded font-bold bg-[#00ffea] text-black text-sm"
              >
                🇪🇸 Español (ES)
              </button>
              <button
                onClick={() => setShowVerifyLangSelector(false)}
                className="px-3 py-2 rounded bg-neutral-700 text-white text-sm"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Save / Copy / Download / Export Buttons */}
        <button
          onClick={guardarEnCelular}
          className="w-full py-4 px-4 my-2 rounded-lg font-bold text-base bg-[#111] text-[#ffd700] border-2 border-[#ffd700] hover:bg-[#1e1e1e] active:scale-[0.98] transition-all cursor-pointer"
        >
          💾 SAVE en Celular (no se borra)
        </button>

        <button
          onClick={copiarTexto}
          className="w-full py-4 px-4 my-2 rounded-lg font-bold text-base bg-[#2196F3] text-white hover:bg-[#42a5f5] active:scale-[0.98] transition-all cursor-pointer"
        >
          📋 Copiar Texto
        </button>

        <button
          onClick={descargarTexto}
          className="w-full py-4 px-4 my-2 rounded-lg font-bold text-lg bg-[#4CAF50] text-white hover:bg-[#66bb6a] active:scale-[0.98] transition-all cursor-pointer"
        >
          💾 Descargar en Word (.doc)
        </button>

        <button
          onClick={exportarJSON}
          className="w-full py-4 px-4 my-2 rounded-lg font-bold text-base bg-[#00ffea] text-black hover:bg-[#33ffee] active:scale-[0.98] transition-all cursor-pointer"
        >
          📤 EXPORTAR MEMORIA_FENIX7.json
        </button>
      </div>
    </div>
  );
};

export default FenixCorrector;
