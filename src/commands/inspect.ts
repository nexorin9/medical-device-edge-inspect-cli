import { Command } from 'commander';
import { loadDevicesFromCSV, updateDevice } from '../data/deviceRepository.js';
import { calculateNextInspectionDate } from '../engine/inspectionEngine.js';
import { getCurrentDate } from '../utils/dateUtils.js';

export function createInspectCommand(): Command {
  const command = new Command('inspect');

  command
    .description('记录设备检定信息')
    .argument('<device-id>', '设备ID')
    .option('--file <path>', '指定设备数据文件')
    .option('--date <date>', '检定日期 (YYYY-MM-DD)', (() => {
      const now = getCurrentDate();
      return now.toISOString().split('T')[0];
    })())
    .action(async (deviceId, options) => {
      const filePath = options.file || './data/devices.csv';

      try {
        const devices = await loadDevicesFromCSV(filePath);
        const device = devices.find(d => d.id === deviceId);

        if (!device) {
          console.error(`❌ 设备未找到: ${deviceId}`);
          process.exit(1);
        }

        // 计算新的下次检定日期
        const lastDate = new Date(options.date);
        const intervalDays = device.inspectionIntervalDays || 365;
        const nextInspectionDate = calculateNextInspectionDate(lastDate, intervalDays);

        // 更新设备
        await updateDevice(deviceId, {
          lastInspectionDate: options.date,
          nextInspectionDate: nextInspectionDate.toISOString().split('T')[0]
        }, filePath);

        console.log(`✅ 检定记录已更新: ${deviceId}`);
        console.log(`   设备名称: ${device.name}`);
        console.log(`   检定日期: ${options.date}`);
        console.log(`   下次检定: ${nextInspectionDate.toISOString().split('T')[0]}`);
        console.log(`   检定周期: ${intervalDays}天`);
      } catch (error: any) {
        console.error(`❌ 错误: ${error.message}`);
        process.exit(1);
      }
    });

  return command;
}