# 中文趣味测试网站框架

面向中国大陆用户的 React、TypeScript、Vite 静态网站骨架。它实现 20 道公共题与 4×4 终局题组的动态流程；当前所有题目、规则和结果均为明确标注的占位数据。

## 本地运行

```bash
npm install
npm run dev
npm run typecheck
npm test
npm run build
```

构建产物为 `dist/`。Hash 路由适用于 EdgeOne Pages 等静态托管环境。

正式内容录入格式见 [docs/CONTENT_FORMAT.md](docs/CONTENT_FORMAT.md)，部署步骤见 [docs/TESTING_AND_RELEASE.md](docs/TESTING_AND_RELEASE.md)。
