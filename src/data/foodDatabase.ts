import type { FoodItem } from '@/types';

export const foodDatabase: FoodItem[] = [
  // Mevalar
  {
    id: '1',
    name: 'Olma',
    category: 'Mevalar',
    calories: 52,
    protein: 0.3,
    carbs: 14,
    fat: 0.2,
    fiber: 2.4
  },
  {
    id: '2',
    name: 'Banan',
    category: 'Mevalar',
    calories: 89,
    protein: 1.1,
    carbs: 23,
    fat: 0.3,
    fiber: 2.6
  },
  {
    id: '3',
    name: 'Apelsin',
    category: 'Mevalar',
    calories: 47,
    protein: 0.9,
    carbs: 12,
    fat: 0.1,
    fiber: 2.4
  },
  {
    id: '4',
    name: 'Uzum',
    category: 'Mevalar',
    calories: 69,
    protein: 0.7,
    carbs: 18,
    fat: 0.2,
    fiber: 0.9
  },
  {
    id: '5',
    name: 'Qulupnay',
    category: 'Mevalar',
    calories: 32,
    protein: 0.7,
    carbs: 8,
    fat: 0.3,
    fiber: 2
  },
  {
    id: '6',
    name: 'Shaftoli',
    category: 'Mevalar',
    calories: 39,
    protein: 0.9,
    carbs: 10,
    fat: 0.3,
    fiber: 1.5
  },
  {
    id: '7',
    name: 'Anor',
    category: 'Mevalar',
    calories: 83,
    protein: 1.7,
    carbs: 19,
    fat: 1.2,
    fiber: 4
  },
  {
    id: '8',
    name: 'Nok',
    category: 'Mevalar',
    calories: 57,
    protein: 0.4,
    carbs: 15,
    fat: 0.1,
    fiber: 3.1
  },

  // Sabzavotlar
  {
    id: '9',
    name: 'Pomidor',
    category: 'Sabzavotlar',
    calories: 18,
    protein: 0.9,
    carbs: 3.9,
    fat: 0.2,
    fiber: 1.2
  },
  {
    id: '10',
    name: 'Bodring',
    category: 'Sabzavotlar',
    calories: 16,
    protein: 0.7,
    carbs: 3.6,
    fat: 0.1,
    fiber: 0.5
  },
  {
    id: '11',
    name: 'Sabzi',
    category: 'Sabzavotlar',
    calories: 41,
    protein: 0.9,
    carbs: 10,
    fat: 0.2,
    fiber: 2.8
  },
  {
    id: '12',
    name: 'Kartoshka',
    category: 'Sabzavotlar',
    calories: 77,
    protein: 2,
    carbs: 17,
    fat: 0.1,
    fiber: 2.1
  },
  {
    id: '13',
    name: 'Ismaloq',
    category: 'Sabzavotlar',
    calories: 25,
    protein: 2.8,
    carbs: 4.7,
    fat: 0.4,
    fiber: 2.6
  },
  {
    id: '14',
    name: 'Qalampir',
    category: 'Sabzavotlar',
    calories: 31,
    protein: 1,
    carbs: 6,
    fat: 0.3,
    fiber: 2.1
  },
  {
    id: '15',
    name: 'Piyoz',
    category: 'Sabzavotlar',
    calories: 40,
    protein: 1.1,
    carbs: 9.3,
    fat: 0.1,
    fiber: 1.7
  },
  {
    id: '16',
    name: 'Karam',
    category: 'Sabzavotlar',
    calories: 25,
    protein: 1.3,
    carbs: 5.8,
    fat: 0.1,
    fiber: 2.5
  },

  // Go'shtlar
  {
    id: '17',
    name: 'Tovuq ko\'kragi',
    category: 'Go\'shtlar',
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    fiber: 0
  },
  {
    id: '18',
    name: 'Mol go\'shti',
    category: 'Go\'shtlar',
    calories: 250,
    protein: 26,
    carbs: 0,
    fat: 15,
    fiber: 0
  },
  {
    id: '19',
    name: 'Qo\'y go\'shti',
    category: 'Go\'shtlar',
    calories: 294,
    protein: 25,
    carbs: 0,
    fat: 21,
    fiber: 0
  },
  {
    id: '20',
    name: 'Cho\'chqa go\'shti',
    category: 'Go\'shtlar',
    calories: 242,
    protein: 27,
    carbs: 0,
    fat: 14,
    fiber: 0
  },

  // Dengiz mahsulotlari
  {
    id: '21',
    name: 'Losos',
    category: 'Dengiz mahsulotlari',
    calories: 208,
    protein: 20,
    carbs: 0,
    fat: 13,
    fiber: 0
  },
  {
    id: '22',
    name: 'Tuna',
    category: 'Dengiz mahsulotlari',
    calories: 144,
    protein: 23,
    carbs: 0,
    fat: 5,
    fiber: 0
  },
  {
    id: '23',
    name: 'Krevetka',
    category: 'Dengiz mahsulotlari',
    calories: 99,
    protein: 24,
    carbs: 0.2,
    fat: 0.3,
    fiber: 0
  },
  {
    id: '24',
    name: 'Tilapia',
    category: 'Dengiz mahsulotlari',
    calories: 128,
    protein: 26,
    carbs: 0,
    fat: 2.7,
    fiber: 0
  },

  // Don mahsulotlari
  {
    id: '25',
    name: 'Guruch (pishgan)',
    category: 'Don mahsulotlari',
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fat: 0.3,
    fiber: 0.4
  },
  {
    id: '26',
    name: 'Bug\'doy non',
    category: 'Don mahsulotlari',
    calories: 265,
    protein: 9,
    carbs: 49,
    fat: 3.2,
    fiber: 7
  },
  {
    id: '27',
    name: 'Ovsyanka',
    category: 'Don mahsulotlari',
    calories: 389,
    protein: 17,
    carbs: 66,
    fat: 7,
    fiber: 11
  },
  {
    id: '28',
    name: 'Makaron (pishgan)',
    category: 'Don mahsulotlari',
    calories: 131,
    protein: 5,
    carbs: 25,
    fat: 1.1,
    fiber: 1.8
  },
  {
    id: '29',
    name: 'Quinoa (pishgan)',
    category: 'Don mahsulotlari',
    calories: 120,
    protein: 4.4,
    carbs: 21,
    fat: 1.9,
    fiber: 2.8
  },

  // Sut mahsulotlari
  {
    id: '30',
    name: 'Sut (yog\'siz)',
    category: 'Sut mahsulotlari',
    calories: 42,
    protein: 3.4,
    carbs: 5,
    fat: 1,
    fiber: 0
  },
  {
    id: '31',
    name: 'Yogurt (yog\'siz)',
    category: 'Sut mahsulotlari',
    calories: 59,
    protein: 10,
    carbs: 3.6,
    fat: 0.4,
    fiber: 0
  },
  {
    id: '32',
    name: 'Pishloq (cheddar)',
    category: 'Sut mahsulotlari',
    calories: 402,
    protein: 25,
    carbs: 1.3,
    fat: 33,
    fiber: 0
  },
  {
    id: '33',
    name: 'Tvorog',
    category: 'Sut mahsulotlari',
    calories: 98,
    protein: 11,
    carbs: 3.4,
    fat: 4.3,
    fiber: 0
  },

  // Dukkaklilar
  {
    id: '34',
    name: 'Loviya (pishgan)',
    category: 'Dukkaklilar',
    calories: 127,
    protein: 8.7,
    carbs: 23,
    fat: 0.5,
    fiber: 6.4
  },
  {
    id: '35',
    name: 'No\'xat (pishgan)',
    category: 'Dukkaklilar',
    calories: 164,
    protein: 8.9,
    carbs: 27,
    fat: 2.6,
    fiber: 7.6
  },
  {
    id: '36',
    name: 'Yasmiq (pishgan)',
    category: 'Dukkaklilar',
    calories: 116,
    protein: 9,
    carbs: 20,
    fat: 0.4,
    fiber: 8
  },

  // Yong'oqlar va urug'lar
  {
    id: '37',
    name: 'Bodom',
    category: 'Yong\'oqlar',
    calories: 579,
    protein: 21,
    carbs: 22,
    fat: 50,
    fiber: 12
  },
  {
    id: '38',
    name: 'Yong\'oq',
    category: 'Yong\'oqlar',
    calories: 654,
    protein: 15,
    carbs: 14,
    fat: 65,
    fiber: 6.7
  },
  {
    id: '39',
    name: 'Yer yong\'og\'i',
    category: 'Yong\'oqlar',
    calories: 567,
    protein: 26,
    carbs: 16,
    fat: 49,
    fiber: 8.5
  },
  {
    id: '40',
    name: 'Kungaboqar urug\'i',
    category: 'Yong\'oqlar',
    calories: 584,
    protein: 21,
    carbs: 20,
    fat: 51,
    fiber: 8.6
  },

  // Tuxum
  {
    id: '41',
    name: 'Tuxum (pishgan)',
    category: 'Tuxum',
    calories: 155,
    protein: 13,
    carbs: 1.1,
    fat: 11,
    fiber: 0
  },
  {
    id: '42',
    name: 'Tuxum oqi',
    category: 'Tuxum',
    calories: 52,
    protein: 11,
    carbs: 0.7,
    fat: 0.2,
    fiber: 0
  },

  // Yog'lar va moylar
  {
    id: '43',
    name: 'Zaytun moyi',
    category: 'Yog\'lar',
    calories: 884,
    protein: 0,
    carbs: 0,
    fat: 100,
    fiber: 0
  },
  {
    id: '44',
    name: 'Sariyog\'',
    category: 'Yog\'lar',
    calories: 717,
    protein: 0.9,
    carbs: 0.1,
    fat: 81,
    fiber: 0
  },
  {
    id: '45',
    name: 'Avokado',
    category: 'Mevalar',
    calories: 160,
    protein: 2,
    carbs: 9,
    fat: 15,
    fiber: 7
  },

  // Shirinliklar
  {
    id: '46',
    name: 'Asal',
    category: 'Shirinliklar',
    calories: 304,
    protein: 0.3,
    carbs: 82,
    fat: 0,
    fiber: 0.2
  },
  {
    id: '47',
    name: 'Qand',
    category: 'Shirinliklar',
    calories: 387,
    protein: 0,
    carbs: 100,
    fat: 0,
    fiber: 0
  },

  // Ichimliklar
  {
    id: '48',
    name: 'Qora choy',
    category: 'Ichimliklar',
    calories: 1,
    protein: 0.1,
    carbs: 0.3,
    fat: 0,
    fiber: 0
  },
  {
    id: '49',
    name: 'Kofe (qora)',
    category: 'Ichimliklar',
    calories: 2,
    protein: 0.3,
    carbs: 0,
    fat: 0,
    fiber: 0
  },
  {
    id: '50',
    name: 'Apelsin sharbati',
    category: 'Ichimliklar',
    calories: 45,
    protein: 0.7,
    carbs: 10,
    fat: 0.2,
    fiber: 0.2
  }
];
