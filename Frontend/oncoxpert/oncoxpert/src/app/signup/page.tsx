"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaPhone,
  FaIdCard,
  FaCalendarAlt,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
  FaEnvelopeOpen,
} from "react-icons/fa";

interface SignupFormData {
  username: string;
  email: string;
  password: string;
  re_password: string;
  first_name: string;
  last_name: string;
  gender: string;
  cnic: string;
  phone: string;
  date_of_birth: string;
  is_patient?: boolean;
  is_doctor?: boolean;
  license_number?: string;
}

const SignupPage = () => {
  const router = useRouter();
  const { isAuthenticated, user } = useAuth();
  const [formData, setFormData] = useState<SignupFormData>({
    username: "",
    email: "",
    password: "",
    re_password: "",
    first_name: "",
    last_name: "",
    gender: "",
    cnic: "",
    phone: "",
    date_of_birth: "",
    is_patient: false,
    is_doctor: false,
    license_number: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ [key: string]: string }>({});

  // Add these regex patterns at the top of the file
  const usernameNameRegex = /^[A-Za-z]+$/;
  const cnicRegex = /^\d{5}-\d{7}-\d{1}$/;
  const phoneRegex = /^\+92\d{10}$/;

  // Redirect if already authenticated
  if (isAuthenticated) {
    // Redirect based on user role
    if (user?.is_doctor) {
      router.push("/doctor-dashboard");
    } else if (user?.is_patient) {
      router.push("/patient-dashboard");
    } else {
      router.push("/check-cancer");
    }
    return null;
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateFields = () => {
    const errors: { [key: string]: string } = {};
    if (!usernameNameRegex.test(formData.username)) {
      errors.username =
        "Username must contain only letters (no spaces, digits, or special characters)";
    }
    if (!usernameNameRegex.test(formData.first_name)) {
      errors.first_name =
        "First name must contain only letters (no spaces, digits, or special characters)";
    }
    if (!usernameNameRegex.test(formData.last_name)) {
      errors.last_name =
        "Last name must contain only letters (no spaces, digits, or special characters)";
    }
    if (!cnicRegex.test(formData.cnic)) {
      errors.cnic = "CNIC must be in the format 14101-3808176-7";
    }
    if (!phoneRegex.test(formData.phone)) {
      errors.phone =
        "Phone must be in the format +923XXXXXXXXX (e.g. +923179779675)";
    }
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const errors = validateFields();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      setLoading(false);
      return;
    }

    // Basic validation
    if (formData.password !== formData.re_password) {
      setError("Passwords do not match");
      setLoading(false);
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must be at least 8 characters long");
      setLoading(false);
      return;
    }

    // Role validation
    if (!formData.is_patient && !formData.is_doctor) {
      setError("Please select whether you are a doctor or patient");
      setLoading(false);
      return;
    }

    // License number validation for doctors
    if (formData.is_doctor && !formData.license_number?.trim()) {
      setError("License number is required for doctors");
      setLoading(false);
      return;
    }

    // Prepare submission data
    const submissionData = {
      ...formData,
      is_patient: formData.is_patient || false,
      is_doctor: formData.is_doctor || false,
      license_number: formData.license_number || "",
    };

    try {
      console.log("🔄 Submitting registration data:", submissionData);

      const response = await fetch("http://127.0.0.1:8000/users/register/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submissionData),
      });

      console.log("📡 Response status:", response.status);
      console.log(
        "📡 Response headers:",
        Object.fromEntries(response.headers.entries())
      );

      if (response.ok) {
        console.log("✅ Registration successful!");
        // Registration successful - show activation email notification
        setRegistrationSuccess(true);
        setUserEmail(formData.email);
        setLoading(false);
      } else {
        console.log("❌ Registration failed with status:", response.status);

        // Try to get error details
        let errorMessage = "Registration failed. Please try again.";

        try {
          const errorData = await response.json();
          console.log("📋 Error response data:", errorData);

          // Build detailed error message
          const errorMessages = [];

          if (errorData.username) {
            errorMessages.push(
              `Username: ${
                Array.isArray(errorData.username)
                  ? errorData.username.join(", ")
                  : errorData.username
              }`
            );
          }
          if (errorData.email) {
            errorMessages.push(
              `Email: ${
                Array.isArray(errorData.email)
                  ? errorData.email.join(", ")
                  : errorData.email
              }`
            );
          }
          if (errorData.password) {
            errorMessages.push(
              `Password: ${
                Array.isArray(errorData.password)
                  ? errorData.password.join(", ")
                  : errorData.password
              }`
            );
          }
          if (errorData.re_password) {
            errorMessages.push(
              `Confirm Password: ${
                Array.isArray(errorData.re_password)
                  ? errorData.re_password.join(", ")
                  : errorData.re_password
              }`
            );
          }
          if (errorData.first_name) {
            errorMessages.push(
              `First Name: ${
                Array.isArray(errorData.first_name)
                  ? errorData.first_name.join(", ")
                  : errorData.first_name
              }`
            );
          }
          if (errorData.last_name) {
            errorMessages.push(
              `Last Name: ${
                Array.isArray(errorData.last_name)
                  ? errorData.last_name.join(", ")
                  : errorData.last_name
              }`
            );
          }
          if (errorData.cnic) {
            errorMessages.push(
              `CNIC: ${
                Array.isArray(errorData.cnic)
                  ? errorData.cnic.join(", ")
                  : errorData.cnic
              }`
            );
          }
          if (errorData.phone) {
            errorMessages.push(
              `Phone: ${
                Array.isArray(errorData.phone)
                  ? errorData.phone.join(", ")
                  : errorData.phone
              }`
            );
          }
          if (errorData.gender) {
            errorMessages.push(
              `Gender: ${
                Array.isArray(errorData.gender)
                  ? errorData.gender.join(", ")
                  : errorData.gender
              }`
            );
          }
          if (errorData.date_of_birth) {
            errorMessages.push(
              `Date of Birth: ${
                Array.isArray(errorData.date_of_birth)
                  ? errorData.date_of_birth.join(", ")
                  : errorData.date_of_birth
              }`
            );
          }
          if (errorData.license_number) {
            errorMessages.push(
              `License Number: ${
                Array.isArray(errorData.license_number)
                  ? errorData.license_number.join(", ")
                  : errorData.license_number
              }`
            );
          }
          if (errorData.non_field_errors) {
            errorMessages.push(
              `General: ${
                Array.isArray(errorData.non_field_errors)
                  ? errorData.non_field_errors.join(", ")
                  : errorData.non_field_errors
              }`
            );
          }

          // If we have specific field errors, show them
          if (errorMessages.length > 0) {
            errorMessage = errorMessages.join("\n");
          } else if (errorData.detail) {
            errorMessage = errorData.detail;
          } else {
            errorMessage =
              "Registration failed. Please check your input and try again.";
          }
        } catch (parseError) {
          console.log("❌ Could not parse error response as JSON:", parseError);

          // Try to get text response
          try {
            const errorText = await response.text();
            console.log("📋 Error response text:", errorText);
            errorMessage = `Registration failed (${response.status}): ${errorText}`;
          } catch (textError) {
            console.log("❌ Could not read error response as text:", textError);
            errorMessage = `Registration failed with status ${response.status}. Please try again.`;
          }
        }

        console.log("🚨 Final error message:", errorMessage);
        setError(errorMessage);
        setLoading(false);
      }
    } catch (err) {
      console.error("❌ Network or other error during registration:", err);
      setError(
        "Registration failed. Please check your internet connection and try again."
      );
      setLoading(false);
    }
  };

  // Show activation success message
  if (registrationSuccess) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 mb-4">
              <FaCheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-3xl font-extrabold text-gray-900 mb-4">
              Account Created Successfully!
            </h2>
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
              <div className="flex items-center justify-center mb-4">
                <FaEnvelopeOpen className="h-8 w-8 text-blue-600 mr-3" />
                <h3 className="text-lg font-semibold text-blue-900">
                  Check Your Email
                </h3>
              </div>
              <p className="text-blue-800 mb-4">
                We&apos;ve sent an account activation link to:
              </p>
              <p className="text-blue-900 font-medium mb-4">{userEmail}</p>
              <div className="bg-blue-100 border border-blue-300 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Next Steps:</strong>
                </p>
                <ol className="text-sm text-blue-800 mt-2 space-y-1">
                  <li>1. Check your email inbox (and spam folder)</li>
                  <li>2. Click the activation link in the email</li>
                  <li>3. Return here to sign in with your credentials</li>
                </ol>
              </div>
            </div>
            <div className="space-y-4">
              <Link
                href="/login"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Go to Login
              </Link>
              <button
                onClick={() => {
                  setRegistrationSuccess(false);
                  setFormData({
                    username: "",
                    email: "",
                    password: "",
                    re_password: "",
                    first_name: "",
                    last_name: "",
                    gender: "",
                    cnic: "",
                    phone: "",
                    date_of_birth: "",
                    is_patient: false,
                    is_doctor: false,
                    license_number: "",
                  });
                }}
                className="w-full flex justify-center py-3 px-4 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                Create Another Account
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Create your account
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Or{" "}
            <Link
              href="/login"
              className="font-medium text-blue-600 hover:text-blue-500"
            >
              sign in to your existing account
            </Link>
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
              <div className="font-medium mb-1">Registration Error:</div>
              <div className="text-sm whitespace-pre-line">{error}</div>
            </div>
          )}

          <div className="space-y-4">
            {/* Username */}
            <div>
              <label
                htmlFor="username"
                className="block text-sm font-medium text-gray-700"
              >
                Username <span className="text-red-600">*</span>
              </label>
              <div className="mt-1 relative">
                <input
                  id="username"
                  name="username"
                  type="text"
                  required
                  value={formData.username}
                  onChange={handleInputChange}
                  className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Enter username"
                />
                <FaUser className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                {fieldErrors.username && (
                  <div className="text-red-600 text-xs mt-1">
                    {fieldErrors.username}
                  </div>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700"
              >
                Email address
              </label>
              <div className="mt-1 relative">
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Enter email address"
                />
                <FaEnvelope className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>

            {/* First Name and Last Name */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="first_name"
                  className="block text-sm font-medium text-gray-700"
                >
                  First Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  type="text"
                  required
                  value={formData.first_name}
                  onChange={handleInputChange}
                  className="mt-1 relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="First name"
                />
                {fieldErrors.first_name && (
                  <div className="text-red-600 text-xs mt-1">
                    {fieldErrors.first_name}
                  </div>
                )}
              </div>
              <div>
                <label
                  htmlFor="last_name"
                  className="block text-sm font-medium text-gray-700"
                >
                  Last Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  type="text"
                  required
                  value={formData.last_name}
                  onChange={handleInputChange}
                  className="mt-1 relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Last name"
                />
                {fieldErrors.last_name && (
                  <div className="text-red-600 text-xs mt-1">
                    {fieldErrors.last_name}
                  </div>
                )}
              </div>
            </div>

            {/* Gender and Date of Birth */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="gender"
                  className="block text-sm font-medium text-gray-700"
                >
                  Gender
                </label>
                <select
                  id="gender"
                  name="gender"
                  required
                  value={formData.gender}
                  onChange={handleInputChange}
                  className="mt-1 relative block w-full px-3 py-2 border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                >
                  <option value="">Select gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label
                  htmlFor="date_of_birth"
                  className="block text-sm font-medium text-gray-700"
                >
                  Date of Birth
                </label>
                <div className="mt-1 relative">
                  <input
                    id="date_of_birth"
                    name="date_of_birth"
                    type="date"
                    required
                    value={formData.date_of_birth}
                    onChange={handleInputChange}
                    className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  />
                  <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                </div>
              </div>
            </div>

            {/* CNIC and Phone */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="cnic"
                  className="block text-sm font-medium text-gray-700"
                >
                  CNIC <span className="text-red-600">*</span>
                </label>
                <div className="mt-1 relative">
                  <input
                    id="cnic"
                    name="cnic"
                    type="text"
                    required
                    value={formData.cnic}
                    onChange={handleInputChange}
                    className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder="12345-1234567-1"
                  />
                  <FaIdCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  {fieldErrors.cnic && (
                    <div className="text-red-600 text-xs mt-1">
                      {fieldErrors.cnic}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <label
                  htmlFor="phone"
                  className="block text-sm font-medium text-gray-700"
                >
                  Phone Number <span className="text-red-600">*</span>
                </label>
                <div className="mt-1 relative">
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder="+923001234567"
                  />
                  <FaPhone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  {fieldErrors.phone && (
                    <div className="text-red-600 text-xs mt-1">
                      {fieldErrors.phone}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700"
              >
                Password <span className="text-red-600">*</span>
              </label>
              <div className="mt-1 relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  value={formData.password}
                  onChange={handleInputChange}
                  className="appearance-none relative block w-full px-3 py-2 pl-10 pr-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Enter password"
                />
                <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label
                htmlFor="re_password"
                className="block text-sm font-medium text-gray-700"
              >
                Confirm Password <span className="text-red-600">*</span>
              </label>
              <div className="mt-1 relative">
                <input
                  id="re_password"
                  name="re_password"
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={formData.re_password}
                  onChange={handleInputChange}
                  className="appearance-none relative block w-full px-3 py-2 pl-10 pr-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                  placeholder="Confirm password"
                />
                <FaLock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                </button>
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                I am a: <span className="text-red-600">*</span>
              </label>
              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="is_patient"
                    checked={formData.is_patient}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        is_patient: true,
                        is_doctor: false,
                      }))
                    }
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-3 text-sm text-gray-700">Patient</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="is_doctor"
                    checked={formData.is_doctor}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        is_doctor: true,
                        is_patient: false,
                      }))
                    }
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                  />
                  <span className="ml-3 text-sm text-gray-700">Doctor</span>
                </label>
              </div>
            </div>

            {/* License Number (for doctors only) */}
            {formData.is_doctor && (
              <div>
                <label
                  htmlFor="license_number"
                  className="block text-sm font-medium text-gray-700"
                >
                  Medical License Number <span className="text-red-600">*</span>
                </label>
                <div className="mt-1 relative">
                  <input
                    id="license_number"
                    name="license_number"
                    type="text"
                    required={formData.is_doctor}
                    value={formData.license_number}
                    onChange={handleInputChange}
                    className="appearance-none relative block w-full px-3 py-2 pl-10 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-lg focus:outline-none focus:ring-blue-500 focus:border-blue-500 focus:z-10 sm:text-sm"
                    placeholder="Enter your medical license number"
                  />
                  <FaIdCard className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  {fieldErrors.license_number && (
                    <div className="text-red-600 text-xs mt-1">
                      {fieldErrors.license_number}
                    </div>
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  Required for doctor registration
                </p>
              </div>
            )}
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default SignupPage;
