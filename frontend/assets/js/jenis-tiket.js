/* =========================================
   WISATAKASIR - JAVASCRIPT JENIS TIKET
========================================= */

// FORMAT TOMBOL AKSI
// Didefinisikan di luar document ready agar mudah diakses EasyUI.
window.formatAksi = function (value, row, index) {

    return `
        <a href="javascript:void(0)"
           class="ticket-action"
           onclick="editTiket(${index})"
           style="color:#2563eb;margin-right:12px;font-weight:bold">
            Edit
        </a>

        <a href="javascript:void(0)"
           class="ticket-action"
           onclick="hapusTiket(${index})"
           style="color:#dc2626;font-weight:bold">
            Hapus
        </a>
    `;
};


$(function () {

    // =====================================
    // 1. DAFTAR HARGA TIKET
    // =====================================

    var daftarHarga = {
        "Dewasa": 50000,
        "Anak": 30000
    };


    // =====================================
    // 2. DATA AWAL JENIS TIKET
    // =====================================

    var dataTiket = [

        {
            kode: "TKT001",
            nama: "Tiket Dewasa",
            harga: "Rp50.000",
            deskripsi: "Tiket masuk pengunjung dewasa",
            status: "Aktif",
            jenis: "Dewasa"
        },

        {
            kode: "TKT002",
            nama: "Tiket Anak-anak",
            harga: "Rp30.000",
            deskripsi: "Tiket masuk pengunjung anak-anak",
            status: "Aktif",
            jenis: "Anak"
        }

    ];


    var indexEdit = -1;


    // =====================================
    // 3. FORMAT RUPIAH
    // =====================================

    function rupiah(angka) {

        return "Rp" + Number(angka).toLocaleString("id-ID");

    }


    // =====================================
    // 4. MENGATUR FORMAT KOLOM AKSI
    // =====================================

    var kolomAksi = $("#tabelTiket").datagrid(
        "getColumnOption", "aksi"
    );

    if (kolomAksi) {
        kolomAksi.formatter = window.formatAksi;
    }


    // =====================================
    // 5. MENAMPILKAN DATA TIKET
    // =====================================

    function tampilkanTiket() {

        $("#tabelTiket").datagrid("loadData", {

            total: dataTiket.length,

            rows: dataTiket

        });

        $("#totalJenis").text(dataTiket.length);

    }


    // =====================================
    // 6. RESET FORM
    // =====================================

    function resetForm() {

        $("#formTiket").form("clear");

        $("#hargaTiket").numberbox("setValue", 0);

    }


    // =====================================
    // 7. TOMBOL TAMBAH TIKET
    // =====================================

    $("#btnTambah").on("click", function () {

        indexEdit = -1;

        resetForm();

        $("#dialogTiket").dialog(
            "setTitle", "Tambah Jenis Tiket"
        );

        $("#dialogTiket").dialog("open");

    });


    // =====================================
    // 8. HARGA OTOMATIS
    // =====================================

    $("#namaTiket").combobox({

        onChange: function (value) {

            var harga = daftarHarga[value] || 0;

            $("#hargaTiket").numberbox(
                "setValue", harga
            );

        }

    });


    // =====================================
    // 9. TOMBOL SIMPAN TIKET
    // =====================================

    $("#btnSimpanTiket").on("click", function () {

        var jenis = $("#namaTiket").combobox("getValue");

        var deskripsi = $("#deskripsiTiket")
            .textbox("getValue").trim();

        var harga = daftarHarga[jenis];


        // VALIDASI JENIS TIKET

        if (!jenis || !Object.prototype.hasOwnProperty.call(daftarHarga, jenis)) {

            $.messager.alert(
                "Peringatan",
                "Silakan pilih jenis tiket!",
                "warning"
            );

            return;

        }


        // VALIDASI DESKRIPSI

        if (!deskripsi) {

            $.messager.alert(
                "Peringatan",
                "Deskripsi tiket harus diisi!",
                "warning"
            );

            return;

        }


        // CEK DUPLIKAT

        var duplikat = dataTiket.some(function (item, index) {

            return item.jenis === jenis && index !== indexEdit;

        });


        if (duplikat) {

            $.messager.alert(
                "Peringatan",
                "Jenis tiket tersebut sudah tersedia!",
                "warning"
            );

            return;

        }


        // =================================
        // TAMBAH DATA BARU
        // =================================

        if (indexEdit === -1) {

            var kode = "TKT" + String(Date.now()).slice(-6);

            dataTiket.push({

                kode: kode,

                nama: jenis === "Anak"
                    ? "Tiket Anak-anak"
                    : "Tiket Dewasa",

                harga: rupiah(harga),

                deskripsi: deskripsi,

                status: "Aktif",

                jenis: jenis

            });

        }


        // =================================
        // EDIT DATA
        // =================================

        else {

            dataTiket[indexEdit].nama =
                jenis === "Anak"
                    ? "Tiket Anak-anak"
                    : "Tiket Dewasa";

            dataTiket[indexEdit].harga = rupiah(harga);

            dataTiket[indexEdit].deskripsi = deskripsi;

            dataTiket[indexEdit].jenis = jenis;

        }


        // PERBARUI TABEL

        tampilkanTiket();


        // TUTUP DIALOG

        $("#dialogTiket").dialog("close");


        // PESAN BERHASIL

        $.messager.show({

            title: "Berhasil",

            msg: "Data jenis tiket berhasil disimpan."

        });


        resetForm();

    });


    // =====================================
    // 10. FUNGSI EDIT TIKET
    // =====================================

    window.editTiket = function (index) {

        indexEdit = index;

        var tiket = dataTiket[index];

        if (!tiket) return;


        $("#dialogTiket").dialog(
            "setTitle", "Edit Jenis Tiket"
        );


        $("#namaTiket").combobox(
            "setValue", tiket.jenis
        );


        $("#hargaTiket").numberbox(
            "setValue", daftarHarga[tiket.jenis]
        );


        $("#deskripsiTiket").textbox(
            "setValue", tiket.deskripsi
        );


        $("#dialogTiket").dialog("open");

    };


    // =====================================
    // 11. FUNGSI HAPUS TIKET
    // =====================================

    window.hapusTiket = function (index) {

        var tiket = dataTiket[index];

        if (!tiket) return;


        $.messager.confirm(

            "Konfirmasi Hapus",

            "Apakah kamu yakin ingin menghapus " +
            tiket.nama + "?",

            function (result) {

                if (result) {

                    dataTiket.splice(index, 1);

                    tampilkanTiket();

                    $.messager.show({

                        title: "Berhasil",

                        msg: "Jenis tiket berhasil dihapus."

                    });

                }

            }

        );

    };


    // =====================================
    // 12. TOMBOL BATAL
    // =====================================

    $("#btnBatalTiket").on("click", function () {

        $("#dialogTiket").dialog("close");

        resetForm();

    });


    // =====================================
    // 13. INISIALISASI TABEL
    // =====================================

    tampilkanTiket();


});
