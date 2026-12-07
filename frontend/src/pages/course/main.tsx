import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import Providers from '../../Providers';
import Course from './Course';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Providers>
      <Course
        course="netlab1"
        courseTitle="Network Engineering Laboratory I"
        courseDesc="การฝึกปฏิบัติการ การรับส่งสารสนเทศ การสื่อสารข้อมูล การกำหนดค่าต่าง ๆ ให้กับอุปกรณ์เราเตอร์ การกำหนดค่าโปรโตคอลเลือกเส้นทาง ได้แก่ Static route default route rip ospf eigrp เรื่องอื่น ๆ ที่สัมพันธ์กับเนื้อหาวิชาทางด้านเทคโนโลยีเครือข่าย"
      />
    </Providers>
  </StrictMode>,
);
