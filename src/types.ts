export type UserRole = 'admin' | 'manager' | 'editor' | 'viewer' | 'guest';

export interface UserContext {
  id: string;
  name: string;
  role: UserRole;
  permissions: string[];
  department: string;
  clearanceLevel: number; // 1 to 5
  subscriptionTier: 'free' | 'pro' | 'enterprise';
}

export type DeniedAction = 'hide' | 'disable' | 'mask';

export interface ConditionalRule {
  field: keyof UserContext;
  operator: 'equals' | 'contains' | 'greaterThan' | 'lessThan' | 'notEquals';
  value: any;
}

export interface PermissionPolicy {
  requiredRoles?: UserRole[];
  requiredPermissions?: string[];
  requiredDepartment?: string;
  minClearanceLevel?: number;
  requiredSubscription?: ('free' | 'pro' | 'enterprise')[];
  conditionalRule?: ConditionalRule;
  actionIfDenied?: DeniedAction; // default is 'hide'
}

export type ComponentType =
  | 'layout-grid'
  | 'layout-flex'
  | 'metric-card'
  | 'data-table'
  | 'action-form'
  | 'chart-bar'
  | 'chart-line'
  | 'action-button';

export interface ComponentSchema {
  id: string;
  type: ComponentType;
  title?: string;
  gridSpan?: number; // 1 to 12 for grid columns
  props?: Record<string, any>;
  children?: ComponentSchema[];
  security?: PermissionPolicy;
}

export interface AuditLogEntry {
  timestamp: string;
  componentId: string;
  componentType: ComponentType;
  componentTitle: string;
  result: 'visible' | 'disabled' | 'masked' | 'hidden';
  reasons: string[];
  policy: PermissionPolicy;
}
