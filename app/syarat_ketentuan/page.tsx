/* eslint-disable react/no-unescaped-entities */
"use client";

import { useState } from "react";
import Link from "next/link";

export default function TermsConditionsPage() {
  const [activeSection, setActiveSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setActiveSection(activeSection === section ? null : section);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white py-16 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center mb-4">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-center mb-3">Syarat dan Ketentuan</h1>
          <p className="text-center text-purple-100 max-w-2xl mx-auto">
            Mohon baca dengan seksama syarat dan ketentuan penggunaan layanan BLESSTORE
          </p>
          <p className="text-center text-purple-200 text-sm mt-2">
            Terakhir diperbarui: 5 Februari 2026
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Introduction */}
        <div className="bg-white rounded-2xl shadow-lg p-8 mb-6 border border-gray-100">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-lg">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <div className="ml-4">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Selamat Datang di BLESSTORE</h2>
              <p className="text-gray-600 leading-relaxed">
                Dengan mengakses dan menggunakan platform BLESSTORE, Anda menyetujui untuk terikat dengan syarat dan ketentuan berikut. Jika Anda tidak menyetujui syarat dan ketentuan ini, mohon untuk tidak menggunakan layanan kami.
              </p>
            </div>
          </div>
        </div>

        {/* Accordion Sections */}
        <div className="space-y-4">
          {/* Section 1 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section1")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  1
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Definisi dan Interpretasi</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section1" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section1" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600">
                  <p className="mb-4">Dalam syarat dan ketentuan ini:</p>
                  <ul className="space-y-2 ml-4">
                    <li><strong>"Platform"</strong> mengacu pada website dan aplikasi BLESSTORE</li>
                    <li><strong>"Pengguna"</strong> atau <strong>"Anda"</strong> mengacu pada individu yang mengakses atau menggunakan layanan kami</li>
                    <li><strong>"Kami"</strong> atau <strong>"BLESSTORE"</strong> mengacu pada pengelola platform</li>
                    <li><strong>"Layanan"</strong> mengacu pada semua fitur dan fungsi yang tersedia di platform</li>
                    <li><strong>"Konten"</strong> mencakup teks, gambar, video, dan material lainnya yang tersedia di platform</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Section 2 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section2")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  2
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Pendaftaran Akun</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section2" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section2" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
                  <p>Untuk menggunakan layanan tertentu, Anda harus membuat akun dengan:</p>
                  <ul className="space-y-2 ml-4">
                    <li>Memberikan informasi yang akurat, lengkap, dan terkini</li>
                    <li>Menjaga kerahasiaan password dan informasi akun Anda</li>
                    <li>Bertanggung jawab atas semua aktivitas yang terjadi di akun Anda</li>
                    <li>Segera memberitahu kami jika terjadi penggunaan tidak sah</li>
                  </ul>
                  <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mt-4">
                    <p className="text-yellow-800">
                      <strong>Penting:</strong> Anda harus berusia minimal 17 tahun atau memiliki izin dari orang tua/wali untuk membuat akun.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 3 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section3")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  3
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Penggunaan Layanan</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section3" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section3" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
                  <p>Anda setuju untuk TIDAK:</p>
                  <ul className="space-y-2 ml-4">
                    <li>Menggunakan layanan untuk tujuan ilegal atau tidak sah</li>
                    <li>Mengganggu atau merusak integritas atau kinerja platform</li>
                    <li>Mencoba mendapatkan akses tidak sah ke sistem kami</li>
                    <li>Mengunggah virus, malware, atau kode berbahaya lainnya</li>
                    <li>Melakukan spam atau pengiriman pesan massal yang tidak diinginkan</li>
                    <li>Menyamar sebagai orang lain atau entitas lain</li>
                    <li>Melanggar hak kekayaan intelektual pihak lain</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Section 4 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section4")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  4
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Transaksi dan Pembayaran</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section4" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section4" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
                  <h4 className="font-semibold text-gray-900">Harga dan Pembayaran</h4>
                  <ul className="space-y-2 ml-4">
                    <li>Semua harga yang ditampilkan dalam Rupiah (IDR) dan sudah termasuk pajak yang berlaku</li>
                    <li>Kami berhak mengubah harga kapan saja tanpa pemberitahuan sebelumnya</li>
                    <li>Pembayaran harus dilakukan melalui metode yang tersedia di platform</li>
                    <li>Transaksi dianggap selesai setelah pembayaran dikonfirmasi</li>
                  </ul>
                  <h4 className="font-semibold text-gray-900 mt-4">Pengembalian dan Pembatalan</h4>
                  <ul className="space-y-2 ml-4">
                    <li>Kebijakan pengembalian berlaku sesuai dengan ketentuan produk masing-masing</li>
                    <li>Pembatalan pesanan hanya dapat dilakukan sebelum produk dikirim</li>
                    <li>Pengembalian dana akan diproses dalam 7-14 hari kerja</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Section 5 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section5")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  5
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Hak Kekayaan Intelektual</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section5" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section5" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
                  <p>
                    Semua konten di platform BLESSTORE, termasuk namun tidak terbatas pada teks, grafik, logo, 
                    ikon, gambar, klip audio, unduhan digital, dan kompilasi data, adalah milik BLESSTORE atau 
                    pemberi lisensinya dan dilindungi oleh hukum hak cipta Indonesia dan internasional.
                  </p>
                  <ul className="space-y-2 ml-4">
                    <li>Anda tidak boleh mereproduksi, mendistribusikan, atau menggunakan konten tanpa izin tertulis</li>
                    <li>Nama dan logo BLESSTORE adalah merek dagang terdaftar</li>
                    <li>Pelanggaran hak kekayaan intelektual dapat mengakibatkan tindakan hukum</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Section 6 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section6")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  6
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Privasi dan Keamanan Data</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section6" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section6" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
                  <p>
                    Kami berkomitmen untuk melindungi privasi dan keamanan data pribadi Anda. 
                    Penggunaan data Anda diatur dalam Kebijakan Privasi kami yang terpisah.
                  </p>
                  <ul className="space-y-2 ml-4">
                    <li>Data pribadi akan digunakan sesuai dengan Kebijakan Privasi</li>
                    <li>Kami menggunakan enkripsi SSL untuk melindungi informasi sensitif</li>
                    <li>Anda berhak mengakses, memperbarui, atau menghapus data pribadi Anda</li>
                    <li>Kami tidak akan menjual data pribadi Anda kepada pihak ketiga</li>
                  </ul>
                  <a href="/privacy-policy" className="inline-flex items-center text-purple-600 hover:text-purple-700 font-medium mt-2">
                    Baca Kebijakan Privasi Lengkap
                    <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Section 7 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section7")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  7
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Pembatasan Tanggung Jawab</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section7" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section7" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
                  <p>BLESSTORE tidak bertanggung jawab atas:</p>
                  <ul className="space-y-2 ml-4">
                    <li>Kerugian tidak langsung, insidental, atau konsekuensial dari penggunaan layanan</li>
                    <li>Gangguan atau kegagalan teknis yang berada di luar kendali kami</li>
                    <li>Konten atau tindakan pengguna lain di platform</li>
                    <li>Kehilangan data akibat force majeure atau kejadian di luar kendali kami</li>
                  </ul>
                  <div className="bg-red-50 border-l-4 border-red-400 p-4 mt-4">
                    <p className="text-red-800">
                      <strong>Disclaimer:</strong> Layanan disediakan "sebagaimana adanya" tanpa jaminan apapun, 
                      baik tersurat maupun tersirat.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section 8 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section8")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  8
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Pemutusan Layanan</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section8" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section8" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
                  <p>Kami berhak untuk:</p>
                  <ul className="space-y-2 ml-4">
                    <li>Menangguhkan atau menghentikan akses Anda kapan saja tanpa pemberitahuan</li>
                    <li>Menghapus konten yang melanggar syarat dan ketentuan</li>
                    <li>Mengambil tindakan hukum jika diperlukan</li>
                  </ul>
                  <p className="mt-4">Anda dapat menghentikan penggunaan layanan kapan saja dengan menghapus akun Anda.</p>
                </div>
              </div>
            )}
          </div>

          {/* Section 9 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section9")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  9
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Perubahan Syarat dan Ketentuan</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section9" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section9" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
                  <p>
                    Kami dapat memperbarui syarat dan ketentuan ini dari waktu ke waktu. 
                    Perubahan akan efektif segera setelah dipublikasikan di platform.
                  </p>
                  <ul className="space-y-2 ml-4">
                    <li>Kami akan memberitahu Anda tentang perubahan signifikan melalui email atau notifikasi</li>
                    <li>Penggunaan berkelanjutan setelah perubahan berarti Anda menyetujui perubahan tersebut</li>
                    <li>Tanggal "Terakhir diperbarui" di bagian atas menunjukkan revisi terbaru</li>
                  </ul>
                </div>
              </div>
            )}
          </div>

          {/* Section 10 */}
          <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden">
            <button
              onClick={() => toggleSection("section10")}
              className="w-full px-8 py-6 flex items-center justify-between hover:bg-gray-50 transition duration-200"
            >
              <div className="flex items-center">
                <span className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-lg font-bold mr-4">
                  10
                </span>
                <h3 className="text-lg font-semibold text-gray-900">Hukum yang Berlaku</h3>
              </div>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${
                  activeSection === "section10" ? "rotate-180" : ""
                }`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
            {activeSection === "section10" && (
              <div className="px-8 py-6 bg-gray-50 border-t border-gray-100">
                <div className="prose prose-sm max-w-none text-gray-600 space-y-4">
                  <p>
                    Syarat dan ketentuan ini diatur dan ditafsirkan sesuai dengan hukum Republik Indonesia.
                  </p>
                  <ul className="space-y-2 ml-4">
                    <li>Setiap sengketa akan diselesaikan melalui Pengadilan Negeri Jakarta Pusat</li>
                    <li>Jika ada ketentuan yang tidak sah, ketentuan lainnya tetap berlaku</li>
                    <li>Kegagalan kami menegakkan hak tidak dianggap sebagai pengabaian hak tersebut</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Contact Section */}
        <div className="bg-gradient-to-r from-purple-600 to-blue-600 rounded-2xl shadow-xl p-8 mt-8 text-white">
          <div className="text-center">
            <div className="flex items-center justify-center mb-4">
              <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-2">Butuh Bantuan?</h3>
            <p className="text-purple-100 mb-6 max-w-2xl mx-auto">
              Jika Anda memiliki pertanyaan tentang Syarat dan Ketentuan ini, silakan hubungi kami
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <a
                href="mailto:support@blesstore.com"
                className="inline-flex items-center px-6 py-3 bg-white text-purple-600 rounded-lg font-semibold hover:bg-gray-100 transition duration-200"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                support@blesstore.com
              </a>
              <a
                href="tel:+6281234567890"
                className="inline-flex items-center px-6 py-3 bg-white/10 text-white border-2 border-white rounded-lg font-semibold hover:bg-white/20 transition duration-200"
              >
                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                +62 812-3456-7890
              </a>
            </div>
          </div>
        </div>

        {/* Back to Home */}
        <div className="text-center mt-8">
          <Link
            href="/"
            className="inline-flex items-center text-gray-600 hover:text-purple-600 font-medium transition duration-200"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  );
}
