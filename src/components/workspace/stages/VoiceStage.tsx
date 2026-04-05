'use client'

import React, { useState } from 'react'
import { AppIcon } from '@/components/ui/icons'
import styles from './VoiceStage.module.css'

export interface VoiceStageProps {
  totalLines?: number
  generatedLines?: number
  onGenerateAll?: () => void
  children?: React.ReactNode
  className?: string
}

const EMOTIONS = ['平静', '激动', '悲伤', '愤怒'] as const
type Emotion = typeof EMOTIONS[number]

const VOICE_MODELS = ['CosyVoice 2.0', 'MiniMax Speech'] as const

export default function VoiceStage({
  totalLines = 8,
  generatedLines = 3,
  onGenerateAll,
  children,
  className,
}: VoiceStageProps) {
  return (
    <div className={[styles.voiceStage, className].filter(Boolean).join(' ')}>
      <VoiceLeft totalLines={totalLines} generatedLines={generatedLines}>
        {children}
      </VoiceLeft>
      <VoiceRight onGenerateAll={onGenerateAll} />
    </div>
  )
}

interface VoiceLeftProps {
  totalLines: number
  generatedLines: number
  children?: React.ReactNode
}

function VoiceLeft({ totalLines, generatedLines, children }: VoiceLeftProps) {
  return (
    <div className={styles.voiceLeft}>
      <div className={styles.voicePanelHeader}>
        <span className={styles.voicePanelTitle}>台词配音</span>
        <span className={styles.voicePanelMeta}>
          {totalLines} 条台词 · {generatedLines} 条已生成
        </span>
      </div>
      <div className={styles.voiceList}>
        {children ?? <MockVoiceLines total={totalLines} generated={generatedLines} />}
      </div>
    </div>
  )
}

interface MockVoiceLinesProps {
  total: number
  generated: number
}

const MOCK_CHARS = [
  { name: '旁白', color: '#6366f1' },
  { name: '主角', color: '#22c55e' },
  { name: '配角', color: '#a855f7' },
]
const MOCK_TEXTS = [
  '在遥远的星球上，一段传奇就此展开。',
  '我们必须在日落前找到那把钥匙。',
  '没有什么是不可能的，只要你足够相信。',
  '风从东方吹来，带着古老的气息。',
  '他转过身，眼神中充满了坚定。',
  '这一刻，时间仿佛静止了。',
  '记住，我们是为了同一个目标而战。',
  '未来的路还很长，但我们并不孤单。',
]

function MockVoiceLines({ total, generated }: MockVoiceLinesProps) {
  return (
    <>
      {Array.from({ length: total }).map((_, i) => {
        const isDone = i < generated
        const char = MOCK_CHARS[i % MOCK_CHARS.length]
        return (
          <div
            key={i}
            className={[styles.voiceLine, isDone ? styles.voiceLineGenerated : ''].filter(Boolean).join(' ')}
          >
            <span className={styles.voiceLineIdx}>{i + 1}</span>
            <div
              className={styles.voiceLineAvatar}
              style={{ background: char.color }}
            >
              {char.name[0]}
            </div>
            <span className={styles.voiceLineChar}>{char.name}</span>
            <span className={styles.voiceLineText}>{MOCK_TEXTS[i % MOCK_TEXTS.length]}</span>
            {isDone && (
              <button className={styles.voicePlayBtn}>
                <AppIcon name="play" size={11} />
              </button>
            )}
            {isDone && <span className={styles.voiceLineDuration}>2.3s</span>}
            <span className={[styles.voiceGenDot, isDone ? '' : styles.voiceGenDotPending].filter(Boolean).join(' ')} />
          </div>
        )
      })}
    </>
  )
}

interface VoiceRightProps {
  onGenerateAll?: () => void
}

function VoiceRight({ onGenerateAll }: VoiceRightProps) {
  const [model, setModel] = useState<string>(VOICE_MODELS[0])
  const [speed, setSpeed] = useState(100)
  const [volume, setVolume] = useState(80)
  const [emotion, setEmotion] = useState<Emotion>('平静')

  return (
    <div className={styles.voiceRight}>
      <div className={styles.voiceSettingsTitle}>配音设置</div>

      <div className={styles.voiceSettingGroup}>
        <label className={styles.voiceSettingLabel}>配音模型</label>
        <select
          className={styles.voiceModelSelect}
          value={model}
          onChange={e => setModel(e.target.value)}
        >
          {VOICE_MODELS.map(m => <option key={m}>{m}</option>)}
        </select>
      </div>

      <div className={styles.voiceSettingGroup}>
        <label className={styles.voiceSettingLabel}>语速</label>
        <div className={styles.voiceSliderRow}>
          <input
            type="range"
            min={50}
            max={200}
            value={speed}
            onChange={e => setSpeed(Number(e.target.value))}
          />
          <span className={styles.voiceSliderVal}>{(speed / 100).toFixed(1)}x</span>
        </div>
      </div>

      <div className={styles.voiceSettingGroup}>
        <label className={styles.voiceSettingLabel}>音量</label>
        <div className={styles.voiceSliderRow}>
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={e => setVolume(Number(e.target.value))}
          />
          <span className={styles.voiceSliderVal}>{volume}%</span>
        </div>
      </div>

      <div className={styles.voiceSettingGroup}>
        <label className={styles.voiceSettingLabel}>情感</label>
        <div className={styles.voiceEmotionTags}>
          {EMOTIONS.map(tag => (
            <button
              key={tag}
              className={[styles.voiceEmotionTag, emotion === tag ? styles.voiceEmotionTagActive : ''].filter(Boolean).join(' ')}
              onClick={() => setEmotion(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <button className={styles.voiceGenerateBtn} onClick={onGenerateAll}>
        <AppIcon name="mic" size={13} />
        生成全部配音
      </button>
    </div>
  )
}
