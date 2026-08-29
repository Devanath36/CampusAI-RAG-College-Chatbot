export interface KnowledgeDomain {
  id: string;
  name: string;
  category: string;
  description: string;
  keyTopics: string[];
  iconName: string;
  accentColor: string;
  badge: string;
}

export interface SuggestedQuestion {
  id: string;
  domain: string;
  question: string;
  tag: string;
}

export interface PipelineStep {
  stepNumber: number;
  name: string;
  shortDesc: string;
  detail: string;
  iconName: string;
  badge: string;
}

export interface SourceDocumentPreview {
  questionTitle: string;
  aiAnswer: string;
  sourceDocName: string;
  documentCategory: string;
  pageNumber: string;
  regulationCode: string;
  relevantPassage: string;
  timestamp: string;
}

export interface TrustPrinciple {
  id: string;
  title: string;
  summary: string;
  verificationMethod: string;
  iconName: string;
  stateBadge: string;
}

export interface DiscoverTopic {
  id: string;
  name: string;
  iconName: string;
  sampleQuestions: string[];
  scopeNote: string;
}

export interface SourceReference {
  id: string;
  title: string;
  documentTitle?: string;
  sourceType?: 'attached_document' | 'knowledge_base';
  sourceTypeLabel?: string;
  page: string;
  pageNumber?: number | string;
  totalPages?: number;
  relevance: number;
  relevanceScore?: number;
  snippet: string;
  exactQuote?: string;
  highlightText?: string;
  category: string;
  documentCategory?: string;
  regulationCode?: string;
  issuingAuthority?: string;
  issuingBody?: string;
  lastVerified?: string;
}

export interface RagPipelineDetail {
  query: string;
  embeddingDimensions: number;
  totalChunksSearched: number;
  relevantChunksFound: number;
  topRelevanceScore: number;
  searchLatencyMs: number;
  partition: string;
  steps: {
    title: string;
    description: string;
    status: 'complete' | 'active' | 'pending';
  }[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
  attachedFileName?: string;
  isUnknownQuestion?: boolean;
  retrievalStatus?: 'embedding' | 'searching' | 'retrieved' | 'complete';
  ragDetails?: RagPipelineDetail;
  sources?: SourceReference[];
  isSaved?: boolean;
  feedback?: 'helpful' | 'unhelpful' | null;
  feedbackReason?: string;
  confidence?: number;
  ragStatus?: string;
  verificationStatus?: string;
  officialSummary?: string;
  proTips?: string[];
  warningBanner?: string;
}

export interface FeedbackRecord {
  id: string;
  messageId: string;
  threadId?: string;
  query?: string;
  answerSnippet?: string;
  type: 'helpful' | 'unhelpful';
  reason?: string;
  userId: string;
  userRole: string;
  timestamp: string;
}

export interface ConversationThread {
  id: string;
  title: string;
  category: string;
  lastQuestion: string;
  date: string;
  messageCount: number;
  messages: ChatMessage[];
}

export interface SavedAnswer {
  id: string;
  title: string;
  domain: string;
  answerSummary: string;
  sourceTitle: string;
  sourcePage: string;
  savedDate: string;
  messageId?: string;
  threadId: string;
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  department: string;
  year?: string;
  status: 'active' | 'disabled';
  createdAt?: string;
}

export interface CredentialDetail {
  role: 'student' | 'admin';
  roleLabel: string;
  email: string;
  password: string;
  description: string;
}

export interface DocumentChunkDetail {
  id: string;
  pageNumber: number;
  snippet: string;
  highlightText?: string;
  regulationCode?: string;
  issuingAuthority?: string;
}

export interface CampusDocument {
  id: string;
  title: string;
  originalName?: string;
  fileType?: string;
  fileSize: string;
  sizeBytes?: number;
  uploadDate?: string;
  lastUpdated: string;
  status: 'uploaded' | 'extracting' | 'chunking' | 'embedding' | 'indexing' | 'completed' | 'failed' | 'Indexed' | 'Ready' | string;
  statusMessage?: string;
  pages: number;
  pageCount?: number;
  chunksCount: number;
  chunkCount?: number;
  department?: string;
  category: string;
  issuingBody?: string;
  description?: string;
  chunks?: DocumentChunkDetail[];
}

export interface RagTestChunkResult {
  documentId: string;
  documentTitle: string;
  category: string;
  pageNumber: number;
  chunkId: string;
  snippet: string;
  regulationCode?: string;
  issuingAuthority?: string;
  similarity: number;
  score: number;
}

export interface RagTestResponse {
  success: boolean;
  query: string;
  totalVectorsInDb: number;
  totalMatches: number;
  results: RagTestChunkResult[];
  message?: string;
}

export interface DemoAccount {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  department: string;
  year?: string;
  password?: string;
  description: string;
}

export interface AuthCredentialsResponse {
  student: CredentialDetail;
  admin: CredentialDetail;
  demoStudents?: DemoAccount[];
  demoAdmins?: DemoAccount[];
}

export type ServiceHealthState = 'online' | 'processing' | 'degraded' | 'unavailable' | 'no_documents' | 'error';

export interface ServiceStatusMap {
  backend: 'online' | 'unavailable' | 'degraded';
  database: 'online' | 'unavailable' | 'degraded';
  authentication: 'online' | 'unavailable' | 'degraded';
  auth?: 'online' | 'unavailable' | 'degraded';
  documentProcessing: 'online' | 'processing' | 'unavailable';
  embeddings: 'online' | 'unavailable';
  embeddingService?: 'online' | 'unavailable';
  vectorDatabase: 'online' | 'unavailable';
  aiService: 'online' | 'unavailable' | 'degraded';
  rag: 'online' | 'processing' | 'no_documents' | 'unavailable' | 'error';
}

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
  categoryCounts?: Record<string, number>;
  categoryBreakdown?: CategoryStatItem[];
}

export interface RagStatusDetail {
  state: 'online' | 'processing' | 'no_documents' | 'unavailable' | 'error';
  label: string;
  badgeText: string;
  studentMessage: string;
  totalDocuments: number;
  readyDocuments?: number;
  processingDocuments?: number;
  failedDocuments?: number;
  totalChunks: number;
  totalVectors: number;
  hasSearchableDocs: boolean;
  activeProcessingCount: number;
  departmentCount?: number;
  indexingPercentage?: number;
}

export interface SystemHealthResponse {
  success: boolean;
  timestamp: string;
  environment: string;
  status: 'healthy' | 'degraded' | 'unhealthy';
  summary?: string;
  services: ServiceStatusMap;
  ragStatus: RagStatusDetail;
  statistics?: KnowledgeStatistics;
  metrics: {
    totalDocuments: number;
    readyDocuments?: number;
    processingDocuments?: number;
    failedDocuments?: number;
    totalChunks: number;
    departmentCount?: number;
    indexingPercentage?: number;
    totalVectors: number;
    totalUsers: number;
    uptimeSeconds: number;
    memoryUsageMb: number;
  };
}

