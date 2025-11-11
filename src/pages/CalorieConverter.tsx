import { useState, useEffect, useMemo, useRef } from 'react';
import { Search, Clock, Flame, Apple, Upload, Sparkles, Loader2, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { foodDatabase } from '@/data/foodDatabase';
import { searchFoodWithAI, analyzeFoodImage } from '@/services/aiSearchService';
import { compressImage, formatFileSize, validateImageFile } from '@/lib/imageCompression';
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
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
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
        title: 'Error',
        description: 'Please enter a food name to search',
        variant: 'destructive'
      });
      return;
    }

    setAiSearching(true);
    setAiResult('');
    setSelectedFood(null);

    try {
      let fullText = '';
      await searchFoodWithAI(searchQuery, (chunk) => {
        fullText += chunk;
        setAiResult(fullText);
      });

      toast({
        title: 'AI Search Complete',
        description: 'Nutritional information retrieved successfully'
      });
    } catch (error) {
      console.error('AI search error:', error);
      toast({
        title: 'AI Search Failed',
        description: error instanceof Error ? error.message : 'Failed to search with AI',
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
        title: 'Invalid File',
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
          title: 'Image Compressed',
          description: `Original: ${formatFileSize(compressionResult.originalSize)} → Compressed: ${formatFileSize(compressionResult.finalSize)}`
        });
      }

      setUploadProgress(40);

      const fileName = `${Date.now()}-${compressionResult.file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`;
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(BUCKET_NAME)
        .upload(fileName, compressionResult.file);

      if (uploadError) {
        throw new Error(`Upload failed: ${uploadError.message}`);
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

          setUploadProgress(100);
          toast({
            title: 'Analysis Complete',
            description: 'Food image analyzed successfully'
          });
        } catch (error) {
          console.error('Image analysis error:', error);
          toast({
            title: 'Analysis Failed',
            description: error instanceof Error ? error.message : 'Failed to analyze image',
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
        title: 'Upload Failed',
        description: error instanceof Error ? error.message : 'Failed to upload image',
        variant: 'destructive'
      });
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 py-8 px-4">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="text-center space-y-3 mb-8">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Apple className="w-10 h-10 text-primary" />
            <h1 className="text-4xl xl:text-5xl font-bold text-foreground">
              Calorie Converter
            </h1>
          </div>
          <p className="text-muted-foreground text-base xl:text-lg max-w-2xl mx-auto">
            Quickly look up the calorie content and nutritional information of various foods
          </p>
        </div>

        <Card className="shadow-lg border-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Search className="w-5 h-5 text-primary" />
              Search for Food
            </CardTitle>
            <CardDescription>
              Enter a food name or upload an image to find calorie content
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="e.g., Apple, Chicken, Rice..."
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
                    Searching...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    AI Search
                  </>
                )}
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex-1 h-px bg-border" />
              <span className="text-sm text-muted-foreground">or</span>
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
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Food Image
                  </>
                )}
              </Button>

              {isUploading && uploadProgress > 0 && (
                <div className="space-y-2">
                  <Progress value={uploadProgress} className="h-2" />
                  <p className="text-sm text-muted-foreground text-center">
                    {uploadProgress < 40 && 'Compressing image...'}
                    {uploadProgress >= 40 && uploadProgress < 70 && 'Uploading...'}
                    {uploadProgress >= 70 && uploadProgress < 100 && 'Analyzing with AI...'}
                    {uploadProgress === 100 && 'Complete!'}
                  </p>
                </div>
              )}

              <p className="text-xs text-muted-foreground text-center">
                Supported formats: JPEG, PNG, GIF, WEBP, AVIF • Max size: 1MB (auto-compressed)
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
                <p>No foods found matching "{searchQuery}"</p>
                <p className="text-sm mt-2">Try searching for common foods like fruits, vegetables, or meats</p>
              </div>
            )}
          </CardContent>
        </Card>

        {uploadedImageUrl && (
          <Card className="shadow-lg border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ImageIcon className="w-5 h-5 text-primary" />
                Uploaded Image
              </CardTitle>
            </CardHeader>
            <CardContent>
              <img
                src={uploadedImageUrl}
                alt="Uploaded food"
                className="w-full max-w-md mx-auto rounded-lg border-2 border-border"
              />
            </CardContent>
          </Card>
        )}

        {aiResult && (
          <Card className="shadow-lg border-2 border-accent/30 bg-gradient-to-br from-card to-accent/5">
            <CardHeader className="bg-accent/10">
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-accent" />
                AI Analysis Result
              </CardTitle>
              <CardDescription>
                Powered by advanced AI search technology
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
                  <span className="text-sm">AI is analyzing...</span>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {selectedFood && (
          <Card className="shadow-lg border-2 border-primary/20">
            <CardHeader className="bg-primary/5">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle className="text-2xl xl:text-3xl">{selectedFood.name}</CardTitle>
                  <CardDescription className="text-base mt-1">
                    Category: {selectedFood.category}
                  </CardDescription>
                </div>
                <Badge variant="outline" className="text-lg px-4 py-2">
                  Per 100g
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                <div className="flex items-center gap-4 p-4 bg-accent/10 rounded-lg border-2 border-accent/30">
                  <div className="bg-accent text-accent-foreground p-3 rounded-full">
                    <Flame className="w-8 h-8" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Calories</p>
                    <p className="text-3xl xl:text-4xl font-bold text-accent">
                      {selectedFood.calories}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {selectedFood.protein !== undefined && (
                    <div className="p-4 bg-primary/5 rounded-lg border">
                      <p className="text-sm text-muted-foreground mb-1">Protein</p>
                      <p className="text-xl xl:text-2xl font-semibold text-primary">
                        {selectedFood.protein}g
                      </p>
                    </div>
                  )}
                  {selectedFood.carbs !== undefined && (
                    <div className="p-4 bg-primary/5 rounded-lg border">
                      <p className="text-sm text-muted-foreground mb-1">Carbs</p>
                      <p className="text-xl xl:text-2xl font-semibold text-primary">
                        {selectedFood.carbs}g
                      </p>
                    </div>
                  )}
                  {selectedFood.fat !== undefined && (
                    <div className="p-4 bg-primary/5 rounded-lg border">
                      <p className="text-sm text-muted-foreground mb-1">Fat</p>
                      <p className="text-xl xl:text-2xl font-semibold text-primary">
                        {selectedFood.fat}g
                      </p>
                    </div>
                  )}
                  {selectedFood.fiber !== undefined && (
                    <div className="p-4 bg-primary/5 rounded-lg border">
                      <p className="text-sm text-muted-foreground mb-1">Fiber</p>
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
                  Recent Searches
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearHistory}
                  className="text-muted-foreground hover:text-destructive"
                >
                  Clear History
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
          <p>All nutritional values are per 100g serving</p>
          <p className="mt-1">Database contains {foodDatabase.length} common food items</p>
        </div>
      </div>
    </div>
  );
}
