import { Worker, type Job } from 'bullmq'
import { queueRedis } from '@/lib/redis'
import { QUEUE_NAME, IS_DESKTOP_MODE, getDesktopConcurrency } from '@/lib/task/queues'
import { TASK_TYPE, type TaskJobData } from '@/lib/task/types'
import { getUserWorkflowConcurrencyConfig } from '@/lib/config-service'
import { reportTaskProgress, reportTaskProgressContext, withTaskLifecycle, withTaskLifecycleContext, createTaskContext, type TaskJobContext } from './shared'
import { withUserConcurrencyGate } from './user-concurrency-gate'
import {
  handleAssetHubImageTask,
  handleAssetHubModifyTask,
  handleCharacterImageTask,
  handleLocationImageTask,
  handleModifyAssetImageTask,
  handlePanelImageTask,
  handlePanelVariantTask,
} from './handlers/image-task-handlers'

type AnyObj = Record<string, unknown>

async function processImageTask(job: Job<TaskJobData>) {
  await reportTaskProgress(job, 5, { stage: 'received' })

  switch (job.data.type) {
    case TASK_TYPE.IMAGE_CHARACTER:
      return await handleCharacterImageTask(job)
    case TASK_TYPE.IMAGE_LOCATION:
      return await handleLocationImageTask(job)
    case TASK_TYPE.REGENERATE_GROUP: {
      const payload = (job.data.payload || {}) as AnyObj
      if (payload.type === 'character') {
        return await handleCharacterImageTask(job)
      }
      return await handleLocationImageTask(job)
    }
    case TASK_TYPE.MODIFY_ASSET_IMAGE:
      return await handleModifyAssetImageTask(job)
    case TASK_TYPE.ASSET_HUB_IMAGE:
      return await handleAssetHubImageTask(job)
    case TASK_TYPE.ASSET_HUB_MODIFY:
      return await handleAssetHubModifyTask(job)
    case TASK_TYPE.IMAGE_PANEL:
      return await handlePanelImageTask(job)
    case TASK_TYPE.PANEL_VARIANT:
      return await handlePanelVariantTask(job)
    default:
      throw new Error(`Unsupported image task type: ${job.data.type}`)
  }
}

// BullMQ Worker 版本（Web 模式）
export function createImageWorker() {
  // 桌面模式禁用 BullMQ Worker
  if (IS_DESKTOP_MODE) {
    console.warn('[ImageWorker] Desktop mode: BullMQ worker disabled')
    return null as unknown as Worker<TaskJobData>
  }

  return new Worker<TaskJobData>(
    QUEUE_NAME.IMAGE,
    async (job) => await withTaskLifecycle(job, async (taskJob) => {
      const workflowConcurrency = await getUserWorkflowConcurrencyConfig(taskJob.data.userId)
      return await withUserConcurrencyGate({
        scope: 'image',
        userId: taskJob.data.userId,
        limit: workflowConcurrency.image,
        run: async () => await processImageTask(taskJob),
      })
    }),
    {
      connection: queueRedis,
      concurrency: Number.parseInt(process.env.QUEUE_CONCURRENCY_IMAGE || '20', 10) || 20,
    },
  )
}

// 桌面模式处理函数
export async function processDesktopImageTask(data: TaskJobData): Promise<Record<string, unknown> | void> {
  const ctx = createTaskContext(data, QUEUE_NAME.IMAGE)
  return await withTaskLifecycleContext(ctx, async () => {
    const workflowConcurrency = await getUserWorkflowConcurrencyConfig(data.userId)
    return await withUserConcurrencyGate({
      scope: 'image',
      userId: data.userId,
      limit: Math.min(workflowConcurrency.image, getDesktopConcurrency('image')),
      run: async () => {
        // 创建 fake job 用于复用现有 handler
        const fakeJob = { data, queueName: QUEUE_NAME.IMAGE } as Job<TaskJobData>
        return await processImageTask(fakeJob)
      },
    })
  })
}
