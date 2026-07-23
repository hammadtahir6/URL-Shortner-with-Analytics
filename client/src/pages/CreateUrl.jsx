import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { Link as LinkIcon, QrCode, Calendar } from 'lucide-react';

const CreateUrl = () => {
  const [formData, setFormData] = useState({
    originalUrl: '',
    customSlug: '',
    expiresAt: ''
  });
  const [createdUrl, setCreatedUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/url/shorten', formData);
      setCreatedUrl(response.data.url);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create short URL');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  const resetForm = () => {
    setFormData({
      originalUrl: '',
      customSlug: '',
      expiresAt: ''
    });
    setCreatedUrl(null);
    setError('');
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Create Short URL</h1>
        <p className="text-gray-600 mt-2">Shorten your long URLs with custom slugs and track clicks</p>
      </div>

      {!createdUrl ? (
        <div className="card">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Original URL *
              </label>
              <input
                type="url"
                name="originalUrl"
                value={formData.originalUrl}
                onChange={handleChange}
                className="input-field"
                placeholder="https://example.com/very-long-url"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Custom Slug (optional)
              </label>
              <input
                type="text"
                name="customSlug"
                value={formData.customSlug}
                onChange={handleChange}
                className="input-field"
                placeholder="my-custom-link"
              />
              <p className="text-sm text-gray-500 mt-1">
                Leave empty for auto-generated short code. Only letters, numbers, hyphens, and underscores allowed.
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Expiration Date (optional)
              </label>
              <input
                type="datetime-local"
                name="expiresAt"
                value={formData.expiresAt}
                onChange={handleChange}
                className="input-field"
                min={new Date().toISOString().slice(0, 16)}
              />
              <p className="text-sm text-gray-500 mt-1">
                Leave empty for no expiration
              </p>
            </div>

            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Creating...' : 'Create Short URL'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      ) : (
        <div className="card">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <LinkIcon className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">URL Created Successfully!</h2>
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Short URL
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  value={createdUrl.shortUrl}
                  readOnly
                  className="input-field bg-gray-50"
                />
                <button
                  onClick={() => copyToClipboard(createdUrl.shortUrl)}
                  className="btn-primary"
                >
                  Copy
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Original URL
              </label>
              <p className="text-sm text-gray-600 break-all">{createdUrl.originalUrl}</p>
            </div>

            {createdUrl.qrCode && (
              <div className="text-center">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  QR Code
                </label>
                <img 
                  src={createdUrl.qrCode} 
                  alt="QR Code" 
                  className="mx-auto border border-gray-200 rounded-lg p-2"
                />
                <button
                  onClick={() => {
                    const link = document.createElement('a');
                    link.href = createdUrl.qrCode;
                    link.download = `qrcode-${createdUrl.shortCode}.png`;
                    link.click();
                  }}
                  className="btn-secondary mt-4"
                >
                  <QrCode className="h-4 w-4 inline mr-2" />
                  Download QR Code
                </button>
              </div>
            )}
          </div>

          <div className="flex space-x-4">
            <button
              onClick={resetForm}
              className="btn-primary flex-1"
            >
              Create Another
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="btn-secondary"
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CreateUrl;
