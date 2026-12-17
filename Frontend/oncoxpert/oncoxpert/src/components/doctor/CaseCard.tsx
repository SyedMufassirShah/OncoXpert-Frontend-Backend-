import React from "react";
import {
  FaUser,
  FaImage,
  FaEye,
  FaBrain,
  FaUserMd,
  FaFileMedical,
  FaPrint,
} from "react-icons/fa";
import { DoctorCase } from "@/types/doctor";

interface CaseCardProps {
  caseItem: DoctorCase;
  onViewCase: (caseItem: DoctorCase) => void;
  onDiagnoseCase: (caseItem: DoctorCase) => void;
  onAcceptCase?: (caseItem: DoctorCase) => Promise<void>;
  onPrintCase?: (caseItem: DoctorCase) => void;
  getStatusColor: (status: string) => string;
  getStatusText: (status: string) => string;
  currentUserRole?: "doctor" | "patient";
  acceptingCase?: boolean;
}

const CaseCard: React.FC<CaseCardProps> = ({
  caseItem,
  onViewCase,
  onDiagnoseCase,
  onAcceptCase,
  onPrintCase,
  getStatusColor,
  getStatusText,
  currentUserRole = "doctor",
  acceptingCase = false,
}) => {
  console.log("🔍 Debug - Case item:", caseItem);

  const getDisplayName = () => {
    if (currentUserRole === "doctor") {
      return caseItem.patient.username;
    } else {
      return caseItem.doctor?.username || "Unassigned";
    }
  };

  const getDisplayRole = () => {
    if (currentUserRole === "doctor") {
      return "Patient";
    } else {
      return "Doctor";
    }
  };

  const getDisplayIcon = () => {
    if (currentUserRole === "doctor") {
      return <FaUser className="mr-1" />;
    } else {
      return <FaUserMd className="mr-1" />;
    }
  };

  return (
    <div className="bg-gray-50 rounded-lg p-6 border border-gray-200 hover:shadow-md transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">
            Case #{caseItem.id}
          </h3>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center">
              {getDisplayIcon()}
              <span className="font-medium">{getDisplayName()}</span>
              <span className="text-gray-500 ml-1">({getDisplayRole()})</span>
            </div>
            <div className="flex items-center">
              <FaImage className="mr-1" />
              <span>{caseItem.images?.length || 0} images</span>
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span
            className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
              caseItem.status
            )}`}
          >
            {getStatusText(caseItem.status)}
          </span>
          <button
            onClick={() => onViewCase(caseItem)}
            className="text-blue-600 hover:text-blue-800"
            title="View Case"
          >
            <FaEye className="w-4 h-4" />
          </button>
          {onPrintCase && (
            <button
              onClick={() => onPrintCase(caseItem)}
              className="text-green-600 hover:text-green-800"
              title="Print Case"
            >
              <FaPrint className="w-4 h-4" />
            </button>
          )}
          {currentUserRole === "doctor" && caseItem.status !== "closed" && (
            <button
              onClick={() => onDiagnoseCase(caseItem)}
              className="text-purple-600 hover:text-purple-800"
              title="Diagnose Case"
            >
              <FaBrain className="w-4 h-4" />
            </button>
          )}
          {currentUserRole === "doctor" && caseItem.status === "closed" && (
            <button
              disabled
              className="text-gray-400 cursor-not-allowed"
              title="Cannot diagnose closed case"
            >
              <FaBrain className="w-4 h-4" />
            </button>
          )}
          {currentUserRole === "doctor" &&
            caseItem.status === "pending" &&
            onAcceptCase && (
              <button
                onClick={() => onAcceptCase(caseItem)}
                disabled={acceptingCase}
                className="text-green-600 hover:text-green-800 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Accept Case"
              >
                {acceptingCase ? (
                  <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span className="text-sm font-medium">Accept</span>
                )}
              </button>
            )}
        </div>
      </div>

      {caseItem.status === "closed" && (
        <div className="mb-4 p-3 bg-gray-100 border border-gray-200 rounded-lg">
          <div className="flex items-center text-gray-600">
            <FaFileMedical className="mr-2" />
            <span className="text-sm font-medium">Case Closed</span>
          </div>
          <p className="text-xs text-gray-500 mt-1">
            This case has been closed and cannot be diagnosed or modified.
          </p>
        </div>
      )}

      {caseItem.description && (
        <div className="mb-4">
          <h4 className="font-medium text-gray-900 mb-2">Description:</h4>
          <p className="text-gray-700">{caseItem.description}</p>
        </div>
      )}

      <div className="mb-4">
        <h4 className="font-medium text-gray-900 mb-2">Symptoms:</h4>
        <div className="flex flex-wrap gap-2">
          {caseItem.symptoms.map((symptom, index) => (
            <span
              key={index}
              className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm"
            >
              {symptom.name}
            </span>
          ))}
        </div>
      </div>

      {caseItem.diagnosis && (
        <div className="mb-4">
          <h4 className="font-medium text-gray-900 mb-2">Diagnosis:</h4>
          <div className="bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="text-green-800 font-medium mb-2">
              Result: {caseItem.diagnosis.result}
            </p>
            <p className="text-green-700 text-sm mb-2">
              Confidence: {(caseItem.diagnosis.confidence * 100).toFixed(1)}%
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
          <h4 className="font-medium text-gray-900 mb-2">Prescription:</h4>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-blue-800 font-medium mb-2">
              {caseItem.prescription.medication}
            </p>
            {caseItem.prescription.notes && (
              <p className="text-blue-700 text-sm mb-2">
                Notes: {caseItem.prescription.notes}
              </p>
            )}
            <p className="text-blue-600 text-xs">
              Prescribed:{" "}
              {new Date(caseItem.prescription.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>
      )}

      {caseItem.comments && (
        <div>
          <h4 className="font-medium text-gray-900 mb-2">Comments:</h4>
          <p className="text-gray-700">{caseItem.comments}</p>
        </div>
      )}
    </div>
  );
};

export default CaseCard;
