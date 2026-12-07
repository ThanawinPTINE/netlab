/* NETLab — Laboratory II, Lab 1 (Switching Concepts) STEPS.
   Follows the course's own deck, Cisco NetAcad SRWE Module 2 "Switching
   Concepts", whose two topics and objectives are:
     2.1 Frame Forwarding   — explain how frames are forwarded in a switched network
     2.2 Switching Domains  — compare a collision domain to a broadcast domain
   The deck's vocabulary is used as the deck uses it: ingress/egress, the
   two-step Learn and Forward method, store-and-forward versus cut-through
   (with fragment-free), duplex as what decides whether a collision domain
   exists at all, and the four switch features that alleviate congestion.

   Expanded 2026-12-07 from 3 sections / 7 steps to 4 sections / 19 steps, to
   sit beside Laboratory I's Lab 1 (5 sections / 22 steps). Everything added is
   still the deck's: Section B is slide 8's video topic (MAC tables on connected
   switches), Section C gives slides 9-11 one lesson per method, and Section D
   adds domain counting on top of slides 13-14 plus slide 15 (alleviated
   congestion), which the first version left out. Every section ends in its own
   quiz (pool 6, pick 3), so the end-of-chapter review draws one per section.

   Theory lab: no Cisco terminal. Figures use the shared `.f-*` class kit from
   theorylab.css and were checked for text collisions with getBBox(). */
import type { TheoryStep } from '../../types/theoryLab';

const SEC_A = 'A. การส่งต่อเฟรม (Frame Forwarding)';
const SEC_B = 'B. MAC Address Table เมื่อต่อสวิตช์หลายตัว';
const SEC_C = 'C. วิธีส่งต่อของสวิตช์ (Switching Methods)';
const SEC_D = 'D. Collision Domain และ Broadcast Domain';

// One topic per section — the end-of-chapter review draws one question per topic.
const T_A = 'การส่งต่อเฟรม';
const T_B = 'ตาราง MAC หลายสวิตช์';
const T_C = 'วิธีส่งต่อเฟรม';
const T_D = 'ขอบเขตวงและความแออัด';

export const STEPS = [
  // ── 2.1 Frame Forwarding ──
  {id:1,type:'lesson',section:SEC_A,title:'Ingress, Egress และข้อมูลที่สวิตช์ใช้ตัดสินใจ',
   fig:'<svg viewBox="0 0 600 220"><rect x="220" y="76" width="160" height="66" rx="6" class="f-box-a"/><text x="300" y="104" class="f-ta" text-anchor="middle">Switch</text><text x="300" y="124" class="f-ts" text-anchor="middle">อ่าน MAC ปลายทาง</text><rect x="34" y="88" width="56" height="34" rx="4" class="f-box"/><text x="62" y="110" class="f-ts" text-anchor="middle">PC-A</text><rect x="510" y="36" width="56" height="34" rx="4" class="f-box"/><text x="538" y="58" class="f-ts" text-anchor="middle">PC-B</text><rect x="510" y="148" width="56" height="34" rx="4" class="f-box"/><text x="538" y="170" class="f-ts" text-anchor="middle">PC-C</text><line x1="90" y1="105" x2="218" y2="105" class="f-ln-a" marker-end="url(#none)"/><line x1="382" y1="96" x2="508" y2="58" class="f-ln-g"/><line x1="382" y1="122" x2="508" y2="160" class="f-ln-d"/><text x="154" y="94" class="f-ta" text-anchor="middle">Ingress</text><text x="154" y="128" class="f-ts" text-anchor="middle">พอร์ตขาเข้า</text><text x="452" y="78" class="f-tg" text-anchor="middle">Egress</text><text x="452" y="150" class="f-ts" text-anchor="middle">ไม่ส่งออกทางนี้</text><text x="300" y="206" class="f-ts" text-anchor="middle">สวิตช์จะไม่ส่งเฟรมย้อนกลับออกทางพอร์ตที่รับเข้ามาเด็ดขาด</text></svg>',
   figCap:'Ingress คือพอร์ตที่เฟรมเข้ามา Egress คือพอร์ตที่เฟรมออกไป',
   body:'<p>สวิตช์ทำงานที่ <b>Layer 2 (Data Link)</b> รับเฟรมเข้ามาทางพอร์ตหนึ่งแล้วส่งออกอีกพอร์ตหนึ่ง พอร์ตที่เฟรมเข้ามาเรียกว่า <b>Ingress</b> ส่วนพอร์ตที่เฟรมออกไปเรียกว่า <b>Egress</b> เอกสารของ Cisco ใช้สองคำนี้บ่อย จำไว้ตั้งแต่ตอนนี้จะอ่านบทต่อ ๆ ไปได้ง่ายขึ้น</p><p>สวิตช์ใช้ข้อมูลแค่สองอย่างในการตัดสินใจ คือพอร์ตที่เฟรมเข้ามา กับ <b>MAC Address ปลายทาง</b>ในหัวเฟรม มันไม่เปิดดูข้อมูลข้างใน และไม่อ่าน IP Address เลย การดู IP เป็นงานของ Router ซึ่งทำงานที่ชั้นสูงกว่า</p><p>สวิตช์จะไม่ส่งเฟรมย้อนกลับออกทางพอร์ตที่รับเฟรมนั้นเข้ามา เพราะเครื่องที่ส่งเฟรมอยู่ทางพอร์ตนั้นอยู่แล้ว ส่งกลับไปก็ไม่มีประโยชน์ และยังเสี่ยงทำให้เฟรมวนซ้ำ กฎข้อนี้จะกลับมาอีกใน Lab 4 เรื่อง Spanning Tree Protocol ซึ่งมีไว้แก้ปัญหาเฟรมวนเมื่อต่อสวิตช์เป็นวงรอบ</p><p>นักศึกษาหลายคนเข้าใจว่าสวิตช์ดู IP ก่อนแล้วค่อยแปลงเป็น MAC ที่จริงการแปลง IP เป็น MAC เป็นหน้าที่ของ <b>ARP</b> ซึ่งทำที่เครื่องต้นทาง พอเฟรมมาถึงสวิตช์ MAC ปลายทางก็ถูกใส่ไว้เรียบร้อยแล้ว สวิตช์แค่อ่านแล้วส่งต่อ</p>'},

  {id:2,type:'lesson',section:SEC_A,title:'MAC Address Table และวิธีเรียนรู้สองขั้นตอน',
   fig:'<svg viewBox="0 0 600 272"><text x="300" y="20" class="f-tb" text-anchor="middle">ทุกเฟรมผ่าน Learn แล้วจึง Forward</text><rect x="40" y="38" width="240" height="56" rx="6" class="f-box-g"/><text x="160" y="60" class="f-tg" text-anchor="middle">ขั้นที่ 1: Learn</text><text x="160" y="80" class="f-ts" text-anchor="middle">อ่าน Source MAC แล้วจดลงตาราง</text><rect x="320" y="38" width="240" height="56" rx="6" class="f-box-a"/><text x="440" y="60" class="f-ta" text-anchor="middle">ขั้นที่ 2: Forward</text><text x="440" y="80" class="f-ts" text-anchor="middle">อ่าน Destination MAC แล้วส่งต่อ</text><line x1="280" y1="66" x2="318" y2="66" class="f-ln-a"/><rect x="120" y="116" width="360" height="124" rx="6" class="f-box"/><line x1="120" y1="146" x2="480" y2="146" class="f-ln"/><line x1="240" y1="116" x2="240" y2="240" class="f-ln"/><line x1="368" y1="116" x2="368" y2="240" class="f-ln"/><text x="180" y="136" class="f-tb" text-anchor="middle">VLAN</text><text x="304" y="136" class="f-tb" text-anchor="middle">MAC Address</text><text x="424" y="136" class="f-tb" text-anchor="middle">Port</text><text x="180" y="168" class="f-t" text-anchor="middle">99</text><text x="304" y="168" class="f-tm" text-anchor="middle">000c.2937.b1a4</text><text x="424" y="168" class="f-t" text-anchor="middle">Fa0/6</text><text x="180" y="198" class="f-t" text-anchor="middle">99</text><text x="304" y="198" class="f-tm" text-anchor="middle">000c.2937.c052</text><text x="424" y="198" class="f-t" text-anchor="middle">Fa0/8</text><text x="180" y="228" class="f-t" text-anchor="middle">99</text><text x="304" y="228" class="f-tm" text-anchor="middle">5254.0012.3a7f</text><text x="424" y="228" class="f-t" text-anchor="middle">Fa0/12</text><text x="300" y="262" class="f-ts" text-anchor="middle">ดูได้ด้วยคำสั่ง show mac address-table</text></svg>',
   figCap:'ตารางเก็บคู่ MAC กับพอร์ต ไม่มีคอลัมน์ IP เพราะสวิตช์ไม่อ่าน Layer 3',
   body:'<p>ตอนเปิดเครื่อง สวิตช์ยังไม่รู้ว่าเครื่องไหนอยู่พอร์ตใด มันต้องเรียนรู้เองแล้วเก็บไว้ใน <b>MAC Address Table</b> ซึ่งเรียกอีกชื่อว่า <b>CAM Table</b> (Content Addressable Memory) แต่ละแถวจับคู่ MAC Address กับพอร์ตที่พบ MAC นั้น</p><p>ทุกเฟรมที่เข้ามาผ่านสองขั้นตอนเสมอ ขั้นแรกคือ <b>Learn</b> สวิตช์อ่าน <b>Source MAC</b> ถ้ายังไม่มีในตารางก็เพิ่มแถวใหม่พร้อมหมายเลขพอร์ต ถ้ามีอยู่แล้วก็รีเซ็ตเวลาหมดอายุของแถวนั้นกลับเป็น 5 นาที ขั้นที่สองคือ <b>Forward</b> สวิตช์อ่าน <b>Destination MAC</b> แล้วค้นในตาราง เจอก็ส่งออกพอร์ตนั้นพอร์ตเดียว ไม่เจอก็ส่งออกทุกพอร์ตยกเว้นพอร์ตขาเข้า เรียกว่า <b>Flood</b></p><p>สวิตช์เรียนรู้จาก Source เพราะเฟรมเพิ่งวิ่งเข้ามาทางพอร์ตนั้นจริง ข้อมูลนี้จึงเชื่อถือได้ ส่วน Destination MAC บอกแค่ว่าผู้ส่งอยากส่งไปหาใคร เครื่องนั้นอาจอยู่ที่ไหนก็ได้ หรืออาจไม่มีอยู่จริงด้วยซ้ำ</p><p>การ Flood ดูเปลือง แต่ถ้าไม่ Flood ก็ต้องทิ้งเฟรม ซึ่งแปลว่าสื่อสารกันไม่ได้ พอปลายทางตอบกลับ สวิตช์ก็เรียนรู้พอร์ตของมัน ครั้งต่อไปจึงส่งตรงได้ ส่วนเฟรม Broadcast ที่ Destination เป็น <code>FFFF.FFFF.FFFF</code> ถูก Flood ทุกครั้ง</p><p>ตอนทำ Lab มักมีคนเสียบสายเสร็จแล้วสั่ง <code>show mac address-table</code> ทันที เห็นตารางว่างก็คิดว่าสวิตช์เสีย ที่จริงคือยังไม่มีเครื่องไหนส่งเฟรมออกมา สวิตช์จึงยังไม่มีอะไรให้จด ลอง ping สักครั้งแล้วค่อยดูใหม่</p>'},

  {id:3,type:'quiz',pick:3,section:SEC_A,
   title:'ทดสอบความรู้ก่อนไปเรื่องถัดไป',
   intro:'ตอบให้ครบทั้ง 3 ข้อแล้วกดตรวจคำตอบครั้งเดียว ต้องถูกทุกข้อจึงจะไปเรื่องถัดไปได้',
   pool:[
     {topic:T_A,section:SEC_A,q:'คำว่า Ingress และ Egress ในบริบทของสวิตช์หมายถึงอะไร?',
      opts:['Ingress คือพอร์ตที่เฟรมเข้ามา Egress คือพอร์ตที่เฟรมออกไป','Ingress คือเฟรมขาเข้า Egress คือเฟรมที่ถูกทิ้ง','Ingress คือ MAC ต้นทาง Egress คือ MAC ปลายทาง','Ingress คือพอร์ตความเร็วสูง Egress คือพอร์ตความเร็วต่ำ'],
      ans:0,exp:'Ingress คือพอร์ตที่เฟรมเดินทางเข้ามา ส่วน Egress คือพอร์ตที่เฟรมเดินทางออกไป เป็นคำที่ใช้เรียกทิศทางของเฟรมเทียบกับอินเทอร์เฟซ ไม่ได้หมายถึงตัวเฟรมหรือ MAC Address'},
     {topic:T_A,section:SEC_A,q:'สวิตช์เรียนรู้ว่าเครื่องใดอยู่พอร์ตใด โดยอ่านข้อมูลส่วนใดของเฟรม?',
      opts:['Destination MAC Address','Source MAC Address','ฟิลด์ FCS ท้ายเฟรม','IP Address ต้นทางในหัวแพ็กเก็ต'],
      ans:1,exp:'ขั้น Learn อ่าน Source MAC เพราะเป็นข้อมูลที่ยืนยันได้ว่าเครื่องนั้นอยู่พอร์ตที่เฟรมเพิ่งวิ่งเข้ามาจริง ส่วน Destination MAC เป็นเพียงปลายทางที่ตั้งใจจะส่งไป ซึ่งยังไม่รู้ว่าอยู่ที่ใด'},
     {topic:T_A,section:SEC_A,q:'สวิตช์ได้รับเฟรมที่ Destination MAC ยังไม่มีอยู่ใน MAC Address Table จะทำอย่างไร?',
      opts:['ทิ้งเฟรมแล้วแจ้งข้อผิดพลาดกลับไปยังต้นทาง','เก็บเฟรมไว้รอจนกว่าจะเรียนรู้พอร์ตปลายทาง','ส่งออกทุกพอร์ตยกเว้นพอร์ตที่เฟรมเข้ามา','ส่งกลับออกพอร์ตเดิมเพื่อให้ต้นทางลองใหม่'],
      ans:2,exp:'เมื่อไม่รู้ว่าปลายทางอยู่พอร์ตไหน สวิตช์จะ Flood คือส่งออกทุกพอร์ตยกเว้นพอร์ตขาเข้า พอปลายทางตอบกลับมา สวิตช์จึงเรียนรู้พอร์ตของมันและครั้งต่อไปก็ส่งตรงได้'},
     {topic:T_A,section:SEC_A,q:'MAC Address Table มีอีกชื่อหนึ่งว่าอะไร?',
      opts:['ARP Table','Routing Table','TCAM Table','CAM Table'],
      ans:3,exp:'MAC Address Table เรียกอีกชื่อว่า CAM Table ย่อมาจาก Content Addressable Memory ส่วน ARP Table เก็บคู่ IP กับ MAC และอยู่ที่เครื่องปลายทาง ไม่ใช่ที่สวิตช์'},
     {topic:T_A,section:SEC_A,q:'เมื่อสวิตช์เห็น Source MAC ที่มีอยู่ในตารางอยู่แล้ว จะเกิดอะไรขึ้นกับแถวนั้น?',
      opts:['เวลานับถอยหลังของแถวถูกรีเซ็ตกลับไปเป็น 5 นาที','แถวถูกลบแล้วสร้างใหม่ด้วยหมายเลขพอร์ตเดิม','ไม่เกิดอะไรขึ้น เพราะสวิตช์เรียนรู้ครั้งเดียวตอนแรกเท่านั้น','แถวถูกเปลี่ยนสถานะเป็น static ถาวร'],
      ans:0,exp:'ขั้น Learn จะรีเซ็ตเวลาหมดอายุของแถวกลับไปเป็น 5 นาทีทุกครั้งที่เห็นเฟรมจาก MAC นั้น กลไกนี้ทำให้แถวของเครื่องที่ยังใช้งานอยู่ไม่หายไป ขณะที่เครื่องที่ถูกถอดออกจะหลุดจากตารางเองหลังครบเวลา'},
     {topic:T_A,section:SEC_A,q:'ข้อใดคือกฎที่สวิตช์ยึดเสมอในการส่งต่อเฟรม?',
      opts:['ส่งเฟรมออกทุกพอร์ตรวมถึงพอร์ตขาเข้าด้วย','ไม่ส่งเฟรมย้อนกลับออกไปทางพอร์ตที่รับเฟรมนั้นเข้ามา','ส่งเฟรมออกเฉพาะพอร์ตที่มีความเร็วเท่ากับพอร์ตขาเข้า','ส่งเฟรมตามลำดับหมายเลขพอร์ตจากน้อยไปมาก'],
      ans:1,exp:'สวิตช์จะไม่ส่งเฟรมย้อนกลับออกทางพอร์ตที่รับเข้ามา เพราะเครื่องต้นทางอยู่ทางนั้นอยู่แล้ว และการส่งกลับยังเสี่ยงทำให้เกิดการวนซ้ำของเฟรมในเครือข่าย'}
   ]},

  // ── 2.1 ต่อ: MAC Address Table เมื่อต่อสวิตช์หลายตัว (หัวข้อวิดีโอใน slide 8) ──
  {id:4,type:'lesson',section:SEC_B,title:'เมื่อต่อสวิตช์สองตัว พอร์ตเดียวผูกได้หลาย MAC',
   fig:'<svg viewBox="0 0 600 252"><rect x="150" y="40" width="110" height="40" rx="6" class="f-box-a"/><text x="205" y="65" class="f-ta" text-anchor="middle">SW1</text><rect x="360" y="40" width="110" height="40" rx="6" class="f-box-a"/><text x="415" y="65" class="f-ta" text-anchor="middle">SW2</text><line x1="260" y1="60" x2="360" y2="60" class="f-ln-a"/><text x="264" y="52" class="f-ts">Fa0/24</text><text x="356" y="52" class="f-ts" text-anchor="end">Fa0/24</text><rect x="40" y="20" width="60" height="26" rx="4" class="f-box"/><text x="70" y="38" class="f-ts" text-anchor="middle">PC-A</text><rect x="40" y="74" width="60" height="26" rx="4" class="f-box"/><text x="70" y="92" class="f-ts" text-anchor="middle">PC-B</text><line x1="100" y1="33" x2="150" y2="50" class="f-ln"/><line x1="100" y1="87" x2="150" y2="70" class="f-ln"/><rect x="520" y="20" width="60" height="26" rx="4" class="f-box"/><text x="550" y="38" class="f-ts" text-anchor="middle">PC-C</text><rect x="520" y="74" width="60" height="26" rx="4" class="f-box"/><text x="550" y="92" class="f-ts" text-anchor="middle">PC-D</text><line x1="470" y1="50" x2="520" y2="33" class="f-ln"/><line x1="470" y1="70" x2="520" y2="87" class="f-ln"/><text x="300" y="124" class="f-tb" text-anchor="middle">MAC Address Table ของ SW1</text><rect x="150" y="136" width="300" height="106" rx="6" class="f-box"/><line x1="150" y1="160" x2="450" y2="160" class="f-ln"/><line x1="330" y1="136" x2="330" y2="242" class="f-ln"/><text x="240" y="153" class="f-tb" text-anchor="middle">เครื่อง (MAC)</text><text x="390" y="153" class="f-tb" text-anchor="middle">Port</text><text x="240" y="178" class="f-t" text-anchor="middle">PC-A</text><text x="390" y="178" class="f-t" text-anchor="middle">Fa0/1</text><text x="240" y="196" class="f-t" text-anchor="middle">PC-B</text><text x="390" y="196" class="f-t" text-anchor="middle">Fa0/2</text><text x="240" y="214" class="f-t" text-anchor="middle">PC-C</text><text x="390" y="214" class="f-ta" text-anchor="middle">Fa0/24</text><text x="240" y="232" class="f-t" text-anchor="middle">PC-D</text><text x="390" y="232" class="f-ta" text-anchor="middle">Fa0/24</text><text x="462" y="226" class="f-ts">สองแถว พอร์ตเดียวกัน</text></svg>',
   figCap:'SW1 ไม่รู้ว่าหลัง Fa0/24 มีอะไร รู้เพียงว่า MAC ของ PC-C และ PC-D ไปทางนั้น',
   body:'<p>เครือข่ายในงานจริงแทบไม่มีที่ไหนใช้สวิตช์ตัวเดียว ส่วนใหญ่ต่อสวิตช์หลายตัวเข้าด้วยกัน สวิตช์แต่ละตัวสร้าง MAC Address Table ของตัวเองแยกกัน ด้วยกฎ Learn และ Forward ชุดเดียวกับที่เพิ่งเรียน และไม่มีการคัดลอกหรือแลกตารางกันระหว่างสวิตช์</p><p>จุดที่ต่างออกไปคือพอร์ตที่ต่อไปหาสวิตช์อีกตัว สมมติ SW1 ต่อกับ SW2 ผ่านพอร์ต Fa0/24 เฟรมทุกเฟรมจากเครื่องฝั่ง SW2 จะเข้า SW1 ทาง Fa0/24 SW1 จึงจด MAC ของทุกเครื่องฝั่งโน้นไว้ที่ Fa0/24 พอร์ตเดียว ในตารางจะเห็นพอร์ตเดียวกันซ้ำหลายแถว ซึ่งเป็นเรื่องปกติ พอร์ตที่ต่อ PC ตรงมีแค่ 1 แถว ส่วนพอร์ตที่ต่อไปยังสวิตช์อื่นอาจมีเป็นสิบหรือเป็นร้อยแถว</p><p>SW1 ไม่รู้ว่าหลัง Fa0/24 มีสวิตช์อีกกี่ตัว และไม่จำเป็นต้องรู้ มันรู้แค่ว่า MAC เหล่านี้ต้องส่งออกทางนี้ คล้ายป้ายบอกทาง</p><p>หลายคนคิดว่าพอ SW1 Flood เฟรมออกไปแล้ว SW2 จะส่งตรงถึงปลายทางได้เลย แต่ SW2 ต้องทำ Learn และ Forward ของตัวเองอีกรอบ ถ้า SW2 ยังไม่รู้จักปลายทาง มันก็ Flood ต่ออีกทอด เฟรมเดียวจึงอาจถูก Flood สองครั้งในสองสวิตช์ ลิงก์ระหว่างสวิตช์แบบนี้จะกลับมาอีกใน Lab 3 (Trunk ที่ขนหลาย VLAN) และ Lab 4 (STP ที่กันไม่ให้เฟรมวนเมื่อมีหลายเส้นทาง)</p>'},

  {id:5,type:'lesson',section:SEC_B,title:'ตัวอย่าง: ตามรอยเฟรมทีละขั้น',
   fig:'<svg viewBox="0 0 600 232"><text x="105" y="22" class="f-tb" text-anchor="middle">เฟรม</text><text x="300" y="22" class="f-tb" text-anchor="middle">SW1</text><text x="495" y="22" class="f-tb" text-anchor="middle">SW2</text><rect x="10" y="34" width="580" height="82" rx="6" class="f-box"/><rect x="10" y="126" width="580" height="82" rx="6" class="f-box"/><line x1="200" y1="34" x2="200" y2="208" class="f-ln"/><line x1="400" y1="34" x2="400" y2="208" class="f-ln"/><text x="105" y="64" class="f-ta" text-anchor="middle">เฟรม 1</text><text x="105" y="88" class="f-tm" text-anchor="middle">PC-A → PC-D</text><text x="300" y="64" class="f-ts" text-anchor="middle">Learn: PC-A @ Fa0/1</text><text x="300" y="88" class="f-ts" text-anchor="middle">ไม่รู้จัก PC-D → Flood</text><text x="495" y="64" class="f-ts" text-anchor="middle">Learn: PC-A @ Fa0/24</text><text x="495" y="88" class="f-ts" text-anchor="middle">ไม่รู้จัก PC-D → Flood</text><text x="105" y="156" class="f-ta" text-anchor="middle">เฟรม 2</text><text x="105" y="180" class="f-tm" text-anchor="middle">PC-D → PC-A</text><text x="300" y="156" class="f-ts" text-anchor="middle">Learn: PC-D @ Fa0/24</text><text x="300" y="180" class="f-tg" text-anchor="middle">รู้จัก PC-A → ส่ง Fa0/1</text><text x="495" y="156" class="f-ts" text-anchor="middle">Learn: PC-D @ Fa0/2</text><text x="495" y="180" class="f-tg" text-anchor="middle">รู้จัก PC-A → ส่ง Fa0/24</text><text x="300" y="226" class="f-ts" text-anchor="middle">จบสองเฟรม: SW1 และ SW2 มีตัวละ 2 แถว ส่วน PC-B กับ PC-C ยังไม่อยู่ในตาราง</text></svg>',
   figCap:'เฟรมแรกถูก Flood ทั้งสองสวิตช์ เฟรมตอบกลับวิ่งตรงพอร์ตเดียว เพราะทั้งคู่เรียนรู้ PC-A ไว้แล้ว',
   body:'<p>ตาราง MAC จะเข้าใจง่ายขึ้นมากถ้าไล่ดูทีละเฟรม ตัวอย่างนี้ใช้ Topology จากหน้าที่แล้ว SW1 มี PC-A ที่ Fa0/1 และ PC-B ที่ Fa0/2 ส่วน SW2 มี PC-C ที่ Fa0/1 และ PC-D ที่ Fa0/2 สวิตช์สองตัวต่อกันทาง Fa0/24 และตารางของทั้งคู่เริ่มต้นว่าง</p><p><b>เฟรม 1: PC-A ส่งหา PC-D</b> เฟรมเข้า SW1 ทาง Fa0/1 ขั้น Learn จด PC-A @ Fa0/1 ขั้น Forward หา PC-D ไม่เจอ จึง Flood ออก Fa0/2 และ Fa0/24 SW2 รับเฟรมทาง Fa0/24 จึงจด PC-A @ Fa0/24 และเพราะยังไม่รู้จัก PC-D เหมือนกัน จึง Flood ออก Fa0/1 และ Fa0/2 อีกทอด PC-B กับ PC-C ได้รับสำเนาไปด้วย แต่ทิ้งทันทีเพราะ Destination MAC ไม่ใช่ของตัวเอง</p><p><b>เฟรม 2: PC-D ตอบกลับหา PC-A</b> SW2 จด PC-D @ Fa0/2 และรู้แล้วว่า PC-A อยู่ทาง Fa0/24 จึงส่งออกพอร์ตเดียวโดยไม่ Flood SW1 รับเข้าทาง Fa0/24 จด PC-D @ Fa0/24 แล้วส่งออก Fa0/1 ตรงไปหา PC-A</p><p>จบสองเฟรมนี้ SW1 และ SW2 มีตารางตัวละ 2 แถว หลายคนนับ PC-B เข้าไปด้วยเพราะมันได้รับเฟรม แต่สวิตช์จดจาก Source MAC เท่านั้น เครื่องที่แค่<u>รับ</u>เฟรมจะไม่ถูกจด ต้อง<u>ส่ง</u>เฟรมออกมาเองก่อน ใน Lab 2 จะได้ใช้คำสั่ง <code>show mac address-table</code> ดูตารางจริงของสวิตช์</p>'},

  {id:6,type:'checkpoint',section:SEC_B,
   q:'ใช้ Topology เดียวกับตัวอย่าง ตอนนี้ตารางของ SW1 มี PC-A @ Fa0/1, PC-C @ Fa0/24 และ PC-D @ Fa0/24 ถ้า PC-B ส่งเฟรมหา PC-D แล้ว SW1 จะทำอย่างไร?',
   opts:['ไม่รู้จัก PC-B จึง Flood ออกทุกพอร์ตยกเว้น Fa0/2','ทิ้งเฟรม เพราะ PC-B ยังไม่อยู่ในตาราง','จด PC-B @ Fa0/2 ลงตาราง แล้วส่งออก Fa0/24 พอร์ตเดียว','ส่งออก Fa0/24 พอร์ตเดียว โดยไม่จดอะไรเพิ่มลงตาราง'],
   ans:2,exp:'การตัดสินใจส่งต่อดูที่ Destination MAC เท่านั้น PC-D อยู่ในตารางแล้วที่ Fa0/24 จึงส่งออกพอร์ตเดียว การที่ PC-B ยังไม่อยู่ในตารางมีผลแค่กับขั้น Learn ซึ่งจะเพิ่มแถว PC-B @ Fa0/2 ส่วนการ Flood เกิดขึ้นเมื่อสวิตช์ไม่รู้จัก Destination MAC เท่านั้น'},

  {id:7,type:'calc',section:SEC_B,title:'แบบฝึกหัด: ตามรอยเฟรมสามเฟรม',
   scenario:'Topology เดียวกับตัวอย่าง: SW1 มี PC-A ที่ Fa0/1 และ PC-B ที่ Fa0/2, SW2 มี PC-C ที่ Fa0/1 และ PC-D ที่ Fa0/2 สองสวิตช์ต่อกันทาง Fa0/24 ตารางของทั้งสองตัวว่างเปล่า จากนั้นมีเฟรมวิ่งตามลำดับนี้ <b>(1) PC-B → PC-C</b>, <b>(2) PC-C → PC-B</b>, <b>(3) PC-A → PC-B</b> ให้ตอบเป็นตัวเลข',
   fields:[
     {key:'sw1',label:'จำนวนแถวในตาราง SW1 หลังเฟรมที่ 3',placeholder:'ตัวเลข'},
     {key:'sw2',label:'จำนวนแถวในตาราง SW2 หลังเฟรมที่ 3',placeholder:'ตัวเลข'},
     {key:'trunk',label:'จำนวน MAC ที่ SW1 ผูกไว้กับ Fa0/24',placeholder:'ตัวเลข'},
     {key:'flood',label:'ในเฟรมที่ (1) SW2 ส่งเฟรมออกไปกี่พอร์ต',placeholder:'ตัวเลข'}
   ],
   answer:{sw1:'3',sw2:'2',trunk:'1',flood:'2'},
   exp:'เฟรม 1: SW1 จด PC-B @ Fa0/2 แล้ว Flood, SW2 จด PC-B @ Fa0/24 แล้ว Flood ออก Fa0/1 และ Fa0/2 (2 พอร์ต) เฟรม 2: SW2 จด PC-C @ Fa0/1 ส่งตรง Fa0/24, SW1 จด PC-C @ Fa0/24 ส่งตรง Fa0/2 เฟรม 3: SW1 จด PC-A @ Fa0/1 และรู้จัก PC-B จึงส่งออก Fa0/2 พอร์ตเดียว SW2 ไม่เห็นเฟรมนี้เลย สรุป SW1 มี 3 แถว (PC-B, PC-C, PC-A) SW2 มี 2 แถว (PC-B, PC-C) และ Fa0/24 ของ SW1 ผูกกับ PC-C เพียงเครื่องเดียว'},

  {id:8,type:'quiz',pick:3,section:SEC_B,
   title:'ทดสอบความรู้ก่อนไปเรื่องถัดไป',
   intro:'ตอบให้ครบทั้ง 3 ข้อแล้วกดตรวจคำตอบครั้งเดียว ต้องถูกทุกข้อจึงจะไปเรื่องถัดไปได้',
   pool:[
     {topic:T_B,section:SEC_B,q:'SW1 ต่อกับ SW2 ผ่านพอร์ต Fa0/24 และฝั่ง SW2 มีเครื่องอยู่ 5 เครื่องซึ่งส่งข้อมูลมาแล้วทุกเครื่อง ในตารางของ SW1 พอร์ต Fa0/24 จะผูกกับ MAC กี่แถว?',
      opts:['1 แถว เพราะหนึ่งพอร์ตเก็บได้ MAC เดียว','5 แถว หนึ่งแถวต่อหนึ่งเครื่องฝั่ง SW2','2 แถว คือ SW2 กับเครื่องที่ส่งล่าสุด','0 แถว เพราะสวิตช์ไม่จด MAC ที่มาจากสวิตช์ด้วยกัน'],
      ans:1,exp:'ทุกเฟรมจากเครื่องฝั่ง SW2 วิ่งเข้า SW1 ทาง Fa0/24 เสมอ SW1 จึงจด Source MAC ของทั้ง 5 เครื่องไว้ที่พอร์ตนี้ หนึ่งพอร์ตผูกกับ MAC ได้หลายแถว ซึ่งเป็นเรื่องปกติของพอร์ตที่ต่อไปยังสวิตช์อื่น'},
     {topic:T_B,section:SEC_B,q:'สวิตช์สองตัวที่ต่อกันได้ MAC Address Table ของแต่ละตัวมาอย่างไร?',
      opts:['สวิตช์ตัวที่เปิดเครื่องก่อนส่งตารางให้ตัวอื่นคัดลอก','ทั้งสองตัวใช้ตารางชุดเดียวกันผ่านลิงก์ที่ต่อกัน','ผู้ดูแลต้องป้อนแถวในตารางเองทุกแถว','แต่ละตัวเรียนรู้เองจาก Source MAC ของเฟรมที่วิ่งผ่านตัวมัน'],
      ans:3,exp:'สวิตช์แต่ละตัวใช้ Learn และ Forward ของตัวเองอย่างอิสระ ไม่มีการแลกหรือคัดลอกตารางกัน ตารางของแต่ละตัวจึงอาจต่างกันได้ ขึ้นกับว่าเฟรมไหนวิ่งผ่านตัวไหนบ้าง'},
     {topic:T_B,section:SEC_B,q:'PC-A ที่ต่อกับ SW1 ส่งเฟรมหา PC-D ที่ต่อกับ SW2 ขณะที่ตารางของทั้งสองสวิตช์ยังว่าง ข้อใดถูกต้อง?',
      opts:['SW1 Flood ออกไป และ SW2 ก็ Flood ต่ออีกทอด เพราะ SW2 ยังไม่รู้จัก PC-D เช่นกัน','SW1 Flood ออกไป แล้ว SW2 ส่งตรงไปหา PC-D ทันทีเพราะเฟรมผ่านการ Flood มาแล้ว','SW1 ทิ้งเฟรม เพราะ PC-D อยู่คนละสวิตช์','SW1 ส่งไปหา SW2 พอร์ตเดียว เพราะรู้ว่าปลายทางไม่ได้อยู่บนตัวเอง'],
      ans:0,exp:'สวิตช์แต่ละตัวตัดสินใจจากตารางของตัวเองเท่านั้น SW1 ไม่รู้จัก PC-D จึง Flood และเมื่อเฟรมถึง SW2 ตารางของ SW2 ก็ยังไม่มี PC-D จึง Flood ต่ออีกครั้ง SW2 ไม่รู้ด้วยซ้ำว่าเฟรมนี้เคยถูก Flood มาก่อน'},
     {topic:T_B,section:SEC_B,q:'หลังจาก PC-A (ต่อ SW1) ส่งเฟรมหา PC-D (ต่อ SW2) เป็นครั้งแรก และ PC-D ยังไม่ได้ตอบกลับ ตารางของ SW2 มีข้อมูลอะไร?',
      opts:['ว่างเปล่า เพราะ SW2 แค่ส่งเฟรมต่อ','PC-D ที่พอร์ตที่ต่อกับ PC-D','PC-A ที่พอร์ตที่ต่อกับ SW1','ทั้ง PC-A และ PC-D'],
      ans:2,exp:'เฟรมของ PC-A วิ่งผ่าน SW2 โดยเข้ามาทางพอร์ตที่ต่อกับ SW1 ขั้น Learn ของ SW2 จึงจด PC-A ไว้ที่พอร์ตนั้น ส่วน PC-D ยังไม่ได้ส่งเฟรมใดออกมา จึงยังไม่ถูกจด'},
     {topic:T_B,section:SEC_B,q:'ระหว่างที่ PC-A ส่งหา PC-D ครั้งแรก PC-B ซึ่งต่ออยู่กับ SW1 จะได้รับเฟรมนั้นหรือไม่ และทำอะไรกับมัน?',
      opts:['ไม่ได้รับ เพราะ SW1 รู้ว่า PC-B ไม่ใช่ปลายทาง','ได้รับและส่งต่อให้ PC-D แทน SW1','ไม่ได้รับ เพราะ PC-B ยังไม่อยู่ในตาราง','ได้รับเพราะเฟรมถูก Flood แต่ทิ้งไป เพราะ Destination MAC ไม่ใช่ของตัวเอง'],
      ans:3,exp:'SW1 ยังไม่รู้จัก PC-D จึง Flood ออกทุกพอร์ตยกเว้นพอร์ตขาเข้า PC-B จึงได้รับสำเนาไปด้วย การ์ดเครือข่ายของ PC-B เห็นว่า Destination MAC ไม่ใช่ของตัวเองจึงทิ้งเฟรม การ Flood ทำให้เครื่องที่ไม่เกี่ยวข้องต้องรับเฟรมแบบนี้ไปด้วย'},
     {topic:T_B,section:SEC_B,q:'เหตุใด MAC ของ PC-B จึงยังไม่อยู่ในตารางของ SW1 ทั้งที่ PC-B เพิ่งได้รับเฟรมที่ถูก Flood มา?',
      opts:['เพราะสวิตช์จดจาก Source MAC ของเฟรมที่เข้ามาเท่านั้น และ PC-B ยังไม่ได้ส่งเฟรมใดออกมา','เพราะ PC-B ทิ้งเฟรมไป จึงไม่ถูกนับ','เพราะตารางจะอัปเดตทุก 5 นาทีเท่านั้น','เพราะ PC-B ต้องตั้งค่า IP ก่อนจึงจะถูกจด'],
      ans:0,exp:'ขั้น Learn อ่านเฉพาะ Source MAC ของเฟรมที่วิ่งเข้าสวิตช์ การรับเฟรมไม่ทำให้เครื่องนั้นถูกจด PC-B ต้องส่งเฟรมออกมาเองก่อน สวิตช์จึงจะรู้ว่ามันอยู่ที่ Fa0/2 ส่วนเวลา 5 นาทีคือเวลาหมดอายุของแถว ไม่ใช่รอบอัปเดต'}
   ]},

  // ── 2.1 ต่อ: วิธีส่งต่อ (slide 9-11) ──
  {id:9,type:'lesson',section:SEC_C,title:'Store-and-Forward: รับให้ครบทั้งเฟรมแล้วตรวจก่อนส่ง',
   fig:'<svg viewBox="0 0 600 204"><text x="300" y="22" class="f-tb" text-anchor="middle">เฟรม Ethernet หนึ่งเฟรม และจุดที่แต่ละวิธีเริ่มส่งต่อ</text><rect x="20" y="56" width="90" height="40" class="f-box-a"/><rect x="110" y="56" width="90" height="40" class="f-box"/><rect x="200" y="56" width="50" height="40" class="f-box"/><rect x="250" y="56" width="250" height="40" class="f-box"/><rect x="500" y="56" width="80" height="40" class="f-box-g"/><text x="65" y="73" class="f-ta" text-anchor="middle">Dest MAC</text><text x="155" y="73" class="f-t" text-anchor="middle">Src MAC</text><text x="225" y="73" class="f-t" text-anchor="middle">Type</text><text x="375" y="73" class="f-t" text-anchor="middle">Data</text><text x="540" y="73" class="f-tg" text-anchor="middle">FCS</text><text x="65" y="90" class="f-ts" text-anchor="middle">6 B</text><text x="155" y="90" class="f-ts" text-anchor="middle">6 B</text><text x="225" y="90" class="f-ts" text-anchor="middle">2 B</text><text x="375" y="90" class="f-ts" text-anchor="middle">46–1500 B</text><text x="540" y="90" class="f-ts" text-anchor="middle">4 B</text><line x1="110" y1="96" x2="110" y2="124" class="f-ln-a"/><text x="110" y="140" class="f-ta" text-anchor="middle">Cut-Through</text><text x="110" y="158" class="f-ts" text-anchor="middle">เริ่มส่งตรงนี้</text><line x1="290" y1="96" x2="290" y2="124" class="f-ln-a"/><text x="290" y="140" class="f-ta" text-anchor="middle">Fragment-Free</text><text x="290" y="158" class="f-ts" text-anchor="middle">หลังครบ 64 B</text><line x1="580" y1="96" x2="580" y2="124" class="f-ln-g"/><text x="588" y="140" class="f-tg" text-anchor="end">Store-and-Forward</text><text x="588" y="158" class="f-ts" text-anchor="end">รอครบทั้งเฟรม</text><text x="300" y="192" class="f-ts" text-anchor="middle">FCS อยู่ท้ายสุด วิธีที่เริ่มส่งก่อนถึง FCS จึงตรวจความเสียหายของเฟรมไม่ได้</text></svg>',
   figCap:'ขนาดช่องในรูปไม่ได้วาดตามสัดส่วนจริง ส่วน Data ยาวได้ถึง 1,500 byte',
   body:'<p>สวิตช์ตัดสินใจได้ในระดับไมโครวินาที เพราะงานส่งต่อเฟรมทำบนชิปเฉพาะทางที่เรียกว่า <b>ASIC</b> (Application-Specific Integrated Circuit) โดยไม่ต้องให้ CPU คิดทีละเฟรม แต่สวิตช์ยังต้องเลือกว่าจะ<u>เริ่มส่ง</u>เมื่อไร ซึ่งมีสองแนวทางหลัก คือ Store-and-Forward กับ Cut-Through</p><p><b>Store-and-Forward</b> รับเฟรมเข้าบัฟเฟอร์จนครบทั้งเฟรมก่อน วิธีนี้ได้ประโยชน์สองข้อ ข้อแรกคือตรวจข้อผิดพลาดได้ สวิตช์คำนวณ CRC ของเฟรมแล้วเทียบกับ <b>FCS</b> (Frame Check Sequence) ขนาด 4 byte ท้ายเฟรม ถ้าไม่ตรงแปลว่าข้อมูลเสียระหว่างทาง และเฟรมนั้นจะถูกทิ้งทันที ข้อสองคือส่งต่อระหว่างพอร์ตคนละความเร็วได้ เช่นรับเข้าที่ 1 Gbps แล้วส่งออกที่ 100 Mbps เพราะเฟรมพักรออยู่ในบัฟเฟอร์ได้ Cisco ใช้วิธีนี้เป็นหลัก</p><p>หลายคนคิดว่าการรอให้ครบทั้งเฟรมทำให้ช้ามาก ลองคิดเป็นตัวเลขดู เฟรม Ethernet ที่ใหญ่ที่สุดยาว 1,518 byte หรือราว 12,000 bit ที่ความเร็ว 1 Gbps ใช้เวลารับเพียงประมาณ 12 ไมโครวินาที และเฟรมเสียก็ไม่ถูกส่งไปเปลืองแบนด์วิดท์ของลิงก์ถัดไป</p><p>สวิตช์นับจำนวนเฟรมที่ถูกทิ้งเพราะ FCS ไม่ตรงไว้ด้วย ในงานจริงช่าง network ดูตัวนับ <b>CRC</b> จากคำสั่ง <code>show interfaces</code> ถ้าเลขนี้เพิ่มขึ้นเรื่อย ๆ มักแปลว่าสายหรือหัว RJ45 มีปัญหา ซึ่งโยงกลับไปเรื่องการเข้าหัวสายที่เคยทำใน Laboratory I</p>'},

  {id:10,type:'lesson',section:SEC_C,title:'Cut-Through และ Fragment-Free: ส่งเร็วขึ้น แต่ตรวจได้น้อยลง',
   fig:'<svg viewBox="0 0 600 254"><text x="150" y="20" class="f-tb" text-anchor="middle">Store-and-Forward</text><text x="450" y="20" class="f-tb" text-anchor="middle">Cut-Through</text><rect x="26" y="36" width="248" height="118" rx="7" class="f-box-g"/><rect x="44" y="56" width="212" height="26" rx="4" class="f-box"/><text x="150" y="74" class="f-ts" text-anchor="middle">รับเฟรมเข้ามาทั้งเฟรมก่อน</text><rect x="44" y="90" width="212" height="26" rx="4" class="f-box"/><text x="150" y="108" class="f-ts" text-anchor="middle">ตรวจ FCS หาข้อผิดพลาด</text><rect x="44" y="124" width="212" height="22" rx="4" class="f-box-g"/><text x="150" y="139" class="f-tg" text-anchor="middle">เฟรมเสีย = ทิ้ง</text><rect x="326" y="36" width="248" height="118" rx="7" class="f-box-am"/><rect x="344" y="56" width="212" height="26" rx="4" class="f-box"/><text x="450" y="74" class="f-ts" text-anchor="middle">อ่านแค่ MAC ปลายทาง</text><rect x="344" y="90" width="212" height="26" rx="4" class="f-box"/><text x="450" y="108" class="f-ts" text-anchor="middle">ส่งต่อทันทีไม่รอทั้งเฟรม</text><rect x="344" y="124" width="212" height="22" rx="4" class="f-box-am"/><text x="450" y="139" class="f-t" text-anchor="middle">ไม่ตรวจ FCS</text><text x="150" y="178" class="f-ts" text-anchor="middle">ช้ากว่า แต่ไม่ปล่อยเฟรมเสียผ่าน</text><text x="450" y="178" class="f-ts" text-anchor="middle">หน่วงต่ำกว่า 10 ไมโครวินาที</text><text x="150" y="200" class="f-tg" text-anchor="middle">Cisco เลือกใช้วิธีนี้เป็นหลัก</text><text x="450" y="200" class="f-ts" text-anchor="middle">รองรับพอร์ตคนละความเร็วไม่ได้</text><text x="300" y="236" class="f-ts" text-anchor="middle">Fragment-Free คือ Cut-Through ที่รออ่านครบ 64 byte ก่อน เพื่อคัดเฟรมสั้นผิดปกติทิ้ง</text></svg>',
   figCap:'ทั้งสองวิธีทำงานบนชิป ASIC จึงตัดสินใจได้เร็วมากทั้งคู่ ต่างกันที่รอครบเฟรมหรือไม่',
   body:'<p><b>Cut-Through</b> เริ่มส่งเฟรมต่อทันทีที่อ่าน Destination MAC จบและรู้พอร์ตขาออก Destination MAC อยู่ใน 6 byte แรกของเฟรม สวิตช์จึงเริ่มส่งได้ก่อนที่ส่วนที่เหลือของเฟรมจะมาถึง วิธีนี้เหมาะกับงานที่ต้องการความหน่วงต่ำกว่า 10 ไมโครวินาที เช่นเครือข่ายในศูนย์ข้อมูล</p><p>ข้อเสียมีสามข้อ ข้อแรกคือ Cut-Through ไม่ได้ตรวจ FCS เพราะ FCS อยู่ท้ายเฟรมและยังมาไม่ถึงตอนเริ่มส่ง เฟรมที่เสียแล้วจึงถูกส่งต่อออกไปด้วย ข้อสองตามมาจากข้อแรก ถ้าเครือข่ายมีเฟรมเสียมาก แบนด์วิดท์จะหมดไปกับการขนข้อมูลที่ปลายทางต้องทิ้งอยู่ดี ข้อสามคือรองรับพอร์ตคนละความเร็วไม่ได้ เพราะไม่มีบัฟเฟอร์มาคั่น เฟรมที่ไหลเข้ามาที่ 1 Gbps จะไหลออกพอร์ต 100 Mbps ไปพร้อมกันไม่ได้</p><p><b>Fragment-Free</b> อยู่ตรงกลางระหว่างสองวิธี เป็น Cut-Through ที่รออ่านให้ครบ <b>64 byte</b> แรกก่อนเริ่มส่ง 64 byte คือขนาดเฟรมที่เล็กที่สุดที่ Ethernet ยอมรับ เมื่อสัญญาณชนกันมักเหลือเศษเฟรมที่สั้นกว่า 64 byte เรียกว่า <b>Runt</b> การรอให้ครบ 64 byte จึงคัด Runt ทิ้งได้ แต่ก็ยังไม่ได้ตรวจ FCS ทั้งเฟรมแบบ Store-and-Forward</p><p>ถ้าสับสนระหว่างสามวิธี ให้ถามว่าสวิตช์เห็น FCS ก่อนส่งหรือเปล่า ถ้าเห็นคือ Store-and-Forward ถ้าไม่เห็นคือ Cut-Through หรือ Fragment-Free ซึ่งสองวิธีหลังต่างกันแค่ว่ารอ 6 byte หรือ 64 byte</p>'},

  {id:11,type:'checkpoint',section:SEC_C,q:'จับคู่คำกับคำอธิบายที่ตรงที่สุด',
   dragdrop:true,
   pairs:[
     {left:'Store-and-Forward',right:'ตรวจ FCS แล้วทิ้งเฟรมที่เสีย'},
     {left:'Cut-Through',right:'เริ่มส่งทันทีที่อ่าน Destination MAC จบ'},
     {left:'Fragment-Free',right:'รอให้ครบ 64 byte แรกเพื่อคัด Runt ทิ้ง'},
     {left:'ASIC',right:'ชิปเฉพาะทางที่ทำให้ตัดสินใจส่งต่อได้เร็วมาก'}
   ]},

  {id:12,type:'quiz',pick:3,section:SEC_C,
   title:'ทดสอบความรู้ก่อนไปเรื่องถัดไป',
   intro:'ตอบให้ครบทั้ง 3 ข้อแล้วกดตรวจคำตอบครั้งเดียว ต้องถูกทุกข้อจึงจะไปเรื่องถัดไปได้',
   pool:[
     {topic:T_C,section:SEC_C,q:'ข้อใดคือความต่างหลักระหว่าง Store-and-Forward กับ Cut-Through?',
      opts:['Store-and-Forward รับเฟรมครบแล้วตรวจ FCS ส่วน Cut-Through ส่งต่อทันทีโดยไม่ตรวจ','Store-and-Forward ใช้กับสาย Fiber ส่วน Cut-Through ใช้กับสายทองแดง','Store-and-Forward อ่าน IP ส่วน Cut-Through อ่าน MAC','Cut-Through ตรวจ FCS ได้ละเอียดกว่าเพราะอ่านทั้งเฟรม'],
      ans:0,exp:'Store-and-Forward รับเฟรมเข้าบัฟเฟอร์จนครบแล้วตรวจ FCS เฟรมเสียจะถูกทิ้ง ส่วน Cut-Through เริ่มส่งทันทีที่อ่าน MAC ปลายทางจบ จึงไม่ได้ตรวจ FCS เพราะ FCS อยู่ท้ายเฟรมซึ่งยังมาไม่ถึง'},
     {topic:T_C,section:SEC_C,q:'เหตุใด Cut-Through จึงรองรับกรณีพอร์ตขาเข้าและขาออกมีความเร็วต่างกันไม่ได้?',
      opts:['เพราะชิป ASIC รองรับความเร็วเดียวเท่านั้น','เพราะไม่มีบัฟเฟอร์เก็บเฟรมไว้ปรับจังหวะระหว่างสองความเร็ว','เพราะ MAC Address Table เก็บความเร็วของพอร์ตไว้ด้วย','เพราะมาตรฐาน Ethernet ห้ามไว้'],
      ans:1,exp:'Cut-Through ส่งต่อทันทีโดยไม่เก็บเฟรมไว้ จึงไม่มีบัฟเฟอร์มาคั่นจังหวะระหว่างพอร์ตที่เร็วต่างกัน ส่วน Store-and-Forward รับเฟรมเข้าบัฟเฟอร์ก่อนอยู่แล้ว จึงปรับให้ได้'},
     {topic:T_C,section:SEC_C,q:'Fragment-Free ต่างจาก Cut-Through ธรรมดาอย่างไร?',
      opts:['ตรวจ FCS ครบถ้วนเหมือน Store-and-Forward','รออ่านให้ครบ 64 byte แรกก่อนส่งต่อ เพื่อคัดเฟรมสั้นผิดปกติทิ้ง','ส่งเฟรมออกทุกพอร์ตเพื่อความเร็ว','ใช้ได้เฉพาะกับเฟรมที่มีขนาดใหญ่กว่า 1500 byte'],
      ans:1,exp:'Fragment-Free รออ่านครบ 64 byte แรกก่อนจึงเริ่มส่งต่อ เพราะเศษเฟรมที่เกิดจากการชนกัน เรียกว่า Runt มักสั้นกว่า 64 byte การรอให้ครบจึงคัดทิ้งได้ แต่ยังไม่ได้ตรวจ FCS แบบเต็มเหมือน Store-and-Forward'},
     {topic:T_C,section:SEC_C,q:'สวิตช์ที่ใช้ Store-and-Forward ได้รับเฟรมที่ค่า CRC ที่คำนวณได้ไม่ตรงกับ FCS ท้ายเฟรม จะทำอย่างไรกับเฟรมนั้น?',
      opts:['ส่งต่อไปตามปกติแล้วให้ปลายทางตรวจเอง','ขอให้ต้นทางส่งเฟรมนั้นมาใหม่','ส่งออกทุกพอร์ตเพื่อให้แน่ใจว่าถึงปลายทาง','ทิ้งเฟรมนั้นโดยไม่ส่งต่อ'],
      ans:3,exp:'FCS ไม่ตรงแปลว่าข้อมูลเสียระหว่างทาง Store-and-Forward จึงทิ้งเฟรมนั้น สวิตช์ไม่ได้ขอให้ต้นทางส่งใหม่ การส่งซ้ำเป็นหน้าที่ของชั้นบน เช่น TCP ที่ปลายทาง'},
     {topic:T_C,section:SEC_C,q:'ต้องเชื่อม Server ที่ต่อพอร์ต 1 Gbps กับเครื่องที่ต่อพอร์ต 100 Mbps บนสวิตช์ตัวเดียวกัน วิธีส่งต่อแบบใดรองรับกรณีนี้?',
      opts:['Store-and-Forward เพราะมีบัฟเฟอร์รองรับความเร็วที่ต่างกัน','Cut-Through เพราะส่งเร็วที่สุด','Fragment-Free เพราะรอแค่ 64 byte','ใช้ได้ทุกวิธีเท่ากัน'],
      ans:0,exp:'Store-and-Forward รับเฟรมเข้าบัฟเฟอร์จนครบก่อนส่ง จึงปรับจังหวะระหว่างพอร์ตที่เร็วต่างกันได้ ส่วน Cut-Through และ Fragment-Free ส่งต่อระหว่างที่เฟรมยังไหลเข้ามา จึงต้องการให้สองพอร์ตเร็วเท่ากัน'},
     {topic:T_C,section:SEC_C,q:'เหตุใด Cut-Through จึงตรวจ FCS ไม่ได้?',
      opts:['เพราะชิป ASIC ไม่มีวงจรคำนวณ CRC','เพราะ FCS ถูกตรวจที่ Router เท่านั้น','เพราะ FCS อยู่ท้ายเฟรม ซึ่งตอนเริ่มส่งต่อยังมาไม่ถึง','เพราะ Cut-Through ตัด FCS ออกก่อนส่งต่อ'],
      ans:2,exp:'Cut-Through เริ่มส่งทันทีที่อ่าน Destination MAC ใน 6 byte แรกจบ แต่ FCS อยู่ 4 byte สุดท้ายของเฟรม ตอนตัดสินใจส่งจึงยังไม่มี FCS ให้ตรวจ ข้อจำกัดนี้เกิดจากตำแหน่งของ FCS ในเฟรม ฮาร์ดแวร์ของสวิตช์ไม่ได้เป็นต้นเหตุ'}
   ]},

  // ── 2.2 Switching Domains (slide 13-15) ──
  {id:13,type:'lesson',section:SEC_D,title:'Collision Domain ขึ้นอยู่กับ Duplex',
   fig:'<svg viewBox="0 0 600 240"><text x="150" y="20" class="f-tb" text-anchor="middle">Half-Duplex</text><text x="450" y="20" class="f-tb" text-anchor="middle">Full-Duplex</text><rect x="30" y="34" width="240" height="120" rx="8" class="f-box-r"/><rect x="104" y="80" width="92" height="30" rx="5" class="f-box"/><text x="150" y="100" class="f-t" text-anchor="middle">ใช้สายร่วมกัน</text><text x="150" y="134" class="f-t" text-anchor="middle">รับหรือส่ง ทำได้ทีละอย่าง</text><rect x="330" y="34" width="240" height="120" rx="8" class="f-box-g"/><rect x="404" y="70" width="92" height="22" rx="4" class="f-box-a"/><text x="450" y="86" class="f-ts" text-anchor="middle">เส้นส่ง</text><rect x="404" y="98" width="92" height="22" rx="4" class="f-box-a"/><text x="450" y="114" class="f-ts" text-anchor="middle">เส้นรับ</text><text x="450" y="140" class="f-t" text-anchor="middle">รับและส่งพร้อมกันได้</text><text x="150" y="178" class="f-ts" text-anchor="middle">ส่งพร้อมกันเมื่อไหร่ = ชนกัน</text><text x="450" y="178" class="f-tg" text-anchor="middle">ไม่มีการชนกันเลย</text><text x="150" y="200" class="f-t" text-anchor="middle">มี Collision Domain</text><text x="450" y="200" class="f-tg" text-anchor="middle">Collision Domain หายไป</text><text x="300" y="228" class="f-ts" text-anchor="middle">อุปกรณ์ส่วนใหญ่ตั้ง duplex และความเร็วเป็น auto-negotiation มาจากโรงงาน</text></svg>',
   figCap:'ลิงก์ Full-duplex ไม่มีการชนกัน ส่วนลิงก์ Half-duplex ยังชนกันได้',
   body:'<p><b>Collision Domain</b> คือขอบเขตที่ถ้ามีอุปกรณ์สองตัวส่งข้อมูลพร้อมกัน สัญญาณจะชนกันและข้อมูลเสียทั้งคู่ ทั้งสองฝั่งต้องสุ่มเวลารอแล้วส่งใหม่ ซึ่งกินเวลาและทำให้เครือข่ายช้าลง</p><p>สิ่งที่บอกว่าจะเกิดการชนกันได้หรือไม่คือ <b>Duplex</b> ของลิงก์ จำนวนพอร์ตหรือยี่ห้ออุปกรณ์ไม่มีผล ลิงก์ <b>Full-duplex</b> มีเส้นสัญญาณแยกสำหรับรับและส่ง สองฝั่งส่งพร้อมกันได้โดยไม่รบกวนกัน ลิงก์นั้นจึงไม่มี Collision Domain เลย แต่ถ้าฝั่งใดฝั่งหนึ่งยังเป็น <b>Half-duplex</b> ซึ่งต้องผลัดกันรับผลัดกันส่ง การชนกันก็เกิดได้อีก และสองฝั่งต้องแย่งแบนด์วิดท์กัน</p><p>สวิตช์จึงทำให้เครือข่ายเร็วกว่าฮับมาก ฮับทำซ้ำสัญญาณออกทุกพอร์ต ทุกเครื่องจึงอยู่ใน Collision Domain เดียวกัน ยิ่งต่อเครื่องเยอะยิ่งชนกันบ่อย จนถึงจุดที่เพิ่มเครื่องแล้วเครือข่ายช้าลง สวิตช์แยกแต่ละลิงก์ออกจากกัน และถ้าลิงก์เป็น Full-duplex ก็ไม่มีการชนกันเหลืออยู่</p><p>อุปกรณ์สมัยใหม่เกือบทั้งหมด รวมถึงของ Cisco และ Microsoft ตั้งค่า duplex และความเร็วเป็น <b>auto-negotiation</b> มาจากโรงงาน คือตกลงกับอีกฝั่งเองโดยอัตโนมัติ ปัญหาที่เจอบ่อยในงานจริงคือฝั่งหนึ่งถูกตั้งค่าตายตัว ส่วนอีกฝั่งยังเป็น auto ฝั่ง auto จะตกไปใช้ Half-duplex และเกิดการชนกันบนลิงก์ที่ควรเป็น Full-duplex อาการที่เห็นคือเครือข่ายช้าผิดปกติ ทั้งที่สายและพอร์ตดูปกติทุกอย่าง</p>'},

  {id:14,type:'lesson',section:SEC_D,title:'Broadcast Domain: ขอบเขตที่สวิตช์แบ่งไม่ได้',
   fig:'<svg viewBox="0 0 600 248"><text x="300" y="20" class="f-tb" text-anchor="middle">สวิตช์กี่ตัวก็ยังเป็น Broadcast Domain เดียว</text><rect x="26" y="36" width="364" height="142" rx="8" class="f-box-am"/><rect x="76" y="92" width="80" height="30" rx="5" class="f-box-a"/><text x="116" y="112" class="f-ta" text-anchor="middle">SW1</text><rect x="246" y="92" width="80" height="30" rx="5" class="f-box-a"/><text x="286" y="112" class="f-ta" text-anchor="middle">SW2</text><line x1="156" y1="107" x2="244" y2="107" class="f-ln-a"/><rect x="44" y="50" width="44" height="26" rx="4" class="f-box"/><text x="66" y="68" class="f-ts" text-anchor="middle">A</text><rect x="44" y="138" width="44" height="26" rx="4" class="f-box"/><text x="66" y="156" class="f-ts" text-anchor="middle">B</text><rect x="328" y="50" width="44" height="26" rx="4" class="f-box"/><text x="350" y="68" class="f-ts" text-anchor="middle">C</text><rect x="328" y="138" width="44" height="26" rx="4" class="f-box"/><text x="350" y="156" class="f-ts" text-anchor="middle">D</text><rect x="430" y="36" width="144" height="142" rx="8" class="f-box"/><rect x="462" y="92" width="80" height="30" rx="5" class="f-box-g"/><text x="502" y="112" class="f-tg" text-anchor="middle">Router</text><rect x="480" y="50" width="44" height="26" rx="4" class="f-box"/><text x="502" y="68" class="f-ts" text-anchor="middle">E</text><line x1="390" y1="107" x2="428" y2="107" class="f-ln-d"/><text x="409" y="98" class="f-ts" text-anchor="middle">หยุด</text><text x="208" y="200" class="f-ts" text-anchor="middle">A ส่ง Broadcast → B, C, D ได้รับหมด</text><text x="502" y="200" class="f-tg" text-anchor="middle">E ไม่ได้รับ</text><text x="300" y="234" class="f-ts" text-anchor="middle">มีแต่อุปกรณ์ Layer 3 เท่านั้นที่ตัด Broadcast Domain ได้</text></svg>',
   figCap:'สวิตช์ที่เพิ่มเข้ามาทำให้ Broadcast Domain ใหญ่ขึ้น จำนวนวงยังเท่าเดิม',
   body:'<p><b>Broadcast Domain</b> คือขอบเขตที่เฟรม Broadcast ไปถึง เมื่อสวิตช์ได้รับเฟรมที่มี Destination MAC เป็น Broadcast มันจะ Flood ออกทุกพอร์ตยกเว้นพอร์ตขาเข้าเสมอ ไม่ว่าตารางจะมีข้อมูลครบแค่ไหน</p><p>ขอบเขตนี้ครอบคลุมอุปกรณ์ Layer 1 และ Layer 2 ทั้งหมดใน LAN เดียวกัน ต่อสวิตช์กันกี่ตัวก็ยังนับเป็นวงเดียว และ<u>การเพิ่มสวิตช์หรือฮับเข้าไปทำให้วงนั้นใหญ่ขึ้น</u> จำนวนวงไม่ได้เพิ่ม</p><p>อุปกรณ์ที่ตัด Broadcast Domain ได้มีแค่<b>อุปกรณ์ Layer 3</b> อย่าง Router เพราะ Router ไม่ส่งต่อเฟรม Broadcast ข้ามอินเทอร์เฟซ ตรงที่มี Router คั่นอยู่จึงเป็นเส้นแบ่งวง</p><p>Broadcast เกิดขึ้นตลอดเวลาและจำเป็นต่อการทำงาน เช่น <b>ARP</b> ที่ถามหา MAC ของ IP ปลายทาง และ <b>DHCP Discover</b> ตอนเครื่องขอ IP แต่ถ้าวงใหญ่เกินไป ทุกเครื่องต้องรับและประมวลผล Broadcast ของเครื่องอื่นทั้งหมด เสียทั้งแบนด์วิดท์และ CPU จนเครือข่ายติดขัด</p><p>สองเรื่องนี้ต้องแยกให้ออก สวิตช์ตัด Collision Domain ได้ แต่ทำให้ Broadcast Domain ใหญ่ขึ้น ถ้าจะแบ่ง Broadcast Domain ต้องใช้ Router หรือ <b>VLAN</b> ซึ่งแบ่งสวิตช์ตัวเดียวออกเป็นหลายวงในเชิงตรรกะโดยไม่ต้องเพิ่มฮาร์ดแวร์ VLAN เป็นเนื้อหาของ Lab 3 และเรื่องในบทนี้คือเหตุผลที่ต้องมี VLAN</p>'},

  {id:15,type:'lesson',section:SEC_D,title:'ตัวอย่าง: นับขอบเขตจาก Topology',
   fig:'<svg viewBox="0 0 600 260"><rect x="16" y="88" width="264" height="126" rx="8" class="f-ln-d"/><rect x="372" y="88" width="216" height="166" rx="8" class="f-ln-d"/><rect x="440" y="168" width="140" height="82" rx="6" class="f-box-r"/><text x="26" y="80" class="f-ts">Broadcast วงที่ 1</text><text x="588" y="80" class="f-ts" text-anchor="end">Broadcast วงที่ 2</text><rect x="250" y="20" width="100" height="36" rx="6" class="f-box-g"/><text x="300" y="43" class="f-tg" text-anchor="middle">R1</text><line x1="270" y1="56" x2="150" y2="100" class="f-ln-a"/><line x1="330" y1="56" x2="450" y2="100" class="f-ln-a"/><text x="196" y="66" class="f-ts" text-anchor="middle">G0/0</text><text x="404" y="66" class="f-ts" text-anchor="middle">G0/1</text><rect x="90" y="100" width="100" height="34" rx="6" class="f-box-a"/><text x="140" y="122" class="f-ta" text-anchor="middle">SW1</text><rect x="410" y="100" width="100" height="34" rx="6" class="f-box-a"/><text x="460" y="122" class="f-ta" text-anchor="middle">SW2</text><line x1="140" y1="134" x2="56" y2="176" class="f-ln"/><line x1="140" y1="134" x2="140" y2="176" class="f-ln"/><line x1="140" y1="134" x2="224" y2="176" class="f-ln"/><rect x="30" y="176" width="52" height="26" rx="4" class="f-box"/><text x="56" y="194" class="f-ts" text-anchor="middle">PC1</text><rect x="114" y="176" width="52" height="26" rx="4" class="f-box"/><text x="140" y="194" class="f-ts" text-anchor="middle">PC2</text><rect x="198" y="176" width="52" height="26" rx="4" class="f-box"/><text x="224" y="194" class="f-ts" text-anchor="middle">PC3</text><line x1="460" y1="134" x2="412" y2="176" class="f-ln"/><line x1="460" y1="134" x2="500" y2="176" class="f-ln-d"/><rect x="386" y="176" width="52" height="26" rx="4" class="f-box"/><text x="412" y="194" class="f-ts" text-anchor="middle">PC6</text><rect x="470" y="176" width="60" height="26" rx="4" class="f-box-am"/><text x="500" y="194" class="f-t" text-anchor="middle">Hub</text><line x1="500" y1="202" x2="470" y2="222" class="f-ln-d"/><line x1="500" y1="202" x2="546" y2="222" class="f-ln-d"/><rect x="444" y="222" width="52" height="24" rx="4" class="f-box"/><text x="470" y="239" class="f-ts" text-anchor="middle">PC4</text><rect x="520" y="222" width="52" height="24" rx="4" class="f-box"/><text x="546" y="239" class="f-ts" text-anchor="middle">PC5</text></svg>',
   figCap:'เส้นทึบคือลิงก์ Full-duplex เส้นประคือ Half-duplex กรอบสีแดงคือส่วนเดียวที่ยังเกิดการชนกันได้',
   body:'<p>โจทย์นับขอบเขตออกสอบบ่อย และใช้เช็คได้ดีว่าเข้าใจสองหน้าก่อนหน้านี้หรือแค่จำ หลักการมีสองข้อ ข้อแรก <b>Broadcast Domain นับตามอินเทอร์เฟซของ Router ที่มี LAN อยู่ด้านหลัง</b> เพราะ Router เป็นอุปกรณ์เดียวที่ตัดวงได้ ข้อสอง <b>Collision Domain ที่ยังชนกันได้ นับเฉพาะส่วนที่ทำงานแบบ Half-duplex</b> ตามที่ module นี้อธิบายว่า Full-duplex ทำให้การชนกันหมดไป</p><p>ในรูปตัวอย่าง R1 มีสองอินเทอร์เฟซ G0/0 ต่อ SW1 และ G0/1 ต่อ SW2 ฝั่ง SW1 มี PC สามเครื่องต่อแบบ Full-duplex ทุกลิงก์ ฝั่ง SW2 มี PC6 ต่อแบบ Full-duplex และมีฮับหนึ่งตัวที่ต่อ PC4 กับ PC5</p><p>นับ <b>Broadcast Domain</b> ก่อน ทุกอย่างหลัง G0/0 เป็นวงที่หนึ่ง ทุกอย่างหลัง G0/1 รวมฮับด้วยเป็นวงที่สอง ได้ 2 วง สวิตช์และฮับทำให้แต่ละวงใหญ่ขึ้นเท่านั้น จำนวนวงไม่เปลี่ยน</p><p>ต่อมานับ <b>Collision Domain ที่ชนกันได้</b> ตัดลิงก์ Full-duplex ทั้งหมดออก จะเหลือแค่ฮับ ฮับทำซ้ำสัญญาณออกทุกพอร์ตและทำงานแบบ Half-duplex เสมอ ตัวฮับ PC4 PC5 และพอร์ตของ SW2 ที่ต่อกับฮับจึงอยู่ในวงชนกันเดียวกัน ได้ 1 วง</p><p>ข้อผิดพลาดที่เจอบ่อยคือนับฮับเป็นหนึ่งวงต่อหนึ่งพอร์ตเหมือนสวิตช์ หรือนับสวิตช์ตัวละหนึ่ง Broadcast Domain ทั้งสองแบบผิดเพราะไปนับจำนวนกล่อง ทั้งที่ควรดูว่ากล่องนั้นทำงานชั้นไหน และลิงก์เป็น duplex แบบใด</p>'},

  {id:16,type:'calc',section:SEC_D,title:'แบบฝึกหัด: นับขอบเขตจาก Topology',
   scenario:'Router <b>R2</b> มีสามอินเทอร์เฟซที่ต่อ LAN: <b>G0/0</b> ต่อ SW-A ซึ่งมี PC 4 เครื่องต่อแบบ Full-duplex ทุกลิงก์ <b>G0/1</b> ต่อ SW-B ซึ่งมี PC 2 เครื่องต่อแบบ Full-duplex และอีก 1 เครื่องที่พอร์ตถูกตั้งค่าเป็น Half-duplex ส่วน <b>G0/2</b> ต่อฮับที่มี PC 3 เครื่อง (ลิงก์ระหว่าง Router กับสวิตช์เป็น Full-duplex) ให้ตอบเป็นตัวเลข',
   fields:[
     {key:'bcast',label:'จำนวน Broadcast Domain',placeholder:'ตัวเลข'},
     {key:'coll',label:'จำนวน Collision Domain ที่ยังเกิดการชนกันได้',placeholder:'ตัวเลข'}
   ],
   answer:{bcast:'3',coll:'2'},
   exp:'Broadcast Domain นับตามอินเทอร์เฟซของ R2 ที่ต่อ LAN คือ G0/0, G0/1 และ G0/2 ได้ 3 วง ส่วน Collision Domain ที่ชนกันได้มีสองจุด คือลิงก์ Half-duplex บน SW-B หนึ่งวง และฮับที่ G0/2 ซึ่งพอร์ตของ R2 กับ PC ทั้ง 3 เครื่องใช้สื่อกลางร่วมกันอีกหนึ่งวง ลิงก์ Full-duplex ที่เหลือไม่มีการชนกัน'},

  {id:17,type:'lesson',section:SEC_D,title:'สวิตช์ลดความแออัดของเครือข่ายได้อย่างไร',
   fig:'<svg viewBox="0 0 600 200"><rect x="20" y="16" width="270" height="76" rx="7" class="f-box-a"/><rect x="310" y="16" width="270" height="76" rx="7" class="f-box-a"/><rect x="20" y="108" width="270" height="76" rx="7" class="f-box-a"/><rect x="310" y="108" width="270" height="76" rx="7" class="f-box-a"/><text x="155" y="46" class="f-ta" text-anchor="middle">Fast Port Speeds</text><text x="155" y="70" class="f-ts" text-anchor="middle">พอร์ตเร็วได้ถึง 100 Gbps คิวสั้นลง</text><text x="445" y="46" class="f-ta" text-anchor="middle">Fast Internal Switching</text><text x="445" y="70" class="f-ts" text-anchor="middle">บัสภายในหรือ shared memory ที่เร็ว</text><text x="155" y="138" class="f-ta" text-anchor="middle">Large Frame Buffers</text><text x="155" y="162" class="f-ts" text-anchor="middle">พักเฟรมไว้เมื่อเข้ามาพร้อมกันมาก</text><text x="445" y="138" class="f-ta" text-anchor="middle">High Port Density</text><text x="445" y="162" class="f-ts" text-anchor="middle">24–48 พอร์ต ต่อได้มาก ต้นทุนต่ำ</text></svg>',
   figCap:'สี่คุณสมบัติจาก module ที่ทำงานร่วมกับ MAC Address Table และ Full-duplex',
   body:'<p>เราเห็นแล้วว่าสวิตช์ใช้ Full-duplex กำจัดการชนกัน และใช้ MAC Address Table ส่งเฟรมตรงไปยังพอร์ตปลายทาง แต่สวิตช์ระดับองค์กรยังต้องรับข้อมูลปริมาณมากโดยไม่ติดขัดด้วย module นี้ยกคุณสมบัติของตัวสวิตช์ที่ช่วยเรื่องนี้มาสี่ข้อ</p><p><b>Fast Port Speeds</b> คือพอร์ตความเร็วสูง บางรุ่นมีพอร์ตถึง 100 Gbps พอร์ตยิ่งเร็ว เฟรมยิ่งอยู่บนสายสั้นลง คิวก็สั้นตาม <b>Fast Internal Switching</b> คือการส่งข้อมูลระหว่างพอร์ตภายในเครื่องผ่านบัสที่เร็วหรือหน่วยความจำร่วม (shared memory) ถ้าภายในช้ากว่าผลรวมความเร็วของพอร์ต เฟรมจะไปกองอยู่ข้างในแม้สายภายนอกจะว่าง <b>Large Frame Buffers</b> คือบัฟเฟอร์ขนาดใหญ่สำหรับพักเฟรมเมื่อมีเฟรมเข้ามาพร้อมกันจำนวนมาก เช่นหลายเครื่องส่งหา Server เครื่องเดียวพร้อมกัน ถ้าบัฟเฟอร์เต็ม เฟรมที่มาทีหลังจะถูกทิ้ง <b>High Port Density</b> คือมีพอร์ตจำนวนมากในเครื่องเดียว เช่น 24 หรือ 48 พอร์ต ต่ออุปกรณ์ได้มากด้วยต้นทุนต่ำ และ traffic ระหว่างเครื่องบนสวิตช์ตัวเดียวกันวิ่งอยู่ภายในเครื่อง ไม่ต้องข้ามลิงก์ไปสวิตช์อื่น</p><p>บางคนคิดว่าบัฟเฟอร์ใหญ่ช่วยแก้ปัญหา Broadcast ที่มากเกินไปได้ แต่บัฟเฟอร์แค่พักเฟรมไว้ Broadcast ทุกเฟรมก็ยังต้องถูก Flood ไปทุกเครื่องเหมือนเดิม วิธีแก้คือทำให้วงเล็กลงด้วย Router หรือ VLAN ซึ่งจะเรียนใน Lab 3</p>'},

  {id:18,type:'checkpoint',section:SEC_D,q:'จับคู่คุณสมบัติของสวิตช์กับหน้าที่ในการลดความแออัด',
   dragdrop:true,
   pairs:[
     {left:'Fast Port Speeds',right:'พอร์ตความเร็วสูง บางรุ่นถึง 100 Gbps'},
     {left:'Fast Internal Switching',right:'ส่งข้อมูลภายในผ่านบัสที่เร็วหรือหน่วยความจำร่วม'},
     {left:'Large Frame Buffers',right:'พักเฟรมไว้ชั่วคราวเมื่อมีเฟรมเข้ามาจำนวนมาก'},
     {left:'High Port Density',right:'มีพอร์ตจำนวนมาก ต่ออุปกรณ์ได้มากด้วยต้นทุนต่ำ'}
   ]},

  {id:19,type:'quiz',pick:3,section:SEC_D,
   title:'ทดสอบความรู้ก่อนสรุปท้ายบท',
   intro:'ตอบให้ครบทั้ง 3 ข้อแล้วกดตรวจคำตอบครั้งเดียว ต้องถูกทุกข้อจึงจะไปเรื่องถัดไปได้',
   pool:[
     {topic:T_D,section:SEC_D,q:'ลิงก์ระหว่างสวิตช์กับเครื่องคอมพิวเตอร์ทำงานแบบ Full-duplex จะมี Collision Domain หรือไม่?',
      opts:['มี เพราะทุกลิงก์ย่อมมีโอกาสชนกันเสมอ','ไม่มี เพราะรับและส่งใช้คนละเส้นสัญญาณ จึงไม่เกิดการชนกัน','มี แต่เฉพาะตอนที่ส่งข้อมูลขนาดใหญ่','ไม่มี เพราะสวิตช์ตรวจ FCS ให้แล้ว'],
      ans:1,exp:'Full-duplex มีเส้นสัญญาณแยกสำหรับรับและส่ง ทั้งสองฝั่งจึงส่งพร้อมกันได้โดยไม่รบกวนกัน การชนกันหมดไปจากลิงก์นั้น ส่วน Half-duplex ที่ผลัดกันรับส่งจะยังมี Collision Domain อยู่'},
     {topic:T_D,section:SEC_D,q:'นำสวิตช์ 3 ตัวมาต่อกันเป็นเครือข่ายเดียวโดยยังไม่ได้ตั้งค่า VLAN จะมี Broadcast Domain กี่วง?',
      opts:['3 วง วงละตัว','1 วง เพราะสวิตช์ขยาย Broadcast Domain ไม่ได้แบ่งมัน','นับตามจำนวนพอร์ตที่ใช้งานอยู่ทั้งหมด','ไม่มีเลย จนกว่าจะมีเครื่องส่ง Broadcast'],
      ans:1,exp:'Broadcast Domain ครอบคลุมอุปกรณ์ Layer 1 และ Layer 2 ทั้งหมดใน LAN นั้น การเพิ่มสวิตช์จึงทำให้วงใหญ่ขึ้นโดยจำนวนวงยังเท่าเดิม ต้องใช้ Router หรือ VLAN จึงจะแบ่งได้'},
     {topic:T_D,section:SEC_D,q:'อุปกรณ์ใดที่ตัด Broadcast Domain ออกจากกันได้?',
      opts:['ฮับ เพราะทำซ้ำสัญญาณออกทุกพอร์ต','สวิตช์ เพราะมี MAC Address Table','อุปกรณ์ Layer 3 อย่าง Router','อุปกรณ์ใดก็ได้ที่รองรับ Full-duplex'],
      ans:2,exp:'มีแต่อุปกรณ์ Layer 3 อย่าง Router ที่ไม่ส่งต่อเฟรม Broadcast ข้ามอินเทอร์เฟซ จุดที่ Router ขวางอยู่จึงเป็นเส้นแบ่งวง ส่วนสวิตช์และฮับเป็นอุปกรณ์ Layer 2 และ Layer 1 ซึ่งอยู่ในวงเดียวกันทั้งหมด'},
     {topic:T_D,section:SEC_D,q:'PC 3 เครื่องต่อเข้าฮับตัวเดียวกัน แล้วฮับต่อเข้าพอร์ตหนึ่งของสวิตช์ กลุ่มนี้มี Collision Domain ที่ยังชนกันได้กี่วง?',
      opts:['1 วง เพราะฮับทำงานแบบ Half-duplex และทุกพอร์ตใช้สื่อกลางร่วมกัน','3 วง วงละเครื่อง','4 วง นับรวมพอร์ตของสวิตช์ด้วย','ไม่มีเลย เพราะต่อเข้าสวิตช์แล้ว'],
      ans:0,exp:'ฮับทำซ้ำสัญญาณออกทุกพอร์ตและทำงานแบบ Half-duplex เครื่องทั้งสามกับพอร์ตสวิตช์ที่ต่อฮับจึงใช้สื่อกลางร่วมกันเป็นวงชนกันเดียว การต่อฮับเข้ากับสวิตช์ไม่ได้ทำให้ฝั่งฮับหายจากการชนกัน'},
     {topic:T_D,section:SEC_D,q:'Router มีอินเทอร์เฟซที่ต่อ LAN อยู่ 4 ช่อง โดยช่องหนึ่งต่อสวิตช์ 2 ตัวที่ต่อพ่วงกัน อีกสามช่องต่อสวิตช์ช่องละ 1 ตัว เครือข่ายนี้มี Broadcast Domain กี่วง?',
      opts:['1 วง เพราะใช้ Router ตัวเดียว','5 วง ตามจำนวนสวิตช์ทั้งหมด','นับตามจำนวน PC ทั้งหมด','4 วง ตามจำนวนอินเทอร์เฟซของ Router ที่ต่อ LAN'],
      ans:3,exp:'Router ตัด Broadcast Domain ที่อินเทอร์เฟซแต่ละช่อง จึงได้ 4 วง ส่วนสวิตช์ 2 ตัวที่ต่อพ่วงกันอยู่หลังอินเทอร์เฟซเดียวกันยังเป็นวงเดียว เพราะสวิตช์ทำได้แค่ขยายวง'},
     {topic:T_D,section:SEC_D,q:'หลายเครื่องส่งข้อมูลหา Server เครื่องเดียวพร้อมกันในช่วงเวลาสั้น ๆ คุณสมบัติใดของสวิตช์ที่ช่วยไม่ให้เฟรมถูกทิ้งทันที?',
      opts:['High Port Density','Large Frame Buffers','Cut-Through Switching','Auto-negotiation'],
      ans:1,exp:'Large Frame Buffers พักเฟรมไว้ชั่วคราวเมื่อมีเฟรมเข้ามาพร้อมกันมากกว่าที่พอร์ตขาออกจะส่งทัน ถ้าไม่มีบัฟเฟอร์หรือบัฟเฟอร์เต็ม เฟรมที่มาทีหลังจะถูกทิ้ง ส่วน Cut-Through ไม่มีบัฟเฟอร์มาคั่นเลย'}
   ]},

  {id:100,type:'review',final:true,fromQuizzes:true,section:'สรุปท้ายบท',
   title:'ทบทวนรวมท้ายบท Ch.1 Switching Concepts',
   intro:'ตอบให้ครบทุกข้อแล้วกดตรวจคำตอบครั้งเดียว ข้อที่ยังผิดจะถูกคืนกลับมาให้แก้ใหม่',
   pool:[
     {topic:T_A,type:'checkpoint',final:true,section:'สรุปท้ายบท',
      q:'เพิ่งเสียบสายเข้าสวิตช์แล้วสั่ง show mac address-table ทันที ปรากฏว่าตารางว่าง สาเหตุที่เป็นไปได้มากที่สุดคือข้อใด?',
      opts:['สวิตช์เสียหายต้องเปลี่ยนเครื่องใหม่','ยังไม่มีเครื่องใดส่งเฟรมออกมา สวิตช์จึงยังไม่มีอะไรให้เรียนรู้','ต้องตั้ง IP Address ให้สวิตช์ก่อนตารางจึงจะทำงาน','ตารางจะแสดงผลเฉพาะตอนที่เปิดโหมด Cut-Through'],
      ans:1,exp:'สวิตช์เรียนรู้จาก Source MAC ของเฟรมที่วิ่งผ่านเท่านั้น ถ้ายังไม่มีเครื่องใดส่งข้อมูลออกมา ตารางย่อมว่าง ลอง ping สักครั้งแล้วดูใหม่จะมีข้อมูลทันที'},
     // `dragdrop:true` is what the renderer and grader read. This item used to
     // say `type:'dragdrop'` instead, which drew an empty card that
     // gradeItem() could only ever mark wrong — a review that drew it could
     // not be passed.
     {topic:T_A,type:'checkpoint',dragdrop:true,final:true,section:'สรุปท้ายบท',
      q:'จับคู่คำศัพท์กับความหมายที่ตรงที่สุด',
      pairs:[
        {left:'Ingress',right:'พอร์ตที่เฟรมเดินทางเข้ามา'},
        {left:'Egress',right:'พอร์ตที่เฟรมเดินทางออกไป'},
        {left:'Learn',right:'จด Source MAC ลงตาราง'},
        {left:'Flood',right:'ส่งออกทุกพอร์ตเมื่อยังไม่รู้จักปลายทาง'}
      ]},
     {topic:T_B,type:'checkpoint',final:true,section:'สรุปท้ายบท',
      q:'เปิดตารางของ SW1 แล้วพบว่าพอร์ต Fa0/24 มี MAC ผูกอยู่ 12 แถว ขณะที่พอร์ตอื่นมีพอร์ตละ 1 แถว ข้อใดอธิบายได้ดีที่สุด?',
      opts:['Fa0/24 ต่อไปยังสวิตช์อีกตัว ซึ่งมีเครื่องอยู่ด้านหลังหลายเครื่อง','Fa0/24 เสีย ทำให้ตารางบันทึกแถวซ้ำ','สวิตช์จด MAC ของตัวเองซ้ำไว้ที่พอร์ตนั้น','Fa0/24 ถูกตั้งค่าเป็น Half-duplex'],
      ans:0,exp:'ทุกเฟรมจากเครื่องที่อยู่หลังสวิตช์อีกตัววิ่งเข้ามาทางพอร์ตที่ต่อระหว่างสวิตช์ SW1 จึงจด MAC ของเครื่องเหล่านั้นทั้งหมดไว้ที่ Fa0/24 หนึ่งพอร์ตหลาย MAC เป็นลักษณะปกติของพอร์ตแบบนี้'},
     {topic:T_C,type:'checkpoint',final:true,section:'สรุปท้ายบท',
      q:'สวิตช์ที่ใช้ Cut-Through อยู่ในเครือข่ายที่มีสายเสียหลายเส้น ผลที่ตามมาคืออะไร?',
      opts:['เฟรมเสียถูกทิ้งที่สวิตช์ก่อนส่งต่อ','สวิตช์ขอให้ต้นทางส่งเฟรมใหม่ทุกครั้ง','เฟรมเสียถูกส่งต่อไปถึงปลายทาง และกินแบนด์วิดท์ของลิงก์ถัดไป','ไม่ได้รับผลกระทบ เพราะ Cut-Through เร็วกว่า'],
      ans:2,exp:'Cut-Through ไม่ได้ตรวจ FCS จึงส่งเฟรมเสียต่อไปด้วย ปลายทางต้องทิ้งเฟรมเหล่านั้นอยู่ดี แต่แบนด์วิดท์ของทุกลิงก์ระหว่างทางถูกใช้ไปแล้ว ถ้าเฟรมเสียมากจึงเกิดปัญหาแบนด์วิดท์'},
     {topic:T_D,type:'checkpoint',final:true,section:'สรุปท้ายบท',
      q:'เครือข่ายหนึ่งช้าผิดปกติ ตรวจแล้วพบว่าพอร์ตฝั่งสวิตช์ถูกตั้งค่า duplex ไว้ตายตัว แต่ฝั่งเครื่องยังเป็น auto ผลที่ตามมาคืออะไร?',
      opts:['ทั้งสองฝั่งจะตกลงใช้ความเร็วสูงสุดที่รองรับได้','ฝั่ง auto มักเดาเป็น Half-duplex ทำให้เกิดการชนกันบนลิงก์ที่ควรเป็น Full-duplex','ลิงก์จะไม่ขึ้นสถานะ up เลย','สวิตช์จะเปลี่ยนไปใช้ Store-and-Forward โดยอัตโนมัติ'],
      ans:1,exp:'เมื่อฝั่งหนึ่งถูกตั้งค่าตายตัวและอีกฝั่งเป็น auto การเจรจาจะไม่สมบูรณ์ ฝั่ง auto มักเลือก Half-duplex ผลคือเกิดการชนกันบนลิงก์ที่ควรจะไม่มีเลย อาการที่เห็นคือช้าผิดปกติทั้งที่สายและพอร์ตดูปกติ'},
     {topic:T_D,type:'checkpoint',final:true,section:'สรุปท้ายบท',
      q:'ข้อใดสรุปผลของสวิตช์ต่อขอบเขตทั้งสองแบบได้ถูกต้อง?',
      opts:['แบ่งได้ทั้ง Collision Domain และ Broadcast Domain','แบ่ง Broadcast Domain ได้ แต่ขยาย Collision Domain','แบ่ง Collision Domain ได้ แต่ขยาย Broadcast Domain','ไม่มีผลกับขอบเขตทั้งสองแบบ'],
      ans:2,exp:'สวิตช์แยกแต่ละลิงก์ออกเป็น Collision Domain ของตัวเอง และเมื่อเป็น Full-duplex การชนกันก็หมดไป แต่มัน Flood เฟรม Broadcast ออกทุกพอร์ตเสมอ การเพิ่มสวิตช์จึงขยาย Broadcast Domain ให้ใหญ่ขึ้น'}
   ]}
] as TheoryStep[];
