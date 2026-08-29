import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SystemHealthResponse, ServiceStatusMap, RagStatusDetail, KnowledgeStatistics } from '../types';

interface SystemStatusContextValue {
  systemHealth: SystemHealthResponse | null;
  statistics: KnowledgeStatistics;
  loading: boolean;
  error: string | null;
  refreshHealth: () => Promise<void>;
  isBackendOnline: boolean;
  isDatabaseOnline: boolean;
  isAuthOnline: boolean;
  isDocProcessing: boolean;
  isEmbeddingsOnline: boolean;
  isVectorDbOnline: boolean;
  isAiOnline: boolean;
  isRagOnline: boolean;
  ragEnabled: boolean;
  ragState: 'online' | 'processing' | 'no_documents' | 'unavailable' | 'error';
  badgeText: string;
  ragLabel: string;
  ragStatusLabel: string;
  databaseStatusLabel: string;
  vectorStatusLabel: string;
  aiStatusLabel: string;
  studentMessage: string;
  services: ServiceStatusMap;
  metrics: {
    totalDocuments: number;
    readyDocuments: number;
    processingDocuments: number;
    failedDocuments: number;
    totalChunks: number;
    departmentCount: number;
    indexingPercentage: number;
    totalVectors: number;
    totalUsers: number;
    uptimeSeconds: number;
  };
}

const fallbackServices: ServiceStatusMap = {
  backend: 'online',
  database: 'online',
  authentication: 'online',
  documentProcessing: 'online',
  embeddings: 'online',
  vectorDatabase: 'online',
  aiService: 'online',
  rag: 'no_documents',
};

const fallbackStatistics: KnowledgeStatistics = {
  totalDocuments: 0,
  readyDocuments: 0,
  processingDocuments: 0,
  failedDocuments: 0,
  totalChunks: 0,
  departmentCount: 0,
  departments: [],
  indexingPercentage: 0,
  totalVectors: 0,
};

const fallbackMetrics = {
  totalDocuments: 0,
  readyDocuments: 0,
  processingDocuments: 0,
  failedDocuments: 0,
  totalChunks: 0,
  departmentCount: 0,
  indexingPercentage: 0,
  totalVectors: 0,
  totalUsers: 0,
  uptimeSeconds: 0,
};

const SystemStatusContext = createContext<SystemStatusContextValue | undefined>(undefined);

export const SystemStatusProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [systemHealth, setSystemHealth] = useState<SystemHealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHealth = useCallback(async () => {
    try {
      const res = await fetch('/api/system/health');
      if (!res.ok) {
        throw new Error(`Server returned status ${res.status}`);
      }
      const data: SystemHealthResponse = await res.json();
      if (data.success) {
        setSystemHealth(data);
        setError(null);
      } else {
        throw new Error('Invalid system health response');
      }
    } catch (err: any) {
      console.warn('[SystemStatus] Health check query failed:', err.message || err);
      setError(err.message || 'Service unreachable');
      setSystemHealth({
        success: false,
        timestamp: new Date().toISOString(),
        environment: 'production',
        status: 'unhealthy',
        services: {
          backend: 'unavailable',
          database: 'unavailable',
          authentication: 'unavailable',
          documentProcessing: 'unavailable',
          embeddings: 'unavailable',
          vectorDatabase: 'unavailable',
          aiService: 'unavailable',
          rag: 'unavailable',
        },
        ragStatus: {
          state: 'unavailable',
          label: 'Service Unavailable',
          badgeText: 'Service Temporarily Unavailable',
          studentMessage: 'The CampusAI service is temporarily unavailable. Please try again in a few moments.',
          totalDocuments: 0,
          readyDocuments: 0,
          processingDocuments: 0,
          failedDocuments: 0,
          totalChunks: 0,
          totalVectors: 0,
          hasSearchableDocs: false,
          activeProcessingCount: 0,
          departmentCount: 0,
          indexingPercentage: 0,
        },
        statistics: fallbackStatistics,
        metrics: fallbackMetrics,
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHealth();
    // Periodic refresh every 15 seconds
    const interval = setInterval(fetchHealth, 15000);
    return () => clearInterval(interval);
  }, [fetchHealth]);

  const services = systemHealth?.services || fallbackServices;
  const isBackendOnline = services.backend === 'online';
  const isDatabaseOnline = services.database === 'online';
  const isAuthOnline = services.authentication === 'online';
  const isDocProcessing = services.documentProcessing === 'processing';
  const isEmbeddingsOnline = services.embeddings === 'online';
  const isVectorDbOnline = services.vectorDatabase === 'online';
  const isAiOnline = services.aiService === 'online';

  const ragState = systemHealth?.ragStatus?.state || (error ? 'unavailable' : 'no_documents');
  const isRagOnline = ragState === 'online';
  const ragEnabled = isRagOnline;

  const badgeText = systemHealth?.ragStatus?.badgeText || (
    ragState === 'online' ? 'Knowledge Base Online' :
    ragState === 'processing' ? 'Knowledge Base Processing' :
    ragState === 'no_documents' ? 'No Searchable Documents' :
    'Service Temporarily Unavailable'
  );
  const ragLabel = systemHealth?.ragStatus?.label || (
    ragState === 'online' ? `RAG Online | ${systemHealth?.metrics?.totalChunks || 0} Chunks` :
    ragState === 'processing' ? 'RAG Processing' :
    ragState === 'no_documents' ? 'No Documents Indexed' :
    'RAG Unavailable'
  );

  const ragStatusLabel = (
    ragState === 'online' ? 'RAG Enabled' :
    ragState === 'processing' ? 'RAG Ingestion Active' :
    ragState === 'no_documents' ? 'No Searchable Documents' :
    'RAG Disabled'
  );

  const databaseStatusLabel = (
    services.database === 'online' ? 'Database Online' :
    services.database === 'degraded' ? 'Database Degraded' :
    'Database Offline'
  );

  const vectorStatusLabel = (
    services.vectorDatabase === 'online' ? 'Vector Store Online' :
    'Vector Store Offline'
  );

  const aiStatusLabel = (
    services.aiService === 'online' ? 'AI Engine Online' :
    services.aiService === 'degraded' ? 'AI Engine Degraded' :
    'AI Engine Offline'
  );

  const studentMessage = systemHealth?.ragStatus?.studentMessage || (
    ragState === 'online' ? 'CampusAI Knowledge Base is online and ready for questions.' :
    ragState === 'processing' ? 'College documents are currently being processed. Please try again shortly.' :
    ragState === 'no_documents' ? 'No college documents are currently available for search.' :
    'The CampusAI service is temporarily unavailable. Please try again shortly.'
  );

  const rawMetrics = systemHealth?.metrics;
  const statistics: KnowledgeStatistics = systemHealth?.statistics || {
    totalDocuments: rawMetrics?.totalDocuments ?? 0,
    readyDocuments: rawMetrics?.readyDocuments ?? 0,
    processingDocuments: rawMetrics?.processingDocuments ?? 0,
    failedDocuments: rawMetrics?.failedDocuments ?? 0,
    totalChunks: rawMetrics?.totalChunks ?? 0,
    departmentCount: rawMetrics?.departmentCount ?? 0,
    departments: [],
    indexingPercentage: rawMetrics?.indexingPercentage ?? 0,
    totalVectors: rawMetrics?.totalVectors ?? 0,
  };

  const metrics = {
    totalDocuments: statistics.totalDocuments,
    readyDocuments: statistics.readyDocuments,
    processingDocuments: statistics.processingDocuments,
    failedDocuments: statistics.failedDocuments,
    totalChunks: statistics.totalChunks,
    departmentCount: statistics.departmentCount,
    indexingPercentage: statistics.indexingPercentage,
    totalVectors: statistics.totalVectors,
    totalUsers: rawMetrics?.totalUsers ?? 0,
    uptimeSeconds: rawMetrics?.uptimeSeconds ?? 0,
  };

  return (
    <SystemStatusContext.Provider
      value={{
        systemHealth,
        statistics,
        loading,
        error,
        refreshHealth: fetchHealth,
        isBackendOnline,
        isDatabaseOnline,
        isAuthOnline,
        isDocProcessing,
        isEmbeddingsOnline,
        isVectorDbOnline,
        isAiOnline,
        isRagOnline,
        ragEnabled,
        ragState,
        badgeText,
        ragLabel,
        ragStatusLabel,
        databaseStatusLabel,
        vectorStatusLabel,
        aiStatusLabel,
        studentMessage,
        services,
        metrics,
      }}
    >
      {children}
    </SystemStatusContext.Provider>
  );
};

export const useSystemStatus = (): SystemStatusContextValue => {
  const context = useContext(SystemStatusContext);
  if (!context) {
    throw new Error('useSystemStatus must be used within a SystemStatusProvider');
  }
  return context;
};
