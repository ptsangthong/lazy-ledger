# Claude Code Prompt Templates

> Copy-paste these prompts when working with Claude Code. They enforce the workflow rules in `CLAUDE.md`.

---

## 🚀 1. Starting a new session

**When**: You open Claude Code for the first time today, or after `/clear`.

```
อ่าน CLAUDE.md, SPEC.md, และ TODO.md เพื่อโหลด context ของ project นี้
แล้วบอกสถานะปัจจุบัน: phase ไหนกำลังทำอยู่ task ไหนเสร็จแล้ว task ถัดไปคืออะไร
อย่าเพิ่งเขียน code
```

---

## 📋 2. Planning a new task

**When**: Starting any task from TODO.md.

```
อยากเริ่ม task <X.Y> ตาม SPEC.md และ TODO.md

โปรดทำตามนี้:
1. อ่าน section ที่เกี่ยวข้องใน SPEC.md
2. เขียน plan แบบ bullet points (5-10 ข้อ) บอกว่า:
   - จะแตะไฟล์ไหนบ้าง
   - approach คืออะไร
   - มี decision ไหนที่อยากให้ผมยืนยันก่อนไหม
3. รอผมอนุมัติก่อนเขียน code

อย่าแตะ code ตอนนี้
```

---

## ✅ 3. Approving the plan

**When**: After reviewing the plan from prompt #2.

```
plan โอเค ทำเลย

ระหว่างทำ:
- ไม่แตะไฟล์อื่นที่ไม่อยู่ใน plan
- error handling ครบทุก async operation
- ใช้ types จาก Supabase (ห้าม any)
- เสร็จแล้วบอกวิธี test manual + commit message
```

---

## 🔧 4. Reviewing / fixing the implementation

**When**: After Claude Code finishes, you reviewed the diff and found issues.

```
review แล้วเจอประเด็นนี้:

1. <issue 1 — ระบุไฟล์/บรรทัด>
2. <issue 2>

แก้เฉพาะส่วนที่บอก ไม่ refactor ส่วนอื่น
แล้วบอกว่าแก้อะไรไปบ้าง
```

---

## 🧪 5. Asking for test help

**When**: Feature done but not sure how to verify.

```
อยาก test feature นี้ให้ครบ
list ทุก case ที่ควร test ทั้ง happy path และ edge cases
รวมถึงวิธีจำลอง error เช่น network fail, RLS reject
ไม่ต้องเขียน automated test ใช้ manual test ก่อน
```

---

## 🐛 6. Debugging

**When**: Something broke.

```
เจอ bug นี้:

อาการ: <บอกอาการละเอียด>
ขั้นตอนที่ทำให้เกิด: <step by step>
expected: <ควรเป็นยังไง>
actual: <เกิดอะไรจริง>
error message: <ถ้ามี — paste console/server log มาด้วย>

โปรด:
1. ตั้งสมมติฐาน 2-3 ข้อว่าน่าจะเกิดจากอะไร
2. บอกว่าจะตรวจสอบยังไง (ไม่ต้องแก้)
3. รอผม confirm ก่อนแก้
```

---

## 🎯 7. Completing a task

**When**: Task is fully done + tested.

```
task <X.Y> ทำเสร็จและ test ผ่านแล้ว

โปรด:
1. update TODO.md mark task เป็น [x]
2. ถ้าเจอ follow-up work ที่ควรทำเพิ่มทีหลัง ให้เพิ่มเข้า "Post-MVP" section
3. เสนอ commit message ตามมาตรฐาน conventional commits
```

---

## 🧹 8. Closing a phase

**When**: All tasks in a phase done. Before `/clear`.

```
phase <N> เสร็จหมดแล้ว

โปรด:
1. ตรวจว่า task ใน TODO.md เป็น [x] หมดจริง
2. สรุปสั้นๆ ว่า phase นี้ build อะไรไปบ้าง (1-2 ย่อหน้า)
3. ระบุ tech debt หรือสิ่งที่ตัดออกระหว่างทาง (ถ้ามี) ใส่ใน TODO.md ส่วน Post-MVP
4. บอกว่า phase ถัดไปคืออะไร และก่อนเริ่มต้องเตรียมอะไรบ้าง

หลังจากนี้ผมจะ /clear แล้วเริ่ม phase ใหม่ session ใหม่
```

---

## 🔄 9. Mid-phase context reset (ถ้า context บวมแต่ยังไม่จบ phase)

**When**: Context is getting long mid-phase, but you don't want to lose state.

```
context เริ่มยาว ก่อน /compact ขอให้สรุปก่อน:

1. กำลังทำ task อะไรอยู่ (อ้างอิง TODO.md)
2. ทำไปถึงไหนแล้ว
3. ไฟล์ไหนแก้ไปแล้ว
4. มี decision อะไรที่ตัดสินใจไประหว่างทาง (ที่ไม่ได้อยู่ใน SPEC)
5. ขั้นตอนถัดไปคืออะไร

เก็บสรุปนี้ไว้เป็น artifact ที่อ่านได้หลัง /compact
```

---

## 📦 10. Adding a new dependency

**When**: You want to install a package.

```
อยากเพิ่ม dependency: <package name>

โปรด:
1. บอกว่ามันแก้ปัญหาอะไร
2. มี alternative ใน stack ปัจจุบันที่ทำได้ไหม
3. ขนาด bundle + maintenance status
4. ถ้ายัง recommend ให้ติดตั้ง บอกคำสั่ง + ที่จะใช้ใน code

รอผม confirm ก่อนติดตั้ง
```

---

## 💡 Tips การใช้

### ทำเมื่อไหร่

- **`/clear`**: หลังจบ phase หรือเมื่อรู้สึก Claude สับสน
- **`/compact`**: กลาง phase ถ้า context ยาวแต่ยังไม่อยากเสีย state
- **`git commit`**: ทุก task ที่ผ่าน — ห้ามข้าม
- **อ่าน diff ทุกครั้ง**: อย่า auto-accept

### กฎเหล็ก

1. **อย่าให้ทำหลาย task พร้อมกัน** — ขอ task ละ 1 prompt เสมอ
2. **อย่าข้าม "plan" step** — แม้ task เล็ก
3. **อย่า skip review** — แม้ code ดูถูก
4. **อย่าให้ตัดสินใจเรื่อง business logic เอง** — ถาม
5. **อย่าใช้ session เดียวนานเกิน 2 ชม.** — break + clear

### Anti-patterns ที่ต้องเลี่ยง

❌ `"ทำต่อจากเมื่อกี้"` ที่ไม่มี context ชัด
❌ `"แก้ให้ดูดีหน่อย"` — vague + Claude จะ refactor ทั้งไฟล์
❌ `"เพิ่ม feature X เลย"` โดยไม่อัพเดต SPEC/TODO ก่อน
❌ `"fix bug"` โดยไม่บอกอาการ
❌ Accept ทุก diff โดยไม่อ่าน

---

## Cheat Sheet

| สถานการณ์ | Prompt # |
|----------|----------|
| เริ่ม session ใหม่ | 1 |
| ขึ้น task ใหม่ | 2 → 3 |
| Plan ไม่โอเค | แก้แล้วส่ง 3 |
| Code ไม่โอเค | 4 |
| ไม่รู้ test ยังไง | 5 |
| เจอ bug | 6 |
| Task เสร็จ | 7 |
| Phase เสร็จ | 8 → `/clear` |
| Context ยาวกลาง phase | 9 → `/compact` |
| อยากเพิ่ม package | 10 |
