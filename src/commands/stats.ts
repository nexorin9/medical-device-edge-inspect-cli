import { Command } from 'commander';
import { loadDevicesFromCSV } from '../data/deviceRepository.js';
import { computeDeviceStatus } from '../engine/inspectionEngine.js';
import { getStatistics } from '../engine/sortEngine.js';
import { printStatistics } from '../output/consoleOutput.js';
import { getCurrentDate } from '../utils/dateUtils.js';

export function createStatsCommand(): Command {
  const command = new Command('stats');

  command
    .description('显示设备状态统计')
    .option('--file <path>', '指定设备数据文件')
    .option('--department <dept>', '按科室筛选')
    .action(async (options) => {
      const filePath = options.file || './data/devices.csv';
      const currentDate = getCurrentDate();

      try {
        const devices = await loadDevicesFromCSV(filePath);
        let devicesWithStatus = devices.map(d => computeDeviceStatus(d, currentDate));

        // 按科室筛选
        if (options.department) {
          devicesWithStatus = devicesWithStatus.filter(d =>
            d.department.toLowerCase().includes(options.department.toLowerCase())
          );
        }

        const stats = getStatistics(devicesWithStatus);
        printStatistics(stats);
      } catch (error: any) {
        console.error(`❌ 错误: ${error.message}`);
        process.exit(1);
      }
    });

  return command;
}