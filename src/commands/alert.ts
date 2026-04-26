import { Command } from 'commander';
import { loadDevicesFromCSV } from '../data/deviceRepository.js';
import { computeDeviceStatus } from '../engine/inspectionEngine.js';
import { sortByPriority } from '../engine/sortEngine.js';
import { printDeviceList } from '../output/consoleOutput.js';
import { getCurrentDate } from '../utils/dateUtils.js';
import { InspectionStatus } from '../types/device.js';

export function createAlertCommand(): Command {
  const command = new Command('alert');

  command
    .description('显示需要处理的设备（超期+即将到期）')
    .option('--file <path>', '指定设备数据文件')
    .option('--days <number>', '显示N天内到期的设备', '30')
    .option('--no-overdue', '排除超期设备')
    .action(async (options) => {
      const filePath = options.file || './data/devices.csv';
      const currentDate = getCurrentDate();
      const daysThreshold = parseInt(options.days) || 30;

      try {
        const devices = await loadDevicesFromCSV(filePath);
        let devicesWithStatus = devices.map(d => computeDeviceStatus(d, currentDate));

        // 筛选：超期 或 即将到期
        devicesWithStatus = devicesWithStatus.filter(d => {
          if (options.overdue === false) {
            // --no-overdue: 只显示即将到期
            return d.computedStatus === InspectionStatus.DUE_SOON && d.daysUntilDue <= daysThreshold;
          }
          return d.computedStatus === InspectionStatus.OVERDUE ||
                 (d.computedStatus === InspectionStatus.DUE_SOON && d.daysUntilDue <= daysThreshold);
        });

        // 排序
        devicesWithStatus = sortByPriority(devicesWithStatus);

        console.log(`\n找到 ${devicesWithStatus.length} 台设备需要处理：\n`);
        printDeviceList(devicesWithStatus, true);
      } catch (error: any) {
        console.error(`❌ 错误: ${error.message}`);
        process.exit(1);
      }
    });

  return command;
}