# Dynamic UI Generation Engine & Developer Simulator

A high-fidelity, schema-driven **Dynamic UI Generation Playground** built in **React, TypeScript, and Vite**. The system renders complex layouts on the fly using a customizable JSON configuration, dynamically evaluating components against user contexts, access tokens, clearance levels, and subscription tiers.

---

## 🚀 Key Features

*   **Granular User Simulation**: Change roles (`admin`, `manager`, `editor`, `viewer`, `guest`), clearance levels (1 to 5), departments, subscription tiers (`free`, `pro`, `enterprise`), and individual permissions to see the UI adapt in real-time.
*   **Recursive Layout Builder**: Recursively parses layouts (`layout-grid` and `layout-flex`) with adjustable grid column spans (1 to 12).
*   **Security Actions Evaluator**: Decides dynamically whether components should be:
    *   `visible`: Fully active and rendered.
    *   `disabled`: Renders with a glass lock overlay, disabling all nested input elements or button actions.
    *   `masked`: Conceals sensitive fields (e.g., net revenue, SSN columns) behind bullet indicators (`••••••`) unless clearance requirements are satisfied.
    *   `hidden`: Completely excludes elements from DOM tree.
*   **Live JSON Schema Editor**: Write or customize layout definitions directly in the playground with instant JSON syntax validation.
*   **Permissions Inspection Mode**: Toggling inspection mode overlays glowing security badges onto every active element, showing its permission status and policies on hover.
*   **Comprehensive Security Auditor**: Tracks and prints step-by-step reasoning logs (e.g. why a component was masked or disabled) in a chronological timeline.
*   **Interactive Toasts**: Button actions and form submissions trigger toast notifications showing authorized events.

---

## 🛠️ Tech Stack

*   **Framework**: React 19, TypeScript, Vite
*   **Icons**: Lucide React
*   **Styling**: Premium Custom Vanilla CSS (Dark-themed glassmorphism, responsive flex/grid layouts, micro-animations, and glow filters)

---

## 📦 Project Directory Structure

```
├── public/                 # Static assets
└── src/
    ├── assets/             # Images and styling media
    ├── components/
    │   ├── ActionButton.tsx    # Dynamic Action Trigger button
    │   ├── ActionForm.tsx      # Dynamic Form Builder with inputs & selects
    │   ├── DataTable.tsx       # Dynamic Table with column-level clearance masking
    │   ├── DynamicRenderer.tsx # Recursive Layout compiler & Audit logger
    │   ├── MetricCard.tsx      # Stat counters with value masking support
    │   └── VisualChart.tsx     # Custom line and bar charts using responsive SVG paths
    ├── data/
    │   └── templates.ts        # Presets (Admin, HR, Executive, Support)
    ├── utils/
    │   └── evaluator.ts        # Core authorization check logic
    ├── App.tsx             # Main playground hub
    ├── App.css             # Main styling design tokens
    ├── index.css           # Global layout resets
    ├── types.ts            # Type definitions
    └── main.tsx            # DOM bootstrapping
```

---

## 📝 Schema Configuration Guide

Every component follows a standardized `ComponentSchema` format:

```typescript
interface ComponentSchema {
  id: string;                         // Unique ID
  type: ComponentType;                // 'layout-grid' | 'layout-flex' | 'metric-card' | 'data-table' | 'action-form' | 'chart-bar' | 'chart-line' | 'action-button'
  title?: string;                     // Optional header title
  gridSpan?: number;                  // Width columns (1-12) for layout grids
  props?: Record<string, any>;        // Widget-specific parameters
  security?: PermissionPolicy;        // Security rules
  children?: ComponentSchema[];       // Nested children (layouts only)
}
```

### Permission Policy Configuration

The `security` object supports role-based (RBAC), clearance-based, department-based, and attribute-based (ABAC) checks:

```typescript
interface PermissionPolicy {
  requiredRoles?: ('admin' | 'manager' | 'editor' | 'viewer' | 'guest')[];
  requiredPermissions?: string[];     // E.g., ['finance:read', 'finance:write']
  requiredDepartment?: string;        // E.g., 'HR'
  minClearanceLevel?: number;         // 1 to 5
  requiredSubscription?: ('free' | 'pro' | 'enterprise')[];
  conditionalRule?: {                 // Attribute conditional match
    field: keyof UserContext;         // Check fields on simulated user
    operator: 'equals' | 'notEquals' | 'contains' | 'greaterThan' | 'lessThan';
    value: any;
  };
  actionIfDenied?: 'hide' | 'disable' | 'mask'; // Default is 'hide'
}
```

---

## ⚡ Setup & Run Instructions

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (version 18+ recommended).

### 2. Installation
Clone the repository and install the dependencies:
```bash
npm install
```

### 3. Run Development Server
Start the development server locally:
```bash
npm run dev
```
Open **[http://localhost:5173](http://localhost:5173)** in your browser.

### 4. Build for Production
To build a optimized production bundle:
```bash
npm run build
```
The compiled assets will be placed in the `dist/` directory.
