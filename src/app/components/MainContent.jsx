import styles from "./MainContent.module.css";
import AdvisorSection from "./AdvisorSection";
import HeroSection from "./HeroSection";
import SupportAreas from "./SupportAreas";
import UsefulInformation from "./UsefulInformation";

export default function MainContent({ advisors }) {
  return (
    <main className={styles.mainContent} id="main-content">
      <div className={styles.container}>
        <HeroSection advisors={advisors} />
        <SupportAreas />
        <AdvisorSection advisors={advisors} />
        <UsefulInformation />
      </div>
    </main>
  );
}
