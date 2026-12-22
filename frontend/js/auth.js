
// =====================================
// OCMS - STUDENT REGISTRATION & LOGIN
// =====================================

document.addEventListener("DOMContentLoaded", function () {

    // =====================================
    // STUDENT REGISTRATION
    // =====================================

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const registerMessage =
                document.getElementById("registerMessage");

            const studentData = {
                fullName: document.getElementById("fullName").value.trim(),
                rollNumber: document.getElementById("rollNumber").value.trim(),
                email: document.getElementById("registerEmail").value.trim(),
                department: document.getElementById("department").value,
                password: document.getElementById("registerPassword").value
            };

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            registerMessage.style.color = "red";
            registerMessage.textContent = "";

            if (studentData.password !== confirmPassword) {
                registerMessage.textContent = "Passwords do not match!";
                return;
            }

            if (studentData.password.length < 8) {
                registerMessage.textContent =
                    "Password must contain at least 8 characters.";
                return;
            }

            try {
                registerMessage.style.color = "blue";
                registerMessage.textContent = "Registering...";

                const response = await fetch(
                    "http://localhost:8080/api/students/register",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify(studentData)
                    }
                );

                const responseText = await response.text();

                if (!response.ok) {
                    throw new Error(responseText || "Registration failed!");
                }

                registerMessage.style.color = "green";
                registerMessage.textContent =
                    responseText || "Registration successful!";

                registerForm.reset();

            } catch (error) {
                console.error("Registration Error:", error);
                registerMessage.style.color = "red";
                registerMessage.textContent =
                    error.message || "Unable to connect to server.";
            }
        });
    }


    // =====================================
    // STUDENT / ADMIN LOGIN
    // =====================================


const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const role = document.getElementById("loginRole").value;
        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;
        const message = document.getElementById("loginMessage");

        message.style.color = "red";
        message.textContent = "";

        if (!role || !email || !password) {
            message.textContent = "Please fill in all fields.";
            return;
        }

        // Admin login is not implemented yet.
        if (role === "ADMIN") {
            message.textContent =
                "Admin login is not configured yet.";
            return;
        }

        try {

            message.style.color = "#2563eb";
            message.textContent = "Checking login details...";

            const response = await fetch(
                "http://localhost:8080/api/students/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Invalid email or password."
                );
            }

            localStorage.setItem("studentEmail", result.email);

            message.style.color = "green";
            message.textContent = "Login successful!";

            window.location.href = "student-dashboard.html";

        } catch (error) {

            console.error("Login Error:", error);

            message.style.color = "red";
            message.textContent =
                error.message || "Unable to connect to server.";
        }

    });
}
})