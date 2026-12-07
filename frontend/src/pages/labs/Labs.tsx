import { useEffect, useState } from 'react';
import { RequireAuth, useAuth } from '../../context/AuthContext';
import { getProgress } from '../../lib/api';
import TopNav from '../../components/TopNav';
import './labs.css';

const NETLAB1_TOTAL = 11;
const NETLAB2_TOTAL = 12;

function useCourseProgress(course: 'netlab1' | 'netlab2', total: number) {
  const { profile, token } = useAuth();
  const [meta, setMeta] = useState('กำลังโหลดความคืบหน้า…');
  const [pct, setPct] = useState<number | null>(null);

  useEffect(() => {
    const studentId = profile && 'studentId' in profile ? profile.studentId : null;
    if (!studentId || !token) {
      setMeta('ยังไม่เริ่มเรียน');
      setPct(0);
      return;
    }
    let cancelled = false;
    getProgress(studentId, token, course)
      .then((data) => {
        if (cancelled) return;
        const byId: Record<number, (typeof data.labs)[number]> = {};
        data.labs.forEach((r) => {
          byId[r.lab_id] = r;
        });
        let done = 0;
        let firstNotDone: number | null = null;
        for (let n = 1; n <= total; n++) {
          const p = byId[n];
          // counts labs ever finished — see buildLabsFromProgress()
          if (p && (p.completed_ever ?? p.completed)) done++;
          else if (firstNotDone === null) firstNotDone = n;
        }
        const percent = Math.round((done / total) * 100);
        setMeta(
          done >= total
            ? 'เรียนจบครบทุก Lab แล้ว'
            : done === 0 && !byId[firstNotDone ?? -1]
              ? 'ยังไม่เริ่มเรียน'
              : `อยู่ระหว่างดำเนินการ Lab ที่ ${firstNotDone} จาก ${total}`,
        );
        setPct(percent);
      })
      .catch(() => {
        // เครือข่ายมีปัญหา — ปล่อยให้แสดงค่า 0% แทนการค้างข้อความ "กำลังโหลด" ไว้เฉยๆ
        if (!cancelled) {
          setMeta('ยังไม่เริ่มเรียน');
          setPct(0);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [profile, token, course, total]);

  return { meta, pct };
}

function LabsInner() {
  const lab1 = useCourseProgress('netlab1', NETLAB1_TOTAL);
  const lab2 = useCourseProgress('netlab2', NETLAB2_TOTAL);

  return (
    <>
      <a className="skip-link" href="#main">ข้ามไปเนื้อหาหลัก</a>
      <TopNav active="Lab" />
      <main id="main" tabIndex={-1}>

      <div className="hero">
        <div className="hero-bg">
          <img src="/assets/topic-images/hero-network-dashboard.png" alt="" />
        </div>
        <div className="hero-inner">
          <div className="hero-content">
            <div className="hero-eyebrow">Faculty of Engineering</div>
            <h1 className="hero-title">Network Engineering Lab</h1>
            <div className="hero-sub">Cisco IOS พร้อม AI Tutor ฝึกปฏิบัติตลอดหลักสูตร 2 รายวิชา</div>
          </div>
        </div>
      </div>

      <div className="catalog">
        <div className="catalog-title">Learning Path</div>

        <div className="roadmap">
          <div className="road-step active">
            <a className="road-card clickable" href="/course.html">
              <div className="road-card-top">
                <div className="road-num">1</div>
                <div className="road-tags">
                  <span className="badge">Self-Paced</span>
                  <span className="badge">ปีที่ 1</span>
                </div>
              </div>
              <div className="road-title">Network Engineering Laboratory I</div>
              <div className="road-desc">
                การฝึกปฏิบัติการรับส่งสารสนเทศ การสื่อสารข้อมูล และการกำหนดค่าอุปกรณ์เราเตอร์ รวมถึงการกำหนดค่าโปรโตคอลเลือกเส้นทาง ได้แก่ Static Route,
                Default Route, RIP, OSPF, EIGRP ตลอดจนเนื้อหาอื่น ๆ ที่เกี่ยวข้องกับเทคโนโลยีเครือข่าย
              </div>
              <div className="road-meta">
                <span>ประกอบด้วย 11 Lab ปฏิบัติการ</span>
                <span>{lab1.meta}</span>
              </div>
              <div className="road-progress">
                <div className="pbar">
                  <div className="pbar-fill" style={{ width: `${lab1.pct ?? 0}%` }} />
                </div>
                <span>{lab1.pct === null ? '–' : `${lab1.pct}%`}</span>
              </div>
              <span className="btn-primary">เข้าสู่รายวิชา →</span>
            </a>
          </div>

          <div className="road-step active">
            <a className="road-card clickable" href="/course2.html">
              <div className="road-card-top">
                <div className="road-num">2</div>
                <div className="road-tags">
                  <span className="badge">Self-Paced</span>
                  <span className="badge">ปีที่ 2</span>
                </div>
              </div>
              <div className="road-title">Network Engineering Laboratory II</div>
              <div className="road-desc">
                การฝึกปฏิบัติการระดับ Switching และ WAN ต่อยอดจากรายวิชาปฏิบัติการ 1 ครอบคลุม Switch Concept, VLAN และ Inter-VLAN Routing, Spanning Tree
                Protocol, EtherChannel, Switch Security, WAN และ PPP, Access Control List, DHCP, NAT, HSRP และ MPLS
              </div>
              <div className="road-meta">
                <span>ประกอบด้วย 12 Lab ปฏิบัติการ</span>
                <span>{lab2.meta}</span>
              </div>
              <div className="road-progress">
                <div className="pbar">
                  <div className="pbar-fill" style={{ width: `${lab2.pct ?? 0}%` }} />
                </div>
                <span>{lab2.pct === null ? '–' : `${lab2.pct}%`}</span>
              </div>
              <span className="btn-primary">เข้าสู่รายวิชา →</span>
            </a>
          </div>
        </div>
      </div>

      <div className="footer-note">
        ระบบจำลองเพื่อการศึกษา — ไม่มีความเกี่ยวข้องกับ Cisco Networking Academy (NetAcad)
        <br />
        <span style={{ opacity: 0.75 }}>Developed by 4th-year students, Information Technology and Networking Program, Academic Year 2026</span>
      </div>
      </main>
    </>
  );
}

export default function Labs() {
  return (
    <RequireAuth>
      <LabsInner />
    </RequireAuth>
  );
}
