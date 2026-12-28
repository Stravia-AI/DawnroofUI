# 网关运行台预览

先在仓库根目录运行 `bun install --frozen-lockfile`，再进入 `demo/` 运行 `bun install --frozen-lockfile` 与 `bun run build`。`bun run preview --host 127.0.0.1` 在本机预览，默认端口 `45817`。数据均为本地模拟，不连接业务服务。

在根目录运行 `node_modules/.bin/svelte-check --tsconfig ./demo/tsconfig.json` 检查预览应用。库和预览共用源码与同一份 Svelte 实例，预览依赖不加入库入口。
