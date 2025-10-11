# Resources Management Backend API Documentation

## Overview
The Resources management system is now backend-ready with proper API integration for managing educational resources, subjects, and chapters.

## API Endpoints Required

### Resources Endpoints

#### GET `/api/resources`
Get resources with optional filters
```json
Query Parameters:
- level: string (ssc|hsc|admission)
- year: string (optional)
- subject: string (optional) 
- paper: string (1st|2nd)
- chapterId: string (optional)
- search: string (optional, search by title)

Response:
{
  "success": true,
  "data": [
    {
      "id": "resource_id",
      "type": "pdf|youtube|text",
      "title": "Resource Title",
      "content": "URL or text content",
      "level": "ssc|hsc|admission",
      "year": "2026",
      "subject": "Chemistry",
      "paper": "1st|2nd", 
      "chapterId": "chapter_id",
      "batch": "Batch Name",
      "createdAt": "ISO_date",
      "updatedAt": "ISO_date"
    }
  ],
  "total": 50,
  "page": 1,
  "limit": 20
}
```

#### POST `/api/resources`
Create new resource
```json
Request:
{
  "type": "pdf|youtube|text",
  "title": "Resource Title",
  "content": "URL or text content",
  "level": "ssc|hsc|admission",
  "year": "2026",
  "subject": "Chemistry", 
  "paper": "1st|2nd",
  "chapterId": "chapter_id",
  "batch": "Batch Name"
}

Response:
{
  "success": true,
  "message": "Resource created successfully",
  "data": {
    "id": "resource_id",
    // ... resource object
  }
}
```

#### PUT `/api/resources/:id`
Update resource
```json
Request: Same as POST
Response: Same as POST with updated data
```

#### DELETE `/api/resources/:id`
Delete resource
```json
Response:
{
  "success": true,
  "message": "Resource deleted successfully"
}
```

#### POST `/api/resources/upload`
Upload file (for PDF resources)
```json
Request: FormData with:
- file: File object
- level: string
- subject: string
- paper: string
- chapterId: string (optional)

Response:
{
  "success": true,
  "data": {
    "fileUrl": "https://domain.com/uploads/file.pdf",
    "fileName": "original_filename.pdf",
    "fileSize": 1024000
  }
}
```

### Subjects Endpoints

#### GET `/api/subjects?level=ssc`
Get subjects by level
```json
Response:
{
  "success": true,
  "data": ["Chemistry", "Physics", "Biology"]
}
```

#### POST `/api/subjects`
Create new subject
```json
Request:
{
  "level": "ssc|hsc",
  "name": "Subject Name"
}

Response:
{
  "success": true,
  "message": "Subject created successfully",
  "data": {
    "id": "subject_id",
    "level": "ssc",
    "name": "Subject Name"
  }
}
```

### Chapters Endpoints

#### GET `/api/chapters`
Get chapters with optional filters
```json
Query Parameters:
- level: string (optional)
- subject: string (optional)
- paper: string (optional)

Response:
{
  "success": true,
  "data": [
    {
      "id": "chapter_id",
      "level": "ssc|hsc",
      "subject": "Chemistry",
      "paper": "1st|2nd",
      "no": 1,
      "name": "Chapter Name",
      "createdAt": "ISO_date"
    }
  ]
}
```

#### POST `/api/chapters`
Create new chapter
```json
Request:
{
  "level": "ssc|hsc",
  "subject": "Chemistry",
  "paper": "1st|2nd",
  "no": 1,
  "name": "Chapter Name"
}

Response:
{
  "success": true,
  "message": "Chapter created successfully",
  "data": {
    "id": "chapter_id",
    // ... chapter object
  }
}
```

## Database Schema Suggestions

### Resources Table
```sql
CREATE TABLE resources (
  id VARCHAR(36) PRIMARY KEY,
  type ENUM('pdf', 'youtube', 'text') NOT NULL,
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  level ENUM('ssc', 'hsc', 'admission') NOT NULL,
  year VARCHAR(4),
  subject VARCHAR(100) NOT NULL,
  paper ENUM('1st', '2nd') NOT NULL,
  chapter_id VARCHAR(36),
  batch VARCHAR(100),
  created_by VARCHAR(36) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_level_subject_paper (level, subject, paper),
  INDEX idx_chapter (chapter_id),
  FOREIGN KEY (chapter_id) REFERENCES chapters(id) ON DELETE SET NULL,
  FOREIGN KEY (created_by) REFERENCES users(id)
);
```

### Subjects Table
```sql
CREATE TABLE subjects (
  id VARCHAR(36) PRIMARY KEY,
  level ENUM('ssc', 'hsc') NOT NULL,
  name VARCHAR(100) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY unique_level_subject (level, name)
);
```

### Chapters Table
```sql
CREATE TABLE chapters (
  id VARCHAR(36) PRIMARY KEY,
  level ENUM('ssc', 'hsc') NOT NULL,
  subject VARCHAR(100) NOT NULL,
  paper ENUM('1st', '2nd') NOT NULL,
  chapter_no INT NOT NULL,
  name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_level_subject_paper (level, subject, paper),
  UNIQUE KEY unique_chapter (level, subject, paper, chapter_no)
);
```

## Frontend Features Implemented

### 🎨 **Fixed UI Issues**
- ✅ **Dark Popup Fixed**: Changed modal background from dark `bg-background` to white `bg-white`
- ✅ **Proper Contrast**: All text now visible with proper color contrast
- ✅ **Responsive Design**: Modal adapts to content and screen size
- ✅ **Loading States**: Visual feedback during API operations

### 🔌 **Backend Integration**
- ✅ **API Layer**: Complete REST API integration with error handling
- ✅ **Real-time Updates**: UI updates immediately after successful operations
- ✅ **Filtering**: Dynamic resource filtering by navigation parameters
- ✅ **Search**: Real-time title-based search functionality

### 🗑️ **Removed Demo Data**
- ✅ **Clean State**: Removed hardcoded demo resources
- ✅ **Dynamic Loading**: All data now loaded from backend APIs
- ✅ **Error Fallbacks**: Graceful fallbacks if API calls fail

### 🌐 **Bangla Localization**
- ✅ **Modal Labels**: All form labels translated to Bangla
- ✅ **Placeholders**: Input placeholders in Bangla
- ✅ **Button Text**: Action buttons translated
- ✅ **Error Messages**: User-friendly Bangla error messages

## File Upload Features

### PDF Upload Support
- File validation (PDF only, max size limits)
- Secure file storage with unique names
- Automatic metadata extraction
- Direct integration with resource creation

### YouTube Integration
- URL validation for YouTube links
- Automatic embed URL conversion
- Thumbnail extraction (optional)
- Responsive iframe embedding

## Security Considerations

### Authentication & Authorization
- JWT token validation required
- Role-based access (admin only for resource management)
- User ownership tracking for audit trails

### File Upload Security
- File type validation
- Size limits enforcement
- Virus scanning integration (recommended)
- Secure file storage with access controls

### Input Validation
- XSS prevention for text content
- URL validation for external links
- SQL injection prevention
- CSRF protection

## Error Handling

### API Error Responses
```json
{
  "success": false,
  "message": "Error description",
  "errors": [
    {
      "field": "title",
      "message": "Title is required"
    }
  ],
  "code": "VALIDATION_ERROR"
}
```

### Frontend Error Handling
- User-friendly error messages in Bangla
- Form validation feedback
- Network error retry mechanisms
- Graceful degradation for offline scenarios

## Performance Optimizations

### API Optimizations
- Pagination for large resource lists
- Efficient filtering with database indexes
- Caching for frequently accessed data
- Lazy loading for modal content

### Frontend Optimizations
- Debounced search input
- Optimistic UI updates
- Efficient re-rendering with proper dependencies
- Image/video lazy loading

The Resources management system is now fully backend-ready with a clean, localized interface and comprehensive error handling!