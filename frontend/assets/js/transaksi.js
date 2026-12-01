/* =========================================
   WISATAKASIR - JAVASCRIPT TRANSAKSI
========================================= */

$(function () {

    // =====================================
    // 1. DAFTAR HARGA TIKET
    // =====================================

    var hargaTiket = {
        "Dewasa": 50000,
        "Anak": 30000
    };


    // =====================================
    // 2. KONFIGURASI LOCAL STORAGE
    // =====================================

    var storageKey = "wisatakasir_transaksi";

    var dataTransaksi = [];


    // =====================================
    // 3. MEMUAT DATA TRANSAKSI
    // =====================================

    function muatDataTransaksi() {

        try {

            var data = localStorage.getItem(storageKey);

            dataTransaksi = data ? JSON.parse(data) : [];

            if (!Array.isArray(dataTransaksi)) {
                dataTransaksi = [];
            }

        } catch (error) {

            console.error("Gagal memuat transaksi:", error);

            dataTransaksi = [];

        }

    }


    // =====================================
    // 4. MENYIMPAN DATA TRANSAKSI
    // =====================================

    function simpanDataTransaksi() {

        try {

            localStorage.setItem(
                storageKey,
                JSON.stringify(dataTransaksi)
            );

            return true;

        } catch (error) {

            console.error("Gagal menyimpan transaksi:", error);

            $.messager.alert(
                "Kesalahan",
                "Data transaksi gagal disimpan di browser.",
                "error"
            );

            return false;

        }

    }


    // =====================================
    // 5. FORMAT RUPIAH
    // =====================================

    function formatRupiah(angka) {

        return "Rp " + angka.toLocaleString("id-ID");

    }


    // =====================================
    // 6. MENGAMBIL NILAI ANGKA
    // =====================================

    function ambilAngka(nilai) {

        if (typeof nilai === "number") {
            return nilai;
        }

        var angka = parseInt(
            String(nilai || "").replace(/[^\d]/g, ""),
            10
        );

        return isNaN(angka) ? 0 : angka;

    }


    // =====================================
    // 7. FORMAT TANGGAL LOKAL
    // =====================================

    function tanggalSekarang() {

        var sekarang = new Date();

        var tahun = sekarang.getFullYear();

        var bulan = String(
            sekarang.getMonth() + 1
        ).padStart(2, "0");

        var hari = String(
            sekarang.getDate()
        ).padStart(2, "0");

        return tahun + "-" + bulan + "-" + hari;

    }


    // =====================================
    // 8. MENGHITUNG HARGA TIKET
    // =====================================

    function updateHarga() {

        var jenis = $("#jenisTiket").combobox("getValue");

        var harga = hargaTiket[jenis] || 0;

        $("#hargaTiket").numberbox("setValue", harga);

        updateTotal();

    }


    // =====================================
    // 9. MENGHITUNG TOTAL PEMBAYARAN
    // =====================================

    function updateTotal() {

        var harga = ambilAngka(
            $("#hargaTiket").numberbox("getValue")
        );

        var jumlah = ambilAngka(
            $("#jumlahTiket").numberbox("getValue")
        );

        var total = harga * jumlah;

        $("#totalPembayaran").numberbox("setValue", total);

    }


    // =====================================
    // 10. MENAMPILKAN RIWAYAT TRANSAKSI
    // =====================================

    function tampilkanTransaksi() {

        $("#tabelRiwayat").datagrid("loadData", {

            total: dataTransaksi.length,

            rows: dataTransaksi

        });

    }


    // =====================================
    // 11. EVENT PILIH JENIS TIKET
    // =====================================

    $("#jenisTiket").combobox({

        onChange: function () {

            updateHarga();

        }

    });


    // =====================================
    // 12. EVENT JUMLAH TIKET
    // =====================================

    $("#jumlahTiket").numberbox({

        onChange: function () {

            updateTotal();

        }

    });


    // =====================================
    // 13. FUNGSI RESET FORM
    // =====================================

    function resetForm() {

        $("#namaPengunjung").textbox("clear");

        $("#jenisTiket").combobox("clear");

        $("#hargaTiket").numberbox("setValue", 0);

        $("#jumlahTiket").numberbox("setValue", 1);

        $("#metodePembayaran").combobox("clear");

        $("#totalPembayaran").numberbox("setValue", 0);

    }


    // =====================================
    // 14. TOMBOL RESET
    // =====================================

    $("#btnReset").on("click", function () {

        $.messager.confirm(

            "Konfirmasi",

            "Apakah kamu yakin ingin mengosongkan form?",

            function (result) {

                if (result) {

                    resetForm();

                    $.messager.show({

                        title: "Informasi",

                        msg: "Form berhasil dikosongkan."

                    });

                }

            }

        );

    });


    // =====================================
    // 15. TOMBOL SIMPAN TRANSAKSI
    // =====================================

    $("#btnSimpan").on("click", function () {

        var nama = $("#namaPengunjung").textbox("getValue").trim();

        var jenis = $("#jenisTiket").combobox("getValue");

        var harga = ambilAngka(
            $("#hargaTiket").numberbox("getValue")
        );

        var jumlah = ambilAngka(
            $("#jumlahTiket").numberbox("getValue")
        );

        var metode = $("#metodePembayaran").combobox("getValue");

        var total = harga * jumlah;


        // VALIDASI NAMA

        if (!nama) {

            $.messager.alert(
                "Peringatan",
                "Nama pengunjung harus diisi!",
                "warning"
            );

            return;

        }


        // VALIDASI JENIS TIKET

        if (!hargaTiket[jenis]) {

            $.messager.alert(
                "Peringatan",
                "Silakan pilih jenis tiket yang tersedia!",
                "warning"
            );

            return;

        }


        // VALIDASI HARGA

        if (harga !== hargaTiket[jenis]) {

            $.messager.alert(
                "Peringatan",
                "Harga tiket tidak valid!",
                "warning"
            );

            return;

        }


        // VALIDASI JUMLAH

        if (jumlah < 1 || !Number.isInteger(jumlah)) {

            $.messager.alert(
                "Peringatan",
                "Jumlah tiket minimal 1!",
                "warning"
            );

            return;

        }


        // VALIDASI PEMBAYARAN

        if (!metode) {

            $.messager.alert(
                "Peringatan",
                "Silakan pilih metode pembayaran!",
                "warning"
            );

            return;

        }


        // =================================
        // MEMBUAT KODE TRANSAKSI
        // =================================

        var kode = "TRX" + Date.now();


        // =================================
        // MEMBUAT DATA TRANSAKSI
        // =================================

        var transaksiBaru = {

            kode: kode,

            pengunjung: nama,

            tiket: "Tiket " + jenis,

            jumlah: jumlah,

            total: formatRupiah(total),

            metode: metode,

            tanggal: tanggalSekarang()

        };


        // =================================
        // MENAMBAHKAN DATA KE ARRAY
        // =================================

        dataTransaksi.push(transaksiBaru);


        // =================================
        // MENYIMPAN KE LOCAL STORAGE
        // =================================

        if (!simpanDataTransaksi()) {

            dataTransaksi.pop();

            return;

        }


        // =================================
        // MEMPERBARUI TABEL
        // =================================

        tampilkanTransaksi();


        // =================================
        // PESAN TRANSAKSI BERHASIL
        // =================================

        $.messager.alert(

            "Transaksi Berhasil",

            "Transaksi berhasil ditambahkan.<br><br>" +

            "Kode: " + kode + "<br>" +

            "Nama: " + nama + "<br>" +

            "Jenis Tiket: " + jenis + "<br>" +

            "Jumlah: " + jumlah + "<br>" +

            "Total: " + formatRupiah(total),

            "info"

        );


        // =================================
        // MENGOSONGKAN FORM
        // =================================

        resetForm();

    });


    // =====================================
    // 16. INISIALISASI AWAL
    // =====================================

    muatDataTransaksi();

    tampilkanTransaksi();

});
