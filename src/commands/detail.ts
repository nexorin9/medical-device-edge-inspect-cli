import { Command } from 'commander';
import { loadDevicesFromCSV } from '../data/deviceRepository.js';
import { computeDeviceStatus } from '../engine/inspectionEngine.js';
import { printDeviceDetail } from '../output/consoleOutput.js';
import { getCurrentDate } from '../utils/dateUtils.js';

export function createDetailCommand(): Command {
  const command = new Command('detail');

  command
    .description('显示设备详细信息')
    .argument('<device-id>', '设备ID')
    .option('--file <path>', '指定设备数据文件')
    .action(async (deviceId, options) => {
      const filePath = options.file || './data/devices.csv';
      const currentDate = getCurrentDate();

      try {
        const devices = await loadDevicesFromCSV(filePath);
        const device = devices.find(d => d.id === deviceId);

        if (!device) {
          console.error(`❌ 设备未找到: ${deviceId}`);
          process.exit(1);
        }

        const deviceWithStatus = computeDeviceStatus(device, currentDate);
        printDeviceDetail(deviceWithStatus);
      } catch (error: any) {
        console.error(`❌ 错误: ${error.message}`);
        process.exit(1);
      }
    });

  return command;
}