# Calorie Converter Requirements Document

## 1. Tool Overview
### 1.1 Tool Name
Calorie Converter

### 1.2 Tool Description
A convenient online tool that allows users to quickly look up the calorie content of various foods by simply entering the food name or uploading food images with AI-powered recognition.

## 2. Core Features
### 2.1 Food Search Function
- Users can enter food names in a search input field
- Support for common food items and ingredients
- Real-time search suggestions as users type

### 2.2 AI Image Recognition
- Users can upload food images for automatic recognition
- AI analyzes the uploaded image to identify food items
- Automatic calorie calculation based on recognized foods
- Support for multiple food items in a single image
- Automatic image compression for files over 1MB
- Support for JPEG, PNG, GIF, WEBP, and AVIF formats

### 2.3 AI Text Search
- Enhanced search with AI understanding of food descriptions
- Smart recognition of food names with variations and synonyms
- Contextual understanding for better search results
- Real-time streaming responses from AI

### 2.4 Calorie Display
- Display calorie content per 100g serving
- Show additional nutritional information when available
- Clear and easy-to-read format for calorie information

### 2.5 Search History
- Keep track of recently searched foods
- Allow users to quickly access previously searched items
- Save both text searches and image uploads

## 3. Design Style
### 3.1 Color Scheme
- Primary color: Fresh green (#4CAF50) representing health and nutrition
- Secondary color: Light gray (#F5F5F5) for background elements
- Accent color: Orange (#FF9800) for highlighting calorie numbers

### 3.2 Visual Details
- Clean, rounded corners (8px radius) for input fields and buttons
- Subtle shadows for depth and modern appearance
- Simple, outlined icons for search and nutrition symbols

### 3.3 Layout Style
- Centered, card-based layout with focus on the search functionality
- Minimalist design with plenty of white space
- Mobile-responsive grid system for optimal viewing on all devices

## 4. Technical Implementation
### 4.1 Database
- Comprehensive food database with 50+ common food items
- Nutritional information including calories, protein, carbs, fat, and fiber
- Categorized by food type (Fruits, Vegetables, Meat, Seafood, etc.)

### 4.2 AI Integration
- Gemini 2.5 Flash AI model for image and text analysis
- Streaming responses for real-time feedback
- Web-grounded search for accurate nutritional information

### 4.3 Image Storage
- Supabase Storage for uploaded images
- Automatic compression to meet 1MB limit
- Public access bucket for easy image retrieval

### 4.4 User Experience
- Real-time upload progress indicators
- Toast notifications for user feedback
- Loading states for AI processing
- Error handling with clear messages
