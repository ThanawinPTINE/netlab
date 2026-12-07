/* NETLab — Laboratory II, Lab 2 (Basic Switch Configuration).
   Rebuilt 2026-12-01 against the course's own worksheet, "Lab - Basic Switch
   Configuration" (Cisco NetAcad SRWE Module 1). Device names, addresses,
   passwords and the VLAN number are the worksheet's, not invented:

     S1   VLAN 99 SVI   192.168.1.2 /24      gateway 192.168.1.1
     PC-A NIC           192.168.1.10 /24     attached to F0/6
     enable secret      class
     console / vty      cisco   (the worksheet uses Telnet, not SSH)

   Management lives on VLAN 99 rather than VLAN 1 because the worksheet makes
   that its point: moving it off the default VLAN is the practice being taught,
   and the SVI deliberately stays down until a port is assigned to VLAN 99 — the
   step students most often skip.

   Every cmdHint.desc states the value the step needs. A task line that says
   "set the enable secret" without naming the password is unanswerable, and the
   student is scored wrong for it.

   The task lines say what to achieve and why, never the command itself: a line
   reading "type enable" turns the lab into copy-typing. Values the student
   cannot derive (passwords, addresses, banner text, the port range) stay in;
   the command keyword is what the student works out, with the AI tutor and
   the แสดงเฉลย button behind it. */
import {
  CONFT_PAT,
  ENABLE_PAT,
  END_OR_EXIT_PAT,
  EXIT_PAT,
  LOGGING_SYNCHRONOUS_PAT,
  LOGIN_PAT,
  NOSHUT_PAT,
  NO_IP_DOMAIN_LOOKUP_PAT,
  SERVICE_PASSWORD_ENCRYPTION_PAT,
  SHOW_MAC_TABLE_PAT,
  bannerMotdPat,
  enableSecretPat,
  descriptionPat,
  fastIfPat,
  hostnamePat,
  ifRangePat,
  ipAddrPat,
  ipDefaultGatewayPat,
  lineConsolePat,
  linePasswordPat,
  lineVtyPat,
  switchportAccessVlanPat,
  vlanIfPat,
  vlanPat,
  writeMemPat,
} from '../../lib/ciscoPatterns';
import type { PretestQuestion, Step, TopoLink, TopoNode } from '../../types/configLab';

export const NODES: TopoNode[] = [
  { id: 'PC-A', x: 150, role: 'host' },
  { id: 'S1', x: 460, role: 'switch' },
];

export const LINKS: TopoLink[] = [
  // The host side carries no interface label, as in every Laboratory I lab: a
  // PC's "NIC" adds nothing and its text box overlapped PC-A's address label.
  { from: 'PC-A', to: 'S1', subnet: '192.168.1.0/24', if1: '', if2: 'F0/6', activateOnSteps: [7, 200] },
];

export const STEPS: Step[] = [
  {
    id: 1,
    router: 'S1',
    name: 'S1: เข้าโหมดตั้งค่า',
    short: 'S1 enable',
    mode: 'exec',
    prompt: 'Switch>',
    cmdHint: {
      cmd: 'Switch> enable',
      desc: 'เข้า Privileged EXEC แล้วต่อด้วยโหมด Global Configuration',
    },
    hints: [
      { cmd: 'Switch> enable', desc: 'เข้าโหมด Privileged EXEC' },
      { cmd: 'Switch# configure terminal', desc: 'เข้าโหมด Global Configuration เพื่อเริ่มตั้งค่า' },
    ],
    answer: 'enable\nconfigure terminal',
    commands: [
      { mode: 'exec', pat: ENABLE_PAT, next: 'exec-priv', pr: 'Switch#', adv: false, msg: '' },
      {
        mode: 'exec-priv',
        pat: CONFT_PAT,
        next: 'config',
        pr: 'Switch(config)#',
        adv: true,
        msg: 'Enter configuration commands, one per line.  End with CNTL/Z.',
      },
    ],
  },
  {
    id: 2,
    router: 'S1',
    name: 'S1: ตั้งชื่อ ปิด DNS lookup และเข้ารหัสรหัสผ่าน',
    short: 'S1 hostname',
    mode: 'config',
    prompt: 'Switch(config)#',
    cmdHint: {
      cmd: 'Switch(config)# hostname S1',
      desc: 'ตั้งชื่อเป็น S1 ปิด DNS lookup และเข้ารหัสรหัสผ่าน',
    },
    hints: [
      { cmd: 'Switch(config)# hostname S1', desc: 'ตั้งชื่อสวิตช์เป็น S1' },
      {
        cmd: 'S1(config)# no ip domain-lookup',
        desc: 'ปิด DNS lookup จะได้ไม่ค้างเวลาพิมพ์คำสั่งผิด',
      },
      {
        cmd: 'S1(config)# service password-encryption',
        desc: 'เข้ารหัสรหัสผ่านที่เป็น plaintext ทั้งหมด',
      },
    ],
    answer: 'hostname S1\nno ip domain-lookup\nservice password-encryption',
    commands: [
      { mode: 'config', pat: hostnamePat('S1'), next: 'config', pr: 'S1(config)#', adv: false, msg: '' },
      { mode: 'config', pat: NO_IP_DOMAIN_LOOKUP_PAT, next: 'config', pr: 'S1(config)#', adv: false, msg: '' },
      {
        mode: 'config',
        pat: SERVICE_PASSWORD_ENCRYPTION_PAT,
        next: 'config',
        pr: 'S1(config)#',
        adv: true,
        msg: '✓ ตั้งชื่อเป็น S1 ปิด DNS lookup และเปิดการเข้ารหัสรหัสผ่านแล้ว',
      },
    ],
  },
  {
    id: 3,
    router: 'S1',
    name: 'S1: รหัสผ่าน Privileged EXEC และ Banner',
    short: 'S1 secret',
    mode: 'config',
    prompt: 'S1(config)#',
    cmdHint: {
      cmd: 'S1(config)# enable secret class',
      desc: 'ตั้งรหัสผ่าน Privileged EXEC เป็น class แล้วตั้งข้อความเตือนก่อนล็อกอิน',
    },
    hints: [
      {
        cmd: 'S1(config)# enable secret class',
        desc: 'ตั้งรหัสผ่านเข้า Privileged EXEC เป็น class แบบเก็บเป็น hash',
      },
      {
        cmd: 'S1(config)# banner motd #Unauthorized access is strictly prohibited.#',
        desc: 'ตั้งข้อความเตือนก่อนล็อกอินว่า Unauthorized access is strictly prohibited. โดยมี # ครอบหน้าและหลัง',
      },
    ],
    answer: 'enable secret class\nbanner motd #Unauthorized access is strictly prohibited.#',
    commands: [
      { mode: 'config', pat: enableSecretPat('class'), next: 'config', pr: 'S1(config)#', adv: false, msg: '' },
      {
        mode: 'config',
        pat: bannerMotdPat('Unauthorized access is strictly prohibited.'),
        next: 'config',
        pr: 'S1(config)#',
        adv: true,
        msg: '✓ ตั้งรหัสผ่าน Privileged EXEC และ banner แล้ว',
      },
    ],
  },
  {
    id: 4,
    router: 'S1',
    name: 'S1: สร้าง VLAN 99 ไว้จัดการสวิตช์',
    short: 'S1 vlan 99',
    mode: 'config',
    prompt: 'S1(config)#',
    cmdHint: {
      cmd: 'S1(config)# vlan 99',
      desc: 'สร้าง VLAN 99 แล้วออกกลับมา',
    },
    hints: [
      { cmd: 'S1(config)# vlan 99', desc: 'สร้าง VLAN 99 ไว้จัดการสวิตช์ แยกจาก VLAN 1' },
      { cmd: 'S1(config-vlan)# exit', desc: 'ออกกลับไปที่ S1(config)#' },
    ],
    answer: 'vlan 99\nexit',
    commands: [
      { mode: 'config', pat: vlanPat(99), next: 'config-vlan', pr: 'S1(config-vlan)#', adv: false, msg: '' },
      {
        mode: 'config-vlan',
        pat: EXIT_PAT,
        next: 'config',
        pr: 'S1(config)#',
        adv: true,
        msg: '✓ สร้าง VLAN 99 แล้ว',
      },
    ],
  },
  {
    id: 5,
    router: 'S1',
    name: 'S1: ตั้ง IP ให้ SVI ของ VLAN 99',
    short: 'S1 SVI',
    mode: 'config',
    prompt: 'S1(config)#',
    cmdHint: {
      cmd: 'S1(config)# interface vlan 99',
      desc: 'ตั้ง IP 192.168.1.2 Mask 255.255.255.0 ที่ SVI ของ VLAN 99 แล้วเปิดใช้งาน',
    },
    hints: [
      { cmd: 'S1(config)# interface vlan 99', desc: 'เข้าไปที่ SVI ของ VLAN 99' },
      {
        cmd: 'S1(config-if)# ip address 192.168.1.2 255.255.255.0',
        desc: 'ใส่ IP 192.168.1.2 Subnet Mask 255.255.255.0',
      },
      { cmd: 'S1(config-if)# no shutdown', desc: 'เปิดใช้งาน SVI' },
      { cmd: 'S1(config-if)# exit', desc: 'ออกกลับไปที่ S1(config)# แล้วดูสถานะ Vlan99' },
    ],
    answer: 'interface vlan 99\nip address 192.168.1.2 255.255.255.0\nno shutdown\nexit',
    commands: [
      { mode: 'config', pat: vlanIfPat(99), next: 'config-if', pr: 'S1(config-if)#', adv: false, msg: '' },
      {
        mode: 'config-if',
        pat: ipAddrPat('192.168.1.2', '255.255.255.0'),
        next: 'config-if',
        pr: 'S1(config-if)#',
        adv: false,
        msg: '',
      },
      { mode: 'config-if', pat: NOSHUT_PAT, next: 'config-if', pr: 'S1(config-if)#', adv: false, msg: '' },
      {
        mode: 'config-if',
        pat: EXIT_PAT,
        next: 'config',
        pr: 'S1(config)#',
        adv: true,
        // The worksheet calls this out explicitly: the SVI stays down until a
        // port joins VLAN 99, which is the next step.
        msg: '%LINK-5-CHANGED: Interface Vlan99, changed state to down\n# Vlan99 ยัง down อยู่ ทั้งที่สั่ง no shutdown แล้ว เพราะยังไม่มีพอร์ตไหนอยู่ใน VLAN 99 เลย ขั้นต่อไปจะย้ายพอร์ตเข้ามา',
      },
    ],
  },
  {
    id: 6,
    router: 'S1',
    name: 'S1: ย้ายพอร์ต Fa0/1 ถึง Fa0/24 เข้า VLAN 99',
    short: 'S1 ports → 99',
    mode: 'config',
    prompt: 'S1(config)#',
    cmdHint: {
      cmd: 'S1(config)# interface range fa0/1 - 24',
      desc: 'ย้ายพอร์ต Fa0/1 ถึง Fa0/24 เข้า VLAN 99 ทีเดียวทั้งช่วง',
    },
    hints: [
      {
        cmd: 'S1(config)# interface range fa0/1 - 24',
        desc: 'เลือกพอร์ต Fa0/1 ถึง Fa0/24 พร้อมกัน',
      },
      {
        cmd: 'S1(config-if-range)# switchport access vlan 99',
        desc: 'ให้พอร์ตทั้งหมดเป็น access port ของ VLAN 99',
      },
      { cmd: 'S1(config-if-range)# exit', desc: 'ออกกลับไปที่ S1(config)#' },
    ],
    answer: 'interface range fa0/1 - 24\nswitchport access vlan 99\nexit',
    commands: [
      { mode: 'config', pat: ifRangePat('fa', 1, 24), next: 'config-if', pr: 'S1(config-if-range)#', adv: false, msg: '' },
      {
        mode: 'config-if',
        pat: switchportAccessVlanPat(99),
        next: 'config-if',
        pr: 'S1(config-if-range)#',
        adv: false,
        msg: '%LINK-5-CHANGED: Interface Vlan99, changed state to up',
      },
      {
        mode: 'config-if',
        pat: EXIT_PAT,
        next: 'config',
        pr: 'S1(config)#',
        adv: true,
        msg: '✓ พอร์ต Fa0/1 ถึง Fa0/24 อยู่ใน VLAN 99 แล้ว Vlan99 เลย up เพราะ VLAN นี้มีพอร์ตที่ใช้งานอยู่แล้ว',
      },
    ],
  },
  {
    id: 7,
    router: 'S1',
    name: 'S1: Default Gateway และคำอธิบายพอร์ต Fa0/6',
    short: 'S1 gateway',
    mode: 'config',
    prompt: 'S1(config)#',
    cmdHint: {
      cmd: 'S1(config)# ip default-gateway 192.168.1.1',
      desc: 'ตั้ง Default Gateway 192.168.1.1 แล้วใส่คำอธิบายพอร์ต Fa0/6',
    },
    hints: [
      {
        cmd: 'S1(config)# ip default-gateway 192.168.1.1',
        desc: 'ตั้ง Default Gateway ของสวิตช์เป็น 192.168.1.1',
      },
      { cmd: 'S1(config)# interface fa0/6', desc: 'เข้าไปที่พอร์ต Fa0/6 ที่ต่อกับ PC-A' },
      {
        cmd: 'S1(config-if)# description Connection to PC-A',
        desc: 'ใส่คำอธิบายพอร์ตว่า Connection to PC-A',
      },
      { cmd: 'S1(config-if)# exit', desc: 'ออกกลับไปที่ S1(config)#' },
    ],
    answer: 'ip default-gateway 192.168.1.1\ninterface fa0/6\ndescription Connection to PC-A\nexit',
    commands: [
      {
        mode: 'config',
        pat: ipDefaultGatewayPat('192.168.1.1'),
        next: 'config',
        pr: 'S1(config)#',
        adv: false,
        msg: '',
      },
      { mode: 'config', pat: fastIfPat(6), next: 'config-if', pr: 'S1(config-if)#', adv: false, msg: '' },
      {
        mode: 'config-if',
        pat: descriptionPat('Connection to PC-A'),
        next: 'config-if',
        pr: 'S1(config-if)#',
        adv: false,
        msg: '',
      },
      {
        mode: 'config-if',
        pat: EXIT_PAT,
        next: 'config',
        pr: 'S1(config)#',
        adv: true,
        msg: '✓ ตั้ง Default Gateway และคำอธิบายพอร์ต Fa0/6 แล้ว',
      },
    ],
  },
  {
    id: 8,
    router: 'S1',
    name: 'S1: รหัสผ่าน Console',
    short: 'S1 console',
    mode: 'config',
    prompt: 'S1(config)#',
    cmdHint: {
      cmd: 'S1(config)# line console 0',
      desc: 'ตั้งรหัสผ่าน Console เป็น cisco และให้ถามรหัสทุกครั้งที่เข้า',
    },
    hints: [
      { cmd: 'S1(config)# line console 0', desc: 'เข้าไปตั้งค่าช่อง Console เบอร์ 0' },
      { cmd: 'S1(config-line)# password cisco', desc: 'ตั้งรหัสผ่านเป็น cisco' },
      {
        cmd: 'S1(config-line)# logging synchronous',
        desc: 'กันข้อความระบบเด้งแทรกตอนพิมพ์คำสั่ง',
      },
      { cmd: 'S1(config-line)# login', desc: 'บังคับให้ถามรหัสผ่านตอนเข้า' },
      { cmd: 'S1(config-line)# exit', desc: 'ออกกลับไปที่ S1(config)#' },
    ],
    answer: 'line console 0\npassword cisco\nlogging synchronous\nlogin\nexit',
    commands: [
      { mode: 'config', pat: lineConsolePat(0), next: 'config-line', pr: 'S1(config-line)#', adv: false, msg: '' },
      { mode: 'config-line', pat: linePasswordPat('cisco'), next: 'config-line', pr: 'S1(config-line)#', adv: false, msg: '' },
      {
        mode: 'config-line',
        pat: LOGGING_SYNCHRONOUS_PAT,
        next: 'config-line',
        pr: 'S1(config-line)#',
        adv: false,
        msg: '',
      },
      { mode: 'config-line', pat: LOGIN_PAT, next: 'config-line', pr: 'S1(config-line)#', adv: false, msg: '' },
      {
        mode: 'config-line',
        pat: EXIT_PAT,
        next: 'config',
        pr: 'S1(config)#',
        adv: true,
        msg: '✓ ตั้งรหัสผ่าน Console แล้ว',
      },
    ],
  },
  {
    id: 9,
    router: 'S1',
    name: 'S1: รหัสผ่าน VTY สำหรับ Telnet',
    short: 'S1 vty',
    mode: 'config',
    prompt: 'S1(config)#',
    cmdHint: {
      cmd: 'S1(config)# line vty 0 4',
      desc: 'ตั้งรหัสผ่าน VTY 0 ถึง 4 เป็น cisco ให้ Telnet เข้ามาได้',
    },
    hints: [
      { cmd: 'S1(config)# line vty 0 4', desc: 'เข้าไปตั้งค่า VTY เบอร์ 0 ถึง 4 พร้อมกัน' },
      { cmd: 'S1(config-line)# password cisco', desc: 'ตั้งรหัสผ่านเป็น cisco' },
      { cmd: 'S1(config-line)# login', desc: 'บังคับให้ถามรหัสผ่านตอน Telnet เข้ามา' },
      { cmd: 'S1(config-line)# exit', desc: 'ออกกลับไปที่ S1(config)#' },
    ],
    answer: 'line vty 0 4\npassword cisco\nlogin\nexit',
    commands: [
      { mode: 'config', pat: lineVtyPat(0, 4), next: 'config-line', pr: 'S1(config-line)#', adv: false, msg: '' },
      { mode: 'config-line', pat: linePasswordPat('cisco'), next: 'config-line', pr: 'S1(config-line)#', adv: false, msg: '' },
      { mode: 'config-line', pat: LOGIN_PAT, next: 'config-line', pr: 'S1(config-line)#', adv: false, msg: '' },
      {
        mode: 'config-line',
        pat: EXIT_PAT,
        next: 'config',
        pr: 'S1(config)#',
        adv: true,
        msg: '✓ Telnet เข้ามาได้แล้ว Lab นี้ใช้ Telnet ซึ่งส่งรหัสผ่านแบบไม่เข้ารหัส ส่วน SSH ที่ปลอดภัยกว่าจะได้ใช้ใน Lab ถัดไป',
      },
    ],
  },
  {
    id: 10,
    router: 'S1',
    name: 'S1: บันทึก config และดูตาราง MAC',
    short: 'S1 save',
    mode: 'config',
    prompt: 'S1(config)#',
    cmdHint: {
      cmd: 'S1(config)# end',
      desc: 'บันทึก config แล้วดูตาราง MAC',
    },
    hints: [
      { cmd: 'S1(config)# end', desc: 'กลับไปที่ S1# ในคำสั่งเดียว' },
      { cmd: 'S1# write memory', desc: 'บันทึก running-config ลง startup-config' },
      {
        cmd: 'S1# show mac address-table',
        desc: 'ดูตาราง MAC Address ของสวิตช์',
      },
    ],
    answer: 'end\nwrite memory\nshow mac address-table',
    commands: [
      { mode: 'config', pat: END_OR_EXIT_PAT, next: 'exec-priv', pr: 'S1#', adv: false, msg: '' },
      {
        mode: 'exec-priv',
        pat: writeMemPat(),
        next: 'exec-priv',
        pr: 'S1#',
        adv: false,
        msg: 'Building configuration...\n[OK]',
      },
      {
        mode: 'exec-priv',
        pat: SHOW_MAC_TABLE_PAT,
        next: 'exec-priv',
        pr: 'S1#',
        adv: true,
        msg:
          '          Mac Address Table\n-------------------------------------------\n\nVlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n  99    000c.2937.b1a4    DYNAMIC     Fa0/6\n\nTotal Mac Addresses for this criterion: 1\n\n✓ เห็น MAC ของ PC-A อยู่ที่พอร์ต Fa0/6 ใน VLAN 99 ต่อไปไปตั้ง IP ให้ PC-A แล้วลอง ping',
      },
    ],
  },
  {
    id: 200,
    router: 'PC-A',
    type: 'pcconfig',
    name: 'PC-A: ตั้งค่า IP',
    short: 'PC-A IP',
    mode: 'pcconfig',
    prompt: '(คลิก PC-A)',
    cmdHint: {
      cmd: '(คลิกที่ไอคอน PC-A บนแผนภาพด้านบน)',
      desc: 'คลิก PC-A แล้วกรอก IP 192.168.1.10, Mask 255.255.255.0, Gateway 192.168.1.1',
    },
    expected: { ip: '192.168.1.10', mask: '255.255.255.0', gateway: '192.168.1.1' },
  },
  {
    id: 201,
    router: 'PC-A',
    type: 'pcping',
    name: 'PC-A: ping หา S1',
    short: 'PC-A ping S1',
    mode: 'pcping',
    prompt: '(คลิก PC-A)',
    cmdHint: {
      cmd: '(คลิกที่ไอคอน PC-A บนแผนภาพด้านบน)',
      desc: 'คลิก PC-A เปิด Command Prompt แล้วทดสอบการเชื่อมต่อไปยัง 192.168.1.2 ของ S1',
    },
    // The TTL in a Reply line is the responder's: S1 runs IOS, which answers
    // with 255 (Windows would be 128). Same subnet, so no hop takes any off.
    target: { ip: '192.168.1.2', label: 'S1 (SVI VLAN 99)', ttl: 255 },
  },
];

export const NODE_IP_LABELS: Record<string, string> = {
  'PC-A': '192.168.1.10',
  S1: '192.168.1.2 (Vlan99)',
};

export const WELCOME_MSG =
  'สวัสดีครับ! Ch.2 Basic Switch Configuration\n\nTopology: PC-A ต่อกับ S1 ที่พอร์ต F0/6\n\nLab นี้จะตั้งค่าพื้นฐานให้สวิตช์ S1 ตามแบบฝึก Basic Switch Configuration ของ Cisco NetAcad ตั้งแต่ชื่อเครื่อง รหัสผ่าน และ IP สำหรับจัดการบน VLAN 99 ไปจนถึง Default Gateway กับ Telnet มีทั้งหมด {steps} steps แล้วปิดท้ายด้วยการ ping จาก PC-A ไปหา S1\n\nกล่อง "สิ่งที่ต้องทำตอนนี้" ใต้เทอร์มินัลจะบอกว่าแต่ละขั้นต้องทำอะไรและใช้ค่าอะไร แต่ไม่บอกคำสั่ง ลองคิดเองก่อน ติดตรงไหนถามผมได้ ถ้าพิมพ์ผิดครบ 4 ครั้งจะกด "แสดงเฉลย" ได้ ส่วนค่า IP ทั้งหมดอยู่ในแท็บ "ตาราง IP"\n\nจะทำ Pre-test ก่อนหรือข้ามไปทำ Lab เลยก็ได้ครับ';

export const INTRO_LINES = [
  { text: '# NETLab: Ch.2 Basic Switch Configuration' },
  { text: '# อ้างอิง: Cisco NetAcad, Lab: Basic Switch Configuration (SRWE Module 1)' },
  { text: '# Topology: PC-A ต่อกับ S1 ที่พอร์ต F0/6' },
  { text: '# S1   : Management IP 192.168.1.2/24 บน VLAN 99 | Gateway 192.168.1.1' },
  { text: '# PC-A : 192.168.1.10/24' },
  { text: '# รหัสผ่านที่ใช้ใน Lab นี้: Privileged EXEC = class | Console และ VTY = cisco' },
  { text: '# เริ่มจาก S1: เข้าโหมด Privileged EXEC ก่อน', cls: 't-hint' },
];

export const COMPLETE_CHAT_SUMMARY =
  'ยินดีด้วยครับ! Lab Ch.2 Basic Switch Configuration เสร็จแล้ว\n\nสรุปสิ่งที่ทำ:\n• ตั้งชื่อ S1 ปิด ip domain-lookup และเปิด service password-encryption\n• ตั้ง enable secret class และ banner motd\n• สร้าง VLAN 99 แล้วตั้ง IP 192.168.1.2/24 ให้ SVI ของมัน\n• SVI ยัง down จนกว่าจะมีพอร์ตอยู่ใน VLAN 99 พอย้าย Fa0/1-24 เข้ามาแล้วถึง up\n• ip default-gateway 192.168.1.1 ใช้ตอนที่ตัวสวิตช์เองต้องคุยกับเครื่องคนละวง\n• รหัสผ่าน Console และ VTY คือ cisco ฝั่ง Console ต้องสั่ง login ด้วย ไม่งั้นรหัสจะไม่ถูกตรวจ\n• show mac address-table เห็น MAC ของ PC-A ที่พอร์ต Fa0/6 ใน VLAN 99\n\nLab 3 จะแบ่งสวิตช์ออกเป็นหลาย VLAN แล้วให้แต่ละ VLAN คุยกันผ่าน Inter-VLAN Routing ครับ';

export const PRETEST: PretestQuestion[] = [
  {
    id: 'q1',
    type: 'mcq',
    q: 'สวิตช์ Layer 2 ต้องตั้ง Management IP ไว้ที่ไหน?',
    opts: [
      'ที่พอร์ต Fa0/1 โดยตรง ด้วยคำสั่ง ip address',
      'ที่ SVI ของ VLAN เช่น interface vlan 99',
      'ที่พอร์ตไหนก็ได้ที่ยังว่าง',
      'สวิตช์ Layer 2 ตั้ง IP ไม่ได้เลย',
    ],
    ans: 1,
    exp: 'พอร์ตของสวิตช์ Layer 2 ทำงานที่ Layer 2 จึงใส่ ip address ไม่ได้ ต้องไปตั้งที่ SVI (Switch Virtual Interface) ของ VLAN ซึ่งเป็นอินเทอร์เฟซเสมือนที่มีไว้จัดการตัวสวิตช์',
  },
  {
    id: 'q2',
    type: 'mcq',
    q: 'ตั้ง IP ที่ interface vlan 99 และสั่ง no shutdown แล้ว แต่ VLAN 99 ยัง down อยู่ เป็นเพราะอะไร?',
    opts: [
      'ต้องรีบูตสวิตช์ก่อนค่าถึงจะมีผล',
      'ยังไม่ได้ตั้ง Default Gateway',
      'ยังไม่มีพอร์ตที่ใช้งานอยู่ใน VLAN 99 เลย',
      'VLAN 99 ใช้เป็น VLAN จัดการไม่ได้ ต้องเป็น VLAN 1 เท่านั้น',
    ],
    ans: 2,
    exp: 'SVI จะ up ก็ต่อเมื่อ VLAN นั้นมีพอร์ตที่ใช้งานอยู่อย่างน้อยหนึ่งพอร์ต VLAN 99 ที่เพิ่งสร้างยังไม่มีพอร์ตไหนอยู่เลย ต้องสั่ง switchport access vlan 99 ให้พอร์ตก่อน',
  },
  {
    id: 'q3',
    type: 'mcq',
    // Asked about the console line on purpose: `line vty 0 4` ships with
    // `login` already in the default config, so "password but no login" on VTY
    // still prompts. The console line has no login by default, which is where
    // forgetting it actually leaves the switch open.
    q: 'ตั้ง password ให้ line console 0 แล้ว แต่ไม่ได้สั่ง login จะเป็นยังไง?',
    opts: [
      'เสียบสาย Console แล้วเข้าใช้งานได้เลยโดยไม่ถูกถามรหัสผ่าน',
      'สวิตช์ไม่ยอมให้เข้าทางสาย Console เลย',
      'รหัสผ่านถูกใช้ตามปกติ เพราะ login เป็นค่าเริ่มต้นอยู่แล้ว',
      'สวิตช์จะถามรหัสผ่าน enable secret แทน',
    ],
    ans: 0,
    exp: 'line console 0 ไม่มี login มาตั้งแต่แรก รหัสผ่านที่ตั้งไว้จึงยังไม่ถูกตรวจ ใครเสียบสาย Console ก็เข้าได้ทันที ต้องสั่ง login สวิตช์ถึงจะถามรหัส ส่วน line vty ต่างออกไป เพราะมี login อยู่ในค่าเริ่มต้นแล้ว',
  },
  {
    id: 'q4',
    type: 'mcq',
    q: 'ทำไม Lab นี้ถึงย้ายการจัดการสวิตช์ออกจาก VLAN 1 ไปไว้ที่ VLAN 99?',
    opts: [
      'เพราะ VLAN 1 ใส่ IP Address ไม่ได้',
      'เพราะเลข VLAN ยิ่งสูงยิ่งส่งข้อมูลเร็ว',
      'เพราะ Cisco บังคับให้ใช้ VLAN 99 กับงานจัดการ',
      'เพราะทุกพอร์ตอยู่ใน VLAN 1 อยู่แล้ว แยกวงจัดการออกมาจึงปลอดภัยกว่า',
    ],
    ans: 3,
    exp: 'ทุกพอร์ตอยู่ใน VLAN 1 มาตั้งแต่แรก ใครเสียบสายเข้าพอร์ตไหนก็อยู่วงเดียวกับช่องทางจัดการทันที ย้ายไป VLAN อื่นจึงปลอดภัยกว่า ส่วนเลข 99 เป็นแค่เลขตัวอย่าง จะใช้เลขอื่นก็ได้',
  },
  {
    id: 'q5',
    type: 'dragdrop',
    q: 'จับคู่คำสั่งกับผลของมัน',
    pairs: [
      { left: 'no ip domain-lookup', right: 'พิมพ์คำสั่งผิดแล้วไม่ค้างรอ DNS' },
      { left: 'service password-encryption', right: 'รหัสผ่านใน config ไม่เป็นตัวอักษรที่อ่านออก' },
      { left: 'ip default-gateway', right: 'สวิตช์ตอบกลับเครื่องที่อยู่คนละวงได้' },
      { left: 'logging synchronous', right: 'ข้อความระบบไม่เด้งแทรกตอนพิมพ์คำสั่ง' },
    ],
  },
];
