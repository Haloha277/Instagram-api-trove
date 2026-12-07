const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());

// ==========================================
// ENDPOINT INSTAGRAM
// ==========================================
app.get('/api/instagram', async (req, res) => {
    const igUrl = req.query.url;
    if (!igUrl) {
        return res.status(400).json({ 
            success: false, 
            error: 'Parameter url wajib diisi' 
        });
    }

    try {
        // Menggunakan endpoint publik gratis sebagai jembatan (tanpa library berat)
        const apiUrl = `https://api.neoxr.eu/api/ig?url=${encodeURIComponent(igUrl)}`;
        const response = await fetch(apiUrl);
        const data = await response.json();

        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: 'Gagal mengambil data Instagram' 
        });
    }
});

// ==========================================
// UNTUK VERCEL & LOCALHOST
// ==========================================
if (process.env.NODE_ENV !== 'production') {
    const PORT = 3000;
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`API berjalan di http://localhost:${PORT}`);
    });
}

module.exports = app;
