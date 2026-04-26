# Medical Device Edge Inspection Monitor CLI

Real-time monitoring of medical device inspection status at the edge, no internet required. Device data is stored locally in CSV, CLI displays device status list, HTML dashboard shows upcoming/overdue warnings—suitable for grassroots medical institutions operating independently.

## Background

Grassroots medical institutions face the following challenges in device inspection management:
- Wide variety of devices, inspection dates difficult to track uniformly
- Lack of network conditions, unable to use cloud-based management systems
- Inspection status not transparent, unable to promptly detect overdue devices

This tool aims to help grassroots medical institutions efficiently manage device inspection status in offline environments.

## Core Features

- **Device List Query**: Filter by status and department, display device inspection status
- **Status Calculation**: Automatically calculate next inspection date based on inspection date and cycle
- **Alert Notifications**: Overdue devices (red), devices due within 30 days (yellow) are prioritized
- **Dashboard Visualization**: Generate HTML dashboard for display on edge devices
- **Data Export**: Export device status reports in CSV format
- **CRUD Operations**: Support adding, updating, and deleting device records

## Tech Stack

- **TypeScript**: Type safety
- **Node.js**: Runtime environment
- **Commander.js**: CLI command framework
- **Chalk**: Colorful terminal output
- **csv-parse**: CSV data parsing

## Installation

```bash
npm install
npm run build
```

## Usage

### View Device List

```bash
node dist/index.js list
node dist/index.js list --compact
node dist/index.js list --status overdue
node dist/index.js list --department 急诊
node dist/index.js list --sort priority
```

### View Device Details

```bash
node dist/index.js detail <deviceID>
```

### View Statistics Summary

```bash
node dist/index.js stats
node dist/index.js stats --department 急诊
```

### View Alert Devices

```bash
node dist/index.js alert
node dist/index.js alert --days 60
node dist/index.js alert --no-overdue
```

### Add Device

```bash
node dist/index.js add --name '心电监护仪' --model 'ECG-9000' --manufacturer '迈瑞' --interval 365 --department '急诊'
```

### Record Inspection

```bash
node dist/index.js inspect <deviceID> --date 2026-04-22
```

### Delete Device

```bash
node dist/index.js remove <deviceID> --yes
```

### Generate Dashboard

```bash
node dist/index.js dashboard
node dist/index.js dashboard --output dashboard.html --no-open
```

### Export CSV Report

```bash
node dist/index.js export --output report.csv
node dist/index.js export --status overdue --output overdue-report.csv
```

### Global Options

```bash
--file <CSV path>  Specify device data file (default data/devices.csv)
--date <date>      Simulate current date (for testing)
```

## Output Legend

Device status:
- **OK (green)**: Inspection passed, more than 30 days until next inspection
- **DUE_SOON (yellow)**: Due within 30 days, inspection needs to be scheduled
- **OVERDUE (red)**: Already overdue, requires immediate attention
- **NOT_INSPECTED (gray)**: Never been inspected

## Directory Structure

```
medical-device-edge-inspect-cli/
├── README.md
├── package.json
├── tsconfig.json
├── .gitignore
├── buymeacoffee.png
├── data/
│   └── devices.csv          # Device data
├── src/
│   ├── index.ts              # CLI entry point
│   ├── types/
│   │   └── device.ts         # Device type definitions
│   ├── data/
│   │   └── deviceRepository.ts # Data storage
│   ├── engine/
│   │   ├── inspectionEngine.ts # Inspection rule engine
│   │   └── sortEngine.ts      # Sorting engine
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
    └── generateMockData.ts   # Mock data generator
```
