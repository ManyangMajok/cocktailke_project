import React from 'react';
import { AlertCircle } from 'lucide-react';

const ErrorMessage = ({ message, onRetry }) => (
  <div className="bg-red-900/20 border border-red-800 rounded-xl p-4 text-center">
    <AlertCircle className="mx-auto mb-2 text-red-400" size={32} />
    <p className="text-red-300 mb-3">{message}</p>
    {onRetry && (
      <button 
        onClick={onRetry}
        className="bg-red-600 hover:bg-red-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
      >
        Try Again
      </button>
    )}
  </div>
);

export default ErrorMessage;