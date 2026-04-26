import { DeviceWithStatus, InspectionStatus, Statistics } from '../types/device.js';

/**
 * 按状态分组
 */
export function groupByStatus(devices: DeviceWithStatus[]): Map<InspectionStatus, DeviceWithStatus[]> {
  const groups = new Map<InspectionStatus, DeviceWithStatus[]>();

  for (const status of Object.values(InspectionStatus)) {
    groups.set(status, []);
  }

  for (const device of devices) {
    const list = groups.get(device.computedStatus) || [];
    list.push(device);
    groups.set(device.computedStatus, list);
  }

  return groups;
}

/**
 * 按科室分组
 */
export function groupByDepartment(devices: DeviceWithStatus[]): Map<string, DeviceWithStatus[]> {
  const groups = new Map<string, DeviceWithStatus[]>();

  for (const device of devices) {
    const dept = device.department || '未知科室';
    const list = groups.get(dept) || [];
    list.push(device);
    groups.set(dept, list);
  }

  return groups;
}

/**
 * 按优先级排序（OVERDUE优先，其次DUE_SOON）
 */
export function sortByPriority(devices: DeviceWithStatus[]): DeviceWithStatus[] {
  const statusPriority: Record<InspectionStatus, number> = {
    [InspectionStatus.OVERDUE]: 1,
    [InspectionStatus.DUE_SOON]: 2,
    [InspectionStatus.NOT_INSPECTED]: 3,
    [InspectionStatus.OK]: 4
  };

  return [...devices].sort((a, b) => {
    const priorityDiff = statusPriority[a.computedStatus] - statusPriority[b.computedStatus];
    if (priorityDiff !== 0) return priorityDiff;
    return a.daysUntilDue - b.daysUntilDue;
  });
}

/**
 * 获取统计信息
 */
export function getStatistics(devices: DeviceWithStatus[]): Statistics {
  const stats: Statistics = {
    total: devices.length,
    ok: 0,
    dueSoon: 0,
    overdue: 0,
    notInspected: 0
  };

  for (const device of devices) {
    switch (device.computedStatus) {
      case InspectionStatus.OK:
        stats.ok++;
        break;
      case InspectionStatus.DUE_SOON:
        stats.dueSoon++;
        break;
      case InspectionStatus.OVERDUE:
        stats.overdue++;
        break;
      case InspectionStatus.NOT_INSPECTED:
        stats.notInspected++;
        break;
    }
  }

  return stats;
}