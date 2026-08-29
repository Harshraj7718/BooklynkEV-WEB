import * as ImagePicker from "expo-image-picker";

/**
 * A document picked from the library or camera, held only in component
 * state for the current pick-preview-submit cycle — never written to
 * AsyncStorage, SecureStore, or copied into permanent app storage. The
 * `uri` points at Expo's own temporary cache; once the caller drops this
 * object (submit succeeds, or the user cancels), nothing here is
 * retained anywhere.
 */
export interface PickedDocument {
  uri: string;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number | null;
}

export const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export class DocumentPickerError extends Error {}

function toPickedDocument(asset: ImagePicker.ImagePickerAsset, fallbackName: string): PickedDocument {
  return {
    uri: asset.uri,
    fileName: asset.fileName ?? fallbackName,
    mimeType: asset.mimeType ?? "image/jpeg",
    fileSizeBytes: asset.fileSize ?? null,
  };
}

/** Returns null if the user cancelled — that's a normal outcome, not an error. */
export async function pickDocumentFromLibrary(): Promise<PickedDocument | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) {
    throw new DocumentPickerError("Photo library access is required to choose a document.");
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.8,
  });
  if (result.canceled || result.assets.length === 0) return null;
  return toPickedDocument(result.assets[0], "document.jpg");
}

export async function captureDocumentWithCamera(): Promise<PickedDocument | null> {
  const permission = await ImagePicker.requestCameraPermissionsAsync();
  if (!permission.granted) {
    throw new DocumentPickerError("Camera access is required to take a photo of your document.");
  }

  const result = await ImagePicker.launchCameraAsync({ quality: 0.8 });
  if (result.canceled || result.assets.length === 0) return null;
  return toPickedDocument(result.assets[0], "document.jpg");
}

/** Covers "invalid file" and "large file" — checked before the document ever reaches the preview/submit step. */
export function validatePickedDocument(doc: PickedDocument): string | null {
  if (doc.fileSizeBytes != null && doc.fileSizeBytes > MAX_FILE_SIZE_BYTES) {
    return "This file is too large. Choose an image under 10MB.";
  }
  if (!ALLOWED_MIME_TYPES.includes(doc.mimeType.toLowerCase())) {
    return "Unsupported file type. Choose a JPEG, PNG, or WEBP image.";
  }
  return null;
}
