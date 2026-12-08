const express = require('express');
const cors = require('cors');
const instagramGetUrl = require("instagram-url-direct");

const app = express();
app.use(cors());

app.get('/api/instagram', async (req, res) => {
    const igUrl = req.query.url;
    
    if (!igUrl) {
        return res.status(400).json({ success: false, error: 'Parameter url wajib diisi' });
    }

    try {
        // Memanggil library gratis
        const data = await instagramGetUrl(igUrl);
        
        // Validasi apakah library berhasil mendapatkan link media
        if (data && data.url_list && data.url_list.length > 0) {
            res.json({
                success: true,
                data: data
            });
        } else {
            res.status(404).json({ 
                success: false, 
                error: "Media tidak ditemukan. Pastikan akun tidak diprivat dan link valid." 
            });
        }
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: "Gagal mengambil data Instagram: " + error.message 
        });
    }
});

// Pengaturan untuk Localhost (jika mau dites di Termux)
if (process.env.NODE_ENV !== 'production') {
    const PORT = 3000;
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Instagram API berjalan di http://localhost:${PORT}`);
    });
}

// Wajib untuk Vercel
module.exports = app;
