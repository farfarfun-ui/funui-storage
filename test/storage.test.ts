import { describe, expect, it, beforeEach } from "vitest";
import Storage from "../src/index";

function createMemoryStorage(): globalThis.Storage {
  const store = new Map<string, string>();
  const proxy = new Proxy(
    {
      get length() {
        return store.size;
      },
      clear() {
        store.clear();
      },
      getItem(key: string) {
        return store.has(key) ? store.get(key)! : null;
      },
      key(index: number) {
        return Array.from(store.keys())[index] ?? null;
      },
      removeItem(key: string) {
        store.delete(key);
      },
      setItem(key: string, value: string) {
        store.set(key, String(value));
      }
    } as Record<string, any>,
    {
      has(_target, prop) {
        return typeof prop === "string" && store.has(prop);
      },
      getOwnPropertyDescriptor(_target, prop) {
        if (typeof prop === "string" && store.has(prop)) {
          return { enumerable: true, configurable: true, value: store.get(prop) };
        }
        return undefined;
      },
      ownKeys() {
        return Array.from(store.keys());
      }
    }
  );
  return proxy as unknown as globalThis.Storage;
}

describe("@farfarfun-ui/storage", () => {
  beforeEach(() => {
    Object.defineProperty(window, "localStorage", {
      value: createMemoryStorage(),
      configurable: true,
      writable: true
    });
  });

  it("installs reactive $storage on Vue 3 app and persists to localStorage", () => {
    const app = { config: { globalProperties: {} as Record<string, any> } };
    Storage.install(app, {
      nameSpace: "test-",
      memory: { layout: { dark: false }, locale: { lang: "zh" } }
    });

    expect(app.config.globalProperties.$storage.layout).toEqual({ dark: false });
    expect(Storage.getData("layout", "test-")).toEqual({ dark: false });

    app.config.globalProperties.$storage.layout = { dark: true };
    expect(Storage.getData("layout", "test-")).toEqual({ dark: true });
  });
});
