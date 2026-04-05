/**
 * Event Bus Module
 * 使用 Node.js EventEmitter 替代 Redis Pub/Sub
 * 用于进程内事件传递
 */

import { EventEmitter } from 'events';

// 事件类型定义
export type TaskEventType =
  | 'task:created'
  | 'task:started'
  | 'task:progress'
  | 'task:completed'
  | 'task:failed'
  | 'task:cancelled';

export type RunEventType =
  | 'run:created'
  | 'run:started'
  | 'run:completed'
  | 'run:failed';

export type SSEEventType =
  | 'sse:subscribe'
  | 'sse:unsubscribe'
  | 'sse:message';

export type EventType = TaskEventType | RunEventType | SSEEventType | string;

// 事件数据类型
export interface EventData {
  type: EventType;
  payload: unknown;
  timestamp: number;
}

// 全局事件总线实例
const globalEventEmitter = new EventEmitter();

// 设置最大监听器数量（避免内存泄漏警告）
globalEventEmitter.setMaxListeners(100);

/**
 * 事件总线对象
 * 提供 publish/subscribe 接口，兼容 Redis Pub/Sub 模式
 */
export const eventBus = {
  /**
   * 发布事件
   * @param channel 频道名称
   * @param message 消息内容
   */
  publish(channel: string, message: unknown): void {
    const eventData: EventData = {
      type: channel,
      payload: message,
      timestamp: Date.now(),
    };
    globalEventEmitter.emit(channel, eventData);
    // 同时发射通用的 'message' 事件
    globalEventEmitter.emit('message', eventData);
  },

  /**
   * 订阅频道
   * @param channel 频道名称
   * @param callback 回调函数
   * @returns 取消订阅函数
   */
  subscribe(channel: string, callback: (data: EventData) => void): () => void {
    const handler = (data: EventData) => callback(data);
    globalEventEmitter.on(channel, handler);

    // 返回取消订阅函数
    return () => {
      globalEventEmitter.off(channel, handler);
    };
  },

  /**
   * 取消订阅
   * @param channel 频道名称
   * @param callback 可选的回调函数，不传则取消所有
   */
  unsubscribe(channel: string, callback?: (data: EventData) => void): void {
    if (callback) {
      globalEventEmitter.off(channel, callback);
    } else {
      globalEventEmitter.removeAllListeners(channel);
    }
  },

  /**
   * 一次性订阅
   * @param channel 频道名称
   * @param callback 回调函数
   */
  once(channel: string, callback: (data: EventData) => void): void {
    globalEventEmitter.once(channel, callback);
  },

  /**
   * 获取底层 EventEmitter（高级用法）
   */
  getEmitter(): EventEmitter {
    return globalEventEmitter;
  },
};

export default eventBus;
