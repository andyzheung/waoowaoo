'use client'
import { AppIcon } from '@/components/ui/icons'
import { ModelCapabilityDropdown } from '@/components/ui/config-modals/ModelCapabilityDropdown'

export interface ModelSetupPromptProps {
  t: (key: string) => string
  tc: (key: string) => string
  onConfigureNow: () => void
  onGoProfile: () => void
  isModalOpen: boolean
  onCloseModal: () => void
  userModelsQuery: { isLoading: boolean }
  llmModelOptions: Parameters<typeof ModelCapabilityDropdown>[0]['models']
  analysisModelDraft: string
  setAnalysisModelDraft: (v: string) => void
  modelSetupSaving: boolean
  onSave: () => void
}

export default function ModelSetupPrompt({
  t, tc, onConfigureNow, onGoProfile,
  isModalOpen, onCloseModal,
  userModelsQuery, llmModelOptions, analysisModelDraft, setAnalysisModelDraft,
  modelSetupSaving, onSave,
}: ModelSetupPromptProps) {
  return (
    <div className="glass-surface p-8 max-w-2xl mx-auto">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 rounded-lg bg-[var(--glass-tone-warning-bg)] text-[var(--glass-tone-warning-fg)] flex items-center justify-center shrink-0">
          <AppIcon name="alert" className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-semibold text-[var(--glass-text-primary)] mb-2">{t('modelSetup.title')}</h2>
          <p className="text-[var(--glass-text-secondary)] mb-5">{t('modelSetup.description')}</p>
          <div className="flex flex-wrap gap-3">
            <button onClick={onConfigureNow} className="glass-btn-base glass-btn-primary px-4 py-2">
              {t('modelSetup.configureNow')}
            </button>
            <button onClick={onGoProfile} className="glass-btn-base glass-btn-secondary px-4 py-2">
              {t('modelSetup.goProfile')}
            </button>
          </div>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 glass-overlay flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="glass-surface-modal p-6 w-full max-w-xl mx-4">
            <h3 className="text-xl font-bold text-[var(--glass-text-primary)] mb-2">{t('modelSetup.modalTitle')}</h3>
            <p className="text-sm text-[var(--glass-text-secondary)] mb-5">{t('modelSetup.modalDescription')}</p>
            <div className="mb-6">
              <label className="glass-field-label block mb-2">{t('modelSetup.selectModelLabel')}</label>
              {userModelsQuery.isLoading ? (
                <div className="text-sm text-[var(--glass-text-tertiary)]">{tc('loading')}</div>
              ) : llmModelOptions.length === 0 ? (
                <div className="text-sm text-[var(--glass-tone-warning-fg)]">{t('modelSetup.noModelOptions')}</div>
              ) : (
                <ModelCapabilityDropdown
                  models={llmModelOptions}
                  value={analysisModelDraft || undefined}
                  onModelChange={setAnalysisModelDraft}
                  capabilityFields={[]}
                  capabilityOverrides={{}}
                  onCapabilityChange={(field, rawValue, sample) => { void field; void rawValue; void sample }}
                  placeholder={t('modelSetup.selectModelPlaceholder')}
                />
              )}
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button" onClick={onCloseModal}
                className="glass-btn-base glass-btn-secondary px-4 py-2"
                disabled={modelSetupSaving}
              >
                {tc('cancel')}
              </button>
              <button
                type="button" onClick={onSave}
                className="glass-btn-base glass-btn-primary px-4 py-2 disabled:opacity-50"
                disabled={modelSetupSaving || llmModelOptions.length === 0 || !analysisModelDraft.trim()}
              >
                {modelSetupSaving ? tc('loading') : tc('save')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
