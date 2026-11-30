
/* =========================================
   WISATAKASIR - JAVASCRIPT DATA PENGUNJUNG
========================================= */

// FORMAT TOMBOL AKSI
window.formatAksiPengunjung = function(value, row, index) {

    return `
        <a class="visitor-action visitor-edit"
           onclick="editPengunjung(${index})">
            Edit
        </a>

        <a class="visitor-action visitor-delete"
           onclick="hapusPengunjung(${index})">
            Hapus
        </a>
    `;
};


// PENCARIAN
window.cariDataPengunjung = function(value) {

    if (window.filterPengunjung) {
        window.filterPengunjung(value);
    }

};


$(function() {

    // =====================================
    // 1. DATA PENGUNJUNG
    // =====================================

    var dataPengunjung = [];

    var indexEdit = -1;

    var storageKey = "wisatakasir_pengunjung";


    // =====================================
    // 2. MEMUAT DATA LOCAL STORAGE
    // =====================================

    function muatData() {

        try {

            var tersimpan = localStorage.getItem(storageKey);

            if (tersimpan) {
                dataPengunjung = JSON.parse(tersimpan);

                if (!Array.isArray(dataPengunjung)) {
                    dataPengunjung = [];
                }
            }

        } catch (error) {

            dataPengunjung = [];

            console.error("Gagal memuat data:", error);

        }

    }


    // =====================================
    // 3. MENYIMPAN DATA
    // =====================================

    function simpanData() {

        localStorage.setItem(
            storageKey,
            JSON.stringify(dataPengunjung)
        );

    }


    // =====================================
    // 4. FORMAT TANGGAL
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
    // 5. UPDATE RINGKASAN
    // =====================================

    function updateRingkasan() {

        var hariIni = tanggalSekarang();

        var jumlahHariIni = dataPengunjung.filter(
            function(item) {
                return item.tanggal === hariIni;
            }
        ).length;

        $("#totalPengunjung").text(dataPengunjung.length);

        $("#pengunjungHariIni").text(jumlahHariIni);

        $("#totalTerdaftar").text(dataPengunjung.length);

    }


    // =====================================
    // 6. MENAMPILKAN DATA
    // =====================================

    function tampilkanPengunjung(data) {

        $("#tabelPengunjung").datagrid("loadData", {

            total: data.length,

            rows: data

        });

        updateRingkasan();

    }


    // =====================================
    // 7. PENCARIAN DATA
    // =====================================

    window.filterPengunjung = function(keyword) {

        keyword = String(keyword || "").toLowerCase().trim();

        var hasil = dataPengunjung.filter(
            function(item) {

                return (
                    item.kode.toLowerCase().includes(keyword) ||
                    item.nama.toLowerCase().includes(keyword) ||
                    item.telepon.toLowerCase().includes(keyword)
                );

            }
        );

        tampilkanPengunjung(hasil);

    };


    // =====================================
    // 8. RESET FORM
    // =====================================

    function resetForm() {

        $("#formPengunjung").form("clear");

    }


    // =====================================
    // 9. TOMBOL TAMBAH
    // =====================================

    $("#btnTambahPengunjung").on("click", function() {

        indexEdit = -1;

        resetForm();

        $("#dialogPengunjung").dialog(
            "setTitle",
            "Tambah Pengunjung"
        );

        $("#dialogPengunjung").dialog("open");

    });


    // =====================================
    // 10. SIMPAN DATA PENGUNJUNG
    // =====================================

    $("#btnSimpanPengunjung").on("click", function() {

        var nama = $("#namaPengunjung").textbox("getValue").trim();

        var identitas = $("#identitasPengunjung").textbox("getValue").trim();

        var telepon = $("#teleponPengunjung").textbox("getValue").trim();

        var alamat = $("#alamatPengunjung").textbox("getValue").trim();


        // VALIDASI

        if (!nama) {

            $.messager.alert(
                "Peringatan",
                "Nama pengunjung harus diisi!",
                "warning"
            );

            return;

        }

        if (!identitas) {

            $.messager.alert(
                "Peringatan",
                "Nomor identitas harus diisi!",
                "warning"
            );

            return;

        }

        if (!telepon) {

            $.messager.alert(
                "Peringatan",
                "Nomor telepon harus diisi!",
                "warning"
            );

            return;

        }

        if (!alamat) {

            $.messager.alert(
                "Peringatan",
                "Alamat pengunjung harus diisi!",
                "warning"
            );

            return;

        }


        // CEK NOMOR IDENTITAS DUPLIKAT

        var duplikat = dataPengunjung.some(
            function(item, index) {

                return (
                    item.identitas === identitas &&
                    index !== indexEdit
                );

            }
        );

        if (duplikat) {

            $.messager.alert(
                "Peringatan",
                "Nomor identitas sudah terdaftar!",
                "warning"
            );

            return;

        }


        // TAMBAH DATA BARU

        if (indexEdit === -1) {

            var kode = "PGJ" + Date.now();

            dataPengunjung.push({

                kode: kode,

                nama: nama,

                identitas: identitas,

                telepon: telepon,

                alamat: alamat,

                tanggal: tanggalSekarang()

            });

        } else {

            // EDIT DATA

            dataPengunjung[indexEdit].nama = nama;

            dataPengunjung[indexEdit].identitas = identitas;

            dataPengunjung[indexEdit].telepon = telepon;

            dataPengunjung[indexEdit].alamat = alamat;

        }


        // SIMPAN DAN PERBARUI

        simpanData();

        tampilkanPengunjung(dataPengunjung);

        $("#dialogPengunjung").dialog("close");

        $.messager.show({

            title: "Berhasil",

            msg: indexEdit === -1
                ? "Data pengunjung berhasil ditambahkan."
                : "Data pengunjung berhasil diperbarui."

        });

        indexEdit = -1;

        resetForm();

    });


    // =====================================
    // 11. EDIT DATA
    // =====================================

    window.editPengunjung = function(index) {
        // Gunakan index dari tabel
        var rows = $("#tabelPengunjung").datagrid("getRows");

        var item = rows[index];

        if (!item) return;

        indexEdit = dataPengunjung.findIndex(
            function(data) {
                return data.kode === item.kode;
            }
        );

        if (indexEdit < 0) return;

        $("#dialogPengunjung").dialog(
            "setTitle",
            "Edit Data Pengunjung"
        );

        $("#namaPengunjung").textbox("setValue", item.nama);

        $("#identitasPengunjung").textbox("setValue", item.identitas);

        $("#teleponPengunjung").textbox("setValue", item.telepon);

        $("#alamatPengunjung").textbox("setValue", item.alamat);

        $("#dialogPengunjung").dialog("open");

    };


    // =====================================
    // 12. HAPUS DATA
    // =====================================

    window.hapusPengunjung = function(index) {

        var rows = $("#tabelPengunjung").datagrid("getRows");

        var item = rows[index];

        if (!item) return;

        $.messager.confirm(

            "Konfirmasi",

            "Apakah kamu yakin ingin menghapus data pengunjung ini?",

            function(result) {

                if (result) {

                    dataPengunjung = dataPengunjung.filter(
                        function(data) {
                            return data.kode !== item.kode;
                        }
                    );

                    simpanData();

                    tampilkanPengunjung(dataPengunjung);

                    $.messager.show({

                        title: "Berhasil",

                        msg: "Data pengunjung berhasil dihapus."

                    });

                }

            }

        );

    };


    // =====================================
    // 13. TOMBOL BATAL
    // =====================================

    $("#btnBatalPengunjung").on("click", function() {

        $("#dialogPengunjung").dialog("close");

        resetForm();

        indexEdit = -1;

    });


    // =====================================
    // 14. INISIALISASI
    // =====================================

    muatData();

    tampilkanPengunjung(dataPengunjung);

});
