#!/usr/bin/env node

import { Command } from 'commander';
import { createListCommand } from './commands/list.js';
import { createDetailCommand } from './commands/detail.js';
import { createStatsCommand } from './commands/stats.js';
import { createAlertCommand } from './commands/alert.js';
import { createAddCommand } from './commands/add.js';
import { createInspectCommand } from './commands/inspect.js';
import { createRemoveCommand } from './commands/remove.js';
import { createDashboardCommand } from './commands/dashboard.js';
import { createExportCommand } from './commands/export.js';
import { setSimulatedDate } from './utils/dateUtils.js';

const program = new Command();

program
  .name('device')
  .description('医疗设备边缘检定监控CLI')
  .version('1.0.0')
  .option('--file <path>', '指定设备数据文件')
  .option('--date <date>', '模拟当前日期 (YYYY-MM-DD)')
  .hook('preAction', (thisCommand) => {
    const opts = thisCommand.opts();
    if (opts.date) {
      const date = new Date(opts.date);
      if (!isNaN(date.getTime())) {
        setSimulatedDate(date);
      }
    }
  });

// 注册子命令
program.addCommand(createListCommand());
program.addCommand(createDetailCommand());
program.addCommand(createStatsCommand());
program.addCommand(createAlertCommand());
program.addCommand(createAddCommand());
program.addCommand(createInspectCommand());
program.addCommand(createRemoveCommand());
program.addCommand(createDashboardCommand());
program.addCommand(createExportCommand());

program.parse();