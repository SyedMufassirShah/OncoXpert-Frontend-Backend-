# User Data Management in OncoXpert Authentication System

This document explains how user data is maintained, stored, and managed throughout the authentication flow.

## 🏗️ Architecture Overview

The user data is maintained in **two places**:

1. **React State (In-Memory)** - `useState<User | null>(null)`
2. **Browser Cookies (Persistent Storage)** - For session persistence

## 📍 Where User Data is Stored

### 1. React State (Primary Storage)

```typescript
const [user, setUser] = useState<User | null>(null);
```

**Location:** `src/contexts/AuthContext.tsx` (line 39)

**Purpose:**

- Active user data during the session
- Triggers UI updates when user state changes
- Available throughout the app via `useAuth()` hook

**Data Structure:**

```typescript
interface User {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_staff: boolean;
  is_superuser: boolean;
}
```

### 2. Browser Cookies (Persistent Storage)

```typescript
// Stored cookies:
Cookies.set("authToken", response.access, { expires: 7 });
Cookies.set("refreshToken", response.refresh, { expires: 30 });
Cookies.set("user", JSON.stringify(userData), { expires: 7 });
```

**Purpose:**

- Persist authentication across browser sessions
- Restore user state on page refresh
- Automatic token management

## 🔄 How `setUser` Works

### What is `setUser`?

`setUser` is a React state setter function created by `useState<User | null>(null)`. It's used to update the user data in React's state management system.

### When `setUser` is Called:

#### 1. **During Login** (`login` function)

```typescript
const login = async (username: string, password: string) => {
  // 1. Get tokens from backend
  const response = await authAPI.login(username, password);

  // 2. Store tokens in cookies
  Cookies.set("authToken", response.access, { expires: 7 });
  Cookies.set("refreshToken", response.refresh, { expires: 30 });

  // 3. Fetch user profile and update state
  await refreshUser(); // This calls setUser internally
};
```

#### 2. **During User Profile Refresh** (`refreshUser` function)

```typescript
const refreshUser = async () => {
  // 1. Fetch user data from backend
  const userData = await authAPI.getUserProfile();

  // 2. Update React state
  setUser(userData); // ← This is where setUser is called

  // 3. Store in cookies for persistence
  Cookies.set("user", JSON.stringify(userData), { expires: 7 });
};
```

#### 3. **During App Initialization** (`useEffect`)

```typescript
useEffect(() => {
  const initializeAuth = async () => {
    const token = Cookies.get("authToken");
    const savedUser = Cookies.get("user");

    if (token && savedUser) {
      // Verify token and restore user from cookies
      await authAPI.verifyToken(token);
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser); // ← Restore user from cookies
    }
  };

  initializeAuth();
}, []);
```

#### 4. **During Logout** (`logout` function)

```typescript
const logout = async () => {
  // 1. Call backend logout
  await authAPI.logout();

  // 2. Clear user state
  setUser(null); // ← Clear user data

  // 3. Clear cookies
  Cookies.remove("authToken");
  Cookies.remove("refreshToken");
  Cookies.remove("user");
};
```

## 🔍 Console Logging for Debugging

The system now includes comprehensive console logging to track user data flow:

### Login Flow Logs:

```
🔄 Attempting login for user: admin
🌐 Making login request to Django backend...
✅ Login response received: { hasAccessToken: true, hasRefreshToken: true }
💾 Tokens stored in cookies
🔄 Fetching user profile...
👤 Fetching user profile from backend...
🔑 Adding auth token to request: /auth/users/me/
✅ API Response: /auth/users/me/ 200
✅ User profile received: { id: 1, username: "admin", email: "admin@example.com" }
✅ User profile fetched and stored: { id: 1, username: "admin", email: "admin@example.com", name: "Admin User", is_staff: true, is_superuser: true }
👤 User state updated: { id: 1, username: "admin", email: "admin@example.com", name: "Admin User", isAuthenticated: true }
```

### App Initialization Logs:

```
🚀 Initializing authentication state...
📋 Found stored data: { hasToken: true, hasSavedUser: true }
🔍 Verifying stored token...
🔑 Adding auth token to request: /auth/jwt/verify/
✅ API Response: /auth/jwt/verify/ 200
✅ Token verification successful
✅ Token verified, user restored: admin
👤 User state updated: { id: 1, username: "admin", email: "admin@example.com", name: "Admin User", isAuthenticated: true }
🏁 Authentication initialization complete
```

### Logout Flow Logs:

```
🔄 Attempting logout for user: admin
🌐 Making logout request to Django backend...
🔑 Adding auth token to request: /auth/jwt/logout/
✅ API Response: /auth/jwt/logout/ 200
✅ Logout request successful
🧹 User data cleared from state and cookies
👤 User state cleared - no user logged in
```

## 🎯 How Components Access User Data

### Using the `useAuth` Hook:

```typescript
import { useAuth } from "@/contexts/AuthContext";

const MyComponent = () => {
  const { user, isAuthenticated, loading } = useAuth();

  if (loading) return <div>Loading...</div>;

  if (isAuthenticated) {
    return <div>Welcome, {user?.first_name}!</div>;
  }

  return <div>Please log in</div>;
};
```

### User Data Flow:

1. **Login** → `setUser(userData)` → React State Updated → UI Re-renders
2. **Page Refresh** → Read from Cookies → `setUser(parsedUser)` → UI Restored
3. **Logout** → `setUser(null)` → React State Cleared → UI Updates

## 🔒 Security Considerations

### Token Storage:

- **Access Token**: 7 days expiration
- **Refresh Token**: 30 days expiration
- **User Data**: 7 days expiration (matches access token)

### Automatic Cleanup:

- 401 errors trigger automatic logout
- Token verification on app startup
- Automatic token refresh when needed

## 🐛 Debugging User Data Issues

### Check Current User State:

```javascript
// In browser console
console.log(
  "Current user:",
  JSON.parse(localStorage.getItem("user") || "null")
);
```

### Check Stored Cookies:

```javascript
// In browser console
console.log("Auth token:", document.cookie.includes("authToken"));
console.log("User cookie:", document.cookie.includes("user"));
```

### Monitor State Changes:

The system now logs all user state changes to the console, making it easy to track authentication flow and debug issues.

## 📊 Data Flow Summary

```
Login Request → Backend → Tokens → Cookies → User Profile → setUser() → React State → UI Update
     ↓
Page Refresh → Cookies → Token Verify → setUser() → React State → UI Restore
     ↓
Logout → Backend → setUser(null) → Clear Cookies → UI Update
```

This dual-storage approach ensures both performance (React state) and persistence (cookies) while maintaining security through proper token management.
