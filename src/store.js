// ที่เก็บข้อมูลจำลองของทั้งระบบ (ใช้ localStorage แทนฐานข้อมูล)
import { reactive, watch } from 'vue'

const KEY = '01-employee-evaluation-data-v1'
const SESSION_KEY = '01-employee-evaluation-user'

// ข้อมูลเริ่มต้น
function makeDefault() {
  return {
    users: [
      { id: 1, username: 'admin', password: '1234', name: 'นางสาวสุดา ใจดี', position: 'หัวหน้าฝ่ายบุคลากร', department: 'ฝ่ายบริหารทรัพยากรบุคคล', role: 'admin' },
      { id: 2, username: 'somchai', password: '1234', name: 'นายสมชาย รักเรียน', position: 'ครู', department: 'แผนกเทคโนโลยีสารสนเทศ', role: 'staff' },
      { id: 3, username: 'somying', password: '1234', name: 'นางสมหญิง ตั้งใจ', position: 'ครู', department: 'แผนกการบัญชี', role: 'staff' },
      { id: 4, username: 'wichai', password: '1234', name: 'นายวิชัย มั่นคง', position: 'เจ้าหน้าที่ธุรการ', department: 'งานธุรการ', role: 'staff' },
      { id: 5, username: 'malee', password: '1234', name: 'นางมาลี สุขสันต์', position: 'ครู', department: 'แผนกช่างไฟฟ้า', role: 'staff' },
    ],

    // เกณฑ์การประเมิน (คะแนน 1-5 ต่อข้อ)
    criteria: [
      { id: 1, name: 'ความรับผิดชอบต่อหน้าที่' },
      { id: 2, name: 'คุณภาพและความถูกต้องของงาน' },
      { id: 3, name: 'การทำงานเป็นทีมและการประสานงาน' },
      { id: 4, name: 'การตรงต่อเวลา' },
      { id: 5, name: 'ความคิดริเริ่มและการพัฒนาตนเอง' },
    ],
    rounds: ['รอบที่ 1/2569', 'รอบที่ 2/2569'],
    evaluations: [
      { id: 1, staffId: 2, round: 'รอบที่ 1/2569', scores: { 1: 5, 2: 4, 3: 4, 4: 5, 5: 4 }, comment: 'ปฏิบัติงานได้ดี มีความรับผิดชอบสูง', evaluatorId: 1, date: '2026-04-10' },
      { id: 2, staffId: 3, round: 'รอบที่ 1/2569', scores: { 1: 4, 2: 4, 3: 5, 4: 4, 5: 3 }, comment: 'ทำงานเป็นทีมได้ดี ควรพัฒนาด้านความคิดริเริ่ม', evaluatorId: 1, date: '2026-04-10' },
      { id: 3, staffId: 4, round: 'รอบที่ 1/2569', scores: { 1: 3, 2: 3, 3: 4, 4: 3, 5: 3 }, comment: 'ควรปรับปรุงเรื่องความตรงต่อเวลา', evaluatorId: 1, date: '2026-04-11' },
    ],

  }
}

function load() {
  try {
    const text = localStorage.getItem(KEY)
    if (text) return JSON.parse(text)
  } catch (e) {
    // ถ้าอ่านไม่ได้ ให้ใช้ข้อมูลเริ่มต้น
  }
  return makeDefault()
}

export const db = reactive(load())

// บันทึกลง localStorage ทุกครั้งที่ข้อมูลเปลี่ยน
watch(db, () => localStorage.setItem(KEY, JSON.stringify(db)), { deep: true })

// ล้างข้อมูลกลับเป็นค่าเริ่มต้น
export function resetData() {
  const fresh = makeDefault()
  Object.keys(fresh).forEach((k) => {
    db[k] = fresh[k]
  })
}

// รหัสถัดไปของรายการในตาราง
export function nextId(list) {
  return list.length ? Math.max(...list.map((i) => i.id)) + 1 : 1
}

// ผู้ใช้ที่เข้าสู่ระบบอยู่
export const session = reactive({
  userId: Number(localStorage.getItem(SESSION_KEY)) || null,
})

export function currentUser() {
  return db.users.find((u) => u.id === session.userId) || null
}

export function isAdmin() {
  const u = currentUser()
  return !!u && u.role === 'admin'
}

export function login(username, password) {
  const u = db.users.find((x) => x.username === username && x.password === password)
  if (!u) return false
  session.userId = u.id
  localStorage.setItem(SESSION_KEY, String(u.id))
  return true
}

export function logout() {
  session.userId = null
  localStorage.removeItem(SESSION_KEY)
}

export function userName(id) {
  const u = db.users.find((x) => x.id === id)
  return u ? u.name : '-'
}
