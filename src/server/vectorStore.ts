import { VectorRecord, SearchResult } from "./types.js";

/**
 * Qdrant-compatible In-Memory Vector Store for CampusAI RAG.
 * Stores vector embeddings and chunk payloads, supporting cosine similarity search,
 * score threshold filtering, and document-level atomic purges.
 */
export class VectorStore {
  private records: Map<string, VectorRecord> = new Map();

  /**
   * Insert a single vector record
   */
  public insertRecord(record: VectorRecord): void {
    this.records.set(record.id, record);
  }

  /**
   * Insert a batch of vector records
   */
  public insertBatch(records: VectorRecord[]): void {
    for (const record of records) {
      this.records.set(record.id, record);
    }
  }

  /**
   * Update payload metadata for all vector records belonging to a document ID
   */
  public updatePayloadByDocumentId(
    documentId: string,
    updates: Partial<{
      documentName: string;
      department: string;
      category: string;
      issuingAuthority: string;
    }>
  ): number {
    let updatedCount = 0;
    for (const record of this.records.values()) {
      if (record.payload.documentId === documentId) {
        if (updates.documentName !== undefined) record.payload.documentName = updates.documentName;
        if (updates.department !== undefined) record.payload.department = updates.department;
        if (updates.category !== undefined) record.payload.category = updates.category;
        if (updates.issuingAuthority !== undefined) record.payload.issuingAuthority = updates.issuingAuthority;
        updatedCount++;
      }
    }
    return updatedCount;
  }

  /**
   * Delete all vector records associated with a specific document ID
   */
  public deleteByDocumentId(documentId: string): number {
    let deletedCount = 0;
    for (const [id, record] of this.records.entries()) {
      if (record.payload.documentId === documentId) {
        this.records.delete(id);
        deletedCount++;
      }
    }
    return deletedCount;
  }

  /**
   * Cosine similarity calculation between two vectors
   */
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length || vecA.length === 0) {
      return 0;
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    if (normA === 0 || normB === 0) {
      return 0;
    }

    const similarity = dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
    return Math.max(0, Math.min(1, similarity));
  }

  /**
   * Search for top K most relevant chunks given a query embedding vector,
   * with optional category prioritization.
   */
  public search(
    queryVector: number[],
    topK: number = 4,
    minScoreThreshold: number = 0.35,
    targetCategory?: string | null
  ): SearchResult[] {
    const results: SearchResult[] = [];

    for (const record of this.records.values()) {
      let similarity = this.cosineSimilarity(queryVector, record.vector);

      // Category Priority Boost: if record category matches targetCategory, apply a slight relevance boost
      const recordCategory = (record.payload.category || "").toLowerCase();
      const isCategoryMatch = targetCategory && targetCategory !== "All" && (
        recordCategory.includes(targetCategory.toLowerCase()) ||
        targetCategory.toLowerCase().includes(recordCategory)
      );

      // Boost matching category chunks to prioritize them without excluding other high-quality matches
      const effectiveSimilarity = isCategoryMatch ? Math.min(1.0, similarity * 1.15 + 0.05) : similarity;
      const score = Math.round(effectiveSimilarity * 100);

      if (effectiveSimilarity >= minScoreThreshold || similarity >= minScoreThreshold) {
        results.push({
          similarity: effectiveSimilarity,
          score,
          chunk: {
            id: record.payload.chunkId,
            documentId: record.payload.documentId,
            documentTitle: record.payload.documentName,
            category: record.payload.category,
            department: record.payload.department,
            pageNumber: record.payload.pageNumber,
            snippet: record.payload.text,
            highlightText: record.payload.text.slice(0, 80) + "...",
            regulationCode: record.payload.regulationCode || "REG-CAMPUS",
            issuingAuthority: record.payload.issuingAuthority || "College Administration",
          },
        });
      }
    }

    // Sort descending by similarity score
    results.sort((a, b) => b.similarity - a.similarity);

    return results.slice(0, topK);
  }

  /**
   * Get total vector records count
   */
  public size(): number {
    return this.records.size;
  }

  /**
   * Get all vector records for debugging
   */
  public getAllRecords(): VectorRecord[] {
    return Array.from(this.records.values());
  }

  /**
   * Clear all records
   */
  public clear(): void {
    this.records.clear();
  }
}

export const globalVectorStore = new VectorStore();
