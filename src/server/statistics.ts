import { StoredDocument } from "./types.js";
import { globalVectorStore } from "./vectorStore.js";
import { CAMPUS_CATEGORIES, normalizeCategory } from "./categories.js";

export interface CategoryStatItem {
  name: string;
  count: number;
  readyCount: number;
  chunks: number;
}

export interface KnowledgeStatistics {
  totalDocuments: number;
  readyDocuments: number;
  processingDocuments: number;
  failedDocuments: number;
  totalChunks: number;
  departmentCount: number;
  departments: string[];
  indexingPercentage: number;
  totalVectors: number;
  categoryCounts: Record<string, number>;
  categoryBreakdown: CategoryStatItem[];
}

/**
 * Compute real-time database-backed statistics for all active knowledge base documents.
 * 
 * Rules:
 * 1. totalDocuments: Actual active Knowledge Base documents in the database.
 * 2. readyDocuments: Only documents where upload, extraction, chunking, embeddings, and vector storage succeeded (status === 'completed' && chunkCount > 0).
 * 3. processingDocuments: Documents actively in the ingestion pipeline (uploaded, extracting, chunking, embedding, indexing).
 * 4. failedDocuments: Documents where processing failed (status === 'failed').
 * 5. totalChunks: Sum of chunks from actual successfully processed (ready) documents.
 * 6. departmentCount: Count of unique real departments assigned to actual Knowledge Base documents (safely trimmed and normalized).
 * 7. indexingPercentage: (readyDocuments / totalDocuments) * 100. If 0 total documents, returns 0.
 * 8. totalVectors: Total active vectors in vector store.
 * 9. categoryCounts & breakdown: Real distribution of documents across the 8 standard categories.
 */
export function computeKnowledgeStatistics(docs: StoredDocument[]): KnowledgeStatistics {
  const totalDocuments = Array.isArray(docs) ? docs.length : 0;

  // Initialize all standard categories with 0 counts
  const categoryCounts: Record<string, number> = {};
  const categoryBreakdownMap = new Map<string, { count: number; readyCount: number; chunks: number }>();

  for (const cat of CAMPUS_CATEGORIES) {
    categoryCounts[cat] = 0;
    categoryBreakdownMap.set(cat, { count: 0, readyCount: 0, chunks: 0 });
  }

  if (totalDocuments === 0) {
    return {
      totalDocuments: 0,
      readyDocuments: 0,
      processingDocuments: 0,
      failedDocuments: 0,
      totalChunks: 0,
      departmentCount: 0,
      departments: [],
      indexingPercentage: 0,
      totalVectors: globalVectorStore.size(),
      categoryCounts,
      categoryBreakdown: CAMPUS_CATEGORIES.map((cat) => ({
        name: cat,
        count: 0,
        readyCount: 0,
        chunks: 0,
      })),
    };
  }

  // 1. Ready Documents (status === 'completed' with chunks)
  const readyDocs = docs.filter(
    (d) => d.status === "completed" && (d.chunkCount > 0 || (d.chunks && d.chunks.length > 0))
  );
  const readyDocuments = readyDocs.length;

  // 2. Processing Documents
  const processingStatuses = new Set(["uploaded", "extracting", "chunking", "embedding", "indexing"]);
  const processingDocs = docs.filter((d) => processingStatuses.has(d.status));
  const processingDocuments = processingDocs.length;

  // 3. Failed Documents
  const failedDocs = docs.filter((d) => d.status === "failed");
  const failedDocuments = failedDocs.length;

  // 4. Total Chunks from actual successfully processed documents
  const totalChunks = readyDocs.reduce(
    (sum, d) => sum + (d.chunkCount || (d.chunks ? d.chunks.length : 0)),
    0
  );

  // 5. Unique Normalized Departments
  const uniqueDeptsMap = new Map<string, string>();
  for (const doc of docs) {
    if (doc.department && typeof doc.department === "string") {
      const cleanDept = doc.department.trim();
      if (cleanDept.length > 0) {
        const normalizedKey = cleanDept.toLowerCase().replace(/\s+/g, " ");
        if (!uniqueDeptsMap.has(normalizedKey)) {
          uniqueDeptsMap.set(normalizedKey, cleanDept);
        }
      }
    }

    // Category aggregation
    const canonicalCat = normalizeCategory(doc.category);
    categoryCounts[canonicalCat] = (categoryCounts[canonicalCat] || 0) + 1;

    const existingBreakdown = categoryBreakdownMap.get(canonicalCat) || { count: 0, readyCount: 0, chunks: 0 };
    existingBreakdown.count += 1;
    if (doc.status === "completed") {
      existingBreakdown.readyCount += 1;
      existingBreakdown.chunks += (doc.chunkCount || (doc.chunks ? doc.chunks.length : 0));
    }
    categoryBreakdownMap.set(canonicalCat, existingBreakdown);
  }
  const uniqueDepartments = Array.from(uniqueDeptsMap.values());
  const departmentCount = uniqueDepartments.length;

  // 6. Indexing Percentage: (Ready Documents / Total Active Documents) * 100
  const rawPercentage = (readyDocuments / totalDocuments) * 100;
  const indexingPercentage = Math.round(rawPercentage * 10) / 10;

  const categoryBreakdown: CategoryStatItem[] = CAMPUS_CATEGORIES.map((cat) => {
    const stats = categoryBreakdownMap.get(cat) || { count: 0, readyCount: 0, chunks: 0 };
    return {
      name: cat,
      count: stats.count,
      readyCount: stats.readyCount,
      chunks: stats.chunks,
    };
  });

  return {
    totalDocuments,
    readyDocuments,
    processingDocuments,
    failedDocuments,
    totalChunks,
    departmentCount,
    departments: uniqueDepartments,
    indexingPercentage,
    totalVectors: globalVectorStore.size(),
    categoryCounts,
    categoryBreakdown,
  };
}
