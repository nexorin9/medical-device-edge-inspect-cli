import chalk from 'chalk';
import { DeviceWithStatus, InspectionStatus, Statistics } from '../types/device.js';
import { STATUS_LABELS } from '../config/constants.js';
import { formatDate } from '../utils/dateUtils.js';

/**
 * 打印状态徽章
 */
export function printStatusBadge(status: InspectionStatus): string {
  const labels = STATUS_LABELS;
  switch (status) {
    case InspectionStatus.OK:
      return chalk.green(`[${labels.OK}]`);
    case InspectionStatus.DUE_SOON:
      return chalk.yellow(`[${labels.DUE_SOON}]`);
    case InspectionStatus.OVERDUE:
      return chalk.red(`[${labels.OVERDUE}]`);
    case InspectionStatus.NOT_INSPECTED:
      return chalk.gray(`[${labels.NOT_INSPECTED}]`);
  }
}

/**
 * 打印分隔符
 */
export function printDivider(): void {
  console.log(chalk.gray('─'.repeat(80)));
}

/**
 * 打印设备列表
 */
export function printDeviceList(devices: DeviceWithStatus[], compact: boolean = false): void {
  if (devices.length === 0) {
    console.log(chalk.gray('没有设备记录'));
    return;
  }

  if (compact) {
    // 紧凑模式：单行一条设备
    console.log(chalk.gray('ID            名称                    型号        科室      状态     距下次检定'));
    console.log(chalk.gray('─'.repeat(80)));
    for (const device of devices) {
      const statusBadge = printStatusBadge(device.computedStatus);
      const daysText = device.daysUntilDue >= 0
        ? `${device.daysUntilDue}天`
        : `超期${Math.abs(device.daysUntilDue)}天`;
      console.log(
        `${device.id.padEnd(12)} ${device.name.substring(0, 20).padEnd(20)} ${device.model.substring(0, 10).padEnd(10)} ${device.department.substring(0, 8).padEnd(8)} ${statusBadge} ${daysText}`
      );
    }
  } else {
    // 详细模式
    printDivider();
    console.log(chalk.bold('设备列表'));
    printDivider();
    for (const device of devices) {
      const statusBadge = printStatusBadge(device.computedStatus);
      const daysText = device.daysUntilDue >= 0
        ? `${device.daysUntilDue}天`
        : `超期${Math.abs(device.daysUntilDue)}天`;

      console.log(`${statusBadge} ${chalk.white(device.name)}`);
      console.log(`  型号: ${device.model} | 厂商: ${device.manufacturer}`);
      console.log(`  科室: ${device.department} | ID: ${device.id}`);
      if (device.computedStatus === InspectionStatus.NOT_INSPECTED) {
        console.log(chalk.gray('  检定: 从未检定'));
      } else {
        console.log(`  上次检定: ${device.lastInspectionDate} | 周期: ${device.inspectionIntervalDays}天`);
        console.log(`  下次检定: ${device.nextInspectionDate} | 距下次: ${daysText}`);
      }
      printDivider();
    }
  }
}

/**
 * 打印设备详情
 */
export function printDeviceDetail(device: DeviceWithStatus): void {
  const statusBadge = printStatusBadge(device.computedStatus);
  const daysText = device.daysUntilDue >= 0
    ? `${device.daysUntilDue}天`
    : `超期${Math.abs(device.daysUntilDue)}天`;

  printDivider();
  console.log(chalk.bold(`${device.name} (${device.id})`));
  printDivider();
  console.log(`${statusBadge} ${chalk.white(STATUS_LABELS[device.computedStatus])}`);
  console.log(chalk.gray('─'.repeat(40)));
  console.log(`型号: ${device.model}`);
  console.log(`厂商: ${device.manufacturer}`);
  console.log(`科室: ${device.department}`);
  console.log(chalk.gray('─'.repeat(40)));

  if (device.computedStatus === InspectionStatus.NOT_INSPECTED) {
    console.log(chalk.yellow('⚠️ 该设备从未进行过检定'));
  } else {
    console.log(`上次检定日期: ${device.lastInspectionDate}`);
    console.log(`检定周期: ${device.inspectionIntervalDays}天`);
    console.log(`下次检定日期: ${device.nextInspectionDate}`);
    console.log(chalk.gray('─'.repeat(40)));
    if (device.computedStatus === InspectionStatus.OVERDUE) {
      console.log(chalk.red(`❌ 已超期 ${device.overdueDays} 天，必须立即安排检定`));
    } else if (device.computedStatus === InspectionStatus.DUE_SOON) {
      console.log(chalk.yellow(`⚠️ 距下次检定还有 ${daysText}，请尽快安排`));
    } else {
      console.log(chalk.green(`✅ 距下次检定还有 ${daysText}`));
    }
  }
  printDivider();
}

/**
 * 打印统计信息
 */
export function printStatistics(stats: Statistics): void {
  printDivider();
  console.log(chalk.bold('设备检定统计'));
  printDivider();

  const percentage = (value: number, total: number) => {
    if (total === 0) return '0%';
    return ((value / total) * 100).toFixed(1) + '%';
  };

  console.log(`总计设备: ${chalk.white(stats.total.toString())}`);
  console.log(chalk.gray('─'.repeat(40)));

  console.log(`${chalk.green('✓ 合格')}：${stats.ok} (${percentage(stats.ok, stats.total)})`);
  console.log(`${chalk.yellow('⚠ 即将到期')}：${stats.dueSoon} (${percentage(stats.dueSoon, stats.total)})`);
  console.log(`${chalk.red('✗ 已超期')}：${stats.overdue} (${percentage(stats.overdue, stats.total)})`);
  console.log(`${chalk.gray('○ 未检定')}：${stats.notInspected} (${percentage(stats.notInspected, stats.total)})`);

  printDivider();

  // 预警提示
  if (stats.overdue > 0) {
    console.log(chalk.red(`⚠️ 警告：${stats.overdue} 台设备已超期，请立即处理！`));
  }
  if (stats.dueSoon > 0) {
    console.log(chalk.yellow(`⚠️ 提醒：${stats.dueSoon} 台设备即将到期，请尽快安排检定`));
  }
}