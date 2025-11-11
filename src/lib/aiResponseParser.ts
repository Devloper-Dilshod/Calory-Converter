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
  
  // Try to extract food name from the first line
  const firstLine = aiText.split('\n')[0];
  let foodName = '';
  
  // Match patterns like "Qora shokoladning 100 grammi uchun" or just "Qora shokolad"
  const namePatterns = [
    /^([A-ZА-ЯЎҚҒҲa-zа-яўқғҳ\s'-]+?)(?:ning|ni)?\s+(?:100\s*gramm?i?\s+uchun|uchun)/i,
    /^([A-ZА-ЯЎҚҒҲa-zа-яўқғҳ\s'-]+?)(?:\s*[-:]\s*|\s+uchun)/i,
    /^([A-ZА-ЯЎҚҒҲa-zа-яўқғҳ\s'-]+?)$/i
  ];
  
  for (const pattern of namePatterns) {
    const match = firstLine.match(pattern);
    if (match) {
      foodName = match[1].trim();
      break;
    }
  }
  
  // If still no name, use a generic name
  if (!foodName) {
    foodName = 'Tahlil qilingan ovqat';
  }
  
  const food: ParsedAIFood = {
    name: foodName,
    category: 'AI Tahlili',
    calories: undefined,
    protein: undefined,
    carbs: undefined,
    fat: undefined,
    fiber: undefined
  };
  
  // Extract calories - handle ranges and "Taxminan" (approximately)
  const caloriesPatterns = [
    /(?:kaloriya|calories?|energiya)[\s:*]*(?:taxminan\s+)?(\d+)(?:\s*-\s*(\d+))?\s*(?:kkal|kcal)/i,
    /(?:kaloriya|calories?|energiya)[\s:*]*(\d+)(?:\s*-\s*(\d+))?\s*(?:kkal|kcal)/i
  ];
  
  for (const pattern of caloriesPatterns) {
    const match = aiText.match(pattern);
    if (match) {
      if (match[2]) {
        // If range, take average
        food.calories = Math.round((parseInt(match[1]) + parseInt(match[2])) / 2);
      } else {
        food.calories = parseInt(match[1]);
      }
      break;
    }
  }
  
  // Extract protein - handle ranges and "Taxminan"
  const proteinPatterns = [
    /(?:oqsil|protein|belok)[\s:*]*(?:taxminan\s+)?(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*g/i
  ];
  
  for (const pattern of proteinPatterns) {
    const match = aiText.match(pattern);
    if (match) {
      if (match[2]) {
        food.protein = parseFloat(((parseFloat(match[1]) + parseFloat(match[2])) / 2).toFixed(1));
      } else {
        food.protein = parseFloat(match[1]);
      }
      break;
    }
  }
  
  // Extract carbs - handle ranges and "Taxminan"
  const carbsPatterns = [
    /(?:uglevodlar|carbohydrates?|carbs|uglevod)[\s:*]*(?:taxminan\s+)?(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*g/i
  ];
  
  for (const pattern of carbsPatterns) {
    const match = aiText.match(pattern);
    if (match) {
      if (match[2]) {
        food.carbs = parseFloat(((parseFloat(match[1]) + parseFloat(match[2])) / 2).toFixed(1));
      } else {
        food.carbs = parseFloat(match[1]);
      }
      break;
    }
  }
  
  // Extract fat - handle ranges and "Taxminan", handle special characters
  const fatPatterns = [
    /(?:yog[ʻ']|yog|fat|zhir)[\s:*]*(?:taxminan\s+)?(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*g/i
  ];
  
  for (const pattern of fatPatterns) {
    const match = aiText.match(pattern);
    if (match) {
      if (match[2]) {
        food.fat = parseFloat(((parseFloat(match[1]) + parseFloat(match[2])) / 2).toFixed(1));
      } else {
        food.fat = parseFloat(match[1]);
      }
      break;
    }
  }
  
  // Extract fiber - handle ranges and "Taxminan"
  const fiberPatterns = [
    /(?:tola|fiber|tolalar|kletchatka)[\s:*]*(?:taxminan\s+)?(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*g/i
  ];
  
  for (const pattern of fiberPatterns) {
    const match = aiText.match(pattern);
    if (match) {
      if (match[2]) {
        food.fiber = parseFloat(((parseFloat(match[1]) + parseFloat(match[2])) / 2).toFixed(1));
      } else {
        food.fiber = parseFloat(match[1]);
      }
      break;
    }
  }
  
  // Only add if we have at least calories
  if (food.calories !== undefined) {
    foods.push(food);
  }
  
  // Try to find multiple foods if the text contains numbered lists
  const sections = aiText.split(/\n\s*\d+\.\s+/);
  if (sections.length > 2) {
    // Multiple foods detected, parse each section
    for (let i = 1; i < sections.length; i++) {
      const section = sections[i];
      const additionalFood = parseSingleFood(section);
      if (additionalFood && additionalFood.calories !== undefined) {
        foods.push(additionalFood);
      }
    }
  }
  
  return foods;
}

function parseSingleFood(text: string): ParsedAIFood | null {
  const lines = text.split('\n').filter(l => l.trim().length > 0);
  if (lines.length === 0) return null;
  
  const food: ParsedAIFood = {
    name: lines[0].trim().replace(/^[*#\s\d\.)]+/, ''),
    category: 'AI Tahlili',
    calories: undefined,
    protein: undefined,
    carbs: undefined,
    fat: undefined,
    fiber: undefined
  };
  
  // Extract nutritional values
  const caloriesMatch = text.match(/(?:kaloriya|calories?)[\s:*]*(?:taxminan\s+)?(\d+)(?:\s*-\s*(\d+))?\s*(?:kkal|kcal)/i);
  if (caloriesMatch) {
    food.calories = caloriesMatch[2] 
      ? Math.round((parseInt(caloriesMatch[1]) + parseInt(caloriesMatch[2])) / 2)
      : parseInt(caloriesMatch[1]);
  }
  
  const proteinMatch = text.match(/(?:oqsil|protein)[\s:*]*(?:taxminan\s+)?(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*g/i);
  if (proteinMatch) {
    food.protein = proteinMatch[2]
      ? parseFloat(((parseFloat(proteinMatch[1]) + parseFloat(proteinMatch[2])) / 2).toFixed(1))
      : parseFloat(proteinMatch[1]);
  }
  
  const carbsMatch = text.match(/(?:uglevodlar|carbs?)[\s:*]*(?:taxminan\s+)?(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*g/i);
  if (carbsMatch) {
    food.carbs = carbsMatch[2]
      ? parseFloat(((parseFloat(carbsMatch[1]) + parseFloat(carbsMatch[2])) / 2).toFixed(1))
      : parseFloat(carbsMatch[1]);
  }
  
  const fatMatch = text.match(/(?:yog[ʻ']|yog|fat)[\s:*]*(?:taxminan\s+)?(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*g/i);
  if (fatMatch) {
    food.fat = fatMatch[2]
      ? parseFloat(((parseFloat(fatMatch[1]) + parseFloat(fatMatch[2])) / 2).toFixed(1))
      : parseFloat(fatMatch[1]);
  }
  
  const fiberMatch = text.match(/(?:tola|fiber)[\s:*]*(?:taxminan\s+)?(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?\s*g/i);
  if (fiberMatch) {
    food.fiber = fiberMatch[2]
      ? parseFloat(((parseFloat(fiberMatch[1]) + parseFloat(fiberMatch[2])) / 2).toFixed(1))
      : parseFloat(fiberMatch[1]);
  }
  
  return food;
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
