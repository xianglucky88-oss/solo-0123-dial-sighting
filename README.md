# 刻度影读台

复核者标定斜拍模拟表的椭圆与刻度。盘面归正后沿八个半径比较中心暗线和两侧，结合覆盖、支撑、竞争峰与有向非均匀刻度决定读数。

## 在 Linux 启动

需要 Node.js 20 或更新版本和支持 ES 模块的现代浏览器。项目不依赖第三方 npm 包。

```sh
npm run build
npm run check
npm start
```

运行后在浏览器打开 `http://127.0.0.1:4123`。默认仅监听本机，可通过 `HOST` 和 `PORT` 调整。

## 输入与输出

导入 P2/P5 单帧 PGM，宽高 8–384 px。JSON 包含 `image`、`ellipse`、`ticks` 和 `settings`。角度从盘面归正后的图像右侧起算，顺时针为正。

显示首选和竞争方向、刻度弧、候选得分、量程判断，下载读数及证据 JSON。

`GET /api/dial-sighting/demo` 返回可直接导入的示例 JSON。`POST /api/dial-sighting/run` 接收同格式 JSON，返回计算结果。

使用人工椭圆标定和暗针假设。盘面截断、弱证据、多峰或校准范围外均可能拒读。

`npm run build` 检查生产源码和工具的语法。`npm run check` 运行示例支持的十项生产流程校验。正式测试套件留待后续维护。
