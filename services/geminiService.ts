import type { GeminiRequest, GeminiResponse } from '../types';

export const runEditorialAssistant = async (requestData: GeminiRequest): Promise<GeminiResponse> => {
  const response = await fetch('/api/editorial', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestData),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Error al comunicarse con el asistente editorial.');
  }

  return data as GeminiResponse;
};