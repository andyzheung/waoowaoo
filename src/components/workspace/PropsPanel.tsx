'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { AppIcon } from '@/components/ui/icons'
import { useWorkspace } from './AppShell'
import styles from './PropsPanel.module.css'
import widgets from './PropsPanelWidgets.module.css'

// ---- PropsSection sub-component ----

interface PropsSectionProps {
  title: string
  defaultOpen?: boolean
  children: React.ReactNode
}

function PropsSection({ title, defaultOpen = true, children }: PropsSectionProps) {
  const [open, setOpen] = useState(defaultOpen)

  return (
    <div className={`${styles.section} ${open ? styles.sectionOpen : ''}`}>
      <button
        className={styles.sectionHeader}
        onClick={() => setOpen(prev => !prev)}
        aria-expanded={open}
      >
        <span className={styles.sectionTitle}>{title}</span>
        <span className={styles.sectionChevron}>
          <AppIcon name="chevronDown" className="w-3.5 h-3.5" />
        </span>
      </button>
      {open && <div className={styles.sectionBody}>{children}</div>}
    </div>
  )
}

// ---- Field helpers ----

function FieldGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className={widgets.fieldGroup}>
      <label className={widgets.fieldLabel}>{label}</label>
      {children}
    </div>
  )
}

// ---- PropsPanel ----

interface PropsPanelProps {
  className?: string
  title?: string
  children?: React.ReactNode
}

export default function PropsPanel({ className, title, children }: PropsPanelProps) {
  const t = useTranslations('workspace')
  const { togglePropsPanel } = useWorkspace()

  return (
    <div className={`${styles.panel} ${className || ''}`}>
      {/* Header */}
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <span className={styles.headerDot} />
          <span className={styles.title}>{title || t('props.title')}</span>
        </div>
        <div className={styles.headerActions}>
          <button className={styles.closeBtn} onClick={togglePropsPanel} title={t('props.close')}>
            <AppIcon name="close" className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className={styles.content}>
        {children || (
          <>
            {/* Character Section */}
            <PropsSection title="角色" defaultOpen={true}>
              <FieldGroup label="角色名称">
                <select className={widgets.select} defaultValue="">
                  <option value="" disabled>选择角色...</option>
                </select>
              </FieldGroup>
            </PropsSection>

            {/* Scene Section */}
            <PropsSection title="场景" defaultOpen={true}>
              <FieldGroup label="场景描述">
                <select className={widgets.select} defaultValue="">
                  <option value="" disabled>选择场景...</option>
                </select>
              </FieldGroup>
              <FieldGroup label="画面比例">
                <div className={widgets.aspectGroup}>
                  <button className={`${widgets.aspectBtn} ${widgets.aspectBtnActive}`}>16:9</button>
                  <button className={widgets.aspectBtn}>4:3</button>
                  <button className={widgets.aspectBtn}>1:1</button>
                  <button className={widgets.aspectBtn}>9:16</button>
                </div>
              </FieldGroup>
            </PropsSection>

            {/* Prompt Section */}
            <PropsSection title="提示词" defaultOpen={false}>
              <FieldGroup label="正向提示词">
                <textarea
                  className={widgets.textarea}
                  placeholder="描述画面内容、风格、氛围..."
                  rows={4}
                />
              </FieldGroup>
              <FieldGroup label="负向提示词">
                <textarea
                  className={widgets.textarea}
                  placeholder="不希望出现的元素..."
                  rows={3}
                />
              </FieldGroup>
            </PropsSection>

            {/* Generate Button */}
            <button className={widgets.generateBtn}>
              <AppIcon name="sparkles" />
              生成画面
            </button>
          </>
        )}
      </div>
    </div>
  )
}
