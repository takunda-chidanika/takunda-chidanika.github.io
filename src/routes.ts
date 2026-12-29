import type { RouteRecordRaw } from 'vue-router'
import AboutView from './views/AboutView.vue'
import HomeView from './views/HomeView.vue'
import NotFoundView from './views/NotFoundView.vue'
import OfflineView from './views/OfflineView.vue'
import ProjectView from './views/ProjectView.vue'

export const routes: RouteRecordRaw[] = [
  { path: '/', name: 'home', component: HomeView },
  { path: '/about', name: 'about', component: AboutView },
  // one component for every project; the slug picks the entry in content.json
  { path: '/project-:slug', name: 'project', component: ProjectView },
  { path: '/offline', name: 'offline', component: OfflineView },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFoundView },
]
