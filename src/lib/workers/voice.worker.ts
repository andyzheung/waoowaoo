import { Worker, type Job } from 'bullmq'
import { queueRedis } from '@/lib/redis'
import { generateVoiceLine } from '@/lib/voice/generate-voice-line'
import { QUEUE_NAME, IS_DESKTOP_MODE, getDesktopConcurrency } from '@/lib/task/queues'
import { TASK_TYPE, type TaskJobData } from '@/lib/task/types'
import { reportTaskProgress, reportTaskProgressContext, withTaskLifecycle, withTaskLifecycleContext, createTaskContext, type TaskJobContext } from './shared'
import { handleVoiceDesignTask } from './handlers/voice-design'

type AnyObj = Record<string, unknown>

async function handleVoiceLineTask(job: Job<TaskJobData>) {
  const payload = (job.data.payload || {}) as AnyObj
  const lineId = typeof payload.lineId === 'string' ? payload.lineId : job.data.targetId
  const episodeId = typeof payload.episodeId === 'string' ? payload.episodeId : job.data.episodeId
  const audioModel = typeof payload.audioModel === 'string' && payload.audioModel.trim()
    ? payload.audioModel.trim()
    : undefined
  if (!lineId) {
    throw new Error('VOICE_LINE task missing lineId')
  }
  if (!episodeId) {
    throw new Error('VOICE_LINE task missing episodeId')
  }

  await reportTaskProgress(job, 20, { stage: 'generate_voice_submit', lineId })

  const generated = await generateVoiceLine({
    projectId: job.data.projectId,
    episodeId,
    lineId,
    userId: job.data.userId,
    audioModel,
  })

  await reportTaskProgress(job, 95, { stage: 'generate_voice_persist', lineId })

  return generated
}

async function processVoiceTask(job: Job<TaskJobData>) {
  await reportTaskProgress(job, 5, { stage: 'received' })

  switch (job.data.type) {
    case TASK_TYPE.VOICE_LINE:
      return await handleVoiceLineTask(job)
    case TASK_TYPE.VOICE_DESIGN:
    case TASK_TYPE.ASSET_HUB_VOICE_DESIGN:
      return await handleVoiceDesignTask(job)
    default:
      throw new Error(`Unsupported voice task type: ${job.data.type}`)
  }
}

export function createVoiceWorker() {
  // 桌面模式禁用 BullMQ Worker
  if (IS_DESKTOP_MODE) {
    console.warn('[VoiceWorker] Desktop mode: BullMQ worker disabled')
    return null as unknown as Worker<TaskJobData>
  }

  return new Worker<TaskJobData>(
    QUEUE_NAME.VOICE,
    async (job) => await withTaskLifecycle(job, processVoiceTask),
    {
      connection: queueRedis,
      concurrency: Number.parseInt(process.env.QUEUE_CONCURRENCY_VOICE || '10', 10) || 10,
    },
  )
}

// 桌面模式处理函数
async function processVoiceTaskContext(ctx: TaskJobContext) {
  await reportTaskProgressContext(ctx, 5, { stage: 'received' })

  const data = ctx.data
  const payload = (data.payload || {}) as AnyObj

  switch (data.type) {
    case TASK_TYPE.VOICE_LINE: {
      const lineId = typeof payload.lineId === 'string' ? payload.lineId : data.targetId
      const episodeId = typeof payload.episodeId === 'string' ? payload.episodeId : data.episodeId
      const audioModel = typeof payload.audioModel === 'string' && payload.audioModel.trim()
        ? payload.audioModel.trim()
        : undefined
      if (!lineId) throw new Error('VOICE_LINE task missing lineId')
      if (!episodeId) throw new Error('VOICE_LINE task missing episodeId')

      await reportTaskProgressContext(ctx, 20, { stage: 'generate_voice_submit', lineId })

      const generated = await generateVoiceLine({
        projectId: data.projectId,
        episodeId,
        lineId,
        userId: data.userId,
        audioModel,
      })

      await reportTaskProgressContext(ctx, 95, { stage: 'generate_voice_persist', lineId })

      return generated
    }
    case TASK_TYPE.VOICE_DESIGN:
    case TASK_TYPE.ASSET_HUB_VOICE_DESIGN: {
      // 使用 fake job 来复用现有 handler
      const fakeJob = { data } as Job<TaskJobData>
      return await handleVoiceDesignTask(fakeJob)
    }
    default:
      throw new Error(`Unsupported voice task type: ${data.type}`)
  }
}

export async function processDesktopVoiceTask(data: TaskJobData): Promise<Record<string, unknown> | void> {
  const ctx = createTaskContext(data, QUEUE_NAME.VOICE)
  return await withTaskLifecycleContext(ctx, async () => await processVoiceTaskContext(ctx))
}
