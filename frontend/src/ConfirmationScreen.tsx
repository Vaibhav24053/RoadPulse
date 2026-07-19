'use client';

import React from 'react';
import { CheckCircle, AlertCircle, Users, Lightbulb, Navigation } from 'lucide-react';
import { ReportSubmissionResponse } from './useReportSubmission';

export interface ConfirmationScreenProps {
  response: ReportSubmissionResponse;
  onSubmitAnother: () => void;
}

export function ConfirmationScreen({
  response,
  onSubmitAnother,
}: ConfirmationScreenProps) {
  const isMerged = (response.cluster?.report_count ?? 0) > 1;
  const needsReview = response.needs_review;
  const departmentName = response.department?.name || 'Unknown Department';
  const aiReasoning = response.cluster?.ai_reasoning || '';
  const otherReportsCount = (response.cluster?.report_count ?? 1) - 1;

  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes fadeInUp {
        from {
          opacity: 0;
          transform: translateY(10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      
      .animate-fade-in {
        animation: fadeInUp 0.5s ease-out;
      }
    `;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);


  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 p-4 md:p-6 flex items-center justify-center">
      <div className="max-w-md w-full">
        {/* Success Icon */}
        <div className="text-center mb-6">
          <div className="flex justify-center mb-4">
            <div className="relative">
              <div className="absolute inset-0 bg-orange-500/20 rounded-full blur-xl animate-pulse" />
              <CheckCircle className="w-16 h-16 text-orange-500 relative z-10" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Report Submitted</h1>
          <p className="text-gray-400">Thank you for helping improve our city</p>
        </div>

        {/* Main Content Card */}
        <div className="bg-gray-800 border border-gray-700 rounded-lg p-6 space-y-5">
          {/* Department Assignment */}
          <div className="bg-gray-900/50 rounded-lg p-4 border border-orange-500/20">
            <p className="text-xs text-gray-400 mb-1">Assigned to</p>
            <p className="text-lg font-semibold text-orange-400">{departmentName}</p>
          </div>

          {/* AI Reasoning */}
          {aiReasoning && (
            <div className="bg-gray-900/50 rounded-lg p-4 border border-blue-500/20">
              <div className="flex gap-2 items-start">
                <Lightbulb className="w-5 h-5 text-blue-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 mb-1">Analysis</p>
                  <p className="text-sm text-gray-200">{aiReasoning}</p>
                </div>
              </div>
            </div>
          )}

          {/* Merged Reports Info */}
          {isMerged && (
            <div className="bg-gray-900/50 rounded-lg p-4 border border-green-500/20">
              <div className="flex gap-2 items-start">
                <Users className="w-5 h-5 text-green-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-gray-400 mb-1">Cluster Merge</p>
                  <p className="text-sm text-green-300">
                    Merged with {otherReportsCount} other nearby{' '}
                    {otherReportsCount === 1 ? 'report' : 'reports'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Route Advisory */}
          {response.cluster?.route_advisory && (
            <div className="bg-purple-500/10 rounded-lg p-4 border border-purple-500/30 animate-fade-in">
              <div className="flex gap-2 items-start">
                <Navigation className="w-5 h-5 text-purple-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-purple-300 font-semibold mb-1">
                    Route Advisory
                  </p>
                  <p className="text-sm text-purple-200">
                    {response.cluster.route_advisory}
                  </p>
                </div>
              </div>
            </div>
          )}


          {/* Under Review Badge */}
          {needsReview && (
            <div className="bg-yellow-500/10 rounded-lg p-4 border border-yellow-500/30">
              <div className="flex gap-2 items-start">
                <AlertCircle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-xs text-yellow-300 font-semibold mb-1">
                    Under Review
                  </p>
                  <p className="text-sm text-yellow-200">
                    Our team is verifying this report. You'll receive updates soon.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Report ID */}
          <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-600">
            <p className="text-xs text-gray-400 mb-1">Report ID</p>
            <p className="text-sm font-mono text-gray-300 break-all">{response.id}</p>
          </div>

          {/* Status */}
          <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-600">
            <p className="text-xs text-gray-400 mb-1">Status</p>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-green-400 rounded-full" />
              <p className="text-sm text-gray-300 capitalize">{response.status}</p>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <button
          onClick={onSubmitAnother}
          className="w-full mt-6 py-3 rounded-lg font-semibold bg-orange-500 text-white hover:bg-orange-600 active:bg-orange-700 transition-all"
        >
          Submit Another Report
        </button>

        {/* Additional Info */}
        <p className="text-xs text-gray-500 text-center mt-4">
          You can track your report progress on the dashboard
        </p>
      </div>
    </div>
  );
}
