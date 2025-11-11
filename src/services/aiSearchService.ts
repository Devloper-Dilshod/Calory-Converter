const APP_ID = import.meta.env.VITE_APP_ID;
const AI_SEARCH_URL = `https://api-integrations.appmedo.com/${APP_ID}/api-DLEOVEz2yxwa/v1beta/models/gemini-2.5-flash:streamGenerateContent?alt=sse`;

export interface AISearchRequest {
  contents: Array<{
    role: 'user' | 'model';
    parts: Array<{
      text?: string;
      inlineData?: {
        mimeType: string;
        data: string;
      };
    }>;
  }>;
}

export interface AISearchResponse {
  candidates: Array<{
    content: {
      role: string;
      parts: Array<{
        text: string;
      }>;
    };
    finishReason: string;
    groundingMetadata?: {
      webSearchQueries?: string[];
      groundingChunks?: Array<{
        web: {
          uri: string;
          title: string;
        };
      }>;
    };
  }>;
}

export async function searchFoodWithAI(
  query: string,
  onChunk?: (text: string) => void
): Promise<string> {
  const requestBody: AISearchRequest = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            text: `"${query}" oziq-ovqati uchun batafsil ozuqaviy ma'lumotlarni bering. 100g uchun kaloriya, oqsil, uglevodlar, yog' va tola miqdorini kiriting. Javobni aniq va tuzilgan shaklda bering. Javobni faqat o'zbek tilida yozing.`
          }
        ]
      }
    ]
  };

  const response = await fetch(AI_SEARCH_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-App-Id': APP_ID
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    throw new Error(`AI Search API error: ${response.statusText}`);
  }

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let fullText = '';

  if (!reader) {
    throw new Error('Response body is not readable');
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const jsonData = JSON.parse(line.slice(6));
          const text = jsonData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            fullText += text;
            if (onChunk) {
              onChunk(text);
            }
          }
        } catch (e) {
          console.error('Error parsing SSE data:', e);
        }
      }
    }
  }

  return fullText;
}

export async function analyzeFoodImage(
  imageBase64: string,
  mimeType: string,
  onChunk?: (text: string) => void
): Promise<string> {
  const requestBody: AISearchRequest = {
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType,
              data: imageBase64
            }
          },
          {
            text: 'Iltimos, ushbu ovqat rasmini tahlil qiling va batafsil ozuqaviy ma\'lumotlarni bering. Ovqat nomini, 100g uchun kaloriya, oqsil, uglevodlar, yog\' va tola miqdorini kiriting. Agar bir nechta oziq-ovqat ko\'rinsa, har biri uchun ma\'lumot bering. Javobni aniq va tuzilgan shaklda bering. Javobni faqat o\'zbek tilida yozing.'
          }
        ]
      }
    ]
  };

  const response = await fetch(AI_SEARCH_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-App-Id': APP_ID
    },
    body: JSON.stringify(requestBody)
  });

  if (!response.ok) {
    throw new Error(`AI Search API error: ${response.statusText}`);
  }

  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  let fullText = '';

  if (!reader) {
    throw new Error('Response body is not readable');
  }

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split('\n');

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const jsonData = JSON.parse(line.slice(6));
          const text = jsonData.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            fullText += text;
            if (onChunk) {
              onChunk(text);
            }
          }
        } catch (e) {
          console.error('Error parsing SSE data:', e);
        }
      }
    }
  }

  return fullText;
}
