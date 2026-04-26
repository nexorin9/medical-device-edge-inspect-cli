/**
 * 模拟数据生成工具
 *
 * 使用方法:
 * npx ts-node scripts/generateMockData.ts --count 50 --output data/devices.csv
 */

import { writeFileSync } from 'fs';

interface MockDevice {
  id: string;
  name: string;
  model: string;
  manufacturer: string;
  lastInspectionDate: string;
  inspectionIntervalDays: number;
  nextInspectionDate: string;
  department: string;
}

// 设备类型列表
const deviceTypes = [
  { name: '心电监护仪', models: ['ECG-9000', 'ECG-7500', 'ECG-5500'], manufacturer: '迈瑞医疗' },
  { name: '输液泵', models: ['INFUSION-3000', 'INFUSION-2000', 'INFUSION-1000'], manufacturer: '飞利浦医疗' },
  { name: '血糖仪', models: ['GLUCO-500', 'GLUCO-300', 'GLUCO-100'], manufacturer: '强生医疗' },
  { name: '血压计', models: ['BPM-2000', 'BPM-1500', 'BPM-1000'], manufacturer: '欧姆龙' },
  { name: '呼吸机', models: ['VENT-5500', 'VENT-3500', 'VENT-2000'], manufacturer: '德尔格' },
  { name: '麻醉机', models: ['ANEST-8000', 'ANEST-6000', 'ANEST-4000'], manufacturer: 'GE医疗' },
  { name: '除颤仪', models: ['DEFIB-3000', 'DEFIB-2000', 'DEFIB-1000'], manufacturer: '卓尔' },
  { name: '床旁监护仪', models: ['PM-9000', 'PM-7000', 'PM-5000'], manufacturer: '迈瑞医疗' },
  { name: '超声诊断仪', models: ['US-DIAGNOSTIC', 'US-PORTABLE', 'US-CARDIAC'], manufacturer: '飞利浦' },
  { name: 'X光机', models: ['XRAY-3000', 'XRAY-2000', 'XRAY-MOBILE'], manufacturer: '西门子' },
  { name: '生化分析仪', models: ['BIO-9000', 'BIO-6000', 'BIO-4000'], manufacturer: '罗氏诊断' },
  { name: '血球计数仪', models: ['HEMATO-5000', 'HEMATO-3000', 'HEMATO-2000'], manufacturer: '希森美康' }
];

// 科室列表
const departments = ['急诊科', '内科', '外科', 'ICU', '手术室', '放射科', '超声科', '检验科', '心内科', '呼吸科', '儿科', '妇产科'];

// 简单的CSV序列化
function serializeCSVRow(fields: (string | number)[]): string {
  return fields.map(field => {
    const str = String(field);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }).join(',');
}

// 生成随机日期
function randomDate(start: Date, end: Date): Date {
  return new Date(start.getTime() + Math.random() * (end.getTime() - start.getTime()));
}

// 生成模拟数据
function generateMockDevices(count: number): MockDevice[] {
  const devices: MockDevice[] = [];
  const now = new Date();

  for (let i = 0; i < count; i++) {
    const deviceType = deviceTypes[Math.floor(Math.random() * deviceTypes.length)];
    const model = deviceType.models[Math.floor(Math.random() * deviceType.models.length)];
    const manufacturer = deviceType.manufacturer;
    const department = departments[Math.floor(Math.random() * departments.length)];

    // 随机分配状态 (70% OK, 15% DUE_SOON, 10% OVERDUE, 5% NOT_INSPECTED)
    const rand = Math.random();
    let lastInspectionDate: string;
    let nextInspectionDate: string;
    const inspectionIntervalDays = 365;

    if (rand < 0.05) {
      // 5% NOT_INSPECTED
      lastInspectionDate = '';
      nextInspectionDate = '';
    } else if (rand < 0.15) {
      // 10% OVERDUE
      const pastDate = randomDate(new Date(now.getTime() - 400 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 31 * 24 * 60 * 60 * 1000));
      lastInspectionDate = pastDate.toISOString().split('T')[0];
      const next = new Date(pastDate.getTime() + inspectionIntervalDays * 24 * 60 * 60 * 1000);
      nextInspectionDate = next.toISOString().split('T')[0];
    } else if (rand < 0.30) {
      // 15% DUE_SOON
      const pastDate = randomDate(new Date(now.getTime() - 400 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 31 * 24 * 60 * 60 * 1000));
      lastInspectionDate = pastDate.toISOString().split('T')[0];
      const next = new Date(pastDate.getTime() + inspectionIntervalDays * 24 * 60 * 60 * 1000);
      nextInspectionDate = next.toISOString().split('T')[0];
    } else {
      // 70% OK
      const pastDate = randomDate(new Date(now.getTime() - 300 * 24 * 60 * 60 * 1000), new Date(now.getTime() - 31 * 24 * 60 * 60 * 1000));
      lastInspectionDate = pastDate.toISOString().split('T')[0];
      const next = new Date(pastDate.getTime() + inspectionIntervalDays * 24 * 60 * 60 * 1000);
      nextInspectionDate = next.toISOString().split('T')[0];
    }

    const id = 'DEV' + String(i + 1).padStart(3, '0');

    devices.push({
      id,
      name: deviceType.name,
      model,
      manufacturer,
      lastInspectionDate,
      inspectionIntervalDays,
      nextInspectionDate,
      department
    });
  }

  return devices;
}

// 解析命令行参数
function parseArgs(): { count: number; output: string } {
  const args = process.argv.slice(2);
  let count = 50;
  let output = './data/devices.csv';

  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--count' && i + 1 < args.length) {
      count = parseInt(args[i + 1]);
      i++;
    } else if (args[i] === '--output' && i + 1 < args.length) {
      output = args[i + 1];
      i++;
    }
  }

  return { count, output };
}

// 主函数
function main() {
  const { count, output } = parseArgs();

  console.log(`生成 ${count} 条模拟设备数据...`);
  const devices = generateMockDevices(count);

  const header = ['id', 'name', 'model', 'manufacturer', 'lastInspectionDate', 'inspectionIntervalDays', 'nextInspectionDate', 'department'];
  const lines = [header.join(',')];
  for (const d of devices) {
    const row = [
      d.id, d.name, d.model, d.manufacturer,
      d.lastInspectionDate, d.inspectionIntervalDays,
      d.nextInspectionDate, d.department
    ];
    lines.push(serializeCSVRow(row));
  }

  const csvContent = lines.join('\n') + '\n';
  writeFileSync(output, csvContent, 'utf-8');

  console.log(`✅ 已生成 ${devices.length} 条设备数据到: ${output}`);
}

main();