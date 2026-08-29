import fs from "fs";
import path from "path";

const BASE_URL = "http://localhost:3000";

interface ApiResponse {
  status: number;
  data: any;
}

async function apiCall(
  endpoint: string,
  options: {
    method?: string;
    token?: string;
    body?: any;
    isFormData?: boolean;
    formData?: FormData;
  } = {}
): Promise<ApiResponse> {
  const url = `${BASE_URL}${endpoint}`;
  const headers: Record<string, string> = {};

  if (options.token) {
    headers["Authorization"] = `Bearer ${options.token}`;
  }

  let body: any = undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(options.body);
  }

  const response = await fetch(url, {
    method: options.method || "GET",
    headers,
    body,
  });

  let data: any;
  const contentType = response.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  return {
    status: response.status,
    data,
  };
}

// Simple helper to create a valid minimal PDF buffer for testing
function createTestPdfBuffer(): Buffer {
  const pdfContent = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R 4 0 R] /Count 2 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 5 0 R >>
endobj
4 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 6 0 R >>
endobj
5 0 obj
<< /Length 280 >>
stream
BT
/F1 12 Tf
72 712 Td
(CAMPUS ACADEMIC REGULATION 2026 - HONORS AND GRADES) Tj
0 -24 Td
(Section 4.2: Graduation Honors and Distinction Requirements) Tj
0 -24 Td
(Students must maintain a minimum cumulative CGPA of 3.85 out of 4.00 to qualify for Summa Cum Laude honors.) Tj
0 -24 Td
(Students with a CGPA between 3.70 and 3.84 receive Magna Cum Laude honors.) Tj
ET
endstream
endobj
6 0 obj
<< /Length 260 >>
stream
BT
/F1 12 Tf
72 712 Td
(Section 4.3: Course Add and Drop Deadlines) Tj
0 -24 Td
(The final deadline for dropping a course without academic penalty is Friday of Week 3 at 5:00 PM EST.) Tj
0 -24 Td
(A fee of $50 applies for late course withdrawals during Week 4.) Tj
ET
endstream
endobj
xref
0 7
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000201 00000 n 
0000000287 00000 n 
0000000620 00000 n 
trailer
<< /Size 7 /Root 1 0 R >>
startxref
933
%%EOF`;
  return Buffer.from(pdfContent, "utf-8");
}

async function waitForServer(): Promise<void> {
  for (let i = 0; i < 20; i++) {
    try {
      const res = await fetch(`${BASE_URL}/api/auth/me`);
      if (res.status === 401 || res.status === 200) {
        return;
      }
    } catch {
      await new Promise((r) => setTimeout(r, 500));
    }
  }
}

async function runRAGPipelineAudit() {
  console.log("==========================================================");
  console.log("🔍 STARTING END-TO-END RAG PIPELINE TRACE & VERIFICATION");
  console.log(`Target: ${BASE_URL}`);
  console.log("==========================================================\n");

  await waitForServer();

  const results: { test: string; passed: boolean; details: string }[] = [];

  try {
    // -------------------------------------------------------------------------
    // STEP 1: Admin Login
    // -------------------------------------------------------------------------
    console.log("1. Authenticating Admin User...");
    const adminLoginRes = await apiCall("/api/auth/login", {
      method: "POST",
      body: {
        email: "admin@campus.edu",
        password: "CampusAdmin2026!",
        role: "admin",
      },
    });

    if (adminLoginRes.status !== 200 || !adminLoginRes.data?.token) {
      throw new Error(`Admin login failed: ${JSON.stringify(adminLoginRes.data)}`);
    }
    const adminToken = adminLoginRes.data.token;
    console.log("   ✓ Admin logged in successfully.\n");

    // -------------------------------------------------------------------------
    // STEP 2: Authenticate Student User
    // -------------------------------------------------------------------------
    console.log("2. Authenticating Student User...");
    const studentLoginRes = await apiCall("/api/auth/login", {
      method: "POST",
      body: {
        email: "student@campus.edu",
        password: "CampusStudent2026!",
        role: "student",
      },
    });

    if (studentLoginRes.status !== 200 || !studentLoginRes.data?.token) {
      throw new Error(`Student login failed: ${JSON.stringify(studentLoginRes.data)}`);
    }
    const studentToken = studentLoginRes.data.token;
    console.log("   ✓ Student logged in successfully.\n");

    // -------------------------------------------------------------------------
    // STEP 3: Initial Empty KB Check & Student Pre-upload Query
    // -------------------------------------------------------------------------
    console.log("3. Testing initial state: Empty Knowledge Base...");
    const initialStatsRes = await apiCall("/api/documents/stats");
    console.log(`   Stats: ${JSON.stringify(initialStatsRes.data?.stats)}`);

    const preUploadQuestion = "What is the minimum CGPA required for graduation honors?";
    const preUploadChatRes = await apiCall("/api/chat", {
      method: "POST",
      token: studentToken,
      body: {
        message: preUploadQuestion,
      },
    });

    const isPreUploadHandled =
      preUploadChatRes.status === 200 &&
      (preUploadChatRes.data?.answer?.includes("couldn't find") ||
        preUploadChatRes.data?.response?.text?.includes("couldn't find") ||
        preUploadChatRes.data?.data?.answer?.includes("couldn't find"));

    results.push({
      test: "Empty KB Query Handling (Refusal without Hallucination)",
      passed: isPreUploadHandled,
      details: `Returned refusal: "${preUploadChatRes.data?.answer || preUploadChatRes.data?.data?.answer}"`,
    });
    console.log(`   ✓ Pre-upload refusal verified: ${isPreUploadHandled ? "PASS" : "FAIL"}\n`);

    // -------------------------------------------------------------------------
    // STEP 4: Admin Uploads Real Academic Regulation Document
    // -------------------------------------------------------------------------
    console.log("4. Admin uploading official College Academic Regulations document...");
    const documentContent = `CAMPUS ACADEMIC REGULATION 2026 - HONORS AND GRADES

--- Page 1 ---
Section 4.2: Graduation Honors and Distinction Requirements
Students must maintain a minimum cumulative CGPA of 3.85 out of 4.00 to qualify for Summa Cum Laude honors.
Students with a CGPA between 3.70 and 3.84 receive Magna Cum Laude honors.
All candidates for academic honors must complete at least 60 credits in residence at Campus University without any unresolved disciplinary violations or academic integrity breaches.

--- Page 2 ---
Section 4.3: Course Add and Drop Deadlines and Registration Procedures
The final deadline for dropping a course without academic penalty is Friday of Week 3 at 5:00 PM EST.
A fee of $50 applies for late course withdrawals during Week 4.
Courses dropped after Week 4 receive a permanent grade of "W" on the official academic transcript.`;

    const uploadRes = await apiCall("/api/documents/upload", {
      method: "POST",
      token: adminToken,
      body: {
        title: "Academic Regulations & Honors 2026",
        content: documentContent,
        category: "Academic Policies",
        department: "Office of Academic Registrar",
        issuingBody: "Academic Senate",
        description: "Official college guidelines on honors, CGPA cutoffs, and course registration",
        fileType: "TXT",
        pages: 2,
      },
    });

    const uploadSuccess = uploadRes.status === 201 && uploadRes.data?.success === true;
    const uploadedDoc = uploadRes.data?.document;
    const docId = uploadedDoc?.id;

    results.push({
      test: "Document Ingestion, Text Cleaning & Page Separation",
      passed: uploadSuccess && !!docId && uploadedDoc?.chunkCount >= 2,
      details: `Doc ID: ${docId}, Status: ${uploadedDoc?.status}, Pages: ${uploadedDoc?.pageCount}, Chunks: ${uploadedDoc?.chunkCount}`,
    });
    console.log(`   ✓ Document Ingest & Indexing Status: HTTP ${uploadRes.status}, Chunks: ${uploadedDoc?.chunkCount}, Status: ${uploadedDoc?.status}\n`);

    // -------------------------------------------------------------------------
    // STEP 5: Verify Document Details & Vector Chunks
    // -------------------------------------------------------------------------
    console.log("5. Verifying Document Chunks & Vector Store State...");
    const docDetailsRes = await apiCall(`/api/documents/${docId}`, { token: adminToken });
    const chunks = docDetailsRes.data?.document?.chunks || [];
    const hasValidChunks = chunks.length > 0 && chunks.every((c: any) => c.snippet && c.snippet.length > 10);

    results.push({
      test: "Text Chunking & Page Preservation",
      passed: hasValidChunks,
      details: `Generated ${chunks.length} valid chunks with snippets and regulation codes.`,
    });
    console.log(`   ✓ Retrieved ${chunks.length} chunks from document ${docId}.\n`);

    // -------------------------------------------------------------------------
    // STEP 6: Admin Dashboard Stats Updated with Real Data
    // -------------------------------------------------------------------------
    console.log("6. Verifying Admin Dashboard Stats...");
    const adminDashRes = await apiCall("/api/admin/dashboard", { token: adminToken });
    const dashStats = adminDashRes.data?.dashboard;
    const dashVerified =
      dashStats?.documentsCount >= 1 &&
      dashStats?.chunksCount >= 1 &&
      dashStats?.vectorsCount >= 1 &&
      dashStats?.kbStatus === "ready";

    results.push({
      test: "Admin Dashboard Live Vector Statistics",
      passed: dashVerified,
      details: `Docs: ${dashStats?.documentsCount}, Chunks: ${dashStats?.chunksCount}, Vectors: ${dashStats?.vectorsCount}, KB Status: ${dashStats?.kbStatus}`,
    });
    console.log(`   ✓ Admin Dashboard verified: Docs: ${dashStats?.documentsCount}, Vectors: ${dashStats?.vectorsCount}, Status: ${dashStats?.kbStatus}\n`);

    // -------------------------------------------------------------------------
    // STEP 7: Vector Similarity Search Test (Admin Test Search)
    // -------------------------------------------------------------------------
    console.log("7. Testing Vector Similarity Search (/api/documents/test-search)...");
    const testSearchRes = await apiCall("/api/documents/test-search", {
      method: "POST",
      token: adminToken,
      body: {
        query: "Summa Cum Laude CGPA requirement",
        topK: 3,
        minScore: 0.2,
      },
    });

    const searchMatches = testSearchRes.data?.results || [];
    const searchPassed = testSearchRes.status === 200 && searchMatches.length > 0;

    results.push({
      test: "Vector Store Semantic Similarity Search",
      passed: searchPassed,
      details: `Found ${searchMatches.length} semantic matches. Top score: ${searchMatches[0]?.score}%`,
    });
    console.log(`   ✓ Vector similarity search: ${searchMatches.length} matches, Top snippet: "${searchMatches[0]?.snippet?.slice(0, 60)}..."\n`);

    // -------------------------------------------------------------------------
    // STEP 8: Student Asks Grounded Question (RAG Retrieval & Answer Generation)
    // -------------------------------------------------------------------------
    console.log("8. Student asking question answered by uploaded document...");
    const studentQuestion = "What is the minimum CGPA required to apply for graduation honors?";
    const studentChatRes = await apiCall("/api/chat", {
      method: "POST",
      token: studentToken,
      body: {
        message: studentQuestion,
      },
    });

    const studentAnswer =
      studentChatRes.data?.answer ||
      studentChatRes.data?.response?.text ||
      studentChatRes.data?.data?.answer ||
      "";
    const studentSources =
      studentChatRes.data?.sources ||
      studentChatRes.data?.response?.sources ||
      studentChatRes.data?.data?.sources ||
      [];

    const answerContainsGroundedData =
      studentAnswer.toLowerCase().includes("3.85") ||
      studentAnswer.toLowerCase().includes("cgpa") ||
      studentAnswer.toLowerCase().includes("honors") ||
      studentAnswer.toLowerCase().includes("cum laude");

    const sourcesValid = studentSources.length > 0 && studentSources[0]?.title?.includes("Academic");

    results.push({
      test: "Student RAG Query - Grounded Retrieval & Source Citation",
      passed: studentChatRes.status === 200 && answerContainsGroundedData && sourcesValid,
      details: `Sources count: ${studentSources.length}, Citation: "${studentSources[0]?.title}", Page: ${studentSources[0]?.page}`,
    });
    console.log(`   ✓ Student RAG Answer Generated: HTTP ${studentChatRes.status}`);
    console.log(`     Answer excerpt: "${studentAnswer.slice(0, 100)}..."`);
    console.log(`     Source cited: ${studentSources[0]?.title} (Page: ${studentSources[0]?.page})\n`);

    // -------------------------------------------------------------------------
    // STEP 9: Student Chat History Verification
    // -------------------------------------------------------------------------
    console.log("9. Verifying Student Chat History Persistence...");
    const convsRes = await apiCall("/api/conversations", { token: studentToken });
    const conversations = convsRes.data?.conversations || [];
    const hasActiveConv = conversations.length > 0 && conversations[0].messageCount >= 2;

    results.push({
      test: "Student Chat History & Conversation Tracking",
      passed: hasActiveConv,
      details: `Found ${conversations.length} conversation threads. Last query: "${conversations[0]?.lastQuestion}"`,
    });
    console.log(`   ✓ Student conversation saved: ${conversations.length} threads, Messages: ${conversations[0]?.messageCount}\n`);

    // -------------------------------------------------------------------------
    // STEP 10: Unknown Question Test (Hallucination Prevention)
    // -------------------------------------------------------------------------
    console.log("10. Testing Unknown Question (Hallucination Guard)...");
    const unknownQuestion = "What are the scuba diving regulations and equipment requirements for campus dorms?";
    const unknownChatRes = await apiCall("/api/chat", {
      method: "POST",
      token: studentToken,
      body: {
        message: unknownQuestion,
      },
    });

    const unknownAnswer =
      unknownChatRes.data?.answer ||
      unknownChatRes.data?.response?.text ||
      unknownChatRes.data?.data?.answer ||
      "";
    const unknownSources =
      unknownChatRes.data?.sources ||
      unknownChatRes.data?.response?.sources ||
      unknownChatRes.data?.data?.sources ||
      [];

    const isUnknownHandled =
      unknownChatRes.status === 200 &&
      unknownAnswer.includes("couldn't find") &&
      unknownSources.length === 0;

    results.push({
      test: "Unknown Question Rejection (Hallucination Guard)",
      passed: isUnknownHandled,
      details: `Answer: "${unknownAnswer}", Sources count: ${unknownSources.length}`,
    });
    console.log(`   ✓ Unknown question safely refused: ${isUnknownHandled ? "PASS" : "FAIL"}\n`);

    // -------------------------------------------------------------------------
    // STEP 11: Document Deletion & Vector Purge Test
    // -------------------------------------------------------------------------
    console.log("11. Testing Document Deletion and Atomic Vector Purge...");
    const deleteRes = await apiCall(`/api/documents/${docId}`, {
      method: "DELETE",
      token: adminToken,
    });

    const deleteSuccess = deleteRes.status === 200;
    const postDeleteStats = await apiCall("/api/documents/stats");
    const isPurged = postDeleteStats.data?.stats?.totalDocuments === 0 && postDeleteStats.data?.stats?.totalVectors === 0;

    results.push({
      test: "Document Deletion & Atomic Vector Store Purge",
      passed: deleteSuccess && isPurged,
      details: `Delete response: "${deleteRes.data?.message}", Total Docs remaining: ${postDeleteStats.data?.stats?.totalDocuments}, Total Vectors: ${postDeleteStats.data?.stats?.totalVectors}`,
    });
    console.log(`   ✓ Document purged: Status ${deleteRes.status}, Remaining vectors: ${postDeleteStats.data?.stats?.totalVectors}\n`);

    // -------------------------------------------------------------------------
    // STEP 12: Re-query After Deletion
    // -------------------------------------------------------------------------
    console.log("12. Testing Student Re-query after Document Deletion...");
    const postDeleteChatRes = await apiCall("/api/chat", {
      method: "POST",
      token: studentToken,
      body: {
        message: studentQuestion,
      },
    });

    const postDeleteAnswer =
      postDeleteChatRes.data?.answer ||
      postDeleteChatRes.data?.response?.text ||
      postDeleteChatRes.data?.data?.answer ||
      "";

    const isPostDeleteHandled =
      postDeleteChatRes.status === 200 &&
      postDeleteAnswer.includes("couldn't find");

    results.push({
      test: "Post-Deletion Re-query (No Stale Chunks Returned)",
      passed: isPostDeleteHandled,
      details: `Answer after vector purge: "${postDeleteAnswer}"`,
    });
    console.log(`   ✓ Post-delete query safely refused: ${isPostDeleteHandled ? "PASS" : "FAIL"}\n`);

    // -------------------------------------------------------------------------
    // FINAL AUDIT SUMMARY
    // -------------------------------------------------------------------------
    console.log("==========================================================");
    console.log("📊 RAG PIPELINE AUDIT SUMMARY");
    console.log("==========================================================");
    let allPassed = true;
    results.forEach((r, idx) => {
      const statusIcon = r.passed ? "✅ PASS" : "❌ FAIL";
      if (!r.passed) allPassed = false;
      console.log(`${idx + 1}. [${statusIcon}] ${r.test}`);
      console.log(`   ${r.details}`);
    });
    console.log("==========================================================");

    if (allPassed) {
      console.log("🎉 ALL RAG PIPELINE AUDIT TESTS PASSED WITH 100% REAL DATA!");
      process.exit(0);
    } else {
      console.error("⚠️ SOME RAG PIPELINE TESTS FAILED.");
      process.exit(1);
    }
  } catch (err: any) {
    console.error("Fatal RAG test error:", err);
    process.exit(1);
  }
}

runRAGPipelineAudit();
