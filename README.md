CampusAI – RAG-Based College Information Assistant 🤖🎓

CampusAI is an AI-powered college information assistant built using Retrieval-Augmented Generation (RAG). It helps students get accurate answers to college-related questions by retrieving relevant information from uploaded college documents before generating a response.

The system is designed to provide answers based on the college knowledge base instead of relying only on a general-purpose LLM.

🚀 Features
🤖 AI-Powered College Chatbot

Students can ask questions about:

Admissions
Courses
Departments
Academic rules
Examinations
Fees
Scholarships
Hostel
Campus facilities
Library
Placements
Internships
Student policies
Clubs
Events
🧠 RAG Pipeline

CampusAI uses a real Retrieval-Augmented Generation workflow:

College Documents
        ↓
Document Upload
        ↓
Text Extraction
        ↓
Text Chunking
        ↓
Embedding Generation
        ↓
Vector Database
        ↓
Semantic Similarity Search
        ↓
Relevant Context Retrieval
        ↓
LLM
        ↓
AI-Generated Answer
        +
Source References

⚠️ This project is not simply an LLM chatbot.
The answer generation is connected to a retrieval pipeline and knowledge base.

📄 Knowledge Base

Administrators can upload and manage college documents.

Supported knowledge base categories include:

Category	Description
🎓 Admissions	Admission procedures, eligibility and application information
📚 Academic & Exams	Academic rules, attendance and examination information
💰 Fees & Scholarships	Fee structures, scholarships and financial information
🏠 Hostel & Facilities	Hostel, campus facilities and student services
📖 Library	Library services, borrowing and resource information
💼 Placement & Internship	Career services, placements and internships
📜 Student Policies	Student rules, conduct and institutional policies
🎉 Clubs & Events	Student clubs, activities and events
👥 User Roles

CampusAI uses role-based access.

🎓 Student

Students can:

Access the college chatbot
Ask college-related questions
View AI-generated answers
View answer sources
Access their chat history
Select relevant knowledge base categories
Continue previous conversations

Students cannot:

Upload documents
Delete documents
Access the Admin Dashboard
Modify the knowledge base
Manage other users
🛡️ Admin

Administrators have full access to knowledge base management.

Admins can:

Upload documents
View all uploaded documents
Manage document categories
Update document metadata
Delete documents
Monitor processing status
View document chunk information
Check indexing status
Identify failed documents
Retry document processing
Manage the knowledge base
📤 Document Processing

When an administrator uploads a document, the system processes it through the following stages:

Uploaded
   ↓
Processing
   ↓
Text Extracted
   ↓
Chunks Created
   ↓
Embeddings Generated
   ↓
Stored in Vector Database
   ↓
Ready

The document should only receive the Ready status after successful indexing.

📊 Document Status

Each document can have one of the following statuses:

Status	Meaning
📤 Uploaded	File successfully received
⚙️ Processing	Document is being processed
🟢 Ready	Successfully indexed and searchable
🔴 Failed	Processing or indexing failed

If processing fails, the administrator should be able to see the relevant error information.

🔍 Semantic Search

When a student asks a question:

Student Question
        ↓
Question Embedding
        ↓
Vector Similarity Search
        ↓
Retrieve Relevant Chunks
        ↓
Build Context
        ↓
Send Context to LLM
        ↓
Generate Answer
        ↓
Display Sources

The chatbot searches for information based on semantic meaning, not only exact keywords.

📚 Source References

Every answer generated from the knowledge base should display its relevant source.

Example:

Question:
What is the admission process?

Answer:
Students should first review programme eligibility,
submit the required application information and documents,
and complete verification and confirmation procedures.

Sources Used:
📄 Admission Overview
📄 Application Procedure and Status

This helps students understand where the answer came from.

❓ Unknown Question Handling

If no relevant information is available in the knowledge base, CampusAI should clearly respond with something similar to:

“I couldn't find reliable information about this topic in the current college knowledge base. Please contact the appropriate college department or try another question.”

The system should not invent college-specific information.

💬 Chat History

CampusAI supports conversation context and history.

Students can:

View previous conversations
Continue previous chats
Start a new conversation
Maintain contextual follow-up questions

Example:

Student:
What is the admission process?

CampusAI:
Provides information about admission.

Student:
What documents are required?

CampusAI:
Understands that the follow-up question refers
to the admission process.
🏠 Home Page

The home page introduces CampusAI and provides information about the platform.

Main sections include:

Hero section
About CampusAI
How it works
RAG workflow overview
Knowledge base categories
Features
Student and Admin access
Login and Get Started actions

The home page does not require a live demo chatbot by default.

🌓 Theme Support

CampusAI supports:

☀️ Light Mode
🌙 Dark Mode

Users can switch themes based on preference.

🧑‍💻 Admin Dashboard

The Admin Dashboard provides complete knowledge base control.

Example information:

Total Documents
Ready Documents
Processing Documents
Failed Documents

Category Distribution

Recent Uploads
Document Activity

All values should be generated from real database records.

No fake or hardcoded statistics should be used.

📁 Admin Knowledge Base

Administrators can view documents grouped by category.

Example:

🎓 Admissions
   ├── Admission Overview
   ├── UG Eligibility Rules
   └── Application Procedure

📚 Academic & Exams
   ├── Academic Regulations
   ├── Attendance Policy
   └── Examination Regulations

🏠 Hostel & Facilities
   ├── Hostel Admission Guide
   └── Campus Facilities Guide

The system should display only real uploaded documents.

🧪 RAG Verification

The system should be tested using a real document.

Example:

Upload
Admission Overview.pdf
Processing
PDF Uploaded
↓
Text Extracted
↓
Chunks Created
↓
Embeddings Generated
↓
Vectors Stored
↓
Status: Ready
Student Test

Question:

What is the admission process?

Expected result:

Relevant document chunks retrieved
↓
LLM receives retrieved context
↓
Grounded answer generated
↓
Source displayed
🛠️ Core Technology Stack

The project can be implemented using technologies such as:

Frontend
React
TypeScript
Tailwind CSS
Backend
Node.js
Express
AI
LLM API
Embedding Model
Database
PostgreSQL / MongoDB
Vector Database
Pinecone
Chroma
Supabase Vector
Other compatible vector database
Document Processing
PDF text extraction
Document chunking
OCR for scanned documents
📂 Project Structure
CampusAI-RAG-College-Chatbot/
│
├── frontend/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── utils/
│
├── backend/
│   ├── routes/
│   ├── controllers/
│   ├── services/
│   ├── models/
│   ├── middleware/
│   └── utils/
│
├── rag/
│   ├── document-processing/
│   ├── chunking/
│   ├── embeddings/
│   ├── retrieval/
│   └── vector-store/
│
├── documents/
│   ├── admissions/
│   ├── academic/
│   ├── hostel/
│   └── clubs/
│
├── README.md
└── package.json
🔐 Authentication

CampusAI supports authenticated access.

The system should provide:

User Login
    ↓
Authentication
    ↓
Role Verification
    ↓
Student Dashboard
       OR
Admin Dashboard

Role-based access ensures that students cannot access administrative functionality.

🎯 Project Goals

The main goal of CampusAI is to build a useful and realistic college information system that demonstrates:

Retrieval-Augmented Generation
Document processing
Text chunking
Embedding generation
Vector search
Semantic retrieval
LLM integration
Full-stack development
Role-based access
Knowledge base management
🚀 Future Enhancements

Possible future improvements include:

🌐 Multilingual chatbot
🎙️ Voice input
🔊 Voice responses
📄 OCR for scanned documents
🔎 Hybrid keyword and semantic search
🎯 Document re-ranking
📊 Confidence scores
👍👎 Answer feedback
📈 Admin analytics
❓ AI-generated FAQs
⚡ Streaming AI responses
📤 Conversation export
🗂️ Multiple knowledge bases
🏢 Department-wise knowledge bases
📝 Automatic document summarization
📊 Current Knowledge Base Progress
Category	Documents
🎓 Admissions	6
📚 Academic & Exams	7
🎉 Clubs & Events	9
🏠 Hostel & Facilities	9
💰 Fees & Scholarships	Pending
📖 Library	Pending
💼 Placement & Internship	Pending
📜 Student Policies	Pending
📌 Important Principle
No Retrieval
      ↓
No College-Specific Answer

CampusAI should prioritize information retrieved from the official uploaded knowledge base.

If reliable information cannot be found, the system should clearly say so instead of generating unsupported college information.


## 🏆 Workshop Project

This project was developed as part of the **NxtWave Workshop Project**.

### 👨‍💻 Developed By
**Devanath N**

### 🚀 Workshop
**NxtWave**

This project demonstrates the implementation of a **RAG-Based College Information Assistant**, including document processing, embeddings, vector search, semantic retrieval, AI-generated responses, source references, authentication, and role-based access.

---

⭐ **CampusAI – RAG-Based College Information Assistant**  
🎓 **NxtWave Workshop Project**  
👨‍💻 **Developed and completed by Devanath N**
