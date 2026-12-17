"use client";

import React, { useState, useEffect } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import { casesAPI } from "@/lib/api";
import { DoctorCase, DiagnosisResult } from "@/types/doctor";
import StatsCards from "@/components/doctor/StatsCards";
import CaseTabs from "@/components/doctor/CaseTabs";
import CaseCard from "@/components/doctor/CaseCard";
import CaseDetailsModal from "@/components/doctor/CaseDetailsModal";
import DiagnosisModal from "@/components/doctor/DiagnosisModal";
import NotificationModal from "@/components/NotificationModal";
import { FaSearch, FaFilter, FaFileMedical, FaSync } from "react-icons/fa";
import Image from "next/image";

const DoctorDashboard = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("all-cases");
  const [selectedCase, setSelectedCase] = useState<DoctorCase | null>(null);
  const [showCaseModal, setShowCaseModal] = useState(false);
  const [comments, setComments] = useState("");
  const [cases, setCases] = useState<DoctorCase[]>([]);
  const [loadingCases, setLoadingCases] = useState(true);
  const [casesError, setCasesError] = useState<string | null>(null);
  const [showDiagnosisModal, setShowDiagnosisModal] = useState(false);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [diagnosisResult, setDiagnosisResult] =
    useState<DiagnosisResult | null>(null);
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosisError, setDiagnosisError] = useState<string | null>(null);
  const [medicineDetails, setMedicineDetails] = useState("");
  const [prescriptionNotes, setPrescriptionNotes] = useState("");
  const [prescribing, setPrescribing] = useState(false);
  const [acceptingCase, setAcceptingCase] = useState(false);
  const [selectedImageModal, setSelectedImageModal] = useState<{
    show: boolean;
    image: string;
    alt: string;
  }>({
    show: false,
    image: "",
    alt: "",
  });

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

  const handleImageClick = (imageUrl: string, alt: string) => {
    setSelectedImageModal({
      show: true,
      image: imageUrl,
      alt: alt,
    });
  };

  const closeImageModal = () => {
    setSelectedImageModal({
      show: false,
      image: "",
      alt: "",
    });
  };

  const handleAcceptCase = async (caseItem: DoctorCase) => {
    try {
      setAcceptingCase(true);
      await casesAPI.acceptCase(caseItem.id);

      // Refetch cases to get updated data from server
      await fetchCases();

      showNotification(
        "success",
        "Case Accepted",
        "Case accepted successfully! You can now diagnose and prescribe."
      );
    } catch (_error) {
      console.error("❌ Error accepting case:", _error);
      showNotification(
        "error",
        "Accept Case Failed",
        "Failed to accept case. Please try again."
      );
    } finally {
      setAcceptingCase(false);
    }
  };

  // Fetch cases from API
  const fetchCases = async () => {
    try {
      setLoadingCases(true);
      setCasesError(null);
      const apiCases = await casesAPI.getMyCases();

      // API now returns full patient and doctor objects, no transformation needed
      setCases(apiCases);
      console.log("✅ Doctor cases fetched successfully:", apiCases);
    } catch (_error) {
      console.error("❌ Error fetching doctor cases:", _error);
      setCasesError("Failed to load cases. Please try again.");
    } finally {
      setLoadingCases(false);
    }
  };

  useEffect(() => {
    if (user?.id) {
      fetchCases();
    }
  }, [user?.id]);

  const handleViewCase = (caseItem: DoctorCase) => {
    setSelectedCase(caseItem);
    setComments(caseItem.comments || "");
  };

  const handleDiagnoseCase = (caseItem: DoctorCase) => {
    if (caseItem.status === "closed") {
      showNotification(
        "warning",
        "Cannot Diagnose",
        "Cannot diagnose a closed case. Please reopen the case if you need to make changes."
      );
      return;
    }

    if (caseItem.status === "pending") {
      showNotification(
        "info",
        "Please Accept",
        "Please accept this case first before you can diagnose it."
      );
      return;
    }

    setSelectedCase(caseItem);
    setSelectedImage(null);
    setDiagnosisResult(null);
    setDiagnosisError(null);
    setMedicineDetails("");
    setPrescriptionNotes("");
    setShowDiagnosisModal(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedImage(e.target.files[0]);
      setDiagnosisResult(null);
      setDiagnosisError(null);
    }
  };

  const handleRunDiagnosis = async () => {
    if (!selectedCase || !selectedImage) return;

    try {
      setDiagnosing(true);
      setDiagnosisError(null);
      const result = await casesAPI.diagnoseCase(
        selectedCase.id,
        selectedImage
      );
      setDiagnosisResult(result);
      console.log("✅ Diagnosis completed:", result);
    } catch (_error) {
      console.error("❌ Error running diagnosis:", _error);
      setDiagnosisError("Failed to run diagnosis. Please try again.");
    } finally {
      setDiagnosing(false);
    }
  };

  const handlePrescribeCase = async () => {
    if (!selectedCase || !diagnosisResult || !medicineDetails.trim()) return;

    try {
      setPrescribing(true);

      // First, update the case with diagnosis
      await casesAPI.updateCase(selectedCase.id, {
        diagnosis: `ML Prediction: ${diagnosisResult.result} (${(
          diagnosisResult.confidence * 100
        ).toFixed(1)}% confidence)\n${diagnosisResult.notes}`,
        status: "diagnosed",
      });

      // Then, create prescription using the prescribe API with medicine_details
      await casesAPI.prescribeCase(selectedCase.id, {
        case: selectedCase.id,
        medicine_details: medicineDetails, // API expects medicine_details
        notes: prescriptionNotes,
      });

      // Refetch cases to get updated data from server
      await fetchCases();

      showNotification(
        "success",
        "Diagnosis & Prescription Saved",
        "Diagnosis and prescription saved successfully!"
      );
      setShowDiagnosisModal(false);
      setMedicineDetails("");
      setPrescriptionNotes("");
    } catch (_error) {
      console.error("❌ Error saving diagnosis and prescription:", _error);
      showNotification(
        "error",
        "Save Diagnosis & Prescription Failed",
        "Failed to save diagnosis and prescription. Please try again."
      );
    } finally {
      setPrescribing(false);
    }
  };

  const handlePrintCase = (caseItem: DoctorCase) => {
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

  const getFilteredCases = () => {
    switch (activeTab) {
      case "pending":
        return cases.filter((caseItem) => caseItem.status === "pending");
      case "in-progress":
        return cases.filter((caseItem) => caseItem.status === "in_progress");
      case "diagnosed":
        return cases.filter((caseItem) => caseItem.status === "diagnosed");
      case "completed":
        return cases.filter(
          (caseItem) =>
            caseItem.status === "completed" || caseItem.status === "closed"
        );
      default:
        return cases;
    }
  };

  const filteredCases = getFilteredCases();

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                Doctor Dashboard
              </h1>
              <p className="text-gray-600">
                Welcome back, {user?.username || "Doctor"}! Manage your patient
                cases here.
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          <StatsCards cases={cases} />

          {/* Tabs */}
          <CaseTabs
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            cases={cases}
          />

          {/* Tab Content */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
            <div className="p-6">
              {/* Search and Filter */}
              <div className="flex flex-col sm:flex-row gap-4 mb-6">
                <div className="flex-1">
                  <div className="relative">
                    <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search cases or patients..."
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <FaFilter className="w-4 h-4" />
                    <span>Filter</span>
                  </button>
                  <button
                    onClick={fetchCases}
                    disabled={loadingCases}
                    className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loadingCases ? (
                      <div className="w-4 h-4 border-2 border-gray-600 border-t-transparent rounded-full animate-spin"></div>
                    ) : (
                      <FaSync className="w-4 h-4" />
                    )}
                    <span>Refresh</span>
                  </button>
                </div>
              </div>

              {/* Cases List */}
              <div className="space-y-4">
                {loadingCases ? (
                  <div className="text-center py-12">
                    <p className="text-gray-600">Loading cases...</p>
                  </div>
                ) : casesError ? (
                  <div className="text-center py-12 text-red-600">
                    <p>{casesError}</p>
                  </div>
                ) : filteredCases.length === 0 ? (
                  <div className="text-center py-12">
                    <FaFileMedical className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600">
                      No cases found for this filter.
                    </p>
                  </div>
                ) : (
                  filteredCases.map((caseItem) => (
                    // <></>
                    <CaseCard
                      key={caseItem.id}
                      caseItem={caseItem}
                      onViewCase={handleViewCase}
                      onDiagnoseCase={handleDiagnoseCase}
                      onAcceptCase={handleAcceptCase}
                      onPrintCase={handlePrintCase}
                      getStatusColor={getStatusColor}
                      getStatusText={getStatusText}
                      currentUserRole="doctor"
                      acceptingCase={acceptingCase}
                    />
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Case Details Modal */}
        {selectedCase && (
          <CaseDetailsModal
            selectedCase={selectedCase}
            showCaseModal={showCaseModal}
            setShowCaseModal={setShowCaseModal}
            comments={comments}
            setComments={setComments}
            onAcceptCase={handleAcceptCase}
            currentUserRole="doctor"
            onImageClick={handleImageClick}
            acceptingCase={acceptingCase}
          />
        )}

        {/* Diagnosis Modal */}
        {selectedCase && (
          <DiagnosisModal
            selectedCase={selectedCase}
            showDiagnosisModal={showDiagnosisModal}
            setShowDiagnosisModal={setShowDiagnosisModal}
            selectedImage={selectedImage}
            diagnosisResult={diagnosisResult}
            diagnosing={diagnosing}
            diagnosisError={diagnosisError}
            onImageUpload={handleImageUpload}
            onRunDiagnosis={handleRunDiagnosis}
            medicineDetails={medicineDetails}
            setMedicineDetails={setMedicineDetails}
            prescriptionNotes={prescriptionNotes}
            setPrescriptionNotes={setPrescriptionNotes}
            onPrescribeCase={handlePrescribeCase}
            prescribing={prescribing}
          />
        )}

        {/* Image Modal */}
        {selectedImageModal.show && (
          <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-4xl max-h-[90vh] overflow-hidden relative">
              <Image
                src={selectedImageModal.image}
                alt={selectedImageModal.alt}
                width={400}
                height={300}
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

        {/* Notification Modal */}
        <NotificationModal
          isOpen={notification.isOpen}
          onClose={closeNotification}
          type={notification.type}
          title={notification.title}
          message={notification.message}
        />
      </div>
    </ProtectedRoute>
  );
};

export default DoctorDashboard;
