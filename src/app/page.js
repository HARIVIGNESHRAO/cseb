import Image from 'next/image';
import Link from 'next/link';
import heroPhoto from '../../public/image.png';
import revengePhoto from '../../public/image-1.jpg';
import lightPhoto from '../../public/image-3.png';
import rehmanPhoto from '../../public/akshay.webp';
import iqbalPhoto from '../../public/iqbal.png';
import aslamPhoto from '../../public/sanjay.png';
import ExamCountdown from '@/components/ExamCountdown';
import InterviewResources from '@/components/InterviewResources';
import { gatePyqs } from '@/data/subjects';
import HomeFeedbackForm from '@/components/HomeFeedbackForm';
import HomeSearch from '@/components/HomeSearch';
import { getPdfCatalog } from '@/lib/pdfCatalog';
import { getStudyPlanResources } from '@/lib/studyPlanResources';
import { getSemesterUpdates } from '@/lib/semesterUpdates';
import RecentMaterials from '@/components/RecentMaterials';
import HomeSemesterTabs from '@/components/HomeSemesterTabs';
import Navbar from '@/components/Navbar';
import VisitCounter from '@/components/VisitCounter';
import ScrollProgress from '@/components/ScrollProgress';
import BackToTop from '@/components/BackToTop';
import styles from './page.module.css';
import titleStyles from './heroTitle.module.css';
import resourceLayout from '@/components/InterviewResources.module.css';

export default function Home() {
  return (
    <>
    <ScrollProgress />
    <BackToTop />
    <main id="sidebar-main-content" className={styles.main}>
      {/* Background grid */}
      <div className={styles.bgGrid} />

      {/* Primary responsive navbar */}
      <Navbar />

      {/* Header */}
      <header className={styles.header} style={{ paddingTop: '96px' }}>
        <div className={`${styles.heroIdentity} ${titleStyles.card}`}>
          <div className={styles.heroMedia}>
            <Image
              src={heroPhoto}
              alt="Dhurandhar character portrait"
              className={`${styles.heroPhoto} ${styles.heroPhotoClassic}`}
              sizes="(max-width: 640px) 100vw, (max-width: 900px) 580px, 486px"
              priority
            />
            <Image
              src={lightPhoto}
              alt="Ajay Sanyal portrait"
              className={`${styles.heroPhoto} ${styles.heroPhotoLight}`}
              sizes="(max-width: 640px) 100vw, (max-width: 900px) 580px, 486px"
            />
            <Image
              src={revengePhoto}
              alt="Dhurandhar Revenge character portrait"
              className={`${styles.heroPhoto} ${styles.heroPhotoRevenge}`}
              sizes="(max-width: 640px) 100vw, (max-width: 900px) 580px, 486px"
            />
            <Image
              src={rehmanPhoto}
              alt="Rehman Dakait cinematic portrait"
              className={`${styles.heroPhoto} ${styles.heroPhotoRehman}`}
              sizes="(max-width: 640px) 100vw, (max-width: 900px) 580px, 486px"
            />
            <Image
              src={iqbalPhoto}
              alt="Major Iqbal portrait"
              className={`${styles.heroPhoto} ${styles.heroPhotoIqbal}`}
              sizes="(max-width: 640px) 100vw, (max-width: 900px) 580px, 486px"
            />
            <Image
              src={aslamPhoto}
              alt="SP Chaudhary Aslam portrait"
              className={`${styles.heroPhoto} ${styles.heroPhotoAslam}`}
              sizes="(max-width: 640px) 100vw, (max-width: 900px) 580px, 486px"
            />
          </div>
          <div className={titleStyles.panel}>
            <span className={titleStyles.rule} aria-hidden="true" />
            <div className={titleStyles.titleReveal}>
              <h1 className={`${titleStyles.heading} ${titleStyles.defaultHeading}`} aria-label="DHURANDHAR">
                <span className={titleStyles.word} aria-hidden="true">
                  {'DHURANDHAR'.split('').map((letter, index) => (
                    <span className={titleStyles.letter} key={index}>
                      {letter}
                    </span>
                  ))}
                </span>
              </h1>
              <h1 className={`${titleStyles.heading} ${titleStyles.blueHeading}`} aria-label="DHURANDHAR">
                <span className={titleStyles.word} aria-hidden="true">
                  {'DHURANDHAR'.split('').map((letter, index) => (
                    <span className={titleStyles.letter} key={index}>
                      {letter === ' ' ? '\u00a0' : letter}
                    </span>
                  ))}
                </span>
              </h1>
              <h1 className={`${titleStyles.heading} ${titleStyles.rehmanHeading}`}>REHMAN DAKAIT</h1>
              <h1 className={`${titleStyles.heading} ${titleStyles.sanyalHeading}`}>AJAY SANYAL</h1>
              <h1 className={`${titleStyles.heading} ${titleStyles.iqbalHeading}`}>MAJOR IQBAL</h1>
              <h1 className={`${titleStyles.heading} ${titleStyles.aslamHeading}`}>SP CHAUDHARY ASLAM</h1>
            </div>
            <span className={titleStyles.rule} aria-hidden="true" />
          </div>
        </div>
        <ExamCountdown />
        <VisitCounter />
      </header>

      <div id="search">
        <HomeSearch pdfCatalog={getPdfCatalog()} />
      </div>

      <HomeSemesterTabs studyPlanResources={getStudyPlanResources()} semesterUpdates={getSemesterUpdates()}>
        <RecentMaterials collapsible />
      </HomeSemesterTabs>

      <InterviewResources />

      <section id={gatePyqs.id} className={`${styles.section} ${resourceLayout.section}`} aria-labelledby="gate-pyqs-title">
        <div className={styles.sectionHeader}>
          <h2 id="gate-pyqs-title" className={styles.sectionLabel}>GATE PYQs</h2>
        </div>
        <div className={styles.grid}>
          <Link href={`/subject/${gatePyqs.id}`} className={styles.card} style={{ '--card-color': gatePyqs.color, '--card-bg': gatePyqs.bg }}>
            <div className={styles.cardTop}>
              <span className={styles.cardBadge}>{gatePyqs.code}</span>
              <span className={styles.cardIcon} aria-hidden="true">{gatePyqs.icon}</span>
            </div>
            <h3 className={styles.cardTitle}>GfG PYQ Book &amp; GATE Workbench</h3>
            <div className={styles.cardFooter}>
              <span className={styles.cardUnits}>PDF and practice website</span>
              <span className={styles.cardArrow} aria-hidden="true">→</span>
            </div>
          </Link>
        </div>
      </section>

      <HomeFeedbackForm />

      {/* Footer */}
    <footer className={styles.footer}>
      <span className={styles.footerText}>© {new Date().getFullYear()} DHURANDHAR. All Rights Reserved.</span>
    </footer>
    </main>
    </>
  );
}
