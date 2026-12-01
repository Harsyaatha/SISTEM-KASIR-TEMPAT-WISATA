$(function () {

    var apiBase = "/api";

    // Verifikasi session sebelum menjalankan dashboard.
    $.ajax({
        url: apiBase + "/auth/me",
        method: "GET",
        dataType: "json"
    }).done(function (response) {

        if (!response.success || !response.data || !response.data.user) {
            window.location.replace("login.html");
            return;
        }

        var user = response.data.user;

        $("#namaPenggunaAktif").text(user.full_name);
        $("#rolePenggunaAktif").text(user.role);

        jalankanDashboard();

    }).fail(function (xhr) {

        if (xhr.status === 401) {
            window.location.replace("login.html");
            return;
        }

        $.messager.alert(
            "Kesalahan Server",
            "Tidak dapat memverifikasi session. Periksa koneksi server.",
            "error"
        );

    });

    // Logout melalui backend.
    $("#btnLogout").on("click", function () {

        $.messager.confirm(
            "Konfirmasi Logout",
            "Apakah Anda yakin ingin keluar?",
            function (confirmed) {

                if (!confirmed) {
                    return;
                }

                $("#btnLogout").linkbutton("disable");

                $.ajax({
                    url: apiBase + "/auth/logout",
                    method: "POST",
                    dataType: "json"
                }).done(function () {
                    window.location.replace("login.html");
                }).fail(function () {

                    $("#btnLogout").linkbutton("enable");

                    $.messager.alert(
                        "Logout Gagal",
                        "Tidak dapat mengakhiri session. Silakan coba kembali.",
                        "error"
                    );
                });

            }
        );

    });

    // Fungsi dashboard lama dipertahankan.
    function jalankanDashboard() {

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

        function formatRupiah(angka) {
            return "Rp " + angka.toLocaleString("id-ID");
        }

        function ambilAngka(nilai) {
            var angka = parseInt(
                String(nilai || "").replace(/[^\d]/g, ""),
                10
            );

            return isNaN(angka) ? 0 : angka;
        }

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

            $("#totalPengunjung").text(totalPengunjung);
            $("#totalTransaksi").text(totalTransaksi);
            $("#totalPendapatan").text(formatRupiah(totalPendapatan));
            $("#totalTiket").text(totalTiket);
        }

        function tampilkanTransaksi() {
            var dataTransaksi = ambilDataTransaksi();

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

            $("#tabelTransaksi").datagrid("loadData", {
                total: transaksiTerbaru.length,
                rows: transaksiTerbaru
            });
        }

        var currentPage = window.location.pathname.split("/").pop();

        $(".nav-item").removeClass("menu-active");

        $(".nav-item").each(function () {
            var targetPage = $(this).attr("href");

            if (targetPage === currentPage) {
                $(this).addClass("menu-active");
            }
        });

        updateStatistik();
        tampilkanTransaksi();

        window.addEventListener("storage", function (event) {
            if (event.key === "wisatakasir_transaksi") {
                updateStatistik();
                tampilkanTransaksi();
            }
        });

    }

});