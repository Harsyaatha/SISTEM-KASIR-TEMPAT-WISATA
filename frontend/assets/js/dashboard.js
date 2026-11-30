/* =========================================
   WISATAKASIR - JAVASCRIPT DASHBOARD
   Integrasi dengan localStorage Transaksi
========================================= */

$(function () {

    // =====================================
    // 1. MENGAMBIL DATA TRANSAKSI
    // =====================================

    function ambilDataTransaksi() {

        try {
            var data = JSON.parse(
                localStorage.getItem("wisatakasir_transaksi")
            );

            return Array.isArray(data) ? data : [];

        } catch (error) {
            console.error("Gagal membaca transaksi:", error);
            return [];
        }

    }


    // =====================================
    // 2. FORMAT RUPIAH
    // =====================================

    function formatRupiah(angka) {

        return "Rp " + angka.toLocaleString("id-ID");

    }


    // =====================================
    // 3. MENGAMBIL NILAI ANGKA
    // =====================================

    function ambilAngka(nilai) {

        var angka = parseInt(
            String(nilai || "").replace(/[^\d]/g, ""),
            10
        );

        return isNaN(angka) ? 0 : angka;

    }


    // =====================================
    // 4. MEMPERBARUI STATISTIK DASHBOARD
    // =====================================

    function updateStatistik() {

        var dataTransaksi = ambilDataTransaksi();

        var totalPengunjung = 0;
        var totalTransaksi = dataTransaksi.length;
        var totalPendapatan = 0;
        var totalTiket = 0;

        dataTransaksi.forEach(function (item) {

            var jumlah = Number(item.jumlah) || 0;

            var total = ambilAngka(item.total);

            totalPengunjung += jumlah;
            totalTiket += jumlah;
            totalPendapatan += total;

        });


        // MEMPERBARUI KARTU STATISTIK

        $("#totalPengunjung").text(totalPengunjung);

        $("#totalTransaksi").text(totalTransaksi);

        $("#totalPendapatan").text(
            formatRupiah(totalPendapatan)
        );

        $("#totalTiket").text(totalTiket);

    }


    // =====================================
    // 5. MENAMPILKAN TRANSAKSI TERBARU
    // =====================================

    function tampilkanTransaksi() {

        var dataTransaksi = ambilDataTransaksi();

        // Urutkan transaksi terbaru di bagian atas
        var transaksiTerbaru = dataTransaksi
            .slice()
            .reverse()
            .map(function (item) {

                return {

                    kode: item.kode,
                    pengunjung: item.pengunjung,
                    tiket: item.tiket,
                    jumlah: item.jumlah,
                    total: item.total,
                    status: "Lunas"

                };

            });


        // Tampilkan ke datagrid

        $("#tabelTransaksi").datagrid("loadData", {

            total: transaksiTerbaru.length,

            rows: transaksiTerbaru

        });

    }


    // =====================================
    // 6. NAVIGASI SIDEBAR
    // =====================================

    var currentPage = window.location.pathname
        .split("/")
        .pop();

    $(".nav-item").removeClass("menu-active");

    $(".nav-item").each(function () {

        var targetPage = $(this).attr("href");

        if (targetPage === currentPage) {

            $(this).addClass("menu-active");

        }

    });


    // =====================================
    // 7. INISIALISASI DASHBOARD
    // =====================================

    updateStatistik();

    tampilkanTransaksi();


    // =====================================
    // 8. UPDATE OTOMATIS SAAT STORAGE BERUBAH
    // =====================================

    window.addEventListener("storage", function (event) {

        if (event.key === "wisatakasir_transaksi") {

            updateStatistik();

            tampilkanTransaksi();

        }

    });

});
