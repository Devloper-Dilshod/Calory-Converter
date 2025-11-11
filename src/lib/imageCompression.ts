const MAX_FILE_SIZE = 1024 * 1024;
const MAX_WIDTH = 1920;
const MAX_HEIGHT = 1080;
const INITIAL_QUALITY = 0.8;

export interface CompressionResult {
  file: File;
  wasCompressed: boolean;
  originalSize: number;
  finalSize: number;
}

export async function compressImage(file: File): Promise<CompressionResult> {
  const originalSize = file.size;

  if (originalSize <= MAX_FILE_SIZE) {
    return {
      file,
      wasCompressed: false,
      originalSize,
      finalSize: originalSize
    };
  }

  return new Promise((resolve, reject) => {
    const img = new Image();
    const reader = new FileReader();

    reader.onload = (e) => {
      img.src = e.target?.result as string;
    };

    reader.onerror = () => {
      reject(new Error('Failed to read image file'));
    };

    img.onload = async () => {
      try {
        let { width, height } = img;

        if (width > MAX_WIDTH || height > MAX_HEIGHT) {
          const ratio = Math.min(MAX_WIDTH / width, MAX_HEIGHT / height);
          width = Math.floor(width * ratio);
          height = Math.floor(height * ratio);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, width, height);

        let quality = INITIAL_QUALITY;
        let blob: Blob | null = null;

        while (quality > 0.1) {
          blob = await new Promise<Blob | null>((res) => {
            canvas.toBlob((b) => res(b), 'image/webp', quality);
          });

          if (!blob) {
            reject(new Error('Failed to compress image'));
            return;
          }

          if (blob.size <= MAX_FILE_SIZE) {
            break;
          }

          quality -= 0.1;
        }

        if (!blob) {
          reject(new Error('Failed to compress image'));
          return;
        }

        const compressedFile = new File([blob], file.name.replace(/\.[^.]+$/, '.webp'), {
          type: 'image/webp',
          lastModified: Date.now()
        });

        resolve({
          file: compressedFile,
          wasCompressed: true,
          originalSize,
          finalSize: compressedFile.size
        });
      } catch (error) {
        reject(error);
      }
    };

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    reader.readAsDataURL(file);
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif'];
  
  if (!validTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Noto\'g\'ri fayl turi. Iltimos, JPEG, PNG, GIF, WEBP yoki AVIF rasmini yuklang.'
    };
  }

  const hasNonEnglishChars = /[^\x00-\x7F]/.test(file.name);
  if (hasNonEnglishChars) {
    return {
      valid: false,
      error: 'Fayl nomi faqat ingliz harflari va raqamlardan iborat bo\'lishi kerak.'
    };
  }

  return { valid: true };
}
