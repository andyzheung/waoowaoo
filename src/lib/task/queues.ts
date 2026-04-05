import { JobsOptions, Queue } from 'bullmq'
import { queueRedis } from '@/lib/redis'
import { QueueType, TaskType, TASK_TYPE, type TaskJobData } from './types'

// 检测桌面模式
export const IS_DESKTOP_MODE = process.env.APP_MODE === 'desktop'

export const QUEUE_NAME = {
  IMAGE: 'waoowaoo-image',
  VIDEO: 'waoowaoo-video',
  VOICE: 'waoowaoo-voice',
  TEXT: 'waoowaoo-text',
} as const

const defaultJobOptions: JobsOptions = {
  removeOnComplete: 500,
  removeOnFail: 500,
  attempts: 5,
  backoff: {
    type: 'exponential',
    delay: 2_000,
  },
}

let _imageQueue: Queue<TaskJobData> | null = null
let _videoQueue: Queue<TaskJobData> | null = null
let _voiceQueue: Queue<TaskJobData> | null = null
let _textQueue: Queue<TaskJobData> | null = null

function initBullMQQueues() {
  if (!IS_DESKTOP_MODE && !_imageQueue) {
    _imageQueue = new Queue<TaskJobData>(QUEUE_NAME.IMAGE, {
      connection: queueRedis,
      defaultJobOptions,
    })
    _videoQueue = new Queue<TaskJobData>(QUEUE_NAME.VIDEO, {
      connection: queueRedis,
      defaultJobOptions,
    })
    _voiceQueue = new Queue<TaskJobData>(QUEUE_NAME.VOICE, {
      connection: queueRedis,
      defaultJobOptions,
    })
    _textQueue = new Queue<TaskJobData>(QUEUE_NAME.TEXT, {
      connection: queueRedis,
      defaultJobOptions,
    })
  }
}

interface InMemoryTask {
  id: string
  data: TaskJobData
  opts: JobsOptions
  status: 'pending' | 'running' | 'completed' | 'failed'
  attemptsMade: number
}

const inMemoryTasks = new Map<string, InMemoryTask>()

const IMAGE_TYPES = new Set<TaskType>([
  TASK_TYPE.IMAGE_PANEL,
  TASK_TYPE.IMAGE_CHARACTER,
  TASK_TYPE.IMAGE_LOCATION,
  TASK_TYPE.PANEL_VARIANT,
  TASK_TYPE.MODIFY_ASSET_IMAGE,
  TASK_TYPE.REGENERATE_GROUP,
  TASK_TYPE.ASSET_HUB_IMAGE,
  TASK_TYPE.ASSET_HUB_MODIFY,
])

const VIDEO_TYPES = new Set<TaskType>([TASK_TYPE.VIDEO_PANEL, TASK_TYPE.LIP_SYNC])
const VOICE_TYPES = new Set<TaskType>([
  TASK_TYPE.VOICE_LINE,
  TASK_TYPE.VOICE_DESIGN,
  TASK_TYPE.ASSET_HUB_VOICE_DESIGN,
])

const SINGLE_ATTEMPT_TASK_TYPES = new Set<TaskType>([
  TASK_TYPE.STORY_TO_SCRIPT_RUN,
  TASK_TYPE.SCRIPT_TO_STORYBOARD_RUN,
])

export function getQueueTypeByTaskType(type: TaskType): QueueType {
  if (IMAGE_TYPES.has(type)) return 'image'
  if (VIDEO_TYPES.has(type)) return 'video'
  if (VOICE_TYPES.has(type)) return 'voice'
  return 'text'
}

export function getQueueByType(type: QueueType): Queue<TaskJobData> | null {
  if (IS_DESKTOP_MODE) {
    return null
  }
  initBullMQQueues()
  switch (type) {
    case 'image':
      return _imageQueue
    case 'video':
      return _videoQueue
    case 'voice':
      return _voiceQueue
    case 'text':
    default:
      return _textQueue
  }
}

export const imageQueue = IS_DESKTOP_MODE ? null : (initBullMQQueues(), _imageQueue)
export const videoQueue = IS_DESKTOP_MODE ? null : (initBullMQQueues(), _videoQueue)
export const voiceQueue = IS_DESKTOP_MODE ? null : (initBullMQQueues(), _voiceQueue)
export const textQueue = IS_DESKTOP_MODE ? null : (initBullMQQueues(), _textQueue)

// 桌面模式并发配置
const envInt = (key: string, fallback: number) => Number.parseInt(process.env[key] || String(fallback), 10) || fallback
const DESKTOP_CONCURRENCY: Record<QueueType, number> = {
  image: envInt('QUEUE_CONCURRENCY_IMAGE', 3), video: envInt('QUEUE_CONCURRENCY_VIDEO', 2),
  voice: envInt('QUEUE_CONCURRENCY_VOICE', 2), text: envInt('QUEUE_CONCURRENCY_TEXT', 3),
}

export function getDesktopConcurrency(type: QueueType): number { return DESKTOP_CONCURRENCY[type] || 3 }

export async function addTaskJob(data: TaskJobData, opts?: JobsOptions): Promise<{ id: string } | null> {
  const queueType = getQueueTypeByTaskType(data.type)
  const priority = typeof opts?.priority === 'number' ? opts.priority : 0
  const attempts = SINGLE_ATTEMPT_TASK_TYPES.has(data.type)
    ? 1
    : (typeof opts?.attempts === 'number' ? opts.attempts : undefined)

  if (IS_DESKTOP_MODE) {
    // 桌面模式: 存储到内存 + 通过 p-queue 控制并发
    const task: InMemoryTask = {
      id: data.taskId,
      data,
      opts: {
        ...defaultJobOptions,
        ...(opts || {}),
        ...(attempts !== undefined ? { attempts } : {}),
        priority,
      },
      status: 'pending',
      attemptsMade: 0,
    }
    inMemoryTasks.set(data.taskId, task)

    void import('@/custom/lib/local-queue').then(({ localTaskQueue }) => {
      void localTaskQueue.addTask(queueType, data.taskId, data.type, async () => {
        const memTask = inMemoryTasks.get(data.taskId)
        if (memTask) { memTask.status = 'running'; memTask.attemptsMade += 1 }
      })
    })

    return { id: data.taskId }
  }

  // Web 模式: BullMQ
  const queue = getQueueByType(queueType)
  if (!queue) return null
  const job = await queue.add(data.type, data, {
    jobId: data.taskId,
    priority,
    ...(opts || {}),
    ...(attempts !== undefined ? { attempts } : {}),
  })
  return job ? { id: job.id || data.taskId } : null
}

export async function removeTaskJob(taskId: string): Promise<boolean> {
  if (IS_DESKTOP_MODE) {
    return inMemoryTasks.delete(taskId)
  }

  initBullMQQueues()
  for (const queue of [_imageQueue, _videoQueue, _voiceQueue, _textQueue]) {
    if (!queue) continue
    const job = await queue.getJob(taskId)
    if (!job) continue
    await job.remove()
    return true
  }
  return false
}

export function getInMemoryTask(taskId: string): InMemoryTask | undefined {
  return inMemoryTasks.get(taskId)
}

export function getAllInMemoryTasks(): InMemoryTask[] {
  return Array.from(inMemoryTasks.values())
}

export function updateInMemoryTaskStatus(taskId: string, status: InMemoryTask['status']): void {
  const task = inMemoryTasks.get(taskId)
  if (task) {
    task.status = status
    if (status === 'running') {
      task.attemptsMade += 1
    }
  }
}
