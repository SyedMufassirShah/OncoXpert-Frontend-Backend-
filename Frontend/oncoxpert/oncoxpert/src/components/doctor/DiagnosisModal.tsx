import React from "react";
import {
  FaUpload,
  FaBrain,
  FaCheckCircle,
  FaExclamationTriangle,
  FaPills,
  FaComments,
} from "react-icons/fa";
import { DoctorCase, DiagnosisResult } from "@/types/doctor";

interface DiagnosisModalProps {
  selectedCase: DoctorCase;
  showDiagnosisModal: boolean;
  setShowDiagnosisModal: (show: boolean) => void;
  selectedImage: File | null;
  diagnosisResult: DiagnosisResult | null;
  diagnosing: boolean;
  diagnosisError: string | null;
  onImageUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onRunDiagnosis: () => void;
  medicineDetails: string;
  setMedicineDetails: (details: string) => void;
  prescriptionNotes: string;
  setPrescriptionNotes: (notes: string) => void;
  onPrescribeCase: () => void;
  prescribing: boolean;
}

const DiagnosisModal: React.FC<DiagnosisModalProps> = ({
  selectedCase,
  showDiagnosisModal,
  setShowDiagnosisModal,
  selectedImage,
  diagnosisResult,
  diagnosing,
  diagnosisError,
  onImageUpload,
  onRunDiagnosis,
  medicineDetails,
  setMedicineDetails,
  prescriptionNotes,
  setPrescriptionNotes,
  onPrescribeCase,
  prescribing,
}) => {
  if (!showDiagnosisModal || !selectedCase) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Diagnose Case #{selectedCase.id}
            </h2>
            <button
              onClick={() => setShowDiagnosisModal(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          {/* Step Indicators */}
          <div className="mb-6">
            <div className="flex items-center justify-center space-x-4">
              <div
                className={`flex items-center ${
                  diagnosisResult ? "text-green-600" : "text-blue-600"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    diagnosisResult
                      ? "bg-green-100 text-green-600"
                      : "bg-blue-100 text-blue-600"
                  }`}
                >
                  1
                </div>
                <span className="ml-2 font-medium">AI Diagnosis</span>
                {diagnosisResult && (
                  <FaCheckCircle className="ml-2 text-green-600" />
                )}
              </div>
              <div className="w-8 h-1 bg-gray-300"></div>
              <div
                className={`flex items-center ${
                  diagnosisResult ? "text-blue-600" : "text-gray-400"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    diagnosisResult
                      ? "bg-blue-100 text-blue-600"
                      : "bg-gray-100 text-gray-400"
                  }`}
                >
                  2
                </div>
                <span className="ml-2 font-medium">Prescription</span>
              </div>
            </div>
          </div>

          {selectedCase.status === "closed" && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center text-red-700">
                <FaExclamationTriangle className="mr-2" />
                <span className="font-medium">Case is Closed</span>
              </div>
              <p className="text-sm text-red-600 mt-1">
                This case has been closed and cannot be diagnosed. Please reopen
                the case if you need to make changes.
              </p>
            </div>
          )}

          {/* Patient Info */}
          <div className="bg-gray-50 rounded-lg text-gray-900 p-4 mb-6">
            <h3 className="font-semibold mb-2">Patient Information</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Name:</span>
                <span className="ml-2 font-medium">
                  {selectedCase.patient.username}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Age:</span>
                <span className="ml-2 font-medium">
                  {new Date().getFullYear() -
                    new Date(
                      selectedCase.patient.date_of_birth
                    ).getFullYear()}{" "}
                  years
                </span>
              </div>
              <div>
                <span className="text-gray-600">Gender:</span>
                <span className="ml-2 font-medium">
                  {selectedCase.patient.gender}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Specialization:</span>
                <span className="ml-2 font-medium">
                  {selectedCase.specialization_required}
                </span>
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
              <FaUpload className="mr-2 text-blue-600" />
              Step 1: Upload Medical Image
            </h3>
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center ${
                selectedCase.status === "closed"
                  ? "border-gray-300 bg-gray-50"
                  : "border-gray-300"
              }`}
            >
              <input
                type="file"
                accept="image/*"
                onChange={onImageUpload}
                className="hidden"
                id="image-upload"
                disabled={selectedCase.status === "closed"}
              />
              <label
                htmlFor="image-upload"
                className={`cursor-pointer flex flex-col items-center ${
                  selectedCase.status === "closed"
                    ? "cursor-not-allowed opacity-50"
                    : ""
                }`}
              >
                <FaUpload
                  className={`w-8 h-8 mb-2 ${
                    selectedCase.status === "closed"
                      ? "text-gray-400"
                      : "text-gray-400"
                  }`}
                />
                <span
                  className={`${
                    selectedCase.status === "closed"
                      ? "text-gray-400"
                      : "text-gray-600"
                  }`}
                >
                  {selectedCase.status === "closed"
                    ? "Diagnosis disabled for closed case"
                    : selectedImage
                    ? selectedImage.name
                    : "Click to upload medical image"}
                </span>
              </label>
            </div>
            {selectedImage && selectedCase.status !== "closed" && (
              <div className="mt-4">
                <p className="text-sm text-gray-600">
                  Selected: {selectedImage.name} (
                  {(selectedImage.size / 1024 / 1024).toFixed(2)} MB)
                </p>
              </div>
            )}
          </div>

          {/* Run Diagnosis Button */}
          {selectedImage && selectedCase.status !== "closed" && (
            <div className="mb-6">
              <button
                onClick={onRunDiagnosis}
                disabled={diagnosing}
                className="w-full bg-purple-600 text-white py-3 px-4 rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
              >
                <FaBrain className="mr-2" />
                {diagnosing ? "Running Diagnosis..." : "Run AI Diagnosis"}
              </button>
            </div>
          )}

          {/* Diagnosis Error */}
          {diagnosisError && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center">
                <FaExclamationTriangle className="text-red-500 mr-2" />
                <span className="text-red-700">{diagnosisError}</span>
              </div>
            </div>
          )}

          {/* Diagnosis Results */}
          {diagnosisResult && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <FaBrain className="mr-2 text-purple-600" />
                AI Diagnosis Results
              </h3>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="grid grid-cols-1 gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 font-medium">Result:</span>
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-medium ${
                        diagnosisResult.result === "Malignant"
                          ? "bg-red-100 text-red-800"
                          : "bg-green-100 text-green-800"
                      }`}
                    >
                      {diagnosisResult.result}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 font-medium">
                      Confidence:
                    </span>
                    <span className="font-medium text-gray-900">
                      {(diagnosisResult.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-700 font-medium">Model:</span>
                    <span className="font-medium text-gray-900">
                      {diagnosisResult.notes}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Prescription Fields */}
          {diagnosisResult && (
            <div className="mb-6">
              <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
                <FaPills className="mr-2 text-blue-600" />
                Step 2: Prescription Details
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Medicine Details
                  </label>
                  <textarea
                    value={medicineDetails}
                    onChange={(e) => setMedicineDetails(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter medicine details (e.g., Cisplatin 50mg)"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <FaComments className="mr-2" />
                    Prescription Notes
                  </label>
                  <textarea
                    value={prescriptionNotes}
                    onChange={(e) => setPrescriptionNotes(e.target.value)}
                    rows={3}
                    className="w-full px-3 py-2 text-gray-900 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter prescription notes (e.g., Administer once daily after meals)"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex justify-end space-x-4 pt-4 border-t">
            <button
              onClick={() => setShowDiagnosisModal(false)}
              className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            {diagnosisResult && (
              <button
                onClick={onPrescribeCase}
                disabled={prescribing || !medicineDetails.trim()}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                <FaCheckCircle className="mr-2" />
                {prescribing
                  ? "Prescribing..."
                  : "Save Diagnosis & Prescription"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiagnosisModal;
