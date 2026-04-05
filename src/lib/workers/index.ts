import 'dotenv/config'
import { logInfo as _ulogInfo, logError as _ulogError } from '@/lib/logging/core'
import { createImageWorker } from './image.worker'
import { createVideoWorker } from './video.worker'
import { createVoiceWorker } from './voice.worker'
import { createTextWorker } from './text.worker'
import { IS_DESKTOP_MODE } from '@/lib/task/queues'

// 桌面模式不启动 BullMQ Workers
if (IS_DESKTOP_MODE) {
  _ulogInfo('[Workers] Desktop mode: BullMQ workers disabled')
} else {
  const workers = [createImageWorker(), createVideoWorker(), createVoiceWorker(), createTextWorker()].filter(Boolean)

  _ulogInfo('[Workers] started:', workers.length)

  for (const worker of workers) {
    if (!worker) continue

    worker.on('ready', () => {
      _ulogInfo(`[Workers] ready: ${worker.name}`)
    })

    worker.on('error', (err) => {
      _ulogError(`[Workers] error: ${worker.name}`, err.message)
    })

    worker.on('failed', (job, err) => {
      _ulogError(`[Workers] job failed: ${worker.name}`, {
        jobId: job?.id,
        taskId: job?.data?.taskId,
        taskType: job?.data?.type,
        error: err.message,
      })
    })
  }

  async function shutdown(signal: string) {
    _ulogInfo(`[Workers] shutdown signal: ${signal}`)
    await Promise.all(workers.map(async (worker) => worker ? await worker.close() : Promise.resolve()))
    process.exit(0)
  }

  process.on('SIGINT', () => void shutdown('SIGINT'))
  process.on('SIGTERM', () => void shutdown('SIGTERM'))
}

// 导出桌面模式处理函数
export { processDesktopImageTask } from './image.worker'
export { processDesktopVideoTask } from './video.worker'
export { processDesktopVoiceTask } from './voice.worker'
export { processDesktopTextTask } from './text.worker'
