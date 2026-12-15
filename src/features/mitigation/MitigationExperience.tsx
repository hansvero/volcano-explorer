import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  EARLY_WARNING_SIGNS,
  MITIGATION_PHASES,
  MITIGATION_STATUSES,
  VOLCANIC_HAZARDS,
  type MitigationPhaseId,
  type MitigationStatusId,
} from '../../data/mitigationContent'
import './MitigationExperience.css'

function HazardIcon({ type }: { type: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48">
      {type === 'pyroclastic' && (
        <>
          <path d="M7 33c8-4 12-13 19-15 5-2 10 1 15 6-9-2-13 3-18 8-5 5-10 6-16 1Z" />
          <path d="M11 38c7-3 12-8 17-9" />
        </>
      )}
      {type === 'ash' && (
        <>
          <circle cx="24" cy="19" r="7" />
          <path d="M11 35c4-7 9-10 13-10 6 0 10 4 13 10M16 39h16" />
        </>
      )}
      {type === 'lava' && (
        <>
          <path d="M7 35 24 9l17 26H7Z" />
          <path d="M18 35c2-6 5-9 8-9 2 0 4 3 6 9" />
        </>
      )}
      {type === 'lahar' && (
        <>
          <path d="M7 15c8 5 12 5 17 0 6-5 11-5 17 0" />
          <path d="M7 24c8 5 12 5 17 0 6-5 11-5 17 0M7 33c8 5 12 5 17 0 6-5 11-5 17 0" />
        </>
      )}
      {type === 'gas' && (
        <>
          <circle cx="17" cy="19" r="7" />
          <circle cx="31" cy="25" r="8" />
          <path d="M11 38c5-6 9-8 14-8 6 0 10 3 13 8" />
        </>
      )}
    </svg>
  )
}

function EarlyWarningIcon({ type }: { type: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48">
      {type === 'temperature' && (
        <>
          <path d="M20 8v19a8 8 0 1 0 8 0V8a4 4 0 0 0-8 0Z" />
          <path d="M24 15v17M33 10c3 2 5 5 5 8M38 7c4 3 7 7 7 12" />
        </>
      )}
      {type === 'vegetation' && (
        <>
          <path d="M24 40V25M24 25c-8 0-13-5-13-13 8 0 13 5 13 13ZM24 25c8 0 13-5 13-13-8 0-13 5-13 13Z" />
          <path d="M16 38h16" />
        </>
      )}
      {type === 'wildlife' && (
        <>
          <path d="M10 28c5-8 10-11 14-11 5 0 10 3 14 11M14 29v10M34 29v10M18 39h12" />
          <path d="M17 22c2-5 5-7 7-7 3 0 6 2 8 7" />
        </>
      )}
      {type === 'sulfur' && (
        <>
          <path d="M13 33c0-7 5-12 11-12 7 0 11 5 11 12M18 21c-2-4 0-8 4-10M29 21c2-4 0-8-4-10" />
          <path d="M9 38h30M16 33h16" />
        </>
      )}
      {type === 'tremor' && (
        <>
          <path d="M5 25h7l4-10 6 20 5-15 4 9 4-4h8" />
          <path d="M8 35h32" />
        </>
      )}
      {type === 'rumble' && (
        <>
          <path d="M7 25c5-7 10-7 15 0 5 7 10 7 19 0M7 34c5-7 10-7 15 0 5 7 10 7 19 0" />
          <path d="M17 16c3-4 7-4 10 0" />
        </>
      )}
    </svg>
  )
}

export function MitigationExperience() {
  const [statusId, setStatusId] =
    useState<MitigationStatusId>('normal')
  const [phaseId, setPhaseId] =
    useState<MitigationPhaseId>('before')

  const activeStatus =
    MITIGATION_STATUSES.find((item) => item.id === statusId) ??
    MITIGATION_STATUSES[0]
  const activePhase =
    MITIGATION_PHASES.find((item) => item.id === phaseId) ??
    MITIGATION_PHASES[0]

  return (
    <section aria-labelledby="mitigation-title" className="mitigation-page">
      <div className="mitigation-intro">
        <p className="eyebrow">
          <span className="eyebrow__line" />
          EDUKASI MITIGASI <span className="eyebrow__separator">/</span>{' '}
          KESIAPSIAGAAN
        </p>
        <h1 id="mitigation-title">Siap Sebelum Gunung Berapi Berubah</h1>
        <p>
          Kenali tingkat status, tindakan sebelum/saat/sesudah erupsi, dan
          perlengkapan darurat. Selalu ikuti informasi resmi PVMBG/MAGMA
          Indonesia serta otoritas lokal.
        </p>
      </div>

      <section aria-labelledby="status-title" className="mitigation-section">
        <div className="mitigation-section__heading">
          <div>
            <p>01 / STATUS RESMI</p>
            <h2 id="status-title">Empat Tingkat Status Gunung Api</h2>
          </div>
          <span>Standar PVMBG · gunakan sebagai panduan umum</span>
        </div>
        <div className="mitigation-status-grid">
          {MITIGATION_STATUSES.map((status) => (
            <button
              aria-pressed={statusId === status.id}
              className={`mitigation-status-card mitigation-status-card--${status.tone} ${
                statusId === status.id ? 'is-active' : ''
              }`}
              key={status.id}
              onClick={() => setStatusId(status.id)}
              type="button"
            >
              <span>{status.level}</span>
              <strong>{status.name}</strong>
              <i aria-hidden="true" />
            </button>
          ))}
        </div>
        <article
          aria-live="polite"
          className={`mitigation-status-detail mitigation-status-detail--${activeStatus.tone}`}
        >
          <div>
            <p>{activeStatus.level}</p>
            <h3>{activeStatus.name}</h3>
            <p>{activeStatus.meaning}</p>
          </div>
          <div>
            <strong>TANDA / PEMANTAUAN</strong>
            <p>{activeStatus.signs}</p>
          </div>
          <div>
            <strong>TINDAKAN MASYARAKAT</strong>
            <p>{activeStatus.actions}</p>
          </div>
          <div className="mitigation-status-detail__ar">
            <p>{activeStatus.arLink}</p>
            <Link to="/ar">Buka simulasi WebAR →</Link>
          </div>
        </article>
      </section>

      <section aria-labelledby="phase-title" className="mitigation-section">
        <div className="mitigation-section__heading">
          <div>
            <p>02 / 3 FASE KESELAMATAN</p>
            <h2 id="phase-title">Tindakan Berdasarkan Waktu</h2>
          </div>
        </div>
        <div aria-label="Pilih fase keselamatan" className="mitigation-phase-tabs" role="tablist">
          {MITIGATION_PHASES.map((phase) => (
            <button
              aria-selected={phaseId === phase.id}
              className={phaseId === phase.id ? 'is-active' : ''}
              key={phase.id}
              onClick={() => setPhaseId(phase.id)}
              role="tab"
              type="button"
            >
              {phase.label}
            </button>
          ))}
        </div>
        <article aria-live="polite" className="mitigation-phase-card">
          <p>{activePhase.label} · Fase Keselamatan</p>
          <h3>{activePhase.title}</h3>
          <p>{activePhase.intro}</p>
          <ul>
            {activePhase.actions.map((action) => (
              <li key={action}>
                <span aria-hidden="true">✓</span>
                {action}
              </li>
            ))}
          </ul>
        </article>
      </section>

      <section aria-labelledby="early-warning-title" className="mitigation-section">
        <div className="mitigation-section__heading">
          <div>
            <p>03 / DETEKSI DINI</p>
            <h2 id="early-warning-title">
              Tanda-Tanda Alam Menjelang Erupsi
            </h2>
          </div>
        </div>
        <p className="mitigation-early-warning__intro">
          Sebelum erupsi terjadi, aktivitas magma dan gas di dalam gunung dapat
          memicu perubahan fisik pada lingkungan sekitar. Perubahan ini tidak
          selalu muncul bersamaan, sehingga tetap ikuti informasi resmi.
        </p>
        <div className="mitigation-early-warning-grid">
          {EARLY_WARNING_SIGNS.map((sign) => (
            <article key={sign.id}>
              <div className="mitigation-early-warning-icon">
                <EarlyWarningIcon type={sign.icon} />
              </div>
              <h3>{sign.title}</h3>
              <p>{sign.description}</p>
              <span>{sign.geologyTag}</span>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="hazard-title" className="mitigation-section">
        <div className="mitigation-section__heading">
          <div>
            <p>04 / BAHAYA VULKANIK</p>
            <h2 id="hazard-title">Kenali Lima Jenis Bahaya</h2>
          </div>
        </div>
        <div className="mitigation-hazard-grid">
          {VOLCANIC_HAZARDS.map((hazard) => (
            <article key={hazard.id}>
              <div className="mitigation-hazard-icon">
                <HazardIcon type={hazard.icon} />
              </div>
              <h3>{hazard.name}</h3>
              <span>{hazard.englishName}</span>
              <p>{hazard.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="sources-title" className="mitigation-sources">
        <div>
          <p>SUMBER RUJUKAN OTORITATIF</p>
          <h2 id="sources-title">Gunakan Informasi Resmi</h2>
          <p>
            Status gunung dan instruksi evakuasi dapat berubah. Selalu cek
            sumber resmi sebelum mengambil keputusan.
          </p>
        </div>
        <div>
          <a href="https://magma.esdm.go.id" rel="noreferrer" target="_blank">
            MAGMA Indonesia — PVMBG / Badan Geologi ESDM ↗
          </a>
          <a href="https://bnpb.go.id" rel="noreferrer" target="_blank">
            BNPB — Badan Nasional Penanggulangan Bencana ↗
          </a>
        </div>
      </section>
    </section>
  )
}
