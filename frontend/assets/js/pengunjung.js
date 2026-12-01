/* =====================================================
   WISATAKASIR - DATA PENGUNJUNG
   Sumber data: PHP REST API + MySQL
===================================================== */

var API_BASE = "/api";

var dataPengunjung = [];
var penggunaAktif = null;
var indexEdit = null;
var sedangMemuat = false;

/* =====================================================
   FORMAT TOMBOL AKSI
===================================================== */

window.formatAksiPengunjung = function(value, row) {

    if (!row || !row.id) return "";

    var id = Number(row.id);

    if (!penggunaAktif || penggunaAktif.role !== "ADMIN") {
        return row.is_active
            ? '<span class="visitor-status">Aktif</span>'
            : '<span class="visitor-status" style="background:#fee2e2;color:#b91c1c">Nonaktif</span>';
    }

    if (Number(row.is_active) === 1) {
        return `
            <a class="visitor-action visitor-edit"
               onclick="editPengunjung(${id})">
                Edit
            </a>
            <a class="visitor-action visitor-delete"
               onclick="ubahStatusPengunjung(${id}, 0)">
                Nonaktifkan
            </a>
        `;
    }

    return `
        <a class="visitor-action visitor-edit"
           onclick="editPengunjung(${id})">
            Edit
        </a>
        <a class="visitor-action visitor-delete"
           onclick="ubahStatusPengunjung(${id}, 1)">
            Aktifkan
        </a>
        <span class="visitor-status"
              style="background:#fee2e2;color:#b91c1c">
            Nonaktif
        </span>
    `;
};

/* =====================================================
   PENCARIAN
===================================================== */

window.cariDataPengunjung = function(value) {
    window.filterPengunjung(value);
};

/* =====================================================
   API HELPER
===================================================== */

function apiRequest(method, endpoint, payload) {

    var options = {
        url: API_BASE + endpoint,
        method: method,
        dataType: "json",
        xhrFields: {
            withCredentials: true
        }
    };

    if (payload !== undefined) {
        options.contentType = "application/json";
        options.data = JSON.stringify(payload);
    }

    return $.ajax(options);
}

function tampilkanError(xhr) {

    if (xhr && xhr.status === 401) {
        window.location.href = "login.html";
        return;
    }

    var message = "Terjadi kesalahan saat menghubungi server.";

    if (xhr && xhr.responseJSON && xhr.responseJSON.message) {
        message = xhr.responseJSON.message;
    }

    $.messager.alert("Gagal", message, "error");
}

/* =====================================================
   FORMAT DATA API KE DATAGRID
===================================================== */

function formatTanggal(value) {

    if (!value) return "-";

    return String(value).substring(0, 10);
}

function normalisasiPengunjung(item) {

    return {
        id: Number(item.id),
        kode: item.visitor_code || "",
        nama: item.full_name || "",
        identitas: item.identity_number || "",
        telepon: item.phone || "",
        alamat: item.address || "",
        tanggal: formatTanggal(item.created_at),
        is_active: Number(item.is_active)
    };
}

/* =====================================================
   TAMPILKAN DATAGRID
===================================================== */

function tampilkanPengunjung(data) {

    $("#tabelPengunjung").datagrid("loadData", {
        total: data.length,
        rows: data
    });
}

/* =====================================================
   FILTER PENGUNJUNG
===================================================== */

window.filterPengunjung = function(keyword) {

    keyword = String(keyword || "").toLowerCase().trim();

    var tampilkanNonaktif = $("#chkTampilkanNonaktif").is(":checked");

    var hasil = dataPengunjung.filter(function(item) {

        if (!tampilkanNonaktif && Number(item.is_active) !== 1) {
            return false;
        }

        var gabungan = [
            item.kode,
            item.nama,
            item.identitas,
            item.telepon,
            item.alamat
        ].join(" ").toLowerCase();

        return gabungan.includes(keyword);
    });

    tampilkanPengunjung(hasil);
};

/* =====================================================
   RINGKASAN
===================================================== */

function updateRingkasan(summary) {

    summary = summary || {};

    $("#totalPengunjung").text(
        Number(summary.total_visitors || 0)
    );

    $("#pengunjungHariIni").text(
        Number(summary.today_visitors || 0)
    );

    $("#totalTerdaftar").text(dataPengunjung.length);
}

/* =====================================================
   MUAT DATA DARI API
===================================================== */

function muatDataPengunjung() {

    if (sedangMemuat) return;

    sedangMemuat = true;

    var endpoint = "/visitors";

    if (penggunaAktif && penggunaAktif.role === "ADMIN") {
        endpoint += "?include_inactive=1";
    }

    apiRequest("GET", endpoint)
        .done(function(response) {

            var result = response.data || {};

            dataPengunjung = (result.visitors || []).map(
                normalisasiPengunjung
            );

            updateRingkasan(result.summary);

            var keyword = "";

            try {
                keyword = $("#cariPengunjung").searchbox("getValue") || "";
            } catch (e) {
                keyword = "";
            }

            window.filterPengunjung(keyword);

        })
        .fail(function(xhr) {
            tampilkanError(xhr);
        })
        .always(function() {
            sedangMemuat = false;
        });
}

/* =====================================================
   IDENTITAS PENGGUNA
===================================================== */

function muatPenggunaAktif() {

    apiRequest("GET", "/auth/me")
        .done(function(response) {

            var data = response.data || {};

            penggunaAktif = data.user || data;

            if (!penggunaAktif || !penggunaAktif.id) {
                window.location.href = "login.html";
                return;
            }

            $("#namaPenggunaAktif").text(
                penggunaAktif.full_name || penggunaAktif.username || "Pengguna"
            );

            $("#rolePenggunaAktif").text(
                penggunaAktif.role || "USER"
            );

            if (penggunaAktif.role !== "ADMIN") {
                $("#btnTambahPengunjung").hide();
                $("#filterPengunjungNonaktif").hide();
            }

            muatDataPengunjung();
        })
        .fail(function(xhr) {
            tampilkanError(xhr);
        });
}

/* =====================================================
   RESET FORM
===================================================== */

function resetFormPengunjung() {

    $("#formPengunjung").form("clear");
    indexEdit = null;
}

/* =====================================================
   TOMBOL TAMBAH
===================================================== */

$("#btnTambahPengunjung").on("click", function() {

    if (!penggunaAktif || penggunaAktif.role !== "ADMIN") {
        return;
    }

    resetFormPengunjung();

    $("#dialogPengunjung").dialog(
        "setTitle",
        "Tambah Pengunjung"
    );

    $("#dialogPengunjung").dialog("open");
});

/* =====================================================
   SIMPAN / EDIT PENGUNJUNG
===================================================== */

$("#btnSimpanPengunjung").on("click", function() {

    if (!penggunaAktif || penggunaAktif.role !== "ADMIN") {
        return;
    }

    var nama = $("#namaPengunjung").textbox("getValue").trim();
    var identitas = $("#identitasPengunjung").textbox("getValue").trim();
    var telepon = $("#teleponPengunjung").textbox("getValue").trim();
    var alamat = $("#alamatPengunjung").textbox("getValue").trim();

    if (!nama) {
        $.messager.alert(
            "Peringatan",
            "Nama pengunjung harus diisi.",
            "warning"
        );
        return;
    }

    var payload = {
        full_name: nama,
        identity_number: identitas || null,
        phone: telepon || null,
        address: alamat || null
    };

    var isEdit = indexEdit !== null;

    var endpoint = isEdit
        ? "/visitors/" + indexEdit
        : "/visitors";

    var method = isEdit ? "PUT" : "POST";

    $("#btnSimpanPengunjung").linkbutton("disable");

    apiRequest(method, endpoint, payload)
        .done(function(response) {

            $("#dialogPengunjung").dialog("close");
            resetFormPengunjung();

            $.messager.show({
                title: "Berhasil",
                msg: response.message || "Data pengunjung berhasil disimpan."
            });

            muatDataPengunjung();
        })
        .fail(function(xhr) {
            tampilkanError(xhr);
        })
        .always(function() {
            $("#btnSimpanPengunjung").linkbutton("enable");
        });
});

/* =====================================================
   EDIT PENGUNJUNG
===================================================== */

window.editPengunjung = function(id) {

    if (!penggunaAktif || penggunaAktif.role !== "ADMIN") {
        return;
    }

    var item = dataPengunjung.find(function(data) {
        return Number(data.id) === Number(id);
    });

    if (!item) {
        $.messager.alert(
            "Informasi",
            "Data pengunjung tidak ditemukan.",
            "info"
        );
        return;
    }

    indexEdit = Number(item.id);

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

/* =====================================================
   AKTIFKAN / NONAKTIFKAN PENGUNJUNG
===================================================== */

window.ubahStatusPengunjung = function(id, statusBaru) {

    if (!penggunaAktif || penggunaAktif.role !== "ADMIN") {
        return;
    }

    var item = dataPengunjung.find(function(data) {
        return Number(data.id) === Number(id);
    });

    if (!item) return;

    var akanAktif = Number(statusBaru) === 1;

    var pertanyaan = akanAktif
        ? "Aktifkan kembali pengunjung " + item.nama + "?"
        : "Nonaktifkan pengunjung " + item.nama + "?";

    $.messager.confirm(
        "Konfirmasi",
        pertanyaan,
        function(result) {

            if (!result) return;

            apiRequest(
                "PATCH",
                "/visitors/" + id + "/status",
                {
                    is_active: akanAktif
                }
            )
            .done(function(response) {

                $.messager.show({
                    title: "Berhasil",
                    msg: response.message || "Status pengunjung diperbarui."
                });

                muatDataPengunjung();
            })
            .fail(function(xhr) {
                tampilkanError(xhr);
            });
        }
    );
};

/* =====================================================
   TOMBOL BATAL
===================================================== */

$("#btnBatalPengunjung").on("click", function() {

    $("#dialogPengunjung").dialog("close");
    resetFormPengunjung();
});

/* =====================================================
   FILTER NONAKTIF
===================================================== */

$("#chkTampilkanNonaktif").on("change", function() {

    var keyword = "";

    try {
        keyword = $("#cariPengunjung").searchbox("getValue") || "";
    } catch (e) {}

    window.filterPengunjung(keyword);
});

/* =====================================================
   LOGOUT
===================================================== */

$("#btnLogoutPengunjung").on("click", function() {

    $.messager.confirm(
        "Konfirmasi Logout",
        "Apakah Anda yakin ingin keluar?",
        function(result) {

            if (!result) return;

            apiRequest("POST", "/auth/logout")
                .always(function() {
                    window.location.href = "login.html";
                });
        }
    );
});

/* =====================================================
   INISIALISASI
===================================================== */

$(function() {

    muatPenggunaAktif();

});