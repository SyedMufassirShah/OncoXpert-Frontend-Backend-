"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProtectedRoute from "@/components/ProtectedRoute";
import { useAuth } from "@/contexts/AuthContext";
import {
  FaUser,
  FaHistory,
  FaClipboardList,
  FaChartLine,
  FaFileAlt,
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaBirthdayCake,
  FaVenusMars,
  FaIdCard,
  FaNotesMedical,
  FaAllergies,
  FaProcedures,
  FaPrescriptionBottleAlt,
} from "react-icons/fa";

const PatientInfo = () => {
  const { isDoctor } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("profile");

  // Redirect doctors away from this page
  useEffect(() => {
    if (isDoctor) {
      router.push("/doctor-dashboard");
    }
  }, [isDoctor, router]);

  // Don't render the page content if user is a doctor
  if (isDoctor) {
    return null;
  }

  // Dummy patient data
  const patientData = {
    personalInfo: {
      name: "John Doe",
      age: 45,
      gender: "Male",
      dob: "1978-05-15",
      phone: "+1 (555) 123-4567",
      email: "john.doe@example.com",
      address: "123 Medical Center Dr, Suite 456, New York, NY 10001",
      patientId: "PID-2023-001",
      bloodGroup: "O+",
      height: "175 cm",
      weight: "80 kg",
      bmi: "26.1",
    },
    medicalHistory: {
      conditions: [
        { name: "Hypertension", diagnosed: "2015", status: "Controlled" },
        { name: "Type 2 Diabetes", diagnosed: "2018", status: "Managed" },
        { name: "Asthma", diagnosed: "2005", status: "Intermittent" },
      ],
      allergies: [
        { name: "Penicillin", reaction: "Rash" },
        { name: "Peanuts", reaction: "Anaphylaxis" },
      ],
      surgeries: [
        { name: "Appendectomy", date: "2000", notes: "Routine procedure" },
        { name: "Knee Arthroscopy", date: "2015", notes: "Sports injury" },
      ],
      medications: [
        { name: "Metformin", dosage: "500mg", frequency: "Twice daily" },
        { name: "Lisinopril", dosage: "10mg", frequency: "Once daily" },
        { name: "Albuterol", dosage: "90mcg", frequency: "As needed" },
      ],
    },
    clinicalInfo: {
      vitals: {
        bloodPressure: "120/80 mmHg",
        heartRate: "72 bpm",
        temperature: "98.6°F",
        oxygenSaturation: "98%",
        respiratoryRate: "16/min",
      },
      labResults: {
        lastCheckup: "2023-10-15",
        hba1c: "6.2%",
        cholesterol: "180 mg/dL",
        creatinine: "0.9 mg/dL",
      },
      imaging: [
        { type: "X-Ray", date: "2023-09-20", notes: "Chest - Normal" },
        { type: "MRI", date: "2023-08-15", notes: "Knee - Minor inflammation" },
      ],
    },
  };

  const tabs = [
    { id: "profile", label: "Patient Info", icon: FaUser },
    { id: "history", label: "Patient History", icon: FaHistory },
    { id: "clinical", label: "Clinical Information", icon: FaClipboardList },
    { id: "model", label: "Model Input Data", icon: FaChartLine },
    { id: "output", label: "Output", icon: FaFileAlt },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "profile":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FaUser className="mr-2 text-blue-600" />
                  Personal Information
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <FaIdCard className="text-gray-400 mr-2" />
                    <span className="text-gray-600">ID:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.patientId}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <FaBirthdayCake className="text-gray-400 mr-2" />
                    <span className="text-gray-600">Age:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.age} years
                    </span>
                  </div>
                  <div className="flex items-center">
                    <FaVenusMars className="text-gray-400 mr-2" />
                    <span className="text-gray-600">Gender:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.gender}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <FaPhone className="text-gray-400 mr-2" />
                    <span className="text-gray-600">Phone:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.phone}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <FaEnvelope className="text-gray-400 mr-2" />
                    <span className="text-gray-600">Email:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.email}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <FaMapMarkerAlt className="text-gray-400 mr-2" />
                    <span className="text-gray-600">Address:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.address}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FaNotesMedical className="mr-2 text-blue-600" />
                  Health Metrics
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <span className="text-gray-600">Blood Group:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.bloodGroup}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-gray-600">Height:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.height}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-gray-600">Weight:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.weight}
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="text-gray-600">BMI:</span>
                    <span className="ml-2 font-medium">
                      {patientData.personalInfo.bmi}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case "history":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FaNotesMedical className="mr-2 text-blue-600" />
                  Medical Conditions
                </h3>
                <div className="space-y-3">
                  {patientData.medicalHistory.conditions.map(
                    (condition, index) => (
                      <div
                        key={index}
                        className="border-l-4 border-blue-500 pl-4"
                      >
                        <div className="font-medium">{condition.name}</div>
                        <div className="text-sm text-gray-600">
                          Diagnosed: {condition.diagnosed} | Status:{" "}
                          {condition.status}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FaAllergies className="mr-2 text-red-600" />
                  Allergies
                </h3>
                <div className="space-y-3">
                  {patientData.medicalHistory.allergies.map(
                    (allergy, index) => (
                      <div
                        key={index}
                        className="border-l-4 border-red-500 pl-4"
                      >
                        <div className="font-medium">{allergy.name}</div>
                        <div className="text-sm text-gray-600">
                          Reaction: {allergy.reaction}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FaProcedures className="mr-2 text-purple-600" />
                  Surgical History
                </h3>
                <div className="space-y-3">
                  {patientData.medicalHistory.surgeries.map(
                    (surgery, index) => (
                      <div
                        key={index}
                        className="border-l-4 border-purple-500 pl-4"
                      >
                        <div className="font-medium">{surgery.name}</div>
                        <div className="text-sm text-gray-600">
                          Date: {surgery.date}
                        </div>
                        <div className="text-sm text-gray-600">
                          Notes: {surgery.notes}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FaPrescriptionBottleAlt className="mr-2 text-green-600" />
                  Current Medications
                </h3>
                <div className="space-y-3">
                  {patientData.medicalHistory.medications.map(
                    (medication, index) => (
                      <div
                        key={index}
                        className="border-l-4 border-green-500 pl-4"
                      >
                        <div className="font-medium">{medication.name}</div>
                        <div className="text-sm text-gray-600">
                          Dosage: {medication.dosage}
                        </div>
                        <div className="text-sm text-gray-600">
                          Frequency: {medication.frequency}
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>
          </div>
        );

      case "clinical":
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FaClipboardList className="mr-2 text-blue-600" />
                  Vital Signs
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Blood Pressure:</span>
                    <span className="font-medium">
                      {patientData.clinicalInfo.vitals.bloodPressure}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Heart Rate:</span>
                    <span className="font-medium">
                      {patientData.clinicalInfo.vitals.heartRate}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Temperature:</span>
                    <span className="font-medium">
                      {patientData.clinicalInfo.vitals.temperature}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Oxygen Saturation:</span>
                    <span className="font-medium">
                      {patientData.clinicalInfo.vitals.oxygenSaturation}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Respiratory Rate:</span>
                    <span className="font-medium">
                      {patientData.clinicalInfo.vitals.respiratoryRate}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-xl shadow-sm">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <FaFileAlt className="mr-2 text-green-600" />
                  Lab Results
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Checkup:</span>
                    <span className="font-medium">
                      {patientData.clinicalInfo.labResults.lastCheckup}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">HbA1c:</span>
                    <span className="font-medium">
                      {patientData.clinicalInfo.labResults.hba1c}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Cholesterol:</span>
                    <span className="font-medium">
                      {patientData.clinicalInfo.labResults.cholesterol}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Creatinine:</span>
                    <span className="font-medium">
                      {patientData.clinicalInfo.labResults.creatinine}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-xl shadow-sm">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <FaFileAlt className="mr-2 text-purple-600" />
                Imaging Studies
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {patientData.clinicalInfo.imaging.map((study, index) => (
                  <div
                    key={index}
                    className="border-l-4 border-purple-500 pl-4"
                  >
                    <div className="font-medium">{study.type}</div>
                    <div className="text-sm text-gray-600">
                      Date: {study.date}
                    </div>
                    <div className="text-sm text-gray-600">
                      Notes: {study.notes}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case "model":
        return (
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <FaChartLine className="mr-2 text-blue-600" />
              Model Input Data
            </h3>
            <div className="space-y-4">
              <p className="text-gray-600">
                This section would contain the data that would be fed into the
                AI model for cancer detection analysis.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Input Parameters:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                  <li>Patient demographics (age, gender, BMI)</li>
                  <li>Medical history and conditions</li>
                  <li>Current medications</li>
                  <li>Lab results and vital signs</li>
                  <li>Imaging data (X-rays, MRIs, CT scans)</li>
                  <li>Family history of cancer</li>
                  <li>Lifestyle factors (smoking, alcohol, exercise)</li>
                </ul>
              </div>
            </div>
          </div>
        );

      case "output":
        return (
          <div className="bg-white p-6 rounded-xl shadow-sm">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <FaFileAlt className="mr-2 text-green-600" />
              AI Model Output
            </h3>
            <div className="space-y-4">
              <p className="text-gray-600">
                This section would display the results and predictions from the
                AI cancer detection model.
              </p>
              <div className="bg-gray-50 p-4 rounded-lg">
                <h4 className="font-medium mb-2">Expected Output:</h4>
                <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                  <li>Cancer risk assessment score</li>
                  <li>Probability of different cancer types</li>
                  <li>Recommended screening tests</li>
                  <li>Lifestyle recommendations</li>
                  <li>Follow-up schedule</li>
                </ul>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-gradient-to-br text-gray-900 from-blue-50 via-purple-50 to-pink-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Patient Information</h1>
            <p className="text-gray-600">
              Comprehensive patient data and medical history
            </p>
          </div>

          {/* Patient Name Header */}
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {patientData.personalInfo.name}
                </h2>
                <p className="text-gray-600">
                  Patient ID: {patientData.personalInfo.patientId}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600">
                  Last Updated: {new Date().toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-8 px-6">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center ${
                      activeTab === tab.id
                        ? "border-blue-500 text-blue-600"
                        : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                    }`}
                  >
                    <tab.icon className="mr-2" />
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="p-6">{renderTabContent()}</div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
};

export default PatientInfo;
