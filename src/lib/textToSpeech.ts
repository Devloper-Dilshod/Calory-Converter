import type { FoodItem } from '@/types';
import { numberToUzbek, convertNumbersInText } from './uzbekNumberToWords';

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

      // Barcha raqamlarni o'zbek tiliga o'girish
      const uzbekText = convertNumbersInText(text);

      const utterance = new SpeechSynthesisUtterance(uzbekText);
      
      // Try different language codes for better Uzbek support
      // uz-UZ might not be available, so we try Turkish (tr-TR) as fallback
      // since Turkish and Uzbek are linguistically similar
      utterance.lang = options.lang || 'tr-TR';
      utterance.rate = options.rate || 0.85; // Biroz sekinroq o'qish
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
  
  text += `Yuz gramm uchun ozuqaviy malumotlar. `;
  
  // Kaloriya
  const caloriesText = numberToUzbek(food.calories);
  text += `Kaloriya: ${caloriesText} kilokaloriya. `;
  
  // Oqsil
  if (food.protein !== undefined) {
    const proteinText = numberToUzbek(food.protein);
    text += `Oqsil: ${proteinText} gramm. `;
  }
  
  // Uglevodlar
  if (food.carbs !== undefined) {
    const carbsText = numberToUzbek(food.carbs);
    text += `Uglevodlar: ${carbsText} gramm. `;
  }
  
  // Yog'
  if (food.fat !== undefined) {
    const fatText = numberToUzbek(food.fat);
    text += `Yog: ${fatText} gramm. `;
  }
  
  // Tola
  if (food.fiber !== undefined) {
    const fiberText = numberToUzbek(food.fiber);
    text += `Tola: ${fiberText} gramm. `;
  }
  
  return text;
}

export function speakFood(food: FoodItem, options?: TTSOptions): Promise<void> {
  const text = generateFoodSpeechText(food);
  return ttsService.speak(text, options);
}
