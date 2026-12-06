# 刻度影读台产品规格

复核者标定斜拍模拟表的椭圆与刻度。盘面归正后沿八个半径比较中心暗线和两侧，结合覆盖、支撑、竞争峰与有向非均匀刻度决定读数。

## 界面与运行边界

导入 P2/P5 单帧 PGM，宽高 8–384 px。JSON 包含 `image`、`ellipse`、`ticks` 和 `settings`。角度从盘面归正后的图像右侧起算，顺时针为正。

显示首选和竞争方向、刻度弧、候选得分、量程判断，下载读数及证据 JSON。

使用人工椭圆标定和暗针假设。盘面截断、弱证据、多峰或校准范围外均可能拒读。

## 职责

- `domain/` 保存领域输入约束、计算、状态变化和可导出结果。`.project-manifest.json` 列出模块入口与使用流程。
- `server/` 提供静态页面和 JSON 接口，收取并限制请求体大小，传递可识别的输入错误。
- `web/` 用 HTML、CSS 和原生 ES 模块提供操作区、图形或音频预览及文件导出。
- `tools/` 提供无需外部服务的语法构建和生产流程检查入口。

## 工作流

| 流程 | 用户可见结果 | 边界 | 校验 |
| --- | --- | --- | --- |
| 仪表灰度 | 将受限灰度、椭圆与刻度配置纳入处理 | 像素数或配置非法时拒绝 | `node tools/check.js grayscale` |
| 椭圆归正 | 把归正角与半径映射到图像坐标 | 图外样本保留缺失而不当暗线 | `node tools/check.js ellipse` |
| 有向刻度 | 将严格单调的刻度对应展开为有向角区间 | 重复角、方向不符或数值折返都失败 | `node tools/check.js ticks` |
| 径向对照 | 逐半径比较中心与两侧，记录支撑及覆盖 | 弱暗线和低覆盖不能直接成为可用峰 | `node tools/check.js radial` |
| 搜索峰值 | 遍历整周并去重彼此非常接近的局部峰 | 周界附近峰采用环形邻域比较 | `node tools/check.js peaks` |
| 歧义 | 用竞争峰和证据门槛识别读数歧义 | 证据竞争时不发单一读数 | `node tools/check.js ambiguity` |
| 刻度插值 | 沿指定方向匹配角区间并插值 | 校准弧外的方向没有数值估计 | `node tools/check.js interpolation` |
| 读数 | 产出可读、证据弱、竞争或量程外状态 | 仅通过门槛且落在刻度弧时有读数 | `node tools/check.js reading` |
| 描线 | 预览图叠加标定弧、刻度和判定相关射线 | 叠加切换不会改变读数证据 | `node tools/check.js overlay` |
| 证据下载 | 输出盘面设置、扫角、候选及读数证据 | 拒读可导出状态但无单值 | `node tools/check.js export` |

| 跨零刻度 | 跨零和短缺帧能连接为同一角度轨迹 | 缺证帧没有读数 | `node tools/check.js tracking-wrap-and-gap` |
| 竞争峰筛选 | 利用相邻帧排除单次伪峰 | 伪峰仍作为候选证据保留 | `node tools/check.js tracking-rejects-transient-peak` |
| 轨迹歧义 | 两条持续可行轨迹在差距不足时给出拒读 | 不可因任意排序公布伪确定读数 | `node tools/check.js tracking-persistent-ambiguity` |
| 采集时序 | 按时刻与最大缺帧限制裁决速度 | 重复时刻被拒，无法连通的候选不输出读数 | `node tools/check.js tracking-timing-constraints` |

## 接口

`GET /api/dial-sighting/demo` 返回示例。`POST /api/dial-sighting/run` 接收 `application/json`，参数越界或不满足领域约束时返回 `422`，畸形 JSON 返回 `400`。

项目不引入通用测试套件。每项生产检查从示例和固定变体驱动已有业务入口。

`GET /api/dial-sighting/analysis-example` 提供「序列表针跟踪」示例。`POST /api/dial-sighting/analysis` 执行分析并返回结果。
