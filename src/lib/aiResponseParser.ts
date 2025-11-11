import type { FoodItem } from '@/types';

export interface ParsedAIFood {
  name: string;
  category?: string;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  fiber?: number;
}

export function parseAIResponse(aiText: string): ParsedAIFood[] {
  const foods: ParsedAIFood[] = [];
  
  // Split by common delimiters for multiple foods
  const sections = aiText.split(/\n\n+|\d+\.\s+(?=[A-ZА-Я])/);
  
  for (const section of sections) {
    if (section.trim().length < 10) continue;
    
    const food: ParsedAIFood = {
      name: '',
      category: undefined,
      calories: undefined,
      protein: undefined,
      carbs: undefined,
      fat: undefined,
      fiber: undefined
    };
    
    // Extract food name (usually first line or after number)
    const nameMatch = section.match(/^[*#\s]*(\d+[\.)]\s*)?([A-ZА-ЯЎҚҒҲa-zа-яўқғҳ\s'-]+?)(?:\s*[-:]\s*|\n)/);
    if (nameMatch) {
      food.name = nameMatch[2].trim();
    }
    
    // If no name found, try to extract from first meaningful line
    if (!food.name) {
      const lines = section.split('\n').filter(l => l.trim().length > 0);
      if (lines.length > 0) {
        food.name = lines[0].replace(/^[*#\s\d\.)]+/, '').trim();
      }
    }
    
    // Extract category
    const categoryMatch = section.match(/(?:turkum|category|toifa|tur)[\s:]*([A-ZА-ЯЎҚҒҲa-zа-яўқғҳ\s]+?)(?:\n|$)/i);
    if (categoryMatch) {
      food.category = categoryMatch[1].trim();
    }
    
    // Extract calories (per 100g)
    const caloriesMatch = section.match(/(?:kaloriya|calories?|energiya)[\s:]*(\d+(?:\.\d+)?)\s*(?:kkal|kcal)?/i);
    if (caloriesMatch) {
      food.calories = parseFloat(caloriesMatch[1]);
    }
    
    // Extract protein
    const proteinMatch = section.match(/(?:oqsil|protein|belok)[\s:]*(\d+(?:\.\d+)?)\s*g/i);
    if (proteinMatch) {
      food.protein = parseFloat(proteinMatch[1]);
    }
    
    // Extract carbs
    const carbsMatch = section.match(/(?:uglevodlar|carbohydrates?|carbs|uglevod)[\s:]*(\d+(?:\.\d+)?)\s*g/i);
    if (carbsMatch) {
      food.carbs = parseFloat(carbsMatch[1]);
    }
    
    // Extract fat
    const fatMatch = section.match(/(?:yog'|yog|fat|zhir)[\s:]*(\d+(?:\.\d+)?)\s*g/i);
    if (fatMatch) {
      food.fat = parseFloat(fatMatch[1]);
    }
    
    // Extract fiber
    const fiberMatch = section.match(/(?:tola|fiber|tolalar|kletchatka)[\s:]*(\d+(?:\.\d+)?)\s*g/i);
    if (fiberMatch) {
      food.fiber = parseFloat(fiberMatch[1]);
    }
    
    // Only add if we have at least a name and calories
    if (food.name && food.calories !== undefined) {
      foods.push(food);
    }
  }
  
  return foods;
}

export function convertToFoodItem(parsedFood: ParsedAIFood, id: string): FoodItem {
  return {
    id,
    name: parsedFood.name,
    category: parsedFood.category || 'AI Tahlili',
    calories: parsedFood.calories || 0,
    protein: parsedFood.protein,
    carbs: parsedFood.carbs,
    fat: parsedFood.fat,
    fiber: parsedFood.fiber
  };
}
