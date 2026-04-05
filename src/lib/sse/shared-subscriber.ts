import { logError as _ulogError } from '@/lib/logging/core'
import type Redis from 'ioredis'
import { createSubscriber, IS_DESKTOP_MODE, createDesktopSubscriber } from '@/lib/redis'

type MessageHandler = (message: string) => void

// 桌面模式订阅者接口
interface DesktopSubscriberLike {
  subscribe: (channel: string) => Promise<void>
  unsubscribe: (channel: string) => Promise<void>
  on: (event: string, listener: (channel: string, message: string) => void) => void
  quit: () => Promise<void>
}

// 存储类型：Web 模式用 Redis，桌面模式用 DesktopSubscriberLike
type SubscriberType = Redis | DesktopSubscriberLike | null

class SharedSubscriber {
  private subscriber: SubscriberType = null
  private readonly listeners = new Map<string, Map<number, MessageHandler>>()
  private listenerSeq = 1
  private initPromise: Promise<void> | null = null

  constructor() {
    this.initPromise = this.initialize()
  }

  private async initialize(): Promise<void> {
    if (IS_DESKTOP_MODE) {
      // 桌面模式：使用 EventBus
      this.subscriber = await createDesktopSubscriber() as DesktopSubscriberLike
      this.subscriber.on('message', (channel: string, message: string) => {
        this.handleMessage(channel, message)
      })
    } else {
      // Web 模式：使用 Redis
      this.subscriber = createSubscriber()
      ;(this.subscriber as Redis).on('message', (channel, message) => {
        this.handleMessage(channel, message)
      })
      ;(this.subscriber as Redis).on('error', (error) => {
        _ulogError(`[SSE:shared] redis error: ${error?.message || 'unknown'}`)
      })
    }
  }

  private handleMessage(channel: string, message: string): void {
    const channelListeners = this.listeners.get(channel)
    if (!channelListeners || channelListeners.size === 0) return

    for (const handler of channelListeners.values()) {
      try {
        handler(message)
      } catch (error: unknown) {
        const errorMsg = error instanceof Error ? error.message : String(error)
        _ulogError(`[SSE:shared] listener error channel=${channel} error=${errorMsg}`)
      }
    }
  }

  async addChannelListener(channel: string, handler: MessageHandler): Promise<() => Promise<void>> {
    // 等待初始化完成
    if (this.initPromise) {
      await this.initPromise
    }

    let channelListeners = this.listeners.get(channel)
    if (!channelListeners) {
      channelListeners = new Map<number, MessageHandler>()
      this.listeners.set(channel, channelListeners)
    }

    const listenerId = this.listenerSeq++
    channelListeners.set(listenerId, handler)

    try {
      if (channelListeners.size === 1 && this.subscriber) {
        await this.subscriber.subscribe(channel)
      }
    } catch (error) {
      channelListeners.delete(listenerId)
      if (channelListeners.size === 0) {
        this.listeners.delete(channel)
      }
      throw error
    }

    return async () => {
      const listeners = this.listeners.get(channel)
      if (!listeners) return

      listeners.delete(listenerId)
      if (listeners.size > 0) return

      this.listeners.delete(channel)
      try {
        if (this.subscriber) {
          await this.subscriber.unsubscribe(channel)
        }
      } catch {}
    }
  }
}

type GlobalSharedSubscriber = typeof globalThis & {
  __waoowaooSharedSubscriber?: SharedSubscriber
}

const globalForSharedSubscriber = globalThis as GlobalSharedSubscriber

export function getSharedSubscriber() {
  if (!globalForSharedSubscriber.__waoowaooSharedSubscriber) {
    globalForSharedSubscriber.__waoowaooSharedSubscriber = new SharedSubscriber()
  }
  return globalForSharedSubscriber.__waoowaooSharedSubscriber
}
