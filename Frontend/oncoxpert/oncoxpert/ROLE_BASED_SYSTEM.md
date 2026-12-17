# Role-Based Authentication System for OncoXpert

This document explains the complete role-based authentication system with separate dashboards for doctors and patients.

## 🏗️ System Overview

The system now supports two distinct user roles:

1. **Patients** - Can create cancer cases, select doctors, and track their medical cases
2. **Doctors** - Can view assigned cases, provide diagnosis, prescriptions, and medical comments

## 👤 User Data Structure

### Updated User Interface

```typescript
interface User {
  id: number;
  user_uid: string;
  username: string;
  email: string;
  phone: string;
  cnic: string;
  gender: string;
  date_of_birth: string;
  is_doctor: boolean;
  is_patient: boolean;
  is_verified: boolean;
}
```

### Backend Response Format

```json
{
  "user": {
    "id": 1,
    "user_uid": "UID001",
    "username": "admin",
    "email": "admin@gmail.com",
    "phone": "",
    "cnic": "",
    "gender": "",
    "date_of_birth": "2000-01-01",
    "is_doctor": false,
    "is_patient": false,
    "is_verified": false
  },
  "access": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## 🔐 Authentication Flow

### 1. Login Process

- User enters credentials
- Backend returns user data + JWT tokens
- Frontend stores tokens and user data
- Redirect based on user role

### 2. Role-Based Redirects

```typescript
// After successful login
if (userData.is_doctor) {
  router.push("/doctor-dashboard");
} else if (userData.is_patient) {
  router.push("/patient-dashboard");
} else {
  router.push("/check-cancer"); // Default fallback
}
```

## 🏥 Patient Dashboard (`/patient-dashboard`)

### Features

- **View My Cases**: See all cancer cases created by the patient
- **Create New Case**: Start a new cancer case with doctor selection
- **Available Doctors**: Browse and select from available doctors
- **Case Tracking**: Monitor case status and updates

### Case Creation Process

1. **Select Doctor**: Choose from available specialists
2. **Add Symptoms**: Enter symptoms with suggestions
3. **Upload Images**: Add medical images (X-rays, scans, etc.)
4. **Submit Case**: Create case for doctor review

### Case Status Types

- **Pending**: Case created, waiting for doctor review
- **In Progress**: Doctor is actively working on the case
- **Completed**: Case resolved with diagnosis and treatment
- **Cancelled**: Case cancelled

### Dummy API Endpoints (Replace with Real APIs)

```typescript
// Get patient's cases
GET /api/patient/cases

// Create new case
POST /api/patient/cases
{
  doctor_id: number,
  symptoms: string[],
  images: File[]
}

// Get available doctors
GET /api/doctors
```

## 👨‍⚕️ Doctor Dashboard (`/doctor-dashboard`)

### Features

- **Case Management**: View all assigned cases
- **Patient Information**: Access patient details
- **Medical Updates**: Provide diagnosis, prescriptions, comments
- **Status Tracking**: Update case status and progress

### Case Management Process

1. **Review Cases**: See all assigned cases with patient info
2. **Examine Details**: View symptoms, images, patient history
3. **Provide Medical Input**: Add diagnosis, prescriptions, comments
4. **Update Status**: Change case status (pending → in progress → completed)

### Dashboard Statistics

- Total cases assigned
- Pending cases count
- In-progress cases count
- Completed cases count

### Dummy API Endpoints (Replace with Real APIs)

```typescript
// Get doctor's assigned cases
GET /api/doctor/cases

// Update case
PUT /api/doctor/cases/{caseId}
{
  status: "pending" | "in_progress" | "completed" | "cancelled",
  diagnosis: string,
  prescription: string,
  comments: string
}

// Get case details
GET /api/doctor/cases/{caseId}
```

## 🧭 Navigation & Access Control

### Role-Based Navigation

```typescript
// Navbar shows different links based on role
{
  isPatient && (
    <>
      <Link href="/check-cancer">Check Cancer</Link>
      <Link href="/patient-dashboard">My Cases</Link>
    </>
  );
}

{
  isDoctor && (
    <>
      <Link href="/doctor-dashboard">My Cases</Link>
      <Link href="/patient-info">Patient Info</Link>
    </>
  );
}
```

### Protected Routes

- `/patient-dashboard` - Only accessible to patients
- `/doctor-dashboard` - Only accessible to doctors
- `/check-cancer` - Accessible to all authenticated users
- `/patient-info` - Accessible to doctors

## 📊 Data Models

### Cancer Case Structure

```typescript
interface CancerCase {
  id: number;
  case_uid: string;
  patient_id: number;
  patient: Patient;
  doctor_id: number;
  symptoms: string[];
  images: string[];
  status: "pending" | "in_progress" | "completed" | "cancelled";
  created_at: string;
  updated_at: string;
  diagnosis?: string;
  prescription?: string;
  comments?: string;
}
```

### Doctor Structure

```typescript
interface Doctor {
  id: number;
  user_uid: string;
  username: string;
  email: string;
  specialization: string;
  experience_years: number;
  rating: number;
}
```

## 🔄 State Management

### Authentication Context Updates

```typescript
const AuthContext = createContext<AuthContextType>({
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  isDoctor: boolean;        // New: Role check
  isPatient: boolean;       // New: Role check
  login: (username: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
});
```

### Role-Based Logic

```typescript
const isDoctor = user?.is_doctor || false;
const isPatient = user?.is_patient || false;
```

## 🎨 UI/UX Features

### Patient Dashboard

- **Modern Card Layout**: Clean, organized case display
- **Doctor Selection**: Visual doctor cards with ratings
- **Symptom Management**: Easy symptom addition with suggestions
- **Image Upload**: Drag-and-drop file upload
- **Status Indicators**: Color-coded case status badges

### Doctor Dashboard

- **Statistics Cards**: Quick overview of case counts
- **Tabbed Interface**: Filter cases by status
- **Detailed Case View**: Comprehensive case information modal
- **Medical Forms**: Structured input for diagnosis and prescriptions
- **Patient Information**: Complete patient details sidebar

## 🔧 Implementation Notes

### Console Logging

The system includes comprehensive logging for debugging:

```
🔄 Attempting login for user: admin
✅ Login successful, received tokens and user data
💾 Tokens stored in cookies
✅ User data stored: { id: 1, username: "admin", is_doctor: true, is_patient: false }
👤 User state updated: { is_doctor: true, is_patient: false, isAuthenticated: true }
```

### Error Handling

- Invalid credentials
- Network errors
- Role-based access violations
- Case creation/update failures

### Security Considerations

- JWT token validation
- Role-based route protection
- Input validation for medical data
- Secure file upload handling

## 🚀 Future Enhancements

### Planned Features

1. **Real-time Updates**: WebSocket notifications for case updates
2. **File Management**: Secure medical image storage and viewing
3. **Communication**: In-app messaging between doctors and patients
4. **Analytics**: Case statistics and reporting
5. **Mobile App**: React Native mobile application
6. **AI Integration**: Automated symptom analysis and suggestions

### API Integration

Replace dummy APIs with real backend endpoints:

- Django REST Framework endpoints
- File upload handling
- Database integration
- Real-time notifications

## 🧪 Testing

### Test Scenarios

1. **Patient Login**: Should redirect to patient dashboard
2. **Doctor Login**: Should redirect to doctor dashboard
3. **Case Creation**: Patient can create new cases
4. **Case Updates**: Doctor can update case details
5. **Role Protection**: Users can't access unauthorized dashboards

### Demo Credentials

- **Patient**: `patient@example.com` / `password123`
- **Doctor**: `doctor@example.com` / `password123`

This role-based system provides a complete healthcare management platform with separate interfaces for patients and doctors, ensuring appropriate access control and user experience for each role.
