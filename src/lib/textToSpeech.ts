import type { FoodItem } from '@/types';

export interface TTSOptions {
  lang?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
}

class TextToSpeechService {
  private synthesis: SpeechSynthesis | null = null;
  private currentUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synthesis = window.speechSynthesis;
    }
  }

  isSupported(): boolean {
    return this.synthesis !== null;
  }

  speak(text: string, options: TTSOptions = {}): Promise<void> {
    return new Promise((resolve, reject) => {
      if (!this.synthesis) {
        reject(new Error('Ovozli o\'qish qo\'llab-quvvatlanmaydi'));
        return;
      }

      // Cancel any ongoing speech
      this.stop();

      const utterance = new SpeechSynthesisUtterance(text);
      
      // Set language (Uzbek)
      utterance.lang = options.lang || 'uz-UZ';
      utterance.rate = options.rate || 0.9;
      utterance.pitch = options.pitch || 1;
      utterance.volume = options.volume || 1;

      utterance.onend = () => {
        this.currentUtterance = null;
        resolve();
      };

      utterance.onerror = (event) => {
        this.currentUtterance = null;
        reject(new Error(`Ovozli o'qishda xatolik: ${event.error}`));
      };

      this.currentUtterance = utterance;
      this.synthesis.speak(utterance);
    });
  }

  stop(): void {
    if (this.synthesis) {
      this.synthesis.cancel();
      this.currentUtterance = null;
    }
  }

  pause(): void {
    if (this.synthesis && this.synthesis.speaking) {
      this.synthesis.pause();
    }
  }

  resume(): void {
    if (this.synthesis && this.synthesis.paused) {
      this.synthesis.resume();
    }
  }

  isSpeaking(): boolean {
    return this.synthesis?.speaking || false;
  }

  isPaused(): boolean {
    return this.synthesis?.paused || false;
  }
}

export const ttsService = new TextToSpeechService();

export function generateFoodSpeechText(food: FoodItem): string {
  let text = `${food.name}. `;
  
  if (food.category) {
    text += `Turkum: ${food.category}. `;
  }
  
  text += `100 gramm uchun ozuqaviy ma'lumotlar. `;
  
  text += `Kaloriya: ${food.calories} kilokaloriya. `;
  
  if (food.protein !== undefined) {
    text += `Oqsil: ${food.protein} gramm. `;
  }
  
  if (food.carbs !== undefined) {
    text += `Uglevodlar: ${food.carbs} gramm. `;
  }
  
  if (food.fat !== undefined) {
    text += `Yog': ${food.fat} gramm. `;
  }
  
  if (food.fiber !== undefined) {
    text += `Tola: ${food.fiber} gramm. `;
  }
  
  return text;
}

export function speakFood(food: FoodItem, options?: TTSOptions): Promise<void> {
  const text = generateFoodSpeechText(food);
  return ttsService.speak(text, options);
}
