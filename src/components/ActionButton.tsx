import React from 'react';
import * as Icons from 'lucide-react';
import type { PermissionPolicy } from '../types';

interface ActionButtonProps {
  id: string;
  title: string;
  actionType: string;
  styleType?: 'primary' | 'secondary' | 'danger';
  status: 'visible' | 'disabled' | 'masked' | 'hidden';
  reasons: string[];
  policy?: PermissionPolicy;
  inspectMode: boolean;
  onClickTriggered?: (actionType: string) => void;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  id,
  title,
  actionType,
  styleType = 'primary',
  status,
  reasons,
  policy,
  inspectMode,
  onClickTriggered,
}) => {
  if (status === 'hidden') return null;

  const isDisabled = status === 'disabled';

  const styleClasses = {
    primary: 'btn-primary-filled',
    secondary: 'btn-secondary-outline',
    danger: 'btn-danger-filled',
  };

  return (
    <div className={`btn-container ${inspectMode ? 'inspect-active' : ''}`}>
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

      <button
        className={`big-action-btn ${styleClasses[styleType]} ${
          isDisabled ? 'big-action-btn-disabled' : ''
        }`}
        disabled={isDisabled}
        onClick={() => !isDisabled && onClickTriggered?.(actionType)}
      >
        {isDisabled && <Icons.Lock size={16} className="btn-lock-icon" />}
        {title}
      </button>
    </div>
  );
};
