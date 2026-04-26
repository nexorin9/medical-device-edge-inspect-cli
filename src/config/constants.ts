/**
 * 超期阈值（天）
 */
export const OVERDUE_THRESHOLD_DAYS = 30;

/**
 * 即将到期阈值（天）
 */
export const DUE_SOON_THRESHOLD_DAYS = 30;

/**
 * 默认CSV路径
 */
export const DEFAULT_CSV_PATH = './data/devices.csv';

/**
 * 默认HTML输出路径
 */
export const DEFAULT_HTML_OUTPUT = './dashboard.html';

/**
 * 状态颜色配置
 */
export const COLORS = {
  OK: '#22c55e',           // 绿色
  DUE_SOON: '#eab308',     // 黄色
  OVERDUE: '#ef4444',      // 红色
  NOT_INSPECTED: '#6b7280'  // 灰色
} as const;

/**
 * 状态标签配置
 */
export const STATUS_LABELS = {
  OK: '合格',
  DUE_SOON: '即将到期',
  OVERDUE: '已超期',
  NOT_INSPECTED: '未检定'
} as const;

/**
 * 配置对象
 */
export const config = {
  OVERDUE_THRESHOLD_DAYS,
  DUE_SOON_THRESHOLD_DAYS,
  DEFAULT_CSV_PATH,
  DEFAULT_HTML_OUTPUT,
  COLORS,
  STATUS_LABELS
};

export default config;