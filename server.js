const express = require('express');
const cors = require('cors');
const { ultraigdl } = require('ultra-igdl');

const app = express();

// ==========================================
// KONFIGURASI CORS (SANGAT PENTING)
// ==========================================
app.use(cors({
    origin: '*', // Mengizinkan semua domain (termasuk localhost Trove)
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    optionsSuccessStatus: 200 // Mencegah error preflight di beberapa browser
}));

// Body parser
app.use(express.json());

// Helper Response
const ok = (res, data) => res.json({ success: true, data });
const fail = (res, code, msg) => res.status(code).json({ success: false, error: msg });

// ==========================================
// ENDPOINT: INSTAGRAM DOWNLOADER
// ==========================================
app.get('/api/instagram', async (req, res) => {
    const igUrl = req.query.url;

    // 1. Validasi Input
    if (!igUrl) {
        return fail(res, 400, 'Parameter url wajib diisi. Contoh: ?url=https://www.instagram.com/reel/xxxxx/');
    }

    if (!igUrl.includes('instagram.com')) {
        return fail(res, 400, 'URL tidak valid. Pastikan menggunakan link Instagram.');
    }

    try {
        // 2. Eksekusi Scraper
        // Konfigurasi timeout agar Vercel tidak hang terlalu lama
        const ig = new ultraigdl({ 
            cache: true, 
            timeoutMs: 15000, // 15 detik
            retries: 2 
        });

        const result = await ig.download(igUrl);

        // 3. Validasi Hasil Scraper
        if (!result || !result.media || result.media.length === 0) {
            return fail(res, 502, 'Tidak ada media yang ditemukan. Pastikan post publik dan coba lagi.');
        }

        // 4. Kirim Response Sukses
        // Kita ambil media pertama sebagai default, tapi tetap kirim semua jika carousel
        ok(res, {
            type: result.media[0].type || 'unknown',
            download_url: result.media[0].url,
            all_media: result.media, // Berguna kalau frontend mau handle carousel
            source: 'instagram',
            original_url: igUrl
        });

    } catch (error) {
        // 5. Tangkap Error (Private, Rate Limit, dll)
        console.error('Instagram Scraper Error:', error.message);
        fail(res, 500, error.message || 'Gagal mengambil media Instagram');
    }
});

// ==========================================
// ROOT: Info API
// ==========================================
app.get('/', (req, res) => {
    res.json({
        success: true,
        name: 'Instagram Downloader API',
        version: '1.0.0',
        endpoints: [
            {
                path: '/api/instagram',
                param: '?url=',
                desc: 'Download media Instagram (Reels/Posts/Stories publik)'
            }
        ],
        note: 'Konten private tidak didukung.'
    });
});

// 404 handler
app.use((req, res) => fail(res, 404, 'Endpoint tidak ditemukan'));

// Jalankan Server (untuk testing lokal)
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`✅ Instagram API berjalan di http://localhost:${PORT}`);
    });
}

module.exports = app;
