<template>
  <div class="cropper">
    <p>{{ paleMode
      ? tr('框选缺失的浅红部分。只增强框内，不影响其他区域。', 'Select the missing pale-red detail. Enhancement stays inside the box.')
      : tr('拖动框选印章，只提取框内区域。', 'Drag around the stamp to extract only that area.') }}</p>
    <canvas ref="canvas" :aria-label="paleMode ? tr('框选浅红区域', 'Select pale-red area') : tr('框选印章', 'Select stamp area')" @pointerdown="start" @pointermove="move" @pointerup="end" @pointercancel="cancel" />
    <div class="cropper-actions">
      <button type="button" @click="resetCrop">{{ tr('使用整张图片', 'Use full image') }}</button>
      <button type="button" :aria-pressed="paleMode" @click="togglePaleMode">
        {{ tr('框选浅红增强区', 'Select area to enhance pale reds') }}
      </button>
      <button v-if="paleBox" type="button" @click="resetPale">{{ tr('关闭浅红增强', 'Remove pale-red enhancement') }}</button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onUnmounted, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import type { StampCrop } from '../../utils/extractStampImage'
const props = defineProps<{ source: string }>()
const emit = defineEmits<{ (e: 'crop' | 'pale-red-area', value: StampCrop | undefined): void }>()
const { locale } = useI18n()
const tr = (zh: string, en: string) => locale.value === 'zh' ? zh : en
const canvas = ref<HTMLCanvasElement | null>(null)
let image: HTMLImageElement | null = null
let anchor: { x: number; y: number } | null = null
let box: StampCrop | undefined
const paleMode = ref(false)
const paleBox = ref<StampCrop>()
let draft: StampCrop | undefined
let revision = 0
const paint = () => {
  const el = canvas.value; const ctx = el?.getContext('2d')
  if (!el || !ctx || !image) return
  ctx.clearRect(0, 0, el.width, el.height); ctx.drawImage(image, 0, 0, el.width, el.height)
  const shownCrop = paleMode.value ? box : draft ?? box
  if (shownCrop) {
    const box = shownCrop
    ctx.fillStyle = '#17395b33'; ctx.fillRect(0, 0, el.width, el.height)
    ctx.drawImage(image, box.x / el.width * image.naturalWidth, box.y / el.height * image.naturalHeight, box.width / el.width * image.naturalWidth, box.height / el.height * image.naturalHeight, box.x, box.y, box.width, box.height)
    ctx.strokeStyle = '#2467aa'; ctx.lineWidth = 2; ctx.strokeRect(box.x, box.y, box.width, box.height)
  }
  const shownPale = paleMode.value ? draft ?? paleBox.value : paleBox.value
  if (shownPale) {
    const { x, y, width, height } = shownPale
    ctx.save()
    ctx.fillStyle = '#cf651b13'; ctx.fillRect(x, y, width, height)
    ctx.strokeStyle = '#b64c0d'; ctx.lineWidth = 2; ctx.setLineDash([5, 3]); ctx.strokeRect(x, y, width, height)
    ctx.restore()
  }
}
watch(() => props.source, async source => {
  const request = ++revision
  const next = new Image(); next.src = source
  try { await next.decode() } catch { return }
  if (request !== revision || !canvas.value) return
  image = next; anchor = null; box = undefined; draft = undefined; paleBox.value = undefined; paleMode.value = false
  const scale = Math.min(1, 900 / Math.max(next.naturalWidth, next.naturalHeight))
  canvas.value.width = Math.max(1, Math.round(next.naturalWidth * scale)); canvas.value.height = Math.max(1, Math.round(next.naturalHeight * scale))
  paint()
}, { immediate: true, flush: 'post' })
const point = (event: PointerEvent) => {
  const el = canvas.value!; const rect = el.getBoundingClientRect()
  return { x: Math.max(0, Math.min(el.width, (event.clientX - rect.left) * el.width / rect.width)), y: Math.max(0, Math.min(el.height, (event.clientY - rect.top) * el.height / rect.height)) }
}
const start = (event: PointerEvent) => { if (event.button !== 0) return; anchor = point(event); canvas.value?.setPointerCapture(event.pointerId) }
const move = (event: PointerEvent) => {
  if (!anchor) return
  const p = point(event); draft = { x: Math.min(p.x, anchor.x), y: Math.min(p.y, anchor.y), width: Math.abs(p.x - anchor.x), height: Math.abs(p.y - anchor.y) }; paint()
}
const end = (event: PointerEvent) => {
  if (!anchor || !canvas.value || !image) return
  move(event); anchor = null
  const drawn = draft
  draft = undefined
  if (!drawn || drawn.width < 3 || drawn.height < 3) { paint(); return }
  const sx = image.naturalWidth / canvas.value.width; const sy = image.naturalHeight / canvas.value.height
  if (paleMode.value) paleBox.value = drawn
  else box = drawn
  paint()
  emit(paleMode.value ? 'pale-red-area' : 'crop', {
    x: Math.floor(drawn.x * sx), y: Math.floor(drawn.y * sy),
    width: Math.round(drawn.width * sx), height: Math.round(drawn.height * sy)
  })
}
const cancel = () => { anchor = null; draft = undefined; paint() }
const togglePaleMode = () => { paleMode.value = !paleMode.value; cancel() }
const resetCrop = () => { box = undefined; cancel(); emit('crop', undefined) }
const resetPale = () => { paleBox.value = undefined; paleMode.value = false; cancel(); emit('pale-red-area', undefined) }
onUnmounted(() => { revision++; image = null })
</script>
<style scoped>
.cropper { text-align: center; padding: 10px; }
p {
  margin: 0 0 10px;
  border-radius: 6px;
  padding: 9px;
  background: var(--studio-tool-blue-soft);
  color: var(--studio-tool-blue);
  font-size: 14px;
  font-weight: 700;
}
canvas {
  display: block;
  width: auto;
  height: auto;
  max-width: 100%;
  max-height: clamp(100px, 38dvh, 340px);
  margin: 8px auto;
  border-radius: 0;
  touch-action: none;
  cursor: crosshair;
}
.cropper-actions { display: flex; justify-content: center; flex-wrap: wrap; gap: 6px; }
button[aria-pressed="true"] { border-color: #b64c0d; background: #fff2e7; color: #762e0a; }
button {
  min-height: 40px;
  border: 1px solid var(--studio-line);
  border-radius: 6px;
  background: white;
  padding: 6px 10px;
  cursor: pointer;
}
</style>
