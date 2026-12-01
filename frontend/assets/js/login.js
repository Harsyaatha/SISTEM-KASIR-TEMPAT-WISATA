$(function () {

    var apiBase = "/api";

    function tampilkanError(xhr) {
        var message = "Terjadi kesalahan saat menghubungi server.";

        if (xhr.responseJSON && xhr.responseJSON.message) {
            message = xhr.responseJSON.message;
        }

        $.messager.alert("Login Gagal", message, "error");
    }

    // Periksa apakah pengguna masih memiliki session aktif.
    $.ajax({
        url: apiBase + "/auth/me",
        method: "GET",
        dataType: "json"
    }).done(function (response) {
        if (response.success && response.data && response.data.user) {
            window.location.replace("dashboard.html");
        }
    });

    $("#formLogin").on("submit", function (event) {
        event.preventDefault();

        var username = $.trim($("#username").textbox("getValue"));
        var password = $("#password").passwordbox("getValue");

        if (!username) {
            $.messager.alert("Peringatan", "Username harus diisi.", "warning");
            return;
        }

        if (!password) {
            $.messager.alert("Peringatan", "Password harus diisi.", "warning");
            return;
        }

        $("#btnLogin").linkbutton("disable");

        $.ajax({
            url: apiBase + "/auth/login",
            method: "POST",
            contentType: "application/json",
            dataType: "json",
            data: JSON.stringify({
                username: username,
                password: password
            })
        }).done(function (response) {

            if (response.success) {
                $("#password").passwordbox("clear");
                window.location.replace("dashboard.html");
                return;
            }

            $.messager.alert(
                "Login Gagal",
                response.message || "Autentikasi gagal.",
                "error"
            );

        }).fail(function (xhr) {
            tampilkanError(xhr);
        }).always(function () {
            $("#btnLogin").linkbutton("enable");
        });
    });

    $("#btnLogin").on("click", function (event) {
        event.preventDefault();
        $("#formLogin").trigger("submit");
    });

});