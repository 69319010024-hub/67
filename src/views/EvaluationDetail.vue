<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { db, userName, currentUser, isAdmin } from '../store'
import { thaiDate, gradeOf } from '../utils'

const route = useRoute()
const ev = computed(() => db.evaluations.find((e) => e.id === Number(route.params.id)))

// บุคลากรทั่วไปดูได้เฉพาะผลของตนเอง
const allowed = computed(() => ev.value && (isAdmin() || ev.value.staffId === currentUser().id))

const total = computed(() => Object.values(ev.value.scores).reduce((a, b) => a + b, 0))
const percent = computed(() => Math.round((total.value / (db.criteria.length * 5)) * 100))
const staff = computed(() => db.users.find((u) => u.id === ev.value.staffId))

function printPage() {
  window.print()
}
</script>

<template>
  <div v-if="!allowed" class="alert error">ไม่พบผลการประเมิน หรือไม่มีสิทธิ์ดูข้อมูลนี้</div>
  <div v-else>
    <h2>แบบประเมินบุคลากร</h2>
    <div class="card">
      <p>ชื่อ-สกุล: <strong>{{ staff.name }}</strong></p>
      <p>ตำแหน่ง: {{ staff.position }} สังกัด {{ staff.department }}</p>
      <p>รอบการประเมิน: {{ ev.round }} วันที่ประเมิน {{ thaiDate(ev.date) }}</p>
      <p>ผู้ประเมิน: {{ userName(ev.evaluatorId) }}</p>

      <table>
        <thead><tr><th>หัวข้อการประเมิน</th><th style="width: 100px">คะแนน (เต็ม 5)</th></tr></thead>
        <tbody>
          <tr v-for="c in db.criteria" :key="c.id">
            <td>{{ c.id }}. {{ c.name }}</td>
            <td>{{ ev.scores[c.id] }}</td>
          </tr>
          <tr>
            <td><strong>รวม</strong></td>
            <td><strong>{{ total }} / {{ db.criteria.length * 5 }}</strong></td>
          </tr>
        </tbody>
      </table>

      <p style="margin-top: 14px">
        คะแนนร้อยละ <strong>{{ percent }}</strong> ผลการประเมิน <strong>{{ gradeOf(percent) }}</strong>
      </p>
      <p>ข้อเสนอแนะ: {{ ev.comment || '-' }}</p>

      <div class="actions no-print">
        <button class="btn" @click="printPage">พิมพ์</button>
        <router-link class="btn gray" to="/evaluations">กลับ</router-link>
      </div>
    </div>
  </div>
</template>
