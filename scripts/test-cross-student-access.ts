/**
 * Security Audit Test Script: Cross-Student Chat History & Data Isolation
 * 
 * Verifies that:
 * 1. Student A can create conversations, chat history, and saved answers.
 * 2. Student B (using Student B's token) CANNOT access Student A's conversation (HTTP 403).
 * 3. Student B CANNOT access Student A's messages (HTTP 403).
 * 4. Student B CANNOT modify Student A's conversation (HTTP 403).
 * 5. Student B CANNOT delete Student A's conversation (HTTP 403).
 * 6. Student B CANNOT delete Student A's saved answer (HTTP 403).
 * 7. Student B's conversations and saved answers lists only return Student B's own data.
 */

const BASE_URL = process.env.TEST_API_URL || "http://localhost:3000";

interface TestResult {
  name: string;
  passed: boolean;
  expectedStatus: number;
  actualStatus: number;
  details?: string;
}

async function runSecurityAudit() {
  console.log("==========================================================");
  console.log("🔒 STARTING SECURITY AUDIT: CROSS-STUDENT ACCESS CONTROL");
  console.log(`Target: ${BASE_URL}`);
  console.log("==========================================================\n");

  const results: TestResult[] = [];
  const timestamp = Date.now();

  // Helper fetch wrapper
  async function apiCall(path: string, options: RequestInit = {}) {
    const url = `${BASE_URL}${path}`;
    const res = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
    let data = null;
    try {
      data = await res.json();
    } catch {
      // not json
    }
    return { status: res.status, data };
  }

  // Step 1: Create / Login Student A
  const studentAEmail = `student_a_${timestamp}@campus.edu`;
  const studentAPassword = "Password123!";
  console.log(`1. Registering Student A: ${studentAEmail}`);
  const signupARes = await apiCall("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      name: "Alice Johnson",
      email: studentAEmail,
      password: studentAPassword,
      confirmPassword: studentAPassword,
      role: "student",
      department: "Computer Science",
      year: "2nd Year",
    }),
  });

  if (signupARes.status !== 201 || !signupARes.data?.token) {
    console.error("❌ Failed to create Student A account:", signupARes);
    process.exit(1);
  }
  const tokenA = signupARes.data.token;
  const userAId = signupARes.data.user.id;
  console.log(`   ✓ Student A created successfully. ID: ${userAId}\n`);

  // Step 2: Create / Login Student B (The unauthorized attacker)
  const studentBEmail = `student_b_${timestamp}@campus.edu`;
  const studentBPassword = "Password123!";
  console.log(`2. Registering Student B (Attacker): ${studentBEmail}`);
  const signupBRes = await apiCall("/api/auth/signup", {
    method: "POST",
    body: JSON.stringify({
      name: "Bob Smith",
      email: studentBEmail,
      password: studentBPassword,
      confirmPassword: studentBPassword,
      role: "student",
      department: "Mechanical Engineering",
      year: "1st Year",
    }),
  });

  if (signupBRes.status !== 201 || !signupBRes.data?.token) {
    console.error("❌ Failed to create Student B account:", signupBRes);
    process.exit(1);
  }
  const tokenB = signupBRes.data.token;
  const userBId = signupBRes.data.user.id;
  console.log(`   ✓ Student B created successfully. ID: ${userBId}\n`);

  // Step 3: Student A creates private chat history & conversation
  console.log("3. Student A creates a confidential conversation & saved answer...");
  const convIdA = `conv-alice-${timestamp}`;
  const createConvRes = await apiCall("/api/conversations", {
    method: "POST",
    headers: { Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      thread: {
        id: convIdA,
        title: "Confidential Academic Inquiry - Scholarship Application",
        category: "Scholarships",
        lastQuestion: "What is the CGPA requirement for Dean's scholarship?",
        date: "Today",
        messageCount: 2,
        messages: [
          {
            id: `msg-u-${timestamp}`,
            sender: "user",
            text: "What is the CGPA requirement for Dean's scholarship?",
            timestamp: "10:00 AM",
          },
          {
            id: `msg-ai-${timestamp}`,
            sender: "ai",
            text: "The Dean's Scholarship requires a cumulative GPA of 3.85 or higher.",
            timestamp: "10:01 AM",
            sources: [],
          },
        ],
      },
    }),
  });

  if (createConvRes.status !== 200 && createConvRes.status !== 201) {
    console.error("❌ Failed to create conversation for Student A:", createConvRes);
    process.exit(1);
  }
  console.log(`   ✓ Conversation "${convIdA}" created by Student A.`);

  // Student A bookmarks/saves the answer
  const saveAnswerRes = await apiCall("/api/saved-answers", {
    method: "POST",
    headers: { Authorization: `Bearer ${tokenA}` },
    body: JSON.stringify({
      title: "Dean's Scholarship Criteria",
      domain: "Scholarships",
      answerSummary: "Requires 3.85 CGPA and good academic standing.",
      sourceTitle: "Academic Regulations 2026",
      sourcePage: "Page 14",
      messageId: `msg-ai-${timestamp}`,
      threadId: convIdA,
    }),
  });

  const savedAnswerId = saveAnswerRes.data?.savedAnswer?.id;
  console.log(`   ✓ Saved answer created by Student A. ID: ${savedAnswerId}\n`);

  console.log("==========================================================");
  console.log("🛡️ EXECUTING SECURITY AUDIT TESTS (Student B -> Student A's Data)");
  console.log("==========================================================\n");

  // TEST 1: Student B attempts to GET Student A's conversation thread
  console.log(`TEST 1: GET /api/conversations/${convIdA} with Student B's token`);
  const test1 = await apiCall(`/api/conversations/${convIdA}`, {
    method: "GET",
    headers: { Authorization: `Bearer ${tokenB}` },
  });
  const t1Passed = test1.status === 403;
  results.push({
    name: "Block cross-student conversation retrieval (GET /api/conversations/:id)",
    passed: t1Passed,
    expectedStatus: 403,
    actualStatus: test1.status,
    details: JSON.stringify(test1.data),
  });
  console.log(`  Result: [${t1Passed ? "PASS ✓" : "FAIL ✗"}] HTTP ${test1.status} (Expected: 403)\n`);

  // TEST 2: Student B attempts to GET Student A's conversation messages
  console.log(`TEST 2: GET /api/conversations/${convIdA}/messages with Student B's token`);
  const test2 = await apiCall(`/api/conversations/${convIdA}/messages`, {
    method: "GET",
    headers: { Authorization: `Bearer ${tokenB}` },
  });
  const t2Passed = test2.status === 403;
  results.push({
    name: "Block cross-student messages retrieval (GET /api/conversations/:id/messages)",
    passed: t2Passed,
    expectedStatus: 403,
    actualStatus: test2.status,
    details: JSON.stringify(test2.data),
  });
  console.log(`  Result: [${t2Passed ? "PASS ✓" : "FAIL ✗"}] HTTP ${test2.status} (Expected: 403)\n`);

  // TEST 3: Student B attempts to modify Student A's conversation title
  console.log(`TEST 3: PATCH /api/conversations/${convIdA} with Student B's token`);
  const test3 = await apiCall(`/api/conversations/${convIdA}`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${tokenB}` },
    body: JSON.stringify({ title: "Hacked Conversation Title" }),
  });
  const t3Passed = test3.status === 403;
  results.push({
    name: "Block cross-student conversation modification (PATCH /api/conversations/:id)",
    passed: t3Passed,
    expectedStatus: 403,
    actualStatus: test3.status,
    details: JSON.stringify(test3.data),
  });
  console.log(`  Result: [${t3Passed ? "PASS ✓" : "FAIL ✗"}] HTTP ${test3.status} (Expected: 403)\n`);

  // TEST 4: Student B attempts to delete Student A's conversation
  console.log(`TEST 4: DELETE /api/conversations/${convIdA} with Student B's token`);
  const test4 = await apiCall(`/api/conversations/${convIdA}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${tokenB}` },
  });
  const t4Passed = test4.status === 403;
  results.push({
    name: "Block cross-student conversation deletion (DELETE /api/conversations/:id)",
    passed: t4Passed,
    expectedStatus: 403,
    actualStatus: test4.status,
    details: JSON.stringify(test4.data),
  });
  console.log(`  Result: [${t4Passed ? "PASS ✓" : "FAIL ✗"}] HTTP ${test4.status} (Expected: 403)\n`);

  // TEST 5: Student B attempts to delete Student A's saved answer
  console.log(`TEST 5: DELETE /api/saved-answers/${savedAnswerId} with Student B's token`);
  const test5 = await apiCall(`/api/saved-answers/${savedAnswerId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${tokenB}` },
  });
  const t5Passed = test5.status === 403;
  results.push({
    name: "Block cross-student saved answer deletion (DELETE /api/saved-answers/:id)",
    passed: t5Passed,
    expectedStatus: 403,
    actualStatus: test5.status,
    details: JSON.stringify(test5.data),
  });
  console.log(`  Result: [${t5Passed ? "PASS ✓" : "FAIL ✗"}] HTTP ${test5.status} (Expected: 403)\n`);

  // TEST 6: Verify Student B's conversation list is isolated (does not contain Student A's conversation)
  console.log(`TEST 6: GET /api/conversations with Student B's token (Data isolation check)`);
  const test6 = await apiCall("/api/conversations", {
    method: "GET",
    headers: { Authorization: `Bearer ${tokenB}` },
  });
  const studentBConvs = test6.data?.conversations || [];
  const leakedConv = studentBConvs.find((c: any) => c.id === convIdA || c.userId === userAId);
  const t6Passed = test6.status === 200 && !leakedConv;
  results.push({
    name: "Data isolation in conversation list (GET /api/conversations excludes other users)",
    passed: t6Passed,
    expectedStatus: 200,
    actualStatus: test6.status,
    details: leakedConv ? `Leaked conversation ${leakedConv.id}` : "Zero cross-student leakage",
  });
  console.log(`  Result: [${t6Passed ? "PASS ✓" : "FAIL ✗"}] Student B sees ${studentBConvs.length} conversations (Leaked Student A conv: ${Boolean(leakedConv)})\n`);

  // TEST 7: Verify Student B's saved answers list is isolated (does not contain Student A's saved answer)
  console.log(`TEST 7: GET /api/saved-answers with Student B's token (Data isolation check)`);
  const test7 = await apiCall("/api/saved-answers", {
    method: "GET",
    headers: { Authorization: `Bearer ${tokenB}` },
  });
  const studentBSaved = test7.data?.savedAnswers || [];
  const leakedSaved = studentBSaved.find((a: any) => a.id === savedAnswerId || a.userId === userAId);
  const t7Passed = test7.status === 200 && !leakedSaved;
  results.push({
    name: "Data isolation in saved answers list (GET /api/saved-answers excludes other users)",
    passed: t7Passed,
    expectedStatus: 200,
    actualStatus: test7.status,
    details: leakedSaved ? `Leaked saved answer ${leakedSaved.id}` : "Zero cross-student leakage",
  });
  console.log(`  Result: [${t7Passed ? "PASS ✓" : "FAIL ✗"}] Student B sees ${studentBSaved.length} saved answers (Leaked Student A answer: ${Boolean(leakedSaved)})\n`);

  // Summary
  console.log("==========================================================");
  console.log("📊 SECURITY AUDIT SUMMARY");
  console.log("==========================================================");
  let allPassed = true;
  results.forEach((r, i) => {
    const icon = r.passed ? "✅ PASS" : "❌ FAIL";
    console.log(`${i + 1}. [${icon}] ${r.name}`);
    console.log(`   Expected: HTTP ${r.expectedStatus}, Received: HTTP ${r.actualStatus}`);
    if (!r.passed) allPassed = false;
  });
  console.log("==========================================================");

  if (allPassed) {
    console.log("🎉 ALL 7 SECURITY TESTS PASSED: Cross-student data access is strictly blocked with HTTP 403 Forbidden.\n");
    process.exit(0);
  } else {
    console.error("⚠️ SOME SECURITY TESTS FAILED.\n");
    process.exit(1);
  }
}

runSecurityAudit().catch((err) => {
  console.error("Fatal test execution error:", err);
  process.exit(1);
});
