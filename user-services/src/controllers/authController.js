const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Kunci rahasia untuk tanda tangan token
const JWT_SECRET = process.env.JWT_SECRET || 'kunci_rahasia_negara_api';

// --- REGISTER ---
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // 1. Cek apakah email sudah ada
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ message: 'Email sudah terdaftar!' });
    }

    // 2. Enkripsi Password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Simpan ke Database
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
    });

    res.status(201).json({
      message: 'Registrasi berhasil!',
      user: { id: newUser.id, name: newUser.name, email: newUser.email }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// --- LOGIN ---
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Cari user berdasarkan email
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(400).json({ message: 'Email atau password salah' });
    }

    // 2. Cek kecocokan password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Email atau password salah' });
    }

    // 3. Buat Token (JWT)
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '1d', // Token berlaku 1 hari
    });

    res.json({
      message: 'Login berhasil!',
      token: token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// ==========================================
// 👇👇 INI BAGIAN BARU YANG DITAMBAHKAN 👇👇
// ==========================================

// --- UPDATE PROFILE ---
exports.updateProfile = async (req, res) => {
  try {
    const { id } = req.params; // Ambil ID dari URL (misal: /users/1)
    const { name, email } = req.body; // Ambil data baru

    // 1. Cari User
    const user = await User.findByPk(id);

    if (!user) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    // 2. Update Data (Jika kosong, pakai data lama)
    user.name = name || user.name;
    user.email = email || user.email;

    // 3. Simpan Perubahan
    await user.save();

    // 4. Kirim Balikan (Response)
    res.json({
      message: 'Profil berhasil diperbarui',
      user: {
        id: user.id,
        name: user.name,
        email: user.email
      }
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Gagal update profil', error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    // Cari semua user, tapi HANYA ambil id, name, dan email (Password jangan ditampilkan)
    const users = await User.findAll({
      attributes: ['id', 'name', 'email'] 
    });

    res.json({
      message: 'Berhasil mengambil data user',
      data: users
    });

  } catch (error) {
    res.status(500).json({ message: 'Gagal mengambil data', error: error.message });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    // Mengambil semua data user dari database
    const users = await User.findAll({
      // Opsional: Hilangkan password agar tidak ikut tampil (keamanan)
      attributes: { exclude: ['password'] } 
    });

    res.json({
      success: true,
      message: 'List of all users',
      data: users
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};