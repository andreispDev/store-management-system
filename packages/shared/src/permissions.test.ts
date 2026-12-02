import { describe, expect, it } from 'vitest';

import { canUseAdminWeb, hasPermission, type StaffAccess, type StaffRole } from './permissions';

const B01 = 'branch-b01';
const B02 = 'branch-b02';

/** Builds a person's access with the given roles. */
function accessWith(roles: [branchId: string, role: StaffRole][], isOwner = false): StaffAccess {
  return {
    staffId: 'staff-1',
    fullName: 'Test Person',
    email: 'test@example.test',
    isOwner,
    roles: roles.map(([branchId, role]) => ({
      branchId,
      branchCode: branchId.toUpperCase(),
      branchName: `Branch ${branchId}`,
      role,
    })),
  };
}

describe('hasPermission', () => {
  it('denies everything when there is no access', () => {
    expect(hasPermission(null, 'dashboard.view')).toBe(false);
  });

  it('allows the Owner everything, everywhere', () => {
    const owner = accessWith([], true);
    expect(hasPermission(owner, 'settings.manage')).toBe(true);
    expect(hasPermission(owner, 'staff.manage', B02)).toBe(true);
  });

  it('keeps business settings and branches for the Owner only', () => {
    const manager = accessWith([[B01, 'manager']]);
    expect(hasPermission(manager, 'settings.manage')).toBe(false);
    expect(hasPermission(manager, 'branches.manage')).toBe(false);
  });

  it('allows a manager to manage staff in their own branch only', () => {
    const manager = accessWith([[B01, 'manager']]);
    expect(hasPermission(manager, 'staff.manage')).toBe(true);
    expect(hasPermission(manager, 'staff.manage', B01)).toBe(true);
    expect(hasPermission(manager, 'staff.manage', B02)).toBe(false);
  });

  it('allows inventory clerks stock work but not staff, sales or full reports', () => {
    const clerk = accessWith([
      [B01, 'inventory_clerk'],
      [B02, 'inventory_clerk'],
    ]);
    expect(hasPermission(clerk, 'inventory.manage', B02)).toBe(true);
    expect(hasPermission(clerk, 'stockReports.view')).toBe(true);
    expect(hasPermission(clerk, 'staff.manage')).toBe(false);
    expect(hasPermission(clerk, 'sales.view')).toBe(false);
    expect(hasPermission(clerk, 'reports.view')).toBe(false);
  });

  it('gives cashiers no Admin Web permissions', () => {
    const cashier = accessWith([[B01, 'cashier']]);
    expect(hasPermission(cashier, 'dashboard.view')).toBe(false);
  });

  it('combines roles across branches', () => {
    const mixed = accessWith([
      [B01, 'cashier'],
      [B02, 'manager'],
    ]);
    expect(hasPermission(mixed, 'audit.view')).toBe(true);
    expect(hasPermission(mixed, 'audit.view', B01)).toBe(false);
  });
});

describe('canUseAdminWeb', () => {
  it('lets the Owner, managers and clerks in', () => {
    expect(canUseAdminWeb(accessWith([], true))).toBe(true);
    expect(canUseAdminWeb(accessWith([[B01, 'manager']]))).toBe(true);
    expect(canUseAdminWeb(accessWith([[B01, 'inventory_clerk']]))).toBe(true);
  });

  it('keeps out people with no access, no roles, or only cashier roles', () => {
    expect(canUseAdminWeb(null)).toBe(false);
    expect(canUseAdminWeb(accessWith([]))).toBe(false);
    expect(canUseAdminWeb(accessWith([[B01, 'cashier']]))).toBe(false);
  });
});
