import { createRouter, createWebHashHistory } from 'vue-router'
import { session, isAdmin } from './store'

import Login from './views/Login.vue'
import EvaluationList from './views/EvaluationList.vue'
import EvaluationForm from './views/EvaluationForm.vue'
import EvaluationDetail from './views/EvaluationDetail.vue'

const routes = [
  { path: '/login', component: Login, meta: { public: true } },
  { path: '/', redirect: '/evaluations' },
  { path: '/evaluations', component: EvaluationList },
  { path: '/evaluations/new', component: EvaluationForm, meta: { adminOnly: true } },
  { path: '/evaluations/:id', component: EvaluationDetail },
]

const router = createRouter({
  history: createWebHashHistory(),
  routes,
})

// ตรวจสิทธิ์ก่อนเข้าแต่ละหน้า
router.beforeEach((to) => {
  if (!to.meta.public && !session.userId) return '/login'
  if (to.meta.adminOnly && !isAdmin()) return '/'
})

export default router
