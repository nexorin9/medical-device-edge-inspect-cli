import { Command } from 'commander';
import { loadDevicesFromCSV } from '../data/deviceRepository.js';
import { computeDeviceStatus } from '../engine/inspectionEngine.js';
import { sortByPriority } from '../engine/sortEngine.js';
import { printDeviceList } from '../output/consoleOutput.js';
import { getCurrentDate } from '../utils/dateUtils.js';
import { InspectionStatus } from '../types/device.js';

export function createListCommand(): Command {
  const command = new Command('list');

  command
    .description('显示设备列表')
    .option('--file <path>', '指定设备数据文件')
    .option('--status <status>', '按状态筛选 (ok, due-soon, overdue, not-inspected)')
    .option('--department <dept>', '按科室筛选')
    .option('--compact', '紧凑输出模式')
    .option('--sort <sort>', '排序方式 (priority, name, department, next-date)')
    .action(async (options) => {
      const filePath = options.file || './data/devices.csv';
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

        // 按科室筛选
        if (options.department) {
          devicesWithStatus = devicesWithStatus.filter(d =>
            d.department.toLowerCase().includes(options.department.toLowerCase())
          );
        }

        // 排序
        if (options.sort === 'priority' || !options.sort) {
          devicesWithStatus = sortByPriority(devicesWithStatus);
        } else if (options.sort === 'name') {
          devicesWithStatus.sort((a, b) => a.name.localeCompare(b.name));
        } else if (options.sort === 'department') {
          devicesWithStatus.sort((a, b) => a.department.localeCompare(b.department));
        } else if (options.sort === 'next-date') {
          devicesWithStatus.sort((a, b) =>
            new Date(a.nextInspectionDate).getTime() - new Date(b.nextInspectionDate).getTime()
          );
        }

        printDeviceList(devicesWithStatus, options.compact || false);
      } catch (error: any) {
        console.error(`❌ 错误: ${error.message}`);
        process.exit(1);
      }
    });

  return command;
}