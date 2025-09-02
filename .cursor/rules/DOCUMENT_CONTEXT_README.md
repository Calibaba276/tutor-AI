# Document Context AI Chat Feature

## Overview

This feature allows users to upload documents and have AI-powered conversations based on the content of those documents. The AI model (Gemini) analyzes the uploaded documents and provides contextual answers to user questions.

## How It Works

### 1. Document Upload
- Users can upload documents in multiple formats:
  - **PDF files** (.pdf) - Full text extraction using pdf-parse library
  - **Text files** (.txt) - Direct text reading
  - **Word documents** (.doc, .docx) - Placeholder support (requires additional library)
  - **Images** (.jpg, .png, etc.) - Visual analysis

### 2. Document Processing
- When documents are uploaded, the system extracts text content
- PDF files are parsed using the `pdf-parse` library
- Text content is stored temporarily for the current chat session
- Document context is automatically included in AI prompts

### 3. AI Context Integration
- The AI service automatically detects when documents are attached
- Document content is prepended to user questions as context
- Gemini AI processes both the document content and user questions
- Responses are generated based on the document content

## Usage Instructions

### Uploading Documents
1. **From Chat Interface**: Click the "Documents" button in the chat input area
2. **From Documents Panel**: Click the "Upload" button in the left sidebar
3. **Supported Formats**: PDF, TXT, DOC, DOCX, and image files

### Asking Questions
1. Upload one or more documents
2. Type your question in the chat input
3. The AI will automatically analyze the document content
4. Get contextual answers based on your uploaded materials

### Example Workflow
```
1. Upload a PDF textbook chapter
2. Ask: "What are the main concepts in this chapter?"
3. AI analyzes the PDF content and provides a summary
4. Ask follow-up questions: "Can you explain concept X in more detail?"
5. AI continues to reference the document content
```

## Technical Implementation

### Components Updated
- `ChatInput.tsx` - Added document upload support
- `aiService.tsx` - Enhanced with document processing
- `Chat.tsx` - Integrated document state management
- `DocumentsView.tsx` - Added upload functionality
- `ConversationView.tsx` - Shows attached files in chat

### AI Service Enhancements
- Document text extraction
- Context-aware prompt generation
- Multi-format support (text, image, document, multimodal)
- Automatic input type detection

### File Handling
- Secure file uploads to Supabase storage
- User-specific file organization
- Duplicate file prevention
- Progress indicators and error handling

## Supported File Types

| Format | Extension | Support Level | Notes |
|--------|-----------|---------------|-------|
| PDF | .pdf | ✅ Full | Text extraction with pdf-parse |
| Text | .txt | ✅ Full | Direct text reading |
| Word | .doc, .docx | ⚠️ Limited | Placeholder support |
| Images | .jpg, .png, etc. | ✅ Full | Visual analysis |
| Other | Various | ❌ None | Not supported |

## Benefits

1. **Contextual Learning**: AI understands your specific materials
2. **Personalized Responses**: Answers based on your uploaded content
3. **Multi-format Support**: Handle various document types
4. **Seamless Integration**: Works within existing chat interface
5. **Secure Storage**: Files stored securely in user-specific folders

## Future Enhancements

- Word document parsing with mammoth.js or similar
- Excel/CSV file support
- Document summarization features
- Citation and reference tracking
- Multi-language document support
- Advanced document search and filtering

## Troubleshooting

### Common Issues
1. **PDF not parsing**: Ensure PDF is not password-protected or corrupted
2. **Large files**: Some very large files may take longer to process
3. **Unsupported formats**: Convert unsupported files to PDF or TXT
4. **Upload failures**: Check internet connection and file size limits

### Best Practices
1. Use clear, readable document formats
2. Keep file sizes reasonable (< 50MB recommended)
3. Ensure documents are not password-protected
4. Use descriptive filenames for better organization

## Security & Privacy

- Files are stored in user-specific folders
- No cross-user file access
- Secure file uploads with validation
- Temporary document context (not permanently stored)
- User authentication required for uploads

---

This feature transforms your AI tutor into a personalized learning assistant that understands your specific materials and provides contextual, relevant answers to your questions.
