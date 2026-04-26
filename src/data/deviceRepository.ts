import { parse } from 'csv-parse';
import { writeFileSync, readFileSync, existsSync } from 'fs';
import { Device } from '../types/device.js';
import { DeviceNotFoundError, InvalidCSVFormatError, FileOperationError } from '../utils/errors.js';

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

/**
 * 从CSV文件加载设备数据
 */
export async function loadDevicesFromCSV(filePath: string): Promise<Device[]> {
  try {
    if (!existsSync(filePath)) {
      return [];
    }

    const fileContent = readFileSync(filePath, 'utf-8');
    if (!fileContent.trim()) {
      return [];
    }

    const records: Device[] = [];
    const parser = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true
    });

    for await (const record of parser) {
      // 验证必填字段
      if (!record.id || !record.name || !record.model) {
        throw new InvalidCSVFormatError(`设备记录缺少必填字段: ${JSON.stringify(record)}`);
      }

      records.push({
        id: record.id,
        name: record.name,
        model: record.model,
        manufacturer: record.manufacturer || '',
        lastInspectionDate: record.lastInspectionDate || '',
        inspectionIntervalDays: parseInt(record.inspectionIntervalDays) || 0,
        nextInspectionDate: record.nextInspectionDate || '',
        department: record.department || ''
      });
    }

    return records;
  } catch (error: any) {
    if (error instanceof InvalidCSVFormatError) {
      throw error;
    }
    throw new FileOperationError(`读取CSV文件失败: ${error.message}`);
  }
}

/**
 * 保存设备数据到CSV文件
 */
export async function saveDevicesToCSV(devices: Device[], filePath: string): Promise<void> {
  try {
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
    writeFileSync(filePath, csvContent, 'utf-8');
  } catch (error: any) {
    throw new FileOperationError(`写入CSV文件失败: ${error.message}`);
  }
}

/**
 * 添加设备
 */
export async function addDevice(device: Device, filePath: string): Promise<void> {
  const devices = await loadDevicesFromCSV(filePath);

  // 检查ID是否已存在
  const existingIndex = devices.findIndex(d => d.id === device.id);
  if (existingIndex !== -1) {
    throw new Error(`设备ID ${device.id} 已存在`);
  }

  devices.push(device);
  await saveDevicesToCSV(devices, filePath);
}

/**
 * 更新设备
 */
export async function updateDevice(id: string, updates: Partial<Device>, filePath: string): Promise<void> {
  const devices = await loadDevicesFromCSV(filePath);

  const index = devices.findIndex(d => d.id === id);
  if (index === -1) {
    throw new DeviceNotFoundError(id);
  }

  devices[index] = { ...devices[index], ...updates };
  await saveDevicesToCSV(devices, filePath);
}

/**
 * 删除设备
 */
export async function deleteDevice(id: string, filePath: string): Promise<void> {
  const devices = await loadDevicesFromCSV(filePath);

  const index = devices.findIndex(d => d.id === id);
  if (index === -1) {
    throw new DeviceNotFoundError(id);
  }

  devices.splice(index, 1);
  await saveDevicesToCSV(devices, filePath);
}