/**
 * 设备未找到错误
 */
export class DeviceNotFoundError extends Error {
  constructor(deviceId: string) {
    super(`设备未找到: ${deviceId}`);
    this.name = 'DeviceNotFoundError';
  }
}

/**
 * CSV格式错误
 */
export class InvalidCSVFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'InvalidCSVFormatError';
  }
}

/**
 * 文件操作错误
 */
export class FileOperationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'FileOperationError';
  }
}

/**
 * 格式化错误信息
 */
export function formatError(error: Error): string {
  if (error instanceof DeviceNotFoundError) {
    return `❌ ${error.message}`;
  }
  if (error instanceof InvalidCSVFormatError) {
    return `⚠️ ${error.message}`;
  }
  if (error instanceof FileOperationError) {
    return `📁 ${error.message}`;
  }
  return `❗ ${error.message}`;
}

/**
 * 处理错误并退出
 */
export function handleError(error: Error, code: number = 1): never {
  console.error(formatError(error));
  process.exit(code);
}