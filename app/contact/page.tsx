import styles from "./page.module.css";

export default function ContactPage() {
  return (
    <main className={styles.contactPage}>
      <section className={styles.contactHero}>
        <p className={styles.eyebrow}>Contact</p>
        <h1 className={styles.title}>Hubungi Tim Blesstore</h1>
        <p className={styles.description}>
          Punya pertanyaan seputar produk, ukuran, atau pengiriman? Tim kami siap bantu kamu secepat mungkin.
        </p>
      </section>

      <section className={styles.contactGrid}>
        <article className={styles.contactCard}>
          <h2 className={styles.cardTitle}>Email</h2>
          <p className={styles.cardText}>hello@blesstore.com</p>
        </article>
        <article className={styles.contactCard}>
          <h2 className={styles.cardTitle}>WhatsApp</h2>
          <p className={styles.cardText}>+62 812 3456 7890</p>
        </article>
        <article className={styles.contactCard}>
          <h2 className={styles.cardTitle}>Jam Operasional</h2>
          <p className={styles.cardText}>Senin - Sabtu, 09:00 - 17:00 WIB</p>
        </article>
      </section>
    </main>
  );
}
