import { Link } from 'react-router-dom'
import { HeroVolcanoLandscapeCanvas } from './HeroVolcanoLandscapeCanvas'
import './LandingPage.css'

const learningPaths = [
  {
    number: '01',
    title: 'Eksplorasi Struktur',
    description:
      'Amati penampang 3D dan klik 6 titik komponen gunung berapi lengkap dengan penjelasan singkat.',
    path: '/explore',
    action: 'Buka Eksplorasi',
  },
  {
    number: '02',
    title: 'WebAR & Simulasi 7 Tahap',
    description:
      'Jalankan simulasi proses geologi dari kondisi normal hingga erupsi lengkap dengan audio, melalui kamera MindAR atau Pratinjau 3D.',
    path: '/ar',
    action: 'Jalankan WebAR',
  },
  {
    number: '03',
    title: 'Edukasi Mitigasi',
    description:
      'Pelajari 4 tingkat status gunung api (PVMBG), 3 fase keselamatan, 6 tanda alam menjelang erupsi, dan 5 jenis bahaya vulkanik.',
    path: '/mitigation',
    action: 'Pelajari Mitigasi',
  },
] as const

export function LandingPage() {
  return (
    <>
      <section aria-labelledby="hero-title" className="hero">
        <div className="hero__inner">
          <div className="hero__copy">
            <h1 id="hero-title">
              Memahami Gunung Api
              <br />
              <span>dari Dalam ke Permukaan</span>
            </h1>
            <p className="hero__summary">
              Media pembelajaran vulkanologi berbasis penampang 3D, simulasi
              WebAR 7 tahap, dan panduan mitigasi bencana.
            </p>
            <div className="hero__actions">
              <Link className="button button--primary" to="/explore">
                Mulai Eksplorasi 3D <span aria-hidden="true">↗</span>
              </Link>
              <Link className="button button--quiet" to="/ar">
                Buka WebAR &amp; Simulasi <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
          <div className="hero-landscape">
            <HeroVolcanoLandscapeCanvas />
          </div>
        </div>
      </section>

      <section aria-labelledby="intro-title" className="home-introduction">
        <p className="eyebrow">
          <span className="eyebrow__line" />
          MENGENAL PROSES VULKANIK
        </p>
        <h2 id="intro-title">
          Mengapa Memahami Proses di Bawah Gunung Api Itu Penting?
        </h2>
        <div className="home-introduction__copy">
          <p>
            Gunung berapi bukan sekadar bentang alam di permukaan. Di bawah
            kerak bumi, pergerakan lempeng tektonik, penumpukan magma, dan
            tekanan gas membentuk sistem geologi yang aktif dan terus berubah.
          </p>
          <p>
            Volcano Explorer membantu pengguna melihat proses yang biasanya
            tersembunyi tersebut—mulai dari anatomi lapisan batuan dan dapur
            magma, rangkaian 7 tahap aktivitas hingga erupsi, sampai langkah
            kesiapsiagaan berdasarkan rujukan resmi PVMBG dan BNPB.
          </p>
          <p>
            Mulailah secara bertahap melalui tiga ruang pembelajaran di bawah
            ini, lalu pilih bagian yang paling sesuai dengan rasa ingin tahu
            maupun kebutuhan keselamatan Anda.
          </p>
        </div>
      </section>

      <section aria-labelledby="paths-title" className="learning-section">
        <div className="learning-section__heading">
          <p className="eyebrow">
            <span className="eyebrow__line" />
            TIGA RUANG PEMBELAJARAN
          </p>
          <h2 id="paths-title">Pilih cara belajar yang paling sesuai</h2>
        </div>
        <div className="learning-list">
          {learningPaths.map((path) => (
            <article className="learning-list__item" key={path.path}>
              <span className="learning-list__number">{path.number}</span>
              <div>
                <h3>{path.title}</h3>
                <p>{path.description}</p>
              </div>
              <Link to={path.path}>
                {path.action} <span aria-hidden="true">↗</span>
              </Link>
            </article>
          ))}
        </div>
      </section>
    </>
  )
}
