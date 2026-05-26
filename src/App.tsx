import React, { useState, useEffect } from 'react';
import * as Icons from 'lucide-react';
import type { UserContext, ComponentSchema, AuditLogEntry, UserRole } from './types';
import { SIMULATION_USERS, SCHEMAS } from './data/templates';
import { DynamicRenderer, compileAuditLogs } from './components/DynamicRenderer';
import './App.css';

interface Toast {
  id: number;
  message: string;
  type: 'info' | 'success' | 'danger';
}

const ALL_PERMISSIONS = [
  'finance:read',
  'finance:write',
  'hr:read',
  'hr:write',
  'user:create',
  'user:delete',
  'system:admin',
];

const App: React.FC = () => {
  // Preset simulation states
  const [selectedUserPreset, setSelectedUserPreset] = useState<string>('admin');
  const [userContext, setUserContext] = useState<UserContext>({ ...SIMULATION_USERS.admin });

  // Schema states
  const [selectedSchemaPreset, setSelectedSchemaPreset] = useState<string>('executive_ops');
  const [schemaText, setSchemaText] = useState<string>('');
  const [parsedSchema, setParsedSchema] = useState<ComponentSchema>(SCHEMAS.executive_ops.schema);
  const [schemaError, setSchemaError] = useState<string | null>(null);

  // Studio configuration states
  const [inspectMode, setInspectMode] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'canvas' | 'auditor'>('canvas');
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);

  // 1. Load initial schema preset
  useEffect(() => {
    const defaultSchema = SCHEMAS[selectedSchemaPreset].schema;
    const formatted = JSON.stringify(defaultSchema, null, 2);
    setSchemaText(formatted);
    setParsedSchema(defaultSchema);
    setSchemaError(null);
  }, [selectedSchemaPreset]);

  // 2. Synchronize user profile copy on preset change
  const handleUserPresetChange = (key: string) => {
    setSelectedUserPreset(key);
    setUserContext({ ...SIMULATION_USERS[key] });
    triggerToast(`Switched simulation profile to ${SIMULATION_USERS[key].name}`, 'info');
  };

  // 3. Keep audit logs synchronized when user context or schema changes
  useEffect(() => {
    try {
      const logs = compileAuditLogs(parsedSchema, userContext);
      setAuditLogs(logs);
    } catch (err) {
      console.error("Error compiling audit logs:", err);
    }
  }, [parsedSchema, userContext]);

  // Toast notifier helper
  const triggerToast = (message: string, type: 'info' | 'success' | 'danger' = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Action dispatcher
  const handleActionTriggered = (actionType: string, payload: any) => {
    let message = '';
    let toastType: 'info' | 'success' | 'danger' = 'success';

    switch (actionType) {
      case 'payout':
        message = `💸 Vendor payout of $12,400 approved and sent to account. Action authorized.`;
        break;
      case 'approve':
        message = `✓ Transaction ${payload.id || ''} approved for ${payload.vendor || 'Vendor'}.`;
        break;
      case 'flag':
        message = `⚠️ Transaction ${payload.id || ''} flagged for auditing. Notification sent to security.`;
        toastType = 'info';
        break;
      case 'terminate':
        message = `🚫 ACCESS REVOKED: Processed termination for employee ${payload.name}. System accounts locked.`;
        toastType = 'danger';
        break;
      case 'create_employee':
        message = `👤 Employee record created for ${payload.fullName || 'New Hire'} in ${payload.department || 'General'}.`;
        break;
      case 'create_ticket':
        message = `🎫 Support ticket opened for ${payload.customer || 'Customer'} (Priority: ${payload.priority || 'Medium'}).`;
        break;
      case 'escalate':
        message = `⚡ Ticket ${payload.ticketId || ''} escalated to Tier-3 support engineers.`;
        toastType = 'info';
        break;
      case 'resolve':
        message = `✓ Ticket ${payload.ticketId || ''} marked as RESOLVED. Notification sent to client.`;
        break;
      default:
        message = `⚡ Triggered action: "${actionType}" with details: ${JSON.stringify(payload)}`;
        toastType = 'info';
    }

    triggerToast(message, toastType);
  };

  // Schema textbox custom edits validator
  const handleSchemaTextChange = (text: string) => {
    setSchemaText(text);
    try {
      const parsed = JSON.parse(text);
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Schema must be a valid JSON object');
      }
      setParsedSchema(parsed);
      setSchemaError(null);
    } catch (err: any) {
      setSchemaError(err.message || 'Invalid JSON syntax');
    }
  };

  // Schema formatting helper
  const handleFormatSchema = () => {
    try {
      const parsed = JSON.parse(schemaText);
      if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Schema must be a valid JSON object');
      }
      const formatted = JSON.stringify(parsed, null, 2);
      setSchemaText(formatted);
      setSchemaError(null);
    } catch (err: any) {
      setSchemaError(err.message || 'Invalid JSON syntax');
    }
  };

  // Attribute modifications handlers
  const updateContextField = (field: keyof UserContext, value: any) => {
    setUserContext((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const togglePermission = (perm: string) => {
    setUserContext((prev) => {
      const permissions = prev.permissions.includes(perm)
        ? prev.permissions.filter((p) => p !== perm)
        : [...prev.permissions, perm];
      return { ...prev, permissions };
    });
  };

  return (
    <div className="app-container">
      {/* Dynamic Header */}
      <header className="app-header">
        <div className="header-title-area">
          <h1>
            <Icons.Cpu size={22} style={{ color: '#6366f1' }} />
            Dynamic UI Generation Engine
          </h1>
          <p>Schema-driven component rendering sandbox with real-time authorization audits</p>
        </div>
        <div className="header-actions">
          <button
            className={`btn-toggle-inspect ${inspectMode ? 'active' : ''}`}
            onClick={() => setInspectMode(!inspectMode)}
          >
            {inspectMode ? <Icons.Eye size={14} /> : <Icons.EyeOff size={14} />}
            {inspectMode ? 'Disable Inspector' : 'Inspect Permissions'}
          </button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="workspace-grid">
        {/* PANEL 1: Simulator Settings */}
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Icons.UserCheck size={16} />
              User Simulator
            </h2>
          </div>
          <div className="panel-body">
            {/* Presets */}
            <div className="simulator-section">
              <label className="form-label" style={{ marginBottom: 4, display: 'block' }}>
                Profile Presets
              </label>
              <select
                className="select-control"
                value={selectedUserPreset}
                onChange={(e) => handleUserPresetChange(e.target.value)}
              >
                {Object.keys(SIMULATION_USERS).map((key) => (
                  <option key={key} value={key}>
                    {SIMULATION_USERS[key].name} ({SIMULATION_USERS[key].role})
                  </option>
                ))}
              </select>
            </div>

            {/* Editable Profile attributes */}
            <div className="simulator-section">
              <h4>Customized Profile</h4>
              <div className="attr-grid">
                <div className="attr-row">
                  <label>Full Name</label>
                  <input
                    type="text"
                    className="input-control"
                    value={userContext.name}
                    onChange={(e) => updateContextField('name', e.target.value)}
                  />
                </div>
                <div className="attr-row">
                  <label>System Role</label>
                  <select
                    className="select-control"
                    value={userContext.role}
                    onChange={(e) => updateContextField('role', e.target.value as UserRole)}
                  >
                    <option value="admin">admin</option>
                    <option value="manager">manager</option>
                    <option value="editor">editor</option>
                    <option value="viewer">viewer</option>
                    <option value="guest">guest</option>
                  </select>
                </div>
                <div className="attr-row">
                  <label>Department</label>
                  <input
                    type="text"
                    className="input-control"
                    value={userContext.department}
                    onChange={(e) => updateContextField('department', e.target.value)}
                  />
                </div>
                <div className="attr-row">
                  <label>Clearance Level</label>
                  <select
                    className="select-control"
                    value={userContext.clearanceLevel}
                    onChange={(e) => updateContextField('clearanceLevel', Number(e.target.value))}
                  >
                    <option value={1}>1 - Public / Low</option>
                    <option value={2}>2 - Standard Intern</option>
                    <option value={3}>3 - Department Staff</option>
                    <option value={4}>4 - Confidential Audit</option>
                    <option value={5}>5 - Top Secret</option>
                  </select>
                </div>
                <div className="attr-row">
                  <label>Subscription Tier</label>
                  <select
                    className="select-control"
                    value={userContext.subscriptionTier}
                    onChange={(e) => updateContextField('subscriptionTier', e.target.value)}
                  >
                    <option value="free">free</option>
                    <option value="pro">pro</option>
                    <option value="enterprise">enterprise</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Custom Permissions checklists */}
            <div className="simulator-section">
              <h4>System Access Privileges</h4>
              <div className="permissions-list-scroll">
                {ALL_PERMISSIONS.map((perm) => (
                  <label key={perm} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={userContext.permissions.includes(perm)}
                      onChange={() => togglePermission(perm)}
                    />
                    <code>{perm}</code>
                  </label>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PANEL 2: Interactive JSON Schema Editor */}
        <section className="panel">
          <div className="panel-header">
            <h2 className="panel-title">
              <Icons.FileCode size={16} />
              JSON UI Schema
            </h2>
            <select
              className="select-control"
              style={{ width: 'auto', padding: '2px 8px', fontSize: '0.75rem' }}
              value={selectedSchemaPreset}
              onChange={(e) => {
                setSelectedSchemaPreset(e.target.value);
                triggerToast(`Loaded schema template: ${SCHEMAS[e.target.value].name}`, 'info');
              }}
            >
              {Object.keys(SCHEMAS).map((key) => (
                <option key={key} value={key}>
                  {SCHEMAS[key].name}
                </option>
              ))}
            </select>
          </div>
          <div className="panel-body editor-container">
            <textarea
              className="schema-textarea"
              value={schemaText}
              onChange={(e) => handleSchemaTextChange(e.target.value)}
              placeholder="Paste or write your component schema JSON here..."
              spellCheck={false}
            />
            {schemaError && (
              <div className="error-banner">
                <Icons.AlertTriangle size={14} />
                <span>{schemaError}</span>
              </div>
            )}
            <div className="editor-actions">
              <button className="btn-action-small" onClick={handleFormatSchema}>
                <Icons.Braces size={12} style={{ marginRight: 4 }} />
                Format JSON
              </button>
              <button
                className="btn-action-small"
                onClick={() => {
                  const defaultSchema = SCHEMAS[selectedSchemaPreset].schema;
                  handleSchemaTextChange(JSON.stringify(defaultSchema, null, 2));
                  triggerToast('Reset schema layout to template default', 'info');
                }}
              >
                <Icons.RotateCcw size={12} style={{ marginRight: 4 }} />
                Reset Preset
              </button>
            </div>
          </div>
        </section>

        {/* PANEL 3: Live Preview and Audit Logs tab */}
        <section className="panel">
          <nav className="tabs-header">
            <button
              className={`tab-btn ${activeTab === 'canvas' ? 'active' : ''}`}
              onClick={() => setActiveTab('canvas')}
            >
              <Icons.Layout size={14} />
              Live Preview
            </button>
            <button
              className={`tab-btn ${activeTab === 'auditor' ? 'active' : ''}`}
              onClick={() => setActiveTab('auditor')}
            >
              <Icons.ShieldCheck size={14} />
              Security Auditor
            </button>
          </nav>
          <div className="panel-body canvas-scroller">
            {activeTab === 'canvas' ? (
              <DynamicRenderer
                schema={parsedSchema}
                userContext={userContext}
                inspectMode={inspectMode}
                onActionTriggered={handleActionTriggered}
              />
            ) : (
              // Security Auditor log listing
              <div className="audit-logs-container">
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 6 }}>
                  Showing evaluation audits for {auditLogs.length} components:
                </div>
                {auditLogs.map((log) => (
                  <div className="audit-log-item" key={log.componentId}>
                    <div className="audit-log-top">
                      <span className="audit-log-title">{log.componentTitle}</span>
                      <span className="audit-log-meta">
                        <code>{log.componentId}</code>
                        <code>{log.componentType}</code>
                      </span>
                      <span
                        className={`audit-log-status-badge ${
                          log.result === 'visible'
                            ? 'status-visible'
                            : log.result === 'disabled'
                            ? 'status-disabled'
                            : log.result === 'masked'
                            ? 'status-masked'
                            : 'status-hidden'
                        }`}
                      >
                        {log.result}
                      </span>
                    </div>

                    <div className="audit-log-reasons">
                      {log.reasons.map((r, i) => (
                        <div key={i}>{r}</div>
                      ))}
                    </div>

                    {Object.keys(log.policy).length > 0 && (
                      <div className="audit-log-policy">
                        Policy: {JSON.stringify(log.policy)}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Floating notifications */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast ${
              toast.type === 'success'
                ? 'toast-success'
                : toast.type === 'danger'
                ? 'toast-danger'
                : ''
            }`}
          >
            {toast.type === 'success' ? (
              <Icons.CheckCircle size={16} style={{ color: 'var(--color-success)' }} />
            ) : toast.type === 'danger' ? (
              <Icons.AlertTriangle size={16} style={{ color: 'var(--color-danger)' }} />
            ) : (
              <Icons.Info size={16} style={{ color: '#818cf8' }} />
            )}
            <span>{toast.message}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default App;
