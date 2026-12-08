const express = require('express');
const cors = require('cors');
const { instagram } = require('@jerrycoder/instagram-api');

const app = express();
app.use(cors());
app.use(express.json());

const ok = (res, data) => res.json({ success: true, data });
const fail = (res, code, msg) => res.status(code).json({ success: false, error: msg });

// ==========================================
// ENDPOINT: INSTAGRAM DOWNLOADER
// Mendukung: Reels, Posts, Stories (publik)
// ==========================================
app.get('/api/instagram', async (req, res) => {
    const igUrl = req.query.url;

    if (!igUrl) {
        return fail(res, 400, 'Parameter url wajib diisi. Contoh: ?url=https://www.instagram.com/reel/xxxxx/');
    }

    // Validasi URL Instagram sederhana
    if (!igUrl.includes('instagram.com')) {
        return fail(res, 400, 'URL tidak valid. Pastikan menggunakan link Instagram.');
    }

    try {
        const result = await instagram(igUrl);

        // Package mengembalikan { status: "success", data: { type, url } }
        if (result.status !== 'success' || !result.data) {
            return fail(res, 502, 'Gagal mengekstrak media dari Instagram');
        }

        ok(res, {
            type: result.data.type || 'unknown',
            download_url: result.data.url,
            source: 'instagram',
            original_url: igUrl
        });

    } catch (error) {
        // Error umum: post private, URL salah, atau rate limit Instagram
        const msg = error.message || 'Gagal mengambil media Instagram';
        fail(res, 500, msg);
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
        note: 'Konten private tidak didukung. Gunakan untuk konten publik saja.'
    });
});

// 404 handler
app.use((req, res) => fail(res, 404, 'Endpoint tidak ditemukan'));

// Run (localhost)
const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== 'production') {
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`✅ Instagram API berjalan di http://localhost:${PORT}`);
    });
}

module.exports = app;
