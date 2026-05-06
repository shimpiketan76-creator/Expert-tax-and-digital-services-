import React from 'react';
import { Shield, Check, Cpu } from 'lucide-react';

export const Logo: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      {/* Background Shield */}
      <Shield className="w-full h-full text-brand-900 fill-brand-900/5 shadow-inner" strokeWidth={1.5} />
      
      {/* Circuit-like overlay (abstracted with Cpu icon or lines) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
        <Cpu className="w-1/2 h-1/2 text-brand-900" strokeWidth={1} />
      </div>

      {/* Main Checkmark */}
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="bg-white rounded-full p-1 shadow-sm border border-slate-100 flex items-center justify-center translate-x-1 -translate-y-1">
          <Check className="w-4 h-4 text-emerald-500" strokeWidth={4} />
        </div>
      </div>
    </div>
  );
};
