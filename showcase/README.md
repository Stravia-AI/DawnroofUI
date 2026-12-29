# 檐影组件站

独立仓库的安装与构建见上级 README。开发时在本目录运行 `bunx --bun vite`，生产构建用 `bun run build`。产物使用相对资源路径和 Hash 路由。

新增组件时在 `registry.ts` 登记中英文名称、分类、说明与关键参数，在 `samples/` 添加同名的完整 Svelte 示例，第一条导入为当前组件。`docs.ts` 将同一文件作为组件和纯文本读入。运行根目录 `bun test` 检查覆盖，再用 `./node_modules/.bin/svelte-check --tsconfig ./showcase/tsconfig.json` 检查示例签名。
