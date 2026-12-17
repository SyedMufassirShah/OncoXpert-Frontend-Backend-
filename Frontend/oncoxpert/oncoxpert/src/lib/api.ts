import axios from "axios";
import Cookies from "js-cookie";

// Doctor interfaces
export interface DoctorUser {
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

export interface Doctor {
  id: number;
  user: DoctorUser;
  specialization: string;
  bio: string;
  license_number: string;
  is_verified: boolean;
}

// Case interfaces
export interface CaseSymptom {
  id: number;
  name: string;
  description?: string;
}

export interface CaseImage {
  id: number;
  image: string;
}

export interface CreateCaseRequest {
  specialization_required: string;
  description: string;
  symptom_ids: number[];
  doctor_id: number;
}

export interface PrescriptionResponse {
  id: number;
  case: number;
  medication: string;
  notes: string;
  created_at: string;
  updated_at?: string;
}

export interface CancerCase {
  id: number;
  patient: DoctorUser;
  doctor: DoctorUser | null;
  specialization_required: string;
  description: string;
  symptoms: CaseSymptom[];
  status:
    | "pending"
    | "in_progress"
    | "completed"
    | "cancelled"
    | "diagnosed"
    | "closed";
  created_at: string;
  updated_at?: string;
  diagnosis?: {
    result: string;
    confidence: number;
    notes: string;
  } | null;
  prescription?: PrescriptionResponse;
  comments?: string;
  images?: CaseImage[];
}

// Create axios instance
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000",
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = Cookies.get("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("🔑 Adding auth token to request:", config.url);
    } else {
      console.log("🔓 No auth token found for request:", config.url);
    }
    return config;
  },
  (error) => {
    console.error("❌ Request interceptor error:", error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => {
    console.log("✅ API Response:", response.config.url, response.status);
    return response;
  },
  (error) => {
    console.error(
      "❌ API Error:",
      error.config?.url,
      error.response?.status,
      error.response?.data
    );

    if (error.response?.status === 401) {
      console.log("🚫 401 Unauthorized - clearing auth data");
      // Token expired or invalid
      Cookies.remove("authToken");
      Cookies.remove("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Auth API functions
export const authAPI = {
  login: async (username: string, password: string) => {
    console.log("🌐 Making login request to Django backend...");
    const formData = new FormData();
    formData.append("username", username);
    formData.append("password", password);

    const response = await api.post("/auth/jwt/create/", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    console.log("✅ Login response received:", {
      hasAccessToken: !!response.data.access,
      hasRefreshToken: !!response.data.refresh,
      hasUserData: !!response.data.user,
    });
    return response.data;
  },

  logout: async () => {
    try {
      console.log("🌐 Making logout request to Django backend...");
      await api.post("/auth/jwt/logout/");
      console.log("✅ Logout request successful");
    } catch (error) {
      console.error("❌ Logout error:", error);
    } finally {
      Cookies.remove("authToken");
      Cookies.remove("user");
      console.log("🧹 Auth cookies cleared");
    }
  },

  refreshToken: async (refresh: string) => {
    console.log("🔄 Making token refresh request...");
    const response = await api.post("/auth/jwt/refresh/", { refresh });
    console.log("✅ Token refresh successful");
    return response.data;
  },

  verifyToken: async (token: string) => {
    console.log("🔍 Verifying token with backend...");
    const response = await api.post("/auth/jwt/verify/", { token });
    console.log("✅ Token verification successful");
    return response.data;
  },

  getUserProfile: async () => {
    console.log("👤 Fetching user profile from backend...");
    const response = await api.get("/auth/users/me/");
    console.log("✅ User profile received:", {
      id: response.data.id,
      username: response.data.username,
      email: response.data.email,
      user_uid: response.data.user_uid,
    });
    return response.data;
  },

  updateProfile: async (profileData: {
    username?: string;
    email?: string;
    phone?: string;
    cnic?: string;
    gender?: string;
    date_of_birth?: string;
  }) => {
    console.log("📝 Updating user profile:", profileData);
    const response = await api.patch("/auth/users/me/", profileData);
    console.log("✅ Profile update successful");
    return response.data;
  },

  changePassword: async (currentPassword: string, newPassword: string) => {
    console.log("🔐 Changing password...");
    const response = await api.post("/auth/users/set_password/", {
      current_password: currentPassword,
      new_password: newPassword,
    });
    console.log("✅ Password change successful");
    return response.data;
  },
};

// Doctors API functions
export const doctorsAPI = {
  getAllDoctors: async (): Promise<Doctor[]> => {
    console.log("👨‍⚕️ Fetching all doctors from backend...");
    const response = await api.get("/users/doctors/");
    // Handle paginated response structure
    if (
      response.data &&
      typeof response.data === "object" &&
      "results" in response.data
    ) {
      const doctors = response.data.results.map((doctor: Doctor) => ({
        id: doctor.user.id,
        user: doctor.user,
        specialization: doctor.specialization,
        bio: doctor.bio,
        license_number: doctor.license_number,
        is_verified: doctor.is_verified,
      }));
      console.log("✅ Doctors data received (paginated):", doctors);
      return doctors;
    }
    // Fallback for non-paginated response
    const doctors = response.data.map((doctor: Doctor) => ({
      id: doctor.user.id,
      user: doctor.user,
      specialization: doctor.specialization,
      bio: doctor.bio,
      license_number: doctor.license_number,
      is_verified: doctor.is_verified,
    }));
    console.log("✅ Doctors data received (non-paginated):", doctors);
    return doctors;
  },

  getDoctorById: async (doctorId: number): Promise<Doctor> => {
    console.log(`👨‍⚕️ Fetching doctor with ID: ${doctorId}`);
    const response = await api.get(`/users/doctors/${doctorId}/`);
    console.log("✅ Doctor data received:", {
      id: response.data.id,
      username: response.data.user?.username,
      specialization: response.data.specialization,
    });
    return response.data;
  },
};

// Symptoms API functions
export const symptomsAPI = {
  getAllSymptoms: async (): Promise<CaseSymptom[]> => {
    console.log("🩺 Fetching all symptoms from backend...");
    const response = await api.get("/case/symptoms/");

    console.log("🔍 Debug - Raw symptoms API response:", response.data);

    // Handle paginated response structure
    if (
      response.data &&
      typeof response.data === "object" &&
      "results" in response.data
    ) {
      console.log("✅ Symptoms data received (paginated):", {
        count: response.data.count,
        next: response.data.next,
        previous: response.data.previous,
        symptomsCount: response.data.results.length,
        symptoms: response.data.results.map((symptom: CaseSymptom) => ({
          id: symptom.id,
          name: symptom.name,
        })),
      });
      return response.data.results;
    }

    // Fallback for non-paginated response
    console.log("✅ Symptoms data received (non-paginated):", {
      count: response.data.length,
      symptoms: response.data.map((symptom: CaseSymptom) => ({
        id: symptom.id,
        name: symptom.name,
      })),
    });
    return response.data;
  },

  getSymptomById: async (symptomId: number): Promise<CaseSymptom> => {
    console.log(`🩺 Fetching symptom with ID: ${symptomId}`);
    const response = await api.get(`/case/symptoms/${symptomId}/`);
    console.log("✅ Symptom data received:", {
      id: response.data.id,
      name: response.data.name,
    });
    return response.data;
  },
};

// Cases API functions
export const casesAPI = {
  createCase: async (caseData: CreateCaseRequest): Promise<CancerCase> => {
    console.log("📋 Creating new case:", caseData);
    console.log("🔍 Debug - Doctor User ID in request:", caseData.doctor_id);
    console.log(
      "🔍 Debug - Full request payload:",
      JSON.stringify(caseData, null, 2)
    );

    const response = await api.post("/case/cases/", caseData);

    console.log("✅ Case created successfully:", {
      id: response.data.id,
      patient: response.data.patient,
      doctor: response.data.doctor,
      status: response.data.status,
      imagesCount: response.data.images?.length || 0,
    });
    console.log(
      "🔍 Debug - Full API response:",
      JSON.stringify(response.data, null, 2)
    );
    console.log(
      "🔍 Debug - Doctor assigned in response:",
      response.data.doctor
    );

    return response.data;
  },

  getMyCases: async (): Promise<CancerCase[]> => {
    console.log("📋 Fetching user's cases...");
    const response = await api.get("/case/cases/");

    // Handle paginated response structure
    if (
      response.data &&
      typeof response.data === "object" &&
      "results" in response.data
    ) {
      console.log("✅ Cases data received (paginated):", {
        count: response.data.count,
        next: response.data.next,
        previous: response.data.previous,
        casesCount: response.data.results.length,
      });
      return response.data.results;
    }

    // Check if response.data is an array (fallback for non-paginated response)
    if (!Array.isArray(response.data)) {
      console.error("❌ API returned non-array data:", response.data);
      console.log("🔍 Debug - Response structure:", {
        data: response.data,
        type: typeof response.data,
        keys: response.data ? Object.keys(response.data) : "null/undefined",
      });

      // If it's an object with a data property
      if (
        response.data &&
        typeof response.data === "object" &&
        "data" in response.data
      ) {
        console.log("✅ Found 'data' property, using that as cases array");
        return response.data.data;
      }

      // Return empty array as fallback
      console.warn("⚠️ Returning empty array as fallback");
      return [];
    }

    console.log("✅ Cases data received (non-paginated):", {
      count: response.data.length,
    });
    return response.data;
  },

  getCaseById: async (caseId: number): Promise<CancerCase> => {
    console.log(`📋 Fetching case with ID: ${caseId}`);
    const response = await api.get(`/case/cases/${caseId}/`);
    console.log("✅ Case data received:", {
      id: response.data.id,
      patient: response.data.patient,
      doctor: response.data.doctor,
      status: response.data.status,
      imagesCount: response.data.images?.length || 0,
    });
    return response.data;
  },

  updateCase: async (
    caseId: number,
    updateData: {
      diagnosis?: string;
      prescription?: string;
      comments?: string;
      status?: string;
    }
  ): Promise<CancerCase> => {
    console.log(`📋 Updating case ${caseId}:`, updateData);
    const response = await api.patch(`/case/cases/${caseId}/`, updateData);
    console.log("✅ Case updated successfully");
    return response.data;
  },

  diagnoseCase: async (
    caseId: number,
    imageFile: File
  ): Promise<{
    result: string;
    confidence: number;
    notes: string;
  }> => {
    console.log(`🔬 Diagnosing case ${caseId} with image:`, imageFile.name);
    const formData = new FormData();
    formData.append("image", imageFile);

    const response = await api.post(
      `/case/cases/${caseId}/diagnose/`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );
    console.log("✅ Diagnosis result received:", response.data);
    return response.data;
  },

  prescribeCase: async (
    caseId: number,
    prescriptionData: {
      case: number;
      medicine_details: string;
      notes: string;
    }
  ): Promise<PrescriptionResponse> => {
    console.log(`💊 Prescribing for case ${caseId}:`, prescriptionData);
    const response = await api.post(
      `/case/cases/${caseId}/prescribe/`,
      prescriptionData
    );
    console.log("✅ Prescription created successfully:", response.data);
    return response.data;
  },

  acceptCase: async (caseId: number): Promise<{ status: string }> => {
    console.log(`✅ Accepting case ${caseId}...`);
    const response = await api.post(`/case/cases/${caseId}/accept_case/`);
    console.log("✅ Case accepted successfully:", response.data);
    return response.data;
  },

  deleteCase: async (caseId: number): Promise<void> => {
    console.log(`🗑️ Deleting case ${caseId}...`);
    const response = await api.delete(`/case/cases/${caseId}/`);
    console.log("✅ Case deleted successfully");
    return response.data;
  },
};

export default api;
