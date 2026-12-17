# Authentication Setup for OncoXpert

This document explains the complete authentication system setup with Django backend integration.

## Overview

The authentication system includes:

- Django JWT backend integration
- React context for state management
- Protected routes
- Automatic token refresh
- User avatar and dropdown menu

## Backend Requirements

The Django backend should have the following endpoints:

### JWT Authentication Endpoints

- `POST /auth/jwt/create/` - Login (form data with username/password)
- `POST /auth/jwt/refresh/` - Refresh token
- `POST /auth/jwt/verify/` - Verify token
- `POST /auth/jwt/logout/` - Logout
- `GET /auth/users/me/` - Get user profile

### Expected Response Format

**Login Response:**

```json
{
  "access": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9...",
  "refresh": "eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9..."
}
```

**User Profile Response:**

```json
{
  "id": 1,
  "username": "admin",
  "email": "admin@example.com",
  "first_name": "Admin",
  "last_name": "User",
  "is_staff": true,
  "is_superuser": true
}
```

## Frontend Configuration

### Environment Variables

Create a `.env.local` file in the root directory:

```
NEXT_PUBLIC_API_URL=http://127.0.0.1:8000
```

### Demo Credentials

- **Username:** admin
- **Password:** Kohat@4567

## Features

### 1. Authentication Context (`src/contexts/AuthContext.tsx`)

- Manages user state globally
- Handles login/logout operations
- Automatic token refresh
- Persistent authentication state

### 2. API Configuration (`src/lib/api.ts`)

- Axios instance with interceptors
- Automatic token injection in requests
- 401 error handling with automatic logout
- Form data handling for Django backend

### 3. Protected Routes (`src/components/ProtectedRoute.tsx`)

- Wraps pages that require authentication
- Redirects to login if not authenticated
- Loading state while checking authentication

### 4. Updated Navbar (`src/components/Navbar.tsx`)

- Shows user avatar when logged in
- User dropdown menu with profile and logout
- Conditional navigation items
- Mobile responsive design

### 5. Updated Login Page (`src/app/login/page.tsx`)

- Django backend integration
- Proper error handling
- Demo credentials display
- Automatic redirect after login

## Usage

### Login Flow

1. User enters username/password
2. Form data sent to Django backend
3. JWT tokens stored in cookies
4. User profile fetched and stored
5. Redirect to protected page

### Logout Flow

1. User clicks logout
2. Backend logout endpoint called
3. All tokens and user data cleared
4. Redirect to login page

### Protected Pages

- `/check-cancer` - Cancer detection platform
- `/patient-info` - Patient information management

### Public Pages

- `/` - Home page
- `/about` - About page
- `/login` - Login page

## Security Features

1. **Token Storage**: JWT tokens stored in HTTP-only cookies
2. **Automatic Refresh**: Tokens refreshed before expiration
3. **Secure Logout**: Backend logout + frontend cleanup
4. **Route Protection**: Unauthenticated users redirected to login
5. **Error Handling**: Proper error messages for failed authentication

## Testing

1. Start the Django backend server
2. Start the Next.js frontend: `npm run dev`
3. Navigate to `/login`
4. Use demo credentials to login
5. Verify protected routes are accessible
6. Test logout functionality

## Troubleshooting

### Common Issues

1. **CORS Errors**: Ensure Django backend allows frontend origin
2. **Token Issues**: Check token format and expiration
3. **API Errors**: Verify backend endpoints are working
4. **Redirect Loops**: Check authentication state management

### Debug Mode

Enable console logging in `src/lib/api.ts` and `src/contexts/AuthContext.tsx` for debugging.

## Future Enhancements

1. **Remember Me**: Extend token expiration
2. **Password Reset**: Add password reset functionality
3. **User Registration**: Add signup flow
4. **Role-based Access**: Implement user roles and permissions
5. **Session Management**: Add active sessions tracking
