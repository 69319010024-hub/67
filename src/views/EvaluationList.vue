<script setup>
import { ref, computed } from 'vue'
import { db, currentUser, isAdmin, userName } from '../store'
import { thaiDate, gradeOf } from '../utils'

const me = currentUser()
const round = ref('')
const keyword = ref('')

// คำนวณคะแนนร้อยละ: คะแนนรวม / (จำนวนข้อ x 5) x 100
function percentOf(e) {
  const total = Object.values(e.scores).reduce((a, b) => a + b, 0)
  return Math.round((total / (db.criteria.length * 5)) * 100)
}

const rows = computed(() =>
  db.evaluations.filter((e) => {
    if (!isAdmin() && e.staffId !== me.id) return false
    if (round.value && e.round !== round.value) return false
    if (keyword.value && !userName(e.staffId).includes(keyword.value)) return false
    return true
  })
)

// รายชื่อบุคลากรที่ยังไม่ถูกประเมินในรอบที่เลือก (เฉพาะผู้ดูแลระบบ)
const notEvaluated = computed(() => {
  if (!isAdmin() || !round.value) return []
  return db.users.filter(
    (u) => u.role === 'staff' && !db.evaluations.some((e) => e.staffId === u.id && e.round === round.value)
  )
})

function badgeClass(percent) {
  if (percent >= 80) return 'green'
  if (percent >= 60) return 'yellow'
  return 'red'
}
</script>

<template>
  <h2>ผลการประเมินบุคลากร</h2>

  <div class="toolbar">
    <select v-model="round">
      <option value="">ทุกรอบการประเมิน</option>
      <option v-for="r in db.rounds" :key="r" :value="r">{{ r }}</option>
    </select>
    <input v-if="isAdmin()" v-model="keyword" placeholder="ค้นหาชื่อบุคลากร" />
    <div class="spacer"></div>
    <router-link v-if="isAdmin()" class="btn" to="/evaluations/new">ประเมินบุคลากร</router-link>
  </div>

  <div class="card">
    <table>
      <thead>
        <tr>
          <th>บุคลากร</th><th>รอบ</th><th>คะแนนร้อยละ</th><th>ผลการประเมิน</th><th>วันที่ประเมิน</th><th></th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="e in rows" :key="e.id">
          <td>{{ userName(e.staffId) }}</td>
          <td>{{ e.round }}</td>
          <td>{{ percentOf(e) }}</td>
          <td><span class="badge" :class="badgeClass(percentOf(e))">{{ gradeOf(percentOf(e)) }}</span></td>
          <td>{{ thaiDate(e.date) }}</td>
          <td><router-link :to="'/evaluations/' + e.id">รายละเอียด</router-link></td>
        </tr>
        <tr v-if="!rows.length"><td colspan="6" class="empty">ไม่พบผลการประเมิน</td></tr>
      </tbody>
    </table>
  </div>

  <div v-if="notEvaluated.length" class="card">
    <h3>ยังไม่ได้ประเมินใน{{ round }}</h3>
    <ul>
      <li v-for="u in notEvaluated" :key="u.id">{{ u.name }} ({{ u.department }})</li>
    </ul>
  </div>
</template>
