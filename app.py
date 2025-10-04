from flask import Flask, render_template, request, jsonify
import sqlite3
import os

# Konfigurasi Aplikasi Flask
app = Flask(__name__)

# Fungsi untuk mendapatkan koneksi ke database SQLite
def get_db_connection():
    db_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'perpustakaan.db')
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row # Memungkinkan akses kolom berdasarkan nama
    return conn

# Fungsi untuk menginisialisasi database dan membuat tabel jika belum ada
def init_db():
    conn = get_db_connection()
    cursor = conn.cursor()
    # Periksa apakah tabel sudah ada
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table' AND name='kunjungan'")
    if not cursor.fetchone():
        print("Membuat tabel 'kunjungan' dengan struktur baru...")
        # Membuat tabel dengan kolom 'judul_buku' yang bisa kosong
        conn.execute('''
            CREATE TABLE kunjungan (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                tanggal TEXT NOT NULL,
                nama TEXT NOT NULL,
                kelas TEXT NOT NULL,
                keperluan TEXT NOT NULL,
                judul_buku TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        ''')
        conn.commit()
    conn.close()

# Routing untuk Halaman Utama (Formulir Pengunjung)
@app.route('/')
def index():
    return render_template('index.html')

# Routing untuk Halaman Dashboard Operator
@app.route('/dashboard')
def dashboard():
    return render_template('dashboard.html')

# API untuk menerima data dari formulir dan menyimpannya
@app.route('/submit', methods=['POST'])
def submit():
    data = request.json
    judul_buku = data.get('judul_buku', None) # Ambil judul_buku, default None jika tidak ada

    conn = get_db_connection()
    conn.execute('INSERT INTO kunjungan (tanggal, nama, kelas, keperluan, judul_buku) VALUES (?, ?, ?, ?, ?)',
                 (data['tanggal'], data['nama'], data['kelas'], data['keperluan'], judul_buku))
    conn.commit()
    conn.close()
    return jsonify({'status': 'sukses', 'message': 'Data berhasil disimpan!'})

# API untuk mengirimkan semua data kunjungan ke dashboard
@app.route('/api/kunjungan')
def get_kunjungan():
    conn = get_db_connection()
    kunjungan_data = conn.execute('SELECT * FROM kunjungan ORDER BY timestamp DESC').fetchall()
    conn.close()
    # Ubah data menjadi format JSON yang bisa dibaca JavaScript
    return jsonify([dict(row) for row in kunjungan_data])

# Menjalankan aplikasi
if __name__ == '__main__':
    init_db() # Pastikan database dan tabel siap saat aplikasi dimulai
    app.run(debug=True)