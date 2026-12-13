let authMode = "register";

async function submitAuth(event) {
    event.preventDefault();
    const name = document.getElementById("name").value.trim();
    const password = document.getElementById("password").value;
    const mess = document.getElementById("message");

    if (!name || !password) {
        mess.textContent = "Vui lòng nhập đầy đủ tài khoản và mật khẩu.";
        return;
    }
    mess.textContent = authMode === "register" ? "Đang đăng ký..." : "Đang đăng nhập...";

    try {
        const response = await fetch(`/api/${authMode}`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ username: name, password })
        });
        const data = await response.json();

        mess.textContent = data.message || (data.success ? "Thành công!" : "Yêu cầu thất bại.");
    } catch (error) {
        mess.textContent = "Không thể kết nối đến máy chủ.";
    }
}

function toggleAuthMode() {
    authMode = authMode === "register" ? "login" : "register";
    document.getElementById("submit-button").textContent = authMode === "register" ? "Đăng ký" : "Đăng nhập";
    document.getElementById("mode-button").textContent = authMode === "register" ? "Đăng nhập" : "Đăng ký";
    document.getElementById("mode-button").setAttribute("aria-pressed", String(authMode === "login"));
    document.getElementById("password").autocomplete = authMode === "register" ? "new-password" : "current-password";
    document.getElementById("message").textContent = "";
}

function changeTheme() {
    document.body.classList.toggle("dark-theme");
}

const form = document.getElementById("auth-form");
const modeButton = document.getElementById("mode-button");
const themeButton = document.getElementById("theme-button");

if (form) {
    form.addEventListener("submit", submitAuth);
}

if (modeButton) {
    modeButton.addEventListener("click", toggleAuthMode);
}

if (themeButton) {
    themeButton.addEventListener("click", changeTheme);
}