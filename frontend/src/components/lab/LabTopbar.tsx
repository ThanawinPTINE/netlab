import AuthNav from '../AuthNav';
import ThemeToggle from '../ThemeToggle';

export interface LabTopbarProps {
  labNumberBadge: string;
  breadcrumbChapter: string;
  aiOnline: boolean;
  aiStatusText: string;
  onToggleSidebar: () => void;
  onToggleChat: () => void;
  /** Which course the breadcrumb points back to. Laboratory II labs pass
   *  'netlab2' so the crumb does not send a Lab II student to Lab I's roadmap. */
  courseId?: 'netlab1' | 'netlab2';
}

/** Topbar shared by every lab page: breadcrumb, AI status pill, auth, theme,
 * and the two mobile panel toggles. Styling comes from the page's own CSS. */
export default function LabTopbar({ labNumberBadge, breadcrumbChapter, aiOnline, aiStatusText, onToggleSidebar, onToggleChat, courseId = 'netlab1' }: LabTopbarProps) {
  const lab2 = courseId === 'netlab2';
  return (
    <>
      {/* A lab swaps between pre-test, lesson and summary views, so no visible
          element serves as the heading for the whole session. This one is read
          but never seen, and gives the page an outline to navigate. */}
      <h1 className="sr-only">
        {labNumberBadge} {breadcrumbChapter}
      </h1>
    <header className="topbar">
      <button className="mobile-toggle" onClick={onToggleSidebar} title="Steps">
        {'☰'}
      </button>
      <a className="brand" href="/index.html">
        NET<span>Lab</span>
      </a>
      <span className="crumb-sep">{'›'}</span>
      <a className="crumb" href="/labs.html">
        Lab
      </a>
      <span className="crumb-sep">{'›'}</span>
      <a className="crumb" href={lab2 ? '/course2.html' : '/course.html'}>
        {lab2 ? 'Network Eng. Lab II' : 'Network Eng. Lab I'}
      </a>
      <span className="crumb-sep">{'›'}</span>
      <span className="chapter-badge">{labNumberBadge}</span>
      <span className="crumb current">{breadcrumbChapter}</span>
      <div className={'ai-pill ' + (aiOnline ? 'ai-on' : 'ai-off')}>
        <div className={'ai-dot' + (aiOnline ? ' pulse' : '')} />
        <span>{aiStatusText}</span>
      </div>
      <div className="lab-topbar-right">
        <AuthNav />
        <ThemeToggle />
        <button className="mobile-toggle" onClick={onToggleChat} title="AI Tutor">
          {'💬'}
        </button>
      </div>
    </header>
    </>
  );
}
