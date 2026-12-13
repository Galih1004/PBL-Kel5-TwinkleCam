(() => {
    const tabs = document.querySelectorAll(".tab[data-mode]");
    const form = document.getElementById("authForm");
    const nameField = document.getElementById("nameField");
    const nameInput = document.getElementById("name");
    const emailInput = document.getElementById("email");
    const passInput = document.getElementById("password");
    const formError = document.getElementById("formError");
    const submitBtn = document.getElementById("submitBtn");
    const googleBtn = document.getElementById("googleBtn");
    const googleError = document.getElementById("googleError");

    let mode = "login";

    function getRedirectTarget() {
        const params = new URLSearchParams(window.location.search);
        const next = params.get("next");
        if (next === "album") return "../menu/menu.php";
        if (next === "profil") return "../menu/profil.php";
        if (next === "admin") return "../menu/admin.php";
        if (next === "photobooth" || next === "booth") return "../menu/photobooth.php";
        return "../index.php";
    }

    function saveSessionAndRedirect(data) {
        const userObj = {
            id_pengguna: data.id_pengguna,
            name: data.name,
            email: data.email,
            picture: data.picture || "",
            role: data.role || "user",
            token: data.token || "",
        };
        try {
            localStorage.setItem("twinkle_user", JSON.stringify(userObj));
            if (data.token) {
                localStorage.setItem("twinkle_token", data.token);
            }
            if (window.TC && TC.auth && typeof TC.auth.login === "function") {
                TC.auth.login(userObj);
            }
        } catch {}
        window.location.href = getRedirectTarget();
    }

    // 1. Ganti mode Login / Daftar (tombol "Daftar sekarang!" / "Login", atau ?mode=daftar di alamat)
    const authTitle = document.getElementById("authTitle");
    const switchText = document.getElementById("authSwitchText");
    const switchBtn = document.getElementById("authSwitchBtn");
    const submitLabel = () => (mode === "signup" ? "Daftar" : "Login");
    function setMode(m) {
        mode = m === "signup" ? "signup" : "login";
        if (authTitle) authTitle.textContent = mode === "signup" ? "Daftar" : "Login";
        if (nameField) nameField.hidden = mode !== "signup";
        if (passInput) passInput.autocomplete = mode === "signup" ? "new-password" : "current-password";
        if (submitBtn) submitBtn.textContent = submitLabel();
        if (switchText) switchText.textContent = mode === "signup" ? "Sudah punya akun?" : "Belum punya akun?";
        if (switchBtn) switchBtn.textContent = mode === "signup" ? "Login" : "Daftar sekarang!";
        if (formError) formError.textContent = "";
    }
    if (switchBtn) switchBtn.addEventListener("click", () => setMode(mode === "signup" ? "login" : "signup"));
    tabs.forEach((tab) => tab.addEventListener("click", () => setMode(tab.dataset.mode))); // kompatibel bila tab masih dipakai
    {
        const q = new URLSearchParams(window.location.search).get("mode");
        if (q === "daftar" || q === "signup") setMode("signup");
    }
    // Pesan hasil klik tautan verifikasi di email (?verified=1 / ?verified=0)
    // Harus setelah setMode(...) karena setMode mengosongkan formError.
    {
        const v = new URLSearchParams(window.location.search).get("verified");
        if (formError && v === "1") formError.textContent = "Email berhasil diverifikasi. Silakan login.";
        if (formError && v === "0") formError.textContent = "Tautan verifikasi tidak valid atau sudah kedaluwarsa. Coba login untuk meminta tautan baru.";
    }
    // Tombol mata: tampilkan / sembunyikan password
    const passEye = document.getElementById("passEye");
    if (passEye && passInput) {
        passEye.addEventListener("click", () => {
            const show = passInput.type === "password";
            passInput.type = show ? "text" : "password";
            passEye.setAttribute("aria-pressed", String(show));
            passEye.setAttribute("aria-label", show ? "Sembunyikan password" : "Tampilkan password");
        });
    }

    // 2. Submit Form Email (Login & Sign Up ke PostgreSQL)
    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            if (formError) formError.textContent = "";

            const name = nameInput ? nameInput.value.trim() : "";
            const email = emailInput ? emailInput.value.trim() : "";
            const password = passInput ? passInput.value : "";

            if (mode === "signup" && name.length < 2) {
                if (formError) formError.textContent = "Nama minimal 2 karakter.";
                return;
            }
            if (!email || !email.includes("@")) {
                if (formError) formError.textContent = "Masukkan alamat email yang valid.";
                return;
            }
            if (password.length < 6) {
                if (formError) formError.textContent = "Password minimal 6 karakter.";
                return;
            }

            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = "Memproses...";
            }

            try {
                const res = await fetch(TC.api("auth"), {
                    method: "POST",
                    credentials: "same-origin",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ action: mode, name, email, password }),
                });
                const data = await res.json();

                if (!res.ok) {
                    if (formError) formError.textContent = data.error || "Gagal memproses akun.";

                    // Email belum diverifikasi: tampilkan tombol kirim ulang
                    if (data.code === "EMAIL_BELUM_TERVERIFIKASI" && formError) {
                        const btn = document.createElement("button");
                        btn.type = "button";
                        btn.textContent = "Kirim ulang email verifikasi";
                        btn.addEventListener("click", async () => {
                            btn.disabled = true;
                            try {
                                const r = await fetch(TC.api("auth"), {
                                    method: "POST",
                                    credentials: "same-origin",
                                    headers: { "Content-Type": "application/json" },
                                    body: JSON.stringify({ action: "resend", email }),
                                });
                                const d = await r.json();
                                formError.textContent = d.message || d.error || "Selesai.";
                            } catch {
                                formError.textContent = "Tidak dapat terhubung ke server.";
                            }
                        });
                        formError.appendChild(document.createElement("br"));
                        formError.appendChild(btn);
                    }
                    return;
                }

                // Pendaftaran berhasil tapi wajib verifikasi email (status 202): jangan simpan sesi
                if (data.needVerification) {
                    if (formError) formError.textContent = data.emailSent === false
                        ? "Akun dibuat, tetapi email verifikasi gagal terkirim. Coba login lalu tekan \"Kirim ulang email verifikasi\"."
                        : "Kami mengirim tautan verifikasi ke " + data.email + ". Cek inbox atau folder spam, lalu login.";
                    return;
                }

                saveSessionAndRedirect(data);
            } catch {
                if (formError) formError.textContent = "Tidak dapat terhubung ke server PHP.";
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = submitLabel();
                }
            }
        });
    }

    // 3. Login dengan Google (Google Identity Services -> /api/google-verify)
    async function handleGoogleCallback(response) {
        if (googleError) googleError.textContent = "";
        if (!response || !response.credential) {
            if (googleError) googleError.textContent = "Token Google tidak diterima.";
            return;
        }

        try {
            const res = await fetch(TC.api("google-verify"), {
                method: "POST",
                credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ credential: response.credential }),
            });
            const data = await res.json();

            if (!res.ok) {
                if (googleError) googleError.textContent = data.error || "Login Google gagal diverifikasi.";
                return;
            }

            saveSessionAndRedirect(data);
        } catch {
            if (googleError) googleError.textContent = "Gagal menghubungi server saat login Google.";
        }
    }

    function initGoogleSignIn() {
        if (!googleBtn) return;
        const clientId = window.TC_CONFIG && window.TC_CONFIG.googleClientId;

        if (!clientId || clientId.includes("TEMPEL_CLIENT_ID")) {
            if (googleError) {
                googleError.textContent = "GOOGLE_CLIENT_ID belum diisi di assets/js/config.js.";
            }
            return;
        }

        const renderBtn = () => {
            if (!window.google || !window.google.accounts || !window.google.accounts.id) return;
            window.google.accounts.id.initialize({
                client_id: clientId,
                callback: handleGoogleCallback,
            });
            window.google.accounts.id.renderButton(googleBtn, {
                theme: "filled_black",
                size: "large",
                shape: "pill",
                width: Math.min(googleBtn.offsetWidth || 320, 400),
                text: "continue_with",
            });
        };

        if (window.google && window.google.accounts && window.google.accounts.id) {
            renderBtn();
        } else {
            const script = document.createElement("script");
            script.src = "https://accounts.google.com/gsi/client";
            script.async = true;
            script.defer = true;
            script.onload = renderBtn;
            script.onerror = () => {
                if (googleError) googleError.textContent = "Gagal memuat layanan Google Sign-In.";
            };
            document.head.appendChild(script);
        }
    }

    initGoogleSignIn();
})();