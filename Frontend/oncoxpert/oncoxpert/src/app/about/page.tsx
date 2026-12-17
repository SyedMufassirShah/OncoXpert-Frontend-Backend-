"use client";

import {
  FaBrain,
  FaShieldAlt,
  FaUsers,
  FaChartLine,
  FaLightbulb,
  FaHandshake,
} from "react-icons/fa";
import Image from "next/image";

//assets
import Mission from "@/assets/mission.png";
import Technology from "@/assets/technology.png";
import Expert1 from "@/assets/expert-1.png";
import Expert2 from "@/assets/expert-2.png";
import Expert3 from "@/assets/expert-3.png";

export default function About() {
  const features = [
    {
      icon: FaBrain,
      title: "Advanced AI Technology",
      description:
        "Our cutting-edge AI models are trained on millions of medical images to provide accurate cancer detection.",
    },
    {
      icon: FaShieldAlt,
      title: "Secure & Private",
      description:
        "We prioritize patient data security with end-to-end encryption and strict privacy protocols.",
    },
    {
      icon: FaUsers,
      title: "Expert Team",
      description:
        "Our team combines medical expertise with AI innovation to deliver the best possible outcomes.",
    },
    {
      icon: FaChartLine,
      title: "Continuous Improvement",
      description:
        "Our models are constantly learning and improving to provide better detection accuracy.",
    },
  ];

  const teamMembers = [
    {
      name: "Dr. Maxton Hall",
      role: "Chief Medical Officer",
      image: Expert1,
      bio: "Board-certified oncologist with 15+ years of experience in cancer diagnosis and treatment.",
    },
    {
      name: "Dr. Michael Chen",
      role: "AI Research Director",
      image: Expert2,
      bio: "PhD in Computer Science with expertise in medical imaging and machine learning.",
    },
    {
      name: "Dr. Emily Rodriguez",
      role: "Clinical Research Lead",
      image: Expert3,
      bio: "Specialized in clinical trials and medical research with a focus on early detection.",
    },
  ];

  const stats = [
    { number: "95%", label: "Detection Accuracy" },
    { number: "50+", label: "Cancer Types Detected" },
    { number: "1000+", label: "Patients Served" },
    { number: "24/7", label: "Support Available" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <section className="relative py-32 bg-gradient-to-br from-blue-900 to-indigo-900">
        <div className="absolute inset-0 bg-[url('/images/dna-pattern.png')] opacity-10"></div>
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 bg-clip-text text-transparent bg-gradient-to-r from-white to-blue-100">
              About OncoExpert
            </h1>
            <p className="text-xl text-gray-200 mb-8">
              Revolutionizing cancer detection through advanced AI technology
              and medical expertise
            </p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-12 items-center">
              <div className="col-span-2">
                <h2 className="text-3xl font-bold mb-6 text-gray-900">
                  Our Mission
                </h2>
                <p className="text-gray-600 mb-6">
                  At OncoExpert, we&apos;re dedicated to transforming cancer
                  detection through the power of artificial intelligence. Our
                  mission is to make early cancer detection accessible,
                  accurate, and affordable for everyone.
                </p>
                <div className="space-y-4">
                  <div className="flex items-start p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300">
                    <FaLightbulb className="text-blue-600 mt-1 mr-4 flex-shrink-0 text-2xl" />
                    <div>
                      <h3 className="font-semibold mb-2 text-gray-900">
                        Innovation
                      </h3>
                      <p className="text-gray-600">
                        Pioneering AI solutions for early cancer detection
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300">
                    <FaHandshake className="text-blue-600 mt-1 mr-4 flex-shrink-0 text-2xl" />
                    <div>
                      <h3 className="font-semibold mb-2 text-gray-900">
                        Collaboration
                      </h3>
                      <p className="text-gray-600">
                        Working with medical professionals worldwide
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="col-span-3 relative h-96">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl blur opacity-30"></div>
                <Image
                  src={Mission}
                  alt="Our Mission"
                  fill
                  className="relative object-cover rounded-xl shadow-xl transform hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Why Choose OncoExpert
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover how our platform revolutionizes cancer detection and
              patient care
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 hover:border-blue-100"
                >
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mb-6">
                    <Icon className="text-blue-600 text-2xl" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3 text-gray-900">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="text-center p-6 bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <div className="text-4xl font-bold text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="container mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Our Expert Team
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Meet the dedicated professionals behind our innovative platform
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {teamMembers.map((member, index) => (
              <div
                key={index}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 hover:border-blue-100"
              >
                <div className="relative h-64">
                  <Image
                    src={member.image}
                    alt={member.name}
                    fill
                    className="object-cover transform hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold mb-1 text-gray-900">
                    {member.name}
                  </h3>
                  <div className="text-blue-600 mb-3 font-medium">
                    {member.role}
                  </div>
                  <p className="text-gray-600">{member.bio}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Technology Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div className="relative h-96">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl blur opacity-30"></div>
                <Image
                  src={Technology}
                  alt="Our Technology"
                  fill
                  className="relative object-cover rounded-xl shadow-xl transform hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div>
                <h2 className="text-3xl font-bold mb-6 text-gray-900">
                  Our Technology
                </h2>
                <p className="text-gray-600 mb-6">
                  Our AI platform combines deep learning algorithms with medical
                  imaging expertise to detect cancer at its earliest stages. We
                  use state-of-the-art neural networks trained on diverse
                  datasets to ensure accurate and reliable results.
                </p>
                <ul className="space-y-4">
                  <li className="flex items-start p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                      <span className="text-blue-600 font-semibold">1</span>
                    </div>
                    <span className="text-gray-600">
                      Advanced image processing algorithms
                    </span>
                  </li>
                  <li className="flex items-start p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                      <span className="text-blue-600 font-semibold">2</span>
                    </div>
                    <span className="text-gray-600">
                      Real-time analysis capabilities
                    </span>
                  </li>
                  <li className="flex items-start p-4 bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                      <span className="text-blue-600 font-semibold">3</span>
                    </div>
                    <span className="text-gray-600">
                      Continuous learning and improvement
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
