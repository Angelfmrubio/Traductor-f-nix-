import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import type { GeminiRequest, GeminiResponse } from './types';
import { getMainPrompt } from './constants';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    resumen_ejecutivo: { type: Type.STRING, description: "Resumen de 3 a 6 puntos de los cambios realizados." },
    texto_revisado: { type: Type.STRING, description: "El texto completo con marcadores de cambios: <<ADICIÓN: ...>>, <<SUSTITUCIÓN: ...>>, <<ELIMINADO: ...>>." },
    notas_editoriales: {
      type: Type.ARRAY,
      description: "Lista de notas explicando modificaciones específicas.",
      items: {
        type: Type.OBJECT,
        properties: {
          ubicacion: { type: Type.STRING, description: "Lugar del cambio (ej. Párrafo 2, línea 5)." },
          razon: { type: Type.STRING, description: "Motivo del cambio." },
          sugerencia: { type: Type.STRING, description: "Sugerencia específica." },
        },
        required: ["ubicacion", "razon", "sugerencia"],
      },
    },
    preguntas_autor: {
      type: Type.ARRAY,
      description: "Lista de preguntas para el autor.",
      items: { type: Type.STRING },
    },
    metadatos_sugeridos: {
      type: Type.OBJECT,
      description: "Sugerencias para el archivo METADATA.md.",
      properties: {
        titulo: { type: Type.STRING },
        subtitulo: { type: Type.STRING },
        sinopsis_corta: { type: Type.STRING },
        sinopsis_larga: { type: Type.STRING },
        público: { type: Type.STRING },
        palabras_clave: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: ["titulo", "subtitulo", "sinopsis_corta", "sinopsis_larga", "público", "palabras_clave"],
    },
    assets_online: {
      type: Type.OBJECT,
      description: "Contenido para marketing online. Solo si se solicita.",
      properties: {
        meta_title: { type: Type.STRING },
        meta_description: { type: Type.STRING },
        captions: { type: Type.ARRAY, items: { type: Type.STRING } },
        tweets: { type: Type.ARRAY, items: { type: Type.STRING } },
        newsletter_post: { type: Type.STRING },
        keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
      },
    },
    plan_trabajo: {
      type: Type.ARRAY,
      description: "Plan de siguientes pasos. Opcional.",
      items: {
        type: Type.OBJECT,
        properties: {
          capitulo: { type: Type.STRING },
          accion: { type: Type.STRING },
          prioridad: { type: Type.STRING },
        },
      },
    },
    estado_respuesta: { type: Type.STRING, description: "Un campo de estado para verificar la integridad. Debe ser siempre 'completo'." },
  },
  required: ["resumen_ejecutivo", "texto_revisado", "notas_editoriales", "preguntas_autor", "metadatos_sugeridos", "estado_respuesta"],
};

const getContextInstruction = (context: string | undefined, lang: 'es' | 'en'): string => {
  if (!context) return '';
  if (lang === 'es') {
    return `\n\nCONTEXTO ADICIONAL PROPORCIONADO POR EL USUARIO (MÁXIMA PRIORIDAD):\n---\n${context}\n---\nUsa la información anterior como fuente principal de verdad para tu análisis.\n`;
  }
  return `\n\nADDITIONAL CONTEXT PROVIDED BY THE USER (HIGHEST PRIORITY):\n---\n${context}\n---\nUse the above information as the primary source of truth for your analysis.\n`;
};

async function handleEditorialRequest(requestData: GeminiRequest): Promise<GeminiResponse> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  const model = 'gemini-3.8-flash';
  const promptLanguage = requestData.parametros.idioma || 'es';

  if (requestData.accion === 'traducir') {
    const targetLanguage = requestData.parametros.idioma_objetivo === 'es' ? 'Español' : 'English';
    const systemInstructionForTranslation = `Eres un traductor experto y escritor literario. Tu tarea es traducir el texto proporcionado a ${targetLanguage}.
    - Mantén el tono, estilo y voz originales del autor.
    - Conserva todo el formato Markdown (títulos, negritas, itálicas, listas).
    - No añadas comentarios, notas ni te salgas del texto.
    - DEVUELVE ÚNICAMENTE EL TEXTO TRADUCIDO.`;

    try {
      const translationResponse = await ai.models.generateContent({
        model,
        contents: requestData.texto,
        config: {
          systemInstruction: systemInstructionForTranslation,
        },
      });

      const translatedText = (translationResponse.text || '').trim();

      const summary = promptLanguage === 'es'
        ? `El texto ha sido traducido exitosamente a ${targetLanguage}. Revisa el resultado y aplícalo si estás de acuerdo.`
        : `The text has been successfully translated to ${targetLanguage}. Review the result and apply it if you agree.`;

      return {
        resumen_ejecutivo: summary,
        texto_revisado: translatedText,
        notas_editoriales: [],
        preguntas_autor: [],
        metadatos_sugeridos: {
          titulo: '',
          subtitulo: '',
          sinopsis_corta: '',
          sinopsis_larga: '',
          público: '',
          palabras_clave: [],
        },
        estado_respuesta: 'completo',
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const detailedError = `Error en la API de Gemini para la traducción: ${errorMessage}`;
      console.error(detailedError, error);
      throw new Error(detailedError);
    }
  }

  const contextInstruction = getContextInstruction(requestData.contexto_adicional, promptLanguage);

  const metadataSchema = JSON.parse(JSON.stringify(responseSchema));
  delete metadataSchema.properties.texto_revisado;
  metadataSchema.required = responseSchema.required.filter((field: string) => field !== 'texto_revisado');

  const systemInstructionForMetadata = contextInstruction + getMainPrompt(promptLanguage) +
    (promptLanguage === 'es'
      ? "\n\nIMPORTANTE: Ignora cualquier instrucción sobre 'texto_revisado'. NO generes ese campo en tu salida JSON."
      : "\n\nIMPORTANT: Ignore any instructions about 'texto_revisado'. Do NOT generate that field in your JSON output.");

  const userPrompt = `USER REQUEST (respond in this language: ${promptLanguage}):\n${JSON.stringify({ ...requestData, contexto_adicional: undefined }, null, 2)}`;

  const textRevisionSystemInstruction = contextInstruction + (promptLanguage === 'es'
    ? `Eres un editor experto. Tu tarea es revisar el texto proporcionado según los parámetros dados.
DEBES marcar tus ediciones claramente usando ÚNICAMENTE las siguientes etiquetas:
- Para texto añadido: \`<<ADICIÓN: texto añadido aquí>>\`
- Para texto reemplazado: \`<<SUSTITUCIÓN: texto reemplazado aquí>>\`
- Para texto eliminado: \`<<ELIMINADO: texto eliminado aquí>>\`
Asegúrate de que el texto original que no fue cambiado permanezca intacto.
Usa formato Markdown (ej. ## Título, *itálica*, **negrita**, - lista) donde sea apropiado en el texto.
DEVUELVE ÚNICAMENTE EL TEXTO COMPLETO Y REVISADO. No lo envuelvas en JSON ni en ningún otro formato.`
    : `You are an expert editor. Your task is to revise the provided text based on the given parameters.
You MUST mark your edits clearly using the following tags ONLY:
- For added text: \`<<ADICIÓN: added text here>>\`
- For replaced text: \`<<SUSTITUCIÓN: replaced text here>>\`
- For deleted text: \`<<ELIMINADO: deleted text here>>\`
Ensure that the original text that was not changed remains intact.
Use Markdown format (e.g., ## Title, *italics*, **bold**, - list) where appropriate in the text.
RETURN ONLY THE FULL, REVISED TEXT. Do not wrap it in JSON or any other format.`);

  const textRevisionUserPrompt = `PARAMETERS (in ${promptLanguage}):\n${JSON.stringify(requestData.parametros, null, 2)}\n\nORIGINAL TEXT:\n${requestData.texto}`;

  let parsedMetadata: Omit<GeminiResponse, 'texto_revisado'> | null = null;
  const MAX_RETRIES = 2;
  let attempts = 0;

  while (attempts < MAX_RETRIES && !parsedMetadata) {
    attempts++;
    try {
      const metadataResponse = await ai.models.generateContent({
        model,
        contents: userPrompt,
        config: {
          systemInstruction: systemInstructionForMetadata,
          responseMimeType: "application/json",
          responseSchema: metadataSchema,
        },
      });

      let jsonText = (metadataResponse.text || '').trim();
      if (!jsonText) {
        throw new Error("La respuesta de metadatos de la API estaba vacía.");
      }
      jsonText = jsonText.replace(/^```(?:json)?\s*/, '').replace(/\s*```$/, '');

      const tempParsed = JSON.parse(jsonText);

      if (tempParsed.estado_respuesta === 'completo') {
        parsedMetadata = tempParsed;
      } else {
        throw new Error("Respuesta de IA incompleta (faltaba el indicador de estado).");
      }
    } catch (error) {
      console.error(`Error en el intento ${attempts} para obtener metadatos:`, error);
      if (attempts >= MAX_RETRIES) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        const userFriendlyError = `La IA no pudo generar una respuesta completa tras varios intentos (${errorMessage}). Por favor, inténtalo de nuevo con un capítulo más corto o simplifica tu petición.`;
        throw new Error(userFriendlyError);
      }
      await new Promise(res => setTimeout(res, 500 * attempts));
    }
  }

  if (!parsedMetadata) {
    throw new Error("No se pudieron obtener los metadatos de la IA tras varios intentos.");
  }

  try {
    const revisedTextResponse = await ai.models.generateContent({
      model,
      contents: textRevisionUserPrompt,
      config: {
        systemInstruction: textRevisionSystemInstruction,
      },
    });

    const revisedText = (revisedTextResponse.text || '').trim();
    if (!revisedText) {
      throw new Error("La respuesta de texto revisado de la API estaba vacía.");
    }

    return {
      ...parsedMetadata,
      texto_revisado: revisedText,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    const detailedError = `Error en la API de Gemini para la revisión de texto: ${errorMessage}`;
    console.error(detailedError, error);
    throw new Error(detailedError);
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  app.post('/api/editorial', async (req, res) => {
    try {
      const requestData: GeminiRequest = req.body;
      const result = await handleEditorialRequest(requestData);
      res.json(result);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
