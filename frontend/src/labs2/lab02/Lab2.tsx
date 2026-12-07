import ConfigLab from '../../components/configlab/ConfigLab';
import { SWITCH_MODE_KEYWORDS } from '../../lib/ciscoPatterns';
import { COMPLETE_CHAT_SUMMARY, INTRO_LINES, LINKS, NODES, NODE_IP_LABELS, PRETEST, STEPS, WELCOME_MSG } from './lab2Data';

export default function Lab2() {
  return (
    <ConfigLab
      // Laboratory II's own progress rows — see ConfigLabProps.courseId.
      courseId="netlab2"
      // Without this the switching vocabulary is unknown to isGibberish(), and
      // the two modes this lab reaches have no word list at all.
      extraModeKeywords={SWITCH_MODE_KEYWORDS}
      labId={2}
      labNumberBadge="Lab 2"
      breadcrumbChapter="Basic Switch Configuration"
      docTitle="Ch.2 Basic Switch Configuration — NETLab"
      pretestTitle="Pre-test — Ch.2 Basic Switch Configuration"
      topologyViewBox="0 0 640 230"
      initialPrompt="Switch>"
      nodes={NODES}
      links={LINKS}
      steps={STEPS}
      pretest={PRETEST}
      nodeIpLabels={NODE_IP_LABELS}
      completeTitle="Lab Ch.2 สำเร็จ!"
      completeSubLines={[
        'ตั้งค่า S1 ครบทุกขั้นแล้ว ตั้งแต่ชื่อเครื่อง รหัสผ่าน VLAN 99 และ Management IP ไปจนถึง Default Gateway กับ Telnet',
        'PC-A ping หา 192.168.1.2 ได้ แปลว่าเข้าไปจัดการสวิตช์ผ่านเครือข่ายได้จริงครับ',
      ]}
      completeChatSummary={COMPLETE_CHAT_SUMMARY}
      nextLabHref="/labnetwork2/lab03-vlan/lab3.html"
      nextLabLabel="Lab 3 VLAN →"
      welcomeMsg={WELCOME_MSG}
      introLines={INTRO_LINES}
      systemSubject="Ch.2 Basic Switch Configuration (Hostname, VLAN 99, SVI Management IP, Default Gateway, Console/VTY Password, MAC Address Table)"
      systemRef="Cisco NetAcad — Lab: Basic Switch Configuration (SRWE Module 1)"
    />
  );
}
