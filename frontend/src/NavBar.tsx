import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Zap } from 'lucide-react';

export function NavBar() {
  const location = useLocation();

  // Determine which tab is active
  const isReportIssueActive = location.pathname === '/';
  const isDashboardActive = location.pathname === '/dashboard';

  return (
    <nav className="sticky top-0 z-50 bg-gray-900/95 backdrop-blur-sm border-b border-gray-700">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo/Wordmark */}
        <Link to="/" className="flex items-center gap-2 group hover:opacity-80 transition">
          <Zap className="w-6 h-6 text-orange-500 group-hover:text-orange-400 transition" />
          <span className="text-xl font-bold text-gray-100">RoadPulse</span>
        </Link>

        {/* Tabs */}
        <div className="flex items-center gap-1 bg-gray-800/50 rounded-lg p-1">
          {/* Report Issue Tab */}
          <Link
            to="/"
            className={`px-4 py-2 rounded-md font-medium transition duration-200 ${
              isReportIssueActive
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'text-gray-300 hover:text-gray-100 hover:bg-gray-700/50'
            }`}
          >
            Report Issue
          </Link>

          {/* Dashboard Tab */}
          <Link
            to="/dashboard"
            className={`px-4 py-2 rounded-md font-medium transition duration-200 ${
              isDashboardActive
                ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/20'
                : 'text-gray-300 hover:text-gray-100 hover:bg-gray-700/50'
            }`}
          >
            Dashboard
          </Link>
        </div>
      </div>
    </nav>
  );
}
