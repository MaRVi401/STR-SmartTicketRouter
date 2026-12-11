import { IconHelpCircle } from '@tabler/icons-react';
import Modal from './Modal';
import { ALGOS } from '../data/algorithms';
import { TICKET_TIERS, formatDuration } from '../data/ticketTiers';

export default function GuideModal({ isOpen, onClose }) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      icon={IconHelpCircle}
      iconClass="text-sky-400"
      title="Panduan Singkat Smart Ticket Router"
      subtitle="Penjelasan cara kerja simulasi, analogi algoritma, dan arti angka evaluasi"
      maxWidth="max-w-3xl"
    >
      <section className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs leading-relaxed text-slate-300">
        <h3 className="mb-1 text-sm font-bold text-white">Masalah Apa yang Diselesaikan?</h3>
        <p>
          Pada layanan helpdesk manual, staf sering cenderung memilih tiket yang mudah saja (<b className="text-amber-300">cherry-picking</b>) atau satu staf menanggung tiket rumit berturut-turut. Simulasi ini menguji bagaimana sistem membagi <b className="text-white">10 tingkat kerumitan tiket (T-01 s.d. T-10)</b> secara otomatis agar beban kerja merata sekaligus tetap bervariasi.
        </p>
      </section>

      <section className="space-y-2.5">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Cara Kerja 4 Algoritma (Analogi Sederhana)</h3>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {ALGOS.map((a) => (
            <div key={a.id} className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className={`font-bold ${a.text}`}>{a.label}</span>
                <span className={`rounded border px-1.5 py-0.5 text-[10px] font-medium ${a.badgeTone}`}>
                  {a.badge}
                </span>
              </div>
              <p className="mt-1.5 leading-relaxed text-slate-300">{a.analogy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Daftar 10 Tingkat Kerumitan Tiket</h3>
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {TICKET_TIERS.map((t) => (
            <div
              key={t.id}
              className="flex flex-col justify-between rounded-lg border border-slate-800 bg-slate-950/70 p-2 text-[11px]"
            >
              <div className="flex items-center gap-1.5 font-bold text-white">
                <span className={`h-2 w-2 rounded-full ${t.color}`} />
                {t.id}
              </div>
              <div className="mt-1 text-slate-400">
                {t.baseWeight} pt · ~{formatDuration(t.estMinutes)}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs text-slate-300">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Cara Membaca 4 Indikator Penilaian</h3>
        <ul className="space-y-1.5 leading-relaxed">
          <li>
            <b className="text-white">1. Pemerataan Beban (σ):</b> Selisih poin antarstaf. Makin kecil angkanya (mendekati 0), makin rata tinggi balok beban tiap staf.
          </li>
          <li>
            <b className="text-white">2. Tingkat Keadilan (Jain’s J):</b> Skala 0 sampai 1. Angka mendekati <b className="text-emerald-300">1,0000</b> berarti pembagian beban sangat adil.
          </li>
          <li>
            <b className="text-white">3. Variasi Jenis Tugas (H′):</b> Mengukur keberagaman warna/tier tiket yang diterima staf. Makin tinggi berarti staf tidak bosan mengerjakan tier yang sama berulang kali.
          </li>
          <li>
            <b className="text-white">4. Skor Kelayakan Gabungan (E_total):</b> Gabungan 50% pemerataan beban dan 50% variasi tugas untuk menentukan algoritma paling seimbang.
          </li>
        </ul>
      </section>
    </Modal>
  );
}