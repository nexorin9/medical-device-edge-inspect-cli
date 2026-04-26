import { Device, DeviceWithStatus, InspectionStatus } from '../types/device.js';

/**
 * 超期阈值（天）：超期30天以内仍可使用
 */
export const OVERDUE_THRESHOLD_DAYS = 30;

/**
 * 即将到期阈值（天）：30天内到期提醒
 */
export const DUE_SOON_THRESHOLD_DAYS = 30;

/**
 * 计算下次检定日期
 */
export function calculateNextInspectionDate(lastDate: Date, intervalDays: number): Date {
  const next = new Date(lastDate);
  next.setDate(next.getDate() + intervalDays);
  return next;
}

/**
 * 计算距下次检定天数
 */
export function computeDaysUntilDue(nextDate: Date, currentDate: Date): number {
  const diff = nextDate.getTime() - currentDate.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/**
 * 判断设备检定状态
 */
export function getInspectionStatus(device: Device, currentDate: Date): InspectionStatus {
  // 未检定
  if (!device.lastInspectionDate || device.inspectionIntervalDays === 0) {
    return InspectionStatus.NOT_INSPECTED;
  }

  const nextDate = new Date(device.nextInspectionDate);
  const daysUntil = computeDaysUntilDue(nextDate, currentDate);

  if (daysUntil < 0) {
    return InspectionStatus.OVERDUE;
  } else if (daysUntil <= DUE_SOON_THRESHOLD_DAYS) {
    return InspectionStatus.DUE_SOON;
  }
  return InspectionStatus.OK;
}

/**
 * 计算设备完整状态
 */
export function computeDeviceStatus(device: Device, currentDate: Date): DeviceWithStatus {
  const status = getInspectionStatus(device, currentDate);
  const nextDate = new Date(device.nextInspectionDate);
  const daysUntilDue = computeDaysUntilDue(nextDate, currentDate);

  return {
    ...device,
    computedStatus: status,
    daysUntilDue: daysUntilDue,
    overdueDays: daysUntilDue < 0 ? Math.abs(daysUntilDue) : 0
  };
}