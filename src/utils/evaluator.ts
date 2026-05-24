import type { UserContext, PermissionPolicy } from '../types';

export interface EvaluationResult {
  result: 'visible' | 'disabled' | 'masked' | 'hidden';
  reasons: string[];
}

export function evaluatePermission(
  policy: PermissionPolicy | undefined,
  context: UserContext
): EvaluationResult {
  if (!policy) {
    return {
      result: 'visible',
      reasons: ['No security policy specified. Component is visible to everyone.'],
    };
  }

  const reasons: string[] = [];
  let isDenied = false;

  // 1. Role Check
  if (policy.requiredRoles && policy.requiredRoles.length > 0) {
    if (!policy.requiredRoles.includes(context.role)) {
      isDenied = true;
      reasons.push(
        `Required roles: [${policy.requiredRoles.join(', ')}]. User has role '${context.role}'.`
      );
    }
  }

  // 2. Permissions Check
  if (policy.requiredPermissions && policy.requiredPermissions.length > 0) {
    const missingPermissions = policy.requiredPermissions.filter(
      (perm) => !context.permissions.includes(perm)
    );
    if (missingPermissions.length > 0) {
      isDenied = true;
      reasons.push(
        `Lacks required permissions: [${missingPermissions.join(', ')}]. User has permissions: [${context.permissions.join(', ')}].`
      );
    }
  }

  // 3. Department Check
  if (policy.requiredDepartment) {
    if (context.department.toLowerCase() !== policy.requiredDepartment.toLowerCase()) {
      isDenied = true;
      reasons.push(
        `Required department: '${policy.requiredDepartment}'. User department is '${context.department}'.`
      );
    }
  }

  // 4. Clearance Level Check
  if (policy.minClearanceLevel !== undefined) {
    if (context.clearanceLevel < policy.minClearanceLevel) {
      isDenied = true;
      reasons.push(
        `Required clearance level >= ${policy.minClearanceLevel}. User clearance level is ${context.clearanceLevel}.`
      );
    }
  }

  // 5. Subscription Tier Check
  if (policy.requiredSubscription && policy.requiredSubscription.length > 0) {
    if (!policy.requiredSubscription.includes(context.subscriptionTier)) {
      isDenied = true;
      reasons.push(
        `Required subscription: [${policy.requiredSubscription.join(', ')}]. User has '${context.subscriptionTier}'.`
      );
    }
  }

  // 6. Conditional Custom Rules Check
  if (policy.conditionalRule) {
    const { field, operator, value } = policy.conditionalRule;
    const userValue = context[field];
    let conditionMet = false;

    switch (operator) {
      case 'equals':
        conditionMet = userValue === value;
        break;
      case 'notEquals':
        conditionMet = userValue !== value;
        break;
      case 'contains':
        if (Array.isArray(userValue)) {
          conditionMet = userValue.includes(value);
        } else if (typeof userValue === 'string') {
          conditionMet = userValue.toLowerCase().includes(String(value).toLowerCase());
        }
        break;
      case 'greaterThan':
        conditionMet = Number(userValue) > Number(value);
        break;
      case 'lessThan':
        conditionMet = Number(userValue) < Number(value);
        break;
    }

    if (!conditionMet) {
      isDenied = true;
      reasons.push(
        `Rule failed: User field '${String(field)}' (${userValue}) must satisfy ${operator} '${value}'.`
      );
    }
  }

  if (isDenied) {
    const actionVal = policy.actionIfDenied || 'hide';
    let resultStatus: 'hidden' | 'disabled' | 'masked' = 'hidden';
    if (actionVal === 'disable') {
      resultStatus = 'disabled';
    } else if (actionVal === 'mask') {
      resultStatus = 'masked';
    }

    reasons.unshift(`Access DENIED. Triggered policy action: '${actionVal}'.`);
    return {
      result: resultStatus,
      reasons,
    };
  }

  return {
    result: 'visible',
    reasons: ['Access GRANTED. User satisfies all policy requirements.'],
  };
}
