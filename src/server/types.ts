export interface VectorRecord {
  id: string;
  vector: number[];
  payload: {
    documentId: string;
    documentName: string;
    chunkId: string;
    text: string;
    pageNumber: number;
    department?: string;
    category: string;
    regulationCode?: string;
    issuingAuthority?: string;
  };
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  documentTitle: string;
  category: string;
  department?: string;
  pageNumber: number;
  snippet: string;
  highlightText: string;
  regulationCode: string;
  issuingAuthority: string;
}

export type ProcessingStatus = 
  | "uploaded"
  | "extracting"
  | "chunking"
  | "embedding"
  | "indexing"
  | "completed"
  | "failed";

export interface StoredDocument {
  id: string;
  originalName: string;
  title: string;
  storedName: string;
  mimeType: string;
  fileType: string;
  fileSize: string;
  sizeBytes: number;
  uploadedBy: string;
  department: string;
  category: string;
  issuingBody: string;
  description: string;
  status: ProcessingStatus;
  statusMessage?: string;
  pageCount: number;
  chunkCount: number;
  fileHash?: string;
  createdAt: string;
  updatedAt: string;
  lastUpdated: string;
  rawContent: string;
  extractedPages?: Array<{ pageNumber: number; text: string }>;
  chunks: DocumentChunk[];
}

export interface SearchResult {
  chunk: DocumentChunk;
  score: number; // 0 to 100 percentage
  similarity: number; // 0.0 to 1.0 cosine similarity
}
