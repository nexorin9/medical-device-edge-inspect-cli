import { Command } from 'commander';
import { writeFileSync } from 'fs';
import { loadDevicesFromCSV } from '../data/deviceRepository.js';
import { computeDeviceStatus } from '../engine/inspectionEngine.js';
import { getStatistics, sortByPriority } from '../engine/sortEngine.js';
import { generateDashboardHTML } from '../output/htmlDashboard.js';
import { getCurrentDate } from '../utils/dateUtils.js';

export function createDashboardCommand(): Command {
  const command = new Command('dashboard');

  command
    .description('生成HTML监控面板')
    .option('--file <path>', '指定设备数据文件')
    .option('--output <path>', '输出HTML文件', './dashboard.html')
    .option('--port <number>', 'HTTP服务端口', '8080')
    .option('--no-open', '不自动打开浏览器')
    .action(async (options) => {
      const filePath = options.file || './data/devices.csv';
      const outputPath = options.output || './dashboard.html';
      const port = parseInt(options.port) || 8080;
      const currentDate = getCurrentDate();

      try {
        const devices = await loadDevicesFromCSV(filePath);
        const devicesWithStatus = devices.map(d => computeDeviceStatus(d, currentDate));
        const sortedDevices = sortByPriority(devicesWithStatus);
        const stats = getStatistics(devicesWithStatus);

        const html = generateDashboardHTML(sortedDevices, stats, '医疗设备检定监控台');
        writeFileSync(outputPath, html, 'utf-8');

        console.log(`✅ Dashboard 已生成: ${outputPath}`);
        console.log(`   共 ${devices.length} 台设备`);
        console.log(`   合格: ${stats.ok} | 即将到期: ${stats.dueSoon} | 已超期: ${stats.overdue} | 未检定: ${stats.notInspected}`);

        if (!options.open) {
          console.log(`\n💡 使用 --open 参数自动打开浏览器，或手动打开: file://${process.cwd()}/${outputPath}`);
        }
      } catch (error: any) {
        console.error(`❌ 错误: ${error.message}`);
        process.exit(1);
      }
    });

  return command;
}