# 水电数据单向发布管线

## 唯一允许的数据流

`原始水情 → Obsidian 统一源表 → 网站源表快照及数据文件 → 网站页面`

上市公司水电周度数据的唯一事实源是：

`wiki/行业/公用事业/数据库/水电数据/data/上市公司水电周度测算.csv`

网站仓库中的 `data/hydro-company-weekly-source.csv` 是生成时复制的只读快照，用于本地提交和 GitHub CI 核验，不是第二个可编辑数据源。

## 更新命令

在网站目录执行：

```text
npm run update:hydro
```

## 周日临时值与周一周度终值

- 周日运行 `npm run update:hydro-weekly-release`，从 Obsidian 的 sczwfw 小时档案生成当周临时水情。页面必须显示周次、截止时刻、样本电站数、有效观测日和缺失日期。
- 周一再次运行同一命令。上一自然周达到至少 6 个有效日、至多缺 1 日且样本电站覆盖通过时，输出 `final`；页面仍必须披露有效日和缺失日期。该口径用于无法回补的单日源站缺口，不插值、不伪造第 7 日。
- 7/7 天使用 `complete_7_of_7`；6/7 天使用 `accepted_6_of_7`。少于 6 天或缺失超过 1 天仍输出 `provisional`。
- `hydroWeeklyRelease` 是最新发布周，`hydroWeeklyCompleteSample` 是按上述有效日门槛确认的最新周度样本；二者不得互相覆盖。
- 上市公司周度发电量仍由统一源表生成，与电站水情临时周严格分开。

该命令依次执行：

1. 运行 Obsidian 的统一源表生成器；
2. 只生成网站中的上市公司水电周度数据，不覆盖其他模块或网站总更新时间；
3. 复制源表快照并写入 SHA-256、行数和来源元数据；
4. 对源表与网站数据做全量逐行校验。

如确需重算同日已有历史数据，显式设置 `HYDRO_REFRESH_EXISTING=1`；默认只保留或增量更新，避免历史数据被意外回刷。

## 硬性限制

- 禁止直接编辑 `assets/workbench-data.js` 中的上市公司水电周度数据。
- 禁止直接编辑 `data/hydro-company-weekly-source.csv`；它只能由生成器覆盖。
- 禁止在页面代码中恢复 `companyWeeklyCharts` 等硬编码或平滑演示序列。
- 本地提交前必须通过 `.githooks/pre-commit`；钩子还会确认暂存区与刚刚核验的工作区完全相同，避免“工作区正确、实际提交旧数据”。
- GitHub Pull Request 和 main 分支更新必须通过 `Verify hydro data lineage`。
- 源表指纹、行数、任意历史行、任意字段、最新行或安全缺失状态不一致，校验立即失败并阻止提交或发布。

## 校验命令

```text
npm run verify:hydro
npm run test:hydro-lineage
```

第一条做真实数据全量核验；第二条主动篡改一份临时源表和一份临时网站数据，确认门禁能正确拦截。测试只操作系统临时目录，不修改正式数据。
