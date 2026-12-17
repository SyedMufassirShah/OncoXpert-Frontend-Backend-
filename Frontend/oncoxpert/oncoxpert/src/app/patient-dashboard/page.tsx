"use client";

import React, { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import {
  doctorsAPI,
  casesAPI,
  symptomsAPI,
  CancerCase,
  CaseSymptom,
} from "@/lib/api";
import {
  FaPlus,
  FaUserMd,
  FaFileMedical,
  FaCalendarAlt,
  FaClock,
  FaEye,
  FaTrash,
  FaSearch,
  FaFilter,
  FaPrint,
} from "react-icons/fa";
import ConfirmationModal from "@/components/ConfirmationModal";
import NotificationModal from "@/components/NotificationModal";
import Image from "next/image";

interface DoctorForSelection {
  id: number;
  user_uid: string;
  username: string;
  email: string;
  specialization: string;
  experience_years: number;
  rating: number;
}

const PatientDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("my-cases");
  const [showCreateCase, setShowCreateCase] = useState(false);
  const [selectedDoctor, setSelectedDoctor] =
    useState<DoctorForSelection | null>(null);
  const [selectedSymptoms, setSelectedSymptoms] = useState<CaseSymptom[]>([]);
  const [description, setDescription] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [allDoctors, setAllDoctors] = useState<DoctorForSelection[]>([]);
  const [allSymptoms, setAllSymptoms] = useState<CaseSymptom[]>([]);
  const [myCases, setMyCases] = useState<CancerCase[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [loadingSymptoms, setLoadingSymptoms] = useState(true);
  const [loadingCases, setLoadingCases] = useState(true);
  const [creatingCase, setCreatingCase] = useState(false);
  const [doctorsError, setDoctorsError] = useState<string | null>(null);
  const [symptomsError, setSymptomsError] = useState<string | null>(null);
  const [casesError, setCasesError] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{
    doctor?: string;
    symptoms?: string;
    description?: string;
  }>({});
  const [deletingCase, setDeletingCase] = useState(false);
  const [selectedImageModal, setSelectedImageModal] = useState<{
    show: boolean;
    image: string;
    alt: string;
  }>({
    show: false,
    image: "",
    alt: "",
  });
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [caseToDelete, setCaseToDelete] = useState<number | null>(null);

  // Notification modal state
  const [notification, setNotification] = useState<{
    isOpen: boolean;
    type: "success" | "error" | "warning" | "info";
    title: string;
    message: string;
  }>({
    isOpen: false,
    type: "info",
    title: "",
    message: "",
  });

  const showNotification = (
    type: "success" | "error" | "warning" | "info",
    title: string,
    message: string
  ) => {
    setNotification({
      isOpen: true,
      type,
      title,
      message,
    });
  };

  const closeNotification = () => {
    setNotification((prev) => ({ ...prev, isOpen: false }));
  };

  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoadingDoctors(true);
        setDoctorsError(null);
        const doctors = await doctorsAPI.getAllDoctors();
        const transformedDoctors: DoctorForSelection[] = doctors.map(
          (doctor) => ({
            id: doctor.user.id,
            user_uid: doctor.user.user_uid,
            username: doctor.user.username,
            email: doctor.user.email,
            specialization: doctor.specialization,
            experience_years: 10,
            rating: 4.5,
          })
        );
        setAllDoctors(transformedDoctors);
      } catch {
        setDoctorsError("Failed to load doctors. Please try again.");
      } finally {
        setLoadingDoctors(false);
      }
    };
    fetchDoctors();
  }, []);

  useEffect(() => {
    const fetchSymptoms = async () => {
      try {
        setLoadingSymptoms(true);
        setSymptomsError(null);
        const symptoms = await symptomsAPI.getAllSymptoms();
        setAllSymptoms(symptoms);
      } catch {
        setSymptomsError("Failed to load symptoms. Please try again.");
      } finally {
        setLoadingSymptoms(false);
      }
    };
    fetchSymptoms();
  }, []);

  useEffect(() => {
    const fetchMyCases = async () => {
      try {
        setLoadingCases(true);
        setCasesError(null);
        const cases = await casesAPI.getMyCases();
        if (!Array.isArray(cases)) {
          setCasesError("Invalid data format received from server.");
          setMyCases([]);
          return;
        }
        setMyCases(cases);
      } catch {
        setCasesError("Failed to load your cases. Please try again.");
        setMyCases([]);
      } finally {
        setLoadingCases(false);
      }
    };
    if (user?.id) {
      fetchMyCases();
    }
  }, [user?.id]);

  const handleAddSymptom = (symptom: CaseSymptom) => {
    if (!selectedSymptoms.find((s) => s.id === symptom.id)) {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
  };

  const handleRemoveSymptom = (symptomId: number) => {
    setSelectedSymptoms(selectedSymptoms.filter((s) => s.id !== symptomId));
  };

  const handleSuggestionClick = (symptom: CaseSymptom) => {
    handleAddSymptom(symptom);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newImages = Array.from(e.target.files);
      setSelectedImages([...selectedImages, ...newImages]);
    }
  };

  const handleRemoveImage = (index: number) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  // const handleImageClick = (imageUrl: string, alt: string) => {
  //   setSelectedImageModal({
  //     show: true,
  //     image: imageUrl,
  //     alt: alt,
  //   });
  // };

  const closeImageModal = () => {
    setSelectedImageModal({
      show: false,
      image: "",
      alt: "",
    });
  };

  const handleDeleteCaseClick = (caseId: number) => {
    setCaseToDelete(caseId);
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = async () => {
    if (!caseToDelete) return;
    setDeletingCase(true);
    try {
      await casesAPI.deleteCase(caseToDelete);
      setMyCases((prevCases) =>
        prevCases.filter((caseItem) => caseItem.id !== caseToDelete)
      );
      setShowDeleteModal(false);
      setCaseToDelete(null);
    } catch {
      // Optionally show an error modal here
    } finally {
      setDeletingCase(false);
    }
  };

  const printCase = (caseItem: CancerCase) => {
    // Create a new window for printing
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      showNotification(
        "error",
        "Print Failed",
        "Please allow popups to print case reports"
      );
      return;
    }

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Medical Case Report - ${caseItem.id}</title>
          <style>
            @page {
              size: A4;
              margin: 1cm;
            }
            
            body {
              font-family: 'Times New Roman', serif;
              line-height: 1.4;
              margin: 0;
              padding: 20px;
              color: #000;
              font-size: 12px;
            }
            
            .header {
              text-align: center;
              border-bottom: 2px solid #000;
              padding-bottom: 15px;
              margin-bottom: 20px;
            }
            
            .header h1 {
              margin: 0;
              font-size: 24px;
              font-weight: bold;
              color: #000;
            }
            
            .header p {
              margin: 5px 0;
              font-size: 14px;
            }
            
            .report-info {
              display: flex;
              justify-content: space-between;
              margin-bottom: 20px;
              font-size: 11px;
            }
            
            .section {
              margin-bottom: 15px;
              page-break-inside: avoid;
            }
            
            .section-title {
              font-size: 14px;
              font-weight: bold;
              border-bottom: 1px solid #000;
              padding-bottom: 3px;
              margin-bottom: 8px;
              text-transform: uppercase;
            }
            
            .info-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
            }
            
            .info-card {
              border: 1px solid #ccc;
              padding: 8px;
              background-color: #f9f9f9;
            }
            
            .info-card h4 {
              margin: 0 0 5px 0;
              font-size: 12px;
              font-weight: bold;
              text-transform: uppercase;
            }
            
            .info-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 3px;
              font-size: 11px;
            }
            
            .info-label {
              font-weight: bold;
              min-width: 80px;
            }
            
            .info-value {
              text-align: right;
              flex: 1;
            }
            
            .diagnosis-section {
              border: 2px solid #000;
              padding: 10px;
              margin: 10px 0;
              background-color: #fff;
            }
            
            .diagnosis-title {
              font-size: 14px;
              font-weight: bold;
              text-align: center;
              margin-bottom: 8px;
              text-transform: uppercase;
            }
            
            .diagnosis-content {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
            }
            
            .diagnosis-item {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            
            .prescription-section {
              border: 2px solid #000;
              padding: 10px;
              margin: 10px 0;
              background-color: #fff;
            }
            
            .prescription-title {
              font-size: 14px;
              font-weight: bold;
              text-align: center;
              margin-bottom: 8px;
              text-transform: uppercase;
            }
            
            .medication {
              font-weight: bold;
              margin-bottom: 5px;
              font-size: 13px;
            }
            
            .notes {
              font-style: italic;
              margin-bottom: 5px;
            }
            
            .symptoms-list {
              display: flex;
              flex-wrap: wrap;
              gap: 5px;
              margin-top: 5px;
            }
            
            .symptom-tag {
              background-color: #e0e0e0;
              border: 1px solid #999;
              padding: 2px 6px;
              border-radius: 3px;
              font-size: 10px;
            }
            
            .description {
              border: 1px solid #ccc;
              padding: 8px;
              background-color: #f9f9f9;
              margin: 10px 0;
            }
            
            .footer {
              margin-top: 20px;
              text-align: center;
              font-size: 10px;
              border-top: 1px solid #ccc;
              padding-top: 10px;
            }
            
            .signature-line {
              margin-top: 30px;
              display: flex;
              justify-content: space-between;
            }
            
            .signature-box {
              text-align: center;
              width: 200px;
            }
            
            .signature-line-rule {
              border-top: 1px solid #000;
              margin-top: 25px;
              margin-bottom: 5px;
            }
            
            @media print {
              body { margin: 0; }
              .header { margin-bottom: 15px; }
              .section { margin-bottom: 12px; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>ONCOXPERT MEDICAL CASE REPORT</h1>
            <p>Advanced Cancer Detection Platform</p>
            <p>Case ID: ${
              caseItem.id
            } | Generated: ${new Date().toLocaleDateString()}</p>
          </div>

          <div class="report-info">
            <div><strong>Report Type:</strong> Cancer Detection Analysis</div>
            <div><strong>Specialization:</strong> ${
              caseItem.specialization_required
            }</div>
            <div><strong>Status:</strong> ${caseItem.status.toUpperCase()}</div>
          </div>

          <div class="section">
            <div class="section-title">Patient & Doctor Information</div>
            <div class="info-grid">
              <div class="info-card">
                <h4>Patient Details</h4>
                <div class="info-row">
                  <span class="info-label">Name:</span>
                  <span class="info-value">${
                    caseItem.patient?.username || "N/A"
                  }</span>
                </div>
                <div class="info-row">
                  <span class="info-label">ID:</span>
                  <span class="info-value">${
                    caseItem.patient?.user_uid || "N/A"
                  }</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Age/Gender:</span>
                  <span class="info-value">${
                    caseItem.patient?.date_of_birth
                      ? Math.floor(
                          (new Date().getTime() -
                            new Date(
                              caseItem.patient.date_of_birth
                            ).getTime()) /
                            (365.25 * 24 * 60 * 60 * 1000)
                        )
                      : "N/A"
                  }/${caseItem.patient?.gender || "N/A"}</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Contact:</span>
                  <span class="info-value">${
                    caseItem.patient?.phone || "N/A"
                  }</span>
                </div>
              </div>
              
              <div class="info-card">
                <h4>Assigned Doctor</h4>
                <div class="info-row">
                  <span class="info-label">Name:</span>
                  <span class="info-value">${
                    caseItem.doctor?.username || "Not Assigned"
                  }</span>
                </div>
                <div class="info-row">
                  <span class="info-label">ID:</span>
                  <span class="info-value">${
                    caseItem.doctor?.user_uid || "N/A"
                  }</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Contact:</span>
                  <span class="info-value">${
                    caseItem.doctor?.phone || "N/A"
                  }</span>
                </div>
                <div class="info-row">
                  <span class="info-label">Email:</span>
                  <span class="info-value">${
                    caseItem.doctor?.email || "N/A"
                  }</span>
                </div>
              </div>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Case Description & Symptoms</div>
            <div class="description">
              <strong>Description:</strong> ${
                caseItem.description || "No description provided"
              }
            </div>
            <div class="symptoms-list">
              <strong>Symptoms:</strong>
              ${caseItem.symptoms
                .map(
                  (symptom) => `
                <span class="symptom-tag">${symptom.name}</span>
              `
                )
                .join("")}
            </div>
          </div>

          ${
            caseItem.diagnosis
              ? `
          <div class="section">
            <div class="diagnosis-section">
              <div class="diagnosis-title">AI Detection Results</div>
              <div class="diagnosis-content">
                <div>
                  <div class="diagnosis-item">
                    <span class="info-label">Detection Result:</span>
                    <span class="info-value"><strong>${caseItem.diagnosis.result.toUpperCase()}</strong></span>
                  </div>
                  <div class="diagnosis-item">
                    <span class="info-label">Confidence Level:</span>
                    <span class="info-value">${(
                      caseItem.diagnosis.confidence * 100
                    ).toFixed(1)}%</span>
                  </div>
                </div>
                <div>
                  <div class="diagnosis-item">
                    <span class="info-label">Analysis Model:</span>
                    <span class="info-value">Lung-Oncology AI</span>
                  </div>
                  <div class="diagnosis-item">
                    <span class="info-label">Analysis Date:</span>
                    <span class="info-value">${new Date(
                      caseItem.created_at
                    ).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              ${
                caseItem.diagnosis.notes
                  ? `
              <div style="margin-top: 8px; font-size: 11px; font-style: italic;">
                <strong>AI Notes:</strong> ${caseItem.diagnosis.notes}
              </div>
              `
                  : ""
              }
            </div>
          </div>
          `
              : ""
          }

          ${
            caseItem.prescription
              ? `
          <div class="section">
            <div class="prescription-section">
              <div class="prescription-title">Medical Prescription</div>
              <div class="medication">
                <strong>Medication:</strong> ${caseItem.prescription.medication}
              </div>
              ${
                caseItem.prescription.notes
                  ? `
              <div class="notes">
                <strong>Instructions:</strong> ${caseItem.prescription.notes}
              </div>
              `
                  : ""
              }
              <div style="font-size: 11px; margin-top: 5px;">
                <strong>Prescribed:</strong> ${new Date(
                  caseItem.prescription.created_at
                ).toLocaleDateString()}
              </div>
            </div>
          </div>
          `
              : ""
          }

          <div class="signature-line">
            <div class="signature-box">
              <div class="signature-line-rule"></div>
              <div style="font-size: 10px;">Patient Signature</div>
            </div>
            <div class="signature-box">
              <div class="signature-line-rule"></div>
              <div style="font-size: 10px;">Doctor Signature</div>
            </div>
          </div>

          <div class="footer">
            <p><strong>OncoXpert - Advanced Cancer Detection Platform</strong></p>
            <p>This report is generated by AI-assisted medical analysis. For questions, contact your healthcare provider.</p>
            <p>Report generated on ${new Date().toLocaleDateString()} at ${new Date().toLocaleTimeString()}</p>
          </div>
        </body>
      </html>
    `;

    // Write content to the new window
    printWindow.document.write(printContent);
    printWindow.document.close();

    // Wait for content to load and then print
    setTimeout(() => {
      try {
        printWindow.focus(); // Focus the window
        printWindow.print(); // Trigger print dialog
        // Close the window after a delay to allow printing
        setTimeout(() => {
          printWindow.close();
        }, 1000);
      } catch (error) {
        console.error("Print error:", error);
        showNotification(
          "error",
          "Print Failed",
          "Print failed. Please try again or use Ctrl+P to print manually."
        );
        printWindow.close();
      }
    }, 500);
  };

  const handleCreateCase = async () => {
    setValidationErrors({});
    const errors: {
      doctor?: string;
      symptoms?: string;
      description?: string;
    } = {};
    if (!selectedDoctor) {
      errors.doctor = "Please select a doctor";
    }
    if (selectedSymptoms.length === 0) {
      errors.symptoms = "Please select at least one symptom";
    }
    if (!description.trim()) {
      errors.description = "Please provide a description";
    }
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }
    try {
      setCreatingCase(true);

      console.log("👨‍⚕️ Selected Doctor:", selectedDoctor);
      const caseData = {
        specialization_required: selectedDoctor!.specialization,
        description: description,
        symptom_ids: selectedSymptoms.map((s) => s.id),
        doctor_id: selectedDoctor!.id,
      };

      console.log("👨‍⚕️ Case Data:", caseData);
      const newCase = await casesAPI.createCase(caseData);
      setMyCases([...myCases, newCase]);
      setShowCreateCase(false);
      setSelectedDoctor(null);
      setSelectedSymptoms([]);
      setSelectedImages([]);
      setDescription("");
      setValidationErrors({});
    } catch {
      // Optionally show an error modal here
    } finally {
      setCreatingCase(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "diagnosed":
        return "bg-purple-100 text-purple-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "in_progress":
        return "In Progress";
      case "completed":
        return "Completed";
      case "cancelled":
        return "Cancelled";
      case "diagnosed":
        return "Diagnosed";
      case "closed":
        return "Closed";
      default:
        return status;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex justify-between items-center">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">
                  Patient Dashboard
                </h1>
                <p className="text-gray-800">
                  Welcome back, {user?.username}! Manage your cancer cases here.
                </p>
              </div>
              <button
                onClick={() => setShowCreateCase(true)}
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200 flex items-center space-x-2"
              >
                <FaPlus className="w-4 h-4" />
                <span>Create New Case</span>
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                <button
                  onClick={() => setActiveTab("my-cases")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === "my-cases"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-700 hover:text-gray-900 hover:border-gray-300"
                  }`}
                >
                  <FaFileMedical className="mr-2" />
                  My Cases
                </button>
                <button
                  onClick={() => setActiveTab("doctors")}
                  className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                    activeTab === "doctors"
                      ? "border-blue-500 text-blue-600"
                      : "border-transparent text-gray-700 hover:text-gray-900 hover:border-gray-300"
                  }`}
                >
                  <FaUserMd className="mr-2" />
                  Available Doctors
                </button>
              </nav>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {activeTab === "my-cases" && (
                <div className="space-y-6">
                  {/* Search and Filter */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                      <div className="relative">
                        <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
                        <input
                          type="text"
                          placeholder="Search cases..."
                          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-gray-700">
                        <FaFilter className="w-4 h-4" />
                        <span>Filter</span>
                      </button>
                    </div>
                  </div>

                  {/* Cases List */}
                  <div className="space-y-4">
                    {loadingCases ? (
                      <div className="text-center py-12">
                        <p className="text-gray-800">Loading your cases...</p>
                      </div>
                    ) : casesError ? (
                      <div className="text-center py-12 text-red-600">
                        {casesError}
                      </div>
                    ) : myCases.length === 0 ? (
                      <div className="text-center py-12">
                        <FaFileMedical className="w-12 h-12 text-gray-500 mx-auto mb-4" />
                        <p className="text-gray-800">
                          No cases found. Create your first case!
                        </p>
                      </div>
                    ) : (
                      myCases.map((caseItem) => (
                        <div
                          key={caseItem.id}
                          className="bg-gray-50 rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow"
                        >
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="text-lg font-semibold text-gray-900">
                                Case #{caseItem.id}
                              </h3>
                              <p className="text-gray-800">
                                Patient: {caseItem.patient.username}
                              </p>
                              <p className="text-gray-800">
                                Doctor:{" "}
                                {caseItem.doctor?.username || "Not assigned"}
                              </p>
                              <p className="text-gray-800">
                                Specialization:{" "}
                                {caseItem.specialization_required}
                              </p>
                            </div>
                            <div className="flex items-center space-x-2">
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                  caseItem.status
                                )}`}
                              >
                                {getStatusText(caseItem.status)}
                              </span>
                              <button className="text-blue-600 hover:text-blue-800">
                                <FaEye className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() =>
                                  handleDeleteCaseClick(caseItem.id)
                                }
                                disabled={deletingCase}
                                className="text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Delete Case"
                              >
                                {deletingCase ? (
                                  <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
                                ) : (
                                  <FaTrash className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={() => printCase(caseItem)}
                                className="text-green-600 hover:text-green-800"
                                title="Print Case"
                              >
                                <FaPrint className="w-4 h-4" />
                              </button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="flex items-center space-x-2">
                              <FaCalendarAlt className="text-gray-500" />
                              <span className="text-sm text-gray-800">
                                Created:{" "}
                                {new Date(
                                  caseItem.created_at
                                ).toLocaleDateString()}
                              </span>
                            </div>
                            {caseItem.updated_at && (
                              <div className="flex items-center space-x-2">
                                <FaClock className="text-gray-500" />
                                <span className="text-sm text-gray-800">
                                  Updated:{" "}
                                  {new Date(
                                    caseItem.updated_at
                                  ).toLocaleDateString()}
                                </span>
                              </div>
                            )}
                            <div className="flex items-center space-x-2">
                              <FaFileMedical className="text-gray-500" />
                              <span className="text-sm text-gray-800">
                                {caseItem.symptoms.length} symptoms
                              </span>
                            </div>
                          </div>

                          <div className="mb-4">
                            <h4 className="font-medium text-gray-900 mb-2">
                              Description:
                            </h4>
                            <p className="text-gray-800">
                              {caseItem.description}
                            </p>
                          </div>

                          <div className="mb-4">
                            <h4 className="font-medium text-gray-900 mb-2">
                              Symptoms:
                            </h4>
                            <div className="flex flex-wrap gap-2">
                              {caseItem.symptoms.map((symptom) => (
                                <span
                                  key={symptom.id}
                                  className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm"
                                >
                                  {symptom.name}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* {caseItem.images && caseItem.images.length > 0 && (
                            <div className="mb-4">
                              <h4 className="font-medium text-gray-900 mb-2">
                                Medical Images ({caseItem.images.length}):
                              </h4>
                              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                                {caseItem.images.map((image) => (
                                  <div
                                    key={image.id}
                                    className="relative group cursor-pointer"
                                  >
                                    <Image
                                      src={image.image}
                                      alt={`Medical image ${image.id}`}
                                      width={400}
                                      height={300}
                                      className="w-full h-24 object-cover rounded-lg border border-gray-200 hover:border-blue-300 transition-colors cursor-pointer"
                                      onClick={() =>
                                        handleImageClick(
                                          image.image,
                                          `Medical image ${image.id}`
                                        )
                                      }
                                      onError={(e) => {
                                        e.currentTarget.src =
                                          "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' fill='%23f3f4f6'/%3E%3Ctext x='50' y='50' font-family='Arial' font-size='12' fill='%236b7280' text-anchor='middle' dy='.3em'%3EImage%3C/text%3E%3C/svg%3E";
                                      }}
                                    />
                                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-200 rounded-lg flex items-center justify-center">
                                      <FaEye className="text-white opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )} */}

                          {caseItem.diagnosis && (
                            <div className="mb-4">
                              <h4 className="font-medium text-gray-900 mb-2">
                                Diagnosis:
                              </h4>
                              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                                <p className="text-green-800 font-medium mb-2">
                                  Result: {caseItem.diagnosis.result}
                                </p>
                                <p className="text-green-700 text-sm mb-2">
                                  Confidence:{" "}
                                  {(
                                    caseItem.diagnosis.confidence * 100
                                  ).toFixed(1)}
                                  %
                                </p>
                                {caseItem.diagnosis.notes && (
                                  <p className="text-green-700 text-sm">
                                    Notes: {caseItem.diagnosis.notes}
                                  </p>
                                )}
                              </div>
                            </div>
                          )}

                          {caseItem.prescription && (
                            <div className="mb-4">
                              <h4 className="font-medium text-gray-900 mb-2">
                                Prescription:
                              </h4>
                              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                                <p className="text-blue-800 font-medium mb-2">
                                  {caseItem.prescription.medication}
                                </p>
                                {caseItem.prescription.notes && (
                                  <p className="text-blue-700 text-sm">
                                    Notes: {caseItem.prescription.notes}
                                  </p>
                                )}
                                <p className="text-blue-600 text-xs mt-2">
                                  Prescribed:{" "}
                                  {new Date(
                                    caseItem.prescription.created_at
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          )}

                          {caseItem.comments && (
                            <div>
                              <h4 className="font-medium text-gray-900 mb-2">
                                Comments:
                              </h4>
                              <p className="text-gray-800">
                                {caseItem.comments}
                              </p>
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {activeTab === "doctors" && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {loadingDoctors ? (
                    <div className="col-span-full text-center py-12">
                      <p className="text-gray-800">Loading doctors...</p>
                    </div>
                  ) : doctorsError ? (
                    <div className="col-span-full text-center py-12 text-red-600">
                      {doctorsError}
                    </div>
                  ) : (
                    allDoctors.map((doctor) => (
                      <div
                        key={doctor.id}
                        className="bg-gray-50 rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow"
                      >
                        <div className="text-center mb-4">
                          <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-xl font-bold mx-auto mb-3">
                            {doctor.username.charAt(0)}
                          </div>
                          <h3 className="text-lg font-semibold text-gray-900">
                            {doctor.username}
                          </h3>
                          <p className="text-gray-800">
                            {doctor.specialization}
                          </p>
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between">
                            <span className="text-gray-800">Experience:</span>
                            <span className="font-medium text-gray-900">
                              {doctor.experience_years} years
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-800">Rating:</span>
                            <span className="font-medium text-gray-900">
                              ⭐ {doctor.rating}/5
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-800">Email:</span>
                            <span className="font-medium text-sm text-gray-900">
                              {doctor.email}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => {
                            setSelectedDoctor(doctor);
                            setShowCreateCase(true);
                            setActiveTab("my-cases");
                          }}
                          className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Select Doctor
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modals - Always render these */}
      {/* Create Case Modal */}
      {showCreateCase && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  Create New Cancer Case
                </h2>
                <button
                  onClick={() => setShowCreateCase(false)}
                  className="text-gray-500 hover:text-gray-700"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                {/* Doctor Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-2">
                    Select Doctor <span className="text-red-500">*</span>
                  </label>

                  {/* Debug Panel - Show selected doctor */}
                  {selectedDoctor && (
                    <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <p className="text-sm text-green-800">
                        <strong>Selected Doctor:</strong>{" "}
                        {selectedDoctor.username} (User ID: {selectedDoctor.id})
                      </p>
                    </div>
                  )}

                  {loadingDoctors ? (
                    <div className="text-center py-8">
                      <p className="text-gray-800">Loading doctors...</p>
                    </div>
                  ) : doctorsError ? (
                    <div className="text-center py-8 text-red-600">
                      {doctorsError}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-3">
                      {allDoctors.map((doctor) => (
                        <div
                          key={doctor.id}
                          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedDoctor?.id === doctor.id
                              ? "border-blue-500 bg-blue-50"
                              : validationErrors.doctor
                              ? "border-red-300 bg-red-50"
                              : "border-gray-300 hover:border-gray-400"
                          }`}
                          onClick={() => {
                            setSelectedDoctor(doctor);
                          }}
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium text-gray-900">
                                {doctor.username}
                                {selectedDoctor?.id === doctor.id && (
                                  <span className="ml-2 text-blue-600">
                                    ✓ Selected
                                  </span>
                                )}
                              </h4>
                              <p className="text-sm text-gray-800">
                                {doctor.specialization} •{" "}
                                {doctor.experience_years} years
                              </p>
                            </div>
                            <div className="text-right">
                              <div className="text-sm text-gray-800">
                                ⭐ {doctor.rating}/5
                              </div>
                              <div className="text-xs text-gray-500">
                                User ID: {doctor.id}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                  {validationErrors.doctor && (
                    <p className="text-red-500 text-xs mt-1">
                      {validationErrors.doctor}
                    </p>
                  )}
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-2">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className={`w-full px-3 text-black py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 placeholder-gray-500 ${
                      validationErrors.description
                        ? "border-red-300 focus:ring-red-500"
                        : "border-gray-300 focus:ring-blue-500"
                    }`}
                    placeholder="Describe your symptoms and concerns..."
                  />
                  {validationErrors.description && (
                    <p className="text-red-500 text-xs mt-1">
                      {validationErrors.description}
                    </p>
                  )}
                </div>

                {/* Symptoms */}
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-2">
                    Symptoms <span className="text-red-500">*</span>
                  </label>
                  {loadingSymptoms ? (
                    <div className="text-center py-8">
                      <p className="text-gray-800">Loading symptoms...</p>
                    </div>
                  ) : symptomsError ? (
                    <div className="text-center py-8 text-red-600">
                      {symptomsError}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {/* Common Symptoms */}
                      <div>
                        <p className="text-sm text-gray-800 mb-2">
                          Common symptoms:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {allSymptoms.slice(0, 8).map((symptom) => (
                            <button
                              key={symptom.id}
                              onClick={() => handleSuggestionClick(symptom)}
                              disabled={selectedSymptoms.some(
                                (s) => s.id === symptom.id
                              )}
                              className={`px-3 py-1 text-xs rounded-full border ${
                                selectedSymptoms.some(
                                  (s) => s.id === symptom.id
                                )
                                  ? "bg-gray-100 text-gray-500 border-gray-200"
                                  : "bg-blue-50 text-blue-800 border-blue-200 hover:bg-blue-100"
                              }`}
                            >
                              {symptom.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Added Symptoms */}
                      {selectedSymptoms.length > 0 && (
                        <div>
                          <p className="text-sm text-gray-800 mb-2">
                            Added symptoms:
                          </p>
                          <div className="space-y-2">
                            {selectedSymptoms.map((symptom) => (
                              <div
                                key={symptom.id}
                                className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-md"
                              >
                                <span className="text-sm text-gray-800">
                                  {symptom.name}
                                </span>
                                <button
                                  onClick={() =>
                                    handleRemoveSymptom(symptom.id)
                                  }
                                  className="text-red-500 hover:text-red-700"
                                >
                                  <FaTrash className="w-3 h-3" />
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {validationErrors.symptoms && (
                    <p className="text-red-500 text-xs mt-1">
                      {validationErrors.symptoms}
                    </p>
                  )}
                </div>

                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-800 mb-2">
                    Upload Medical Images (Optional)
                  </label>
                  <div className="space-y-3">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="block w-full text-sm text-gray-700 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    <p className="text-xs text-gray-600">
                      You can upload medical images to help with your case. This
                      is optional.
                    </p>

                    {selectedImages.length > 0 && (
                      <div>
                        <p className="text-sm text-gray-800 mb-2">
                          Selected images:
                        </p>
                        <div className="space-y-2">
                          {selectedImages.map((image, index) => (
                            <div
                              key={index}
                              className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-md"
                            >
                              <span className="text-sm text-gray-800">
                                {image.name}
                              </span>
                              <button
                                onClick={() => handleRemoveImage(index)}
                                className="text-red-500 hover:text-red-700"
                              >
                                <FaTrash className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-4 pt-4 border-t">
                  <button
                    onClick={() => setShowCreateCase(false)}
                    className="px-6 py-2 border border-gray-300 rounded-lg text-gray-800 hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleCreateCase}
                    className="px-6 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700"
                  >
                    {creatingCase ? "Creating..." : "Create Case"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {selectedImageModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden relative">
            <Image
              src={selectedImageModal.image}
              alt={selectedImageModal.alt}
              width={800}
              height={600}
              className="w-full h-full object-contain"
            />
            <button
              onClick={closeImageModal}
              className="absolute top-4 right-4 text-white text-4xl hover:text-gray-300 bg-black bg-opacity-50 rounded-full w-10 h-10 flex items-center justify-center"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Delete */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Case"
        message="Are you sure you want to delete this case? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        type="danger"
        loading={deletingCase}
      />

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notification.isOpen}
        onClose={closeNotification}
        type={notification.type}
        title={notification.title}
        message={notification.message}
      />
    </ProtectedRoute>
  );
};

export default PatientDashboard;
