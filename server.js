const express = require('express');
const cors = require('cors');
const { instagram } = require('@jerrycoder/instagram-api');

const app = express();
app.use(cors());

app.get('/api/instagram', async (req, res) => {
    const igUrl = req.query.url;
    if (!igUrl) return res.status(400).json({ success: false, error: 'Parameter url wajib diisi' });

    try {
        const data = await instagram(igUrl);
        
        if (data && data.status === 'success') {
            res.json({
                success: true,
                data: data.data // Struktur ini berisi url, type, dll.
            });
        } else {
            res.status(404).json({ success: false, error: "Media tidak ditemukan atau akun private." });
        }
    } catch (error) {
        res.status(500).json({ success: false, error: "Gagal: " + error.message });
    }
});

if (process.env.NODE_ENV !== 'production') {
    const PORT = 3000;
    app.listen(PORT, '0.0.0.0', () => console.log(`API berjalan di http://localhost:${PORT}`));
}

module.exports = app;
