import { Command } from 'commander';
import { writeFileSync } from 'fs';
import { loadDevicesFromCSV } from '../data/deviceRepository.js';
import { computeDeviceStatus } from '../engine/inspectionEngine.js';
import { getCurrentDate } from '../utils/dateUtils.js';
import { InspectionStatus } from '../types/device.js';

/**
 * 简单的CSV行序列化（处理引号和逗号）
 */
function serializeCSVRow(fields: (string | number)[]): string {
  return fields.map(field => {
    const str = String(field);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }).join(',');
}

export function createExportCommand(): Command {
  const command = new Command('export');

  command
    .description('导出设备状态报告为CSV')
    .option('--file <path>', '指定设备数据文件')
    .option('--output <path>', '输出CSV文件', './inspection-report.csv')
    .option('--status <status>', '按状态筛选 (ok, due-soon, overdue, not-inspected)')
    .action(async (options) => {
      const filePath = options.file || './data/devices.csv';
      const outputPath = options.output || './inspection-report.csv';
      const currentDate = getCurrentDate();

      try {
        const devices = await loadDevicesFromCSV(filePath);
        let devicesWithStatus = devices.map(d => computeDeviceStatus(d, currentDate));

        // 按状态筛选
        if (options.status) {
          const statusMap: Record<string, InspectionStatus> = {
            'ok': InspectionStatus.OK,
            'due-soon': InspectionStatus.DUE_SOON,
            'overdue': InspectionStatus.OVERDUE,
            'not-inspected': InspectionStatus.NOT_INSPECTED
          };
          const targetStatus = statusMap[options.status];
          if (targetStatus) {
            devicesWithStatus = devicesWithStatus.filter(d => d.computedStatus === targetStatus);
          }
        }

        // 构建CSV数据
        const header = ['设备ID', '名称', '型号', '厂商', '科室', '上次检定日期', '检定周期(天)', '下次检定日期', '当前状态', '距下次检定天数', '已超期天数'];
        const lines = [header.join(',')];
        for (const d of devicesWithStatus) {
          const row = [
            d.id, d.name, d.model, d.manufacturer, d.department,
            d.lastInspectionDate, d.inspectionIntervalDays, d.nextInspectionDate,
            d.computedStatus, d.daysUntilDue, d.overdueDays
          ];
          lines.push(serializeCSVRow(row));
        }

        const csvContent = lines.join('\n') + '\n';
        writeFileSync(outputPath, csvContent, 'utf-8');

        console.log(`✅ 报告已导出: ${outputPath}`);
        console.log(`   共 ${devicesWithStatus.length} 条记录`);
      } catch (error: any) {
        console.error(`❌ 错误: ${error.message}`);
        process.exit(1);
      }
    });

  return command;
}