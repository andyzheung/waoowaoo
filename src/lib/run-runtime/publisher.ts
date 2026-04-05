import { redis, IS_DESKTOP_MODE, desktopRedis } from '@/lib/redis'
import { appendRunEventWithSeq } from './service'
import type { RunEventInput } from './types'

const RUN_CHANNEL_PREFIX = 'run-events:project:'

export function getProjectRunChannel(projectId: string) {
  return `${RUN_CHANNEL_PREFIX}${projectId}`
}

async function publishToRunChannel(channel: string, message: string): Promise<void> {
  if (IS_DESKTOP_MODE) {
    await desktopRedis.publish(channel, message)
  } else {
    await redis.publish(channel, message)
  }
}

export async function publishRunEvent(input: RunEventInput) {
  const event = await appendRunEventWithSeq(input)
  const message = {
    id: event.id,
    type: 'run.event',
    runId: event.runId,
    projectId: event.projectId,
    userId: event.userId,
    seq: event.seq,
    eventType: event.eventType,
    stepKey: event.stepKey || null,
    attempt: event.attempt || null,
    lane: event.lane || null,
    payload: event.payload || null,
    ts: event.createdAt,
  }
  await publishToRunChannel(getProjectRunChannel(event.projectId), JSON.stringify(message))
  return message
}

