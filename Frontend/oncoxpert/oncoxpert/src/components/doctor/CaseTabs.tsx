import React from "react";
import {
  FaFileMedical,
  FaClock,
  FaStethoscope,
  FaCheckCircle,
} from "react-icons/fa";

interface CaseTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  cases: Array<{
    status: string;
  }>;
}

const CaseTabs: React.FC<CaseTabsProps> = ({
  activeTab,
  setActiveTab,
  cases,
}) => {
  const totalCases = cases.length;
  const pendingCases = cases.filter((c) => c.status === "pending").length;
  const inProgressCases = cases.filter(
    (c) => c.status === "in_progress"
  ).length;
  const completedCases = cases.filter((c) => c.status === "completed").length;
  const diagnosedCases = cases.filter((c) => c.status === "diagnosed").length;
  const closedCases = cases.filter((c) => c.status === "closed").length;

  return (
    <div className="bg-white rounded-xl shadow-sm overflow-hidden mb-8">
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-6 overflow-x-auto">
          <button
            onClick={() => setActiveTab("all-cases")}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${
              activeTab === "all-cases"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <FaFileMedical className="mr-2" />
            All Cases ({totalCases})
          </button>
          <button
            onClick={() => setActiveTab("pending")}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${
              activeTab === "pending"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <FaClock className="mr-2" />
            Pending ({pendingCases})
          </button>
          <button
            onClick={() => setActiveTab("in-progress")}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${
              activeTab === "in-progress"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <FaStethoscope className="mr-2" />
            In Progress ({inProgressCases})
          </button>
          <button
            onClick={() => setActiveTab("diagnosed")}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${
              activeTab === "diagnosed"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <FaFileMedical className="mr-2" />
            Diagnosed ({diagnosedCases})
          </button>
          <button
            onClick={() => setActiveTab("completed")}
            className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center whitespace-nowrap ${
              activeTab === "completed"
                ? "border-blue-500 text-blue-600"
                : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
            }`}
          >
            <FaCheckCircle className="mr-2" />
            Completed ({completedCases + closedCases})
          </button>
        </nav>
      </div>
    </div>
  );
};

export default CaseTabs;
