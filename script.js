/**
 * Script Pengelola Katalog Pesanan WI&YAN
 */

// 1. Ambil Parameter dari URL
const params = new URLSearchParams(window.location.search);
const namaBaru = params.get('name');
const waBaru = params.get('wa');
const paketBaru = params.get('pkg');

// 2. Fungsi Mengelola LocalStorage
function dapatkanData() {
    const data = localStorage.getItem('wiyan_database');
    return data ? JSON.parse(data) : [];
}

function simpanData(arrayData) {
    localStorage.setItem('wiyan_database', JSON.stringify(arrayData));
}

// 3. Proses Pesanan Masuk
if (namaBaru && waBaru && paketBaru) {
    const database = dapatkanData();
    
    const entriBaru = {
        id: 'WY-' + Math.floor(Math.random() * 9000 + 1000),
        nama: namaBaru,
        wa: waBaru,
        paket: paketBaru,
        tanggal: new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short' }),
        jam: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    database.unshift(entriBaru); // Tambah ke paling atas
    simpanData(database);
    
    tampilkanToast(`Pesanan ${namaBaru} berhasil disimpan!`);

    // Bersihkan URL supaya tidak duplikat saat direfresh
    const urlBersih = window.location.origin + window.location.pathname;
    window.history.replaceState({}, document.title, urlBersih);
}

// 4. Fungsi Render Tampilan
function tampilkanKatalog() {
    const database = dapatkanData();
    const container = document.getElementById('katalog-list');
    const statusKosong = document.getElementById('empty-state');
    
    // Update Angka Statistik
    document.getElementById('stat-total').innerText = database.length;
    document.getElementById('stat-pending').innerText = database.length;

    // Bersihkan list sebelum render ulang
    const itemLama = container.querySelectorAll('.card-order');
    itemLama.forEach(el => el.remove());

    if (database.length === 0) {
        statusKosong.style.display = 'block';
        return;
    }

    statusKosong.style.display = 'none';

    database.forEach((item, index) => {
        const card = document.createElement('div');
        card.className = "card-order flex flex-col md:flex-row md:items-center justify-between gap-4";
        card.innerHTML = `
            <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-emerald-50 text-emerald-800 rounded-xl flex items-center justify-center font-black text-xl">
                    ${item.nama.charAt(0).toUpperCase()}
                </div>
                <div>
                    <div class="flex items-center gap-2 mb-1">
                        <span class="status-badge">Baru</span>
                        <span class="text-[9px] text-slate-400 font-bold uppercase tracking-widest">${item.id} • ${item.tanggal}, ${item.jam}</span>
                    </div>
                    <h3 class="text-lg font-bold text-emerald-950 leading-none">${item.nama}</h3>
                    <p class="text-xs text-slate-500 mt-1">${item.wa}</p>
                </div>
            </div>

            <div class="flex flex-col md:items-end gap-3">
                <span class="px-3 py-1 bg-emerald-900 text-lime-400 rounded-full text-[9px] font-black uppercase tracking-wider self-start md:self-end">
                    ${item.paket}
                </span>
                <div class="flex items-center gap-2">
                    <button onclick="hubungiWhatsApp('${item.wa}', '${item.nama}', '${item.paket}')" class="btn-wa">
                        <i class="fab fa-whatsapp"></i> Hubungi
                    </button>
                    <button onclick="hapusPesanan(${index})" class="btn-delete-single">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// 5. Fungsi Aksi
function hubungiWhatsApp(no, nama, paket) {
    let phone = no.replace(/\D/g, '');
    if (phone.startsWith('0')) phone = '62' + phone.substring(1);
    const teks = encodeURIComponent(`Halo Kak ${nama},\n\nTerima kasih sudah memesan paket *${paket}* di WI&YAN Digital Solution. Kami sudah menerima datanya.\n\nKapan kita bisa mengobrol lebih lanjut?`);
    window.open(`https://wa.me/${phone}?text=${teks}`, '_blank');
}

function hapusPesanan(index) {
    if (confirm('Hapus data pelanggan ini?')) {
        const database = dapatkanData();
        database.splice(index, 1);
        simpanData(database);
        tampilkanKatalog();
    }
}

function hapusSemua() {
    if (confirm('Yakin ingin mengosongkan katalog?')) {
        localStorage.removeItem('wiyan_database');
        tampilkanKatalog();
    }
}

function tampilkanToast(pesan) {
    const toast = document.getElementById('toast');
    document.getElementById('toast-text').innerText = pesan;
    toast.style.display = 'flex';
    setTimeout(() => { toast.style.display = 'none'; }, 4000);
}

// Inisialisasi
window.onload = tampilkanKatalog;