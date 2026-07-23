import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';
import { 
  Link as LinkIcon, 
  Copy, 
  Trash2, 
  TrendingUp, 
  ExternalLink,
  Calendar,
  MousePointer
} from 'lucide-react';

const Dashboard = () => {
  const [urls, setUrls] = useState([]);
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [urlsRes, overviewRes] = await Promise.all([
        api.get('/url/myurls'),
        api.get('/analytics/overview/user')
      ]);
      setUrls(urlsRes.data.urls);
      setOverview(overviewRes.data.overview);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const deleteUrl = async (id) => {
    if (!window.confirm('Are you sure you want to delete this URL?')) return;
    
    try {
      await api.delete(`/url/${id}`);
      setUrls(urls.filter(url => url._id !== id));
    } catch (error) {
      console.error('Error deleting URL:', error);
    }
  };

  if (loading) {
    return <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-2">Overview of your shortened URLs and analytics</p>
      </div>

      {/* Stats Cards */}
      {overview && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Clicks</p>
                <p className="text-3xl font-bold text-gray-900">{overview.totalClicks}</p>
              </div>
              <MousePointer className="h-10 w-10 text-primary-600" />
            </div>
          </div>
          
          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total URLs</p>
                <p className="text-3xl font-bold text-gray-900">{overview.totalUrls}</p>
              </div>
              <LinkIcon className="h-10 w-10 text-primary-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg. Clicks/URL</p>
                <p className="text-3xl font-bold text-gray-900">
                  {overview.totalUrls > 0 ? (overview.totalClicks / overview.totalUrls).toFixed(1) : 0}
                </p>
              </div>
              <TrendingUp className="h-10 w-10 text-primary-600" />
            </div>
          </div>

          <div className="card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Active Links</p>
                <p className="text-3xl font-bold text-gray-900">
                  {urls.filter(url => !url.expiresAt || new Date(url.expiresAt) > new Date()).length}
                </p>
              </div>
              <Calendar className="h-10 w-10 text-primary-600" />
            </div>
          </div>
        </div>
      )}

      {/* Clicks Over Time Chart */}
      {overview && overview.clicksOverTime && (
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Clicks Over Time (Last 30 Days)</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={overview.clicksOverTime}>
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
      )}

      {/* Top Performing URLs */}
      {overview && overview.topUrls && overview.topUrls.length > 0 && (
        <div className="card mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Top Performing URLs</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={overview.topUrls}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="shortCode" 
                tick={{ fontSize: 12 }}
                tickFormatter={(value) => value.substring(0, 8) + '...'}
              />
              <YAxis />
              <Tooltip />
              <Bar dataKey="clicks" fill="#0ea5e9" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* URLs List */}
      <div className="card">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-gray-900">Your URLs</h2>
          <Link to="/create" className="btn-primary">
            Create New Link
          </Link>
        </div>

        {urls.length === 0 ? (
          <div className="text-center py-12">
            <LinkIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-600">No URLs created yet</p>
            <Link to="/create" className="text-primary-600 hover:text-primary-700 font-medium mt-2 inline-block">
              Create your first shortened URL
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {urls.map((url) => (
              <div key={url._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2 mb-2">
                      <a 
                        href={url.shortUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-primary-600 hover:text-primary-700 font-medium truncate"
                      >
                        {url.shortUrl}
                      </a>
                      <ExternalLink className="h-4 w-4 text-gray-400 flex-shrink-0" />
                    </div>
                    <p className="text-sm text-gray-600 truncate mb-2">{url.originalUrl}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span className="flex items-center">
                        <MousePointer className="h-4 w-4 mr-1" />
                        {url.clicks} clicks
                      </span>
                      <span className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(url.createdAt).toLocaleDateString()}
                      </span>
                      {url.expiresAt && (
                        <span className="text-red-600">
                          Expires: {new Date(url.expiresAt).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => copyToClipboard(url.shortUrl)}
                      className="p-2 text-gray-600 hover:text-primary-600 transition-colors"
                      title="Copy link"
                    >
                      <Copy className="h-5 w-5" />
                    </button>
                    <Link
                      to={`/analytics/${url._id}`}
                      className="p-2 text-gray-600 hover:text-primary-600 transition-colors"
                      title="View analytics"
                    >
                      <BarChart className="h-5 w-5" />
                    </Link>
                    <button
                      onClick={() => deleteUrl(url._id)}
                      className="p-2 text-gray-600 hover:text-red-600 transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
