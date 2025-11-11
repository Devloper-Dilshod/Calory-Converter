/*
# Create Food Images Storage Bucket

## Plain English Explanation
This migration creates a storage bucket for users to upload food images that will be analyzed by AI to determine calorie content. The bucket is configured to allow public uploads and has a 1MB file size limit.

## Bucket Configuration
- **Bucket Name**: `app-7hjg2eq68vlt_food_images`
- **Public Access**: Enabled (allows anyone to upload and view images)
- **File Size Limit**: 1 MB (enforced on frontend with automatic compression)
- **Allowed MIME Types**: image/jpeg, image/png, image/gif, image/webp, image/avif

## Security Changes
- Public bucket with no RLS restrictions
- Anyone can upload images (no authentication required)
- Anyone can read images (public access)

## Notes
- Frontend will handle automatic image compression if files exceed 1MB
- Images will be converted to WEBP format with quality 0.8 if compression is needed
- Maximum resolution will be limited to 1080p while preserving aspect ratio
*/

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'app-7hjg2eq68vlt_food_images',
  'app-7hjg2eq68vlt_food_images',
  true,
  1048576,
  ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif']
);

CREATE POLICY "Public Access for Food Images"
ON storage.objects FOR ALL
USING (bucket_id = 'app-7hjg2eq68vlt_food_images');
