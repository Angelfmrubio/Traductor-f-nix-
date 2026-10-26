


import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import EditorPanel from './components/EditorPanel';
import ControlsPanel from './components/ControlsPanel';
import ResultsPanel from './components/ResultsPanel';
import FenixCorrector from './components/FenixCorrector';
import { runEditorialAssistant } from './services/geminiService';
import type { ActionType, EditorParameters, GeminiRequest, GeminiResponse, Language, Chapter } from './types';
import { getTranslations } from './localization';
import { BOOK_TITLE } from './constants';

// Import pdf.js as an ES module
import * as pdfjsLib from 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.min.mjs';

const MANIFESTO_CONTENT = `# Manifiesto de la Inteligencia Ecuativa

**José Alirio Ángel Corredor**
*Neurocomunicador Multimodal | Growth Partner | El Fénix Literario Venezolano*

## I. Introducción

En un mundo saturado de información y ruido, la verdadera revolución no está en acumular datos, sino en lograr coherencia entre lo que pensamos, lo que sentimos y lo que hacemos. Esa es la esencia de la **Inteligencia Ecuativa**: la capacidad de integrar razón, emoción y acción en equilibrio consciente.

## II. Fundamento

La Inteligencia Ecuativa es el arte y la ciencia de:
- **Pensar con claridad**, iluminados por el poder de la neurociencia y la neuroplasticidad.
- **Sentir con conciencia**, reconociendo en las emociones una brújula vital.
- **Soltar con valentía**, para liberarnos de lo que nos detiene.
- **Actuar con propósito**, uniendo disciplina, resiliencia y servicio.

Este modelo no es teoría abstracta: es un camino aplicable que surge de la convergencia entre neurociencia, filosofía, espiritualidad y comunicación.

## III. Trayectoria y aporte personal

Como **Neurocomunicador Multimodal y Growth Partner**, he dedicado más de 25 años a transformar ideas en realidades:
- Fundador de 3 radios FM y creador de 5 radios web activas, con enfoque cultural y educativo.
- Autor de 7 libros (5 en español y 2 en inglés), explorando filosofía, resiliencia y neurocomunicación.
- Fundador de la Academia Literaria Fénix 7 y creador del Método Fénix 7, que aplica la Inteligencia Ecuativa en procesos de transformación personal y colectiva.
- Mentor y formador de más de 100 profesionales en comunicación, escritura y liderazgo.
- Desarrollador de una aplicación gratuita de PNL de tercera generación, diseñada para combatir depresión, ansiedad y estrés en tiempo real.

## IV. Propuesta

Presento la Inteligencia Ecuativa como un modelo que puede enriquecer tanto la ciencia como la práctica social. Busco colaboración con instituciones académicas y filosóficas para:
- Validar y profundizar este modelo desde la neurociencia y la psicología.
- Aplicarlo en programas de formación, liderazgo y educación integral.
- Expandir su impacto en comunidades, empresas y proyectos sociales.

## V. Conclusión

Soy **José Alirio Ángel Corredor**, el Fénix Literario Venezolano.
Mi misión no es ofrecerme: es ser necesario como aliado de quienes buscan crecer con sentido, resiliencia y propósito.

La **Inteligencia Ecuativa** es más que un concepto: es una brújula para este tiempo, un puente entre ciencia y espíritu, y una invitación a vivir con coherencia profunda: **pensar, sentir, soltar y actuar en armonía.**`;

const RHYTHM_PROMPTS_CONTENT = `### Integración de Ritmo, Cadencia y Estilo

Existe una forma de integrar ritmo, cadencia y estilo para crear párrafos literarios profundos y ricos en melodía. La clave está en la combinación consciente de diferentes estructuras de párrafos y técnicas de musicalidad.

***

### Prompts para Combinar Tipos de Párrafos y Musicalidad

- **Crea un párrafo descriptivo corto seguido de uno largamente narrativo, intercalando una frase poética como reflejo interno:**
  > “Describe el atardecer en dos frases sensoriales (olor, color, temperatura). Luego narra, en un solo párrafo extenso, un recuerdo de infancia asociado a ese paisaje, terminando con una metáfora sobre el tiempo.”

- **Alterna un argumento racional con un diálogo interior breve y una comparación simbólica:**
  > “Expón, en tono serio, por qué la verdad es esencial para el bienestar. A continuación, introduce dos líneas en cursiva con pensamientos contradictorios que surgen en la mente del protagonista. Finaliza con una comparación inesperada entre la verdad y un objeto cotidiano del entorno.”

- **Juega con ritmo rápido y lento:**
  > “Escribe tres frases cortas y contundentes sobre un descubrimiento personal (separadas por puntos y aparte). Luego, continúa con un párrafo largo de tono reflexivo en el que repites una palabra clave al inicio de varias oraciones para crear cadencia.”

- **Funde lo sensorial y lo filosófico:**
  > “Comienza con una descripción minuciosa de las manos de un anciano (color, textura, movimiento). Después, encadena dos frases que reflexionen sobre el paso del tiempo, empleando aliteraciones (repetición de sonidos semejantes) para lograr melodía.”

- **Inicia con enumeración y concluye con imagen visual:**
  > “Haz un párrafo en el que enumeres silencios, susurros o gestos de un encuentro en la madrugada. Tras la enumeración, escribe una frase larga y envolvente, donde la acción se disuelve en una imagen visual impactante, usando símil o metáfora.”

- **Crea contraste explícito—párrafo de causa y efecto seguido de un diálogo filosófico:**
  > “Presenta, de forma analítica, la relación entre miedo y aprendizaje. Seguidamente, desarrolla un breve diálogo entre dos personajes —uno temeroso, otro sabio— usando frases breves y rítmicas.”
`;

const FENIX_METHOD_CONTENT = `# El Método Fénix 7: Renacer desde la Coherencia

**Por José Alirio Ángel Corredor**

## Introducción: Del Manifiesto a la Acción

La Inteligencia Ecuativa no es una filosofía pasiva, sino un mapa para la transformación activa. El **Método Fénix 7** es el vehículo que nos permite recorrer ese mapa. Es un sistema de 7 pasos diseñado para renacer de nuestras propias cenizas —sean estas crisis personales, bloqueos profesionales o estancamiento creativo—, más fuertes, más sabios y más alineados con nuestro propósito.

## Los 7 Pilares del Renacimiento

El método es un ciclo ascendente, donde cada paso construye sobre el anterior, creando un impulso de crecimiento sostenible.

### 1. Autoconciencia: El Espejo Interior
- **Qué es:** La capacidad de observar sin juicio nuestros pensamientos, emociones y sensaciones físicas en tiempo real.
- **Práctica:** Meditación de escaneo corporal, *journaling* reflexivo, pausas conscientes durante el día para preguntar: *¿Qué estoy pensando? ¿Qué estoy sintiendo?*

### 2. Gestión Emocional: El Timón de la Nave
- **Qué es:** Pasar de la reacción automática a la respuesta consciente. No se trata de suprimir emociones, sino de comprender su mensaje y canalizar su energía.
- **Práctica:** La técnica de la "Pausa Sagrada" (inspirar, observar la emoción, decidir la respuesta), nombrar la emoción que sentimos ("etiquetado afectivo").

### 3. Claridad Mental: El Láser del Enfoque
- **Qué es:** Disipar la niebla mental del "ruido" interno y externo para concentrar nuestra energía cognitiva en lo que realmente importa.
- **Práctica:** Técnica Pomodoro, definición de 1 a 3 prioridades diarias, limpieza de espacios digitales y físicos.

### 4. Comunicación Consciente: El Puente hacia el Otro
- **Qué es:** Alinear nuestro diálogo interno con nuestra comunicación externa. Hablar desde la autenticidad y escuchar desde la empatía.
- **Práctica:** Comunicación No Violenta (CNV), reformular quejas en peticiones, practicar la escucha activa sin interrumpir.

### 5. Propósito Definido: La Estrella Polar
- **Qué es:** Conectar con nuestro "para qué" fundamental. Un propósito claro es el motor que nos impulsa a través de la adversidad.
- **Práctica:** El ejercicio del "Círculo Dorado" (¿Por qué? ¿Cómo? ¿Qué?), escribir una declaración de misión personal.

### 6. Acción Disciplinada: El Cincel del Escultor
- **Qué es:** La capacidad de traducir la intención en acción consistente, incluso cuando la motivación decae. La disciplina es libertad.
- **Práctica:** Crear sistemas en lugar de depender de la fuerza de voluntad, la regla de los 2 minutos para vencer la procrastinación, celebrar pequeñas victorias.

### 7. Renacimiento Continuo: El Vuelo del Fénix
- **Qué es:** Integrar el aprendizaje de cada ciclo. Es la humildad de saber que siempre somos aprendices y la valentía de volver a empezar.
- **Práctica:** Revisiones semanales de progreso y aprendizaje, buscar activamente feedback, ver los "fracasos" como datos para el siguiente intento.

## Conclusión

El Método Fénix 7 es más que una herramienta; es un estilo de vida. Es el compromiso de vivir con **Inteligencia Ecuativa**, transformando cada desafío en una oportunidad para el renacimiento.`;

const NEUROCOM_CONTENT = `# Neurocomunicación Aplicada: El Arte de Conectar Mentes

**Por José Alirio Ángel Corredor**

## I. Más Allá de las Palabras

La comunicación es el sistema operativo de la sociedad, pero a menudo lo usamos sin entender su código fuente: el cerebro. La **Neurocomunicación** es el estudio de cómo los procesos neuronales influyen en la creación, transmisión y recepción de mensajes. Entenderla nos permite pasar de ser simples emisores de información a ser arquitectos de la conexión humana.

## II. Principios Clave para el Comunicador Moderno

### El Cerebro Social: Neuronas Espejo
Nuestros cerebros están cableados para la empatía. Las neuronas espejo se activan tanto cuando realizamos una acción como cuando vemos a otro realizarla.
- **Aplicación:** La autenticidad es magnética. Si sientes entusiasmo, tu audiencia lo sentirá. Modela el estado emocional que deseas generar. En la escritura, usa verbos de acción y descripciones sensoriales para activar estas neuronas en el lector.

### El Cerebro Narrativo: El Poder del Storytelling
El cerebro no procesa hechos aislados, procesa historias. Una narrativa coherente libera oxitocina, la "hormona de la confianza", creando un vínculo profundo.
- **Aplicación:** Estructura tus ideas en un arco narrativo: un héroe (tu cliente, tu lector), un problema, una lucha, una guía (tú) y una resolución. No vendas un producto, cuenta la historia de la transformación que ofrece.

### El Cerebro Primitivo: Sobrevivir Primero, Analizar Después
El cerebro reptiliano (tallo cerebral y cerebelo) siempre está alerta a amenazas y oportunidades. Responde a lo visual, al contraste y a la emoción antes que a la lógica.
- **Aplicación:** Capta la atención en los primeros segundos. Usa imágenes potentes, titulares claros y directos. Apela a emociones primarias (seguridad, pertenencia, superación) antes de presentar datos complejos.

## III. Técnicas Prácticas para el Día a Día

1.  **Encuadre (Framing):** El contexto que pones alrededor de un mensaje determina cómo se interpreta. *“Tenemos un problema”* vs. *“Tenemos un desafío interesante”*. Elige marcos que empoderen.
2.  **Anclaje (Anchoring):** Asocia un estado emocional deseado (confianza, calma) a un estímulo específico (un gesto, una palabra). Úsalo para acceder a ese estado a voluntad antes de una presentación o una conversación difícil.
3.  **Lenguaje Sensorial:** Usa palabras que apelen a los cinco sentidos (visual, auditivo, kinestésico, olfativo, gustativo). En lugar de decir *“fue un buen evento”*, di *“la música vibraba en el pecho, el aroma a café recién hecho llenaba el aire y las conversaciones fluían con energía”*.

## IV. Conclusión

La Neurocomunicación nos enseña que cada palabra, cada gesto y cada historia tiene el poder de reconfigurar cerebros, incluido el nuestro. Comunicar con conciencia no es una técnica, es una responsabilidad y la forma más elevada de servicio.`;

const RESILIENCE_CONTENT = `# La Resiliencia del Fénix: Superar el Bloqueo Creativo

**Por José Alirio Ángel Corredor**

## I. La Llama y la Ceniza

Todo creador conoce la dualidad: la llama incandescente de la inspiración y la fría ceniza de la página en blanco. El bloqueo creativo no es una falla en nuestro talento, es una etapa natural del ciclo de la creación. Es el momento en que el Fénix se consume, preparándose para un renacimiento más glorioso. Aceptar esto es el primer paso para superarlo.

## II. Anatomía del Bloqueo: ¿Qué Alimenta las Cenizas?

El bloqueo es un síntoma, no la enfermedad. Las causas suelen ser:
- **El Perfeccionismo Paralizante:** El miedo a que no sea "suficientemente bueno" nos impide empezar.
- **El Agotamiento Creativo:** Intentar sacar agua de un pozo seco. Nuestra mente, como un músculo, necesita descanso y nutrición.
- **El Miedo a la Vulnerabilidad:** Crear es exponer una parte de nuestra alma. El miedo al juicio nos silencia.
- **La Falta de Claridad:** No saber qué queremos decir o hacia dónde vamos.

## III. Estrategias para Avivar la Llama

La resiliencia creativa no es esperar a que vuelva la inspiración; es crear las condiciones para que florezca.

### 1. El Ritual de Ignición
Crea un anclaje que le diga a tu cerebro: "es hora de crear". Puede ser tan simple como preparar una taza de té, escuchar una canción específica o escribir en el mismo lugar y a la misma hora cada día. La consistencia crea el camino neuronal para que la creatividad fluya.

### 2. El Poder del "Vómito Creativo"
Anne Lamott lo llama *“shitty first drafts”*. Permítete escribir sin filtro, sin juicio. El objetivo no es la calidad, es el movimiento. Escribe una página de todo lo que se te ocurra sobre tu tema. El 90% puede ser basura, pero en el 10% restante encontrarás oro.

### 3. Encoge al Enemigo: Micro-objetivos
La idea de "escribir un libro" es abrumadora. La idea de "escribir una frase" es manejable. Comprométete con una acción ridículamente pequeña. "Hoy escribiré durante 5 minutos". La inercia es tu mejor aliada; una vez que empiezas, es más fácil continuar.

### 4. Nutre el Pozo Creativo
No puedes crear en el vacío. La creatividad es la conexión de ideas existentes.
- **Lee vorazmente** y fuera de tu género.
- **Visita un museo**, camina por la naturaleza, escucha música nueva.
- **Ten conversaciones** con gente interesante.
- **Abúrrete.** Deja que tu mente divague sin la distracción del teléfono. Es en el silencio donde las ideas susurran.

## IV. Conclusión: El Vuelo

Cada vez que superas un bloqueo, no solo avanzas en tu proyecto: fortaleces tu músculo de la resiliencia. Te demuestras a ti mismo que eres capaz de renacer. La página en blanco deja de ser un abismo y se convierte en lo que siempre fue: una pista de despegue.`;


const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>('es');
  const t = getTranslations(language);

  const [chapters, setChapters] = useState<Chapter[]>([
    { id: '1', title: 'Manifiesto de la Inteligencia Ecuativa', content: MANIFESTO_CONTENT },
    { id: '2', title: 'Técnicas: Ritmo y Musicalidad', content: RHYTHM_PROMPTS_CONTENT },
    { id: '3', title: 'El Método Fénix 7', content: FENIX_METHOD_CONTENT },
    { id: '4', title: 'Neurocomunicación Aplicada', content: NEUROCOM_CONTENT },
    { id: '5', title: 'La Resiliencia del Fénix', content: RESILIENCE_CONTENT }
  ]);
  const [activeChapterId, setActiveChapterId] = useState<string>('3');

  const [selectedAction, setSelectedAction] = useState<ActionType>('revisar');
  const [parameters, setParameters] = useState<EditorParameters>({
    tono: 'conciso',
    público: 'adulto 18-45',
    conservar_voz: true,
    nivel_de_intervencion: 'moderado',
    objetivo_online: 'ninguno',
    idioma: language,
    idioma_objetivo: 'en',
  });

  const [response, setResponse] = useState<GeminiResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const [knowledgeBase, setKnowledgeBase] = useState<{ name: string; content: string } | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  
  const [authorAnswers, setAuthorAnswers] = useState<Record<string, string>>({});

  useEffect(() => {
    // Set the worker source for pdf.js.
    // The library is now imported, so we don't need to check if it's defined.
    pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.5.136/pdf.worker.min.mjs`;
  }, []);

  const activeChapter = useMemo(() => chapters.find(c => c.id === activeChapterId), [chapters, activeChapterId]);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    setParameters(prev => ({ 
      ...prev, 
      idioma: lang,
      // Ensure target language is different from new UI language
      idioma_objetivo: lang === 'es' ? 'en' : 'es'
    }));
  };

  const handleChapterChange = (id: string, newContent: string, newTitle?: string) => {
    setChapters(prev => prev.map(ch => 
      ch.id === id ? { ...ch, content: newContent, title: newTitle ?? ch.title } : ch
    ));
  };
  
  const handleAnswerChange = (question: string, answer: string) => {
    setAuthorAnswers(prev => ({ ...prev, [question]: answer }));
  };

  const addChapter = () => {
    const newId = String(Date.now());
    const newChapter: Chapter = {
      id: newId,
      title: `${t.sidebar.untitledChapter} ${chapters.length + 1}`,
      content: ''
    };
    setChapters(prev => [...prev, newChapter]);
    setActiveChapterId(newId);
  };
  
  const handleFileUpload = async (file: File) => {
    if (file.type !== 'application/pdf') {
      setPdfError(language === 'es' ? 'Por favor, sube solo archivos PDF.' : 'Please upload PDF files only.');
      return;
    }
    setPdfError(null);
    setKnowledgeBase(null); // Reset on new upload for clean state
    setIsLoading(true);

    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument(arrayBuffer).promise;
      const numPages = pdf.numPages;
      let fullText = '';

      for (let i = 1; i <= numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        fullText += textContent.items.map((item: any) => item.str).join(' ');
        fullText += '\n\n';
      }

      if (!fullText.trim()) {
        setPdfError(language === 'es' ? 'No se pudo extraer texto del PDF (posiblemente es una imagen).' : 'Could not extract text from PDF (it might be an image).');
        setKnowledgeBase(null);
      } else {
        setKnowledgeBase({ name: file.name, content: fullText });
      }

    } catch (err) {
      setPdfError(language === 'es' ? 'Error al procesar el PDF.' : 'Error processing PDF.');
      setKnowledgeBase(null);
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (chapterOverride?: Chapter, actionOverride?: ActionType) => {
    const chapterToSubmit = chapterOverride || activeChapter;
    const actionToSubmit = actionOverride || selectedAction;

    // FIX: Property 'trim' does not exist on type 'unknown'.
    // This check now correctly validates that a chapter is selected and that its content is not empty.
    // It also narrows the type of `chapterToSubmit`, preventing downstream errors.
    if (!chapterToSubmit || !chapterToSubmit.content.trim()) {
      setError(language === 'es' ? 'El contenido del capítulo no puede estar vacío.' : 'Chapter content cannot be empty.');
      return;
    }
    
    setIsLoading(true);
    setError(null);
    setResponse(null);

    const qaContext = Object.entries(authorAnswers)
      .filter(([, answer]) => answer.trim() !== '')
      .map(([question, answer]) => `P: ${question}\nR: ${answer}`)
      .join('\n\n');

    const qaHeader = language === 'es' ? 'PREGUNTAS Y RESPUESTAS ANTERIORES (CONTEXTO ADICIONAL):' : 'PREVIOUS QUESTIONS & ANSWERS (ADDITIONAL CONTEXT):';
    
    const fullContext = [
      knowledgeBase?.content,
      qaContext ? `${qaHeader}\n${qaContext}` : ''
    ].filter(Boolean).join('\n\n---\n\n');

    const requestData: GeminiRequest = {
      accion: actionToSubmit,
      archivo_objetivo: `${chapterToSubmit.title}.md`,
      texto: chapterToSubmit.content,
      parametros: parameters,
      contexto_adicional: fullContext || undefined,
    };

    try {
      const result = await runEditorialAssistant(requestData);
      setResponse(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyChanges = (revisedText: string) => {
    if (!activeChapter) return;
    const cleanText = revisedText
      .replace(/<<ADICIÓN:\s*([\s\S]*?)>>/g, '$1')
      .replace(/<<SUSTITUCIÓN:\s*([\s\S]*?)>>/g, '$1')
      .replace(/<<ELIMINADO:\s*[\s\S]*?>>/g, '');
    handleChapterChange(activeChapter.id, cleanText);
  };

  const handleAnalyzeContext = () => {
    if (!knowledgeBase) return;
    const contextChapter: Chapter = {
      id: 'context',
      title: knowledgeBase.name,
      content: knowledgeBase.content,
    };
    handleSubmit(contextChapter, 'resumir');
  };

  const handleDownload = () => {
    const fullManuscript = chapters
      .map(ch => `# ${ch.title}\n\n${ch.content}`)
      .join('\n\n---\n\n');
    const blob = new Blob([fullManuscript], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${BOOK_TITLE.toLowerCase().replace(/\s+/g, '_')}_manuscrito.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const [activeMode, setActiveMode] = useState<'fenix' | 'editorial'>('fenix');

  const handleSendToChapter = (title: string, content: string) => {
    const newId = String(Date.now());
    const newChapter: Chapter = {
      id: newId,
      title: title || `${t.sidebar.untitledChapter} ${chapters.length + 1}`,
      content,
    };
    setChapters(prev => [...prev, newChapter]);
    setActiveChapterId(newId);
    setActiveMode('editorial');
  };

  return (
    <div className="flex flex-col h-screen bg-[#121212] text-slate-200 overflow-hidden">
      {/* Top Mode Switcher Bar */}
      <header className="bg-[#1a1a1a] border-b border-[#ffd700]/40 px-4 py-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[#ffd700] font-serif font-bold text-sm md:text-base">
            🦅 FÉNIX 7 — José Alirio Ángel Corredor
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveMode('fenix')}
            className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-bold transition-all cursor-pointer ${
              activeMode === 'fenix'
                ? 'bg-[#ffd700] text-black shadow'
                : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
            }`}
          >
            ✨ Corrector Definitivo Fénix 7
          </button>
          <button
            onClick={() => setActiveMode('editorial')}
            className={`px-3 py-1.5 rounded-lg text-xs md:text-sm font-bold transition-all cursor-pointer ${
              activeMode === 'editorial'
                ? 'bg-sky-600 text-white shadow'
                : 'bg-neutral-800 text-neutral-300 hover:bg-neutral-700'
            }`}
          >
            📚 Asistente Editorial IA
          </button>
        </div>
      </header>

      {activeMode === 'fenix' ? (
        <div className="flex-1 min-h-0 overflow-hidden">
          <FenixCorrector onSendToChapter={handleSendToChapter} />
        </div>
      ) : (
        <div className="flex flex-1 min-h-0 bg-slate-900 overflow-hidden">
          <Sidebar
            chapters={chapters}
            activeChapterId={activeChapterId}
            setActiveChapterId={setActiveChapterId}
            addChapter={addChapter}
            onRenameChapter={(id, newTitle) => {
              const ch = chapters.find(c => c.id === id);
              if (ch) handleChapterChange(id, ch.content, newTitle);
            }}
            language={language}
            setLanguage={handleLanguageChange}
            onDownload={handleDownload}
            knowledgeBaseFile={knowledgeBase?.name || null}
            onFileUpload={handleFileUpload}
            onFileRemove={() => setKnowledgeBase(null)}
            onAnalyzeContext={handleAnalyzeContext}
            pdfError={pdfError}
            t={t.sidebar}
          />
          <main className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 overflow-hidden">
            <div className="lg:col-span-6 h-full flex flex-col overflow-hidden">
              {activeChapter && (
                <EditorPanel
                  chapter={activeChapter}
                  onContentChange={(newContent) => handleChapterChange(activeChapter.id, newContent)}
                  t={t.editorPanel}
                />
              )}
            </div>
            <div className="lg:col-span-6 h-full flex flex-col gap-4 overflow-hidden">
              <ControlsPanel
                parameters={parameters}
                setParameters={setParameters}
                selectedAction={selectedAction}
                setSelectedAction={setSelectedAction}
                onSubmit={() => handleSubmit()}
                isLoading={isLoading}
                t={t.controlsPanel}
                options={t.options}
              />
              <div className="flex-1 min-h-0 overflow-hidden">
                <ResultsPanel
                  response={response}
                  isLoading={isLoading}
                  error={error}
                  t={{ ...t.resultsPanel, submitButton: t.controlsPanel.submitButton }}
                  onApplyChanges={handleApplyChanges}
                  authorAnswers={authorAnswers}
                  onAnswerChange={handleAnswerChange}
                  onResubmitWithAnswers={() => handleSubmit()}
                />
              </div>
            </div>
          </main>
        </div>
      )}
    </div>
  );
};

export default App;