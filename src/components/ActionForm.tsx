import React, { useState } from 'react';
import * as Icons from 'lucide-react';
import type { PermissionPolicy } from '../types';

interface FormField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select';
  placeholder?: string;
  options?: string[];
}

interface ActionFormProps {
  id: string;
  title: string;
  fields: FormField[];
  submitLabel?: string;
  actionType: string;
  status: 'visible' | 'disabled' | 'masked' | 'hidden';
  reasons: string[];
  policy?: PermissionPolicy;
  inspectMode: boolean;
  onSubmitTriggered?: (actionType: string, formData: any) => void;
}

export const ActionForm: React.FC<ActionFormProps> = ({
  id,
  title,
  fields,
  submitLabel = 'Submit',
  actionType,
  status,
  reasons,
  policy,
  inspectMode,
  onSubmitTriggered,
}) => {
  if (status === 'hidden') return null;

  const [formData, setFormData] = useState<Record<string, any>>({});

  const handleInputChange = (name: string, value: any) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'disabled') return;
    onSubmitTriggered?.(actionType, formData);
    // Reset form
    setFormData({});
  };

  const isFormDisabled = status === 'disabled';

  return (
    <div
      className={`action-form-container ${isFormDisabled ? 'component-disabled' : ''} ${
        inspectMode ? 'inspect-active' : ''
      }`}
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

      {isFormDisabled && (
        <div className="disabled-overlay">
          <Icons.Lock size={20} className="lock-icon" />
          <span>Access Restricted</span>
        </div>
      )}

      <h3 className="form-title">{title}</h3>

      <form onSubmit={handleSubmit} className="custom-form">
        {fields.map((field) => (
          <div className="form-group" key={field.name}>
            <label className="form-label" htmlFor={field.name}>
              {field.label}
            </label>

            {field.type === 'select' ? (
              <select
                id={field.name}
                className="form-control"
                value={formData[field.name] || ''}
                onChange={(e) => handleInputChange(field.name, e.target.value)}
                disabled={isFormDisabled}
                required
              >
                <option value="" disabled>Select an option</option>
                {field.options?.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={field.name}
                type={field.type}
                className="form-control"
                placeholder={field.placeholder || ''}
                value={formData[field.name] || ''}
                onChange={(e) => handleInputChange(field.name, e.target.value)}
                disabled={isFormDisabled}
                required
              />
            )}
          </div>
        ))}

        <button
          type="submit"
          className={`form-submit-btn ${isFormDisabled ? 'form-submit-btn-disabled' : ''}`}
          disabled={isFormDisabled}
        >
          {isFormDisabled ? 'Restricted' : submitLabel}
        </button>
      </form>
    </div>
  );
};
