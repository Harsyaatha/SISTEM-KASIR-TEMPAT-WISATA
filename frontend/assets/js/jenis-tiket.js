/* =========================================
   WISATAKASIR - JENIS TIKET
   Integrasi PHP REST API
========================================= */

(function ($) {
    "use strict";

    const API_BASE = "/api";

    let currentTickets = [];
    let editingTicketId = null;
    let currentUser = null;

    // -------------------------------------
    // UTILITAS
    // -------------------------------------

    function escapeHtml(value) {
        return String(value == null ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function rupiah(value) {
        return "Rp" + Number(value || 0).toLocaleString("id-ID", {
            maximumFractionDigits: 2
        });
    }

    function showError(xhr, fallback) {
        if (xhr && xhr.status === 401) {
            window.location.href = "login.html";
            return;
        }

        let message = fallback || "Terjadi kesalahan.";

        if (xhr && xhr.responseJSON && xhr.responseJSON.message) {
            message = xhr.responseJSON.message;
        }

        $.messager.alert("Gagal", escapeHtml(message), "error");
    }

    function apiRequest(options) {
        return $.ajax($.extend({
            dataType: "json",
            cache: false
        }, options));
    }

    function isAdmin() {
        return currentUser && currentUser.role === "ADMIN";
    }

    // -------------------------------------
    // FORMATTER DATAGRID
    // -------------------------------------

    window.formatStatusTiket = function (value, row) {
        if (Number(row.is_active) === 1) {
            return '<span class="ticket-status ticket-status-active">Aktif</span>';
        }

        return '<span class="ticket-status ticket-status-inactive">Nonaktif</span>';
    };

    window.formatAksi = function (value, row, index) {
        if (!isAdmin()) {
            return '<span>-</span>';
        }

        const editButton =
            '<a href="javascript:void(0)" class="ticket-action ticket-edit" ' +
            'onclick="editTiket(' + index + ')">Edit</a>';

        const statusLabel = Number(row.is_active) === 1
            ? "Nonaktifkan"
            : "Aktifkan";

        const statusClass = Number(row.is_active) === 1
            ? "ticket-deactivate"
            : "ticket-activate";

        const statusButton =
            '<a href="javascript:void(0)" class="ticket-action ' + statusClass + '" ' +
            'onclick="ubahStatusTiket(' + index + ')">' +
            statusLabel + '</a>';

        return editButton + statusButton;
    };

    // -------------------------------------
    // AUTENTIKASI PENGGUNA
    // -------------------------------------

    function periksaPengguna() {
        return apiRequest({
            url: API_BASE + "/auth/me",
            method: "GET"
        }).done(function (response) {
            currentUser = response.data.user;

            const displayName =
                currentUser.full_name ||
                currentUser.username ||
                "Pengguna";

            $("#namaPenggunaAktif").text(displayName);
            $("#rolePenggunaAktif").text(currentUser.role || "-");

            if (!isAdmin()) {
                $("#btnTambah").linkbutton("disable");
                $("#btnTambah").hide();
            }
        }).fail(function (xhr) {
            if (xhr.status === 401) {
                window.location.href = "login.html";
                return;
            }

            showError(xhr, "Tidak dapat memeriksa sesi pengguna.");
        });
    }

    // -------------------------------------
    // RINGKASAN
    // -------------------------------------

    function perbaruiRingkasan(tickets) {
        const activeCount = tickets.filter(function (ticket) {
            return Number(ticket.is_active) === 1;
        }).length;

        const inactiveCount = tickets.length - activeCount;

        $("#totalJenis").text(tickets.length);
        $("#totalTiketAktif").text(activeCount);
        $("#totalTiketNonaktif").text(inactiveCount);
    }

    // -------------------------------------
    // MEMUAT DATA DARI API
    // -------------------------------------

    function muatTiket() {
        const includeInactive = $("#chkTampilkanNonaktif").is(":checked");

        const url = API_BASE + "/ticket-types" +
            (includeInactive ? "?include_inactive=1" : "");

        $("#tabelTiket").datagrid("loading");

        apiRequest({
            url: url,
            method: "GET"
        }).done(function (response) {
            const tickets = response.data.tickets || [];

            currentTickets = tickets.map(function (ticket) {
                return {
                    id: Number(ticket.id),
                    kode: ticket.ticket_code,
                    nama: ticket.ticket_name,
                    harga: rupiah(ticket.price),
                    deskripsi: ticket.description || "-",
                    is_active: Number(ticket.is_active),
                    status: Number(ticket.is_active) === 1
                        ? "Aktif"
                        : "Nonaktif",
                    price_value: Number(ticket.price)
                };
            });

            $("#tabelTiket").datagrid("loadData", {
                total: currentTickets.length,
                rows: currentTickets
            });

            perbaruiRingkasan(currentTickets);
        }).fail(function (xhr) {
            showError(xhr, "Gagal memuat daftar jenis tiket.");
        }).always(function () {
            $("#tabelTiket").datagrid("loaded");
        });
    }

    // -------------------------------------
    // RESET FORM
    // -------------------------------------

    function resetForm() {
        $("#formTiket").form("clear");
        $("#hargaTiket").numberbox("setValue", 0);
        editingTicketId = null;
    }

    function ambilNilaiHarga() {
        let value = $("#hargaTiket").numberbox("getValue");

        value = String(value).trim();

        // Mendukung format angka Indonesia maupun angka biasa.
        if (value.indexOf(",") >= 0) {
            value = value.replace(/\./g, "").replace(",", ".");
        } else {
            value = value.replace(/,/g, "");
        }

        return Number(value);
    }

    // -------------------------------------
    // DIALOG TAMBAH
    // -------------------------------------

    $("#btnTambah").on("click", function () {
        if (!isAdmin()) return;

        resetForm();

        $("#dialogTiket").dialog("setTitle", "Tambah Jenis Tiket");
        $("#dialogTiket").dialog("open");
    });

    // -------------------------------------
    // SIMPAN / UPDATE TIKET
    // -------------------------------------

    $("#btnSimpanTiket").on("click", function () {
        if (!isAdmin()) return;

        const name = $("#namaTiket").textbox("getValue").trim();
        const description = $("#deskripsiTiket").textbox("getValue").trim();
        const price = ambilNilaiHarga();

        if (!name) {
            $.messager.alert("Validasi", "Nama tiket wajib diisi.", "warning");
            return;
        }

        if (name.length > 100) {
            $.messager.alert("Validasi", "Nama tiket maksimal 100 karakter.", "warning");
            return;
        }

        if (!Number.isFinite(price) || price < 0) {
            $.messager.alert("Validasi", "Harga tiket harus berupa angka minimal 0.", "warning");
            return;
        }

        if (description.length > 255) {
            $.messager.alert("Validasi", "Deskripsi maksimal 255 karakter.", "warning");
            return;
        }

        const payload = {
            ticket_name: name,
            description: description || null,
            price: price
        };

        const isEdit = editingTicketId !== null;

        const request = {
            url: API_BASE + "/ticket-types" +
                (isEdit ? "/" + editingTicketId : ""),
            method: isEdit ? "PUT" : "POST",
            contentType: "application/json",
            data: JSON.stringify(payload)
        };

        $("#btnSimpanTiket").linkbutton("disable");

        apiRequest(request).done(function (response) {
            $("#dialogTiket").dialog("close");
            resetForm();

            $.messager.show({
                title: "Berhasil",
                msg: response.message || "Data jenis tiket berhasil disimpan."
            });

            muatTiket();
        }).fail(function (xhr) {
            showError(xhr, "Data jenis tiket gagal disimpan.");
        }).always(function () {
            $("#btnSimpanTiket").linkbutton("enable");
        });
    });

    // -------------------------------------
    // EDIT TIKET
    // -------------------------------------

    window.editTiket = function (index) {
        if (!isAdmin()) return;

        const ticket = currentTickets[index];
        if (!ticket) return;

        editingTicketId = ticket.id;

        $("#dialogTiket").dialog("setTitle", "Edit Jenis Tiket");

        $("#namaTiket").textbox("setValue", ticket.nama);
        $("#hargaTiket").numberbox("setValue", ticket.price_value);
        $("#deskripsiTiket").textbox(
            "setValue",
            ticket.deskripsi === "-" ? "" : ticket.deskripsi
        );

        $("#dialogTiket").dialog("open");
    };

    // -------------------------------------
    // AKTIFKAN / NONAKTIFKAN TIKET
    // -------------------------------------

    window.ubahStatusTiket = function (index) {
        if (!isAdmin()) return;

        const ticket = currentTickets[index];
        if (!ticket) return;

        const currentlyActive = Number(ticket.is_active) === 1;
        const nextStatus = !currentlyActive;

        const actionText = nextStatus ? "mengaktifkan" : "menonaktifkan";

        $.messager.confirm(
            "Konfirmasi Status",
            "Apakah Anda yakin ingin " + actionText +
                " tiket '" + escapeHtml(ticket.nama) + "'?",
            function (confirmed) {
                if (!confirmed) return;

                apiRequest({
                    url: API_BASE + "/ticket-types/" + ticket.id + "/status",
                    method: "PATCH",
                    contentType: "application/json",
                    data: JSON.stringify({
                        is_active: nextStatus
                    })
                }).done(function (response) {
                    $.messager.show({
                        title: "Berhasil",
                        msg: response.message || "Status tiket berhasil diperbarui."
                    });

                    muatTiket();
                }).fail(function (xhr) {
                    showError(xhr, "Status tiket gagal diperbarui.");
                });
            }
        );
    };

    // -------------------------------------
    // FILTER TIKET NONAKTIF
    // -------------------------------------

    $("#chkTampilkanNonaktif").on("change", function () {
        muatTiket();
    });

    // -------------------------------------
    // BATAL DIALOG
    // -------------------------------------

    $("#btnBatalTiket").on("click", function () {
        $("#dialogTiket").dialog("close");
        resetForm();
    });

    // -------------------------------------
    // LOGOUT
    // -------------------------------------

    $("#btnLogout").on("click", function () {
        $.messager.confirm(
            "Konfirmasi Keluar",
            "Apakah Anda yakin ingin keluar dari aplikasi?",
            function (confirmed) {
                if (!confirmed) return;

                apiRequest({
                    url: API_BASE + "/auth/logout",
                    method: "POST"
                }).done(function () {
                    window.location.href = "login.html";
                }).fail(function (xhr) {
                    showError(xhr, "Logout gagal dilakukan.");
                });
            }
        );
    });

    // -------------------------------------
    // INISIALISASI HALAMAN
    // -------------------------------------

    $(function () {
        const statusColumn = $("#tabelTiket").datagrid(
            "getColumnOption", "status"
        );

        if (statusColumn) {
            statusColumn.formatter = window.formatStatusTiket;
        }

        const actionColumn = $("#tabelTiket").datagrid(
            "getColumnOption", "aksi"
        );

        if (actionColumn) {
            actionColumn.formatter = window.formatAksi;
        }

        periksaPengguna().done(function () {
            muatTiket();
        });
    });

})(jQuery);
