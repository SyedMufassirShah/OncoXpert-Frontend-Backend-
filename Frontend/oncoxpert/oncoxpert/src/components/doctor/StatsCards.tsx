import React from "react";
import {
  FaFileMedical,
  FaClock,
  FaStethoscope,
  FaCheckCircle,
} from "react-icons/fa";

interface StatsCardsProps {
  cases: Array<{
    status: string;
  }>;
}

const StatsCards: React.FC<StatsCardsProps> = ({ cases }) => {
  const totalCases = cases.length;
  const pendingCases = cases.filter((c) => c.status === "pending").length;
  const inProgressCases = cases.filter(
    (c) => c.status === "in_progress"
  ).length;
  const completedCases = cases.filter((c) => c.status === "completed").length;
  const diagnosedCases = cases.filter((c) => c.status === "diagnosed").length;
  const closedCases = cases.filter((c) => c.status === "closed").length;

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FaFileMedical className="w-6 h-6 text-blue-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Total Cases</p>
            <p className="text-2xl font-bold text-gray-900">{totalCases}</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center">
          <div className="p-2 bg-yellow-100 rounded-lg">
            <FaClock className="w-6 h-6 text-yellow-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Pending</p>
            <p className="text-2xl font-bold text-gray-900">{pendingCases}</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center">
          <div className="p-2 bg-blue-100 rounded-lg">
            <FaStethoscope className="w-6 h-6 text-blue-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">In Progress</p>
            <p className="text-2xl font-bold text-gray-900">
              {inProgressCases}
            </p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center">
          <div className="p-2 bg-purple-100 rounded-lg">
            <FaFileMedical className="w-6 h-6 text-purple-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Diagnosed</p>
            <p className="text-2xl font-bold text-gray-900">{diagnosedCases}</p>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-center">
          <div className="p-2 bg-green-100 rounded-lg">
            <FaCheckCircle className="w-6 h-6 text-green-600" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Completed</p>
            <p className="text-2xl font-bold text-gray-900">
              {completedCases + closedCases}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsCards;
