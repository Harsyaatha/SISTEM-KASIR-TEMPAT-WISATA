/* =========================================
   WISATAKASIR - JAVASCRIPT TRANSAKSI
========================================= */

$(function () {

    // =====================================
    // 1. DAFTAR HARGA TIKET
    // =====================================

    var hargaTiket = {
        "Dewasa": 50000,
        "Anak": 30000,
        "Keluarga": 150000
    };


    // =====================================
    // 2. DATA RIWAYAT TRANSAKSI
    // =====================================

    var dataTransaksi = [];


    // =====================================
    // 3. FORMAT RUPIAH
    // =====================================

    function formatRupiah(angka) {

        return "Rp " + angka.toLocaleString("id-ID");

    }


    // =====================================
    // 4. MENGAMBIL NILAI ANGKA
    // =====================================

    function ambilAngka(nilai) {

        var angka = parseInt(
            String(nilai).replace(/[^\d]/g, ""),
            10
        );

        return isNaN(angka) ? 0 : angka;

    }


    // =====================================
    // 5. MENGHITUNG HARGA TIKET
    // =====================================

    function updateHarga() {

        var jenis = $("#jenisTiket").combobox("getValue");

        var harga = hargaTiket[jenis] || 0;

        $("#hargaTiket").numberbox("setValue", harga);

        updateTotal();

    }


    // =====================================
    // 6. MENGHITUNG TOTAL PEMBAYARAN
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
    // 7. EVENT PILIH JENIS TIKET
    // =====================================

    $("#jenisTiket").combobox({

        onChange: function () {

            updateHarga();

        }

    });


    // =====================================
    // 8. EVENT JUMLAH TIKET
    // =====================================

    $("#jumlahTiket").numberbox({

        onChange: function () {

            updateTotal();

        }

    });


    // =====================================
    // 9. INISIALISASI TABEL
    // =====================================

    $("#tabelRiwayat").datagrid("loadData", {

        total: 0,
        rows: []

    });


    // =====================================
    // 10. FUNGSI RESET FORM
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
    // 11. TOMBOL RESET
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
    // 12. TOMBOL SIMPAN TRANSAKSI
    // =====================================

    $("#btnSimpan").on("click", function () {

        var nama = $("#namaPengunjung").textbox("getValue");

        var jenis = $("#jenisTiket").combobox("getValue");

        var harga = ambilAngka(
            $("#hargaTiket").numberbox("getValue")
        );

        var jumlah = ambilAngka(
            $("#jumlahTiket").numberbox("getValue")
        );

        var metode = $("#metodePembayaran").combobox("getValue");

        var total = harga * jumlah;


        // VALIDASI FORM

        if (!nama.trim()) {

            $.messager.alert(
                "Peringatan",
                "Nama pengunjung harus diisi!",
                "warning"
            );

            return;

        }

        if (!jenis) {

            $.messager.alert(
                "Peringatan",
                "Silakan pilih jenis tiket!",
                "warning"
            );

            return;

        }

        if (jumlah < 1 || !Number.isInteger(jumlah)) {

            $.messager.alert(
                "Peringatan",
                "Jumlah tiket minimal 1!",
                "warning"
            );

            return;

        }

        if (!metode) {

            $.messager.alert(
                "Peringatan",
                "Silakan pilih metode pembayaran!",
                "warning"
            );

            return;

        }


        // MEMBUAT KODE TRANSAKSI

        var kode = "TRX" + Date.now();


        // MEMBUAT DATA TRANSAKSI

        var transaksiBaru = {

            kode: kode,

            pengunjung: nama,

            tiket: "Tiket " + jenis,

            jumlah: jumlah,

            total: formatRupiah(total),

            metode: metode

        };


        // MENAMBAHKAN DATA KE ARRAY

        dataTransaksi.push(transaksiBaru);


        // MEMPERBARUI TABEL

        $("#tabelRiwayat").datagrid("loadData", {

            total: dataTransaksi.length,

            rows: dataTransaksi

        });


        // MENAMPILKAN PESAN BERHASIL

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


        // MENGOSONGKAN FORM

        resetForm();

    });


});
