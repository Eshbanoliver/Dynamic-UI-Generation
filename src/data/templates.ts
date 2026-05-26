import type { UserContext, ComponentSchema } from '../types';

export const SIMULATION_USERS: Record<string, UserContext> = {
  admin: {
    id: 'usr-001',
    name: 'Alice (Administrator)',
    role: 'admin',
    permissions: ['finance:read', 'finance:write', 'hr:read', 'hr:write', 'user:delete', 'system:admin'],
    department: 'Executive',
    clearanceLevel: 5,
    subscriptionTier: 'enterprise',
  },
  hr_manager: {
    id: 'usr-002',
    name: 'Bob (HR Manager)',
    role: 'manager',
    permissions: ['hr:read', 'hr:write', 'user:create'],
    department: 'HR',
    clearanceLevel: 4,
    subscriptionTier: 'enterprise',
  },
  finance_auditor: {
    id: 'usr-003',
    name: 'Charlie (Finance Auditor)',
    role: 'manager',
    permissions: ['finance:read', 'finance:write'],
    department: 'Finance',
    clearanceLevel: 4,
    subscriptionTier: 'enterprise',
  },
  developer: {
    id: 'usr-004',
    name: 'David (Developer)',
    role: 'editor',
    permissions: ['finance:read'], // Can view financial metrics, but not edit/write
    department: 'Engineering',
    clearanceLevel: 2,
    subscriptionTier: 'pro',
  },
  guest: {
    id: 'usr-005',
    name: 'Eve (Viewer / Guest)',
    role: 'viewer',
    permissions: [],
    department: 'Public',
    clearanceLevel: 1,
    subscriptionTier: 'free',
  },
};

export const SCHEMAS: Record<string, { name: string; description: string; schema: ComponentSchema }> = {
  executive_ops: {
    name: 'Executive Operations Dashboard',
    description: 'A financial and performance overview dashboard intended for executive and finance managers, containing sensitive revenue data and action controls.',
    schema: {
      id: 'root-exec-ops',
      type: 'layout-grid',
      title: 'Executive Operations Dashboard',
      children: [
        {
          id: 'card-active-users',
          type: 'metric-card',
          title: 'Active Platform Users',
          gridSpan: 4,
          props: {
            value: '14,820',
            change: '+12.4%',
            isPositive: true,
            timeframe: 'vs last month',
            icon: 'Users',
            color: 'blue',
          },
        },
        {
          id: 'card-conversion-rate',
          type: 'metric-card',
          title: 'Conversion Rate',
          gridSpan: 4,
          props: {
            value: '2.84%',
            change: '-0.4%',
            isPositive: false,
            timeframe: 'vs last month',
            icon: 'TrendingUp',
            color: 'purple',
          },
        },
        {
          id: 'card-net-revenue',
          type: 'metric-card',
          title: 'Total Monthly Revenue',
          gridSpan: 4,
          security: {
            requiredPermissions: ['finance:read'],
            actionIfDenied: 'mask', // Shows masked value instead of hiding entirely
          },
          props: {
            value: '$148,930.00',
            change: '+18.2%',
            isPositive: true,
            timeframe: 'vs last month',
            icon: 'DollarSign',
            color: 'green',
            sensitive: true, // Mark value as masked if role isn't admin
            sensitiveMinClearance: 4, // Requires clearance level 4+ to unmask
          },
        },
        {
          id: 'chart-sales',
          type: 'chart-line',
          title: 'Weekly Gross Sales Trend',
          gridSpan: 8,
          security: {
            requiredPermissions: ['finance:read'],
            actionIfDenied: 'disable', // Render disabled with explanation overlay
          },
          props: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'],
            data: [35000, 48000, 41000, 56000, 68000],
            color: '#10b981',
          },
        },
        {
          id: 'action-quick-payout',
          type: 'action-button',
          title: 'Initiate Vendor Payout',
          gridSpan: 4,
          security: {
            requiredRoles: ['admin', 'manager'],
            requiredPermissions: ['finance:write'],
            actionIfDenied: 'disable',
          },
          props: {
            label: 'Process Payouts ($12,400)',
            actionType: 'payout',
            styleType: 'danger',
          },
        },
        {
          id: 'table-transactions',
          type: 'data-table',
          title: 'Recent Executive Transactions',
          gridSpan: 12,
          security: {
            minClearanceLevel: 3,
            actionIfDenied: 'hide', // Fully hide table for lower clearance users
          },
          props: {
            columns: [
              { key: 'id', label: 'Transaction ID' },
              { key: 'vendor', label: 'Vendor' },
              { key: 'amount', label: 'Amount', sensitive: true, sensitiveMinClearance: 4 },
              { key: 'status', label: 'Status' },
            ],
            data: [
              { id: 'TX-9012', vendor: 'Amazon Web Services', amount: '$4,120.45', status: 'Completed' },
              { id: 'TX-9013', vendor: 'Google Cloud Platform', amount: '$8,450.00', status: 'Pending' },
              { id: 'TX-9014', vendor: 'Vercel hosting', amount: '$120.00', status: 'Completed' },
              { id: 'TX-9015', vendor: 'OpenAI API', amount: '$1,850.32', status: 'Processing' },
            ],
            rowActions: [
              {
                id: 'btn-approve',
                label: 'Approve',
                requiredPermissions: ['finance:write'],
                action: 'approve',
                actionIfDenied: 'disable',
              },
              {
                id: 'btn-flag',
                label: 'Flag',
                requiredRoles: ['admin', 'manager'],
                action: 'flag',
              },
            ],
          },
        },
      ],
    },
  },
  hr_management: {
    name: 'HR & Employee Management Hub',
    description: 'Human Resources tool designed for staff coordination. Contains high-clearance columns (Salary, SSN) and administrative termination tools.',
    schema: {
      id: 'root-hr-hub',
      type: 'layout-grid',
      title: 'Human Resources Employee Hub',
      children: [
        {
          id: 'card-headcount',
          type: 'metric-card',
          title: 'Total Active Headcount',
          gridSpan: 6,
          props: {
            value: '234 Employees',
            change: '+4 new hires',
            isPositive: true,
            timeframe: 'this week',
            icon: 'Users',
            color: 'purple',
          },
        },
        {
          id: 'card-open-roles',
          type: 'metric-card',
          title: 'Open Recruiting Positions',
          gridSpan: 6,
          props: {
            value: '18 Openings',
            change: '-2 filled',
            isPositive: false,
            timeframe: 'since monday',
            icon: 'Briefcase',
            color: 'blue',
          },
        },
        {
          id: 'form-new-hire',
          type: 'action-form',
          title: 'New Employee Registration',
          gridSpan: 4,
          security: {
            requiredDepartment: 'HR',
            requiredPermissions: ['user:create'],
            actionIfDenied: 'disable',
          },
          props: {
            fields: [
              { name: 'fullName', label: 'Full Name', type: 'text', placeholder: 'Jane Doe' },
              { name: 'role', label: 'Job Role', type: 'text', placeholder: 'Software Engineer' },
              {
                name: 'department',
                label: 'Department',
                type: 'select',
                options: ['Engineering', 'Finance', 'HR', 'Sales', 'Marketing'],
              },
              { name: 'salary', label: 'Base Salary ($)', type: 'number', placeholder: '90000' },
            ],
            submitLabel: 'Create Employee Record',
            actionType: 'create_employee',
          },
        },
        {
          id: 'table-employees',
          type: 'data-table',
          title: 'Corporate Employee Directory',
          gridSpan: 8,
          security: {
            requiredPermissions: ['hr:read'],
            actionIfDenied: 'hide',
          },
          props: {
            columns: [
              { key: 'name', label: 'Employee Name' },
              { key: 'dept', label: 'Department' },
              { key: 'salary', label: 'Salary', sensitive: true, sensitiveMinClearance: 4 },
              { key: 'ssn', label: 'SSN (Tax ID)', sensitive: true, sensitiveMinClearance: 5 },
            ],
            data: [
              { name: 'John Miller', dept: 'Engineering', salary: '$135,000', ssn: 'XXX-XX-1284' },
              { name: 'Sarah Connor', dept: 'HR', salary: '$95,000', ssn: 'XXX-XX-4920' },
              { name: 'Arthur Dent', dept: 'Finance', salary: '$110,000', ssn: 'XXX-XX-9321' },
              { name: 'Ellen Ripley', dept: 'Executive', salary: '$180,000', ssn: 'XXX-XX-8822' },
            ],
            rowActions: [
              {
                id: 'btn-terminate',
                label: 'Terminate',
                requiredRoles: ['admin'],
                action: 'terminate',
                style: 'danger',
              },
            ],
          },
        },
      ],
    },
  },
  support_portal: {
    name: 'Customer Support Portal',
    description: 'A responsive support dashboard. Visible to all team members, but modifying forms and actions require active editing roles.',
    schema: {
      id: 'root-support',
      type: 'layout-grid',
      title: 'Customer Success Operations',
      children: [
        {
          id: 'card-open-tickets',
          type: 'metric-card',
          title: 'Open Support Tickets',
          gridSpan: 4,
          props: {
            value: '34 Tickets',
            change: '-8% reduction',
            isPositive: true,
            timeframe: 'since yesterday',
            icon: 'ClipboardList',
            color: 'orange',
          },
        },
        {
          id: 'card-resolution-time',
          type: 'metric-card',
          title: 'Average Resolution Time',
          gridSpan: 4,
          props: {
            value: '2.4 Hours',
            change: '+10.2%',
            isPositive: false,
            timeframe: 'vs last week',
            icon: 'Clock',
            color: 'teal',
          },
        },
        {
          id: 'card-csat',
          type: 'metric-card',
          title: 'Customer Satisfaction (CSAT)',
          gridSpan: 4,
          props: {
            value: '4.8 / 5.0',
            change: '+2%',
            isPositive: true,
            timeframe: 'monthly rolling avg',
            icon: 'ThumbsUp',
            color: 'green',
          },
        },
        {
          id: 'form-ticket',
          type: 'action-form',
          title: 'Create Support Ticket',
          gridSpan: 5,
          props: {
            fields: [
              { name: 'customer', label: 'Customer Name', type: 'text', placeholder: 'Acme Corp' },
              { name: 'issue', label: 'Issue Description', type: 'text', placeholder: 'API returning 500 error' },
              {
                name: 'priority',
                label: 'Priority',
                type: 'select',
                options: ['Low', 'Medium', 'High', 'Critical'],
              },
            ],
            submitLabel: 'Create Ticket',
            actionType: 'create_ticket',
          },
        },
        {
          id: 'table-tickets',
          type: 'data-table',
          title: 'Active Operations Queue',
          gridSpan: 7,
          props: {
            columns: [
              { key: 'ticketId', label: 'Ticket ID' },
              { key: 'customer', label: 'Customer' },
              { key: 'priority', label: 'Priority' },
              { key: 'status', label: 'Status' },
            ],
            data: [
              { ticketId: 'SUP-401', customer: 'Netflix Corp', priority: 'Critical', status: 'Investigating' },
              { ticketId: 'SUP-402', customer: 'Spotify AB', priority: 'High', status: 'Queued' },
              { ticketId: 'SUP-403', customer: 'GitHub Inc', priority: 'Medium', status: 'Fixed in Staging' },
              { ticketId: 'SUP-404', customer: 'Slack Tech', priority: 'Low', status: 'Closed' },
            ],
            rowActions: [
              {
                id: 'btn-escalate',
                label: 'Escalate',
                requiredSubscription: ['pro', 'enterprise'],
                action: 'escalate',
              },
              {
                id: 'btn-resolve',
                label: 'Resolve',
                requiredPermissions: ['user:create', 'hr:write', 'finance:write', 'system:admin'], // Simulates staff level permission
                action: 'resolve',
              },
            ],
          },
        },
      ],
    },
  },
};
