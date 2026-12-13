import Image from "next/image";
import Link from "next/link";
import styles from "../page.module.css";

export function PlaceholderLink({ children, className, href = "#" }) {
  return (
    <Link className={className} href={href}>
      {children}
    </Link>
  );
}

export function SchoolBrand({ className }) {
  return (
      <a
      className={className}
      href="https://www.hamar-katedral.vgs.no/"
      target="_blank"
      rel="noopener noreferrer"
    >
      <Image
        className={styles.schoolLogo}
        src="/assets/hkLogo.png"
        alt="Hamar katedralskole"
        width={176}
        height={62}
      />
    </a>
  );
}
