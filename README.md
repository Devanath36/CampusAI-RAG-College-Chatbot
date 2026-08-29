CampusAI – RAG-Based College Information Assistant 🎓🤖

NxtWave Workshop Project
Developed and completed by Devanath N

CampusAI is an AI-powered college information assistant built using Retrieval-Augmented Generation (RAG). It helps students find accurate college-related information by retrieving relevant content from uploaded college documents before generating an AI-powered response.

Unlike a basic chatbot that directly sends questions to an LLM, CampusAI follows a complete document retrieval and semantic search pipeline. Answers are generated using relevant information retrieved from the college knowledge base and include source references whenever available.

🚀 Project Overview

CampusAI is designed to provide students with a single platform to ask questions related to college information.

Students can ask about:

Admissions
Academic regulations
Courses and departments
Examinations
Attendance
Fees and scholarships
Hostel and facilities
Library services
Placements and internships
Student policies
Clubs and events

The system retrieves relevant information from uploaded documents and uses that context to generate a grounded response.

🧠 RAG Architecture

The core of CampusAI is its Retrieval-Augmented Generation pipeline.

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
        ↓
Source References
⚙️ How It Works
Step 1: Admin Uploads Documents

An administrator uploads college-related documents to the knowledge base.

Examples include:

Admission guidelines
Academic regulations
Examination policies
Hostel rules
Student activity guidelines
Step 2: Document Processing

The uploaded document goes through the RAG processing pipeline.

Document Upload
      ↓
Text Extraction
      ↓
Text Validation
      ↓
Text Chunking
      ↓
Embedding Generation
      ↓
Vector Storage
      ↓
Document Indexed
      ↓
Status: Ready
Step 3: Student Asks a Question

Example:

What is the admission process?

Step 4: Semantic Search

The student's question is converted into an embedding and compared with the embeddings stored in the vector database.

Student Question
      ↓
Question Embedding
      ↓
Vector Similarity Search
      ↓
Relevant Document Chunks
Step 5: AI Generates an Answer

The retrieved document content is provided to the language model as context.

Relevant Context
      +
Student Question
      ↓
LLM
      ↓
Grounded AI Answer
Step 6: Sources Are Displayed

The system displays the relevant document sources used to generate the answer.

Example:

Answer:
Students should review programme eligibility, submit the
required application information, and complete document
verification and admission confirmation.

Sources:
📄 Admission Overview
📄 Application Procedure and Status
✨ Features
🤖 AI-Powered College Chatbot

Students can ask natural-language questions about college-related topics.

The chatbot retrieves relevant information from the knowledge base before generating an answer.

📄 Document Upload

Administrators can upload documents to the college knowledge base.

The system processes documents for:

Text extraction
Chunk creation
Embedding generation
Vector indexing
🔍 Semantic Search

CampusAI uses semantic search to retrieve information based on meaning rather than only exact keyword matches.

For example:

"What documents are needed for admission?"

and

"Which certificates should I submit while applying?"

can retrieve related information from the knowledge base.

📚 Source References

Relevant sources are displayed with AI-generated answers.

This helps users understand where the information came from.

❓ Unknown Question Handling

If relevant information is not available in the knowledge base, the chatbot clearly informs the user.

Example:

I could not find reliable information about this topic in the current college knowledge base.

The chatbot should not generate unsupported college-specific information.

💬 Conversation History

Students can:

View previous conversations
Continue existing conversations
Start new conversations
Ask follow-up questions
🔐 User Authentication

CampusAI supports authenticated access for users.

The system verifies user roles before providing access to protected features.

Login
  ↓
Authentication
  ↓
Role Verification
  ↓
Student Dashboard
        OR
Admin Dashboard
👥 User Roles
🎓 Student

Students can:

Access the AI chatbot
Ask college-related questions
View AI-generated answers
View source references
Access chat history
Continue conversations
Select or browse relevant knowledge categories

Students cannot:

Upload documents
Delete documents
Modify the knowledge base
Access admin controls
Manage users
🛡️ Admin

Administrators have full knowledge base management access.

Admins can:

Upload documents
View all documents
Manage document categories
View document processing status
Check indexing status
View chunk information
Retry failed processing
Update document metadata
Delete documents
Monitor knowledge base activity
📊 Document Status

Each document has a processing status.

Status	Description
Uploaded	The document has been received
Processing	The document is being processed
Ready	The document is indexed and searchable
Failed	Document processing failed

A document should only be marked as Ready after successful processing and vector indexing.

🗂️ Knowledge Base Categories

CampusAI supports multiple knowledge base categories.

🎓 Admissions

Documents related to:

Admission procedures
Undergraduate eligibility
Postgraduate eligibility
Required documents
Admission fees
Refund policies
Application procedures
📚 Academic & Exams

Documents related to:

Academic regulations
Attendance policies
Examination regulations
Internal assessments
Credits
Graduation requirements
Academic calendars
Course registration
💰 Fees & Scholarships

Documents related to:

Fee structures
Payment procedures
Scholarships
Financial assistance
Refund policies
🏠 Hostel & Facilities

Documents related to:

Hostel admission
Room allocation
Hostel rules
Hostel fees
Campus facilities
Safety procedures
Transport
Facility booking
📖 Library

Documents related to:

Library membership
Book borrowing
Digital resources
Library rules
Study facilities
💼 Placement & Internship

Documents related to:

Placement training
Internship opportunities
Career guidance
Recruitment procedures
Employer requirements
📜 Student Policies

Documents related to:

Student conduct
Attendance rules
Disciplinary procedures
Campus policies
Student responsibilities
🎉 Clubs & Events

Documents related to:

Student clubs
Club membership
Cultural events
Sports activities
Event guidelines
Volunteering
Event conduct
Venue booking
🧑‍💻 Admin Dashboard

The Admin Dashboard provides an overview of the knowledge base.

It can display:

Total documents
Ready documents
Processing documents
Failed documents
Category-wise documents
Recent uploads
Document activity

All dashboard data should be based on real database records.

No fake or hardcoded statistics should be used.

📁 Admin Knowledge Base Management

Administrators can manage all documents from the knowledge base.

For each document, the system can display:

Document name
Category
Department
Upload date
Processing status
Number of chunks
Indexing status
Error information

Admins can also:

Search documents
Filter by category
Filter by status
Edit metadata
Retry processing
Delete documents
🧪 RAG Testing Workflow

The RAG system should be verified using real documents.

Example:

Upload a Document
Admission Overview.pdf
Processing Flow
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
Document Status: Ready
Student Test
Question:
What is the admission process?

Expected flow:

Question
   ↓
Relevant Document Retrieval
   ↓
Relevant Context
   ↓
LLM
   ↓
Grounded Answer
   ↓
Source Display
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
│   ├── text-extraction/
│   ├── chunking/
│   ├── embeddings/
│   ├── retrieval/
│   └── vector-store/
│
├── documents/
│   ├── admissions/
│   ├── academic-exams/
│   ├── hostel-facilities/
│   └── clubs-events/
│
├── README.md
└── package.json
🛠️ Suggested Technology Stack
Frontend
React
TypeScript
Tailwind CSS
Backend
Node.js
Express
Artificial Intelligence
LLM API
Embedding Model
Database
PostgreSQL or MongoDB
Vector Database
Pinecone
Chroma
Supabase Vector
Other compatible vector databases
Document Processing
PDF text extraction
Text chunking
Embedding generation
OCR support for scanned documents
🌓 Theme Support

CampusAI can support:

☀️ Light Mode
🌙 Dark Mode

Users can select their preferred interface theme.

🎯 Project Objectives

The primary objective of CampusAI is to demonstrate a complete implementation of:

Retrieval-Augmented Generation
Document processing
Text extraction
Text chunking
Embedding generation
Vector databases
Semantic search
Context retrieval
LLM integration
Source references
Authentication
Role-based access control
Full-stack application development
🚀 Future Enhancements

Future improvements may include:

Multilingual chatbot
Voice input
Voice responses
OCR for scanned documents
Hybrid keyword and semantic search
Document re-ranking
Confidence scores
Answer feedback
AI-generated FAQs
Streaming AI responses
Conversation export
Multiple knowledge bases
Department-wise knowledge bases
Automatic document summarization
Advanced admin analytics
📌 Core Project Principle
No Relevant Retrieval
        ↓
No Unsupported College-Specific Answer

CampusAI is designed to prioritize information retrieved from the uploaded college knowledge base.

If reliable information is unavailable, the system should clearly inform the user instead of generating unsupported information.

🏆 Workshop Project

This project was developed as part of the NxtWave Workshop Project.

👨‍💻 Developed By

Devanath N

🚀 Workshop

NxtWave

📖 Project Summary

CampusAI is a RAG-based college information assistant that enables students to ask questions and receive answers based on uploaded college documents.

The project combines:

Documents
+
Text Extraction
+
Chunking
+
Embeddings
+
Vector Database
+
Semantic Search
+
LLM
=
RAG-Based College Information Assistant
⭐ Final Credits

CampusAI – RAG-Based College Information Assistant

🎓 NxtWave Workshop Project
👨‍💻 Developed and Completed by Devanath N
