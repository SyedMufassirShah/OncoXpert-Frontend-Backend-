import React from "react";
import {
  FaUser,
  FaFileMedical,
  FaStethoscope,
  FaPills,
  // FaComments,
  FaUserMd,
  // FaImage,
  // FaEye,
} from "react-icons/fa";
import { DoctorCase } from "@/types/doctor";
// import Image from "next/image";

interface CaseDetailsModalProps {
  selectedCase: DoctorCase;
  showCaseModal: boolean;
  setShowCaseModal: (show: boolean) => void;
  comments: string;
  setComments: (comments: string) => void;
  onAcceptCase?: (caseItem: DoctorCase) => void;
  currentUserRole?: "doctor" | "patient";
  onImageClick?: (imageUrl: string, alt: string) => void;
  acceptingCase?: boolean;
}

const CaseDetailsModal: React.FC<CaseDetailsModalProps> = ({
  selectedCase,
  showCaseModal,
  setShowCaseModal,
  // comments,
  // setComments,
  onAcceptCase,
  currentUserRole = "doctor",
  // onImageClick,
  acceptingCase = false,
}) => {
  if (!showCaseModal || !selectedCase) return null;

  const getDisplayName = () => {
    if (currentUserRole === "doctor") {
      return selectedCase.patient.username;
    } else {
      return selectedCase.doctor?.username || "Unassigned";
    }
  };

  const getDisplayRole = () => {
    if (currentUserRole === "doctor") {
      return "Patient";
    } else {
      return "Doctor";
    }
  };

  const getDisplayUser = () => {
    if (currentUserRole === "doctor") {
      return selectedCase.patient;
    } else {
      return selectedCase.doctor;
    }
  };

  const displayUser = getDisplayUser();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              Case #{selectedCase.id} - {getDisplayName()}
            </h2>
            <button
              onClick={() => setShowCaseModal(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User Information */}
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  {currentUserRole === "doctor" ? (
                    <FaUser className="mr-2 text-blue-600" />
                  ) : (
                    <FaUserMd className="mr-2 text-blue-600" />
                  )}
                  {getDisplayRole()} Information
                </h3>
                {displayUser ? (
                  <div className="bg-gray-50 rounded-lg p-4 text-gray-800 space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Name:</span>
                      <span className="font-medium">
                        {displayUser.username}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Email:</span>
                      <span className="font-medium">{displayUser.email}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Phone:</span>
                      <span className="font-medium">{displayUser.phone}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Gender:</span>
                      <span className="font-medium">{displayUser.gender}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Age:</span>
                      <span className="font-medium">
                        {new Date().getFullYear() -
                          new Date(
                            displayUser.date_of_birth
                          ).getFullYear()}{" "}
                        years
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">CNIC:</span>
                      <span className="font-medium">{displayUser.cnic}</span>
                    </div>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-4 text-center text-gray-500">
                    No {getDisplayRole().toLowerCase()} assigned yet
                  </div>
                )}
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaFileMedical className="mr-2 text-blue-600" />
                  Case Details
                </h3>
                <div className="bg-gray-50 rounded-lg p-4 text-gray-800 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Case ID:</span>
                    <span className="font-medium">{selectedCase.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Specialization:</span>
                    <span className="font-medium">
                      {selectedCase.specialization_required}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Created:</span>
                    <span className="font-medium">
                      {new Date(selectedCase.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Updated:</span>
                    <span className="font-medium">
                      {new Date(
                        selectedCase.updated_at || selectedCase.created_at
                      ).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Images:</span>
                    <span className="font-medium">
                      {selectedCase.images?.length || 0}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaStethoscope className="mr-2 text-blue-600" />
                  Symptoms
                </h3>
                <div className="flex flex-wrap gap-2">
                  {selectedCase.symptoms.map((symptom, index) => (
                    <span
                      key={index}
                      className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                    >
                      {symptom.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* {selectedCase.images && selectedCase.images.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <FaImage className="mr-2 text-blue-600" />
                    Medical Images ({selectedCase.images.length})
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                    {selectedCase.images.map((image) => (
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
                            onImageClick?.(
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
            </div>

            {/* Case Management */}
            <div className="space-y-6 text-gray-900">
              <div>
                {/* <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <FaEdit className="mr-2 text-blue-600" />
                  Update Case
                </h3> */}

                <div className="space-y-4">
                  {/* <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Case Status
                    </label>
                    <select
                      value={caseStatus}
                      onChange={(e) => setCaseStatus(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="pending">Pending</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="diagnosed">Diagnosed</option>
                      <option value="closed">Closed</option>
                    </select>
                    {caseStatus === "closed" && (
                      <p className="text-sm text-gray-500 mt-1">
                        ⚠️ Closed cases cannot be diagnosed. Reopen the case if
                        you need to make changes.
                      </p>
                    )}
                  </div> */}

                  {/* <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <FaStethoscope className="mr-2" />
                      Diagnosis
                    </label>
                    <textarea
                      value={diagnosis}
                      onChange={(e) => setDiagnosis(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter diagnosis..."
                    />
                  </div> */}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <FaPills className="mr-2" />
                      Prescription
                    </label>
                    {selectedCase.prescription ? (
                      <div className="mb-3 bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <p className="text-blue-800 font-medium mb-2">
                          {selectedCase.prescription.medication}
                        </p>
                        {selectedCase.prescription.notes && (
                          <p className="text-blue-700 text-sm mb-2">
                            Notes: {selectedCase.prescription.notes}
                          </p>
                        )}
                        <p className="text-blue-600 text-xs">
                          Prescribed:{" "}
                          {new Date(
                            selectedCase.prescription.created_at
                          ).toLocaleDateString()}
                        </p>
                      </div>
                    ) : null}
                    {/* <textarea
                      value={prescription}
                      onChange={(e) => setPrescription(e.target.value)}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Enter prescription..."
                    /> */}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-4 pt-4 border-t">
                {/* <button
                  onClick={() => setShowCaseModal(false)}
                  className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button> */}

                {/* Accept Case Button - Only show for pending cases */}
                {currentUserRole === "doctor" &&
                  selectedCase.status === "pending" &&
                  onAcceptCase && (
                    <button
                      onClick={() => onAcceptCase(selectedCase)}
                      disabled={acceptingCase}
                      className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {acceptingCase ? "Accepting..." : "Accept Case"}
                    </button>
                  )}

                {/* <button
                  onClick={onUpdateCase}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                  Update Case
                </button> */}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CaseDetailsModal;
