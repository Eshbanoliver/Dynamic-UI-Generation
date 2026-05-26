import React from 'react';
import * as Icons from 'lucide-react';
import type { PermissionPolicy } from '../types';

interface VisualChartProps {
  id: string;
  title: string;
  labels: string[];
  data: number[];
  color?: string;
  type: 'chart-line' | 'chart-bar';
  status: 'visible' | 'disabled' | 'masked' | 'hidden';
  reasons: string[];
  policy?: PermissionPolicy;
  inspectMode: boolean;
}

export const VisualChart: React.FC<VisualChartProps> = ({
  id,
  title,
  labels,
  data,
  color = '#10b981',
  type,
  status,
  reasons,
  policy,
  inspectMode,
}) => {
  if (status === 'hidden') return null;

  const isMasked = status === 'masked';
  const isDisabled = status === 'disabled';

  // Fallback data if masked
  const displayData = isMasked ? data.map(() => 0) : data;

  const maxVal = Math.max(...data, 100);
  const chartHeight = 160;
  const chartWidth = 500;
  const paddingLeft = 40;
  const paddingRight = 20;
  const paddingTop = 20;
  const paddingBottom = 30;

  const usableWidth = chartWidth - paddingLeft - paddingRight;
  const usableHeight = chartHeight - paddingTop - paddingBottom;

  // Generate SVG Points for Line Chart
  const getLinePoints = () => {
    if (displayData.length <= 1) {
      const x = paddingLeft + usableWidth / 2;
      const val = displayData[0] || 0;
      const y = chartHeight - paddingBottom - (val / maxVal) * usableHeight;
      return `${x},${y}`;
    }
    return displayData
      .map((val, idx) => {
        const x = paddingLeft + (idx / (displayData.length - 1)) * usableWidth;
        const y = chartHeight - paddingBottom - (val / maxVal) * usableHeight;
        return `${x},${y}`;
      })
      .join(' ');
  };

  // Generate SVG Area Path for Line Chart Gradient Fill
  const getAreaPath = () => {
    const points = getLinePoints();
    if (!points) return '';
    const startX = paddingLeft;
    const startY = chartHeight - paddingBottom;
    const endX = chartWidth - paddingRight;
    return `M ${startX} ${startY} L ${points} L ${endX} ${startY} Z`;
  };

  return (
    <div
      className={`chart-container ${isDisabled ? 'component-disabled' : ''} ${
        isMasked ? 'chart-masked' : ''
      } ${inspectMode ? 'inspect-active' : ''}`}
    >
      {/* Inspect Mode Badge */}
      {inspectMode && (
        <div className={`inspect-badge ${status === 'disabled' ? 'badge-disabled' : status === 'masked' ? 'badge-masked' : 'badge-visible'}`}>
          <Icons.Shield size={12} style={{ marginRight: 4 }} />
          {status.toUpperCase()}
          <span className="tooltip-text">
            <strong>ID:</strong> {id}<br />
            <strong>Policy:</strong> {policy ? JSON.stringify(policy) : 'None'}<br />
            <strong>Reasons:</strong> {reasons.join(' | ')}
          </span>
        </div>
      )}

      {isDisabled && (
        <div className="disabled-overlay">
          <Icons.Lock size={20} className="lock-icon" />
          <span>Access Restricted</span>
        </div>
      )}

      <div className="chart-header">
        <h3 className="chart-title">{title}</h3>
        {isMasked && (
          <span className="masked-indicator">
            <Icons.EyeOff size={12} style={{ marginRight: 4 }} />
            Confidential
          </span>
        )}
      </div>

      <div className="chart-body">
        {isMasked ? (
          <div className="chart-masked-placeholder">
            <Icons.EyeOff size={32} className="redacted-icon" />
            <p className="redacted-heading">Data Redacted</p>
            <p className="redacted-subtext">Requires clearance level 4 or Finance permissions</p>
          </div>
        ) : (
          <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="svg-chart">
            <defs>
              <linearGradient id={`grad-${title.replace(/\s+/g, '-')}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity="0.4" />
                <stop offset="100%" stopColor={color} stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
              const y = paddingTop + ratio * usableHeight;
              const val = Math.round((1 - ratio) * maxVal);
              return (
                <g key={idx} className="chart-grid-line">
                  <line x1={paddingLeft} y1={y} x2={chartWidth - paddingRight} y2={y} stroke="#334155" strokeDasharray="3,3" />
                  <text x={paddingLeft - 8} y={y + 4} textAnchor="end" className="chart-axis-text">
                    {val}
                  </text>
                </g>
              );
            })}

            {/* Chart Type Rendering */}
            {type === 'chart-line' ? (
              <>
                {/* Area under the line */}
                <path d={getAreaPath()} fill={`url(#grad-${title.replace(/\s+/g, '-')})`} />
                {/* Main line */}
                <polyline points={getLinePoints()} fill="none" stroke={color} strokeWidth="2.5" />
                {/* Data points */}
                {displayData.map((val, idx) => {
                  const x = displayData.length <= 1
                    ? paddingLeft + usableWidth / 2
                    : paddingLeft + (idx / (displayData.length - 1)) * usableWidth;
                  const y = chartHeight - paddingBottom - (val / maxVal) * usableHeight;
                  return (
                    <circle
                      key={idx}
                      cx={x}
                      cy={y}
                      r="4"
                      className="chart-dot"
                      fill="#ffffff"
                      stroke={color}
                      strokeWidth="2.5"
                    />
                  );
                })}
              </>
            ) : (
              // Bar Chart Rendering
              displayData.map((val, idx) => {
                const barCount = displayData.length;
                const totalBarSpace = usableWidth / barCount;
                const barWidth = totalBarSpace * 0.6;
                const x = paddingLeft + idx * totalBarSpace + (totalBarSpace - barWidth) / 2;
                const height = (val / maxVal) * usableHeight;
                const y = chartHeight - paddingBottom - height;

                return (
                  <rect
                    key={idx}
                    x={x}
                    y={y}
                    width={barWidth}
                    height={height}
                    fill={color}
                    rx="3"
                    className="chart-bar-rect"
                  />
                );
              })
            )}

            {/* X-axis labels */}
            {labels.map((lbl, idx) => {
              const x = labels.length <= 1
                ? paddingLeft + usableWidth / 2
                : paddingLeft + (idx / (labels.length - 1)) * usableWidth;
              const y = chartHeight - paddingBottom + 16;
              return (
                <text key={idx} x={x} y={y} textAnchor="middle" className="chart-axis-text">
                  {lbl}
                </text>
              );
            })}
          </svg>
        )}
      </div>
    </div>
  );
};
