import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../utils/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { 
  ArrowLeft, 
  MousePointer, 
  Monitor, 
  Smartphone, 
  Tablet,
  Globe,
  Calendar,
  TrendingUp
} from 'lucide-react';

const COLORS = ['#0ea5e9', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#6366f1'];

const Analytics = () => {
  const { urlId } = useParams();
  const [analytics, setAnalytics] = useState(null);
  const [url, setUrl] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [urlId]);

  const fetchData = async () => {
    try {
      const [analyticsRes, urlRes] = await Promise.all([
        api.get(`/analytics/${urlId}`),
        api.get(`/url/details/${urlId}`)
      ]);
      setAnalytics(analyticsRes.data.analytics);
      setUrl(urlRes.data.url);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">Loading...</div>;
  }

  if (!analytics || !url) {
    return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">No data available</div>;
  }

  const deviceData = Object.entries(analytics.deviceBreakdown).map(([name, value]) => ({
    name,
    value
  }));

  const browserData = Object.entries(analytics.browserBreakdown).map(([name, value]) => ({
    name,
    value
  }));

  const osData = Object.entries(analytics.osBreakdown).map(([name, value]) => ({
    name,
    value
  }));

  const getDeviceIcon = (device) => {
    switch (device?.toLowerCase()) {
      case 'mobile':
        return <Smartphone className="h-5 w-5" />;
      case 'desktop':
        return <Monitor className="h-5 w-5" />;
      case 'tablet':
        return <Tablet className="h-5 w-5" />;
      default:
        return <Monitor className="h-5 w-5" />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <Link to="/dashboard" className="flex items-center text-gray-600 hover:text-primary-600 mb-4">
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Analytics</h1>
        <p className="text-gray-600 mt-2 truncate">{url.originalUrl}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Clicks</p>
              <p className="text-3xl font-bold text-gray-900">{analytics.totalClicks}</p>
            </div>
            <MousePointer className="h-10 w-10 text-primary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Top Device</p>
              <p className="text-3xl font-bold text-gray-900">
                {deviceData.length > 0 ? deviceData[0].name : 'N/A'}
              </p>
            </div>
            {deviceData.length > 0 && getDeviceIcon(deviceData[0].name)}
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Top Browser</p>
              <p className="text-3xl font-bold text-gray-900">
                {browserData.length > 0 ? browserData[0].name : 'N/A'}
              </p>
            </div>
            <Globe className="h-10 w-10 text-primary-600" />
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Top OS</p>
              <p className="text-3xl font-bold text-gray-900">
                {osData.length > 0 ? osData[0].name : 'N/A'}
              </p>
            </div>
            <Monitor className="h-10 w-10 text-primary-600" />
          </div>
        </div>
      </div>

      {/* Clicks Over Time Chart */}
      <div className="card mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Clicks Over Time (Last 7 Days)</h2>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={analytics.clicksOverTime}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis 
              dataKey="date" 
              tick={{ fontSize: 12 }}
              tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
            />
            <YAxis />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            />
            <Line 
              type="monotone" 
              dataKey="clicks" 
              stroke="#0ea5e9" 
              strokeWidth={2}
              dot={{ fill: '#0ea5e9' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Device, Browser, and OS Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Device Breakdown</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={deviceData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {deviceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Browser Breakdown</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={browserData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {browserData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="text-xl font-bold text-gray-900 mb-4">OS Breakdown</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={osData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {osData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Device Breakdown Bar Chart */}
      <div className="card mb-8">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Device Distribution</h2>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={deviceData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" fill="#0ea5e9" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Clicks */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Clicks</h2>
        {analytics.recentClicks.length === 0 ? (
          <p className="text-gray-600 text-center py-8">No clicks recorded yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Device</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Browser</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">OS</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">IP</th>
                  <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Time</th>
                </tr>
              </thead>
              <tbody>
                {analytics.recentClicks.map((click, index) => (
                  <tr key={index} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-4">
                      <div className="flex items-center">
                        {getDeviceIcon(click.device)}
                        <span className="ml-2 text-sm">{click.device || 'Unknown'}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-sm">{click.browser || 'Unknown'}</td>
                    <td className="py-3 px-4 text-sm">{click.os || 'Unknown'}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">{click.ip || 'N/A'}</td>
                    <td className="py-3 px-4 text-sm text-gray-600">
                      {new Date(click.clickedAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;
