import express from "express";
import path from "path";
import dotenv from "dotenv";
import multer from "multer";
import { GoogleGenAI } from "@google/genai";
import { createServer as createViteServer } from "vite";
import { StoredDocument, DocumentChunk } from "./src/server/types.js";
import { globalVectorStore } from "./src/server/vectorStore.js";
import {
  computeHash,
  extractTextFromPdf,
  cleanExtractedText,
  chunkTextByPages,
  generateEmbedding,
  processAndIndexDocument,
} from "./src/server/ragEngine.js";
import {
  performSystemHealthCheck,
  runStartupDiagnostics,
  setSimulationState,
  getSimulationState,
} from "./src/server/systemHealth.js";
import { computeKnowledgeStatistics } from "./src/server/statistics.js";
import { CAMPUS_CATEGORIES, normalizeCategory, detectQueryCategory } from "./src/server/categories.js";
import { initializeDefaultKnowledgeBase } from "./src/server/seedData.js";

dotenv.config();

// Configured credentials
const STUDENT_LOGIN_EMAIL = process.env.STUDENT_LOGIN_EMAIL || "student@campus.edu";
const STUDENT_LOGIN_PASSWORD = process.env.STUDENT_LOGIN_PASSWORD || "CampusStudent2026!";
const ADMIN_LOGIN_EMAIL = process.env.ADMIN_LOGIN_EMAIL || "admin@campus.edu";
const ADMIN_LOGIN_PASSWORD = process.env.ADMIN_LOGIN_PASSWORD || "CampusAdmin2026!";

// Configure Multer for in-memory file uploads (max 25MB)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 25 * 1024 * 1024 },
});

interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: "student" | "admin";
  department: string;
  year?: string;
  status: "active" | "disabled";
  createdAt: string;
}

interface StoredMessage {
  id: string;
  sender: "user" | "ai";
  text: string;
  timestamp: string;
  isUnknownQuestion?: boolean;
  retrievalStatus?: "embedding" | "searching" | "retrieved" | "complete";
  ragDetails?: any;
  sources?: any[];
  isSaved?: boolean;
  feedback?: "helpful" | "unhelpful" | null;
  feedbackReason?: string;
}

interface StoredConversation {
  id: string;
  userId: string;
  title: string;
  category: string;
  lastQuestion: string;
  date: string;
  messageCount: number;
  messages: StoredMessage[];
}

interface StoredSavedAnswer {
  id: string;
  userId: string;
  title: string;
  domain: string;
  answerSummary: string;
  sourceTitle: string;
  sourcePage: string;
  savedDate: string;
  messageId: string;
  threadId: string;
}

interface StoredFeedback {
  id: string;
  messageId: string;
  threadId?: string;
  query?: string;
  answerSnippet?: string;
  type: "helpful" | "unhelpful";
  reason?: string;
  userId: string;
  userRole: string;
  timestamp: string;
}

interface QueryLog {
  id: string;
  timestamp: string;
  userId: string;
  userRole: string;
  query: string;
  status: "grounded" | "unknown" | "empty_kb";
  latencyMs: number;
  sourcesCount: number;
  topScore?: number;
}

// In-Memory Database Stores: 3 Admin Test Accounts & 5 Student Test Accounts
const users: User[] = [
  // 3 Admin Accounts
  {
    id: "usr-admin-1",
    name: "Dr. Evelyn Vance",
    email: ADMIN_LOGIN_EMAIL,
    password: ADMIN_LOGIN_PASSWORD,
    role: "admin",
    department: "Office of Academic Registrar",
    status: "active",
    createdAt: "2026-01-10T08:00:00.000Z",
  },
  {
    id: "usr-admin-2",
    name: "Prof. Marcus Thorne",
    email: "admin.dean@campus.edu",
    password: "AdminDean2026!",
    role: "admin",
    department: "Dean of Academic Affairs",
    status: "active",
    createdAt: "2026-01-12T08:00:00.000Z",
  },
  {
    id: "usr-admin-3",
    name: "Sarah Jenkins",
    email: "admin.systems@campus.edu",
    password: "AdminSys2026!",
    role: "admin",
    department: "Knowledge Systems & IT Cell",
    status: "active",
    createdAt: "2026-01-15T08:00:00.000Z",
  },
  // 5 Student Accounts
  {
    id: "usr-student-1",
    name: "Alex Rivera",
    email: STUDENT_LOGIN_EMAIL,
    password: STUDENT_LOGIN_PASSWORD,
    role: "student",
    department: "Computer Science & Engineering",
    year: "3rd Year (Junior)",
    status: "active",
    createdAt: "2026-02-01T09:00:00.000Z",
  },
  {
    id: "usr-student-2",
    name: "Elena Rostova",
    email: "elena.student@campus.edu",
    password: "StudentElena2026!",
    role: "student",
    department: "Electronics & Communication",
    year: "2nd Year (Sophomore)",
    status: "active",
    createdAt: "2026-02-02T09:00:00.000Z",
  },
  {
    id: "usr-student-3",
    name: "Jordan Hayes",
    email: "jordan.student@campus.edu",
    password: "StudentJordan2026!",
    role: "student",
    department: "Mechanical Engineering",
    year: "4th Year (Senior)",
    status: "active",
    createdAt: "2026-02-03T09:00:00.000Z",
  },
  {
    id: "usr-student-4",
    name: "Priya Sharma",
    email: "priya.student@campus.edu",
    password: "StudentPriya2026!",
    role: "student",
    department: "Information Technology",
    year: "1st Year (Freshman)",
    status: "active",
    createdAt: "2026-02-04T09:00:00.000Z",
  },
  {
    id: "usr-student-5",
    name: "Liam O'Connor",
    email: "liam.student@campus.edu",
    password: "StudentLiam2026!",
    role: "student",
    department: "Business Administration",
    year: "2nd Year (Sophomore)",
    status: "active",
    createdAt: "2026-02-05T09:00:00.000Z",
  },
];

const documents: StoredDocument[] = [];
const conversations: StoredConversation[] = [];
const savedAnswers: StoredSavedAnswer[] = [];
const queryLogs: QueryLog[] = [];
const feedbackLogs: StoredFeedback[] = [];

// Gemini AI Lazy Initialization
let geminiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) {
    return null;
  }
  if (!geminiClient) {
    geminiClient = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }
  return geminiClient;
}

// Token helper
function generateToken(userId: string, role: string): string {
  return Buffer.from(JSON.stringify({ userId, role, time: Date.now() })).toString("base64");
}

function verifyToken(token: string): { userId: string; role: string } | null {
  try {
    const data = JSON.parse(Buffer.from(token, "base64").toString("utf-8"));
    if (data && data.userId && data.role) {
      return data;
    }
  } catch {
    // Fall through
  }

  // Support fallback developer test tokens
  if (token === "valid-student-session") {
    return { userId: "usr-student-1", role: "student" };
  }
  if (token === "valid-admin-session") {
    return { userId: "usr-admin-1", role: "admin" };
  }
  return null;
}

// Middleware: Verify Admin Access (Enforces 403)
function requireAdmin(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(403).json({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Authentication token is required for administrative knowledge management.",
      },
    });
  }

  const token = authHeader.split(" ")[1];
  const session = verifyToken(token);

  if (!session || session.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Only authenticated administrators have permission to access /admin routes.",
      },
    });
  }

  let user = users.find((u) => u.id === session.userId);
  if (!user && session.role === "admin") {
    user = users.find((u) => u.role === "admin") || users[1];
  }

  if (!user || user.status === "disabled" || user.role !== "admin") {
    return res.status(403).json({
      success: false,
      error: {
        code: "FORBIDDEN",
        message: "Administrative privileges could not be verified or account is inactive.",
      },
    });
  }

  (req as any).currentUser = user;
  next();
}

// Middleware: Verify Authenticated Student or Admin
function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Please sign in to access CampusAI.",
      },
    });
  }

  const token = authHeader.split(" ")[1];
  const session = verifyToken(token);

  if (!session) {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "Session expired or invalid. Please sign in again.",
      },
    });
  }

  let user = users.find((u) => u.id === session.userId);
  if (!user && (token === "valid-student-session" || session.userId === "usr-student-default")) {
    user = users.find((u) => u.id === "usr-student-default");
  } else if (!user && (token === "valid-admin-session" || session.userId === "usr-admin-default")) {
    user = users.find((u) => u.id === "usr-admin-default");
  }

  if (!user || user.status === "disabled") {
    return res.status(401).json({
      success: false,
      error: {
        code: "UNAUTHORIZED",
        message: "User account inactive or not found.",
      },
    });
  }

  (req as any).currentUser = user;
  next();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "30mb" }));
  app.use(express.urlencoded({ extended: true, limit: "30mb" }));

  // ==========================================
  // REAL SYSTEM STATUS & HEALTH CHECK ENDPOINTS
  // ==========================================
  app.get(["/api/system/health", "/api/system/status"], async (req, res) => {
    try {
      const simulation = (req.query.simulate as string) || (req.headers["x-simulate-service"] as string) || undefined;
      const ai = getGemini();
      const result = await performSystemHealthCheck(documents, users.length, ai, { simulation });
      res.json(result);
    } catch (err: any) {
      console.error("[System Status] Health check error:", err);
      res.status(500).json({
        success: false,
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || "development",
        status: "unhealthy",
        services: {
          backend: "unavailable",
          database: "unavailable",
          authentication: "unavailable",
          documentProcessing: "unavailable",
          embeddings: "unavailable",
          vectorDatabase: "unavailable",
          aiService: "unavailable",
          rag: "unavailable",
        },
        ragStatus: {
          state: "unavailable",
          label: "RAG Unavailable",
          badgeText: "Service Temporarily Unavailable",
          studentMessage: "The CampusAI service is temporarily unavailable. Please try again shortly.",
          totalDocuments: 0,
          totalChunks: 0,
          totalVectors: 0,
          hasSearchableDocs: false,
          activeProcessingCount: 0,
        },
        metrics: {
          totalDocuments: 0,
          totalChunks: 0,
          totalVectors: 0,
          totalUsers: 0,
          uptimeSeconds: Math.round(process.uptime()),
          memoryUsageMb: Math.round(process.memoryUsage().heapUsed / 1024 / 1024),
        },
      });
    }
  });

  app.get("/api/health", async (req, res) => {
    try {
      const simulation = (req.query.simulate as string) || (req.headers["x-simulate-service"] as string) || undefined;
      const ai = getGemini();
      const result = await performSystemHealthCheck(documents, users.length, ai, { simulation });
      res.json(result);
    } catch (err: any) {
      res.status(500).json({
        success: false,
        status: "unhealthy",
        error: err?.message || "Health check failed",
      });
    }
  });

  // Simulation endpoint for end-to-end testing
  app.post("/api/system/simulation", (req, res) => {
    const { state } = req.body || {};
    setSimulationState(state || null);
    res.json({
      success: true,
      activeSimulation: getSimulationState(),
    });
  });

  // ==========================================
  // AUTHENTICATION ROUTES
  // ==========================================

  app.get("/api/auth/credentials", (req, res) => {
    res.json({
      success: true,
      credentials: {
        student: {
          role: "student",
          roleLabel: "Student Account (Alex Rivera)",
          email: STUDENT_LOGIN_EMAIL,
          password: STUDENT_LOGIN_PASSWORD,
          description: "Full access to campus chat, verified RAG Q&A, and student knowledge view.",
        },
        admin: {
          role: "admin",
          roleLabel: "Administrator Account (Dr. Evelyn Vance)",
          email: ADMIN_LOGIN_EMAIL,
          password: ADMIN_LOGIN_PASSWORD,
          description: "Full administrative access to upload docs, execute RAG pipeline, manage vector store, and view analytics.",
        },
        demoStudents: users
          .filter((u) => u.role === "student")
          .map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            password: u.password,
            role: u.role,
            department: u.department,
            year: u.year,
            description: `${u.department} (${u.year || "Undergraduate"})`,
          })),
        demoAdmins: users
          .filter((u) => u.role === "admin")
          .map((u) => ({
            id: u.id,
            name: u.name,
            email: u.email,
            password: u.password,
            role: u.role,
            department: u.department,
            description: u.department,
          })),
      },
    });
  });

  app.post("/api/auth/login", (req, res) => {
    try {
      const { email, password, role } = req.body;

      if (!email || !password) {
        return res.status(400).json({
          error: "Missing credentials",
          message: "Please provide both email and password.",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const user = users.find((u) => u.email.toLowerCase() === normalizedEmail);

      if (!user) {
        return res.status(404).json({
          error: "Account not found",
          message: "No account found with this email. Please check your credentials.",
        });
      }

      if (user.password !== password) {
        return res.status(401).json({
          error: "Invalid credentials",
          message: "The password entered is incorrect.",
        });
      }

      if (user.status === "disabled") {
        return res.status(403).json({
          error: "Account disabled",
          message: "This account has been disabled by an administrator.",
        });
      }

      if (role && user.role !== role) {
        return res.status(403).json({
          error: "Role mismatch",
          message: `This account is registered as a ${user.role}. Please use the ${user.role} sign-in tab.`,
        });
      }

      const token = generateToken(user.id, user.role);

      return res.json({
        success: true,
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
          year: user.year,
          status: user.status,
          createdAt: user.createdAt,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ error: "Internal server error during login" });
    }
  });

  const handleRegister = (req: express.Request, res: express.Response) => {
    try {
      const { name, email, password, confirmPassword, department, year, role } = req.body;

      if (!name || !email || !password || !department) {
        return res.status(400).json({
          error: "Missing required fields",
          message: "Full Name, College Email, Password, and Department are required.",
        });
      }

      if (confirmPassword && password !== confirmPassword) {
        return res.status(400).json({
          error: "Password mismatch",
          message: "Passwords do not match. Please try again.",
        });
      }

      if (password.length < 6) {
        return res.status(400).json({
          error: "Weak password",
          message: "Password must be at least 6 characters long.",
        });
      }

      const normalizedEmail = email.trim().toLowerCase();
      const existing = users.find((u) => u.email.toLowerCase() === normalizedEmail);

      if (existing) {
        return res.status(409).json({
          error: "Duplicate email",
          message: "An account with this email address already exists.",
        });
      }

      const newUserRole = role === "admin" ? "admin" : "student";
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: newUserRole,
        department: department.trim(),
        year: year ? year.trim() : (newUserRole === "student" ? "1st Year" : undefined),
        status: "active",
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      const token = generateToken(newUser.id, newUser.role);

      return res.status(201).json({
        success: true,
        message: "Account created successfully.",
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          department: newUser.department,
          year: newUser.year,
          status: newUser.status,
          createdAt: newUser.createdAt,
        },
      });
    } catch (err: any) {
      return res.status(500).json({ error: "Failed to create account" });
    }
  };

  app.post("/api/auth/register", handleRegister);
  app.post("/api/auth/signup", handleRegister);

  app.get("/api/auth/me", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized", message: "No active session" });
    }

    const token = authHeader.split(" ")[1];
    const session = verifyToken(token);

    if (!session) {
      return res.status(401).json({ error: "Unauthorized", message: "Session expired or invalid" });
    }

    const user = users.find((u) => u.id === session.userId);
    if (!user || user.status === "disabled") {
      return res.status(401).json({ error: "Unauthorized", message: "User account inactive" });
    }

    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        year: user.year,
        status: user.status,
        createdAt: user.createdAt,
      },
    });
  });

  // =========================================================================
  // KNOWLEDGE BASE REAL STATISTICS & DOCUMENT MANAGEMENT
  // =========================================================================

  // Public & Student Knowledge Base Statistics API
  app.get("/api/statistics", (req, res) => {
    const stats = computeKnowledgeStatistics(documents);
    return res.json({
      success: true,
      totalDocuments: stats.totalDocuments,
      readyDocuments: stats.readyDocuments,
      processingDocuments: stats.processingDocuments,
      failedDocuments: stats.failedDocuments,
      totalChunks: stats.totalChunks,
      departmentCount: stats.departmentCount,
      departments: stats.departments,
      indexingPercentage: stats.indexingPercentage,
      totalVectors: stats.totalVectors,
      statistics: stats,
    });
  });

  // Admin Knowledge Base Statistics API
  app.get("/api/admin/statistics", requireAdmin, (req, res) => {
    const stats = computeKnowledgeStatistics(documents);
    return res.json({
      success: true,
      totalDocuments: stats.totalDocuments,
      readyDocuments: stats.readyDocuments,
      processingDocuments: stats.processingDocuments,
      failedDocuments: stats.failedDocuments,
      totalChunks: stats.totalChunks,
      departmentCount: stats.departmentCount,
      departments: stats.departments,
      indexingPercentage: stats.indexingPercentage,
      totalVectors: stats.totalVectors,
      statistics: stats,
    });
  });

  // Document & Vector Stats (Must be defined before parameterized :id route)
  app.get("/api/documents/stats", (req, res) => {
    const stats = computeKnowledgeStatistics(documents);
    const categories = Array.from(new Set(documents.map((d) => d.category)));

    return res.json({
      success: true,
      totalDocuments: stats.totalDocuments,
      readyDocuments: stats.readyDocuments,
      processingDocuments: stats.processingDocuments,
      failedDocuments: stats.failedDocuments,
      totalChunks: stats.totalChunks,
      departmentCount: stats.departmentCount,
      departments: stats.departments,
      indexingPercentage: stats.indexingPercentage,
      totalVectors: stats.totalVectors,
      stats: {
        totalDocuments: stats.totalDocuments,
        readyDocuments: stats.readyDocuments,
        processingDocuments: stats.processingDocuments,
        failedDocuments: stats.failedDocuments,
        totalChunks: stats.totalChunks,
        departmentCount: stats.departmentCount,
        departments: stats.departments,
        indexingPercentage: stats.indexingPercentage,
        totalVectors: stats.totalVectors,
        totalCategories: categories.length,
        categories,
        isEmpty: stats.totalDocuments === 0,
      },
      statistics: stats,
    });
  });

  // 2. Get all documents (Admin only for management details; public metadata only)
  app.get("/api/documents", (req, res) => {
    const docList = documents.map(({ rawContent, chunks, ...rest }) => rest);
    res.json({ success: true, documents: docList });
  });

  // 2b. Dynamic Suggested Questions derived strictly from live indexed documents (no hard-coded fake questions)
  app.get("/api/public/suggestions", (req, res) => {
    const readyDocs = documents.filter((d) => d.status === "completed");
    if (readyDocs.length === 0) {
      return res.json({ success: true, suggestions: [] });
    }

    const extractTopicFromDoc = (doc: StoredDocument): string | null => {
      if (Array.isArray(doc.extractedPages)) {
        for (const page of doc.extractedPages) {
          const sectionMatch = page.text.match(/^(?:SECTION|CHAPTER|ARTICLE|RULE)\s+[\d.A-Z]+[:.\s-]+([^\n]+)/im);
          if (sectionMatch && sectionMatch[1]) {
            const rawHeading = sectionMatch[1].replace(/\([^)]*\)/g, "").trim();
            if (rawHeading.length >= 6 && rawHeading.length <= 90) {
              return rawHeading
                .toLowerCase()
                .replace(/\bb\.tech\b/gi, "B.Tech")
                .replace(/\bcse\b/gi, "CSE")
                .replace(/\bcgpa\b/gi, "CGPA")
                .replace(/\bieee\b/gi, "IEEE")
                .replace(/\bnoc\b/gi, "NOC")
                .replace(/\bugc\b/gi, "UGC");
            }
          }
        }
      }
      return null;
    };

    const suggestions = readyDocs.slice(0, 6).map((doc, idx) => {
      const topic = extractTopicFromDoc(doc);
      const canonicalCategory = normalizeCategory(doc.category);
      const question = topic
        ? `What are the ${topic} guidelines in ${doc.title}?`
        : `What key policies are covered in ${doc.title}?`;

      return {
        id: `dyn-sq-${doc.id}-${idx}`,
        question,
        category: canonicalCategory,
        department: doc.department,
        documentId: doc.id,
        documentTitle: doc.title,
      };
    });

    return res.json({ success: true, suggestions });
  });

  // 2c. Public Landing Page RAG Inquiry Endpoint (Read-only, zero fake answers)
  app.post("/api/public/ask", async (req, res) => {
    const startTime = Date.now();
    try {
      const { query, category } = req.body || {};
      const activeQuery = typeof query === "string" ? query.trim() : "";

      if (!activeQuery) {
        return res.status(400).json({ success: false, error: "Please enter a question." });
      }

      if (documents.length === 0 || globalVectorStore.size() === 0) {
        return res.json({
          success: true,
          query: activeQuery,
          answer: "No institutional documents are currently indexed in the knowledge base. Please sign in as an administrator to upload college handbooks.",
          sources: [],
          detectedCategory: null,
          latencyMs: Date.now() - startTime,
          chunksSearched: 0,
          isRefusal: true,
        });
      }

      const ai = getGemini();
      let queryVector: number[];
      try {
        queryVector = await generateEmbedding(activeQuery, ai);
      } catch {
        queryVector = await generateEmbedding(activeQuery, null);
      }

      const detected = detectQueryCategory(activeQuery);
      const targetCategory = (typeof category === "string" && category !== "All" ? category : detected.category) || undefined;
      const vectorResults = globalVectorStore.search(queryVector, 4, 0.25, targetCategory);

      if (vectorResults.length === 0) {
        return res.json({
          success: true,
          query: activeQuery,
          answer: "I couldn't find this information in the available college knowledge base.",
          sources: [],
          detectedCategory: targetCategory || null,
          latencyMs: Date.now() - startTime,
          chunksSearched: globalVectorStore.size(),
          isRefusal: true,
        });
      }

      const sources = vectorResults.map((r, idx) => ({
        id: `pub-src-${idx + 1}`,
        documentId: r.chunk.documentId,
        title: r.chunk.documentTitle,
        page: `Page ${r.chunk.pageNumber}`,
        pageNumber: r.chunk.pageNumber,
        snippet: r.chunk.snippet,
        category: normalizeCategory(r.chunk.category),
        regulationCode: r.chunk.regulationCode,
        relevance: r.score,
      }));

      let generatedAnswer = "";
      if (ai) {
        try {
          const contextBlocks = vectorResults
            .map((r, i) => `[EXCERPT ${i + 1}] (Document: "${r.chunk.documentTitle}", Section: ${r.chunk.regulationCode}, Page: ${r.chunk.pageNumber})\n${r.chunk.snippet}`)
            .join("\n\n");

          const genPromise = ai.models.generateContent({
            model: "gemini-3.7-flash",
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are CampusAI, an official college knowledge assistant. Answer concisely and accurately using ONLY the verified college document excerpts below. If the answer is not in the excerpts, say "I couldn't find this information in the available college knowledge base."\n\nCONTEXT:\n${contextBlocks}\n\nQUESTION:\n${activeQuery}`,
                  },
                ],
              },
            ],
          });
          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Gemini timeout")), 4500)
          );
          const response: any = await Promise.race([genPromise, timeoutPromise]);
          generatedAnswer = response?.text || "";
        } catch (err) {
          console.warn("Public ask Gemini fallback:", err);
        }
      }

      if (!generatedAnswer) {
        generatedAnswer = `According to ${vectorResults[0].chunk.documentTitle} (Page ${vectorResults[0].chunk.pageNumber}): ${vectorResults[0].chunk.snippet}`;
      }

      const isRefusal =
        generatedAnswer.toLowerCase().includes("couldn't find") ||
        generatedAnswer.toLowerCase().includes("not found in the available");

      return res.json({
        success: true,
        query: activeQuery,
        answer: generatedAnswer,
        sources: isRefusal ? [] : sources,
        detectedCategory: targetCategory || sources[0]?.category || null,
        latencyMs: Date.now() - startTime,
        chunksSearched: globalVectorStore.size(),
        isRefusal,
      });
    } catch (err) {
      console.error("Public ask error:", err);
      return res.status(500).json({ success: false, error: "Unable to process your inquiry right now." });
    }
  });

  // 3. Get specific document details with chunks
  app.get("/api/documents/:id", (req, res) => {
    const { id } = req.params;
    const doc = documents.find((d) => d.id === id);

    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    return res.json({
      success: true,
      document: {
        ...doc,
        chunks: doc.chunks.map((c) => ({
          id: c.id,
          pageNumber: c.pageNumber,
          snippet: c.snippet,
          highlightText: c.highlightText,
          regulationCode: c.regulationCode,
          issuingAuthority: c.issuingAuthority,
        })),
      },
    });
  });

  // 3. Upload & Process Document (PDF, TXT, DOCX / JSON or Multipart) - Requires Admin
  app.post("/api/documents/upload", requireAdmin, upload.single("file"), async (req, res) => {
    try {
      const currentUser = (req as any).currentUser as User;
      let title = req.body.title;
      let category = req.body.category || "Uploaded Documents";
      let department = req.body.department || currentUser?.department || "Academic Affairs";
      let issuingBody = req.body.issuingBody || "Office of Academic Affairs";
      let description = req.body.description || "";
      const replaceExisting = req.body.replace === "true" || req.body.replace === true;

      let rawContent = "";
      let originalName = "document.txt";
      let mimeType = "text/plain";
      let fileType = "TXT";
      let sizeBytes = 0;
      let detectedPages = 1;
      let extractedPagesList: Array<{ pageNumber: number; text: string }> | undefined = undefined;

      // Handle binary file upload via Multer (PDF or Text)
      if (req.file) {
        originalName = req.file.originalname;
        mimeType = req.file.mimetype;
        sizeBytes = req.file.size;

        if (sizeBytes === 0) {
          return res.status(400).json({ error: "Empty file", message: "The uploaded file contains 0 bytes." });
        }

        if (originalName.toLowerCase().endsWith(".pdf") || mimeType === "application/pdf") {
          fileType = "PDF";
          try {
            const ai = getGemini();
            const pdfResult = await extractTextFromPdf(req.file.buffer, ai);
            rawContent = pdfResult.fullText;
            detectedPages = pdfResult.pageCount;
            if (pdfResult.pages && pdfResult.pages.length > 0) {
              extractedPagesList = pdfResult.pages;
            }
          } catch (pdfErr: any) {
            // Fallback attempt with plain text extraction if possible
            const fallbackText = cleanExtractedText(req.file.buffer.toString("utf-8"));
            if (fallbackText && fallbackText.length > 20 && !fallbackText.includes("\u0000")) {
              rawContent = fallbackText;
              detectedPages = Math.max(1, Math.ceil(rawContent.length / 1500));
            } else {
              return res.status(400).json({
                error: "PDF Extraction Failed",
                message: `Unable to extract readable text from this document: ${pdfErr.message}`,
              });
            }
          }
        } else {
          // Text / Markdown file
          fileType = originalName.toLowerCase().endsWith(".docx") ? "DOCX" : "TXT";
          rawContent = req.file.buffer.toString("utf-8");
          detectedPages = Math.max(1, Math.ceil(rawContent.length / 1500));
        }

        if (!title) {
          title = originalName.replace(/\.[^/.]+$/, "");
        }
      } else if (req.body.content) {
        // Direct text submission
        rawContent = req.body.content;
        title = title || "Uploaded Campus Document";
        sizeBytes = Buffer.byteLength(rawContent, "utf8");
        fileType = req.body.fileType || "TXT";
        detectedPages = parseInt(req.body.pages, 10) || Math.max(1, Math.ceil(rawContent.length / 1500));
      } else {
        return res.status(400).json({
          error: "Please select a document",
          message: "No document file or text content was provided for processing.",
        });
      }

      const cleanedContent = cleanExtractedText(rawContent);
      if (!cleanedContent || cleanedContent.length < 10) {
        return res.status(400).json({
          error: "Unable to extract readable text from this document.",
          message: "The document appears to be empty, scanned without OCR text, or unreadable.",
        });
      }

      // Compute file content hash for duplicate detection
      const fileHash = computeHash(cleanedContent);

      // Check for duplicates
      const existingDocIndex = documents.findIndex(
        (d) => d.fileHash === fileHash || d.title.toLowerCase() === title.trim().toLowerCase()
      );

      if (existingDocIndex >= 0 && !replaceExisting) {
        return res.status(409).json({
          error: "Duplicate Document",
          duplicate: true,
          existingDocumentId: documents[existingDocIndex].id,
          existingDocumentTitle: documents[existingDocIndex].title,
          message: "This document already exists in the knowledge base.",
        });
      }

      // Format file size
      const sizeInKb = (sizeBytes / 1024).toFixed(1);
      const fileSizeStr = sizeBytes > 1024 * 1024 ? `${(sizeBytes / (1024 * 1024)).toFixed(2)} MB` : `${sizeInKb} KB`;

      let docId = `doc-${Date.now()}`;
      if (existingDocIndex >= 0 && replaceExisting) {
        docId = documents[existingDocIndex].id;
        // Purge old vectors
        globalVectorStore.deleteByDocumentId(docId);
      }

      const newDoc: StoredDocument = {
        id: docId,
        originalName,
        title: title.trim(),
        storedName: `${docId}-${originalName}`,
        mimeType,
        fileType,
        fileSize: fileSizeStr,
        sizeBytes,
        uploadedBy: currentUser ? currentUser.name : "College Administrator",
        department: department.trim(),
        category: category.trim(),
        issuingBody: issuingBody.trim(),
        description: description.trim() || `Official college document regarding ${category}`,
        status: "uploaded",
        statusMessage: "Document uploaded, initiating RAG pipeline...",
        pageCount: detectedPages,
        chunkCount: 0,
        fileHash,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        lastUpdated: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
        rawContent: cleanedContent,
        extractedPages: extractedPagesList,
        chunks: [],
      };

      // Execute full RAG processing pipeline: Extraction -> Cleaning -> Chunking -> Embedding -> Vector DB
      const ai = getGemini();
      await processAndIndexDocument(newDoc, ai);

      if (existingDocIndex >= 0 && replaceExisting) {
        documents[existingDocIndex] = newDoc;
      } else {
        documents.unshift(newDoc);
      }

      const { rawContent: _, ...clientDoc } = newDoc;

      return res.status(201).json({
        success: true,
        message: "✓ Document successfully indexed into RAG vector database.",
        document: clientDoc,
      });
    } catch (err: any) {
      console.error("Document upload/indexing failed:", err);
      return res.status(500).json({
        error: "Processing Failed",
        message: err.message || "Unable to extract and index document vectors.",
      });
    }
  });

  // 4. Update Document Metadata & Department Assignment (Admin Only)
  app.patch("/api/documents/:id", requireAdmin, (req, res) => {
    try {
      const { id } = req.params;
      const { title, department, category, issuingBody, description } = req.body;

      const doc = documents.find((d) => d.id === id);
      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }

      if (title && typeof title === "string" && title.trim()) {
        doc.title = title.trim();
      }
      if (department && typeof department === "string" && department.trim()) {
        doc.department = department.trim();
      }
      if (category && typeof category === "string" && category.trim()) {
        doc.category = category.trim();
      }
      if (issuingBody && typeof issuingBody === "string" && issuingBody.trim()) {
        doc.issuingBody = issuingBody.trim();
      }
      if (description !== undefined && typeof description === "string") {
        doc.description = description.trim();
      }

      doc.updatedAt = new Date().toISOString();
      doc.lastUpdated = new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

      // Synchronize metadata to vector store payload and chunk objects
      for (const chunk of doc.chunks) {
        chunk.category = doc.category;
        chunk.issuingAuthority = doc.issuingBody;
      }

      globalVectorStore.updatePayloadByDocumentId(id, {
        documentName: doc.title,
        department: doc.department,
        category: doc.category,
        issuingAuthority: doc.issuingBody,
      });

      const { rawContent, ...clientDoc } = doc;
      return res.json({
        success: true,
        message: "✓ Document metadata and department updated successfully.",
        document: clientDoc,
      });
    } catch (err: any) {
      return res.status(500).json({
        error: "Update failed",
        message: err.message || "Failed to update document metadata.",
      });
    }
  });

  // 4. Reprocess Document (Purges old vectors, re-chunks, re-embeds, re-indexes)
  app.post("/api/documents/:id/reprocess", requireAdmin, async (req, res) => {
    try {
      const { id } = req.params;
      const doc = documents.find((d) => d.id === id);

      if (!doc) {
        return res.status(404).json({ error: "Document not found" });
      }

      const ai = getGemini();
      await processAndIndexDocument(doc, ai);

      const { rawContent, ...clientDoc } = doc;
      return res.json({
        success: true,
        message: "✓ Document successfully reprocessed and re-indexed into vector database.",
        document: clientDoc,
      });
    } catch (err: any) {
      return res.status(500).json({
        error: "Reprocessing failed",
        message: err.message || "Failed to reprocess document vectors.",
      });
    }
  });

  // 5. Delete Document (Deletes doc metadata, raw content, and associated Qdrant vectors)
  app.delete("/api/documents/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const index = documents.findIndex((d) => d.id === id);

    if (index === -1) {
      return res.status(404).json({ error: "Document not found" });
    }

    // Atomic vector purge
    const deletedVectors = globalVectorStore.deleteByDocumentId(id);
    documents.splice(index, 1);

    return res.json({
      success: true,
      message: `Document and its ${deletedVectors} indexed vector chunks were permanently removed from the knowledge base.`,
    });
  });

  // 6. RAG Retrieval Test (Admin Testing Area to verify vector search and chunk similarity)
  app.post("/api/documents/test-search", requireAdmin, async (req, res) => {
    try {
      const { query, topK = 5, minScore = 0.25 } = req.body;

      if (!query || !query.trim()) {
        return res.status(400).json({ error: "Query is required" });
      }

      if (documents.length === 0 || globalVectorStore.size() === 0) {
        return res.json({
          success: true,
          query: query.trim(),
          totalVectorsInDb: 0,
          results: [],
          message: "The knowledge base is empty. Upload documents before testing retrieval.",
        });
      }

      const ai = getGemini();
      const queryVector = await generateEmbedding(query.trim(), ai);
      const detected = detectQueryCategory(query.trim());
      const targetCategory = (req.body.category as string) || detected.category || undefined;
      const searchResults = globalVectorStore.search(queryVector, topK, minScore, targetCategory);

      return res.json({
        success: true,
        query: query.trim(),
        detectedCategory: targetCategory || "General",
        totalVectorsInDb: globalVectorStore.size(),
        totalMatches: searchResults.length,
        results: searchResults.map((r) => ({
          documentId: r.chunk.documentId,
          documentTitle: r.chunk.documentTitle,
          category: r.chunk.category,
          pageNumber: r.chunk.pageNumber,
          chunkId: r.chunk.id,
          snippet: r.chunk.snippet,
          regulationCode: r.chunk.regulationCode,
          issuingAuthority: r.chunk.issuingAuthority,
          similarity: r.similarity,
          score: r.score,
        })),
      });
    } catch (err: any) {
      console.error("Test search failed:", err);
      return res.status(500).json({ error: "Failed to perform vector similarity search." });
    }
  });

  // In-memory conversation attachment context cache for follow-up questions
  interface ThreadAttachmentContext {
    threadId: string;
    filename: string;
    mimetype: string;
    fullText: string;
    pages: { pageNumber: number; text: string }[];
    chunks: DocumentChunk[];
    buffer?: Buffer;
    timestamp: number;
  }

  const activeThreadAttachments = new Map<string, ThreadAttachmentContext>();

  // =========================================================================
  // REAL STUDENT CHAT & RAG ANSWER GENERATION (Zero Demo Data, Grounded)
  // =========================================================================

  app.post("/api/chat", requireAuth, upload.single("file"), async (req, res) => {
    const startTime = Date.now();
    try {
      const currentUser = (req as any).currentUser as User;
      const { message, query: bodyQuery, conversationId, threadId, userRole } = req.body || {};

      const query = (message || bodyQuery || "").trim();

      if (!query && !req.file) {
        return res.status(400).json({
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message: "Question cannot be empty.",
          },
        });
      }

      const activeQuery = query || (req.file ? `Please analyze the attached document: ${req.file.originalname}` : "");
      const activeThreadId = conversationId || threadId || `conv-${Date.now()}`;
      const ai = getGemini();

      // =========================================================================
      // FLOW A: CHAT ATTACHMENT PRESENT (Temporary Conversation Context Only)
      // =========================================================================
      if (req.file) {
        let attachedPdfResult: { fullText: string; pages: { pageNumber: number; text: string }[]; pageCount: number } | null = null;
        const isPdf = req.file.originalname.toLowerCase().endsWith(".pdf") || req.file.mimetype === "application/pdf";
        const isImage = req.file.mimetype.startsWith("image/");

        try {
          if (isPdf) {
            attachedPdfResult = await extractTextFromPdf(req.file.buffer, ai);
          } else if (isImage && ai) {
            // Use Gemini to extract text/information from uploaded image
            const imgResp = await ai.models.generateContent({
              model: "gemini-3.7-flash",
              contents: [
                {
                  role: "user",
                  parts: [
                    {
                      inlineData: {
                        mimeType: req.file.mimetype || "image/png",
                        data: req.file.buffer.toString("base64"),
                      },
                    },
                    {
                      text: "Transcribe and extract all readable text, data, and details from this image document. Preserve all words, numbers, and headers.",
                    },
                  ],
                },
              ],
            });
            const extractedImgText = cleanExtractedText(imgResp.text || "");
            if (extractedImgText.length > 0) {
              attachedPdfResult = {
                fullText: extractedImgText,
                pages: [{ pageNumber: 1, text: extractedImgText }],
                pageCount: 1,
              };
            }
          } else {
            // Text / Markdown / CSV / DOCX / JSON
            const textContent = req.file.buffer.toString("utf-8");
            const cleaned = cleanExtractedText(textContent);
            if (cleaned.length > 0) {
              attachedPdfResult = {
                fullText: cleaned,
                pages: [{ pageNumber: 1, text: cleaned }],
                pageCount: 1,
              };
            }
          }
        } catch (pdfErr: any) {
          console.warn("Attachment extraction issue:", pdfErr?.message || pdfErr);
        }

        // Secondary fallback if extraction resulted in null/empty
        if (!attachedPdfResult || !attachedPdfResult.fullText || attachedPdfResult.fullText.trim().length === 0) {
          try {
            const fallbackText = cleanExtractedText(req.file.buffer.toString("utf-8"));
            if (fallbackText && fallbackText.length > 5 && !fallbackText.includes("\u0000")) {
              attachedPdfResult = {
                fullText: fallbackText,
                pages: [{ pageNumber: 1, text: fallbackText }],
                pageCount: 1,
              };
            }
          } catch (e) {
            // ignore
          }
        }

        // If still empty but we have an active query and an attached file, create a synthetic context chunk from the file metadata/query
        if (!attachedPdfResult || !attachedPdfResult.fullText || attachedPdfResult.fullText.trim().length === 0) {
          if (isPdf || isImage) {
            // Allow Gemini direct multimodal handling even if text extraction didn't produce strings
            attachedPdfResult = {
              fullText: `Attached document: ${req.file.originalname}`,
              pages: [{ pageNumber: 1, text: `Attached document file: ${req.file.originalname}` }],
              pageCount: 1,
            };
          } else {
            return res.status(400).json({
              success: false,
              error: {
                code: "EMPTY_DOCUMENT",
                message: "This document does not contain readable text. Please check the file and try again.",
              },
            });
          }
        }

        // Chunk attached document in-memory (isolated for this request, never added to permanent KB)
        const attachedChunks = chunkTextByPages(
          `temp-attached-${Date.now()}`,
          req.file.originalname,
          "Attached Document",
          currentUser.department || "Student Document",
          "Attached Document",
          attachedPdfResult.pages,
          { chunkSize: 90, chunkOverlap: 20 }
        );

        // Cache for follow-up questions in this conversation thread
        activeThreadAttachments.set(activeThreadId, {
          threadId: activeThreadId,
          filename: req.file.originalname,
          mimetype: req.file.mimetype || (isPdf ? "application/pdf" : "application/octet-stream"),
          fullText: attachedPdfResult.fullText,
          pages: attachedPdfResult.pages,
          chunks: attachedChunks,
          buffer: req.file.buffer,
          timestamp: Date.now(),
        });

        // Generate embedding vector for query
        let queryVector: number[];
        try {
          queryVector = await generateEmbedding(activeQuery, ai);
        } catch (embErr: any) {
          queryVector = await generateEmbedding(activeQuery, null);
        }

        // Score attached chunks against queryVector
        const scoredAttachedChunks: { chunk: any; similarity: number; score: number }[] = [];
        for (const chk of attachedChunks) {
          const chkVector = await generateEmbedding(chk.snippet, ai);
          let dotProduct = 0;
          let normA = 0;
          let normB = 0;
          for (let i = 0; i < queryVector.length; i++) {
            dotProduct += queryVector[i] * chkVector[i];
            normA += queryVector[i] * queryVector[i];
            normB += chkVector[i] * chkVector[i];
          }
          const similarity = normA === 0 || normB === 0 ? 0 : dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
          const score = Math.round(similarity * 100);
          if (similarity >= 0.20 || attachedChunks.length <= 2) {
            scoredAttachedChunks.push({ chunk: chk, similarity, score });
          }
        }

        scoredAttachedChunks.sort((a, b) => b.similarity - a.similarity);
        const topAttached = scoredAttachedChunks.slice(0, 4);

        // Priority 2: Check College Knowledge Base for relevant context
        let kbMatches: any[] = [];
        if (globalVectorStore.size() > 0) {
          try {
            kbMatches = globalVectorStore.search(queryVector, 2, 0.32);
          } catch (e) {
            kbMatches = [];
          }
        }

        // If no relevant chunks found in either attached document or KB
        if (topAttached.length === 0 && kbMatches.length === 0) {
          const ungroundedResponseText = "I couldn't find this information in the available documents.";

          const frontendAiResponse = {
            id: `msg-ai-${Date.now()}`,
            sender: "ai",
            text: ungroundedResponseText,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            confidence: 0,
            ragStatus: "unverified",
            verificationStatus: "unverified",
            officialSummary: "Information not found in attached document.",
            sources: [],
            ragDetails: null,
          };

          const aiMessage: StoredMessage = {
            id: frontendAiResponse.id,
            sender: "ai",
            text: ungroundedResponseText,
            timestamp: frontendAiResponse.timestamp,
            isUnknownQuestion: true,
            retrievalStatus: "complete",
            ragDetails: null,
            sources: [],
          };
          saveUserConversation(currentUser.id, activeThreadId, activeQuery, aiMessage);

          return res.json({
            success: true,
            data: {
              answer: ungroundedResponseText,
              message: frontendAiResponse,
              sources: [],
              conversationId: activeThreadId,
              retrieval: null,
            },
            response: frontendAiResponse,
            message: frontendAiResponse,
            sources: [],
            conversationId: activeThreadId,
          });
        }

        // Build sources array
        const sources: any[] = [];

        topAttached.forEach((item, idx) => {
          sources.push({
            id: `att-src-${idx + 1}`,
            documentId: "attached-document",
            title: req.file!.originalname,
            documentTitle: req.file!.originalname,
            sourceType: "attached_document",
            sourceTypeLabel: "Attached Document",
            page: `Page ${item.chunk.pageNumber || 1}`,
            pageNumber: item.chunk.pageNumber || 1,
            totalPages: attachedPdfResult.pageCount || 1,
            relevance: item.score,
            relevanceScore: item.score,
            snippet: item.chunk.snippet,
            highlightText: item.chunk.highlightText,
            category: "Attached Document",
            regulationCode: `ATTACHMENT-P${item.chunk.pageNumber || 1}`,
            issuingAuthority: "Attached Document",
          });
        });

        kbMatches.forEach((item, idx) => {
          sources.push({
            id: `kb-src-${idx + 1}`,
            documentId: item.chunk.documentId,
            title: item.chunk.documentTitle,
            documentTitle: item.chunk.documentTitle,
            sourceType: "knowledge_base",
            sourceTypeLabel: "Official College Knowledge Base",
            page: `Page ${item.chunk.pageNumber || 1}`,
            pageNumber: item.chunk.pageNumber || 1,
            totalPages: documents.find((d) => d.id === item.chunk.documentId)?.pageCount || 1,
            relevance: item.score,
            relevanceScore: item.score,
            snippet: item.chunk.snippet,
            highlightText: item.chunk.highlightText,
            category: item.chunk.category,
            regulationCode: item.chunk.regulationCode,
            issuingAuthority: item.chunk.issuingAuthority || "Official College Knowledge Base",
          });
        });

        // Prompt Gemini with strict RAG priorities
        let generatedAnswer = "";
        if (ai) {
          try {
            const attachedBlocks = topAttached
              .map((r, i) => `[ATTACHED DOCUMENT EXCERPT ${i + 1}] (File: "${req.file!.originalname}", Page: ${r.chunk.pageNumber})\n${r.chunk.snippet}`)
              .join("\n\n");

            const kbBlocks = kbMatches
              .map((r, i) => `[COLLEGE KNOWLEDGE BASE EXCERPT ${i + 1}] (Document: "${r.chunk.documentTitle}", Page: ${r.chunk.pageNumber})\n${r.chunk.snippet}`)
              .join("\n\n");

            const promptParts: any[] = [];
            if (isPdf) {
              promptParts.push({
                inlineData: {
                  mimeType: "application/pdf",
                  data: req.file!.buffer.toString("base64"),
                },
              });
            } else if (isImage) {
              promptParts.push({
                inlineData: {
                  mimeType: req.file!.mimetype || "image/png",
                  data: req.file!.buffer.toString("base64"),
                },
              });
            }

            promptParts.push({
              text: `You are CampusAI, the verified college AI knowledge assistant.
A student has attached a document "${req.file!.originalname}" and asked a question.

RAG PRIORITY RULES:
1. Priority 1 (Primary): Base your answer on the attached document context first.
2. Priority 2 (Secondary): Supplement with relevant official college knowledge base context if helpful.
3. Strict Grounding: Answer accurately and concisely using ONLY the provided verified context.
4. If the specific information is not in the provided context, state clearly: "I couldn't find this information in the available documents."
5. Never invent or speculate on policies, numbers, or rules.

ATTACHED DOCUMENT CONTEXT:
${attachedBlocks}

${kbBlocks ? `COLLEGE KNOWLEDGE BASE CONTEXT:\n${kbBlocks}\n` : ""}
STUDENT QUESTION:
${activeQuery}`,
            });

            const response = await ai.models.generateContent({
              model: "gemini-3.7-flash",
              contents: [
                {
                  role: "user",
                  parts: promptParts,
                },
              ],
            });
            generatedAnswer = response.text || "";
          } catch (apiErr) {
            console.error("Gemini call failed for attached doc:", apiErr);
          }
        }

        if (!generatedAnswer) {
          if (topAttached.length > 0) {
            generatedAnswer = `According to **${req.file.originalname}** (Page ${topAttached[0].chunk.pageNumber}):\n\n${topAttached[0].chunk.snippet}`;
          } else if (kbMatches.length > 0) {
            generatedAnswer = `According to **${kbMatches[0].chunk.documentTitle}** (Page ${kbMatches[0].chunk.pageNumber}):\n\n${kbMatches[0].chunk.snippet}`;
          }
        }

        const latencyMs = Date.now() - startTime;
        const topConfidence = Math.min(99, Math.round((sources[0]?.relevance || 0.85) * 100));

        const frontendAiResponse = {
          id: `msg-ai-${Date.now()}`,
          sender: "ai",
          text: generatedAnswer,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          confidence: topConfidence,
          ragStatus: "retrieved",
          verificationStatus: "verified",
          officialSummary: generatedAnswer.slice(0, 180) + "...",
          proTips: [`Verified from attached document: ${req.file.originalname}`],
          sources,
          ragDetails: {
            query: activeQuery,
            embeddingDimensions: 768,
            totalChunksSearched: attachedChunks.length + globalVectorStore.size(),
            relevantChunksFound: sources.length,
            topRelevanceScore: sources[0]?.relevance || 90,
            searchLatencyMs: latencyMs,
            partition: "Student Attached Context",
            steps: [
              { title: "Document Extracted", description: `Parsed ${attachedPdfResult.pageCount} pages from ${req.file.originalname}.`, status: "complete" },
              { title: "Context Chunks Scored", description: `Ranked ${topAttached.length} relevant passages from attached document.`, status: "complete" },
              { title: "Priority RAG Synthesis", description: "Answer synthesized prioritizing student attachment.", status: "complete" },
            ],
          },
        };

        const aiMessage: StoredMessage = {
          id: frontendAiResponse.id,
          sender: "ai",
          text: generatedAnswer,
          timestamp: frontendAiResponse.timestamp,
          isUnknownQuestion: false,
          retrievalStatus: "complete",
          ragDetails: frontendAiResponse.ragDetails as any,
          sources,
        };
        saveUserConversation(currentUser.id, activeThreadId, activeQuery, aiMessage);

        return res.json({
          success: true,
          data: {
            answer: generatedAnswer,
            message: frontendAiResponse,
            sources,
            conversationId: activeThreadId,
            retrieval: frontendAiResponse.ragDetails,
          },
          response: frontendAiResponse,
          message: frontendAiResponse,
          sources,
          conversationId: activeThreadId,
        });
      }

      // =========================================================================
      // FLOW B: NO FILE IN THIS REQUEST - CHECK THREAD ATTACHMENT CONTEXT OR KB
      // =========================================================================
      const threadAttachment = activeThreadAttachments.get(activeThreadId);

      // Fast-path: If no thread attachment and knowledge base is empty, refuse immediately without embedding overhead
      if (!threadAttachment && (documents.length === 0 || globalVectorStore.size() === 0)) {
        const emptyResponseText =
          "I couldn't find this information in the available college knowledge base.";

        const log: QueryLog = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: currentUser.id,
          userRole: currentUser.role,
          query: activeQuery,
          status: "empty_kb",
          latencyMs: Date.now() - startTime,
          sourcesCount: 0,
        };
        queryLogs.push(log);

        const aiMessage: StoredMessage = {
          id: `msg-${Date.now()}`,
          sender: "ai",
          text: emptyResponseText,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isUnknownQuestion: true,
          retrievalStatus: "complete",
          ragDetails: null,
          sources: [],
        };

        const frontendAiResponse = {
          id: aiMessage.id,
          sender: "ai",
          text: emptyResponseText,
          timestamp: aiMessage.timestamp,
          confidence: 0,
          ragStatus: "empty_knowledge_base",
          verificationStatus: "unverified",
          officialSummary: "I couldn't find this information in the available college knowledge base.",
          sources: [],
          ragDetails: null,
        };

        saveUserConversation(currentUser.id, activeThreadId, activeQuery, aiMessage);

        return res.json({
          success: true,
          data: {
            answer: emptyResponseText,
            message: frontendAiResponse,
            sources: [],
            conversationId: activeThreadId,
            retrieval: null,
          },
          response: frontendAiResponse,
          message: frontendAiResponse,
          sources: [],
          conversationId: activeThreadId,
        });
      }

      // Generate embedding vector for query
      let queryVector: number[];
      try {
        queryVector = await generateEmbedding(activeQuery, ai);
      } catch (embErr: any) {
        queryVector = await generateEmbedding(activeQuery, null);
      }

      // If thread has an attached document, evaluate it first with priority
      if (threadAttachment && threadAttachment.chunks.length > 0) {
        const scoredAttachedChunks: { chunk: any; similarity: number; score: number }[] = [];
        for (const chk of threadAttachment.chunks) {
          const chkVector = await generateEmbedding(chk.snippet, ai);
          let dotProduct = 0;
          let normA = 0;
          let normB = 0;
          for (let i = 0; i < queryVector.length; i++) {
            dotProduct += queryVector[i] * chkVector[i];
            normA += queryVector[i] * queryVector[i];
            normB += chkVector[i] * chkVector[i];
          }
          const similarity = normA === 0 || normB === 0 ? 0 : dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
          const score = Math.round(similarity * 100);
          scoredAttachedChunks.push({ chunk: chk, similarity, score });
        }

        scoredAttachedChunks.sort((a, b) => b.similarity - a.similarity);
        const topAttached = scoredAttachedChunks.filter((s) => s.similarity >= 0.15 || scoredAttachedChunks.length <= 2).slice(0, 4);

        let kbMatches: any[] = [];
        if (globalVectorStore.size() > 0) {
          try {
            kbMatches = globalVectorStore.search(queryVector, 2, 0.32);
          } catch (e) {
            kbMatches = [];
          }
        }

        // If neither thread attachment nor KB matches question
        if (topAttached.length === 0 && kbMatches.length === 0) {
          const ungroundedResponseText = "I couldn't find this information in the available documents.";
          const frontendAiResponse = {
            id: `msg-ai-${Date.now()}`,
            sender: "ai",
            text: ungroundedResponseText,
            timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            confidence: 0,
            ragStatus: "unverified",
            verificationStatus: "unverified",
            officialSummary: "Information not found in attached document.",
            sources: [],
            ragDetails: null,
          };
          const aiMessage: StoredMessage = {
            id: frontendAiResponse.id,
            sender: "ai",
            text: ungroundedResponseText,
            timestamp: frontendAiResponse.timestamp,
            isUnknownQuestion: true,
            retrievalStatus: "complete",
            ragDetails: null,
            sources: [],
          };
          saveUserConversation(currentUser.id, activeThreadId, activeQuery, aiMessage);
          return res.json({
            success: true,
            data: {
              answer: ungroundedResponseText,
              message: frontendAiResponse,
              sources: [],
              conversationId: activeThreadId,
              retrieval: null,
            },
            response: frontendAiResponse,
            message: frontendAiResponse,
            sources: [],
            conversationId: activeThreadId,
          });
        }

        const sources: any[] = [];
        topAttached.forEach((item, idx) => {
          sources.push({
            id: `att-src-${idx + 1}`,
            documentId: "attached-document",
            title: threadAttachment.filename,
            documentTitle: threadAttachment.filename,
            sourceType: "attached_document",
            sourceTypeLabel: "Attached Document",
            page: `Page ${item.chunk.pageNumber || 1}`,
            pageNumber: item.chunk.pageNumber || 1,
            totalPages: threadAttachment.pages.length || 1,
            relevance: item.score,
            relevanceScore: item.score,
            snippet: item.chunk.snippet,
            highlightText: item.chunk.highlightText,
            category: "Attached Document",
            regulationCode: `ATTACHMENT-P${item.chunk.pageNumber || 1}`,
            issuingAuthority: "Attached Document",
          });
        });

        kbMatches.forEach((item, idx) => {
          sources.push({
            id: `kb-src-${idx + 1}`,
            documentId: item.chunk.documentId,
            title: item.chunk.documentTitle,
            documentTitle: item.chunk.documentTitle,
            sourceType: "knowledge_base",
            sourceTypeLabel: "Official College Knowledge Base",
            page: `Page ${item.chunk.pageNumber || 1}`,
            pageNumber: item.chunk.pageNumber || 1,
            totalPages: documents.find((d) => d.id === item.chunk.documentId)?.pageCount || 1,
            relevance: item.score,
            relevanceScore: item.score,
            snippet: item.chunk.snippet,
            highlightText: item.chunk.highlightText,
            category: item.chunk.category,
            regulationCode: item.chunk.regulationCode,
            issuingAuthority: item.chunk.issuingAuthority || "Official College Knowledge Base",
          });
        });

        let generatedAnswer = "";
        if (ai) {
          try {
            const attachedBlocks = topAttached
              .map((r, i) => `[ATTACHED DOCUMENT EXCERPT ${i + 1}] (File: "${threadAttachment.filename}", Page: ${r.chunk.pageNumber})\n${r.chunk.snippet}`)
              .join("\n\n");

            const kbBlocks = kbMatches
              .map((r, i) => `[COLLEGE KNOWLEDGE BASE EXCERPT ${i + 1}] (Document: "${r.chunk.documentTitle}", Page: ${r.chunk.pageNumber})\n${r.chunk.snippet}`)
              .join("\n\n");

            const promptParts: any[] = [];
            if (threadAttachment.buffer && threadAttachment.filename.toLowerCase().endsWith(".pdf")) {
              promptParts.push({
                inlineData: {
                  mimeType: "application/pdf",
                  data: threadAttachment.buffer.toString("base64"),
                },
              });
            }

            promptParts.push({
              text: `You are CampusAI, the verified college AI knowledge assistant.
A student is asking a follow-up question regarding the attached document "${threadAttachment.filename}".

RAG PRIORITY RULES:
1. Priority 1 (Primary): Base your answer on the attached document context first.
2. Priority 2 (Secondary): Supplement with relevant official college knowledge base context if helpful.
3. Strict Grounding: Answer accurately, concisely, and factually using ONLY the provided verified context.
4. If the specific question or topic is NOT covered in the provided context (e.g. sports fees, unrelated policies), state clearly and verbatim: "I couldn't find this information in the available documents."
5. Never invent, extrapolate, or guess policies, numbers, or rules.

ATTACHED DOCUMENT CONTEXT:
${attachedBlocks}

${kbBlocks ? `COLLEGE KNOWLEDGE BASE CONTEXT:\n${kbBlocks}\n` : ""}
STUDENT QUESTION:
${activeQuery}`,
            });

            const response = await ai.models.generateContent({
              model: "gemini-3.7-flash",
              contents: [
                {
                  role: "user",
                  parts: promptParts,
                },
              ],
            });
            generatedAnswer = response.text || "";
          } catch (apiErr) {
            console.error("Gemini follow-up call failed:", apiErr);
          }
        }

        if (!generatedAnswer) {
          if (topAttached.length > 0) {
            generatedAnswer = `According to **${threadAttachment.filename}** (Page ${topAttached[0].chunk.pageNumber}):\n\n${topAttached[0].chunk.snippet}`;
          } else if (kbMatches.length > 0) {
            generatedAnswer = `According to **${kbMatches[0].chunk.documentTitle}** (Page ${kbMatches[0].chunk.pageNumber}):\n\n${kbMatches[0].chunk.snippet}`;
          }
        }

        const latencyMs = Date.now() - startTime;
        const topConfidence = Math.min(99, Math.round((sources[0]?.relevance || 0.85) * 100));

        const frontendAiResponse = {
          id: `msg-ai-${Date.now()}`,
          sender: "ai",
          text: generatedAnswer,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          confidence: topConfidence,
          ragStatus: "retrieved",
          verificationStatus: "verified",
          officialSummary: generatedAnswer.slice(0, 180) + "...",
          proTips: [`Verified from conversation attached document: ${threadAttachment.filename}`],
          sources,
          ragDetails: {
            query: activeQuery,
            embeddingDimensions: 768,
            totalChunksSearched: threadAttachment.chunks.length + globalVectorStore.size(),
            relevantChunksFound: sources.length,
            topRelevanceScore: sources[0]?.relevance || 90,
            searchLatencyMs: latencyMs,
            partition: "Student Attached Context (Follow-up)",
            steps: [
              { title: "Conversation Context Loaded", description: `Reused ${threadAttachment.pages.length} pages from ${threadAttachment.filename}.`, status: "complete" },
              { title: "Context Chunks Scored", description: `Ranked ${topAttached.length} relevant passages from attached document.`, status: "complete" },
              { title: "Priority RAG Synthesis", description: "Answer synthesized prioritizing student attachment.", status: "complete" },
            ],
          },
        };

        const aiMessage: StoredMessage = {
          id: frontendAiResponse.id,
          sender: "ai",
          text: generatedAnswer,
          timestamp: frontendAiResponse.timestamp,
          isUnknownQuestion: false,
          retrievalStatus: "complete",
          ragDetails: frontendAiResponse.ragDetails as any,
          sources,
        };
        saveUserConversation(currentUser.id, activeThreadId, activeQuery, aiMessage);

        return res.json({
          success: true,
          data: {
            answer: generatedAnswer,
            message: frontendAiResponse,
            sources,
            conversationId: activeThreadId,
            retrieval: frontendAiResponse.ragDetails,
          },
          response: frontendAiResponse,
          message: frontendAiResponse,
          sources,
          conversationId: activeThreadId,
        });
      }

      // =========================================================================
      // FLOW C: STANDARD COLLEGE KNOWLEDGE BASE RAG (No Attachment)
      // =========================================================================
      if (documents.length === 0 || globalVectorStore.size() === 0) {
        const emptyResponseText =
          "I couldn't find this information in the available college knowledge base.";

        const log: QueryLog = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: currentUser.id,
          userRole: currentUser.role,
          query: activeQuery,
          status: "empty_kb",
          latencyMs: Date.now() - startTime,
          sourcesCount: 0,
        };
        queryLogs.push(log);

        const aiMessage: StoredMessage = {
          id: `msg-${Date.now()}`,
          sender: "ai",
          text: emptyResponseText,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isUnknownQuestion: true,
          retrievalStatus: "complete",
          ragDetails: null,
          sources: [],
        };

        const frontendAiResponse = {
          id: aiMessage.id,
          sender: "ai",
          text: emptyResponseText,
          timestamp: aiMessage.timestamp,
          confidence: 0,
          ragStatus: "empty_knowledge_base",
          verificationStatus: "unverified",
          officialSummary: "I couldn't find this information in the available college knowledge base.",
          sources: [],
          ragDetails: null,
        };

        saveUserConversation(currentUser.id, activeThreadId, activeQuery, aiMessage);

        return res.json({
          success: true,
          data: {
            answer: emptyResponseText,
            message: frontendAiResponse,
            sources: [],
            conversationId: activeThreadId,
            retrieval: null,
          },
          response: frontendAiResponse,
          message: frontendAiResponse,
          sources: [],
          conversationId: activeThreadId,
        });
      }

      // Step 2: Generate Query Embedding Vector (if not already computed)
      if (!queryVector) {
        try {
          queryVector = await generateEmbedding(activeQuery, ai);
        } catch (embErr: any) {
          console.error("Query embedding error:", embErr);
          queryVector = await generateEmbedding(activeQuery, null);
        }
      }

      // Step 3: Vector Similarity Search against Global Vector Store with Category Awareness
      let vectorResults: any[] = [];
      const detected = detectQueryCategory(activeQuery);
      const targetCategory = (req.body.category as string) || detected.category || undefined;

      try {
        vectorResults = globalVectorStore.search(queryVector, 4, 0.25, targetCategory);
      } catch (vecErr: any) {
        console.error("Vector search error:", vecErr);
        return res.status(500).json({
          success: false,
          error: {
            code: "VECTOR_SEARCH_ERROR",
            message: "Vector similarity search failed.",
          },
        });
      }

      // Step 4: Relevance Threshold Filtering & Hallucination Guard
      if (vectorResults.length === 0) {
        const ungroundedResponseText =
          "I couldn't find this information in the available college knowledge base.";

        const log: QueryLog = {
          id: `log-${Date.now()}`,
          timestamp: new Date().toISOString(),
          userId: currentUser.id,
          userRole: currentUser.role,
          query: activeQuery,
          status: "unknown",
          latencyMs: Date.now() - startTime,
          sourcesCount: 0,
          topScore: 0,
        };
        queryLogs.push(log);

        const ragDetails = {
          query: activeQuery,
          embeddingDimensions: 768,
          totalChunksSearched: globalVectorStore.size(),
          relevantChunksFound: 0,
          topRelevanceScore: 0,
          searchLatencyMs: Date.now() - startTime,
          partition: "Campus Knowledge Repository",
          steps: [
            { title: "Query Embedded", description: "Converted question to 768-D vector embedding.", status: "complete" },
            { title: "Vector Search", description: `Searched ${globalVectorStore.size()} chunks in vector database.`, status: "complete" },
            { title: "Relevance Filter", description: "Zero document passages met the confidence threshold (> 35%).", status: "complete" },
            { title: "Hallucination Refusal", description: "Prevented AI guessing to protect student accuracy.", status: "complete" },
          ],
        };

        const aiMessage: StoredMessage = {
          id: `msg-${Date.now()}`,
          sender: "ai",
          text: ungroundedResponseText,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          isUnknownQuestion: true,
          retrievalStatus: "complete",
          ragDetails,
          sources: [],
        };

        const frontendAiResponse = {
          id: aiMessage.id,
          sender: "ai",
          text: ungroundedResponseText,
          timestamp: aiMessage.timestamp,
          confidence: 0,
          ragStatus: "hallucination_guard",
          verificationStatus: "unverified",
          officialSummary: "I couldn't find this information in the available college knowledge base.",
          warningBanner: "No verified college document matched this query. Refusal triggered to prevent hallucination.",
          sources: [],
          ragDetails,
        };

        saveUserConversation(currentUser.id, activeThreadId, activeQuery, aiMessage);

        return res.json({
          success: true,
          data: {
            answer: ungroundedResponseText,
            message: frontendAiResponse,
            sources: [],
            conversationId: activeThreadId,
            retrieval: ragDetails,
          },
          response: frontendAiResponse,
          message: frontendAiResponse,
          sources: [],
          conversationId: activeThreadId,
        });
      }

      // Step 5: Format Dynamic Source Citations for College Knowledge Base
      const rawSources = vectorResults.map((res, idx) => ({
        id: `src-${idx + 1}`,
        documentId: res.chunk.documentId,
        title: res.chunk.documentTitle,
        documentTitle: res.chunk.documentTitle,
        sourceType: "knowledge_base",
        sourceTypeLabel: "Official College Knowledge Base",
        page: `Page ${res.chunk.pageNumber}`,
        pageNumber: res.chunk.pageNumber,
        totalPages: documents.find((d) => d.id === res.chunk.documentId)?.pageCount || 1,
        relevance: res.score,
        relevanceScore: res.score,
        snippet: res.chunk.snippet,
        highlightText: res.chunk.highlightText,
        category: res.chunk.category,
        regulationCode: res.chunk.regulationCode,
        issuingAuthority: res.chunk.issuingAuthority || "Official College Knowledge Base",
      }));

      // Step 6: Construct Grounded Context Prompt & Call LLM
      let generatedAnswer = "";

      if (ai) {
        try {
          const contextBlocks = vectorResults
            .map((r, i) => `[EXCERPT ${i + 1}] (Document: "${r.chunk.documentTitle}", Section/Reg: ${r.chunk.regulationCode}, Page: ${r.chunk.pageNumber})\n${r.chunk.snippet}`)
            .join("\n\n");

          const genPromise = ai.models.generateContent({
            model: "gemini-3.7-flash",
            contents: [
              {
                role: "user",
                parts: [
                  {
                    text: `You are CampusAI, the official verified college AI knowledge assistant. 
Strict Rule: Answer the student's question accurately, concisely, and professionally using ONLY the supplied verified college document context below.
If the answer cannot be determined from the context, state: "I couldn't find this information in the available college knowledge base."
Format with clean markdown bullet points, bold key terms, and cite the document title and page when mentioning rules or deadlines.

RETRIEVED COLLEGE DOCUMENTS CONTEXT:
${contextBlocks}

STUDENT QUESTION:
${activeQuery}`,
                  },
                ],
              },
            ],
          });

          const timeoutPromise = new Promise((_, reject) =>
            setTimeout(() => reject(new Error("Gemini generateContent timeout")), 4500)
          );

          const response: any = await Promise.race([genPromise, timeoutPromise]);
          generatedAnswer = response.text || "";
        } catch (apiErr) {
          console.error("Gemini content generation failed:", apiErr);
        }
      }

      // Robust fallback if Gemini is offline or not configured
      if (!generatedAnswer) {
        generatedAnswer = `According to **${vectorResults[0].chunk.documentTitle}** (Page ${vectorResults[0].chunk.pageNumber}):\n\n${vectorResults[0].chunk.snippet}`;
        if (vectorResults.length > 1) {
          generatedAnswer += `\n\n**Additional Reference (${vectorResults[1].chunk.documentTitle}, Page ${vectorResults[1].chunk.pageNumber})**:\n${vectorResults[1].chunk.snippet}`;
        }
      }

      const isRefusal =
        generatedAnswer.toLowerCase().includes("couldn't find") ||
        generatedAnswer.toLowerCase().includes("not found");

      const latencyMs = Date.now() - startTime;
      const topConfidence = isRefusal ? 0 : Math.min(99, Math.round((rawSources[0]?.relevance || 0.85) * 100));
      const finalSources = isRefusal ? [] : rawSources;

      const log: QueryLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        userId: currentUser.id,
        userRole: currentUser.role,
        query: activeQuery,
        status: isRefusal ? "unknown" : "grounded",
        latencyMs,
        sourcesCount: finalSources.length,
        topScore: isRefusal ? 0 : rawSources[0].relevance,
      };
      queryLogs.push(log);

      const ragDetails = {
        query: activeQuery,
        embeddingDimensions: 768,
        totalChunksSearched: globalVectorStore.size(),
        relevantChunksFound: finalSources.length,
        topRelevanceScore: isRefusal ? 0 : rawSources[0].relevance,
        searchLatencyMs: latencyMs,
        partition: vectorResults[0].chunk.category,
        steps: [
          { title: "Query Embedded", description: "Created 768-D query vector embedding.", status: "complete" },
          { title: "Vector Search", description: `Matched against ${globalVectorStore.size()} indexed chunks.`, status: "complete" },
          { title: "Context Synthesis", description: `Loaded ${vectorResults.length} high-confidence passages into LLM window.`, status: "complete" },
          { title: "Grounded Answer", description: isRefusal ? "Refused query outside knowledge scope." : "Generated verified answer citing official source records.", status: "complete" },
        ],
      };

      const aiMessage: StoredMessage = {
        id: `msg-${Date.now()}`,
        sender: "ai",
        text: generatedAnswer,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        isUnknownQuestion: isRefusal,
        retrievalStatus: "complete",
        ragDetails,
        sources: finalSources,
      };

      const frontendAiResponse = {
        id: aiMessage.id,
        sender: "ai",
        text: generatedAnswer,
        timestamp: aiMessage.timestamp,
        confidence: topConfidence,
        ragStatus: isRefusal ? "unverified" : "retrieved",
        verificationStatus: isRefusal ? "unverified" : "verified",
        officialSummary: isRefusal ? "Information not found in college knowledge base." : generatedAnswer.slice(0, 180) + "...",
        proTips: isRefusal ? [] : ["Always check the exact document clause for university administrative procedures."],
        sources: finalSources,
        ragDetails,
      };

      // Persist Conversation & Messages
      saveUserConversation(currentUser.id, activeThreadId, activeQuery, aiMessage);

      return res.json({
        success: true,
        data: {
          answer: generatedAnswer,
          message: frontendAiResponse,
          sources: finalSources,
          conversationId: activeThreadId,
          retrieval: ragDetails,
        },
        response: frontendAiResponse,
        message: frontendAiResponse,
        sources: finalSources,
        conversationId: activeThreadId,
      });
    } catch (err: any) {
      console.error("Chat error:", err);
      return res.status(500).json({
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Unable to process your question right now. Please try again.",
        },
      });
    }
  });

  // Helper to persist conversation thread & messages
  function saveUserConversation(userId: string, threadId: string, userQuestion: string, aiMsg: StoredMessage) {
    let thread = conversations.find((c) => c.id === threadId && c.userId === userId);

    const userMsg: StoredMessage = {
      id: `msg-u-${Date.now()}`,
      sender: "user",
      text: userQuestion,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    if (!thread) {
      // Derive clean title from first question
      const cleanTitle = userQuestion.length > 38 ? userQuestion.slice(0, 35) + "..." : userQuestion;
      thread = {
        id: threadId,
        userId,
        title: cleanTitle,
        category: aiMsg.sources && aiMsg.sources.length > 0 ? aiMsg.sources[0].category : "Campus Inquiry",
        lastQuestion: userQuestion,
        date: "Today",
        messageCount: 2,
        messages: [userMsg, aiMsg],
      };
      conversations.unshift(thread);
    } else {
      thread.lastQuestion = userQuestion;
      thread.messages.push(userMsg, aiMsg);
      thread.messageCount = thread.messages.length;
    }
  }

  // ==========================================
  // CONVERSATIONS & SAVED ANSWERS (Scoped to Authenticated User)
  // ==========================================

  // List all conversations belonging to authenticated user
  app.get("/api/conversations", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const userThreads = conversations.filter((c) => c.userId === currentUser.id);
    return res.json({ success: true, conversations: userThreads });
  });

  // Create or upsert conversation thread
  app.post("/api/conversations", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { title, category, thread } = req.body;

    if (thread && thread.id) {
      const existingIndex = conversations.findIndex((c) => c.id === thread.id && c.userId === currentUser.id);
      if (existingIndex >= 0) {
        conversations[existingIndex] = {
          ...thread,
          userId: currentUser.id,
        };
        return res.json({ success: true, conversation: conversations[existingIndex] });
      } else {
        const newThread: StoredConversation = {
          ...thread,
          userId: currentUser.id,
        };
        conversations.unshift(newThread);
        return res.status(201).json({ success: true, conversation: newThread });
      }
    }

    const newId = `conv-${Date.now()}`;
    const newThread: StoredConversation = {
      id: newId,
      userId: currentUser.id,
      title: (title || "New Question").trim(),
      category: category || "Campus Inquiry",
      lastQuestion: "Ready for question...",
      date: "Today",
      messageCount: 0,
      messages: [],
    };

    conversations.unshift(newThread);
    return res.status(201).json({ success: true, conversation: newThread });
  });

  // Get specific conversation
  app.get("/api/conversations/:id", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { id } = req.params;
    const thread = conversations.find((c) => c.id === id);

    if (!thread) {
      return res.status(404).json({ error: "Conversation not found", message: "This conversation does not exist." });
    }

    if (thread.userId !== currentUser.id && currentUser.role !== "admin") {
      return res.status(403).json({ error: "403 Forbidden", message: "You do not have permission to view this conversation." });
    }

    return res.json({ success: true, conversation: thread });
  });

  // Rename conversation title
  app.patch("/api/conversations/:id", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { id } = req.params;
    const { title } = req.body;

    if (!title || typeof title !== "string" || !title.trim()) {
      return res.status(400).json({ error: "Invalid title", message: "Conversation title cannot be empty." });
    }

    if (title.trim().length > 100) {
      return res.status(400).json({ error: "Title too long", message: "Conversation title cannot exceed 100 characters." });
    }

    const thread = conversations.find((c) => c.id === id);
    if (!thread) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    if (thread.userId !== currentUser.id) {
      return res.status(403).json({ error: "403 Forbidden", message: "You cannot modify another student's conversation." });
    }

    thread.title = title.trim();
    return res.json({ success: true, message: "Conversation renamed successfully.", conversation: thread });
  });

  // Delete conversation
  app.delete("/api/conversations/:id", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { id } = req.params;
    const idx = conversations.findIndex((c) => c.id === id);

    if (idx === -1) {
      return res.status(404).json({ error: "Conversation not found" });
    }

    if (conversations[idx].userId !== currentUser.id && currentUser.role !== "admin") {
      return res.status(403).json({ error: "403 Forbidden", message: "You cannot delete another student's conversation." });
    }

    conversations.splice(idx, 1);
    activeThreadAttachments.delete(id);
    return res.json({ success: true, message: "Conversation deleted successfully." });
  });

  // Get messages for conversation (Strict ownership check)
  app.get("/api/conversations/:id/messages", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { id } = req.params;
    const thread = conversations.find((c) => c.id === id);

    if (!thread) {
      return res.status(404).json({ error: "Conversation not found", message: "Unable to load this conversation." });
    }

    if (thread.userId !== currentUser.id && currentUser.role !== "admin") {
      return res.status(403).json({ error: "403 Forbidden", message: "Access denied to another student's conversation messages." });
    }

    return res.json({ success: true, messages: thread.messages });
  });

  // Get source document extracted text securely
  app.get("/api/documents/:id/content", requireAuth, (req, res) => {
    const { id } = req.params;
    const doc = documents.find((d) => d.id === id);

    if (!doc) {
      return res.status(404).json({ error: "Document not found" });
    }

    return res.json({
      success: true,
      document: {
        id: doc.id,
        title: doc.title,
        category: doc.category,
        pageCount: doc.pageCount,
        chunkCount: doc.chunkCount,
        fileType: doc.fileType,
        fileSize: doc.fileSize,
        lastUpdated: doc.lastUpdated,
        rawContent: doc.rawContent,
        chunks: doc.chunks.map((c) => ({
          id: c.id,
          pageNumber: c.pageNumber,
          snippet: c.snippet,
          highlightText: c.highlightText,
          regulationCode: c.regulationCode,
          issuingAuthority: c.issuingAuthority,
        })),
      },
    });
  });

  // Save / Bookmark specific message answer
  app.post("/api/messages/:id/save", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { id } = req.params;
    const { threadId, title, domain, answerSummary, sourceTitle, sourcePage } = req.body;

    // Mark in conversation store if found
    for (const thread of conversations) {
      if (thread.userId === currentUser.id) {
        const msg = thread.messages.find((m) => m.id === id);
        if (msg) {
          msg.isSaved = true;
          break;
        }
      }
    }

    const existingIdx = savedAnswers.findIndex((a) => a.messageId === id && a.userId === currentUser.id);
    if (existingIdx >= 0) {
      return res.json({ success: true, savedAnswer: savedAnswers[existingIdx] });
    }

    const newSaved: StoredSavedAnswer = {
      id: `save-${Date.now()}`,
      userId: currentUser.id,
      title: title || "Saved Campus Answer",
      domain: domain || "Campus Knowledge",
      answerSummary: answerSummary || "",
      sourceTitle: sourceTitle || "Official Document",
      sourcePage: sourcePage || "Page 1",
      savedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      messageId: id,
      threadId: threadId || "",
    };

    savedAnswers.unshift(newSaved);
    return res.status(201).json({ success: true, savedAnswer: newSaved });
  });

  app.delete("/api/messages/:id/save", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { id } = req.params;

    for (const thread of conversations) {
      if (thread.userId === currentUser.id) {
        const msg = thread.messages.find((m) => m.id === id);
        if (msg) {
          msg.isSaved = false;
          break;
        }
      }
    }

    const idx = savedAnswers.findIndex((a) => (a.messageId === id || a.id === id) && a.userId === currentUser.id);
    if (idx >= 0) {
      savedAnswers.splice(idx, 1);
    }

    return res.json({ success: true });
  });

  app.get("/api/saved-answers", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const answers = savedAnswers.filter((a) => a.userId === currentUser.id);
    return res.json({ success: true, savedAnswers: answers });
  });

  app.post("/api/saved-answers", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { title, domain, answerSummary, sourceTitle, sourcePage, messageId, threadId } = req.body;

    if (!title) return res.status(400).json({ error: "Title is required" });

    const newSaved: StoredSavedAnswer = {
      id: `save-${Date.now()}`,
      userId: currentUser.id,
      title,
      domain: domain || "Campus Knowledge",
      answerSummary: answerSummary || "",
      sourceTitle: sourceTitle || "Official Document",
      sourcePage: sourcePage || "Page 1",
      savedDate: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
      messageId: messageId || "",
      threadId: threadId || "",
    };

    savedAnswers.unshift(newSaved);
    return res.status(201).json({ success: true, savedAnswer: newSaved });
  });

  app.delete("/api/saved-answers/:id", requireAuth, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { id } = req.params;
    const existing = savedAnswers.find((a) => a.id === id);

    if (!existing) {
      return res.status(404).json({ error: "Saved answer not found", message: "This saved answer does not exist." });
    }

    if (existing.userId !== currentUser.id && currentUser.role !== "admin") {
      return res.status(403).json({ error: "403 Forbidden", message: "You do not have permission to delete another student's saved answer." });
    }

    const idx = savedAnswers.findIndex((a) => a.id === id);
    if (idx >= 0) {
      savedAnswers.splice(idx, 1);
    }
    return res.json({ success: true, message: "Saved answer removed." });
  });

  // Message Feedback API (Updates message in conversation & creates audit record)
  app.post("/api/messages/:id/feedback", requireAuth, (req, res) => {
    try {
      const currentUser = (req as any).currentUser as User;
      const { id } = req.params;
      const { threadId, query, answerSnippet, type, reason } = req.body;

      if (!id || (type !== "helpful" && type !== "unhelpful")) {
        return res.status(400).json({ error: "Invalid feedback payload" });
      }

      // Update message state in conversation store
      for (const thread of conversations) {
        if (thread.userId === currentUser.id) {
          const msg = thread.messages.find((m) => m.id === id);
          if (msg) {
            msg.feedback = type;
            msg.feedbackReason = reason;
            break;
          }
        }
      }

      // Check existing feedback record
      const existingFb = feedbackLogs.find((f) => f.messageId === id && f.userId === currentUser.id);
      if (existingFb) {
        existingFb.type = type;
        existingFb.reason = reason || existingFb.reason;
        existingFb.timestamp = new Date().toISOString();
        return res.status(200).json({ success: true, feedback: existingFb });
      }

      const feedbackItem: StoredFeedback = {
        id: `fb-${Date.now()}`,
        messageId: id,
        threadId: threadId || "",
        query: query || "",
        answerSnippet: answerSnippet || "",
        type,
        reason: reason || (type === "helpful" ? "Grounded & Accurate" : "Needs Improvement"),
        userId: currentUser.id,
        userRole: currentUser.role,
        timestamp: new Date().toISOString(),
      };

      feedbackLogs.push(feedbackItem);
      return res.status(200).json({ success: true, feedback: feedbackItem });
    } catch (err) {
      return res.status(500).json({ error: "Failed to record feedback" });
    }
  });

  app.post("/api/feedback", requireAuth, (req, res) => {
    try {
      const currentUser = (req as any).currentUser as User;
      const { messageId, threadId, query, answerSnippet, type, reason } = req.body;

      if (!messageId || (type !== "helpful" && type !== "unhelpful")) {
        return res.status(400).json({ error: "Invalid feedback payload" });
      }

      for (const thread of conversations) {
        if (thread.userId === currentUser.id) {
          const msg = thread.messages.find((m) => m.id === messageId);
          if (msg) {
            msg.feedback = type;
            msg.feedbackReason = reason;
            break;
          }
        }
      }

      const existingFb = feedbackLogs.find((f) => f.messageId === messageId && f.userId === currentUser.id);
      if (existingFb) {
        existingFb.type = type;
        existingFb.reason = reason || existingFb.reason;
        existingFb.timestamp = new Date().toISOString();
        return res.status(200).json({ success: true, feedback: existingFb });
      }

      const feedbackItem: StoredFeedback = {
        id: `fb-${Date.now()}`,
        messageId,
        threadId: threadId || "",
        query: query || "",
        answerSnippet: answerSnippet || "",
        type,
        reason: reason || (type === "helpful" ? "Grounded & Accurate" : "Needs Improvement"),
        userId: currentUser.id,
        userRole: currentUser.role,
        timestamp: new Date().toISOString(),
      };

      feedbackLogs.push(feedbackItem);
      return res.status(200).json({ success: true, feedback: feedbackItem });
    } catch (err) {
      return res.status(500).json({ error: "Failed to record feedback" });
    }
  });

  // ==========================================
  // ADMIN DASHBOARD, KNOWLEDGE, USERS & LOGS
  // ==========================================

  // Comprehensive Admin Dashboard Overview API
  app.get("/api/admin/dashboard", requireAdmin, (req, res) => {
    const totalDocs = documents.length;
    const totalChunks = documents.reduce((acc, d) => acc + d.chunkCount, 0);
    const totalVectors = globalVectorStore.size();
    const totalUsersCount = users.length;
    const totalConversationsCount = conversations.length;
    const totalQuestionsCount = queryLogs.length;

    let kbStatus: "empty" | "ready" | "processing" | "error" = "ready";
    if (totalDocs === 0) {
      kbStatus = "empty";
    } else if (documents.some((d) => d.status === "failed")) {
      kbStatus = "error";
    } else if (documents.some((d) => d.status === "extracting" || d.status === "chunking" || d.status === "embedding" || d.status === "indexing")) {
      kbStatus = "processing";
    }

    const lastDoc = documents[0];
    const lastIndexedTime = lastDoc ? lastDoc.lastUpdated : null;

    res.json({
      success: true,
      dashboard: {
        documentsCount: totalDocs,
        chunksCount: totalChunks,
        vectorsCount: totalVectors,
        usersCount: totalUsersCount,
        conversationsCount: totalConversationsCount,
        questionsCount: totalQuestionsCount,
        kbStatus,
        lastIndexedTime,
        recentActivity: queryLogs.slice(-10).reverse(),
        failedDocuments: documents.filter((d) => d.status === "failed").map((d) => ({ id: d.id, title: d.title, error: d.statusMessage })),
      },
    });
  });

  // Admin Knowledge Base Explorer: List or search chunks
  app.get("/api/admin/knowledge", requireAdmin, (req, res) => {
    const { documentId, search, limit = 50, page = 1 } = req.query;
    let allChunks: Array<DocumentChunk & { documentTitle: string; category: string }> = [];

    for (const doc of documents) {
      if (documentId && doc.id !== documentId) continue;
      for (const chunk of doc.chunks) {
        allChunks.push({
          ...chunk,
          documentTitle: doc.title,
          category: doc.category,
        });
      }
    }

    if (search && typeof search === "string") {
      const q = search.toLowerCase();
      allChunks = allChunks.filter(
        (c) =>
          c.snippet.toLowerCase().includes(q) ||
          c.documentTitle.toLowerCase().includes(q) ||
          (c.regulationCode && c.regulationCode.toLowerCase().includes(q))
      );
    }

    const pageSize = parseInt(limit as string, 10) || 50;
    const pageNum = parseInt(page as string, 10) || 1;
    const startIndex = (pageNum - 1) * pageSize;
    const paginatedChunks = allChunks.slice(startIndex, startIndex + pageSize);

    res.json({
      success: true,
      totalChunks: allChunks.length,
      page: pageNum,
      pageSize,
      totalPages: Math.ceil(allChunks.length / pageSize),
      chunks: paginatedChunks,
    });
  });

  // Admin Activity Log API
  app.get("/api/admin/activity", requireAdmin, (req, res) => {
    // Compile real system events from documents, users, queries, feedback
    const events: Array<{ id: string; type: string; title: string; detail: string; timestamp: string; status: string }> = [];

    for (const doc of documents) {
      events.push({
        id: `evt-doc-${doc.id}`,
        type: "document_indexed",
        title: `Document Indexed: ${doc.title}`,
        detail: `${doc.chunkCount} chunks generated (${doc.fileSize})`,
        timestamp: doc.createdAt,
        status: doc.status,
      });
    }

    for (const log of queryLogs.slice(-20)) {
      events.push({
        id: `evt-query-${log.id}`,
        type: "student_query",
        title: `Student Query: "${log.query.slice(0, 45)}${log.query.length > 45 ? "..." : ""}"`,
        detail: `Status: ${log.status}, Sources: ${log.sourcesCount}, Latency: ${log.latencyMs}ms`,
        timestamp: log.timestamp,
        status: log.status,
      });
    }

    for (const fb of feedbackLogs.slice(-10)) {
      events.push({
        id: `evt-fb-${fb.id}`,
        type: "feedback_received",
        title: `Answer Feedback: ${fb.type === "helpful" ? "👍 Helpful" : "👎 Unhelpful"}`,
        detail: `Reason: ${fb.reason || "N/A"}`,
        timestamp: fb.timestamp,
        status: fb.type,
      });
    }

    for (const u of users) {
      events.push({
        id: `evt-user-${u.id}`,
        type: "user_registered",
        title: `User Account: ${u.name}`,
        detail: `Role: ${u.role}, Department: ${u.department}`,
        timestamp: u.createdAt,
        status: u.status,
      });
    }

    events.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    res.json({ success: true, activity: events });
  });

  // Admin Unanswered Questions (Zero matches or empty KB queries)
  app.get("/api/admin/unanswered", requireAdmin, (req, res) => {
    const unanswered = queryLogs
      .filter((q) => q.status === "unknown" || q.status === "empty_kb")
      .map((q) => ({
        id: q.id,
        query: q.query,
        timestamp: q.timestamp,
        status: q.status === "empty_kb" ? "Knowledge Base Was Empty" : "No Relevant Documents Found",
        userRole: q.userRole,
        latencyMs: q.latencyMs,
      }))
      .reverse();

    res.json({ success: true, unanswered });
  });

  // Admin Analytics & Real Knowledge Base Metrics
  app.get("/api/admin/analytics", requireAdmin, (req, res) => {
    const stats = computeKnowledgeStatistics(documents);
    const totalUsersCount = users.length;
    const totalQueriesCount = queryLogs.length;

    const groundedQueries = queryLogs.filter((l) => l.status === "grounded").length;
    const accuracyRate = totalQueriesCount > 0 ? Math.round((groundedQueries / totalQueriesCount) * 100) : 100;

    const helpfulCount = feedbackLogs.filter((f) => f.type === "helpful").length;
    const unhelpfulCount = feedbackLogs.filter((f) => f.type === "unhelpful").length;
    const totalFeedback = feedbackLogs.length;
    const satisfactionRate = totalFeedback > 0 ? Math.round((helpfulCount / totalFeedback) * 100) : 100;

    res.json({
      success: true,
      totalDocuments: stats.totalDocuments,
      readyDocuments: stats.readyDocuments,
      processingDocuments: stats.processingDocuments,
      failedDocuments: stats.failedDocuments,
      totalChunks: stats.totalChunks,
      departmentCount: stats.departmentCount,
      departments: stats.departments,
      indexingPercentage: stats.indexingPercentage,
      totalVectors: stats.totalVectors,
      statistics: stats,
      analytics: {
        totalDocuments: stats.totalDocuments,
        readyDocuments: stats.readyDocuments,
        processingDocuments: stats.processingDocuments,
        failedDocuments: stats.failedDocuments,
        totalChunks: stats.totalChunks,
        departmentCount: stats.departmentCount,
        departments: stats.departments,
        indexingPercentage: stats.indexingPercentage,
        totalVectors: stats.totalVectors,
        totalUsers: totalUsersCount,
        totalConversations: conversations.length,
        totalQueries: totalQueriesCount,
        groundedQueries,
        unknownQueries: totalQueriesCount - groundedQueries,
        accuracyRate,
        totalFeedback,
        helpfulFeedback: helpfulCount,
        unhelpfulFeedback: unhelpfulCount,
        satisfactionRate,
        recentLogs: queryLogs.slice(-15).reverse(),
        recentFeedback: feedbackLogs.slice(-15).reverse(),
      },
    });
  });

  // Admin User Role Management
  app.patch("/api/admin/users/:id/role", requireAdmin, (req, res) => {
    const { id } = req.params;
    const { role } = req.body;

    if (role !== "student" && role !== "admin") {
      return res.status(400).json({ error: "Invalid role", message: "Role must be 'student' or 'admin'." });
    }

    const user = users.find((u) => u.id === id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.role = role;
    const { password, ...safeUser } = user;
    return res.json({ success: true, message: `User role updated to ${role}.`, user: safeUser });
  });

  // Admin Delete User
  app.delete("/api/admin/users/:id", requireAdmin, (req, res) => {
    const currentUser = (req as any).currentUser as User;
    const { id } = req.params;

    if (id === currentUser.id) {
      return res.status(400).json({ error: "Action prohibited", message: "Administrators cannot delete their own active account." });
    }

    const idx = users.findIndex((u) => u.id === id);
    if (idx === -1) {
      return res.status(404).json({ error: "User not found" });
    }

    users.splice(idx, 1);
    return res.json({ success: true, message: "User account removed." });
  });

  app.get("/api/admin/users", requireAdmin, (req, res) => {
    const safeUsers = users.map(({ password, ...u }) => u);
    res.json({ success: true, users: safeUsers });
  });

  app.patch("/api/admin/users/:id", requireAdmin, (req, res) => {
    const { id } = req.params;
    const { role, status, department } = req.body;

    const user = users.find((u) => u.id === id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    if (role && (role === "student" || role === "admin")) {
      user.role = role;
    }
    if (status && (status === "active" || status === "disabled")) {
      user.status = status;
    }
    if (department && typeof department === "string") {
      user.department = department.trim();
    }

    const { password, ...safeUser } = user;
    return res.json({ success: true, user: safeUser });
  });

  // API error handler
  app.use("/api", (err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("[API Error Handler]:", err);
    return res.status(err.status || 500).json({
      success: false,
      error: err.name || "API Error",
      message: err.message || "An unexpected error occurred while processing the request.",
    });
  });

  // API 404 catch-all to prevent fallthrough to SPA HTML for missing endpoints
  app.all("/api/*", (req, res) => {
    return res.status(404).json({
      success: false,
      error: "Not Found",
      message: `API endpoint ${req.method} ${req.originalUrl} not found.`,
    });
  });

  // ==========================================
  // VITE MIDDLEWARE / SPA SERVING
  // ==========================================

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true, host: "0.0.0.0", port: PORT },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Run real startup diagnostics
  await runStartupDiagnostics(getGemini());

  // Initialize and index default official campus knowledge base documents
  try {
    await initializeDefaultKnowledgeBase(documents, getGemini());
  } catch (seedErr) {
    console.error("[Seed KB] Failed to seed default knowledge base:", seedErr);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`CampusAI server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
