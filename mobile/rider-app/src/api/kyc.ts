import type { AxiosProgressEvent } from "axios";
import { apiClient } from "./client";
import type { KycDocument, KycDocumentCreate } from "@/types/kyc";
import type { Page } from "@/types/pagination";

/**
 * `onUploadProgress` reflects axios's real progress event for this actual
 * request — it is not simulated. The request body is small (a document
 * type + a reference string, no file bytes; see KycDocumentCreate) since
 * the backend has no real file-upload endpoint, so this will usually
 * complete in a single tick rather than showing a gradual climb — that's
 * an honest reflection of what's actually being sent, not a bug.
 */
export async function submitKycDocument(
  payload: KycDocumentCreate,
  onUploadProgress?: (percent: number) => void,
): Promise<KycDocument> {
  const response = await apiClient.post<KycDocument>("/api/rider/kyc/documents", payload, {
    onUploadProgress: (event: AxiosProgressEvent) => {
      if (!onUploadProgress || !event.total) return;
      onUploadProgress(Math.round((event.loaded / event.total) * 100));
    },
  });
  return response.data;
}

export async function listKycDocuments(page = 1, pageSize = 50): Promise<Page<KycDocument>> {
  const response = await apiClient.get<Page<KycDocument>>("/api/rider/kyc/documents", {
    params: { page, page_size: pageSize },
  });
  return response.data;
}
