const express = require('express');
const cors = require('cors');
const { ultraigdl } = require('ultra-igdl');

const app = express();
app.use(cors());
app.use(express.json());

const ok = (res, data) => res.json({ success: true, data });
const fail = (res, code, msg) => res.status(code).json({ success: false, error: msg });

app.get('/api/instagram', async (req, res) => {
    const igUrl = req.query.url;
    if (!igUrl) return fail(res, 400, 'Parameter url wajib diisi');
    if (!igUrl.includes('instagram.com')) return fail(res, 400, 'URL tidak valid');

    try {
        const ig = new ultraigdl({ cache: true, timeoutMs: 15000, retries: 2 });
        const result = await ig.download(igUrl);

        // Cek struktur response ultra-igdl (biasanya result.media array)
        if (!result || !result.media || !result.media.length) {
            return fail(res, 502, 'Tidak ada media yang ditemukan. Pastikan post publik dan coba lagi.');
        }

        ok(res, {
            type: result.media[0].type || 'unknown',
            download_url: result.media[0].url,
            all_media: result.media,
            source: 'instagram'
        });
    } catch (error) {
        fail(res, 500, error.message || 'Gagal mengambil media Instagram');
    }
});

// ... (root dan 404 handler tetap sama)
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
