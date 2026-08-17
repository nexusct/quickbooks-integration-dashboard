import React, { useState, useEffect } from 'react';

/**
 * SecurityWarning Component
 * Displays security warnings based on the current environment and configuration
 */
const SecurityWarning = () => {
  const [warnings, setWarnings] = useState([]);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const detectedWarnings = [];

    // Check if running in production mode without HTTPS
    if (process.env.NODE_ENV === 'production' && window.location.protocol !== 'https:') {
      detectedWarnings.push({
        level: 'critical',
        message: 'Production application is not running over HTTPS. QuickBooks OAuth requires HTTPS.'
      });
    }

    // Check if credentials are in localStorage
    const qboAuth = localStorage.getItem('qbo_auth');
    if (qboAuth) {
      try {
        const auth = JSON.parse(qboAuth);
        if (auth.clientSecret) {
          detectedWarnings.push({
            level: 'critical',
            message: 'Client Secret detected in browser storage. This is a critical security risk.'
          });
        }
        if (auth.accessToken || auth.refreshToken) {
          detectedWarnings.push({
            level: 'warning',
            message: 'OAuth tokens are stored in browser localStorage. This is not secure for production.'
          });
        }
      } catch (e) {
        // Ignore parse errors
      }
    }

    // Check if running in development mode
    if (process.env.NODE_ENV === 'development') {
      detectedWarnings.push({
        level: 'info',
        message: 'Running in development mode. See SECURITY.md before deploying to production.'
      });
    }

    setWarnings(detectedWarnings);

    // Check if warning was previously dismissed (for this session only)
    const dismissed = sessionStorage.getItem('security_warning_dismissed');
    if (dismissed === 'true') {
      setIsDismissed(true);
    }
  }, []);

  const handleDismiss = () => {
    setIsDismissed(true);
    sessionStorage.setItem('security_warning_dismissed', 'true');
  };

  if (warnings.length === 0 || isDismissed) {
    return null;
  }

  const criticalWarnings = warnings.filter(w => w.level === 'critical');
  const hasWarnings = warnings.filter(w => w.level === 'warning');
  const hasInfo = warnings.filter(w => w.level === 'info');

  // Don't allow dismissing critical warnings
  const canDismiss = criticalWarnings.length === 0;

  return (
    <div className="fixed top-0 left-0 right-0 z-50 p-4">
      <div className="max-w-7xl mx-auto">
        {criticalWarnings.length > 0 && (
          <div className="mb-2 bg-red-50 border-l-4 border-red-500 p-4 rounded shadow-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-bold text-red-800">Critical Security Issues Detected</h3>
                <ul className="mt-2 text-sm text-red-700 list-disc list-inside">
                  {criticalWarnings.map((warning, idx) => (
                    <li key={idx}>{warning.message}</li>
                  ))}
                </ul>
                <p className="mt-2 text-sm text-red-700">
                  <strong>Action Required:</strong> Review{' '}
                  <a 
                    href="https://github.com/nexusct/quickbooks-integration-dashboard/blob/main/SECURITY.md" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="underline font-semibold"
                  >
                    SECURITY.md
                  </a>{' '}
                  immediately.
                </p>
              </div>
            </div>
          </div>
        )}

        {hasWarnings.length > 0 && (
          <div className="mb-2 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded shadow-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-bold text-yellow-800">Security Warnings</h3>
                <ul className="mt-2 text-sm text-yellow-700 list-disc list-inside">
                  {hasWarnings.map((warning, idx) => (
                    <li key={idx}>{warning.message}</li>
                  ))}
                </ul>
              </div>
              {canDismiss && (
                <button
                  onClick={handleDismiss}
                  className="ml-3 flex-shrink-0 text-yellow-500 hover:text-yellow-700"
                >
                  <span className="sr-only">Dismiss</span>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}

        {hasInfo.length > 0 && criticalWarnings.length === 0 && hasWarnings.length === 0 && (
          <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded shadow-lg">
            <div className="flex items-start">
              <div className="flex-shrink-0">
                <svg className="h-6 w-6 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-bold text-blue-800">Development Mode</h3>
                <ul className="mt-2 text-sm text-blue-700 list-disc list-inside">
                  {hasInfo.map((warning, idx) => (
                    <li key={idx}>{warning.message}</li>
                  ))}
                </ul>
              </div>
              {canDismiss && (
                <button
                  onClick={handleDismiss}
                  className="ml-3 flex-shrink-0 text-blue-400 hover:text-blue-600"
                >
                  <span className="sr-only">Dismiss</span>
                  <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SecurityWarning;
