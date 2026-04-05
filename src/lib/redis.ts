import { logDebug as _ulogDebug, logError as _ulogError } from '@/lib/logging/core'
import Redis from 'ioredis'

// 检测是否为桌面模式
export const IS_DESKTOP_MODE = process.env.APP_MODE === 'desktop'

type RedisSingleton = {
  app?: Redis
  queue?: Redis
}

const globalForRedis = globalThis as typeof globalThis & {
  __waoowaooRedis?: RedisSingleton
}

const REDIS_HOST = process.env.REDIS_HOST || '127.0.0.1'
const REDIS_PORT = Number.parseInt(process.env.REDIS_PORT || '6379', 10) || 6379
const REDIS_USERNAME = process.env.REDIS_USERNAME
const REDIS_PASSWORD = process.env.REDIS_PASSWORD
const REDIS_TLS = process.env.REDIS_TLS === 'true'
const IS_TEST_ENV = process.env.NODE_ENV === 'test'

function buildBaseConfig() {
  return {
    host: REDIS_HOST,
    port: REDIS_PORT,
    username: REDIS_USERNAME,
    password: REDIS_PASSWORD,
    tls: REDIS_TLS ? {} : undefined,
    enableReadyCheck: true,
    lazyConnect: IS_TEST_ENV,
    retryStrategy(times: number) {
      // Exponential backoff capped at 30s.
      return Math.min(2 ** Math.min(times, 10) * 100, 30_000)
    },
  }
}

function onConnectLog(scope: string, client: Redis) {
  client.on('connect', () => _ulogDebug(`[Redis:${scope}] connected ${REDIS_HOST}:${REDIS_PORT}`))
  client.on('error', (err) => _ulogError(`[Redis:${scope}] error:`, err.message))
}

function createAppRedis() {
  const client = new Redis({
    ...buildBaseConfig(),
    maxRetriesPerRequest: 2,
  })
  onConnectLog('app', client)
  return client
}

function createQueueRedis() {
  const client = new Redis({
    ...buildBaseConfig(),
    // BullMQ requires null to avoid command retry side effects.
    maxRetriesPerRequest: null,
  })
  onConnectLog('queue', client)
  return client
}

const singleton = globalForRedis.__waoowaooRedis || {}
if (!globalForRedis.__waoowaooRedis) {
  globalForRedis.__waoowaooRedis = singleton
}

// 桌面模式下不创建真实 Redis 连接，避免无用的重试日志
function getOrCreateAppRedis(): Redis {
  if (IS_DESKTOP_MODE) return null as unknown as Redis
  return singleton.app || (singleton.app = createAppRedis())
}
function getOrCreateQueueRedis(): Redis {
  if (IS_DESKTOP_MODE) return null as unknown as Redis
  return singleton.queue || (singleton.queue = createQueueRedis())
}

export const redis = getOrCreateAppRedis()
export const queueRedis = getOrCreateQueueRedis()

export function createSubscriber() {
  const client = new Redis({
    ...buildBaseConfig(),
    maxRetriesPerRequest: null,
  })
  onConnectLog('sub', client)
  return client
}

// 桌面模式下的 EventBus 适配器
// 仅在桌面模式下动态导入 eventBus
async function getDesktopEventBus() {
  const { eventBus } = await import('@custom/lib/event-bus')
  return eventBus
}

/**
 * 桌面模式下的 Redis 替代接口
 * 使用 EventBus 实现与 Redis Pub/Sub 兼容的接口
 */
export const desktopRedis = {
  async publish(channel: string, message: unknown): Promise<number> {
    const eventBus = await getDesktopEventBus()
    eventBus.publish(channel, message)
    return 1
  },

  async subscribe(channel: string): Promise<void> {
    // 在桌面模式下，订阅由 SharedSubscriber 管理
    // 这里只是占位，实际逻辑在 createDesktopSubscriber 中
  },

  async unsubscribe(channel: string): Promise<void> {
    const eventBus = await getDesktopEventBus()
    eventBus.unsubscribe(channel)
  },

  on(event: string, listener: (...args: unknown[]) => void): void {
    // EventBus 不支持传统的 on 方法，这里需要特殊处理
    // 在桌面模式下使用 createDesktopSubscriber
  },

  async quit(): Promise<void> {
    // 无需操作
  },
}

/**
 * 创建桌面模式下的订阅者
 * 返回一个与 Redis Subscriber 兼容的接口
 */
export async function createDesktopSubscriber() {
  const { eventBus } = await import('@custom/lib/event-bus')
  // 全局 message 监听器（由 on('message', ...) 注册）
  const globalMessageListeners = new Set<(channel: string, message: string) => void>()
  // 每个 channel 的 EventBus unsubscribe 函数
  const channelUnsubscribers = new Map<string, () => void>()

  function toMessageStr(payload: unknown): string {
    return typeof payload === 'string' ? payload : JSON.stringify(payload)
  }

  return {
    async subscribe(channel: string): Promise<void> {
      if (channelUnsubscribers.has(channel)) return

      const unsubscribe = eventBus.subscribe(channel, (data: { type: string; payload: unknown }) => {
        const messageStr = toMessageStr(data.payload)
        // 通知全局 message 监听器
        for (const listener of globalMessageListeners) {
          listener(channel, messageStr)
        }
      })
      channelUnsubscribers.set(channel, unsubscribe)
    },

    async unsubscribe(channel: string): Promise<void> {
      const unsub = channelUnsubscribers.get(channel)
      if (unsub) {
        unsub()
        channelUnsubscribers.delete(channel)
      }
    },

    on(event: string, listener: (channel: string, message: string) => void): void {
      if (event === 'message') {
        globalMessageListeners.add(listener)
      }
    },

    async quit(): Promise<void> {
      for (const unsub of channelUnsubscribers.values()) {
        unsub()
      }
      channelUnsubscribers.clear()
      globalMessageListeners.clear()
    },
  }
}
