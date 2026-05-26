import React from 'react';
import * as Icons from 'lucide-react';
import type { PermissionPolicy } from '../types';

interface MetricCardProps {
  id: string;
  title: string;
  value: string;
  change?: string;
  isPositive?: boolean;
  timeframe?: string;
  icon?: string;
  color?: 'blue' | 'green' | 'purple' | 'orange' | 'teal' | 'red';
  status: 'visible' | 'disabled' | 'masked' | 'hidden';
  reasons: string[];
  policy?: PermissionPolicy;
  inspectMode: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  id,
  title,
  value,
  change,
  isPositive = true,
  timeframe = '',
  icon = 'TrendingUp',
  color = 'blue',
  status,
  reasons,
  policy,
  inspectMode,
}) => {
  if (status === 'hidden') return null;

  // Check if value is sensitive and should be masked
  const sensitiveField = policy?.actionIfDenied === 'mask' && status === 'masked';
  
  // Also support custom field-level security check in props
  const isValueMasked = status === 'masked' || sensitiveField;

  // Resolve Lucide Icon
  const IconComponent = (Icons as any)[icon];
  const colorClasses = {
    blue: 'metric-blue',
    green: 'metric-green',
    purple: 'metric-purple',
    orange: 'metric-orange',
    teal: 'metric-teal',
    red: 'metric-red',
  };

  return (
    <div
      className={`metric-card ${colorClasses[color] || 'metric-blue'} ${
        status === 'disabled' ? 'component-disabled' : ''
      } ${inspectMode ? 'inspect-active' : ''}`}
      data-component-id="metric-card"
    >
      {/* Inspect Mode Badge overlay */}
      {inspectMode && (
        <div className={`inspect-badge ${status === 'disabled' ? 'badge-disabled' : status === 'masked' ? 'badge-masked' : 'badge-visible'}`}>
          <Icons.Shield size={12} style={{ marginRight: 4 }} />
          {status.toUpperCase()}
          <span className="tooltip-text">
            <strong>ID:</strong> {id}<br />
            <strong>Policy:</strong> {policy ? JSON.stringify(policy) : 'None'}<br />
            <strong>Status:</strong> {status}<br />
            <strong>Reasons:</strong> {reasons.join(' | ')}
          </span>
        </div>
      )}

      {status === 'disabled' && (
        <div className="disabled-overlay">
          <Icons.Lock size={20} className="lock-icon" />
          <span>Access Restricted</span>
        </div>
      )}

      <div className="metric-header">
        <span className="metric-title">{title}</span>
        <div className="metric-icon-wrapper">
          {IconComponent ? <IconComponent size={20} /> : <Icons.HelpCircle size={20} />}
        </div>
      </div>

      <div className="metric-content">
        {isValueMasked ? (
          <div className="masked-value-wrapper">
            <span className="metric-value masked-text">••••••</span>
             <span title="Sensitive Financial Data Masked">
               <Icons.EyeOff size={16} className="masked-icon" />
             </span>
          </div>
        ) : (
          <span className="metric-value">{value}</span>
        )}
        
        {change && (
          <div className="metric-trend">
            <span className={`trend-badge ${isPositive ? 'trend-up' : 'trend-down'}`}>
              {isPositive ? '↑' : '↓'} {change}
            </span>
            <span className="trend-timeframe">{timeframe}</span>
          </div>
        )}
      </div>
    </div>
  );
};
