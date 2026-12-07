/* Shared Lab I catalog metadata — was duplicated between course.html and
   dashboard.html (per CLAUDE.md's note on that duplication); now a single
   source both pages import. */
export interface LabMeta {
  n: number;
  title: string;
  href: string;
}

export const LAB_META: LabMeta[] = [
  { n: 1, title: 'Course Introduction and Basic Network Knowledge Review', href: '/labnetwork1/lab01-course-intro/lab1.html' },
  { n: 2, title: 'UTP CAT5 Cable Termination, RJ45, Keystone Jack and Patch Panel', href: '/labnetwork1/lab02-cable-termination/lab2.html' },
  { n: 3, title: 'IP Address และ Subnet IPv4', href: '/labnetwork1/lab03-ip-subnetting/lab3.html' },
  { n: 4, title: 'Basic Configuration', href: '/labnetwork1/lab04-basic-configuration/lab4.html' },
  { n: 5, title: 'Static Route', href: '/labnetwork1/lab05-static-route/lab5.html' },
  { n: 6, title: 'RIP v1', href: '/labnetwork1/lab06-rip-v1/lab6.html' },
  { n: 7, title: 'RIP v2', href: '/labnetwork1/lab07-rip-v2/lab7.html' },
  { n: 8, title: 'EIGRP', href: '/labnetwork1/lab08-eigrp/lab8.html' },
  { n: 9, title: 'OSPF', href: '/labnetwork1/lab09-ospf/lab9.html' },
  { n: 10, title: 'Redistribution', href: '/labnetwork1/lab10-redistribution/lab10.html' },
  { n: 11, title: 'BGP', href: '/labnetwork1/lab11-bgp/lab11.html' },
];

// Labs not yet built stay "locked" forever even if their turn in the queue comes
// up — flip to true here the day a new lab page goes live.
export const LAB_BUILT: Record<number, boolean> = {
  1: true, 2: true, 3: true, 4: true, 5: true, 6: true, 7: true, 8: true, 9: true, 10: true, 11: true,
};

export const COURSE_ID = 'netlab1';

/* ── Network Engineering Laboratory II (semester 2) ──
   A second course, not more labs on the first one: `progress` is keyed by
   course_id, so Lab II's "Lab 1" and Lab I's "Lab 1" are separate rows and
   neither percentage can swallow the other. The 12 labs and their order come
   from the ทก01 proposal, §2.3 "ภาคเรียนที่ 2". */
export const COURSE2_ID = 'netlab2';

export const LAB2_META: LabMeta[] = [
  { n: 1, title: 'Switching Concepts', href: '/labnetwork2/lab01-switch-concept/lab1.html' },
  { n: 2, title: 'Basic Switch Configuration', href: '/labnetwork2/lab02-basic-switch/lab2.html' },
  { n: 3, title: 'VLAN และ Inter-VLAN Routing', href: '/labnetwork2/lab03-vlan/lab3.html' },
  { n: 4, title: 'Spanning Tree Protocol (STP)', href: '/labnetwork2/lab04-stp/lab4.html' },
  { n: 5, title: 'EtherChannel', href: '/labnetwork2/lab05-etherchannel/lab5.html' },
  { n: 6, title: 'Switch Security Configuration', href: '/labnetwork2/lab06-switch-security/lab6.html' },
  { n: 7, title: 'WAN และ PPP', href: '/labnetwork2/lab07-wan-ppp/lab7.html' },
  { n: 8, title: 'Access Control List (ACL)', href: '/labnetwork2/lab08-acl/lab8.html' },
  { n: 9, title: 'DHCP', href: '/labnetwork2/lab09-dhcp/lab9.html' },
  { n: 10, title: 'NAT', href: '/labnetwork2/lab10-nat/lab10.html' },
  { n: 11, title: 'HSRP', href: '/labnetwork2/lab11-hsrp/lab11.html' },
  { n: 12, title: 'MPLS', href: '/labnetwork2/lab12-mpls/lab12.html' },
];

// Same rule as LAB_BUILT: a lab with no page yet stays locked and is transparent
// to the unlock queue, so Lab 3 is not stuck waiting on a Lab 2 that cannot be
// opened. Flip each one the day its page ships.
export const LAB2_BUILT: Record<number, boolean> = {
  1: true, 2: true,
  3: false, 4: false, 5: false, 6: false, 7: false, 8: false, 9: false, 10: false, 11: false, 12: false,
};

export type LabStatus = 'done' | 'active' | 'locked';

export interface LabWithStatus extends LabMeta {
  status: LabStatus;
  stepsDone: number;
  totalSteps: number;
  timeSpentSec: number;
  wrong: number;
}

export const STATUS_LABEL: Record<LabStatus, string> = {
  done: 'เรียนจบแล้ว',
  active: 'กำลังเรียน',
  locked: 'ยังไม่ปลดล็อก',
};

/** Ported 1:1 from course.html's buildLabsFromProgress(). Labs without a built
 * page are "transparent" — they don't block the unlock queue, so Lab 5 isn't
 * stuck locked just because some earlier lab has no page yet. */
export function buildLabsFromProgress(
  rows: { course_id?: string; lab_id: number; completed: number; completed_ever?: number; steps_done: number; total_steps: number; time_spent_sec: number; wrong_count: number }[],
  /** `unlockAll` drops the sequence requirement — every lab with a page is open.
   * It is for guests, who have no progress row to earn an unlock with: their
   * work is never saved, so a reload would otherwise put them back at Lab 1 with
   * everything else greyed out, and the sequence it is enforcing does not exist
   * for them in the first place. Signed-in students never pass it.
   *
   * `course` picks which catalog to build. It defaults to Laboratory I so every
   * existing call site keeps working; Laboratory II passes its own. The
   * `course_id` filter below uses it too — without that, a Lab II row would be
   * read as a Lab I row of the same number and unlock the wrong lab. */
  opts: { unlockAll?: boolean; course?: 'netlab1' | 'netlab2' } = {},
): LabWithStatus[] {
  const courseId = opts.course === COURSE2_ID ? COURSE2_ID : COURSE_ID;
  const meta2 = courseId === COURSE2_ID;
  const metaList = meta2 ? LAB2_META : LAB_META;
  const built = meta2 ? LAB2_BUILT : LAB_BUILT;
  const byId: Record<number, (typeof rows)[number]> = {};
  (rows || []).forEach((r) => {
    if (!r.course_id || r.course_id === courseId) byId[r.lab_id] = r;
  });
  let unlockedSoFar = true;
  return metaList.map((meta) => {
    const p = byId[meta.n];
    // `completed_ever`, not `completed`: restarting a finished lab clears the
    // latter, and reading it here locked every later lab and zeroed the
    // percentage the moment a student reopened Lab 1 to revise.
    const done = !!(p && (p.completed_ever ?? p.completed));
    const started = !!(p && p.steps_done > 0);
    let status: LabStatus = 'locked';
    if (!built[meta.n]) {
      status = 'locked';
    } else if (opts.unlockAll) {
      status = done ? 'done' : 'active';
    } else if (done) {
      status = 'done';
      unlockedSoFar = true;
    } else if (started || unlockedSoFar) {
      status = 'active';
      unlockedSoFar = false;
    }
    return {
      n: meta.n,
      title: meta.title,
      href: meta.href,
      status,
      stepsDone: p ? p.steps_done : 0,
      totalSteps: p ? p.total_steps : 0,
      timeSpentSec: p ? p.time_spent_sec : 0,
      wrong: p ? p.wrong_count : 0,
    };
  });
}
