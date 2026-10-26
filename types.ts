export type ActionType = 'revisar' | 'reescribir' | 'resumir' | 'generar' | 'comparar' | 'metadata' | 'promocionar' | 'traducir';

export type TonoType = 'poético' | 'conciso' | 'comercial' | 'técnico' | 'juvenil' | 'adulto';

export type PublicoType = 'adulto 18-45' | 'YA' | 'infantil';

export type NivelIntervencionType = 'ligero' | 'moderado' | 'revisión completa';

export type ObjetivoOnlineType = 'SEO' | 'newsletter' | 'redes' | 'audiobook' | 'ninguno';

export type Language = 'es' | 'en';

export interface Chapter {
  id: string;
  title: string;
  content: string;
}

export interface EditorParameters {
  tono: TonoType;
  longitud_objetivo?: string;
  público: PublicoType;
  conservar_voz: boolean;
  nivel_de_intervencion: NivelIntervencionType;
  objetivo_online: ObjetivoOnlineType;
  idioma: Language;
  idioma_objetivo?: Language;
}

export interface GeminiRequest {
  accion: ActionType;
  archivo_objetivo: string;
  texto: string;
  parametros: EditorParameters;
  contexto_adicional?: string;
}

export interface EditorialNote {
  ubicacion: string;
  razon: string;
  sugerencia: string;
}

export interface MetadatosSugeridos {
  titulo: string;
  subtitulo: string;
  sinopsis_corta: string;
  sinopsis_larga: string;
  público: string;
  palabras_clave: string[];
}

export interface AssetsOnline {
  meta_title: string;
  meta_description: string;
  captions: string[];
  tweets: string[];
  newsletter_post: string;
  keywords: string[];
}

export interface PlanTrabajo {
    capitulo: string;
    accion: string;
    prioridad: string;
}

export interface GeminiResponse {
  resumen_ejecutivo: string;
  texto_revisado: string;
  notas_editoriales: EditorialNote[];
  preguntas_autor: string[];
  metadatos_sugeridos: MetadatosSugeridos;
  assets_online?: AssetsOnline;
  plan_trabajo?: PlanTrabajo[];
  estado_respuesta: string;
}