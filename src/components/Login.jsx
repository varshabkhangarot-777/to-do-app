import React, { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      // Admin Login
      if (isAdmin) {
        if (
          email.trim() === "admin@gmail.com" &&
          password === "admin123"
        ) {
          alert("Admin Login Successful");
          navigate("/dashboard");
        } else {
          alert("Invalid Admin Credentials");
        }
        return;
      }

      // User Login
      await signInWithEmailAndPassword(
        auth,
        email.trim(),
        password
      );

      alert("User Login Successful");

      setEmail("");
      setPassword("");

      navigate("/todo");
    } catch (error) {
      console.log(error);

      switch (error.code) {
        case "auth/user-not-found":
          alert("User not found");
          break;

        case "auth/wrong-password":
          alert("Wrong password");
          break;

        case "auth/invalid-email":
          alert("Invalid email");
          break;

        case "auth/invalid-credential":
          alert("Invalid email or password");
          break;

        default:
          alert(error.message);
      }
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f1f5f9",
      }}
    >
      <div
        style={{
          width: "500px",
          background: "#ffffff",
          padding: "40px",
          borderRadius: "20px",
          boxShadow: "0 10px 30px rgba(0,0,0,0.12)",
        }}
      >
        <h1
          style={{
            textAlign: "center",
            color: "#2563eb",
            fontSize: "64px",
            fontWeight: "700",
            margin: "0 0 30px 0",
            lineHeight: "1",
          }}
        >
          Login
        </h1>

        {/* Toggle Buttons */}
        <div
          style={{
            display: "flex",
            marginBottom: "25px",
            background: "#eef2ff",
            borderRadius: "12px",
            padding: "4px",
          }}
        >
          <button
            type="button"
            onClick={() => setIsAdmin(false)}
            style={{
              flex: 1,
              padding: "14px",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              transition: "0.3s",
              background: !isAdmin ? "#2563eb" : "transparent",
              color: !isAdmin ? "#fff" : "#334155",
              fontWeight: "600",
              fontSize: "15px",
            }}
          >
            Login as User
          </button>

          <button
            type="button"
            onClick={() => setIsAdmin(true)}
            style={{
              flex: 1,
              padding: "14px",
              border: "none",
              borderRadius: "10px",
              cursor: "pointer",
              transition: "0.3s",
              background: isAdmin ? "#2563eb" : "transparent",
              color: isAdmin ? "#fff" : "#334155",
              fontWeight: "600",
              fontSize: "15px",
            }}
          >
            Login as Admin
          </button>
        </div>

        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "14px",
              marginBottom: "15px",
              border: "1px solid #d1d5db",
              borderRadius: "12px",
              fontSize: "15px",
              boxSizing: "border-box",
              outline: "none",
            }}
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={{
              width: "100%",
              padding: "14px",
              marginBottom: "20px",
              border: "1px solid #d1d5db",
              borderRadius: "12px",
              fontSize: "15px",
              boxSizing: "border-box",
              outline: "none",
            }}
          />

          <button
            type="submit"
            style={{
              width: "100%",
              padding: "14px",
              background: "#2563eb",
              color: "white",
              border: "none",
              borderRadius: "12px",
              cursor: "pointer",
              fontSize: "17px",
              fontWeight: "600",
            }}
          >
            {isAdmin ? "Admin Login" : "User Login"}
          </button>
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: "20px",
            color: "#64748b",
            fontSize: "15px",
          }}
        >
          Don't have an account?{" "}
          <span
            onClick={() => navigate("/")}
            style={{
              color: "#2563eb",
              cursor: "pointer",
              fontWeight: "700",
            }}
          >
            Sign Up
          </span>
        </p>
      </div>
    </div>
  );
}

export default Login;