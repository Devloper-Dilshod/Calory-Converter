import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Clock, Flame, Apple, Upload, Sparkles, Loader2, Image as ImageIcon, Volume2, VolumeX } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { ThemeToggle } from '@/components/ThemeToggle';
import { foodDatabase } from '@/data/foodDatabase';
import { searchFoodWithAI, analyzeFoodImage } from '@/services/aiSearchService';
import { compressImage, formatFileSize, validateImageFile } from '@/lib/imageCompression';
import { parseAIResponse, convertToFoodItem } from '@/lib/aiResponseParser';
import { ttsService, speakFood } from '@/lib/textToSpeech';
import { supabase } from '@/db/supabase';
import type { FoodItem, SearchHistoryItem } from '@/types';

const HISTORY_KEY = 'calorie-converter-history';
const MAX_HISTORY = 10;
const BUCKET_NAME = 'app-7hjg2eq68vlt_food_images';

export default function CalorieConverter() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFood, setSelectedFood] = useState<FoodItem | null>(null);
  const [searchHistory, setSearchHistory] = useState<SearchHistoryItem[]>([]);
  const [aiSearching, setAiSearching] = useState(false);
  const [aiResult, setAiResult] = useState('');
  const [aiParsedFoods, setAiParsedFoods] = useState<FoodItem[]>([]);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    const savedHistory = localStorage.getItem(HISTORY_KEY);
    if (savedHistory) {
      try {
        setSearchHistory(JSON.parse(savedHistory));
      } catch (error) {
        console.error('Failed to parse search history:', error);
      }
    }
  }, []);

  const filteredFoods = useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    const query = searchQuery.toLowerCase();
    return foodDatabase
      .filter(food => 
        food.name.toLowerCase().includes(query) ||
        food.category.toLowerCase().includes(query)
      )
      .slice(0, 8);
  }, [searchQuery]);

  const addToHistory = (food: FoodItem) => {
    const newHistoryItem: SearchHistoryItem = {
      id: crypto.randomUUID(),
      foodName: food.name,
      timestamp: Date.now()
    };

    const updatedHistory = [
      newHistoryItem,
      ...searchHistory.filter(item => item.foodName !== food.name)
    ].slice(0, MAX_HISTORY);

    setSearchHistory(updatedHistory);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
  };

  const handleFoodSelect = (food: FoodItem) => {
    setSelectedFood(food);
    setSearchQuery('');
    addToHistory(food);
  };

  const handleHistoryClick = (foodName: string) => {
    const food = foodDatabase.find(f => f.name === foodName);
    if (food) {
      setSelectedFood(food);
    }
  };

  const clearHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  const handleAISearch = async () => {
    if (!searchQuery.trim()) {
      toast({
        title: 'Xato',
        description: 'Iltimos, oziq-ovqat nomini kiriting',
        variant: 'destructive'
      });
      return;
    }

    setAiSearching(true);
    setAiResult('');
    setAiParsedFoods([]);
    setSelectedFood(null);

    try {
      let fullText = '';
      await searchFoodWithAI(searchQuery, (chunk) => {
        fullText += chunk;
        setAiResult(fullText);
      });

      // Parse the AI response
      const parsedFoods = parseAIResponse(fullText);
      const foodItems = parsedFoods.map((pf, idx) => 
        convertToFoodItem(pf, `ai-${Date.now()}-${idx}`)
      );
      setAiParsedFoods(foodItems);

      // If only one food found, select it automatically
      if (foodItems.length === 1) {
        setSelectedFood(foodItems[0]);
      }

      toast({
        title: 'AI Qidiruv Yakunlandi',
        description: `${foodItems.length} ta oziq-ovqat topildi`
      });
    } catch (error) {
      console.error('AI search error:', error);
      toast({
        title: 'AI Qidiruv Muvaffaqiyatsiz',
        description: error instanceof Error ? error.message : 'AI bilan qidirishda xatolik yuz berdi',
        variant: 'destructive'
      });
    } finally {
      setAiSearching(false);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const validation = validateImageFile(file);
    if (!validation.valid) {
      toast({
        title: 'Noto\'g\'ri Fayl',
        description: validation.error,
        variant: 'destructive'
      });
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    setAiResult('');
    setSelectedFood(null);

    try {
      setUploadProgress(20);
      const compressionResult = await compressImage(file);
      
      if (compressionResult.wasCompressed) {
        toast({
          title: 'Rasm Siqildi',
          description: `Asl: ${formatFileSize(compressionResult.originalSize)} → Siqilgan: ${formatFileSize(compressionResult.finalSize)}`
        });
      }

      setUploadProgress(40);

      const fileName = `${Date.now()}-${compressionResult.file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, compressionResult.file);

      if (uploadError) {
        throw new Error(`Yuklash muvaffaqiyatsiz: ${uploadError.message}`);
      }

      setUploadProgress(60);

      const { data: urlData } = supabase.storage
        .from(BUCKET_NAME)
        .getPublicUrl(uploadData.path);

      setUploadedImageUrl(urlData.publicUrl);
      setUploadProgress(70);

      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const base64 = (e.target?.result as string).split(',')[1];
          setUploadProgress(80);

          setAiSearching(true);
          let fullText = '';
          await analyzeFoodImage(base64, compressionResult.file.type, (chunk) => {
            fullText += chunk;
            setAiResult(fullText);
          });

          // Parse the AI response
          const parsedFoods = parseAIResponse(fullText);
          const foodItems = parsedFoods.map((pf, idx) => 
            convertToFoodItem(pf, `ai-img-${Date.now()}-${idx}`)
          );
          setAiParsedFoods(foodItems);

          // If only one food found, select it automatically
          if (foodItems.length === 1) {
            setSelectedFood(foodItems[0]);
          }

          setUploadProgress(100);
          toast({
            title: 'Tahlil Yakunlandi',
            description: `${foodItems.length} ta oziq-ovqat topildi`
          });
        } catch (error) {
          console.error('Image analysis error:', error);
          toast({
            title: 'Tahlil Muvaffaqiyatsiz',
            description: error instanceof Error ? error.message : 'Rasmni tahlil qilishda xatolik yuz berdi',
            variant: 'destructive'
          });
        } finally {
          setAiSearching(false);
        }
      };

      reader.readAsDataURL(compressionResult.file);
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: 'Yuklash Muvaffaqiyatsiz',
        description: error instanceof Error ? error.message : 'Rasmni yuklashda xatolik yuz berdi',
        variant: 'destructive'
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleSpeak = async (food: FoodItem) => {
    if (!ttsService.isSupported()) {
      toast({
        title: 'Qo\'llab-quvvatlanmaydi',
        description: 'Brauzeringiz ovozli o\'qishni qo\'llab-quvvatlamaydi',
        variant: 'destructive'
      });
      return;
    }

    if (isSpeaking) {
      ttsService.stop();
      setIsSpeaking(false);
      return;
    }

    try {
      setIsSpeaking(true);
      await speakFood(food);
      setIsSpeaking(false);
    } catch (error) {
      console.error('TTS error:', error);
      setIsSpeaking(false);
      toast({
        title: 'Xato',
        description: error instanceof Error ? error.message : 'Ovozli o\'qishda xatolik yuz berdi',
        variant: 'destructive'
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex justify-end mb-4">
          <ThemeToggle />
        </div>
        
        <div className="text-center space-y-3 mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="#5FB962E6"
              width="34.625px"
              height="40px"
              viewBox="0 0 24 24"
              stroke="#5FB962E6"
              preserveAspectRatio="xMidYMid meet"
              key="9c55f7ff-4184-46bc-a4d6-e1986fbf53b5"
              className="w-10 h-10 text-primary"
              data-href="/">
              <g id="SVGRepo_bgCarrier" strokeWidth="0" />
              <g id="SVGRepo_tracerCarrier" strokeLinecap="round" strokeLinejoin="round" />
              <g id="SVGRepo_iconCarrier">
                <path
                  d="M12,1A11,11,0,1,0,23,12,11.013,11.013,0,0,0,12,1Zm0,2a9.01,9.01,0,0,1,8.941,8H16a1,1,0,0,0-.929.629L14,14.307,10.929,6.629a1,1,0,0,0-1.857,0L7.323,11H3.059A9.01,9.01,0,0,1,12,3Zm0,18a9.01,9.01,0,0,1-8.941-8H8a1,1,0,0,0,.928-.629L10,9.692l3.071,7.679a1,1,0,0,0,1.858,0L16.677,13h4.264A9.01,9.01,0,0,1,12,21Z" />
              </g>
            </svg>
            <h1 className="text-4xl xl:text-5xl font-bold text-foreground">Kaloriya Konvertori</h1>
          </div>
          <p className="text-muted-foreground text-base xl:text-lg max-w-2xl mx-auto">
            Turli xil oziq-ovqatlarning kaloriya miqdori va ozuqaviy ma'lumotlarini tez qidiring
          </p>
        </div>

        <Card className="shadow-lg border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" />
              Oziq-ovqat Qidirish
            </CardTitle>
            <CardDescription>
              Kaloriya miqdorini bilish uchun oziq-ovqat nomini kiriting yoki rasm yuklang
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Masalan: Olma, Tovuq, Guruch..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAISearch()}
                  className="pl-10 h-12 text-base"
                  disabled={aiSearching || isUploading}
                />
              </div>
              <Button
                onClick={handleAISearch}
                disabled={aiSearching || isUploading || !searchQuery.trim()}
                className="h-12 px-6"
              >
                {aiSearching ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Qidirilmoqda...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    AI Qidiruv
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-sm text-muted-foreground">yoki</span>
              <div className="flex-1 h-px bg-border" />
            </div>

            <div className="space-y-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                disabled={aiSearching || isUploading}
                variant="outline"
                className="w-full h-12"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Yuklanmoqda...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Ovqat Rasmini Yuklash
                  </>
                )}
              </Button>

              {isUploading && uploadProgress > 0 && (
                <div className="space-y-2">
                  <Progress value={uploadProgress} className="h-2" />
                  <p className="text-sm text-muted-foreground text-center">
                    {uploadProgress < 40 && 'Rasm siqilmoqda...'}
                    {uploadProgress >= 40 && uploadProgress < 70 && 'Yuklanmoqda...'}
                    {uploadProgress >= 70 && uploadProgress < 100 && 'AI tahlil qilmoqda...'}
                    {uploadProgress === 100 && 'Tayyor!'}
                  </p>
                </div>
              )}

              <p className="text-xs text-muted-foreground text-center">
                Qo'llab-quvvatlanadigan formatlar: JPEG, PNG, GIF, WEBP, AVIF • Maksimal hajm: 1MB (avtomatik siqiladi)
              </p>
            </div>

            {searchQuery && filteredFoods.length > 0 && (
              <div className="border rounded-lg divide-y bg-card">
                {filteredFoods.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => handleFoodSelect(food)}
                    className="w-full px-4 py-3 text-left hover:bg-secondary/50 transition-colors flex items-center justify-between group"
                  >
                    <div>
                      <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                        {food.name}
                      </p>
                      <p className="text-sm text-muted-foreground">{food.category}</p>
                    </div>
                    <Badge variant="secondary" className="bg-primary/10 text-primary">
                      {food.calories} cal
                    </Badge>
                  </button>
                ))}
              </div>
            )}

            {searchQuery && filteredFoods.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <p>"{searchQuery}" ga mos oziq-ovqat topilmadi</p>
                <p className="text-sm mt-2">Mevalar, sabzavotlar yoki go'shtlar kabi umumiy oziq-ovqatlarni qidiring</p>
              </div>
            )}
          </CardContent>
        </Card>

        {uploadedImageUrl && (
          <Card className="shadow-lg border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                Yuklangan Rasm
              </CardTitle>
            </CardHeader>
            <CardContent>
              <img
                src={uploadedImageUrl}
                alt="Yuklangan ovqat"
                className="w-full max-w-md mx-auto rounded-lg border-2 border-border"
              />
            </CardContent>
          </Card>
        )}

        {aiParsedFoods.length > 0 && (
          <Card className="shadow-lg border-2 border-accent/30">
            <CardHeader className="bg-accent/10">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                AI Tahlil Natijalari
              </CardTitle>
              <CardDescription>
                {aiParsedFoods.length} ta oziq-ovqat topildi
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
                {aiParsedFoods.map((food) => (
                  <button
                    key={food.id}
                    onClick={() => setSelectedFood(food)}
                    className="text-left p-4 rounded-lg border-2 hover:border-accent hover:bg-accent/5 transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-lg">{food.name}</h3>
                        <p className="text-sm text-muted-foreground">{food.category}</p>
                      </div>
                      <Badge variant="secondary" className="ml-2">
                        {food.calories} kkal
                      </Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-sm mt-3">
                      {food.protein !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Oqsil:</span>
                          <span className="font-medium">{food.protein}g</span>
                        </div>
                      )}
                      {food.carbs !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Uglevodlar:</span>
                          <span className="font-medium">{food.carbs}g</span>
                        </div>
                      )}
                      {food.fat !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Yog':</span>
                          <span className="font-medium">{food.fat}g</span>
                        </div>
                      )}
                      {food.fiber !== undefined && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Tola:</span>
                          <span className="font-medium">{food.fiber}g</span>
                        </div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {aiResult && aiParsedFoods.length === 0 && (
          <Card className="shadow-lg border-2 border-accent/30 bg-gradient-to-br from-card to-accent/5">
            <CardHeader className="bg-accent/10">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                AI Tahlil Natijasi
              </CardTitle>
              <CardDescription>
                Ilg'or AI qidiruv texnologiyasi bilan ta'minlangan
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="prose prose-sm max-w-none">
                <div className="whitespace-pre-wrap text-foreground leading-relaxed">
                  {aiResult}
                </div>
              </div>
              {aiSearching && (
                <div className="flex items-center gap-2 mt-4 text-muted-foreground">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">AI tahlil qilmoqda...</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {selectedFood && (
          <Card className="shadow-lg border-2 border-primary/20">
            <CardHeader className="bg-primary/5">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-2xl xl:text-3xl">{selectedFood.name}</CardTitle>
                  <CardDescription className="text-base mt-1">
                    Turkum: {selectedFood.category}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-lg px-4 py-2">
                    100g uchun
                  </Badge>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => handleSpeak(selectedFood)}
                    className="rounded-full"
                    disabled={!ttsService.isSupported()}
                    title={isSpeaking ? 'To\'xtatish' : 'Ovozli o\'qish'}
                  >
                    {isSpeaking ? (
                      <VolumeX className="h-5 w-5" />
                    ) : (
                      <Volume2 className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="flex items-center gap-4 p-4 bg-accent/10 rounded-lg border-2 border-accent/30">
                  <div className="bg-accent text-accent-foreground p-3 rounded-full">
                    <Flame className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Kaloriya</p>
                    <p className="text-3xl xl:text-4xl font-bold text-accent">
                      {selectedFood.calories}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {selectedFood.protein !== undefined && (
                    <div className="p-4 bg-primary/5 rounded-lg border">
                      <p className="text-sm text-muted-foreground mb-1">Oqsil</p>
                      <p className="text-xl xl:text-2xl font-semibold text-primary">
                        {selectedFood.protein}g
                      </p>
                    </div>
                  )}
                  {selectedFood.carbs !== undefined && (
                    <div className="p-4 bg-primary/5 rounded-lg border">
                      <p className="text-sm text-muted-foreground mb-1">Uglevodlar</p>
                      <p className="text-xl xl:text-2xl font-semibold text-primary">
                        {selectedFood.carbs}g
                      </p>
                    </div>
                  )}
                  {selectedFood.fat !== undefined && (
                    <div className="p-4 bg-primary/5 rounded-lg border">
                      <p className="text-sm text-muted-foreground mb-1">Yog'</p>
                      <p className="text-xl xl:text-2xl font-semibold text-primary">
                        {selectedFood.fat}g
                      </p>
                    </div>
                  )}
                  {selectedFood.fiber !== undefined && (
                    <div className="p-4 bg-primary/5 rounded-lg border">
                      <p className="text-sm text-muted-foreground mb-1">Tola</p>
                      <p className="text-xl xl:text-2xl font-semibold text-primary">
                        {selectedFood.fiber}g
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {searchHistory.length > 0 && (
          <Card className="shadow-lg">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" />
                  So'nggi Qidiruvlar
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearHistory}
                  className="text-muted-foreground hover:text-destructive"
                >
                  Tarixni Tozalash
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {searchHistory.map((item) => (
                  <Button
                    key={item.id}
                    variant="outline"
                    size="sm"
                    onClick={() => handleHistoryClick(item.foodName)}
                    className="hover:bg-primary/10 hover:text-primary hover:border-primary"
                  >
                    {item.foodName}
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <div className="text-center text-sm text-muted-foreground pt-4">
          <p>Barcha ozuqaviy qiymatlar 100g uchun ko'rsatilgan</p>
          <p className="mt-1">Ma'lumotlar bazasida {foodDatabase.length} ta umumiy oziq-ovqat mavjud</p>
        </div>
      </div>
    </div>
  );
}
