<template>
  <dialog
    ref="dialog"
    class="extractor-overlay"
    :aria-label="t('studio.extractor.aria')"
    @click.stop="onDialogClick"
    @cancel.prevent="close"
    @keydown.stop
    @change.stop
    @pointerdown.stop
    @pointerup.stop
    @pointercancel.stop
  >
    <section class="extractor-dialog">
      <header class="extractor-header">
        <div>
          <h2>{{ t('studio.extractor.title') }}</h2>
        </div>
        <button type="button" class="extractor-close" autofocus :aria-label="t('studio.extractor.close')" @click="close" :title="t('studio.extractor.close')">×</button>
      </header>

      <div ref="body" class="extractor-body" :class="{ loaded: selectedFile || loadingSample }">
        <div class="extractor-upload">
          <label
            class="drop-zone"
            tabindex="0"
            role="button"
            @keydown.enter.prevent="triggerUpload"
            @keydown.space.prevent="triggerUpload"
            :class="{ filled: sourceUrl, dragging: isDraggingOver }"
            @dragenter.prevent="handleDragEnter"
            @dragover.prevent="handleDragOver"
            @dragleave.prevent="handleDragLeave"
            @drop.prevent="handleDrop"
          >
            <input ref="uploadInput" type="file" accept="image/*" @change="handleFileChange" />
            <span class="drop-mark">取</span>
            <strong>{{ selectedFile ? selectedFile.name : t('studio.extractor.drop') }}</strong>
            <small>{{ t('studio.extractor.support') }}</small>
            <span class="drop-hint">{{ t('studio.extractor.dropHint') }}</span>
          </label>

          <div v-if="sourceUrl" ref="sourcePanel" class="source-card" tabindex="-1">
            <div class="preview-title">
              <span>{{ t('studio.extractor.sourcePreview') }}</span>
              <small>{{ sourceSize || t('studio.extractor.waitingUpload') }}</small>
            </div>
            <ImageCropper :key="sourceUrl" :source="sourceUrl" @crop="changeCrop" @pale-red-area="changePaleRedArea" />
            <button type="button" class="mobile-jump" @click="focusResult">
              {{ t('studio.extractor.viewResult') }}
            </button>
          </div>
        </div>

        <div class="extractor-controls">
          <div ref="resultPanel" class="result-panel" role="region" :aria-label="t('studio.extractor.resultTitle')" tabindex="-1" :aria-busy="isProcessing || loadingSample">
            <div class="preview-title">
              <span>{{ t('studio.extractor.resultTitle') }}</span>
              <small v-if="resultUrl">{{ isProcessing ? t('studio.extractor.processing') : resultMeta }}</small>
            </div>
            <div class="result-preview">
              <ExtractRetouch
                v-if="resultUrl"
                :key="retouchRevision"
                :source="resultUrl"
                :white="!transparentBackground"
                @update="retouchedUrl = $event"
                @error="previewFailed"
              />
              <div v-else class="empty-result" role="status">
                {{ statusText }}
                <button v-if="sampleFailed" type="button" class="extractor-secondary" @click="loadSample">
                  {{ t('studio.extractor.retry') }}
                </button>
              </div>
            </div>
            <div v-if="resultUrl" class="download-row">
              <button type="button" class="extractor-primary" :disabled="!canUseResult" @click="downloadPng">
                {{ t('studio.extractor.download') }}
              </button>
              <p role="status">{{ downloadError || t('studio.extractor.downloadHint') }}</p>
            </div>
          </div>
          <div v-if="selectedFile" class="preview-actions">
            <button type="button" class="mobile-jump" @click="sourcePanel?.focus()">{{ t('studio.extractor.crop') }}</button>
            <button type="button" @click="triggerUpload">{{ t('studio.extractor.reupload') }}</button>
            <button type="button" :disabled="!resultUrl" @click="clearResult">{{ t('studio.extractor.clear') }}</button>
          </div>

          <details v-if="selectedFile" class="advanced" @toggle="revealSettings">
            <summary>{{ t('studio.extractor.advanced') }}</summary>
            <section class="settings-card">
              <div class="settings-title">
                <span>{{ t('studio.extractor.parameters') }}</span>
                <small v-if="resultUrl">{{ isProcessing ? t('studio.extractor.processing') : resultUrl ? t('studio.extractor.autoPreviewed') : '' }}</small>
              </div>

              <div class="control-row">
                <label for="extract-threshold">
                  <span>{{ t('studio.extractor.retainRange') }}</span>
                  <strong>{{ threshold }}</strong>
                </label>
                <input id="extract-threshold" v-model.number="threshold" type="range" min="0" max="100" step="1" @input="scheduleProcess" />
              </div>

              <div class="control-row">
                <label for="extract-cleanup">
                  <span>{{ t('studio.extractor.cleanup') }}</span>
                  <strong>{{ cleanup }}</strong>
                </label>
                <input id="extract-cleanup" v-model.number="cleanup" type="range" min="0" max="4" step="1" @input="scheduleProcess" />
              </div>

              <label class="color-row">
                <span>{{ t('studio.extractor.outputColor') }}</span>
                <input v-model="targetColor" type="color" @input="scheduleProcess" />
              </label>
            </section>

            <div class="toggle-grid">
              <label>
                <input v-model="transparentBackground" type="checkbox" />
                <span>{{ t('studio.extractor.transparent') }}</span>
              </label>
              <label>
                <input v-model="edgeEnhance" type="checkbox" @change="scheduleProcess" />
                <span>{{ t('studio.extractor.enhance') }}</span>
              </label>
              <label>
                <input v-model="preserveShading" type="checkbox" @change="scheduleProcess" />
                <span>{{ t('studio.extractor.preserveTones') }}</span>
              </label>
            </div>
          </details>
        </div>
      </div>

      <footer class="extractor-footer">
        <p id="replace-message">{{ t('studio.extractor.replaceHint') }}</p>
        <div>
          <button type="button" class="extractor-secondary" @click="close">{{ t('studio.extractor.cancel') }}</button>
          <button type="button" class="extractor-secondary edit-canvas" aria-describedby="replace-message" :disabled="!canUseResult" @click="addToCanvas">
            {{ t('studio.extractor.replaceCanvas') }}
          </button>
        </div>
      </footer>
    </section>
  </dialog>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { extractStampFromFile, type ExtractStampResult } from '../../utils/extractStampImage'
import { downloadStampImage } from '../../utils/exportImage'
import ImageCropper from './ImageCropper.vue'
import ExtractRetouch from './ExtractRetouch.vue'
import type { StampCrop } from '../../utils/extractStampImage'
import { DEFAULT_STAMP_RED } from '../../Constants'

const props = defineProps<{
  primaryColor: string
  sample?: boolean
}>()

const { t } = useI18n()

const emit = defineEmits<{
  (e: 'close'): void
  (e: 'add-image', payload: ExtractStampResult): void
}>()

const dialog = ref<HTMLDialogElement>()
const body = ref<HTMLElement>()
const sourcePanel = ref<HTMLElement>()
const resultPanel = ref<HTMLElement>()
const loadingSample = ref(false)
const sampleFailed = ref(false)
const downloadError = ref('')
let sampleRequest: AbortController | undefined
const selectedFile = ref<File | null>(null)
const uploadInput = ref<HTMLInputElement | null>(null)
const sourceUrl = ref('')
const sourceWidth = ref(0)
const sourceHeight = ref(0)
const result = ref<ExtractStampResult | null>(null)
const errorMessage = ref('')
const isProcessing = ref(false)
const threshold = ref(68)
const cleanup = ref(2)
const targetColor = ref(DEFAULT_STAMP_RED)
const transparentBackground = ref(true)
const preserveShading = ref(true)
const edgeEnhance = ref(true)
const isDraggingOver = ref(false)
let processTimer = 0
let isDisposed = false
let processRevision = 0
const crop = ref<StampCrop>()
const paleRedArea = ref<StampCrop>()
const changePaleRedArea = (value: StampCrop | undefined) => { paleRedArea.value = value; scheduleProcess() }
const retouchedUrl = ref('')
const retouchRevision = ref(0)
const changeCrop = (value: StampCrop | undefined) => { crop.value = value; scheduleProcess() }

const sourceSize = computed(() => (
  sourceWidth.value && sourceHeight.value ? `${sourceWidth.value} x ${sourceHeight.value}px` : ''
))

const resultUrl = computed(() => result.value?.dataUrl || '')

const resultMeta = computed(() => {
  if (!result.value) return ''
  const ratio = result.value.totalPixels
    ? Math.round((result.value.redPixels / result.value.totalPixels) * 1000) / 10
    : 0
  return t('studio.extractor.resultMeta', {
    width: result.value.width,
    height: result.value.height,
    ratio
  })
})

const statusText = computed(() => {
  if (loadingSample.value) return t('studio.extractor.sampleLoading')
  if (sampleFailed.value) return t('studio.extractor.sampleFailed')
  if (isProcessing.value) return t('studio.extractor.processing')
  if (errorMessage.value) return errorMessage.value
  return t('studio.extractor.readyHint')
})

const canUseResult = computed(() => !!resultUrl.value && !!retouchedUrl.value && !isProcessing.value)

const focusResult = () => {
  if (body.value) body.value.scrollTop = 0
  resultPanel.value?.focus({ preventScroll: true })
}

const revealSettings = (event: Event) => {
  const details = event.currentTarget as HTMLDetailsElement
  if (details.open) details.scrollIntoView({ block: 'nearest' })
}

const downloadPng = async () => {
  if (!canUseResult.value) return
  downloadError.value = ''
  try {
    // Only addToCanvas may composite onto white. Retouch publishes transparent pixels.
    const name = selectedFile.value?.name.replace(/\.[^.]+$/, '') || 'stamp'
    await downloadStampImage(retouchedUrl.value, 'png', name + '-transparent')
  } catch {
    downloadError.value = t('studio.extractor.downloadFailed')
  }
}

const previewFailed = () => {
  clearResult()
  errorMessage.value = t('studio.extractor.failed')
}

watch(
  () => props.primaryColor,
  (value) => {
    if (!targetColor.value && value) {
      targetColor.value = value
    }
  }
)

const cleanupResources = () => {
  isDisposed = true
  sampleRequest?.abort()
  dialog.value?.close()
  window.clearTimeout(processTimer)
  processTimer = 0
  if (sourceUrl.value) {
    URL.revokeObjectURL(sourceUrl.value)
    sourceUrl.value = ''
  }
}

const close = () => emit('close')

const onDialogClick = (event: MouseEvent) => {
  if (event.target === dialog.value) close()
}

const process = async () => {
  if (!selectedFile.value || isDisposed) return

  const revision = ++processRevision
  downloadError.value = ''
  isProcessing.value = true
  errorMessage.value = ''
  retouchedUrl.value = ''

  try {
    const nextResult = await extractStampFromFile(selectedFile.value, {
      crop: crop.value,
      paleRedArea: paleRedArea.value,
      threshold: threshold.value,
      cleanup: cleanup.value,
      targetColor: targetColor.value,
      transparentBackground: true,
      preserveShading: preserveShading.value,
      edgeEnhance: edgeEnhance.value
    })
    if (isDisposed || revision !== processRevision) return
    result.value = nextResult
    retouchRevision.value++
  } catch (error) {
    if (isDisposed || revision !== processRevision) return
    result.value = null
    errorMessage.value = error instanceof Error && error.message.includes('红色印章')
      ? t('studio.extractor.noRedArea')
      : t('studio.extractor.failed')
  } finally {
    if (!isDisposed && revision === processRevision) {
      isProcessing.value = false
    }
  }
}

const scheduleProcess = () => {
  if (isDisposed || !selectedFile.value) return
  processRevision++
  isProcessing.value = true
  window.clearTimeout(processTimer)
  processTimer = window.setTimeout(() => {
    void process()
  }, 180)
}

const cancelSample = () => {
  sampleRequest?.abort()
  sampleRequest = undefined
  loadingSample.value = false
  sampleFailed.value = false
}

const applyFile = async (file: File) => {
  cancelSample()
  clearResult()
  if (!file.type.startsWith('image/')) {
    errorMessage.value = t('studio.extractor.chooseImage')
    return
  }

  const revision = processRevision
  isProcessing.value = true
  crop.value = undefined
  paleRedArea.value = undefined
  selectedFile.value = file
  if (sourceUrl.value) URL.revokeObjectURL(sourceUrl.value)
  sourceUrl.value = URL.createObjectURL(file)
  sourceWidth.value = sourceHeight.value = 0
  try {
    const bitmap = await createImageBitmap(file)
    if (revision === processRevision && !isDisposed) {
      sourceWidth.value = bitmap.width
      sourceHeight.value = bitmap.height
    }
    bitmap.close()
  } catch {
    // Let the extractor report a localized decoding error.
  }
  if (revision !== processRevision || isDisposed) return
  focusResult()
  await process()
}

const loadSample = async () => {
  cancelSample()
  const request = new AbortController()
  sampleRequest = request
  loadingSample.value = true
  try {
    const response = await fetch('/media/stamp-sample.webp', { signal: request.signal })
    if (!response.ok) throw new Error('Sample unavailable')
    const blob = await response.blob()
    if (request.signal.aborted || isDisposed) return
    if (blob.type !== 'image/webp') throw new Error('Invalid sample')
    sampleRequest = undefined
    await applyFile(new File([blob], t('studio.extractor.sampleName'), { type: blob.type }))
  } catch {
    if (request.signal.aborted || isDisposed) return
    loadingSample.value = false
    sampleFailed.value = true
  }
}

onMounted(() => {
  dialog.value?.showModal()
  if (props.sample) void loadSample()
})

const handleFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  await applyFile(file)
  input.value = ''
}

const triggerUpload = () => {
  uploadInput.value?.click()
}

const clearResult = () => {
  processRevision++
  window.clearTimeout(processTimer)
  isProcessing.value = false
  retouchedUrl.value = ''
  result.value = null
  errorMessage.value = ''
}

const handleDragEnter = () => {
  isDraggingOver.value = true
}

const handleDragOver = () => {
  isDraggingOver.value = true
}

const handleDragLeave = (event: DragEvent) => {
  const current = event.currentTarget as HTMLElement
  const related = event.relatedTarget as Node | null
  if (!related || !current.contains(related)) {
    isDraggingOver.value = false
  }
}

const handleDrop = async (event: DragEvent) => {
  isDraggingOver.value = false
  const file = Array.from(event.dataTransfer?.files || []).find(item => item.type.startsWith('image/'))
  if (!file) {
    cancelSample()
    clearResult()
    errorMessage.value = t('studio.extractor.noImage')
    return
  }
  await applyFile(file)
}

const addToCanvas = async () => {
  if (!result.value || isProcessing.value || !retouchedUrl.value) return
  let dataUrl = retouchedUrl.value
  if (!transparentBackground.value) {
    const revision = processRevision
    const image = new Image(); image.src = dataUrl; await image.decode()
    if (isDisposed || revision !== processRevision || !result.value || retouchedUrl.value !== dataUrl) return
    const canvas = document.createElement('canvas'); canvas.width = image.naturalWidth; canvas.height = image.naturalHeight
    const ctx = canvas.getContext('2d')!
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.drawImage(image, 0, 0)
    dataUrl = canvas.toDataURL('image/png')
  }
  emit('add-image', { ...result.value, dataUrl })
  close()
}

onBeforeUnmount(cleanupResources)
</script>

<style scoped>
.drop-zone.filled { min-height: 54px; padding: 10px; }
.drop-zone.filled small, .drop-zone.filled .drop-mark, .drop-zone.filled .drop-hint { display: none; }
:global(body:has(.extractor-overlay[open])) { overflow: hidden; }
.extractor-overlay::backdrop { background: rgba(32, 37, 34, 0.48); backdrop-filter: blur(6px); }
.extractor-overlay, .extractor-overlay * { box-sizing: border-box; }
.extractor-overlay :focus-visible { outline: 2px solid var(--studio-tool-blue); outline-offset: 2px; }
.extractor-overlay [tabindex="-1"]:focus { outline: none; }

.extractor-overlay[open] {
  position: fixed;
  width: 100%;
  height: 100dvh;
  max-width: none;
  max-height: none;
  margin: 0;
  border: 0;
  background: transparent;
  color: var(--studio-ink);
  overflow: hidden;
  inset: 0;
  z-index: 2300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 12px;
}

.extractor-dialog {
  width: min(1080px, 96vw);
  max-height: min(850px, 100%);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border: 1px solid var(--studio-line-strong);
  border-radius: 14px;
  background: #f4f5f1;
  box-shadow: 0 28px 70px rgba(32, 37, 34, 0.28);
}

.extractor-header,
.extractor-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 18px;
  background: var(--studio-panel);
}

.extractor-header {
  border-bottom: 1px solid var(--studio-line);
}

.extractor-header h2 {
  margin: 0;
  color: var(--studio-ink);
  font-size: 18px;
  line-height: 1.25;
}

.panel-eyebrow {
  display: block;
  margin-bottom: 2px;
  color: var(--studio-muted);
  font-size: 10px;
  line-height: 1.3;
  text-transform: uppercase;
}

.extractor-close {
  width: 40px;
  min-width: 40px;
  height: 40px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: #eef1eb;
  color: var(--studio-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  line-height: 1;
  appearance: none;
  transition: background 0.2s, color 0.2s, transform 0.2s;
}

.extractor-close:hover {
  background: #f7eeee;
  color: var(--studio-ui-red);
  transform: rotate(90deg);
}

.extractor-body {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  align-items: start;
  overscroll-behavior: contain;
  gap: 16px;
  min-height: 0;
  padding: 16px;
  overflow: auto;
}

.extractor-upload,
.extractor-controls {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.drop-zone {
  min-height: 236px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 20px;
  border: 1px dashed var(--studio-line-strong);
  border-radius: 10px;
  background: linear-gradient(180deg, #fffefa, #f7f8f3);
  color: var(--studio-ink);
  cursor: pointer;
  text-align: center;
  transition: border-color 0.2s, background 0.2s, box-shadow 0.2s, transform 0.2s;
}

.drop-zone:hover,
.drop-zone.filled,
.drop-zone.dragging {
  border-color: var(--studio-ui-red);
  background: #fff8f6;
  box-shadow: inset 0 0 0 1px rgba(163, 58, 50, 0.06), var(--studio-shadow-panel);
}

.drop-zone.dragging {
  border-style: solid;
  transform: translateY(-1px);
}

.drop-zone input {
  display: none;
}

.drop-mark {
  width: 46px;
  height: 46px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 10px;
  background: #f7eeee;
  color: var(--studio-ui-red);
  font-weight: 800;
  font-size: 18px;
}

.drop-zone strong {
  max-width: 100%;
  overflow: hidden;
  color: var(--studio-ink);
  font-size: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.drop-hint {
  margin-top: 2px;
  padding: 4px 9px;
  border-radius: 999px;
  background: var(--studio-tool-blue-soft);
  color: var(--studio-tool-blue);
  font-size: 12px;
}

.drop-zone small,
.preview-title small,
.extractor-footer p {
  color: var(--studio-muted);
  font-size: 12px;
}

.source-card,
.result-panel {
  min-height: 0;
  border: 1px solid var(--studio-line-hair);
  border-radius: 10px;
  background: var(--studio-panel);
  overflow: hidden;
}

.preview-title {
  min-height: 38px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 9px 11px;
  border-bottom: 1px solid var(--studio-line-hair);
  color: var(--studio-ink);
  font-size: 13px;
  font-weight: 700;
}

.preview-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.preview-actions button {
  min-height: 38px;
  padding: 5px 10px;
  border: 1px solid var(--studio-line-hair);
  border-radius: 7px;
  background: var(--studio-panel);
  color: var(--studio-muted);
  cursor: pointer;
  font-size: 12px;
  white-space: nowrap;
}

.preview-actions button:hover:not(:disabled) {
  border-color: var(--studio-ui-red);
  color: var(--studio-ui-red);
}

.preview-actions button:disabled {
  cursor: not-allowed;
  color: #a4adba;
  background: #f4f6f8;
}

.advanced {
  background: var(--studio-panel);
  border: 1px solid var(--studio-line);
  border-radius: 10px;
}
.advanced summary {
  cursor: pointer;
  padding: 13px;
  font-size: 14px;
  font-weight: 700;
}
.preview-title { flex-wrap: wrap; gap: 4px 12px; }
.preview-title small { font-weight: 400; }
.mobile-jump { display: none; }
.download-row { padding: 0 12px 12px; }
.download-row button { width: 100%; font-size: 15px; min-height: 44px; }
.download-row p { font-size: 12px; margin: 7px 0 0; text-align: center; color: #52605b; }
.edit-canvas { color: var(--studio-tool-blue); }
.extractor-secondary:disabled { opacity: .55; cursor: not-allowed; }
.extractor-footer div { flex-shrink: 0; }

.settings-card,
.toggle-grid label {
  border: 1px solid var(--studio-line-hair);
  border-radius: 10px;
  background: var(--studio-panel);
}

.settings-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
}

.settings-title {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  color: var(--studio-ink);
  font-size: 13px;
  font-weight: 700;
}

.settings-title small {
  color: var(--studio-muted);
  font-size: 12px;
  font-weight: 500;
}

.control-row {
  padding: 0;
}

.control-row label,
.color-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  color: var(--studio-ink);
  font-size: 13px;
  font-weight: 700;
}

.control-row input[type="range"] {
  width: 100%;
  margin: 12px 0 0;
  accent-color: var(--studio-ui-red);
}

.color-row {
  padding: 2px 0 0;
}

.color-row input {
  width: 42px;
  height: 28px;
  padding: 0;
  border: 0;
  background: transparent;
}

.toggle-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.toggle-grid label {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  color: var(--studio-ink);
  font-size: 13px;
}

.toggle-grid input {
  accent-color: var(--studio-ui-red);
}

.result-preview {
  padding: 10px 12px 0;
  color: var(--studio-ink);
  font-size: 13px;
}

.empty-result {
  min-height: 184px;
  padding: 18px;
  display: grid;
  place-content: center;
  gap: 14px;
  text-align: center;
  color: #52605b;
}
.extractor-footer {
  border-top: 1px solid var(--studio-line);
}

.extractor-footer p {
  margin: 0;
  text-align: left;
}

.extractor-footer div {
  display: flex;
  gap: 10px;
}

.extractor-secondary,
.extractor-primary {
  min-height: 42px;
  padding: 7px 13px;
  border-radius: 7px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 700;
  transition: background 0.2s, border-color 0.2s, color 0.2s, box-shadow 0.2s, transform 0.2s;
}

.extractor-secondary {
  border: 1px solid var(--studio-line);
  background: var(--studio-panel);
  color: var(--studio-muted);
}

.extractor-secondary:hover {
  border-color: var(--studio-line-strong);
  background: #f7f8f3;
  color: var(--studio-ink);
}

.extractor-primary {
  border: 1px solid var(--studio-ui-red);
  background: var(--studio-ui-red);
  color: #ffffff;
  box-shadow: 0 8px 18px rgba(132, 43, 38, 0.18);
}

.extractor-primary:hover:not(:disabled) {
  border-color: var(--studio-ui-red-deep);
  background: var(--studio-ui-red-deep);
  transform: translateY(-1px);
}

.extractor-primary:disabled {
  cursor: not-allowed;
  border-color: #d8dee7;
  background: #e6ebf1;
  color: #9aa5b4;
  box-shadow: none;
}

@media (max-width: 800px) {
  .extractor-overlay[open] { padding: 6px; }
  .extractor-dialog { width: 100%; }
  .extractor-body {
    grid-template-columns: minmax(0, 1fr);
    padding: 10px;
    gap: 10px;
  }
  .extractor-controls { gap: 8px; }
  .loaded .extractor-controls { order: -1; }
  .extractor-header,
  .extractor-footer { padding: 8px 12px; gap: 8px; }
  .extractor-header h2 { font-size: 16px; }
  .extractor-footer { align-items: stretch; flex-direction: column; }
  .extractor-footer div { justify-content: flex-end; flex-wrap: wrap; gap: 6px; }
  .extractor-footer .edit-canvas { flex: 1; }
  .toggle-grid { grid-template-columns: 1fr; }
  .mobile-jump { display: inline-block; }
  .source-card { text-align: center; }
  .source-card .mobile-jump {
    border: none;
    background: var(--studio-tool-blue-soft);
    color: var(--studio-tool-blue);
    border-radius: 6px;
    min-height: 40px;
    padding: 6px 16px;
    margin-bottom: 10px;
    cursor: pointer;
  }
  .preview-actions button { min-height: 42px; }
  .download-row p { line-height: 1.45; }
  .empty-result { min-height: 96px; }
}

@media (max-height: 530px) {
  .extractor-header { padding-block: 3px; }
  .extractor-footer { padding-block: 5px; }
  .extractor-body { padding-block: 6px; }
}
@media (max-height: 440px) {
  .extractor-overlay[open] { padding: 3px; }
  .extractor-footer { flex-direction: row; align-items: center; }
  .preview-title { padding: 4px 10px; min-height: 28px; }
  .result-preview { padding: 4px 8px 0; }
  .download-row { padding: 0 8px 8px; }
}
</style>
