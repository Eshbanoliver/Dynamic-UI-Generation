import React from 'react';
import type { ComponentSchema, UserContext, AuditLogEntry } from '../types';
import { evaluatePermission } from '../utils/evaluator';
import { MetricCard } from './MetricCard';
import { DataTable } from './DataTable';
import { ActionForm } from './ActionForm';
import { VisualChart } from './VisualChart';
import { ActionButton } from './ActionButton';

interface DynamicRendererProps {
  schema: ComponentSchema;
  userContext: UserContext;
  inspectMode: boolean;
  onActionTriggered?: (actionType: string, payload: any) => void;
}

// Traverses schema recursively to build static audit logs
export function compileAuditLogs(schema: ComponentSchema, context: UserContext): AuditLogEntry[] {
  const logs: AuditLogEntry[] = [];
  if (!schema) return logs;

  function traverse(item: ComponentSchema) {
    if (!item) return;
    const { result, reasons } = evaluatePermission(item.security, context);
    logs.push({
      timestamp: new Date().toLocaleTimeString(),
      componentId: item.id,
      componentType: item.type,
      componentTitle: item.title || item.props?.label || item.props?.title || item.id,
      result,
      reasons,
      policy: item.security || {},
    });

    if (Array.isArray(item.children)) {
      item.children.forEach(traverse);
    }
  }

  traverse(schema);
  return logs;
}

export const DynamicRenderer: React.FC<DynamicRendererProps> = ({
  schema,
  userContext,
  inspectMode,
  onActionTriggered,
}) => {
  if (!schema) {
    return <div className="error-banner">No schema provided.</div>;
  }

  const { result, reasons } = evaluatePermission(schema.security, userContext);

  if (result === 'hidden') {
    return null;
  }

  // Render layouts
  if (schema.type === 'layout-grid') {
    return (
      <div className="layout-grid-container">
        {schema.title && <h2 className="section-header">{schema.title}</h2>}
        <div className="grid-grid">
          {Array.isArray(schema.children) && schema.children.map((child) => {
            const childSpan = child.gridSpan || 12;
            const gridStyle = {
              gridColumn: `span ${childSpan}`,
            };
            return (
              <div key={child.id} style={gridStyle} className="grid-cell">
                <DynamicRenderer
                  schema={child}
                  userContext={userContext}
                  inspectMode={inspectMode}
                  onActionTriggered={onActionTriggered}
                />
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (schema.type === 'layout-flex') {
    return (
      <div className="layout-flex-container">
        {schema.title && <h2 className="section-header">{schema.title}</h2>}
        <div className="flex-flex">
          {Array.isArray(schema.children) && schema.children.map((child) => (
            <div key={child.id} className="flex-cell">
              <DynamicRenderer
                schema={child}
                userContext={userContext}
                inspectMode={inspectMode}
                onActionTriggered={onActionTriggered}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Render individual leaf widgets
  const props = schema.props || {};

  switch (schema.type) {
    case 'metric-card':
      return (
        <MetricCard
          id={schema.id}
          title={schema.title || ''}
          value={props.value || ''}
          change={props.change}
          isPositive={props.isPositive}
          timeframe={props.timeframe}
          icon={props.icon}
          color={props.color}
          status={result}
          reasons={reasons}
          policy={schema.security}
          inspectMode={inspectMode}
        />
      );

    case 'data-table':
      return (
        <DataTable
          id={schema.id}
          title={schema.title || ''}
          columns={props.columns || []}
          data={props.data || []}
          rowActions={props.rowActions}
          status={result}
          reasons={reasons}
          policy={schema.security}
          inspectMode={inspectMode}
          userContext={userContext}
          onRowActionTriggered={onActionTriggered}
        />
      );

    case 'action-form':
      return (
        <ActionForm
          id={schema.id}
          title={schema.title || ''}
          fields={props.fields || []}
          submitLabel={props.submitLabel}
          actionType={props.actionType}
          status={result}
          reasons={reasons}
          policy={schema.security}
          inspectMode={inspectMode}
          onSubmitTriggered={onActionTriggered}
        />
      );

    case 'chart-bar':
    case 'chart-line':
      return (
        <VisualChart
          id={schema.id}
          title={schema.title || ''}
          labels={props.labels || []}
          data={props.data || []}
          color={props.color}
          type={schema.type}
          status={result}
          reasons={reasons}
          policy={schema.security}
          inspectMode={inspectMode}
        />
      );

    case 'action-button':
      return (
        <ActionButton
          id={schema.id}
          title={props.label || schema.title || 'Execute'}
          actionType={props.actionType || schema.id}
          styleType={props.styleType}
          status={result}
          reasons={reasons}
          policy={schema.security}
          inspectMode={inspectMode}
          onClickTriggered={(action) => onActionTriggered?.(action, null)}
        />
      );

    default:
      return (
        <div style={{ padding: 12, border: '1px dashed red', color: 'red' }}>
          Unknown component type: {schema.type}
        </div>
      );
  }
};
