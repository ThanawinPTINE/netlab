import TheoryLab from '../../components/theorylab/TheoryLab';
import { STEPS } from './lab1Steps';

export default function Lab1() {
  return (
    <TheoryLab
      // Laboratory II's own course rows — without this the lab would write over
      // Laboratory I's Lab 1, which shares the lab_id.
      courseId="netlab2"
      labId={1}
      labNumberBadge="Lab 1"
      breadcrumbChapter="Switching Concepts"
      docTitle="Ch.1 Switching Concepts — NETLab"
      steps={STEPS}
      welcomeMsg={
        'สวัสดีครับ! Ch.1 Switching Concepts\n\nLab แรกของปฏิบัติการ 2 ปูพื้นเรื่องการส่งต่อเฟรมของสวิตช์ ก่อนลงมือตั้งค่าจริงใน Lab ถัดไป อ่านเนื้อหาแต่ละหัวข้อแล้วกด "ถัดไป" เพื่อไปต่อ ส่วนคำถาม Checkpoint ต้องตอบให้ถูกก่อนจึงจะไปหัวข้อถัดไปได้ครับ ทั้งหมดมี {steps} steps และมีคำถามทบทวนรวมท้ายบทอีก {review} ข้อ'
      }
      completeTitle="Lab Ch.1 สำเร็จ!"
      completeSub="เรียนครบทุกหัวข้อแล้ว ทั้ง Ingress/Egress, การ Learn และ Forward ของ MAC Address Table รวมถึงตอนต่อสวิตช์หลายตัว, Store-and-Forward, Cut-Through และ Fragment-Free, Collision Domain กับ Broadcast Domain และคุณสมบัติที่ช่วยลดความแออัด ต่อไปคือลงมือตั้งค่าสวิตช์จริงใน Lab 2 ครับ"
      completeChatSummary={
        'ยินดีด้วยครับ! Lab Ch.1 Switching Concepts เสร็จสมบูรณ์!\n\nสรุป:\n• Ingress คือพอร์ตขาเข้า Egress คือพอร์ตขาออก และสวิตช์ไม่ส่งเฟรมย้อนกลับทางเดิม\n• MAC Address Table หรือ CAM Table เก็บคู่ MAC กับพอร์ต\n• สองขั้นตอนเสมอ: Learn จาก Source MAC (รีเซ็ตเวลาเป็น 5 นาที) แล้ว Forward จาก Destination MAC\n• ไม่เจอปลายทางในตาราง = Flood ออกทุกพอร์ตยกเว้นพอร์ตขาเข้า\n• สวิตช์แต่ละตัวสร้างตารางของตัวเอง พอร์ตที่ต่อไปยังสวิตช์อื่นจึงผูกกับหลาย MAC\n• Store-and-Forward ตรวจ FCS และรองรับพอร์ตคนละความเร็ว (Cisco ใช้เป็นหลัก) ส่วน Cut-Through เร็วกว่าแต่ไม่ตรวจ FCS และ Fragment-Free รอ 64 byte เพื่อคัด Runt ทิ้ง\n• Full-duplex ทำให้ Collision Domain หายไป ส่วน Half-duplex และฮับยังมี\n• สวิตช์ขยาย Broadcast Domain มีแต่อุปกรณ์ Layer 3 ที่ตัดได้ นับวงตามอินเทอร์เฟซของ Router\n• พอร์ตเร็ว, Internal Switching เร็ว, บัฟเฟอร์ใหญ่ และพอร์ตจำนวนมาก ช่วยลดความแออัด\n\nพร้อมไปตั้งค่าสวิตช์จริงใน Lab 2 ต่อได้เลยครับ'
      }
      nextLabHref="/labnetwork2/lab02-basic-switch/lab2.html"
      systemPromptPrefix={
        'Role: Networking Fundamentals Tutor\nLanguage: Thai, ใช้ครับ\nSubject: Ch.1 Switching Concepts — Ingress/Egress, MAC Address Table (CAM), Learn และ Forward, Flood, ตาราง MAC เมื่อต่อสวิตช์หลายตัว, Store-and-Forward กับ Cut-Through และ Fragment-Free, Collision Domain กับ Duplex, Broadcast Domain, การนับขอบเขตจาก Topology, คุณสมบัติที่ลดความแออัด (Fast Port Speeds, Fast Internal Switching, Large Frame Buffers, High Port Density)\nRef: Cisco NetAcad — SRWE Module 2: Switching Concepts\nRules: ตอบสั้นไม่เกิน 4 ประโยค เข้าใจง่าย\nUI ที่ผู้เรียนเห็นบนหน้าจอ (อ้างอิงได้เฉพาะสิ่งเหล่านี้เท่านั้น): เนื้อหาบทเรียนพร้อมภาพประกอบและตารางในหน้าปัจจุบัน | รายการหัวข้อด้านซ้าย. Lab นี้เป็นเนื้อหาทฤษฎี ไม่มีเทอร์มินัล Cisco ไม่มีแผนภาพ Topology และไม่มีตาราง IP. ห้ามอ้างถึงเอกสาร ใบงาน ไฟล์ PDF หรือหน้าจออื่นที่ไม่มีอยู่จริง'
      }
    />
  );
}
