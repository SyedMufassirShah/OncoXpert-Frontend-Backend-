"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/contexts/AuthContext";
import Logo from "@/assets/logo.png";

interface User {
  id: number;
  user_uid: string;
  username: string;
  email: string;
  phone: string;
  cnic: string;
  gender: string;
  date_of_birth: string;
  is_doctor: boolean;
  is_patient: boolean;
  is_verified: boolean;
}

const Navbar = () => {
  const { user, isAuthenticated, isDoctor, isPatient, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    setShowUserMenu(false);
  };

  const getUserInitials = (user: User | null) => {
    if (user?.username) {
      return user.username.charAt(0).toUpperCase();
    }
    return "U";
  };

  const getUserDisplayName = (user: User | null) => {
    if (user?.username) {
      return user.username;
    }
    return "User";
  };

  const getUserRole = (user: User | null) => {
    if (user?.is_doctor) return "Doctor";
    if (user?.is_patient) return "Patient";
    return "User";
  };

  return (
    <nav className="bg-white border-gray-200 shadow-sm">
      <div className="max-w-screen-xl flex flex-wrap items-center justify-between mx-auto p-4">
        <Link
          href="/"
          className="flex items-center space-x-3 rtl:space-x-reverse"
        >
          <Image src={Logo} className="h-20 w-40" alt="OncoXpert Logo" />
        </Link>

        <button
          data-collapse-toggle="navbar-default"
          type="button"
          className="inline-flex items-center p-2 w-10 h-10 justify-center text-sm text-gray-500 rounded-lg md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200"
          aria-controls="navbar-default"
          aria-expanded="false"
        >
          <span className="sr-only">Open main menu</span>
          <svg
            className="w-5 h-5"
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 17 14"
          >
            <path
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              d="M1 1h15M1 7h15M1 13h15"
            />
          </svg>
        </button>

        <div className="hidden w-full md:block md:w-auto" id="navbar-default">
          <ul className="font-medium flex flex-col p-4 md:p-0 mt-4 border border-gray-100 rounded-lg bg-gray-50 md:flex-row md:space-x-8 rtl:space-x-reverse md:mt-0 md:border-0 md:bg-white">
            <li>
              <Link
                href="/"
                className="block py-2 px-3 text-white bg-blue-700 rounded-sm md:bg-transparent md:text-blue-700 md:p-0"
                aria-current="page"
              >
                Home
              </Link>
            </li>
            <li>
              <Link
                href="/public-cancer-detection"
                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:p-0"
              >
                Quick Detection
              </Link>
            </li>
            <li>
              <Link
                href="/about"
                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:p-0"
              >
                About
              </Link>
            </li>
            <li>
              <Link
                href="/gallery"
                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:p-0"
              >
                Gallery
              </Link>
            </li>
            <li>
              <Link
                href="/contact"
                className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:p-0"
              >
                Contact
              </Link>
            </li>
            {isAuthenticated && (
              <>
                {isPatient && (
                  <>
                    <li>
                      <Link
                        href="/patient-dashboard"
                        className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0"
                      >
                        My Cases
                      </Link>
                    </li>
                  </>
                )}
                {isDoctor && (
                  <>
                    <li>
                      <Link
                        href="/doctor-dashboard"
                        className="block py-2 px-3 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:border-0 md:hover:text-blue-700 md:p-0"
                      >
                        My Cases
                      </Link>
                    </li>
                  </>
                )}
              </>
            )}

            {/* Authentication Section */}
            {isAuthenticated ? (
              <li className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 text-gray-900 rounded-sm hover:bg-gray-100 md:hover:bg-transparent md:p-0"
                >
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {getUserInitials(user)}
                  </div>
                  <span className="hidden md:block">
                    {getUserDisplayName(user)}
                  </span>
                  <svg
                    className={`w-4 h-4 transition-transform ${
                      showUserMenu ? "rotate-180" : ""
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 9l-7 7-7-7"
                    />
                  </svg>
                </button>

                {/* User Dropdown Menu */}
                {showUserMenu && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 border border-gray-200">
                    <div className="px-4 py-2 text-sm text-gray-700 border-b border-gray-100">
                      <div className="font-medium">
                        {getUserDisplayName(user)}
                      </div>
                      <div className="text-gray-500">{user?.email}</div>
                      <div className="text-xs text-blue-600 font-medium">
                        {getUserRole(user)}
                      </div>
                    </div>
                    <Link
                      href="/profile"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setShowUserMenu(false)}
                    >
                      Profile
                    </Link>
                    <Link
                      href="/settings"
                      className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                      onClick={() => setShowUserMenu(false)}
                    >
                      Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                    >
                      Sign out
                    </button>
                  </div>
                )}
              </li>
            ) : (
              <li className="flex items-center space-x-4">
                <Link
                  href="/signup"
                  className="block py-2 px-3 text-blue-600 hover:text-blue-700 transition-colors duration-200"
                >
                  Sign Up
                </Link>
                <Link
                  href="/login"
                  className="block py-2 px-3 text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                >
                  Sign In
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className="md:hidden">
        <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
          <Link
            href="/"
            className="block px-3 py-2 text-gray-900 rounded-sm hover:bg-gray-100"
          >
            Home
          </Link>
          <Link
            href="/public-cancer-detection"
            className="block px-3 py-2 text-gray-900 rounded-sm hover:bg-gray-100"
          >
            Public Cancer Detection
          </Link>
          <Link
            href="/about"
            className="block px-3 py-2 text-gray-900 rounded-sm hover:bg-gray-100"
          >
            About
          </Link>
          <Link
            href="/gallery"
            className="block px-3 py-2 text-gray-900 rounded-sm hover:bg-gray-100"
          >
            Gallery
          </Link>
          <Link
            href="/contact"
            className="block px-3 py-2 text-gray-900 rounded-sm hover:bg-gray-100"
          >
            Contact
          </Link>
          {isAuthenticated ? (
            <>
              {isPatient && (
                <>
                  <Link
                    href="/check-cancer"
                    className="block px-3 py-2 text-gray-900 rounded-sm hover:bg-gray-100"
                  >
                    Check Cancer
                  </Link>
                  <Link
                    href="/patient-dashboard"
                    className="block px-3 py-2 text-gray-900 rounded-sm hover:bg-gray-100"
                  >
                    My Cases
                  </Link>
                </>
              )}
              {isDoctor && (
                <>
                  <Link
                    href="/doctor-dashboard"
                    className="block px-3 py-2 text-gray-900 rounded-sm hover:bg-gray-100"
                  >
                    My Cases
                  </Link>
                </>
              )}
              <div className="px-3 py-2 border-t border-gray-200">
                <div className="flex items-center space-x-2">
                  <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                    {getUserInitials(user)}
                  </div>
                  <div>
                    <span className="text-gray-900">
                      {getUserDisplayName(user)}
                    </span>
                    <div className="text-xs text-blue-600 font-medium">
                      {getUserRole(user)}
                    </div>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="mt-2 text-red-600 text-sm"
                >
                  Sign out
                </button>
              </div>
            </>
          ) : (
            <>
              <Link
                href="/signup"
                className="block px-3 py-2 text-blue-600 hover:bg-gray-100"
              >
                Sign Up
              </Link>
              <Link
                href="/login"
                className="block px-3 py-2 text-gray-900 rounded-sm hover:bg-gray-100"
              >
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
