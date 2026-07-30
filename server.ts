import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Health check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'Pengendali SDM CV. Izzati' });
  });

  // AI Gemini HR Evaluation & Coaching Plan Generator
  app.post('/api/evaluate-staff', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(400).json({ 
          error: 'GEMINI_API_KEY belum dikonfigurasi di secrets/env.' 
        });
      }

      const { nama, jabatan, statusStaff, jagaBulanan, sisaCuti, jumlahIjin, keteranganIjin, keterlambatan, spCount, spDetail, prestasi, catatanHRD } = req.body;

      const ai = new GoogleGenAI({ apiKey });
      const prompt = `
Anda adalah Pakar HRD & Manajer SDM Senior di CV. Izzati.
Berikan analisis ringkas, objektif, dan rekomendasi tindakan tegas namun edukatif untuk staf berikut:

Profil Staf:
- Nama: ${nama}
- Jabatan: ${jabatan || 'Staf'}
- Status Kepegawaian: ${statusStaff}
- Jaga Shift Bulanan: ${jagaBulanan} kali
- Sisa Cuti: ${sisaCuti} hari
- Jumlah Ijin/Absen: ${jumlahIjin} kali (${keteranganIjin || 'Tidak ada catatan khusus'})
- Keterlambatan: ${keterlambatan || 0} kali
- Surat Peringatan (SP): SP ${spCount} ${spDetail && spDetail.length ? `(${spDetail.join(', ')})` : ''}
- Prestasi: ${prestasi && prestasi.length ? prestasi.join(', ') : 'Belum ada'}
- Catatan HRD/Pimpinan: ${catatanHRD || 'N/A'}

Tugas Anda:
1. Rekomendasi Status (Pilih satu: 'Dipertahankan / Layak Apresiasi', 'Coaching / Pembinaan Disiplin', 'Tahap Observasi Intesif', atau 'Rekomendasi Evaluasi / PHK')
2. Ringkasan Evaluasi Kinerja (2-3 kalimat)
3. Action Plan / Langkah Coaching Konkret (3 poin praktis untuk atasan/HRD)

Format jawaban ringkas, profesional, bahasa Indonesia baku dan sopan.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });

      const resultText = response.text || 'Gagal menghasilkan analisis.';
      res.json({ result: resultText });
    } catch (error: any) {
      console.error('Error generating AI evaluation:', error);
      res.status(500).json({ error: error.message || 'Terjadi kesalahan pada layanan AI.' });
    }
  });

  // Vite middleware or static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server Pengendali SDM CV. Izzati running on http://localhost:${PORT}`);
  });
}

startServer();
