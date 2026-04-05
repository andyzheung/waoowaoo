/**
 * Local Task Queue Module
 * 使用 p-queue 替代 BullMQ
 * 适用于单用户桌面环境
 */

import PQueue from 'p-queue';
// 使用 string 而非 TaskIntent，避免循环依赖且 intent 仅作记录用途
type TaskIntentLike = string;

// 队列配置
export interface QueueConfig {
  concurrency: number;
  autoStart?: boolean;
}

// 任务状态
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed';

// 队列任务包装
interface QueueTask {
  id: string;
  intent: TaskIntentLike;
  handler: () => Promise<void>;
  status: TaskStatus;
  error?: Error;
  startedAt?: number;
  completedAt?: number;
}

// 队列类型配置（根据文档中的并发设置）
const QUEUE_CONFIGS: Record<string, QueueConfig> = {
  image: { concurrency: 3 },
  video: { concurrency: 2 },
  voice: { concurrency: 2 },
  text: { concurrency: 3 },
};

/**
 * 本地任务队列类
 */
class LocalTaskQueue {
  private queues: Map<string, PQueue> = new Map();
  private tasks: Map<string, QueueTask> = new Map();

  constructor() {
    // 初始化所有队列
    Object.entries(QUEUE_CONFIGS).forEach(([name, config]) => {
      this.queues.set(name, new PQueue({
        concurrency: config.concurrency,
        autoStart: config.autoStart ?? true,
      }));
    });
  }

  /**
   * 获取指定队列
   */
  getQueue(name: string): PQueue | undefined {
    return this.queues.get(name);
  }

  /**
   * 添加任务到队列
   */
  async addTask(
    queueName: string,
    taskId: string,
    intent: TaskIntentLike,
    handler: () => Promise<void>
  ): Promise<void> {
    const queue = this.queues.get(queueName);
    if (!queue) {
      throw new Error(`Queue "${queueName}" not found`);
    }

    const queueTask: QueueTask = {
      id: taskId,
      intent,
      handler,
      status: 'pending',
    };

    this.tasks.set(taskId, queueTask);

    queue.add(async () => {
      queueTask.status = 'running';
      queueTask.startedAt = Date.now();

      try {
        await handler();
        queueTask.status = 'completed';
        queueTask.completedAt = Date.now();
      } catch (error) {
        queueTask.status = 'failed';
        queueTask.error = error instanceof Error ? error : new Error(String(error));
        throw error;
      }
    });
  }

  /**
   * 获取任务状态
   */
  getTaskStatus(taskId: string): TaskStatus | undefined {
    return this.tasks.get(taskId)?.status;
  }

  /**
   * 获取队列统计信息
   */
  getStats(queueName: string): {
    pending: number;
    running: number;
    completed: number;
  } {
    const queue = this.queues.get(queueName);
    if (!queue) {
      return { pending: 0, running: 0, completed: 0 };
    }

    return {
      pending: queue.pending,
      running: queue.size - queue.pending,
      completed: 0, // p-queue 不跟踪已完成数量
    };
  }

  /**
   * 暂停队列
   */
  pause(queueName: string): void {
    this.queues.get(queueName)?.pause();
  }

  /**
   * 恢复队列
   */
  resume(queueName: string): void {
    this.queues.get(queueName)?.start();
  }

  /**
   * 清空队列
   */
  clear(queueName: string): void {
    this.queues.get(queueName)?.clear();
  }

  /**
   * 等待所有队列空闲
   */
  async onIdle(): Promise<void> {
    await Promise.all(
      Array.from(this.queues.values()).map(queue => queue.onIdle())
    );
  }

  /**
   * 获取所有队列名称
   */
  getQueueNames(): string[] {
    return Array.from(this.queues.keys());
  }
}

// 全局单例
export const localTaskQueue = new LocalTaskQueue();

export default localTaskQueue;
