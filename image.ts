/**
 * Validate and process base64 images
 */

export interface ImageValidationResult {
  isValid: boolean;
  error?: string;
  base64?: string;
  mimeType?: string;
}

/**
 * Check if a string is valid base64
 */
export function isValidBase64(str: string): boolean {
  try {
    return btoa(atob(str)) === str;
  } catch (e) {
    return false;
  }
}

/**
 * Extract MIME type from base64 data URI
 */
export function extractMimeType(dataUri: string): string {
  const match = dataUri.match(/^data:([^;]+);base64,/);
  return match ? match[1] : 'image/jpeg';
}

/**
 * Validate and extract base64 image
 */
export function validateBase64Image(
  input: string
): ImageValidationResult {
  // Check if it's a data URI
  if (input.startsWith('data:')) {
    const parts = input.split(',');
    if (parts.length !== 2) {
      return {
        isValid: false,
        error: 'Invalid base64 data URI format',
      };
    }

    const header = parts[0];
    const base64Data = parts[1];

    // Extract MIME type
    const mimeMatch = header.match(/^data:([^;]+)/);
    const mimeType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

    // Validate MIME type
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp'].includes(mimeType)) {
      return {
        isValid: false,
        error: 'Unsupported image format. Use JPEG, PNG, GIF, or WebP',
      };
    }

    // Validate base64
    try {
      Buffer.from(base64Data, 'base64');
      return {
        isValid: true,
        base64: base64Data,
        mimeType,
      };
    } catch (e) {
      return {
        isValid: false,
        error: 'Invalid base64 encoding',
      };
    }
  }

  // If not a data URI, assume it's raw base64
  try {
    Buffer.from(input, 'base64');
    return {
      isValid: true,
      base64: input,
      mimeType: 'image/jpeg',
    };
  } catch (e) {
    return {
      isValid: false,
      error: 'Invalid base64 encoding',
    };
  }
}
