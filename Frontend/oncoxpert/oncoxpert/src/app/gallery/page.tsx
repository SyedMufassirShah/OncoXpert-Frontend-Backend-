"use client";

import { useState, useEffect } from "react";
import { doctorsAPI, Doctor } from "@/lib/api";

// Interface for doctor gallery items
interface DoctorGalleryItem {
  id: number;
  type: "doctor";
  name: string;
  specialty: string;
  image: string;
  description: string;
  achievements: string[];
  license_number: string;
  is_verified: boolean;
}

export default function GalleryPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<DoctorGalleryItem | null>(
    null
  );

  // Fetch doctors from API
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        setLoading(true);
        setError(null);
        const doctorsData = await doctorsAPI.getAllDoctors();
        setDoctors(doctorsData);
      } catch (err) {
        console.error("Error fetching doctors:", err);
        setError("Failed to load doctors. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDoctors();
  }, []);

  // Transform doctors data to match gallery format
  const transformedDoctors: DoctorGalleryItem[] = doctors.map(
    (doctor, index) => ({
      id: doctor.id,
      type: "doctor",
      name: doctor.user.username,
      specialty: doctor.specialization,
      image: `/images/doctors/doctor-${(index % 4) + 1}.jpg`, // Fallback image
      description:
        doctor.bio ||
        "Experienced medical professional dedicated to patient care",
      achievements: doctor.is_verified
        ? ["Verified Doctor", "Licensed Professional"]
        : ["Licensed Professional"],
      license_number: doctor.license_number,
      is_verified: doctor.is_verified,
    })
  );

  const openModal = (item: DoctorGalleryItem) => {
    setSelectedItem(item);
  };

  const closeModal = () => {
    setSelectedItem(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-blue-50">
      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-purple-600 text-white">
        <div className="container mx-auto px-6 text-center">
          <h1 className="text-5xl font-bold mb-6">Our Doctors</h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto">
            Meet our dedicated doctors who are part of our cancer care journey
          </p>
        </div>
      </section>

      {/* Gallery Grid */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {loading ? (
              <p className="text-center py-10">Loading...</p>
            ) : error ? (
              <p className="text-center py-10 text-red-500">{error}</p>
            ) : transformedDoctors.length === 0 ? (
              <p className="text-center py-10">No doctors found.</p>
            ) : (
              transformedDoctors.map((item) => (
                <div
                  key={item.id}
                  onClick={() => openModal(item)}
                  className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer transform hover:-translate-y-2 overflow-hidden group"
                >
                  <div className="relative h-64 bg-gradient-to-br from-blue-100 to-purple-100">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-4">
                          <svg
                            className="w-10 h-10 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                            />
                          </svg>
                        </div>
                        <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
                          Doctor
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                      {item.name}
                    </h3>
                    <p className="text-blue-600 font-semibold mb-2">
                      {item.specialty}
                    </p>
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {item.description}
                    </p>
                    <div className="mt-4">
                      {item.achievements && (
                        <div className="flex flex-wrap gap-1">
                          {item.achievements
                            .slice(0, 2)
                            .map((achievement, index) => (
                              <span
                                key={index}
                                className="inline-block px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded"
                              >
                                {achievement}
                              </span>
                            ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Modal */}
      {selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedItem.name}
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                    <svg
                      className="w-8 h-8 text-white"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900">
                      {selectedItem.specialty}
                    </h3>
                    <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                      Doctor
                    </span>
                  </div>
                </div>
                <p className="text-gray-600">{selectedItem.description}</p>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">
                    Achievements:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedItem.achievements?.map((achievement, index) => (
                      <span
                        key={index}
                        className="inline-block px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm"
                      >
                        {achievement}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
