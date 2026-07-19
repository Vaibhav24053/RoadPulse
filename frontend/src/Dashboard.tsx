import React, { useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { LatLngExpression } from 'leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { useClusterData, type Report } from './useClusterData';
import { StatusBadge } from './StatusBadge';
import { CategoryBadge } from './CategoryBadge';
import { Clock, AlertCircle, CheckCircle, TrendingUp, AlertTriangle, SmilePlus } from 'lucide-react';

// Fix leaflet default icons
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
  iconUrl: icon,
  shadowUrl: iconShadow,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

L.Marker.prototype.setIcon(DefaultIcon);

export function Dashboard() {
  const { clusters, reports, wardStats, loading, error } = useClusterData();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedClusterId, setSelectedClusterId] = useState<string | null>(null);

  const categories = useMemo(() => {
    const cats = new Set(reports.map(r => r.category));
    return Array.from(cats).sort();
  }, [reports]);

  const statuses = useMemo(() => {
    const stats = new Set([...clusters.map(c => c.status), ...reports.map(r => r.status)]);
    return Array.from(stats).sort();
  }, [clusters, reports]);

  const filteredReports = useMemo(() => {
    return reports.filter(r => {
      if (selectedCategory && r.category !== selectedCategory) return false;
      if (selectedStatus && r.status !== selectedStatus) return false;
      return true;
    });
  }, [reports, selectedCategory, selectedStatus]);

  const escalatedReports = useMemo(() => {
    return filteredReports.filter(r => r.status === 'escalated');
  }, [filteredReports]);

  // Calculate stats
  const stats = useMemo(() => {
    const totalOpen = reports.filter(r => r.status === 'open').length;
    const totalResolved = reports.filter(r => r.status === 'resolved').length;
    const escalatedCount = reports.filter(r => r.status === 'escalated').length;

    const avgResolutionTime = wardStats.length > 0
      ? Math.round(wardStats.reduce((sum, w) => sum + (w.avg_resolution_time || 0), 0) / wardStats.length)
      : 0;

    return {
      totalOpen,
      totalResolved,
      escalatedCount,
      avgResolutionTime,
    };
  }, [reports, wardStats]);

  // Map center
  const mapCenter: LatLngExpression = clusters.length > 0
    ? [clusters[0].latitude, clusters[0].longitude]
    : [28.7041, 77.1025]; // Delhi fallback

  const getMarkerColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'open':
        return '#ef4444';
      case 'in_progress':
        return '#f97316';
      case 'resolved':
        return '#22c55e';
      case 'escalated':
        return '#7f1d1d';
      default:
        return '#6b7280';
    }
  };

  const createMarkerIcon = (color: string) => {
    return L.divIcon({
      html: `
        <div style="
          width: 32px;
          height: 32px;
          background-color: ${color};
          border-radius: 50%;
          border: 3px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <div style="
            width: 6px;
            height: 6px;
            background-color: white;
            border-radius: 50%;
          "></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 16],
      popupAnchor: [0, -16],
    });
  };

  if (error) {
    return (
      <div className="min-h-screen bg-[#0f0f12] text-gray-100 p-8">
        <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 text-red-400">
          <p>Failed to load dashboard: {error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0f0f12]">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-100 mb-2">RoadPulse Dashboard</h1>
          <p className="text-gray-400">Real-time road infrastructure monitoring</p>
        </div>

        {/* Stats Row - 5 cards now */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <StatCard
            icon={<AlertCircle className="w-6 h-6 text-red-500" />}
            label="Open Issues"
            value={stats.totalOpen}
            loading={loading}
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6 text-orange-500" />}
            label="In Progress"
            value={clusters.filter(c => c.status === 'in_progress').length}
            loading={loading}
          />
          <StatCard
            icon={<CheckCircle className="w-6 h-6 text-green-500" />}
            label="Resolved"
            value={stats.totalResolved}
            loading={loading}
          />
          <StatCard
            icon={<Clock className="w-6 h-6 text-orange-500" />}
            label="Avg Resolution Time"
            value={`${stats.avgResolutionTime}h`}
            loading={loading}
          />
          <StatCard
            icon={<AlertTriangle className="w-6 h-6" style={{ color: '#7f1d1d' }} />}
            label="Escalated"
            value={stats.escalatedCount}
            loading={loading}
          />
        </div>

        {/* Category Breakdown Widget */}
        <CategoryBreakdown reports={filteredReports} />

        {/* Escalated Section - Always shown */}
        <div className="mb-8 bg-red-950/20 border border-red-800 rounded-lg p-6">
          <div className="flex items-center mb-4">
            <AlertCircle className="w-5 h-5 text-red-400 mr-2" />
            <h2 className="text-xl font-bold text-red-400">Pending &gt;60 Days</h2>
            <span className="ml-2 bg-red-900/40 text-red-300 px-3 py-1 rounded-full text-sm font-semibold">
              {escalatedReports.length} items
            </span>
          </div>
          {escalatedReports.length > 0 ? (
            <div className="space-y-2">
              {escalatedReports.slice(0, 5).map(report => (
                <div key={report.id} className="flex items-center justify-between bg-gray-900/50 p-3 rounded border border-red-800/30">
                  <div className="flex items-center gap-3">
                    <CategoryBadge category={report.category} size="sm" />
                    <span className="text-gray-300">{report.category.replace(/_/g, ' ')}</span>
                  </div>
                  <span className="text-gray-500 text-sm">ID: {report.id.slice(0, 8)}</span>
                </div>
              ))}
              {escalatedReports.length > 5 && (
                <p className="text-gray-500 text-sm pt-2">
                  +{escalatedReports.length - 5} more escalated items
                </p>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center py-8">
              <div className="text-center">
                <SmilePlus className="w-8 h-8 text-green-500 mx-auto mb-3" />
                <p className="text-gray-300 font-medium">No escalated reports</p>
                <p className="text-gray-500 text-sm">System running smoothly — all issues being handled promptly</p>
              </div>
            </div>
          )}
        </div>

        {/* Map and Filters */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Map */}
          <div className="lg:col-span-2">
            <div className="bg-gray-900 rounded-lg overflow-hidden border border-gray-800 shadow-lg" style={{ height: '500px' }}>
              {loading ? (
                <div className="w-full h-full bg-gray-800 animate-pulse flex items-center justify-center">
                  <span className="text-gray-400">Loading map...</span>
                </div>
              ) : clusters.length > 0 ? (
                <MapContainer
                  key={clusters.map(c => c.id).join(',')}
                  center={mapCenter}
                  zoom={12}
                  scrollWheelZoom
                  style={{ height: '100%', width: '100%' }}
                >
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  />
                  {clusters.map(cluster => (
                    <Marker
                      key={cluster.id}
                      position={[cluster.latitude, cluster.longitude]}
                      icon={createMarkerIcon(getMarkerColor(cluster.status))}
                      eventHandlers={{
                        click: () => setSelectedClusterId(cluster.id),
                      }}
                    >
                      <Popup>
                        <div className="bg-gray-950 text-gray-100 p-4 rounded-lg min-w-64 border border-gray-700 shadow-xl">
                          <p className="font-semibold text-lg mb-3 text-white">{cluster.category.replace(/_/g, ' ')}</p>
                          <div className="space-y-2 mb-3">
                            <p className="text-sm text-gray-300">
                              <span className="font-medium text-gray-200">Reports:</span> <span className="text-orange-400 font-semibold">{cluster.report_count}</span>
                            </p>
                            {cluster.department && (
                              <p className="text-sm text-gray-300">
                                <span className="font-medium text-gray-200">Department:</span> <span className="text-cyan-400">{cluster.department.name}</span>
                              </p>
                            )}
                          </div>
                          <div className="mb-3 pb-3 border-b border-gray-700">
                            <StatusBadge status={cluster.status} size="sm" />
                          </div>
                          {cluster.ai_reasoning && (
                            <p className="text-xs text-gray-400 italic border-t border-gray-700 pt-3 mt-2 leading-relaxed">
                              <span className="text-gray-500 font-medium">Reasoning:</span> {cluster.ai_reasoning}
                            </p>
                          )}
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              ) : (
                <div className="w-full h-full bg-gray-800 flex items-center justify-center">
                  <span className="text-gray-400">No clusters to display</span>
                </div>
              )}
            </div>
          </div>

          {/* Filters */}
          <div className="space-y-4">
            <div className="bg-gray-900 border border-gray-800 rounded-lg p-4">
              <h3 className="text-lg font-semibold text-gray-100 mb-4">Filters</h3>

              {/* Category Filter */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-600 hover:border-orange-500 text-gray-100 rounded px-3 py-2.5 text-base focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition shadow-sm appearance-none cursor-pointer"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23f97316' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.75rem center',
                    backgroundSize: '16px 16px',
                    paddingRight: '2.5rem',
                  }}
                >
                  <option value="" className="bg-gray-800 text-gray-100 text-base py-2">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat} className="bg-gray-800 text-gray-100 text-base py-2">
                      {cat.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              {/* Status Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Status</label>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="w-full bg-gray-800 border border-gray-600 hover:border-orange-500 text-gray-100 rounded px-3 py-2.5 text-base focus:outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 transition shadow-sm appearance-none cursor-pointer"
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3e%3cpath fill='none' stroke='%23f97316' stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M2 5l6 6 6-6'/%3e%3c/svg%3e")`,
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'right 0.75rem center',
                    backgroundSize: '16px 16px',
                    paddingRight: '2.5rem',
                  }}
                >
                  <option value="" className="bg-gray-800 text-gray-100 text-base py-2">All Statuses</option>
                  {statuses.map(stat => (
                    <option key={stat} value={stat} className="bg-gray-800 text-gray-100 text-base py-2">
                      {stat.replace(/_/g, ' ')}
                    </option>
                  ))}
                </select>
              </div>

              {/* Stats Summary */}
              <div className="mt-6 pt-4 border-t border-gray-800">
                <p className="text-sm text-gray-400 mb-2">
                  <span className="font-semibold">Filtered:</span> {filteredReports.length} reports
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg overflow-hidden">
          <div className="p-6 border-b border-gray-800">
            <h2 className="text-xl font-bold text-gray-100">Reports</h2>
            <p className="text-gray-400 text-sm mt-1">
              Showing {filteredReports.length} of {reports.length} reports
            </p>
          </div>

          {filteredReports.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-800 bg-gray-800/50">
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Category</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Status</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Department</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Created</th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-gray-300">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report, idx) => (
                    <tr
                      key={report.id}
                      className={`border-b border-gray-800 hover:bg-gray-800/50 transition ${
                        idx % 2 === 0 ? 'bg-gray-900/50' : 'bg-gray-800/30'
                      } ${selectedClusterId === report.id ? 'bg-gray-800/50' : ''}`}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <CategoryBadge category={report.category} size="sm" />
                          <span className="text-gray-300">{report.category.replace(/_/g, ' ')}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={report.status} size="sm" />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: getDepartmentColor(report.department?.name) }}
                          />
                          <span className="text-gray-400">{report.department?.name || 'Unassigned'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-gray-500 text-sm">
                          {new Date(report.created_at).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => setSelectedClusterId(report.id)}
                          className="text-orange-500 hover:text-orange-400 text-sm font-medium transition"
                        >
                          View on map
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <p className="text-gray-400">No reports match the selected filters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  loading?: boolean;
}

function StatCard({ icon, label, value, loading }: StatCardProps) {
  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 shadow-lg">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-gray-400 text-sm font-medium">{label}</p>
          {loading ? (
            <div className="h-8 bg-gray-800 rounded mt-2 w-20 animate-pulse"></div>
          ) : (
            <p className="text-3xl font-bold text-gray-100 mt-2">{value}</p>
          )}
        </div>
        <div className="text-gray-600">{icon}</div>
      </div>
    </div>
  );
}

// Helper function to get consistent color for department
function getDepartmentColor(departmentName?: string): string {
  if (!departmentName) return '#6b7280'; // gray for unassigned

  // Create a hash from department name for consistent colors
  let hash = 0;
  for (let i = 0; i < departmentName.length; i++) {
    hash = ((hash << 5) - hash) + departmentName.charCodeAt(i);
    hash |= 0; // Convert to 32bit integer
  }

  const colors = [
    '#ef4444', // red
    '#f97316', // orange
    '#eab308', // yellow
    '#22c55e', // green
    '#06b6d4', // cyan
    '#3b82f6', // blue
    '#8b5cf6', // purple
    '#ec4899', // pink
  ];

  const index = Math.abs(hash) % colors.length;
  return colors[index];
}

interface CategoryBreakdownProps {
  reports: Report[];
}

function CategoryBreakdown({ reports }: CategoryBreakdownProps) {
  // Calculate counts per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      pothole: 0,
      waterlogging: 0,
      accident: 0,
      signal_failure: 0,
      blocked_road: 0,
    };

    reports.forEach(report => {
      if (report.category in counts) {
        counts[report.category]++;
      }
    });

    return counts;
  }, [reports]);

  const totalReports = reports.length;
  const categoryLabels: Record<string, string> = {
    pothole: 'Pothole',
    waterlogging: 'Waterlogging',
    accident: 'Accident',
    signal_failure: 'Signal Failure',
    blocked_road: 'Blocked Road',
  };

  const categoryColors: Record<string, string> = {
    pothole: '#ef4444',
    waterlogging: '#06b6d4',
    accident: '#f97316',
    signal_failure: '#eab308',
    blocked_road: '#8b5cf6',
  };

  return (
    <div className="mb-8 bg-gray-900 border border-gray-800 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-gray-100 mb-4">Category Breakdown</h3>
      <div className="space-y-3">
        {Object.entries(categoryCounts).map(([category, count]) => {
          const percentage = totalReports > 0 ? (count / totalReports) * 100 : 0;
          return (
            <div key={category}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: categoryColors[category] }}
                  />
                  <span className="text-sm text-gray-300">{categoryLabels[category]}</span>
                </div>
                <span className="text-sm font-semibold text-gray-200">{count}</span>
              </div>
              <div className="w-full bg-gray-800 rounded-full h-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${percentage}%`,
                    backgroundColor: categoryColors[category],
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
