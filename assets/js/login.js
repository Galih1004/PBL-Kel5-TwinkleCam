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

    // 1. Ganti Tab Login / Sign Up
    tabs.forEach((tab) => {
        tab.addEventListener("click", () => {
            mode = tab.dataset.mode === "signup" ? "signup" : "login";
            tabs.forEach((t) => t.classList.toggle("is-active", t === tab));

            if (nameField) nameField.hidden = mode !== "signup";
            if (passInput) {
                passInput.autocomplete = mode === "signup" ? "new-password" : "current-password";
            }
            if (submitBtn) {
                submitBtn.textContent = mode === "signup" ? "Sign Up" : "Login";
            }
            if (formError) formError.textContent = "";
        });
    });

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
                    return;
                }

                saveSessionAndRedirect(data);
            } catch {
                if (formError) formError.textContent = "Tidak dapat terhubung ke server PHP.";
            } finally {
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = mode === "signup" ? "Sign Up" : "Login";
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
                logo_alignment: "left",
                width: Math.min(googleBtn.offsetWidth || 320, 360),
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