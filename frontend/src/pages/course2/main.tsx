import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Providers from '../../Providers';
// Same view as Laboratory I's roadmap — only the catalog, the title and the
// course_id it reads differ, so there is one page component, not two.
import Course from '../course/Course';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers>
      <Course
        course="netlab2"
        courseTitle="Network Engineering Laboratory II"
        courseDesc="การฝึกปฏิบัติการระดับ Switching และ WAN ต่อยอดจากรายวิชาปฏิบัติการ 1 ครอบคลุม Switch Concept, VLAN และ Inter-VLAN Routing, Spanning Tree Protocol, EtherChannel, Switch Security, WAN และ PPP, Access Control List, DHCP, NAT, HSRP และ MPLS"
      />
    </Providers>
  </StrictMode>,
);
