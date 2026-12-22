<script setup lang="ts">
// Loop diagram for the intro: stages sit on an ellipse, joined by arrows, clockwise from the top.
import { computed } from 'vue'

const props = defineProps<{ loop: { stages: string[]; label: string; center?: string; caption?: string } }>()

const CX = 250, CY = 200, RX = 182, RY = 146, GAP = 21
const f = (v: number) => v.toFixed(1)
const at = (deg: number): [number, number] => {
  const r = (deg * Math.PI) / 180
  return [CX + RX * Math.cos(r), CY + RY * Math.sin(r)]
}

const n = computed(() => props.loop.stages.length)
const stepDeg = computed(() => 360 / n.value)

const arrows = computed(() =>
  props.loop.stages.map((_, i) => {
    const from = -90 + i * stepDeg.value + GAP
    const to = -90 + (i + 1) * stepDeg.value - GAP
    const mid = (from + to) / 2
    const [sx, sy] = at(from), [ex, ey] = at(to), [mx, my] = at(mid)
    const r = (to * Math.PI) / 180
    const ang = Math.atan2(RY * Math.cos(r), -RX * Math.sin(r))
    const wing = (da: number) => `${f(ex - 10 * Math.cos(ang + da))},${f(ey - 10 * Math.sin(ang + da))}`
    return {
      line: `M${f(sx)},${f(sy)} Q${f(2 * mx - (sx + ex) / 2)},${f(2 * my - (sy + ey) / 2)} ${f(ex)},${f(ey)}`,
      head: `M${wing(0.5)} L${f(ex)},${f(ey)} L${wing(-0.5)}`,
    }
  }),
)

const nodes = computed(() =>
  props.loop.stages.map((label, i) => {
    const [x, y] = at(-90 + i * stepDeg.value)
    const w = Math.max(84, label.length * 8.6 + 36), h = 40
    return { label, x: f(x - w / 2), y: f(y - h / 2), w: f(w), h, rx: h / 2, tx: f(x), ty: f(y + 5.5) }
  }),
)

const track = `M${CX},${CY - RY} A${RX},${RY} 0 1 1 ${CX - 0.1},${CY - RY}`
</script>

<template>
  <svg class="loop" viewBox="0 0 500 400" role="img" :aria-label="loop.label" :style="`--n:${n}`">
    <g class="loop-arrows">
      <template v-for="(a, i) in arrows" :key="i"><path :d="a.line" /><path :d="a.head" /></template>
    </g>
    <circle class="loop-dot" r="5" :style="`offset-path:path('${track}')`" />
    <g v-for="(node, i) in nodes" :key="node.label" class="loop-node" :style="`--i:${i}`">
      <rect :x="node.x" :y="node.y" :width="node.w" :height="node.h" :rx="node.rx" />
      <text :x="node.tx" :y="node.ty">{{ node.label }}</text>
    </g>
    <text v-if="loop.center" class="loop-center" :x="CX" :y="CY + 6">{{ loop.center }}</text>
    <text v-if="loop.caption" class="loop-caption" :x="CX" :y="loop.center ? CY + 36 : CY + 5">{{ loop.caption }}</text>
  </svg>
</template>
