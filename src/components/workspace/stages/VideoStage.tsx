'use client'

import React, { useState } from 'react'
import { AppIcon } from '@/components/ui/icons'
import styles from './VideoStage.module.css'

export interface VideoStageProps {
  totalShots?: number
  completedShots?: number
  onGenerateAll?: () => void
  onDownloadAll?: () => void
  onCompose?: () => void
  onGoToVoice?: () => void
  className?: string
}

export default function VideoStage({
  totalShots = 7,
  completedShots = 3,
  onGenerateAll,
  onDownloadAll,
  onCompose,
  onGoToVoice,
  className,
}: VideoStageProps) {
  const pendingShots = totalShots - completedShots
  const totalLines = 8
  const generatedLines = 3

  const [includeVoice, setIncludeVoice] = useState(true)
  const [addSubtitles, setAddSubtitles] = useState(true)
  const [format, setFormat] = useState('MP4 1080p')

  return (
    <div className={[styles.videoStage, className].filter(Boolean).join(' ')}>
      <Toolbar
        totalShots={totalShots}
        completedShots={completedShots}
        onGenerateAll={onGenerateAll}
        onDownloadAll={onDownloadAll}
      />
      <DubbingNotice
        totalLines={totalLines}
        generatedLines={generatedLines}
        onGoToVoice={onGoToVoice}
      />
      <div className={styles.videoScrollArea} id="videoScrollArea">
        <MockVideoCards count={totalShots} completedCount={completedShots} />
      </div>
      <SynthesisBar
        totalShots={totalShots}
        completedShots={completedShots}
        pendingShots={pendingShots}
        includeVoice={includeVoice}
        addSubtitles={addSubtitles}
        format={format}
        onIncludeVoiceChange={setIncludeVoice}
        onAddSubtitlesChange={setAddSubtitles}
        onFormatChange={setFormat}
        onCompose={onCompose}
      />
    </div>
  )
}

interface ToolbarProps {
  totalShots: number
  completedShots: number
  onGenerateAll?: () => void
  onDownloadAll?: () => void
}

function Toolbar({ totalShots, completedShots, onGenerateAll, onDownloadAll }: ToolbarProps) {
  return (
    <div className={styles.videoToolbar}>
      <span className={styles.videoToolbarTitle}>成片生成</span>
      <span className={styles.videoToolbarMeta}>
        共 {totalShots} 个镜头 · {completedShots} 个已完成
      </span>
      <button className={[styles.videoToolbarBtn, styles.videoToolbarBtnPrimary].join(' ')} onClick={onGenerateAll}>
        <AppIcon name="play" size={12} />
        生成所有视频
      </button>
      <button className={[styles.videoToolbarBtn, styles.videoToolbarBtnSecondary].join(' ')} onClick={onDownloadAll}>
        <AppIcon name="download" size={12} />
        下载全部
      </button>
    </div>
  )
}

interface DubbingNoticeProps {
  totalLines: number
  generatedLines: number
  onGoToVoice?: () => void
}

function DubbingNotice({ totalLines, generatedLines, onGoToVoice }: DubbingNoticeProps) {
  return (
    <div className={styles.videoDubbingNotice}>
      <AppIcon name="mic" size={13} />
      台词配音：共 {totalLines} 条台词，{generatedLines} 条已生成
      <span className={styles.videoDubbingNoticeLink} onClick={onGoToVoice}>
        前往配音 →
      </span>
    </div>
  )
}

function MockVideoCards({ count, completedCount }: { count: number; completedCount: number }) {
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const isDone = i < completedCount
        const badgeCls = [styles.videoStatusBadge, isDone ? '' : styles.videoStatusBadgePending].filter(Boolean).join(' ')
        return (
          <div key={i} className={styles.videoCard}>
            <div className={styles.videoCardThumb}>
              <div className={styles.videoCardThumbBg} style={{ background: `hsl(${220 + i * 15},20%,14%)` }} />
              {isDone
                ? <button className={styles.videoPlayBtn}><AppIcon name="play" size={14} /></button>
                : <div className={styles.videoCardGeneratingOverlay}><div className={styles.videoCardGeneratingSpinner} />生成中...</div>
              }
              <button className={styles.videoCardRegenBtn}><AppIcon name="refresh" size={12} /></button>
            </div>
            <div className={styles.videoCardStatus}>
              <span className={badgeCls}>
                {isDone ? <><span className={styles.videoStatusDot} />已完成</> : <>待生成</>}
              </span>
            </div>
            <span className={styles.videoCardShotType}>镜头 {i + 1}</span>
            <p className={styles.videoCardPrompt}>场景描述占位文字，描述镜头内容与视觉风格。</p>
          </div>
        )
      })}
    </>
  )
}

interface SynthesisBarProps {
  totalShots: number
  completedShots: number
  pendingShots: number
  includeVoice: boolean
  addSubtitles: boolean
  format: string
  onIncludeVoiceChange: (v: boolean) => void
  onAddSubtitlesChange: (v: boolean) => void
  onFormatChange: (v: string) => void
  onCompose?: () => void
}

function SynthesisBar({
  totalShots, completedShots, pendingShots,
  includeVoice, addSubtitles, format,
  onIncludeVoiceChange, onAddSubtitlesChange, onFormatChange,
  onCompose,
}: SynthesisBarProps) {
  return (
    <div className={styles.videoSynthesisBar}>
      <div className={styles.videoSynthesisStats}>
        <span><span className={styles.videoSynthesisStatNum}>{totalShots}</span> 个镜头</span>
        <span className={styles.videoSynthesisDivider} />
        <span><span className={[styles.videoSynthesisStatNum, styles.done].join(' ')}>{completedShots}</span> 个已完成</span>
        <span className={styles.videoSynthesisDivider} />
        <span><span className={[styles.videoSynthesisStatNum, styles.pending].join(' ')}>{pendingShots}</span> 个待生成</span>
      </div>
      <div className={styles.videoSynthesisOptions}>
        <label className={styles.videoSynthesisCheck}>
          <input type="checkbox" checked={includeVoice} onChange={e => onIncludeVoiceChange(e.target.checked)} />
          包含配音
        </label>
        <label className={styles.videoSynthesisCheck}>
          <input type="checkbox" checked={addSubtitles} onChange={e => onAddSubtitlesChange(e.target.checked)} />
          添加字幕
        </label>
        <select
          className={styles.videoSynthesisFormat}
          value={format}
          onChange={e => onFormatChange(e.target.value)}
        >
          <option>MP4 1080p</option>
          <option>MP4 4K</option>
        </select>
      </div>
      <button className={styles.videoComposeBtn} onClick={onCompose}>
        <AppIcon name="film" size={14} />
        合成成片
      </button>
    </div>
  )
}
