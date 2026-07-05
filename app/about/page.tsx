import styles from "./page.module.css";

export default function AboutPage() {
  return (
    <main className={styles.aboutPage}>
      <section className={styles.aboutHero}>
        <p className={styles.eyebrow}>About Blesstore</p>
        <h1 className={styles.title}>Fashion Essentials Untuk Gaya Harian yang Bersih dan Timeless</h1>
        <p className={styles.lead}>
          Blesstore adalah brand lokal yang fokus pada kualitas bahan, siluet modern, dan detail yang rapi.
          Kami percaya pakaian terbaik adalah yang nyaman dipakai setiap hari dan tetap terlihat premium.
        </p>
      </section>

      <section className={styles.aboutGrid}>
        <article className={styles.aboutCard}>
          <h2 className={styles.cardTitle}>Visi</h2>
          <p className={styles.cardText}>
            Menjadi pilihan utama fashion modern Indonesia dengan produk berkualitas tinggi, harga yang tetap masuk
            akal, dan pengalaman belanja yang sederhana.
          </p>
        </article>
        <article className={styles.aboutCard}>
          <h2 className={styles.cardTitle}>Misi</h2>
          <p className={styles.cardText}>
            Menghadirkan koleksi pakaian yang relevan, tahan lama, dan mudah dipadukan untuk berbagai aktivitas,
            mulai dari kerja, santai, sampai acara spesial.
          </p>
        </article>
        <article className={styles.aboutCard}>
          <h2 className={styles.cardTitle}>Nilai Kami</h2>
          <p className={styles.cardText}>
            Transparansi kualitas, desain yang jujur, serta komitmen layanan pelanggan yang responsif dan ramah.
          </p>
        </article>
      </section>
    </main>
  );
}
