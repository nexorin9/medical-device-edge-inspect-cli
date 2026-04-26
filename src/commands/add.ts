import { Command } from 'commander';
import { addDevice } from '../data/deviceRepository.js';
import { Device } from '../types/device.js';
import { calculateNextInspectionDate } from '../engine/inspectionEngine.js';

export function createAddCommand(): Command {
  const command = new Command('add');

  command
    .description('添加新设备')
    .requiredOption('--name <name>', '设备名称')
    .requiredOption('--model <model>', '设备型号')
    .option('--manufacturer <mfg>', '厂商')
    .option('--interval <days>', '检定周期（天）', '365')
    .option('--department <dept>', '科室')
    .option('--file <path>', '指定设备数据文件')
    .option('--last-date <date>', '上次检定日期 (YYYY-MM-DD)')
    .action(async (options) => {
      const filePath = options.file || './data/devices.csv';
      const intervalDays = parseInt(options.interval) || 365;

      // 生成设备ID
      const deviceId = 'DEV' + Date.now().toString().slice(-6);

      // 计算下次检定日期
      let nextInspectionDate = '';
      if (options.lastDate) {
        const lastDate = new Date(options.lastDate);
        const nextDate = calculateNextInspectionDate(lastDate, intervalDays);
        nextInspectionDate = nextDate.toISOString().split('T')[0];
      }

      const device: Device = {
        id: deviceId,
        name: options.name,
        model: options.model,
        manufacturer: options.manufacturer || '',
        lastInspectionDate: options.lastDate || '',
        inspectionIntervalDays: intervalDays,
        nextInspectionDate: nextInspectionDate,
        department: options.department || ''
      };

      try {
        await addDevice(device, filePath);
        console.log(`✅ 设备已添加: ${deviceId}`);
        console.log(`   名称: ${device.name}`);
        console.log(`   型号: ${device.model}`);
        if (nextInspectionDate) {
          console.log(`   下次检定: ${nextInspectionDate}`);
        }
      } catch (error: any) {
        console.error(`❌ 错误: ${error.message}`);
        process.exit(1);
      }
    });

  return command;
}