# @farfarfun-ui/storage

面向 Vue 3（兼容 Vue 2）的响应式 `localStorage` 插件，自动将全局响应式对象 `$storage` 与浏览器 `localStorage` 双向同步并支持自定义命名空间隔离。

## 安装

```bash
pnpm add @farfarfun-ui/storage
```

## 核心功能

- **命名空间隔离**：通过 `nameSpace`（默认 `rs-`）统一为所有键加前缀，防止多应用同域部署时键名冲突。
- **响应式持久化**：挂载 `app.config.globalProperties.$storage`，读写属性时自动 JSON 序列化并持久化到 `localStorage`。
- **静态直读/直写**：提供 `Storage.getData(key, nameSpace)`、`Storage.get(key)`、`Storage.set(key, val)` 与 `Storage.clearAll(nameSpace, memory)`，便于在路由守卫、Pinia Store 或组件外直接访问。

## 使用方法

### 1. 在入口初始化注册

```ts
import { createApp } from "vue";
import Storage from "@farfarfun-ui/storage";
import App from "./App.vue";

const app = createApp(App);
const nameSpace = "my-app-";

app.use(Storage, {
  nameSpace,
  memory: {
    locale: Storage.getData("locale", nameSpace) ?? { locale: "zh" },
    layout: Storage.getData("layout", nameSpace) ?? {
      layout: "vertical",
      theme: "light",
      darkMode: false
    }
  }
});

app.mount("#app");
```

### 2. 在组件内响应式读写

```ts
import { getCurrentInstance } from "vue";

const $storage = getCurrentInstance()?.appContext.config.globalProperties.$storage;

// 读取
console.log($storage.layout.theme);

// 写入（自动持久化到 localStorage["my-app-layout"]）
$storage.layout = { ...$storage.layout, darkMode: true };
```

### 3. 在组件外读取或清理

```ts
import Storage from "@farfarfun-ui/storage";

// 按命名空间读取
const layout = Storage.getData("layout", "my-app-");

// 清理指定命名空间下的所有已注册键
Storage.clearAll("my-app-", { locale: null, layout: null });
```

## API

| 方法 / 参数 | 说明 |
| --- | --- |
| `app.use(Storage, { nameSpace?, version?, memory })` | 安装插件并在全局挂载 `$storage`（`version` 默认 `3`） |
| `Storage.getData(key, nameSpace?)` | 读取并 `JSON.parse` 指定命名空间下的值 |
| `Storage.get(fullKey)` / `Storage.set(fullKey, val)` | 直接按完整键名读/写 `localStorage` |
| `Storage.clearAll(nameSpace, memory)` | 批量清理 `memory` 中声明的键 |

## 开发与校验

```bash
pnpm run build      # tsup 构建 ESM + .d.ts
pnpm run typecheck  # tsc --noEmit
pnpm run test       # vitest run -c test/vitest.config.ts
```

## License

MIT（保留原 `responsive-storage` MIT 许可声明，详见 [LICENSE](./LICENSE)）。
