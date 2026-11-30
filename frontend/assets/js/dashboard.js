
$(function () {

    // DATA TRANSAKSI CONTOH
    var dataTransaksi = [
        {
            kode: "TRX001",
            pengunjung: "Andi Saputra",
            tiket: "Tiket Dewasa",
            jumlah: 2,
            total: "Rp 100.000",
            status: "Lunas"
        },
        {
            kode: "TRX002",
            pengunjung: "Siti Aminah",
            tiket: "Tiket Anak",
            jumlah: 3,
            total: "Rp 90.000",
            status: "Lunas"
        },
        {
            kode: "TRX003",
            pengunjung: "Budi Santoso",
            tiket: "Tiket Dewasa",
            jumlah: 1,
            total: "Rp 50.000",
            status: "Lunas"
        },
        {
            kode: "TRX004",
            pengunjung: "Dewi Lestari",
            tiket: "Tiket Keluarga",
            jumlah: 1,
            total: "Rp 150.000",
            status: "Lunas"
        }
    ];

    // MENAMPILKAN DATA KE DATAGRID
    $("#tabelTransaksi").datagrid({
        data: dataTransaksi
    });

    
    // =================================
    // NAVIGASI SIDEBAR
    // =================================

    // Mengambil nama halaman yang sedang dibuka
    var currentPage = window.location.pathname.split("/").pop();

    // Menghapus status menu aktif
    $(".nav-item").removeClass("menu-active");

    // Memeriksa menu yang sesuai dengan halaman
    $(".nav-item").each(function () {

        var targetPage = $(this).attr("href");

        if (targetPage === currentPage) {

            $(this).addClass("menu-active");

        }

    });

});
