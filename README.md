# 医疗设备边缘检定监控CLI

边缘端实时监控医疗设备检定状态，无需联网。设备数据本地CSV存储，CLI展示设备状态列表，HTML小屏显示到期/超期预警，适合基层医疗机构独立使用。

## 背景

基层医疗机构设备检定管理面临以下挑战：
- 设备种类繁多，检定日期难以统一追踪
- 缺乏网络条件，无法使用云端管理系统
- 检定状态不透明，无法及时发现超期设备

本工具旨在帮助基层医疗机构在离线环境下高效管理设备检定状态。

## 核心功能

- **设备列表查询**：支持按状态、科室筛选，显示设备检定状态
- **状态计算**：根据检定日期和周期自动计算下次检定时间
- **告警提示**：超期设备（红色）、30天内即将到期设备（黄色）优先显示
- **Dashboard可视化**：生成HTML小屏，可在边缘设备上展示
- **数据导出**：支持CSV格式导出设备状态报告
- **CRUD操作**：支持添加、更新、删除设备记录

## 技术栈

- **TypeScript**：类型安全
- **Node.js**：运行时环境
- **Commander.js**：CLI命令框架
- **Chalk**：彩色终端输出
- **csv-parse**：CSV数据解析

## 安装

```bash
npm install
npm run build
```

## 使用方法

### 查看设备列表

```bash
node dist/index.js list
node dist/index.js list --compact
node dist/index.js list --status overdue
node dist/index.js list --department 急诊
node dist/index.js list --sort priority
```

### 查看设备详情

```bash
node dist/index.js detail <设备ID>
```

### 查看统计摘要

```bash
node dist/index.js stats
node dist/index.js stats --department 急诊
```

### 查看告警设备

```bash
node dist/index.js alert
node dist/index.js alert --days 60
node dist/index.js alert --no-overdue
```

### 添加设备

```bash
node dist/index.js add --name '心电监护仪' --model 'ECG-9000' --manufacturer '迈瑞' --interval 365 --department '急诊'
```

### 记录检定

```bash
node dist/index.js inspect <设备ID> --date 2026-04-22
```

### 删除设备

```bash
node dist/index.js remove <设备ID> --yes
```

### 生成Dashboard

```bash
node dist/index.js dashboard
node dist/index.js dashboard --output dashboard.html --no-open
```

### 导出CSV报告

```bash
node dist/index.js export --output report.csv
node dist/index.js export --status overdue --output overdue-report.csv
```

### 全局选项

```bash
--file <CSV路径>  指定设备数据文件（默认 data/devices.csv）
--date <日期>    模拟当前日期（用于测试）
```

## 输出说明

设备状态：
- **OK（绿色）**：检定合格，距下次检定还有30天以上
- **DUE_SOON（黄色）**：30天内即将到期，需要安排检定
- **OVERDUE（红色）**：已超期，需立即处理
- **NOT_INSPECTED（灰色）**：从未检定过

## 目录结构

```
medical-device-edge-inspect-cli/
├── README.md
├── package.json
├── tsconfig.json
├── .gitignore
├── buymeacoffee.png
├── data/
│   └── devices.csv          # 设备数据
├── src/
│   ├── index.ts              # CLI入口
│   ├── types/
│   │   └── device.ts         # 设备类型定义
│   ├── data/
│   │   └── deviceRepository.ts # 数据存储
│   ├── engine/
│   │   ├── inspectionEngine.ts # 检定规则引擎
│   │   └── sortEngine.ts      # 分组排序引擎
│   ├── commands/
│   │   ├── list.ts
│   │   ├── detail.ts
│   │   ├── stats.ts
│   │   ├── alert.ts
│   │   ├── add.ts
│   │   ├── inspect.ts
│   │   ├── remove.ts
│   │   ├── dashboard.ts
│   │   └── export.ts
│   ├── output/
│   │   ├── consoleOutput.ts
│   │   └── htmlDashboard.ts
│   ├── config/
│   │   └── constants.ts
│   └── utils/
│       ├── errors.ts
│       └── dateUtils.ts
└── scripts/
    └── generateMockData.ts   # 模拟数据生成
```

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！
Wechat:gdgdmp
![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |