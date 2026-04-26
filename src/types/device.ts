/**
 * 设备检定状态枚举
 */
export enum InspectionStatus {
  OK = 'OK',                    // 合格，距下次检定还有30天以上
  DUE_SOON = 'DUE_SOON',       // 30天内即将到期
  OVERDUE = 'OVERDUE',         // 已超期
  NOT_INSPECTED = 'NOT_INSPECTED'  // 从未检定
}

/**
 * 设备基础数据接口
 */
export interface Device {
  id: string;
  name: string;
  model: string;
  manufacturer: string;
  lastInspectionDate: string;   // ISO日期格式 YYYY-MM-DD
  inspectionIntervalDays: number;
  nextInspectionDate: string;   // ISO日期格式 YYYY-MM-DD
  department: string;
}

/**
 * 带计算状态的设备数据
 */
export interface DeviceWithStatus extends Device {
  computedStatus: InspectionStatus;
  daysUntilDue: number;         // 距下次检定天数，负数表示已超期
  overdueDays: number;          // 已超期天数，0表示未超期
}

/**
 * 设备统计数据
 */
export interface Statistics {
  total: number;
  ok: number;
  dueSoon: number;
  overdue: number;
  notInspected: number;
}