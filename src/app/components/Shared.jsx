import Image from "next/image";
import Link from "next/link";
import styles from "../page.module.css";

export function PlaceholderLink({ children, className }) {
  return (
    <Link className={className} href="#">
      {children}
    </Link>
  );
}

export function SchoolBrand({ className }) {
  return (
    <PlaceholderLink className={className}>
      <Image
        className={styles.schoolLogo}
        src="/assets/hkLogo.png"
        alt="Hamar katedralskole"
        width={176}
        height={62}
      />
    </PlaceholderLink>
  );
}
