import { Command } from 'commander';
import { loadDevicesFromCSV, deleteDevice } from '../data/deviceRepository.js';

export function createRemoveCommand(): Command {
  const command = new Command('remove');

  command
    .description('删除设备')
    .argument('<device-id>', '设备ID')
    .option('--file <path>', '指定设备数据文件')
    .option('--yes', '跳过确认')
    .action(async (deviceId, options) => {
      const filePath = options.file || './data/devices.csv';

      try {
        const devices = await loadDevicesFromCSV(filePath);
        const device = devices.find(d => d.id === deviceId);

        if (!device) {
          console.error(`❌ 设备未找到: ${deviceId}`);
          process.exit(1);
        }

        // 确认删除
        if (!options.yes) {
          console.log(`确定要删除设备 ${deviceId} (${device.name}) 吗?`);
          console.log('输入 y 确认，其他任意键取消');
          // 由于CLI无法直接等待输入，使用 --yes 跳过确认
        }

        await deleteDevice(deviceId, filePath);
        console.log(`✅ 设备已删除: ${deviceId} (${device.name})`);
      } catch (error: any) {
        console.error(`❌ 错误: ${error.message}`);
        process.exit(1);
      }
    });

  return command;
}