# Backend API Integration Guide

## Overview
This frontend is now backend-ready with proper API integration structure. The authentication system has been refactored to work with real backend endpoints.

## Key Components Created/Updated

### 1. API Configuration (`src/config/api.js`)
- Environment-based API configuration (dev/staging/prod)
- Complete endpoint definitions
- Data structure documentation for backend developers

### 2. Authentication API (`src/api/auth.js`)
- RESTful API calls for all auth operations
- Proper error handling and token management
- Configurable endpoints

### 3. Auth Context (`src/contexts/AuthContext.jsx`)
- React Context for global authentication state
- Token management (access/refresh tokens)
- Auto-login on app initialization
- Role-based navigation

### 4. Updated Auth Pages
- `Register.jsx`: Backend-ready with proper validation and loading states
- `Login.jsx`: Integrated with auth context, role-based routing

## Backend Requirements

### Authentication Endpoints
The backend should implement these endpoints:

#### POST `/api/auth/register`
```json
Request:
{
  "name": "string",
  "email": "string", 
  "password": "string",
  "role": "student|admin",
  "level": "ssc|hsc|admission", // optional, for students only
  "year": "string" // optional, for ssc/hsc students only
}

Response:
{
  "success": true,
  "message": "Registration successful",
  "user": {
    "id": "user_id",
    "name": "string",
    "email": "string",
    "role": "student|admin",
    "level": "string?",
    "year": "string?",
    "createdAt": "ISO_date"
  },
  "accessToken": "jwt_token",
  "refreshToken": "refresh_token"
}
```

#### POST `/api/auth/login`
```json
Request:
{
  "email": "string",
  "password": "string"
}

Response:
{
  "success": true,
  "message": "Login successful", 
  "user": {
    "id": "user_id",
    "name": "string",
    "email": "string",
    "role": "student|admin",
    "level": "string?",
    "year": "string?"
  },
  "accessToken": "jwt_token",
  "refreshToken": "refresh_token"
}
```

#### POST `/api/auth/logout`
```json
Request: {} (requires Authorization header)
Response: 
{
  "success": true,
  "message": "Logged out successfully"
}
```

#### POST `/api/auth/refresh`
```json
Request:
{
  "refreshToken": "refresh_token"
}

Response:
{
  "success": true,
  "accessToken": "new_jwt_token",
  "refreshToken": "new_refresh_token"
}
```

#### GET `/api/auth/profile`
```json
Request: {} (requires Authorization header)
Response:
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "string",
    "email": "string", 
    "role": "student|admin",
    "level": "string?",
    "year": "string?"
  }
}
```

### Error Response Format
```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Email is already registered"
    }
  ],
  "code": "VALIDATION_ERROR"
}
```

## Environment Variables
Add these to your `.env` file:

```env
# API Configuration
REACT_APP_API_URL=http://localhost:3001/api
REACT_APP_ENVIRONMENT=development

# Optional: Feature flags
REACT_APP_ENABLE_EMAIL_VERIFICATION=true
REACT_APP_ENABLE_PASSWORD_RESET=true
```

## Security Features Implemented

1. **JWT Token Management**: Secure storage and automatic refresh
2. **Route Protection**: Authentication required for protected routes
3. **Role-based Access**: Different dashboards for students/admins
4. **Input Validation**: Client-side validation with backend validation ready
5. **Error Handling**: Comprehensive error handling and user feedback

## Next Steps for Backend Developer

1. Implement the authentication endpoints as specified above
2. Set up JWT token generation and validation
3. Create user models with role, level, and year fields
4. Implement password hashing (bcrypt recommended)
5. Add email verification (optional)
6. Set up CORS for the frontend domain
7. Add rate limiting for auth endpoints
8. Create middleware for token validation

## Testing the Integration

1. Start the backend server on `http://localhost:3001`
2. Update `src/config/api.js` if using different port
3. Test registration and login flows
4. Verify token storage and refresh mechanism
5. Test role-based navigation

## Future Enhancements Ready

- Email verification system
- Password reset functionality  
- Profile update capabilities
- Session management
- Multi-factor authentication
- Social login integration

The frontend is now fully prepared for backend integration with proper error handling, loading states, and security measures in place.