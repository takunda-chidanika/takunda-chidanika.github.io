<script setup lang="ts">
// Full-screen numbered menu. Projects are listed from content.json automatically.
import { computed } from 'vue'
import { content, projectPath, projects } from '@/content'
import { pad2 } from '@/lib/text'
import SmartLink from './SmartLink.vue'

defineProps<{ open: boolean }>()
defineEmits<{ close: [] }>()

const groups = computed(() =>
  content.menu.groups.map(g => ({
    ...g,
    links: [
      ...(g.projects ? projects.map(p => ({ label: p.title, desc: p.summary, href: projectPath(p) })) : []),
      ...(g.links ?? []),
    ],
  })),
)
</script>

<template>
  <nav id="menu" class="menu" :class="{ open }" aria-label="Site menu" :aria-hidden="!open" @click="($event.target as HTMLElement).closest('a') && $emit('close')">
    <div class="wrap">
      <div class="menu-grid">
        <div v-for="(g, i) in groups" :key="g.title" class="mg">
          <div class="mg-n">{{ pad2(i + 1) }}</div>
          <SmartLink class="mg-t" :href="g.href" :tabindex="open ? 0 : -1">{{ g.title }}</SmartLink>
          <ul>
            <li v-for="l in g.links" :key="l.href + l.label">
              <SmartLink :href="l.href" :tabindex="open ? 0 : -1">
                <span class="ml-t">{{ l.label }}</span><span class="ml-d">{{ l.desc }}</span>
              </SmartLink>
            </li>
          </ul>
        </div>
      </div>
    </div>
  </nav>
</template>
