const express = require('express');
const cors = require('cors');
const { createClient } = require('redis');
require('dotenv').config();

const app = express();
const PORT = process.env.CART_SERVICE_PORT || 6000;

app.use(cors());
app.use(express.json());

// 1. Setup Koneksi Redis
const client = createClient({
    url: `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT}`
});

client.on('error', (err) => console.log('❌ Redis Client Error', err));
client.on('connect', () => console.log('✅ Connected to Redis!'));

// Jalankan koneksi Redis
(async () => {
    await client.connect();
})();

// --- ROUTES ---

// 1. Tambah ke Keranjang (POST)
app.post('/cart', async (req, res) => {
    try {
        const { user_id, product_id, product_name, price, quantity } = req.body;
        
        // Key di Redis: "cart:101" (misal user_id 101)
        const cartKey = `cart:${user_id}`;

        // Ambil data keranjang lama (jika ada)
        const currentCart = await client.get(cartKey);
        let cartItems = currentCart ? JSON.parse(currentCart) : [];

        // Cek apakah produk sudah ada di keranjang?
        const existingItemIndex = cartItems.findIndex(item => item.product_id === product_id);

        if (existingItemIndex > -1) {
            // Kalau sudah ada, update quantity-nya
            cartItems[existingItemIndex].quantity += quantity;
        } else {
            // Kalau belum ada, masukkan item baru
            cartItems.push({ product_id, product_name, price, quantity });
        }

        // Simpan balik ke Redis (sebagai String JSON)
        await client.set(cartKey, JSON.stringify(cartItems));

        res.json({ message: 'Item added to cart', cart: cartItems });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 2. Lihat Keranjang (GET)
app.get('/cart/:user_id', async (req, res) => {
    try {
        const { user_id } = req.params;
        const cartKey = `cart:${user_id}`;

        const data = await client.get(cartKey);
        const cartItems = data ? JSON.parse(data) : [];

        res.json({ user_id, items: cartItems });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// 3. Hapus Item dari Keranjang (DELETE)
app.delete('/cart/:user_id/:product_id', async (req, res) => {
    try {
        const { user_id, product_id } = req.params;
        const cartKey = `cart:${user_id}`;

        const data = await client.get(cartKey);
        if (!data) return res.json({ message: 'Cart is empty', items: [] });

        let cartItems = JSON.parse(data);
        
        // Filter item yang BUKAN product_id yang mau dihapus
        // (Product ID di JSON mungkin integer, params string, jadi pakai != saja biar aman)
        cartItems = cartItems.filter(item => item.product_id != product_id);

        // Update Redis
        await client.set(cartKey, JSON.stringify(cartItems));

        res.json({ message: 'Item removed', cart: cartItems });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// ... (Kode endpoint lain di atas biarkan saja)

// 4. ADMIN: Lihat SEMUA Keranjang yang ada di Redis
app.get('/carts', async (req, res) => {
    try {
        // 1. Cari semua key yang berawalan "cart:"
        const keys = await client.keys('cart:*');

        if (!keys.length) {
            return res.json({ message: 'Belum ada keranjang belanja sama sekali', data: [] });
        }

        // 2. Loop dan ambil datanya satu per satu
        const allCarts = [];
        for (const key of keys) {
            const data = await client.get(key);
            allCarts.push({
                user_id: key.replace('cart:', ''), // Ambil ID dari key (misal cart:1 -> 1)
                items: JSON.parse(data)
            });
        }

        res.json({ total_carts: keys.length, data: allCarts });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`🛒 Cart Service running on port ${PORT}`);
});