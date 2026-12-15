import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <section className="placeholder-page">
      <p className="eyebrow">
        <span className="eyebrow__line" />
        404 <span className="eyebrow__separator">/</span> HALAMAN TIDAK
        DITEMUKAN
      </p>
      <h1>Jalur ini belum ada di peta.</h1>
      <p className="placeholder-page__description">
        Kembali ke beranda untuk memilih jalur eksplorasi yang tersedia.
      </p>
      <Link className="button button--primary" to="/">
        Kembali ke beranda <span aria-hidden="true">↗</span>
      </Link>
    </section>
  )
}
