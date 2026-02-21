import React from 'react';
import { Loader } from 'lucide-react';

const LoadingSpinner = ({ size = 24, className = "" }) => (
  <Loader size={size} className={`animate-spin ${className}`} />
);

export default LoadingSpinner;