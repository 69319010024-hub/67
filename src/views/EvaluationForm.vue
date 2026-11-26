<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { db, nextId, currentUser } from '../store'
import { today, gradeOf } from '../utils'

const router = useRouter()
const staffList = db.users.filter((u) => u.role === 'staff')

const staffId = ref('')
const round = ref(db.rounds[db.rounds.length - 1])
const comment = ref('')
const error = ref('')

// เก็บคะแนนแต่ละข้อ เริ่มต้นที่ 3
const scores = ref({})
db.criteria.forEach((c) => {
  scores.value[c.id] = 3
})

const percent = computed(() => {
  const total = Object.values(scores.value).reduce((a, b) => a + b, 0)
  return Math.round((total / (db.criteria.length * 5)) * 100)
})

function save() {
  error.value = ''
  if (!staffId.value) {
    error.value = 'กรุณาเลือกบุคลากรที่ต้องการประเมิน'
    return
  }
  // ห้ามประเมินซ้ำในรอบเดียวกัน
  const duplicated = db.evaluations.some((e) => e.staffId === staffId.value && e.round === round.value)
  if (duplicated) {
    error.value = 'บุคลากรท่านนี้ถูกประเมินในรอบนี้แล้ว'
    return
  }
  const id = nextId(db.evaluations)
  db.evaluations.push({
    id,
    staffId: staffId.value,
    round: round.value,
    scores: { ...scores.value },
    comment: comment.value,
    evaluatorId: currentUser().id,
    date: today(),
  })
  router.push('/evaluations/' + id)
}
</script>

<template>
  <h2>ประเมินบุคลากร</h2>
  <div class="card">
    <div v-if="error" class="alert error">{{ error }}</div>

    <div class="row">
      <div>
        <label>บุคลากร</label>
        <select v-model="staffId">
          <option value="">-- เลือกบุคลากร --</option>
          <option v-for="u in staffList" :key="u.id" :value="u.id">{{ u.name }} ({{ u.department }})</option>
        </select>
      </div>
      <div>
        <label>รอบการประเมิน</label>
        <select v-model="round">
          <option v-for="r in db.rounds" :key="r" :value="r">{{ r }}</option>
        </select>
      </div>
    </div>

    <h3 style="margin-top: 20px">เกณฑ์การประเมิน (1 = ปรับปรุง, 5 = ดีเยี่ยม)</h3>
    <table>
      <thead>
        <tr><th>หัวข้อ</th><th v-for="n in 5" :key="n" style="text-align: center">{{ n }}</th></tr>
      </thead>
      <tbody>
        <tr v-for="c in db.criteria" :key="c.id">
          <td>{{ c.id }}. {{ c.name }}</td>
          <td v-for="n in 5" :key="n" style="text-align: center">
            <input type="radio" :name="'c' + c.id" :value="n" v-model="scores[c.id]" style="width: auto" />
          </td>
        </tr>
      </tbody>
    </table>

    <label>ข้อเสนอแนะ</label>
    <textarea v-model="comment" rows="3"></textarea>

    <p style="margin-top: 14px">
      คะแนนร้อยละ <strong>{{ percent }}</strong> ผลการประเมิน <strong>{{ gradeOf(percent) }}</strong>
    </p>

    <div class="actions">
      <button class="btn green" @click="save">บันทึกผลการประเมิน</button>
      <router-link class="btn gray" to="/evaluations">ยกเลิก</router-link>
    </div>
  </div>
</template>
