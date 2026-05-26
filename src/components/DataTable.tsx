import React from 'react';
import * as Icons from 'lucide-react';
import type { PermissionPolicy, UserContext, DeniedAction } from '../types';
import { evaluatePermission } from '../utils/evaluator';

interface ColumnDef {
  key: string;
  label: string;
  sensitive?: boolean;
  sensitiveMinClearance?: number;
}

interface RowActionDef {
  id: string;
  label: string;
  requiredRoles?: any[];
  requiredPermissions?: string[];
  requiredSubscription?: any[];
  requiredDepartment?: string;
  action: string;
  style?: 'normal' | 'danger';
  actionIfDenied?: DeniedAction;
}

interface DataTableProps {
  id: string;
  title: string;
  columns: ColumnDef[];
  data: any[];
  rowActions?: RowActionDef[];
  status: 'visible' | 'disabled' | 'masked' | 'hidden';
  reasons: string[];
  policy?: PermissionPolicy;
  inspectMode: boolean;
  userContext: UserContext;
  onRowActionTriggered?: (action: string, rowData: any) => void;
}

export const DataTable: React.FC<DataTableProps> = ({
  id,
  title,
  columns,
  data,
  rowActions = [],
  status,
  reasons,
  policy,
  inspectMode,
  userContext,
  onRowActionTriggered,
}) => {
  if (status === 'hidden') return null;

  return (
    <div
      className={`data-table-container ${status === 'disabled' ? 'component-disabled' : ''} ${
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

      {status === 'disabled' && (
        <div className="disabled-overlay">
          <Icons.Lock size={20} className="lock-icon" />
          <span>Access Restricted</span>
        </div>
      )}

      <div className="table-header">
        <h3 className="table-title">{title}</h3>
        <span className="table-count">{data.length} records</span>
      </div>

      <div className="table-responsive">
        <table className="custom-table">
          <thead>
            <tr>
              {columns.map((col) => {
                const isColSensitive = col.sensitive;
                const minClearance = col.sensitiveMinClearance || 4;
                const userLacksClearance = userContext.clearanceLevel < minClearance;
                const colMasked = isColSensitive && userLacksClearance;

                return (
                  <th key={col.key}>
                    <div className="th-content">
                      {col.label}
                      {colMasked && (
                        <span title="Sensitive Column (Restricted)">
                          <Icons.Lock size={12} className="header-lock-icon" />
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
              {rowActions.length > 0 && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {data.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {columns.map((col) => {
                  const isColSensitive = col.sensitive;
                  const minClearance = col.sensitiveMinClearance || 4;
                  const userLacksClearance = userContext.clearanceLevel < minClearance;
                  const valMasked = (status === 'masked') || (isColSensitive && userLacksClearance);

                  return (
                    <td key={col.key}>
                      {valMasked ? (
                        <span className="cell-masked" title={`Requires clearance lvl ${minClearance}`}>
                          ••••••
                        </span>
                      ) : (
                        row[col.key]
                      )}
                    </td>
                  );
                })}

                {/* Render dynamically evaluated action buttons */}
                {rowActions.length > 0 && (
                  <td>
                    <div className="row-actions-wrapper">
                      {rowActions.map((action) => {
                        const actionPolicy = {
                          requiredRoles: action.requiredRoles,
                          requiredPermissions: action.requiredPermissions,
                          requiredSubscription: action.requiredSubscription,
                          requiredDepartment: action.requiredDepartment,
                          actionIfDenied: action.actionIfDenied,
                        };

                        // Evaluate action permissions
                        const authResult = evaluatePermission(actionPolicy, userContext);

                        if (authResult.result === 'hidden') return null;

                        const isActionDisabled = authResult.result === 'disabled' || status === 'disabled';

                        return (
                          <button
                            key={action.id}
                            className={`action-btn ${action.style === 'danger' ? 'btn-danger' : 'btn-primary'} ${
                              isActionDisabled ? 'action-btn-disabled' : ''
                            }`}
                            disabled={isActionDisabled}
                            onClick={() => !isActionDisabled && onRowActionTriggered?.(action.action, row)}
                            title={
                              isActionDisabled
                                ? `Restricted: ${authResult.reasons.join(', ')}`
                                : `Trigger ${action.label}`
                            }
                          >
                            {isActionDisabled && <Icons.Lock size={10} style={{ marginRight: 4 }} />}
                            {action.label}
                          </button>
                        );
                      })}
                    </div>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
