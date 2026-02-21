import React from 'react';
import { DollarSign } from 'lucide-react';

const PriceLevel = ({ level }) => (
  <div className="flex text-amber-500">
    {[...Array(3)].map((_, i) => (
      <DollarSign key={i} size={14} className={i < level ? "fill-current" : "text-gray-600"} />
    ))}
  </div>
);

export default PriceLevel;