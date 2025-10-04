document.addEventListener('DOMContentLoaded', function() {
    
    // --- LOGIKA UNTUK HALAMAN PENGUNJUNG (index.html) ---
    const formKunjungan = document.getElementById('form-kunjungan');
    if (formKunjungan) {
        // Mengatur isian buku dinamis
        const keperluanSelect = document.getElementById('keperluan');
        const isianPinjam = document.getElementById('isian-buku-pinjam');
        const isianKembali = document.getElementById('isian-buku-kembali');

        keperluanSelect.addEventListener('change', function() {
            isianPinjam.style.display = 'none';
            isianKembali.style.display = 'none';

            if (this.value === 'Meminjam Buku') {
                isianPinjam.style.display = 'block';
            } else if (this.value === 'Mengembalikan Buku') {
                isianKembali.style.display = 'block';
            }
        });

        // Mengirim data formulir ke backend
        formKunjungan.addEventListener('submit', function(event) {
            event.preventDefault();
            const keperluan = keperluanSelect.value;
            let judulBuku = '';

            if (keperluan === 'Meminjam Buku') {
                judulBuku = document.getElementById('judul-buku-pinjam').value;
            } else if (keperluan === 'Mengembalikan Buku') {
                judulBuku = document.getElementById('judul-buku-kembali').value;
            }

            const data = {
                tanggal: document.getElementById('tanggal').value,
                nama: document.getElementById('nama').value,
                kelas: document.getElementById('kelas').value,
                keperluan: keperluan,
                judul_buku: judulBuku
            };

            fetch('/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data),
            })
            .then(response => response.json())
            .then(result => {
                console.log('Sukses:', result);
                const pesanSukses = document.getElementById('pesan-sukses');
                pesanSukses.style.display = 'block';
                formKunjungan.reset();
                isianPinjam.style.display = 'none';
                isianKembali.style.display = 'none';
                setTimeout(() => {
                    pesanSukses.style.display = 'none';
                }, 3000);
            })
            .catch(error => {
                console.error('Error:', error);
                alert('Gagal mengirim data!');
            });
        });
    }

    // --- LOGIKA UNTUK HALAMAN OPERATOR (dashboard.html) ---
    const tabelBody = document.getElementById('data-pengunjung');
    if (tabelBody) {
        const loadData = () => {
            fetch('/api/kunjungan')
            .then(response => response.json())
            .then(data => {
                tabelBody.innerHTML = ''; // Kosongkan tabel sebelum diisi
                data.forEach(kunjungan => {
                    const barisBaru = document.createElement('tr');
                    const tanggalFormatted = new Date(kunjungan.tanggal + 'T00:00:00').toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric'});
                    const judulBukuTampil = kunjungan.judul_buku || '-';

                    barisBaru.innerHTML = `
                        <td>${tanggalFormatted}</td>
                        <td>${kunjungan.nama}</td>
                        <td>${kunjungan.kelas}</td>
                        <td>${kunjungan.keperluan}</td>
                        <td>${judulBukuTampil}</td>
                    `;
                    tabelBody.appendChild(barisBaru);
                });
            });
        };
        
        loadData(); // Muat data saat halaman dibuka
        document.getElementById('refresh-btn').addEventListener('click', loadData);
    }
});
