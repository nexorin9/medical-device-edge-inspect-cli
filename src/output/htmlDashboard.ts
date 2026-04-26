import { DeviceWithStatus, InspectionStatus, Statistics } from '../types/device.js';
import { STATUS_LABELS, COLORS } from '../config/constants.js';

/**
 * 生成状态卡片HTML
 */
function generateStatusCard(device: DeviceWithStatus): string {
  const color = COLORS[device.computedStatus];
  const label = STATUS_LABELS[device.computedStatus];

  let statusInfo = '';
  if (device.computedStatus === InspectionStatus.NOT_INSPECTED) {
    statusInfo = '从未检定';
  } else if (device.computedStatus === InspectionStatus.OVERDUE) {
    statusInfo = `已超期 ${device.overdueDays} 天`;
  } else {
    statusInfo = `距下次 ${device.daysUntilDue} 天`;
  }

  return `
    <div class="device-card" style="border-left: 4px solid ${color}">
      <div class="device-header">
        <span class="device-name">${device.name}</span>
        <span class="device-status" style="background-color: ${color}">${label}</span>
      </div>
      <div class="device-info">
        <div class="info-row">
          <span class="info-label">型号:</span>
          <span class="info-value">${device.model}</span>
        </div>
        <div class="info-row">
          <span class="info-label">科室:</span>
          <span class="info-value">${device.department}</span>
        </div>
        <div class="info-row">
          <span class="info-label">下次检定:</span>
          <span class="info-value">${device.nextInspectionDate || '未知'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">状态:</span>
          <span class="info-value" style="color: ${color}">${statusInfo}</span>
        </div>
      </div>
    </div>
  `;
}

/**
 * 生成统计卡片HTML
 */
function generateStatsCard(stats: Statistics): string {
  const totalPercent = (value: number) => {
    if (stats.total === 0) return '0%';
    return ((value / stats.total) * 100).toFixed(0) + '%';
  };

  return `
    <div class="stats-container">
      <div class="stat-card total">
        <div class="stat-value">${stats.total}</div>
        <div class="stat-label">总计设备</div>
      </div>
      <div class="stat-card ok">
        <div class="stat-value">${stats.ok}</div>
        <div class="stat-label">合格 ${totalPercent(stats.ok)}</div>
      </div>
      <div class="stat-card due-soon">
        <div class="stat-value">${stats.dueSoon}</div>
        <div class="stat-label">即将到期 ${totalPercent(stats.dueSoon)}</div>
      </div>
      <div class="stat-card overdue">
        <div class="stat-value">${stats.overdue}</div>
        <div class="stat-label">已超期 ${totalPercent(stats.overdue)}</div>
      </div>
      <div class="stat-card not-inspected">
        <div class="stat-value">${stats.notInspected}</div>
        <div class="stat-label">未检定 ${totalPercent(stats.notInspected)}</div>
      </div>
    </div>
  `;
}

/**
 * 生成告警列表HTML
 */
function generateAlertList(devices: DeviceWithStatus[]): string {
  const alertDevices = devices.filter(d =>
    d.computedStatus === InspectionStatus.OVERDUE ||
    d.computedStatus === InspectionStatus.DUE_SOON
  );

  if (alertDevices.length === 0) {
    return '<div class="no-alerts">暂无告警</div>';
  }

  let html = '<div class="alert-list">';
  for (const device of alertDevices) {
    const color = COLORS[device.computedStatus];
    const label = STATUS_LABELS[device.computedStatus];

    html += `
      <div class="alert-item" style="border-left: 4px solid ${color}">
        <div class="alert-name">${device.name}</div>
        <div class="alert-info">
          <span style="color: ${color}">${label}</span>
          <span>${device.department}</span>
          <span>${device.model}</span>
        </div>
      </div>
    `;
  }
  html += '</div>';
  return html;
}

/**
 * 生成完整的Dashboard HTML
 */
export function generateDashboardHTML(devices: DeviceWithStatus[], stats: Statistics, title: string = '医疗设备检定监控台'): string {
  const deviceCards = devices.map(d => generateStatusCard(d)).join('\n');
  const statsCards = generateStatsCard(stats);
  const alertSection = generateAlertList(devices);

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${title}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      background-color: #f5f5f5;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%);
      color: white;
      padding: 20px;
      border-radius: 10px;
      margin-bottom: 20px;
      box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    }
    .header h1 {
      font-size: 24px;
      margin-bottom: 5px;
    }
    .header p {
      font-size: 14px;
      opacity: 0.8;
    }
    .stats-container {
      display: flex;
      gap: 15px;
      margin-bottom: 20px;
      flex-wrap: wrap;
    }
    .stat-card {
      flex: 1;
      min-width: 120px;
      padding: 15px;
      border-radius: 8px;
      text-align: center;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .stat-card.total { background: #e0e7ff; }
    .stat-card.ok { background: #dcfce7; }
    .stat-card.due-soon { background: #fef9c3; }
    .stat-card.overdue { background: #fee2e2; }
    .stat-card.not-inspected { background: #f3f4f6; }
    .stat-value {
      font-size: 32px;
      font-weight: bold;
    }
    .stat-label {
      font-size: 12px;
      margin-top: 5px;
      color: #666;
    }
    .section {
      background: white;
      border-radius: 10px;
      padding: 20px;
      margin-bottom: 20px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .section h2 {
      font-size: 18px;
      margin-bottom: 15px;
      color: #333;
      border-bottom: 2px solid #f0f0f0;
      padding-bottom: 10px;
    }
    .device-card {
      background: #fafafa;
      border-radius: 8px;
      padding: 15px;
      margin-bottom: 10px;
    }
    .device-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 10px;
    }
    .device-name {
      font-weight: bold;
      font-size: 16px;
      color: #333;
    }
    .device-status {
      padding: 4px 12px;
      border-radius: 20px;
      color: white;
      font-size: 12px;
      font-weight: bold;
    }
    .device-info {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 8px;
    }
    .info-row {
      display: flex;
      font-size: 14px;
    }
    .info-label {
      color: #888;
      width: 80px;
    }
    .info-value {
      color: #333;
    }
    .alert-list {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 10px;
    }
    .alert-item {
      background: #fff;
      padding: 12px;
      border-radius: 6px;
    }
    .alert-name {
      font-weight: bold;
      margin-bottom: 5px;
    }
    .alert-info {
      display: flex;
      gap: 10px;
      font-size: 12px;
      color: #666;
    }
    .no-alerts {
      text-align: center;
      color: #888;
      padding: 30px;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>${title}</h1>
    <p>边缘端医疗设备检定状态监控</p>
  </div>

  ${statsCards}

  <div class="section">
    <h2>告警设备</h2>
    ${alertSection}
  </div>

  <div class="section">
    <h2>全部设备 (${devices.length})</h2>
    ${deviceCards}
  </div>
</body>
</html>
`;
}