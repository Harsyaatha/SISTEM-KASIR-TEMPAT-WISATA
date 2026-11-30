
/* =========================================
   WISATAKASIR - JAVASCRIPT LAPORAN
========================================= */

$(function () {

    // =====================================
    // 1. KONFIGURASI PENYIMPANAN
    // =====================================

    var storageKey = "wisatakasir_transaksi";

    var semuaTransaksi = [];
    var dataFilter = [];


    // =====================================
    // 2. FORMAT RUPIAH
    // =====================================

    function formatRupiah(angka) {

        return "Rp " + angka.toLocaleString("id-ID");

    }


    // =====================================
    // 3. MENGAMBIL ANGKA DARI RUPIAH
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
    // 4. MEMUAT DATA TRANSAKSI
    // =====================================

    function muatTransaksi() {

        try {

            var data = localStorage.getItem(storageKey);

            semuaTransaksi = data ? JSON.parse(data) : [];

            if (!Array.isArray(semuaTransaksi)) {
                semuaTransaksi = [];
            }

        } catch (error) {

            console.error("Gagal memuat transaksi:", error);

            semuaTransaksi = [];

        }

        dataFilter = semuaTransaksi.slice();

        tampilkanLaporan(dataFilter);

    }


    // =====================================
    // 5. MENAMPILKAN DATA TABEL
    // =====================================

    function tampilkanTabel(data) {

        var rows = data.map(function (item) {

            return {

                kode: item.kode || "-",

                pengunjung: item.pengunjung || "-",

                tiket: item.tiket || "-",

                jumlah: Number(item.jumlah) || 0,

                total: formatRupiah(
                    ambilAngka(item.total)
                ),

                metode: item.metode || "-"

            };

        });

        $("#tabelLaporan").datagrid("loadData", {

            total: rows.length,

            rows: rows

        });

    }


    // =====================================
    // 6. MENGHITUNG RINGKASAN LAPORAN
    // =====================================

    function tampilkanLaporan(data) {

        var totalTransaksi = data.length;

        var totalPendapatan = 0;

        var jumlahDewasa = 0;

        var jumlahAnak = 0;


        data.forEach(function (item) {

            var jumlah = Number(item.jumlah) || 0;

            totalPendapatan += ambilAngka(item.total);

            var jenis = String(item.tiket || "").toLowerCase();

            if (jenis.includes("dewasa")) {

                jumlahDewasa += jumlah;

            } else if (
                jenis.includes("anak")
            ) {

                jumlahAnak += jumlah;

            }

        });


        $("#totalTransaksi").text(totalTransaksi);

        $("#totalPendapatan").text(
            formatRupiah(totalPendapatan)
        );

        $("#tiketDewasa").text(jumlahDewasa);

        $("#tiketAnak").text(jumlahAnak);


        tampilkanTabel(data);

    }


    // =====================================
    // 7. FILTER TANGGAL
    // =====================================

    $("#btnFilter").on("click", function () {

        var mulai = $("#tanggalMulai").datebox("getValue");

        var akhir = $("#tanggalAkhir").datebox("getValue");


        if (mulai && akhir && mulai > akhir) {

            $.messager.alert(
                "Peringatan",
                "Tanggal mulai tidak boleh melebihi tanggal akhir!",
                "warning"
            );

            return;

        }


        dataFilter = semuaTransaksi.filter(function (item) {

            var tanggal = item.tanggal || "";

            if (!tanggal) {
                return false;
            }

            if (mulai && tanggal < mulai) {
                return false;
            }

            if (akhir && tanggal > akhir) {
                return false;
            }

            return true;

        });


        tampilkanLaporan(dataFilter);

        $.messager.show({

            title: "Informasi",

            msg: "Laporan berhasil diperbarui."

        });

    });


    // =====================================
    // 8. RESET FILTER
    // =====================================

    $("#btnResetFilter").on("click", function () {

        $("#tanggalMulai").datebox("clear");

        $("#tanggalAkhir").datebox("clear");

        dataFilter = semuaTransaksi.slice();

        tampilkanLaporan(dataFilter);

    });


    // =====================================
    // 9. CETAK LAPORAN
    // =====================================

    $("#btnCetak").on("click", function () {

        if (dataFilter.length === 0) {

            $.messager.alert(
                "Informasi",
                "Tidak ada data laporan yang dapat dicetak.",
                "info"
            );

            return;

        }

        window.print();

    });


    // =====================================
    // 10. INISIALISASI
    // =====================================

    $("#tabelLaporan").datagrid("loadData", {

        total: 0,

        rows: []

    });

    muatTransaksi();

});
